#!/usr/bin/env python3
"""Build the Candexa blog (static pages) from web/tools/blog/posts/*.md.
Run from the repo root:  python3 web/tools/blog/build.py
Writes web/public/blog/ (index, one page per article, feed.xml, images) and web/public/sitemap.xml.
Add a post = add a markdown file in posts/ (front matter: title, slug, date, status, summary, tags, cta, hero_image)
and a photo in images/<slug>.jpg, then run this. Posts with status: draft are skipped."""
import re, json, html, glob, pathlib, datetime
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parent
PUB = ROOT.parent.parent / 'public'
OUT = PUB / 'blog'
SITE = 'https://candexa.ai'
TAGS = {  # tags per slug come from front matter; topic order below
}
def esc(s): return html.escape(s)
def inline(s):
    s = html.escape(s, quote=False)
    s = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', s)
    s = s.replace('www.candexa.ai', '<a href="https://candexa.ai">www.candexa.ai</a>')
    return s
def parse(f):
    t = f.read_text(); _, fm, body = t.split('---\n', 2)
    d = dict(re.findall(r'^(\w+): (.*)$', fm, re.M))
    d['title'] = d['title'].strip('"'); d['summary'] = d['summary'].strip('"')
    d['tags'] = [x.strip() for x in d['tags'].strip('[]').split(',')]
    body = body.strip(); out = []; buf = []; kind = None; n = 0
    def flush():
        nonlocal buf, kind
        if buf: out.append('<%s>%s</%s>' % (kind, ''.join('<li>%s</li>' % b for b in buf), kind)); buf = []; kind = None
    for line in body.split('\n'):
        if line.startswith('## '):
            flush(); n += 1; out.append('<h2 id="s%d">%s</h2>' % (n, inline(line[3:])))
        elif line.startswith('- '):
            if kind != 'ul': flush(); kind = 'ul'
            buf.append(inline(line[2:]))
        elif re.match(r'\d+\. ', line):
            if kind != 'ol': flush(); kind = 'ol'
            buf.append(inline(re.sub(r'^\d+\. ', '', line)))
        elif not line.strip(): flush()
        else: flush(); out.append('<p>%s</p>' % inline(line))
    flush()
    d['html'] = ''.join(out); d['words'] = len(body.split()); d['text'] = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', d['html']))
    d['mins'] = max(1, round(d['words'] / 200))
    d['audience'] = 'Candidates' if d['cta'] == 'open' else 'Teams and leaders'
    return d
posts = [p for p in (parse(pathlib.Path(f)) for f in sorted(glob.glob(str(ROOT / 'posts' / '*.md')))) if p['status'] == 'published']
posts.sort(key=lambda p: p['date'], reverse=True)
posts.sort(key=lambda p: p.get('featured') != 'true')
tslug = lambda t: re.sub(r'[^a-z]+', '-', t.lower()).strip('-')
topics = sorted({t for p in posts for t in p['tags']})
def fmt(d): return datetime.date.fromisoformat(d).strftime('%-d %B %Y')
# images
(OUT / 'img').mkdir(parents=True, exist_ok=True)
for p in posts:
    im = Image.open(ROOT / 'images' / (p['slug'] + '.jpg')).convert('RGB')
    a = im.copy(); a.thumbnail((1600, 1600)); a.save(OUT / 'img' / (p['slug'] + '.jpg'), quality=80, optimize=True, progressive=True)
    w, h = im.size; tw, th = 1200, 630; s = max(tw / w, th / h); b = im.resize((int(w * s) + 1, int(h * s) + 1))
    l, t = (b.width - tw) // 2, (b.height - th) // 3; b.crop((l, t, l + tw, t + th)).save(OUT / 'img' / (p['slug'] + '-og.jpg'), quality=82, optimize=True)
FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&family=Source+Serif+4:opsz,wght@8..60,600;8..60,700&display=swap" rel="stylesheet">'
CSS = '''<style>
:root{--ink:#20191D;--soft:#5E5358;--org:#FF8233;--str:#C3540F;--peach:#F8D8D0;--cream:#FEF9F5}
*,*::before,*::after{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--cream);color:var(--ink);font-family:'DM Sans',system-ui,sans-serif;line-height:1.6;-webkit-font-smoothing:antialiased}
a{color:var(--str);text-underline-offset:3px}a:hover{color:#9A410B}
:focus-visible{outline:2px solid var(--str);outline-offset:3px}
.skip{position:absolute;left:-999px}.skip:focus{left:16px;top:16px;background:#fff;padding:8px 12px;z-index:200}
#prog{position:fixed;left:0;top:0;height:3px;width:0;background:var(--str);z-index:120}
.nav{position:sticky;top:0;z-index:100;background:rgba(254,249,245,.88);backdrop-filter:saturate(1.8) blur(20px);-webkit-backdrop-filter:saturate(1.8) blur(20px);border-bottom:1px solid rgba(32,25,29,.08)}
.nav .in{max-width:1280px;margin:0 auto;height:64px;padding:0 24px;display:flex;align-items:center;gap:32px}
.nav img{height:26px;display:block}
.nav nav{display:flex;gap:4px;margin:0 auto;flex-wrap:wrap}
.nav nav a{padding:8px 14px;border-radius:999px;font-size:14px;font-weight:500;text-decoration:none;color:var(--soft)}
.nav nav a:hover{color:var(--ink);background:rgba(32,25,29,.06)}.nav nav a[aria-current=page]{color:var(--ink);background:rgba(32,25,29,.06)}
.nav .r{display:flex;align-items:center;gap:8px}.nav .r a{padding:8px 12px;font-size:14px;font-weight:500;color:var(--ink);text-decoration:none}
.nav .r a.b{padding:9px 16px;color:#fff;background:var(--str);border-radius:999px}.nav .r a.b:hover{background:#A8470B}
@media(max-width:820px){.nav nav{display:none}.nav .in{justify-content:space-between}}
.wrap{max-width:1120px;margin:0 auto;padding:0 24px}
.lab{font-size:12px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:var(--str)}
.serif{font-family:'Source Serif 4',Georgia,serif;font-weight:700;letter-spacing:-.02em}
.hero{padding:clamp(48px,7vw,96px) 0 16px}.hero h1{margin:8px 0 12px;font-weight:300;font-size:clamp(38px,5.4vw,68px);line-height:1.04;letter-spacing:-.03em}.hero h1 b{font-family:'Source Serif 4',Georgia,serif;font-weight:700}
.hero p{margin:0;max-width:620px;color:var(--soft);font-size:19px}
.tools{position:sticky;top:64px;z-index:50;background:var(--cream);padding:14px 0;margin-top:24px;border-bottom:1px solid var(--peach);display:flex;flex-direction:column;gap:12px}
.row{display:flex;gap:12px;flex-wrap:wrap;align-items:center}
.search{flex:1;min-width:240px;position:relative}.search input{width:100%;padding:12px 44px 12px 16px;font:inherit;border:1px solid #D9CCC4;border-radius:10px;background:#fff}.search kbd{position:absolute;right:12px;top:11px;border:1px solid #D9CCC4;border-radius:4px;padding:0 7px;font-size:13px;color:var(--soft)}
.seg{display:flex;border:1px solid #D9CCC4;border-radius:10px;overflow:hidden;background:#fff}.seg button{all:unset;cursor:pointer;padding:11px 16px;font-size:14px;font-weight:500}.seg button[aria-pressed=true]{background:var(--ink);color:#fff}
.chips{display:flex;gap:8px;flex-wrap:wrap}.chip{all:unset;cursor:pointer;padding:7px 14px;border-radius:999px;border:1px solid #D9CCC4;background:#fff;font-size:14px;font-weight:500}.chip[aria-pressed=true]{background:var(--str);border-color:var(--str);color:#fff}.chip small{opacity:.7;margin-left:4px}
.count{font-size:14px;color:var(--soft);margin:20px 0 8px}
.feat{display:grid;grid-template-columns:1.2fr 1fr;background:#171215;color:#fff;border-radius:16px;overflow:hidden;text-decoration:none;margin:16px 0 32px}.feat:hover{color:#fff}.feat img{width:100%;height:100%;min-height:300px;object-fit:cover;display:block}.feat div{padding:40px;display:flex;flex-direction:column;justify-content:center;gap:12px}.feat h2{font-family:'Source Serif 4',Georgia,serif;font-size:clamp(26px,3vw,36px);line-height:1.12;margin:0;letter-spacing:-.02em}.feat p{margin:0;color:#E4D8D0}.feat .lab{color:#FFB27F}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:24px}
.card{display:flex;flex-direction:column;background:#fff;border:1px solid var(--peach);border-radius:16px;overflow:hidden;text-decoration:none;color:inherit;transition:border-color .15s}.card:hover{border-color:var(--org);color:inherit}.card img{width:100%;height:190px;object-fit:cover;display:block}.card div{padding:20px;display:flex;flex-direction:column;gap:8px;flex:1}.card h3{font-family:'Source Serif 4',Georgia,serif;font-size:21px;line-height:1.22;margin:0;letter-spacing:-.01em}.card p{margin:0;color:var(--soft);font-size:15px}.meta{font-size:13px;color:var(--soft);margin-top:auto}
.empty{padding:48px;text-align:center;color:var(--soft);background:#fff;border-radius:16px;border:1px dashed #D9CCC4}
.crumb{padding:32px 0 8px;font-size:14px;color:var(--soft)}.crumb a{color:var(--soft)}
.art{display:grid;grid-template-columns:minmax(0,720px) 240px;gap:56px;justify-content:center;padding-top:8px}
.art h1{font-family:'Source Serif 4',Georgia,serif;font-weight:700;letter-spacing:-.025em;font-size:clamp(32px,4.4vw,48px);line-height:1.1;margin:8px 0 12px}
.dek{font-size:20px;color:var(--soft);margin:0 0 16px}
.byline{display:flex;gap:16px;flex-wrap:wrap;font-size:14px;color:var(--soft);padding-bottom:20px;border-bottom:1px solid var(--peach)}.byline b{color:var(--ink);font-weight:600}
.heroimg{width:100%;height:auto;border-radius:16px;margin:24px 0;display:block}
.body h2{font-size:25px;line-height:1.25;margin:40px 0 8px;font-weight:600;scroll-margin-top:100px;letter-spacing:-.01em}.body p,.body li{font-size:19px;line-height:1.7}.body li{margin:6px 0}
aside.toc{position:sticky;top:100px;align-self:start;font-size:14px;border-left:2px solid var(--peach);padding-left:16px}aside.toc b{display:block;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--str);margin-bottom:8px;font-weight:600}aside.toc a{display:block;color:var(--soft);text-decoration:none;padding:5px 0}aside.toc a.on{color:var(--ink);font-weight:600}
.share button{all:unset;cursor:pointer;margin-top:20px;padding:8px 14px;border:1px solid #D9CCC4;border-radius:8px;font-size:14px;background:#fff}
.cta{margin:48px 0;padding:32px;background:#171215;color:#fff;border-radius:16px;display:flex;flex-direction:column;gap:12px;align-items:flex-start}.cta h3{font-family:'Source Serif 4',Georgia,serif;font-size:28px;margin:0;letter-spacing:-.02em}.cta p{margin:0;color:#E4D8D0}.cta a{padding:13px 22px;border-radius:999px;background:var(--str);color:#fff;font-weight:600;text-decoration:none}.cta a:hover{background:#A8470B;color:#fff}
.pn{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:32px 0}.pn a{display:block;padding:20px;border:1px solid var(--peach);border-radius:16px;text-decoration:none;color:var(--ink);background:#fff}.pn a small{display:block;color:var(--str);font-weight:600;font-size:12px;letter-spacing:.12em;text-transform:uppercase}.pn a:last-child{text-align:right}.pn a:hover{border-color:var(--org)}
h2.sec{font-family:'Source Serif 4',Georgia,serif;font-size:30px;margin:56px 0 16px;letter-spacing:-.02em}
footer{background:#171215;color:#BFB1A9;margin-top:96px;padding:40px 24px;font-size:14px}footer .in{max-width:1120px;margin:0 auto;display:flex;gap:24px;flex-wrap:wrap;justify-content:space-between}footer a{color:#BFB1A9;text-decoration:none;margin-right:20px}footer a:hover{color:#FEF9F5}
@media(max-width:820px){.tools{position:static}.chips{flex-wrap:nowrap;overflow-x:auto;padding-bottom:6px}.chip{flex:none}}
@media(max-width:900px){.art{grid-template-columns:1fr}aside.toc{display:none}.feat{grid-template-columns:1fr}.pn{grid-template-columns:1fr}.pn a:last-child{text-align:left}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}*{transition:none!important}}
</style>'''
def head(title, desc, url, img=None, typ='website', extra=''):
    img = img or SITE + '/assets/og-image.jpg?v=2'
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="icon" type="image/png" href="/favicon.png">
<script src="/track.js" defer></script>
<link rel="canonical" href="{url}">
<link rel="alternate" type="application/rss+xml" title="Candexa blog" href="{SITE}/blog/feed.xml">
<meta property="og:type" content="{typ}">
<meta property="og:site_name" content="Candexa">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{esc(title)}">
<meta name="twitter:description" content="{esc(desc)}">
<meta name="twitter:image" content="{img}">
{extra}{FONTS}
{CSS}
</head>
<body>
<a class="skip" href="#main">Skip to content</a><div id="prog"></div>
<div class="nav"><div class="in"><a href="/" aria-label="Candexa AI home"><img src="/assets/candexa-logo.png" alt="Candexa AI"></a><nav aria-label="Main"><a href="/product">Platform</a><a href="/product#how">How it works</a><a href="/why">Why Candexa</a><a href="/pricing">Pricing</a><a href="/blog/" aria-current="page">Blog</a></nav><div class="r"><a href="https://app.candexa.ai/sign-in">Sign in</a><a class="b" href="/join">Book a demo</a></div></div></div>
'''
FOOT = '''<footer><div class="in"><div><a href="/product">Platform</a><a href="/why">Why Candexa</a><a href="/pricing">Pricing</a><a href="/blog/">Blog</a><a href="/join">Book a demo</a><a href="/join?waitlist">Request Pilot</a></div><div><a href="/privacy">Privacy</a><a href="/terms">Terms</a> &copy; Candexa AI</div></div></footer>'''
def card(p): return f'<a class="card" href="/blog/{p["slug"]}"><img src="/blog/img/{p["slug"]}.jpg" alt="" loading="lazy" width="1600" height="900"><div><span class="lab">{esc(p["tags"][0])}</span><h3>{esc(p["title"])}</h3><p>{esc(p["summary"])}</p><span class="meta">{p["mins"]} min read &middot; {p["audience"]}</span></div></a>'
CTA = {'open': ('Build your AI fluency profile', 'Work through realistic AI simulations and show employers how you decide, prompt, evaluate and govern.', 'Join Candexa Open', 'https://app.candexa.ai'),
       'pilot': ('See where your team stands', 'Candexa evaluates how your people work with AI on your own work and builds the training that closes the gaps.', 'Join the pilot programme', '/join?waitlist')}
# index
data = [{k: p[k] for k in ('slug', 'title', 'summary', 'tags', 'audience', 'mins', 'text')} for p in posts]
idx = head('Blog | Candexa AI', 'Evidence-led writing on auditing AI use, team AI efficiency and output, the value of AI, and building people who lead AI.', SITE + '/blog/', SITE + '/blog/img/' + posts[0]['slug'] + '-og.jpg')
idx += f'''<main id="main"><div class="wrap">
<section class="hero"><span class="lab">The Candexa blog</span><h1><b>Ideas on</b> AI fluency at work</h1><p>Evidence-led writing on auditing AI use, team efficiency and output, and building people who lead AI.</p></section>
<div class="tools"><div class="row"><label class="search"><span class="skip">Search articles</span><input id="q" type="search" placeholder="Search articles"><kbd>/</kbd></label><div class="seg" id="aud" role="group" aria-label="Audience"></div></div><div class="chips" id="topics" role="group" aria-label="Topics"></div></div>
<div id="res"><div class="grid">{''.join(card(p) for p in posts)}</div></div>
</div></main>{FOOT}
<script>
const POSTS={json.dumps(data, ensure_ascii=False).replace('</', '<\\/')};
const TOPICS={json.dumps(topics)};
const $=s=>document.querySelector(s);const slug=t=>t.toLowerCase().replace(/[^a-z]+/g,'-').replace(/^-|-$/g,'');
const esc=s=>s.replace(/[&<>"]/g,c=>({{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}}[c]));
const p0=new URLSearchParams(location.search);
let st={{q:p0.get('q')||'',aud:p0.get('for')||'All',topic:TOPICS.find(t=>slug(t)===p0.get('topic'))||''}};
const AUD=['All','Teams and leaders','Candidates'];
const card=p=>`<a class="card" href="/blog/${{p.slug}}"><img src="/blog/img/${{p.slug}}.jpg" alt="" loading="lazy" width="1600" height="900"><div><span class="lab">${{esc(p.tags[0])}}</span><h3>${{esc(p.title)}}</h3><p>${{esc(p.summary)}}</p><span class="meta">${{p.mins}} min read &middot; ${{p.audience}}</span></div></a>`;
function url(){{const u=new URLSearchParams();if(st.q)u.set('q',st.q);if(st.aud!=='All')u.set('for',st.aud);if(st.topic)u.set('topic',slug(st.topic));history.replaceState(null,'',location.pathname+(u.toString()?'?'+u:''))}}
function ctrl(){{$('#aud').innerHTML=AUD.map(a=>`<button aria-pressed="${{st.aud===a}}" data-a="${{a}}">${{a}}</button>`).join('');
 $('#topics').innerHTML=`<button class="chip" aria-pressed="${{!st.topic}}" data-t="">All topics</button>`+TOPICS.map(t=>`<button class="chip" aria-pressed="${{st.topic===t}}" data-t="${{esc(t)}}">${{esc(t)}}<small>${{POSTS.filter(p=>p.tags.includes(t)).length}}</small></button>`).join('');
 document.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{{st.aud=b.dataset.a;go()}});document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{{st.topic=b.dataset.t;go()}})}}
function list(){{const q=st.q.trim().toLowerCase();return POSTS.filter(p=>(st.aud==='All'||p.audience===st.aud)&&(!st.topic||p.tags.includes(st.topic))&&(!q||(p.title+' '+p.summary+' '+p.tags.join(' ')+' '+p.text).toLowerCase().includes(q)))}}
function go(){{ctrl();url();const L=list(),f=!st.q&&!st.topic&&st.aud==='All'?L[0]:null,rest=f?L.slice(1):L,filt=st.q||st.topic||st.aud!=='All';
 $('#res').innerHTML=`<p class="count" role="status" aria-live="polite">${{L.length}} article${{L.length===1?'':'s'}}${{st.topic?' in '+esc(st.topic):''}}${{st.q?' matching "'+esc(st.q)+'"':''}}${{filt?' &middot; <a href="/blog/" id="clr">Clear filters</a>':''}}</p>`+
 (f?`<a class="feat" href="/blog/${{f.slug}}"><img src="/blog/img/${{f.slug}}.jpg" alt="" width="1600" height="900"><div><span class="lab">Featured &middot; ${{esc(f.tags[0])}}</span><h2>${{esc(f.title)}}</h2><p>${{esc(f.summary)}}</p><span class="meta" style="color:#E4D8D0">${{f.mins}} min read</span></div></a>`:'')+
 (L.length?`<div class="grid">${{rest.map(card).join('')}}</div>`:`<div class="empty"><b>No articles match.</b><br>Try a different word or <a href="/blog/">clear the filters</a>.</div>`);
 const c=$('#clr');if(c)c.onclick=e=>{{e.preventDefault();st={{q:'',aud:'All',topic:''}};$('#q').value='';go()}}}}
$('#q').value=st.q;$('#q').oninput=e=>{{st.q=e.target.value;go()}};
addEventListener('keydown',e=>{{if(e.key==='/'&&!/input/i.test(document.activeElement.tagName)){{e.preventDefault();$('#q').focus()}}}});
go();
</script></body></html>'''
(OUT / 'index.html').write_text(idx)
# articles
for i, p in enumerate(posts):
    url = f'{SITE}/blog/{p["slug"]}'; img = f'{SITE}/blog/img/{p["slug"]}-og.jpg'
    heads = re.findall(r'<h2 id="(s\d+)">(.*?)</h2>', p['html'])
    rel = sorted((x for x in posts if x is not p), key=lambda x: -(len(set(x['tags']) & set(p['tags'])) + (.5 if x['audience'] == p['audience'] else 0)))[:3]
    prev, nxt = posts[(i - 1) % len(posts)], posts[(i + 1) % len(posts)]
    c = CTA[p['cta']]
    ld = json.dumps({'@context': 'https://schema.org', '@type': 'Article', 'headline': p['title'], 'description': p['summary'], 'image': img, 'datePublished': p['date'], 'author': {'@type': 'Organization', 'name': 'Candexa Editorial'}, 'publisher': {'@type': 'Organization', 'name': 'Candexa AI', 'url': SITE}, 'mainEntityOfPage': url})
    pg = head(p['title'] + ' | Candexa blog', p['summary'], url, img, 'article', f'<script type="application/ld+json">{ld}</script>\n')
    pg += f'''<main id="main"><div class="wrap"><nav class="crumb" aria-label="Breadcrumb"><a href="/blog/">Blog</a> / <a href="/blog/?topic={tslug(p['tags'][0])}">{esc(p['tags'][0])}</a></nav>
<div class="art"><article><span class="lab">{' &middot; '.join(esc(t) for t in p['tags'])}</span><h1>{esc(p['title'])}</h1><p class="dek">{esc(p['summary'])}</p>
<div class="byline"><span>By <b>Candexa Editorial</b>, Marketing</span><span>{fmt(p['date'])}</span><span>{p['mins']} min read</span></div>
<img class="heroimg" src="/blog/img/{p['slug']}.jpg" alt="" width="1600" height="900"><div class="body">{p['html']}</div>
<div class="share"><button id="cp" type="button">Copy link</button></div>
<div class="cta"><h3>{c[0]}</h3><p>{c[1]}</p><a href="{c[3]}">{c[2]}</a></div>
<div class="pn"><a href="/blog/{prev['slug']}"><small>Previous</small>{esc(prev['title'])}</a><a href="/blog/{nxt['slug']}"><small>Next</small>{esc(nxt['title'])}</a></div></article>
<aside class="toc" aria-label="On this page"><b>On this page</b>{''.join(f'<a href="#{a}">{b}</a>' for a, b in heads)}</aside></div>
<h2 class="sec">Keep reading</h2><div class="grid">{''.join(card(x) for x in rel)}</div></div></main>{FOOT}
<script>
const hs=[...document.querySelectorAll('.body h2')],tl=[...document.querySelectorAll('.toc a')],pr=document.getElementById('prog');
function on(){{const h=document.documentElement;pr.style.width=(scrollY/(h.scrollHeight-innerHeight)*100)+'%';let cur=null;hs.forEach(x=>{{if(x.getBoundingClientRect().top<140)cur=x.id}});tl.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+cur))}}
addEventListener('scroll',on,{{passive:true}});on();
document.getElementById('cp').onclick=async e=>{{try{{await navigator.clipboard.writeText(location.href.split('#')[0]);e.target.textContent='Copied'}}catch(_){{e.target.textContent='Copy from the address bar'}}}};
</script></body></html>'''
    (OUT / (p['slug'] + '.html')).write_text(pg)
# feed
items = ''.join(f'<item><title>{esc(p["title"])}</title><link>{SITE}/blog/{p["slug"]}</link><guid>{SITE}/blog/{p["slug"]}</guid><pubDate>{datetime.datetime.fromisoformat(p["date"]).strftime("%a, %d %b %Y 08:00:00 GMT")}</pubDate><description>{esc(p["summary"])}</description></item>' for p in posts)
(OUT / 'feed.xml').write_text(f'<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Candexa blog</title><link>{SITE}/blog/</link><description>Ideas on AI fluency at work</description>{items}</channel></rss>')
# sitemap
pages = ['/', '/product', '/why', '/pricing', '/join', '/blog/'] + [f'/blog/{p["slug"]}' for p in posts]
(PUB / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + ''.join(f'<url><loc>{SITE}{u}</loc></url>' for u in pages) + '</urlset>')
(PUB / 'robots.txt').write_text(f'User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /admin\nSitemap: {SITE}/sitemap.xml\n')
print(len(posts), 'posts built')
