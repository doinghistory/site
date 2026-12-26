#!/usr/bin/env python3
"""Check that active pages use the shared design tokens and breakpoint rules."""
import ast
import pathlib
import re
import sys
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote

ROOT = pathlib.Path(__file__).resolve().parents[1]
TOKENS = ROOT / 'design-tokens.css'
# Retained redirects and reference experiments — never style sources for the live pages.
ARCHIVE = {'four.html','six.html','nara.html','motion-tour.html','kitaeru-motion.html',
           'learn/abc.html','learn/motion.html','manabu.html','materials-a-v2.html','tou-leftmenu.html'}
WIDTHS = {359,399,639,767,768,959,960,1023,1024}
HEIGHTS = {510,540,680,735,800}
SPACES = {0,4,8,12,16,20,24,28,32,36,40,44,48,52,56,64,72,80,96,112,128}
TYPES = {12,14,16,18,20,24,28,32,36,40,48,56,64,72}
errors = []
seen = set()
css_sources = []
def err(path, msg): errors.append(f'{path.relative_to(ROOT)}: {msg}')
def local(path, value):
    u = urlsplit(value)
    if u.scheme or u.netloc or not u.path: return None
    return ((ROOT if u.path.startswith('/') else path.parent) / unquote(u.path).lstrip('/')).resolve()
# A live page cannot silently drop out of the browser test matrix.
matrix=ast.parse((ROOT/'scripts/visual-check.py').read_text(encoding='utf-8'))
pages=next(ast.literal_eval(n.value) for n in matrix.body if isinstance(n,ast.Assign) and n.targets[0].id=='PAGES')
covered={url+'index.html' if url.endswith('/') else url for url,anchor in pages.values()}
scripts=set()
class Page(HTMLParser):
    def __init__(self):
        super().__init__(); self.links=[]; self.styles=[]; self.in_style=False
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if tag=='link' and 'stylesheet' in (a.get('rel') or '').split(): self.links.append(a.get('href',''))
        if tag=='script' and a.get('src'):
            source=local(path,a['src'])
            if source: scripts.add(source)
        if 'style' in a: self.styles.append(a['style'])
        if tag=='style': self.in_style=True
    def handle_endtag(self, tag):
        if tag=='style': self.in_style=False
    def handle_data(self,data):
        if self.in_style: self.styles.append(data)
def visit_css(path):
    if path in seen: return
    seen.add(path)
    if not path.is_file(): err(path,'missing stylesheet'); return
    s=path.read_text(encoding='utf-8')
    css_sources.append((path,s))
    for m in re.finditer(r'@import\s+(?:url\(\s*)?[\'"]?([^\'"\s;)]+)',s):
        p=local(path,m[1])
        if p: visit_css(p)
for path in sorted(ROOT.rglob('*.html')):
    rel=path.relative_to(ROOT).as_posix()
    if rel in ARCHIVE or any(part.startswith('.') for part in path.relative_to(ROOT).parts): continue
    if rel not in covered: err(path,"add page to scripts/visual-check.py PAGES")
    scripts.add(path)
    p=Page(); p.feed(path.read_text(encoding='utf-8'))
    links=[l for v in p.links if (l:=local(path,v)) is not None]
    if TOKENS not in links: err(path,'include design-tokens.css before page styles')
    elif links.index(TOKENS)!=0: err(path,'design-tokens.css must precede other local CSS')
    for l in links: visit_css(l)
    css_sources.extend((path,s) for s in p.styles)
if not TOKENS.is_file():
    raise SystemExit('Missing design-tokens.css')
t=TOKENS.read_text(encoding='utf-8')
space_defs = re.findall(r'(--space-[\w-]+)\s*:\s*([^;{}]+)',t)
seen_steps=set()
for name,value in space_defs:
    step=name.removeprefix('--space-')
    if step.isdigit():
        if int(step) not in SPACES or value.strip()!=step+'px' or step in seen_steps:
            err(TOKENS,f'invalid spacing token {name} = {value}')
        seen_steps.add(step)
    elif not re.fullmatch(r'var\(--space-\d+\)',value.strip()):
        err(TOKENS,'spacing aliases must reference a single step: '+name)
if {int(n) for n in seen_steps} != SPACES:
    err(TOKENS, 'spacing scale does not match DESIGN.md')
for name,val in re.findall(r'(--(?:layout-side|grid-gap|panel-pad|nav-gap|row-pad|edge|title-gap))\s*:\s*([^;{}]+)',t):
    if not re.fullmatch(r'var\(--space-\d+\)',val.strip()): err(TOKENS,'unexpected layout spacing: '+name)
for n,v in re.findall(r'--space-(\d+)\s*:\s*(\d+)px\s*;',t):
    if int(n) not in SPACES or n!=v: err(TOKENS,f'invalid spacing step {n}: {v}px')
for n,v in re.findall(r'--type-(\d+)\s*:\s*([\d.]+)rem\s*;',t):
    if int(n) not in TYPES or abs(float(v)*16-int(n))>.01: err(TOKENS,f'invalid type step {n}: {v}rem')
# Strip comments/strings and var() references before checking actual dimensions,
# so numerals in token names and data-URLs never look like hardcoded styles.
declaration=re.compile(r'(?<![\w-])([a-z-]+)\s*:\s*([^;{}]+)')
raw=re.compile(r'(?<![\w.-])(?:-?\d+(?:\.\d+)?|-?\.\d+)(?:px|rem|em|dvh|svh|vh|vw|vmin|vmax|cqw|cqh|ch|%)\b|(?<![\w.-])(?:\d+(?:\.\d+)?|\.\d+)%')
# JS assignments and HTML templates must follow the same rule as stylesheets.
for path in scripts:
    if not path.is_file():
        err(path,'missing script')
        continue
    js=path.read_text(encoding='utf-8')
    for prop,value in re.findall(r"""\.style\.(\w+)\s*=\s*['"`]([^'"`]*)""",js):
        prop=re.sub('[A-Z]',lambda m:'-'+m[0].lower(),prop)
        css_sources.append((path,value if prop=='css-text' else prop+':'+value))
    for prop,value in re.findall(r"""\.style\.setProperty\(\s*['"]([\w-]+)['"]\s*,\s*['"`]([^'"`]*)""",js):
        css_sources.append((path,prop+':'+value))
    if path.suffix=='.js':
        css_sources.extend((path,v) for v in re.findall(r"""\bstyle=['"]([^'"]+)""",js))
shared=set(re.findall(r'(--[\w-]+)\s*:',t))
for path,s in css_sources:
    s=re.sub(r'/\*.*?\*/','',s,flags=re.S)
    for kind,n in re.findall(r'\((?:min|max)-(width|height):\s*(\d+)px\)',s):
        if int(n) not in (WIDTHS if kind=='width' else HEIGHTS): err(path,f'non-standard {kind} breakpoint: {n}px')
    if path==TOKENS: continue
    for m in declaration.finditer(s):
        p,v=m.groups()
        p=p if p.startswith('--') else p.lower()
        if p.startswith('--') and (p in shared or p.startswith(('--shadow-','--blur-'))):
            err(path,'do not override shared token '+p)
        if p.startswith('--') and re.search(r'(?<![\w.-])\d+(?:\.\d+)?(?:px|rem)\b',v):
            err(path,'unapproved local size '+p)
        if p.endswith(('box-shadow','text-shadow')) and not re.fullmatch(r'\s*(?:inherit|none|var\(--shadow-[\w-]+\))\s*',v):
            err(path,'use shared shadow token for '+p)
        if p.endswith('filter') and re.search(r'(drop-shadow|blur)\(',v,re.I):
            err(path,'use a shared filter token')
        if p.startswith('--'):
            if p.startswith(('--space-', '--type-', '--radius-', '--control-', '--size-')) or p in ('--edge','--grid-gap','--layout-side','--panel-pad','--row-pad','--nav-gap','--title-gap'):
                err(path,'shared tokens may not be redefined locally: '+p)
            continue
        if p.startswith(('margin','padding')) or p in ('gap','row-gap','column-gap'):
            for ref in re.findall(r'var\((--[\w-]+)',v):
                if not ref.startswith('--space-') and ref not in {
                    '--gap','--layout-side','--edge','--grid-gap','--side','--panel-pad','--row-pad','--nav-gap','--title-gap',
                    '--menu-art','--menu-thumb','--menu-height','--size-990','--head','--clear','--cover-gap','--cover-side',
                    '--cover-top','--cover-heading-inset','--poem-inset','--gate-offset','--control-height'
                }:
                    err(path,'unapproved spacing source: '+ref)
        if p in ('font-size','font') or p.endswith('radius'):
            for ref in re.findall(r'var\((--[\w-]+)',v):
                if p.endswith('radius') and not ref.startswith('--radius-'): err(path,'invalid radius token '+ref)
                if p=='font-size' and not ref.startswith('--type-') and ref!='--verse': err(path,'invalid type token '+ref)
        if re.search(r'var\([^,()]+,\s*[^)]*\d(?:px|rem|em|vw|vh)',v):
            err(path,'unapproved token fallback for '+p)
        v=re.sub(r'var\([^()]*\)','TOKEN',v)
        v=re.sub(r'\s*!important\s*','',v)
        fixed=bool(re.search(r'(?<![\w.-])(?:-?\d+(?:\.\d+)?|-?\.\d+)(?:px|rem)\b',v))
        spacing=p.startswith(('margin','padding','scroll-margin','scroll-padding')) or p in ('gap','row-gap','column-gap')
        typography=p in ('font','font-size')
        rounding=p.endswith('radius') and p!='radius'
        sizing=p.startswith(('inset-','grid-auto-')) or p in ('width','height','inline-size','block-size','min-width','min-height','max-width','max-height','min-inline-size','max-inline-size','min-block-size','max-block-size','flex-basis','grid-template-columns','grid-template-rows','grid-auto-columns','grid-auto-rows','inset','inset-inline','inset-block','top','left','right','bottom','perspective')
        if ((spacing or typography or rounding) and raw.search(v)) or (sizing and fixed):
            # The regex can see media conditions as declarations, but they are checked above.
            if p in ('min-width','max-width','min-height','max-height') and ')' in v and '@media' in s[max(0,m.start()-20):m.start()]: continue
            err(path,f'use a token for {p}: {m[2].strip()[:100]}')
# All variables defined somewhere in the active styles or by active JS.
defs=set(re.findall(r'(--[\w-]+)\s*:', '\n'.join(s for _,s in css_sources)))
defs.update(re.findall(r'setProperty\([\'"](--[\w-]+)[\'"]', '\n'.join(f.read_text(encoding='utf-8') for f in ROOT.rglob('*.js') if not any(x.startswith('.') for x in f.relative_to(ROOT).parts))))
for path,s in css_sources:
    for name in sorted(set(re.findall(r'var\(\s*(--[\w-]+)',s))-defs):
        # A documented default is valid for optional custom properties.
        if re.search(r'var\(\s*'+re.escape(name)+r'\s*,',s): continue
        err(path,'undefined token '+name)
if errors:
    print('\n'.join(dict.fromkeys(errors)),file=sys.stderr)
    raise SystemExit(1)
print(f'Design tokens and breakpoints: PASS ({len(seen)} local stylesheets)')
