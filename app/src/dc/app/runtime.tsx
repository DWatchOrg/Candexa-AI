'use client';
// Small runtime the converted views need. Mirrors design/prototype/support.js (dc-runtime): logic base class, host
// component, interpolation, inline CSS strings, and :hover/:focus style-<pseudo> attributes.
import React from 'react';

export const A = (x: unknown): any[] => (Array.isArray(x) ? x : []);

/** {{ value }} in text: strings/numbers become <span class="sc-interp">, elements/arrays pass through, null/bool/undefined render nothing. */
export function I(v: any) {
  if (v === undefined || v === null || typeof v === 'boolean') return null;
  if (React.isValidElement(v) || Array.isArray(v)) return <>{v}</>;
  return <span className="sc-interp">{String(v)}</span>;
}

const camel = (s: string) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
export function css(v: any): React.CSSProperties | undefined {
  if (v == null) return undefined;
  if (typeof v === 'object') return v;
  const o: Record<string, string> = {};
  for (const d of String(v).split(';')) {
    const i = d.indexOf(':');
    if (i < 0) continue;
    const p = d.slice(0, i).trim();
    o[p.startsWith('--') ? p : camel(p)] = d.slice(i + 1).trim();
  }
  return o as React.CSSProperties;
}

function importantify(c: string): string {
  const decls: string[] = [];
  let start = 0, depth = 0, quote = '';
  for (let i = 0; i < c.length; i++) {
    const ch = c[i];
    if (quote) { if (ch === '\\') i++; else if (ch === quote) quote = ''; }
    else if (ch === "'" || ch === '"') quote = ch;
    else if (ch === '(') depth++;
    else if (ch === ')') depth = Math.max(0, depth - 1);
    else if (ch === ';' && depth === 0) { decls.push(c.slice(start, i)); start = i + 1; }
  }
  decls.push(c.slice(start));
  return decls.map((d) => d.trim()).filter(Boolean).map((d) => (/!\s*important$/i.test(d) ? d : d + ' !important')).join(';');
}
let sheet: CSSStyleSheet | null = null;
const seen = new Map<string, string>();
function hash(s: string) { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
/** style-hover="..." etc: returns a class whose rule is injected once (client only). */
export function pc(pseudo: string, c: string): string {
  const k = pseudo + '|' + c;
  const hit = seen.get(k);
  if (hit) return hit;
  if (!sheet) { const el = document.createElement('style'); el.setAttribute('data-dc-pseudo', ''); document.head.appendChild(el); sheet = el.sheet; }
  const cls = 'scp' + hash(k);
  const pe = pseudo === 'before' || pseudo === 'after';
  try { sheet!.insertRule(`.${cls}${pe ? '::' : ':'}${pseudo}{${pe ? c : importantify(c)}}`, sheet!.cssRules.length); } catch { /* invalid rule: skip */ }
  seen.set(k, cls);
  return cls;
}

/** Base class of the design's logic script (`class Component extends DCLogic`). */
export class DCLogic {
  state: Record<string, any> = {};
  props: Record<string, any>;
  __host: any;
  constructor(props?: Record<string, any>) { this.props = props || {}; }
  setState(update: any, cb?: () => void) { this.__host && this.__host.__setLogicState(update, cb); }
  forceUpdate() { this.__host && this.__host.forceUpdate(); }
  componentDidMount() {}
  componentDidUpdate(_p?: any) {}
  componentWillUnmount() {}
  renderVals(): Record<string, any> { return {}; }
}

/** Runs a logic class and renders `View` against its renderVals(). */
export class DcHost extends React.Component<{ Logic: any; View: React.ComponentType<{ v: any }>; className?: string } & Record<string, any>, { n: number }> {
  logic: any;
  state = { n: 0 };
  constructor(props: any) {
    super(props);
    const { Logic, View, className, ...rest } = props;
    this.logic = new Logic(rest);
    this.logic.__host = this;
  }
  __setLogicState(update: any, cb?: () => void) {
    const prev = this.logic.state;
    const patch = typeof update === 'function' ? update(prev) : update;
    this.logic.state = { ...prev, ...patch };
    this.setState((s) => ({ n: s.n + 1 }), cb);
  }
  componentDidMount() { this.logic.componentDidMount(); }
  componentDidUpdate(p: any) { this.logic.props = this.userProps(); this.logic.componentDidUpdate(p); }
  componentWillUnmount() { this.logic.componentWillUnmount(); }
  userProps() { const { Logic, View, className, ...rest } = this.props; return rest; }
  render() {
    const { View } = this.props;
    const up = this.userProps();
    this.logic.props = up;
    const v = { ...up, ...(this.logic.renderVals() || {}) };
    return <div className="sc-host" data-sc-name="Candexa App"><View v={v} /></div>;
  }
}
