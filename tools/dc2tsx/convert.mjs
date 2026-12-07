// Converts a Claude Design ".dc.html" template (design/prototype) into a React TSX view + a logic module.
// Semantics mirror design/prototype/support.js (dc-runtime): sc-if, sc-for, {{ path }}, style-<pseudo>, RAW_WRAP tags.
// Usage: node convert.mjs "<design file>" <outDir> <ViewName>
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { parseFragment } from 'parse5';

const [, , src, outDir, viewName = 'View'] = process.argv;
const html = readFileSync(src, 'utf8');
const xdc = html.slice(html.indexOf('<x-dc>') + 6, html.lastIndexOf('</x-dc>'));
const scriptM = html.match(/<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/);
const logicSrc = scriptM ? scriptM[1] : '';

// ---- encodeCase (same as runtime) ----
const RAW = ['select', 'table', 'tbody', 'thead', 'tfoot', 'tr', 'td', 'th', 'caption'];
let tpl = xdc.replace(/<helmet(\s|>)/gi, '<sc-helmet$1').replace(/<\/helmet\s*>/gi, '</sc-helmet>');
for (const t of RAW) tpl = tpl.replace(new RegExp('(</?)' + t + '(?=[\\s>])', 'gi'), '$1sc-raw-' + t);
const unwrap = (t) => (t.startsWith('sc-raw-') ? t.slice(7) : t);

const frag = parseFragment(tpl);
const VOID = new Set(['img', 'input', 'br', 'hr', 'meta', 'link', 'source', 'col', 'wbr', 'area', 'embed', 'track']);
const EVENTS = { onclick: 'onClick', onchange: 'onChange', oninput: 'onInput', onsubmit: 'onSubmit', onkeydown: 'onKeyDown', onkeyup: 'onKeyUp', onkeypress: 'onKeyPress', onmousedown: 'onMouseDown', onmouseup: 'onMouseUp', onmouseenter: 'onMouseEnter', onmouseleave: 'onMouseLeave', onfocus: 'onFocus', onblur: 'onBlur', ondblclick: 'onDoubleClick', onpaste: 'onPaste', ondrop: 'onDrop', ondragover: 'onDragOver', ondragstart: 'onDragStart', onscroll: 'onScroll', onwheel: 'onWheel' };
const camel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const IDENT = /^[A-Za-z_$][A-Za-z0-9_$]*/;
let helmetCss = '';
const stats = { ifs: 0, fors: 0, pseudo: 0, unresolved: [] };

// ---- expression translation (tiny language: paths, !, ==, ===, !=, !==, literals, parens) ----
function topLevelEq(e) {
  let depth = 0, q = '';
  for (let i = 0; i < e.length; i++) {
    const c = e[i];
    if (q) { if (c === q) q = ''; continue; }
    if (c === '"' || c === "'") { q = c; continue; }
    if (c === '(' || c === '[') depth++; else if (c === ')' || c === ']') depth--;
    else if (depth === 0) { for (const op of ['===', '!==', '==', '!=']) if (e.startsWith(op, i)) return { i, op }; }
  }
  return null;
}
function wraps(e) { let d = 0; for (let i = 0; i < e.length - 1; i++) { if (e[i] === '(') d++; else if (e[i] === ')') { d--; if (d === 0) return false; } } return true; }
function expr(src, scope) {
  const e = src.trim();
  if (!e) return 'undefined';
  if (e[0] === '(' && e.at(-1) === ')' && wraps(e)) return '(' + expr(e.slice(1, -1), scope) + ')';
  const eq = topLevelEq(e);
  if (eq) return '(' + expr(e.slice(0, eq.i), scope) + ' ' + eq.op + ' ' + expr(e.slice(eq.i + eq.op.length), scope) + ')';
  if (e[0] === '!') return '!' + expr(e.slice(1), scope);
  if (['true', 'false', 'null', 'undefined'].includes(e)) return e;
  if (/^-?\d+(\.\d+)?$/.test(e)) return e;
  if ((e[0] === '"' || e[0] === "'") && e.at(-1) === e[0] && e.length >= 2) return JSON.stringify(e.slice(1, -1));
  const head = e.match(IDENT);
  if (!head) { stats.unresolved.push(e); return 'undefined'; }
  let out = scope.has(head[0]) ? head[0] : 'v.' + head[0];
  let i = head[0].length;
  while (i < e.length) {
    if (e[i] === '.') {
      const m = e.slice(i + 1).match(IDENT) || e.slice(i + 1).match(/^\d+/);
      if (!m) { stats.unresolved.push(e); return 'undefined'; }
      out += '?.' + (/^\d/.test(m[0]) ? '[' + m[0] + ']' : m[0]);
      i += 1 + m[0].length;
    } else if (e[i] === '[') {
      let d = 1, j = i + 1;
      while (j < e.length && d > 0) { if (e[j] === '[') d++; else if (e[j] === ']') { d--; if (!d) break; } j++; }
      out += '?.[' + expr(e.slice(i + 1, j), scope) + ']';
      i = j + 1;
    } else { stats.unresolved.push(e); return 'undefined'; }
  }
  return out;
}
const esc = (s) => JSON.stringify(s);
function attrValue(raw, scope) {
  const whole = raw.match(/^\s*\{\{([\s\S]+?)\}\}\s*$/);
  if (whole && !whole[1].includes('}}')) return '{' + expr(whole[1], scope) + '}';
  if (raw.includes('{{')) {
    const parts = raw.split(/\{\{([\s\S]+?)\}\}/g);
    return '{`' + parts.map((p, i) => (i & 1 ? '${' + expr(p, scope) + ' ?? ""}' : p.replace(/[`\\$]/g, '\\$&'))).join('') + '`}';
  }
  return null; // static
}
function cssObjLiteral(css) {
  const o = [];
  for (const d of css.split(';')) { const i = d.indexOf(':'); if (i < 0) continue; const p = d.slice(0, i).trim(); o.push(esc(p.startsWith('--') ? p : camel(p)) + ': ' + esc(d.slice(i + 1).trim())); }
  return '{ ' + o.join(', ') + ' }';
}
const SVG_CAMEL = new Set(['stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray', 'stroke-dashoffset', 'stroke-opacity', 'stroke-miterlimit', 'fill-opacity', 'fill-rule', 'clip-rule', 'clip-path', 'font-size', 'font-family', 'font-weight', 'text-anchor', 'stop-color', 'stop-opacity', 'flood-color', 'flood-opacity', 'letter-spacing', 'dominant-baseline', 'marker-end', 'marker-start', 'marker-mid', 'paint-order', 'shape-rendering', 'vector-effect', 'color-interpolation-filters', 'xlink:href', 'xml:space']);
const attrName = (n) => { if (EVENTS[n]) return EVENTS[n]; if (n === 'class') return 'className'; if (n === 'for') return 'htmlFor'; if (n.startsWith('on') && n.length > 2) return 'on' + n[2].toUpperCase() + n.slice(3); if (SVG_CAMEL.has(n)) return n === 'xlink:href' ? 'xlinkHref' : n === 'xml:space' ? 'xmlSpace' : camel(n); if (n === 'tabindex') return 'tabIndex'; if (n === 'readonly') return 'readOnly'; if (n === 'maxlength') return 'maxLength'; if (n === 'autocomplete') return 'autoComplete'; if (n === 'colspan') return 'colSpan'; if (n === 'rowspan') return 'rowSpan'; if (n === 'autofocus') return 'autoFocus'; if (n === 'contenteditable') return 'contentEditable'; if (n === 'srcset') return 'srcSet'; if (n === 'crossorigin') return 'crossOrigin'; if (n === 'enterkeyhint') return 'enterKeyHint'; if (n === 'spellcheck') return 'spellCheck'; return n; };

// ---- node walk ----
function attrsOf(n) { return (n.attrs || []).map((a) => [a.name, a.value]); }
function walkKids(nodes, scope, ind) { return nodes.map((c) => walk(c, scope, ind)).filter((x) => x != null).join(''); }
function walk(n, scope, ind) {
  if (n.nodeName === '#text') {
    const t = n.value;
    if (!t.includes('{{')) { if (!t.trim() && !t.includes(' ')) return null; return '{' + esc(t) + '}'; }
    const parts = t.split(/\{\{([\s\S]+?)\}\}/g);
    return parts.map((p, i) => (i & 1 ? '{I(' + expr(p, scope) + ')}' : p ? '{' + esc(p) + '}' : '')).join('');
  }
  if (n.nodeName === '#comment') return null;
  const tag = n.tagName ?? n.nodeName;
  const kids = n.childNodes || [];
  if (tag === 'sc-helmet') {
    for (const c of kids) if (c.tagName === 'style') helmetCss += (c.childNodes || []).map((x) => x.value).join('') + '\n';
    return null;
  }
  if (tag === 'sc-if') {
    stats.ifs++;
    const val = attrsOf(n).find(([k]) => k === 'value')?.[1] ?? '';
    return '{' + expr(val.replace(/^\s*\{\{([\s\S]+?)\}\}\s*$/, '$1'), scope) + ' ? <>' + walkKids(kids, scope, ind) + '</> : null}';
  }
  if (tag === 'sc-for') {
    stats.fors++;
    const a = Object.fromEntries(attrsOf(n));
    const as = a.as || 'item';
    const list = expr((a.list || '').replace(/^\s*\{\{([\s\S]+?)\}\}\s*$/, '$1'), scope);
    const inner = new Set([...scope, as, '$index']);
    return '{A(' + list + ').map((' + as + ', $index) => <Fragment key={$index}>' + walkKids(kids, inner, ind) + '</Fragment>)}';
  }
  const real = unwrap(tag);
  const props = [];
  const pseudo = [];
  let classProp = null;
  for (const [k0, v] of attrsOf(n)) {
    let k = k0;
    if (k === 'sc-name' || k === 'data-dc-tpl') continue;
    if (k.startsWith('style-')) { stats.pseudo++; const val = attrValue(v, scope); pseudo.push('pc(' + esc(k.slice(6)) + ', ' + (val ? val.slice(1, -1) : esc(v)) + ')'); continue; }
    const name = attrName(k);
    const val = attrValue(v, scope);
    if (name === 'style') { props.push(val ? 'style={css(' + val.slice(1, -1) + ')}' : 'style={' + cssObjLiteral(v) + '}'); continue; }
    if (name === 'className') { classProp = val ? val.slice(1, -1) : esc(v); continue; }
    if (name === 'value' || name === 'checked') { props.push(name + '={' + (val ? val.slice(1, -1) : esc(v)) + ' ?? ' + (name === 'checked' ? 'false' : '""') + '}'); continue; }
    props.push(name + '=' + (val ?? esc(v)).replace(/^"(.*)"$/s, (m) => m));
  }
  if (pseudo.length || classProp) props.unshift('className={[' + [classProp, ...pseudo].filter(Boolean).join(', ') + '].filter(Boolean).join(" ")}');
  const open = '<' + real + (props.length ? ' ' + props.join(' ') : '');
  const c = real === 'template' ? n.content?.childNodes || [] : kids;
  const body = walkKids(c, scope, ind);
  if (VOID.has(real) || (!body && ['path', 'circle', 'rect', 'line', 'polygon', 'polyline', 'ellipse', 'stop'].includes(real))) return open + ' />';
  return open + '>' + body + '</' + real + '>';
}

const body = walkKids(frag.childNodes, new Set(), 0);
mkdirSync(outDir, { recursive: true });
const view = `// GENERATED by tools/dc2tsx from ${src.split('/').pop()}. Do not edit by hand: change the design, re-run the converter.
// @ts-nocheck
import { Fragment } from 'react';
import { A, I, css, pc } from './runtime';

export function ${viewName}({ v }: { v: Record<string, any> }) {
  return (<>${body}</>);
}
`;
writeFileSync(`${outDir}/${viewName}.tsx`, view);
writeFileSync(`${outDir}/logic.ts`, `// @ts-nocheck\n'use client';\n// GENERATED by tools/dc2tsx from ${src.split('/').pop()} (logic script). Prototype state + sample data; replace with API calls per docs/PORTING.md.\nimport React from 'react';\nimport { DCLogic } from './runtime';\nconst StreamableLogic = DCLogic;\n${logicSrc}\nexport { Component };\n`);
writeFileSync(`${outDir}/helmet.css`, helmetCss);
console.log(JSON.stringify({ bytes: view.length, ...stats, unresolved: [...new Set(stats.unresolved)].slice(0, 10) }));
