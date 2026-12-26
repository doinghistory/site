#!/usr/bin/env python3
"""Render the public frontend from a checkout, save screenshots and report layout regressions."""
import argparse, json, os, pathlib, threading, http.server, functools
from playwright.sync_api import sync_playwright

PAGES = {
    'top': ('index.html', '#gates'),
    'learn': ('learn/', '#catalog'),
    'solve': ('tou.html', '#choices'),
    'practice': ('kitaeru.html', '#practice-options'),
    'watch': ('miru.html', '#materials'),
    'research': ('shiraberu.html', '#content'),
    'visit': ('meguru.html', '#journal'),
}
SIZES = [(360, 720), (390, 844), (768, 1024), (1024, 768), (1366, 900), (844, 390)]
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_): pass

def run(args):
    out = pathlib.Path(args.output).resolve(); out.mkdir(parents=True, exist_ok=True)
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(pathlib.Path(args.root).resolve())))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    origin = 'http://127.0.0.1:'+str(server.server_port)
    results=[]
    with sync_playwright() as p:
        opts={'headless':True,'args':['--no-sandbox','--disable-dev-shm-usage']}
        if args.chromium: opts['executable_path']=args.chromium
        browser=p.chromium.launch(**opts)
        for w,h in ([(390,844),(1366,900)] if args.quick else SIZES):
            ctx=browser.new_context(viewport={'width':w,'height':h},device_scale_factor=1,reduced_motion='no-preference' if args.motion else 'reduce')
            if args.csv:
                def route(r):
                    r.fulfill(path=args.csv,content_type='text/csv; charset=utf-8',headers={'Access-Control-Allow-Origin':'*'})
                ctx.route('https://docs.google.com/spreadsheets/**',route)
            # The complete offline fallback can also be tested without Google/fonts.
            if args.offline:
                ctx.route('https://**/*',lambda r: r.abort() if not (args.csv and r.request.url.startswith('https://docs.google.com/spreadsheets/')) else route(r))
            for name,(path,anchor) in PAGES.items():
                page=ctx.new_page(); errors=[]; bad=[]
                page.on('pageerror',lambda e:errors.append(str(e)))
                page.on('response',lambda r:bad.append(r.url.replace(origin,'')) if r.status>=400 and r.url.startswith(origin) else None)
                page.goto(origin+'/'+path,wait_until='domcontentloaded',timeout=20000)
                page.evaluate('document.fonts.ready')
                page.wait_for_timeout(220 if args.offline else 700)
                def snap(state):
                    page.screenshot(path=str(out/f'{name}-{w}x{h}-{state}.png'),animations='disabled',timeout=15000)
                    checks=page.evaluate('''() => {
                        const e=document.documentElement, header=document.querySelector('.mast'), brand=header?.querySelector('.site-brand'), menu=header?.querySelector('.site-menu-button');
                        const br=brand?.getBoundingClientRect(), mr=menu?.getBoundingClientRect();
                        return {width:e.clientWidth,scrollWidth:e.scrollWidth, headerAligned: !br || !mr || br.right<=mr.left, badImages:[...document.images].filter(i=>i.complete&&!i.naturalWidth&&i.getBoundingClientRect().width>0&&i.src.startsWith(location.origin)).map(i=>new URL(i.src).pathname).slice(0,8)}
                    }''')
                    return dict(state=state,**checks)
                states=[snap('hero')]
                found=page.locator(anchor).count()
                if found:
                    page.locator(anchor).first.evaluate("el=>el.scrollIntoView({block:'start',behavior:'instant'})")
                    page.wait_for_timeout(180)
                    states.append(snap('content'))
                else: errors.append('Missing entry anchor '+anchor)
                # Shared navigation is checked on every size at least once.
                if name=='top':
                    page.locator('.site-menu-button').click()
                    page.wait_for_timeout(120)
                    states.append(snap('menu'))
                    page.keyboard.press('Escape')
                # Exercise meaningful controls in the two dynamic catalogues.
                if name=='learn':
                    page.locator('.wing').nth(3).click()
                    page.wait_for_timeout(160)
                    page.locator('.dial').hover()
                    page.mouse.wheel(0,100)
                    page.wait_for_timeout(180)
                    states.append(snap('unit'))
                if name=='solve':
                    page.locator('[data-book="1"]').click()
                    page.wait_for_timeout(950 if args.motion else 150)
                    states.append(snap('book-selected'))
                    page.locator('[data-book="2"]').click()
                    page.wait_for_timeout(700 if args.motion else 150)
                    if not page.locator('#workbook').evaluate('(el)=>el.open'):
                        errors.append('Workbook dialog did not open')
                    states.append(snap('workbook'))
                    page.keyboard.press('Escape')
                if name=='practice':
                    choice=page.locator('[data-choose="過去問演習"]')
                    if choice.count() and choice.is_visible():
                        choice.click()
                        page.wait_for_timeout(180)
                        states.append(snap('past-exam'))
                result=dict(page=name,viewport=[w,h],states=states,errors=errors,missingLocal=sorted(set(bad)))
                results.append(result)
                print(name,w,h,'overflow',max(s['scrollWidth']-s['width'] for s in states),'errors',len(errors),'local HTTP failures',len(bad),flush=True)
                page.close()
            ctx.close()
        browser.close()
    server.shutdown()
    (out/'results.json').write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding='utf-8')
    failed=[r for r in results if r['errors'] or r['missingLocal'] or any(s['scrollWidth']>s['width']+1 or not s['headerAligned'] or s['badImages'] for s in r['states'])]
    print(f'{len(results)} page/viewport combinations; {len(failed)} failed; screenshots: {out}')
    return bool(failed)

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--root',default=str(pathlib.Path(__file__).resolve().parents[1]))
    p.add_argument('--output',default='visual-check')
    p.add_argument('--chromium',default=os.environ.get('CHROMIUM_PATH'))
    p.add_argument('--csv',help='Optional public material ledger snapshot for deterministic checks')
    p.add_argument('--offline',action='store_true')
    p.add_argument('--quick',action='store_true')
    p.add_argument('--motion',action='store_true',help='Also allow normal motion; use alongside reduced-motion run')
    raise SystemExit(run(p.parse_args()))
