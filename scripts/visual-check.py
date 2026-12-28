#!/usr/bin/env python3
"""Render the public frontend from a checkout, save screenshots and report layout regressions."""
import argparse, json, os, pathlib, threading, http.server, functools
from playwright.sync_api import sync_playwright

PAGES = {
    'top': ('index.html', '#gates'),
    'learn': ('learn/', '#catalog'),
    'solve': ('tou.html', '#choices'),
    'training': ('kitaeru.html', '#practice-options'),
    'practice': ('practice.html', '#materials'),
    'past': ('exams.html', '#materials'),
    'books': ('exam-wall/index.html', '#viewport'),
    'watch': ('miru.html', '#materials'),
    'research': ('shiraberu.html', '#content'),
    'visit': ('meguru.html', '#journal'),
}
SIZES = [(320, 670), (360, 720), (390, 844), (768, 1024), (1024, 768), (1366, 900), (844, 390)]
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
            ctx=browser.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=w<768,reduced_motion='no-preference' if args.motion else 'reduce')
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
                if args.large_text:
                    page.add_style_tag(content="html { font-size:200% !important }")
                page.evaluate('document.fonts.ready')
                page.wait_for_timeout(220 if args.offline else 700)
                def snap(state):
                    page.screenshot(path=str(out/f'{name}-{w}x{h}-{state}.png'),animations='disabled',timeout=15000)
                    checks=page.evaluate('''() => {
                        const e=document.documentElement, header=document.querySelector('.mast'), brand=header?.querySelector('.site-brand'), menu=header?.querySelector('.site-menu-button');
                        const br=brand?.getBoundingClientRect(), mr=menu?.getBoundingClientRect();
                        const controls=[...document.querySelectorAll('.site-brand,.site-menu-button,.mark-unit,.nudge,.minor button,.menu-row a,.turn-book,.book-switch button,.book-switch a,.leaf[href],.fold-top button,.fold-bottom button,.art-index button,.periods button,.book-open,#workbook select,#workbook header button,.filter-toggle,.official-date a,.foot-index a,.to-top')].filter(el=>el.getClientRects().length);
                        const small = controls.filter(el=>el.offsetWidth<44||el.offsetHeight<44).map(el=>el.id||el.className||el.tagName);
                        const clipped=[...document.querySelectorAll('.wheelRow:not([hidden]),.front-title .lead,.menu-top h2,.resource-line .caption')].filter(el=>el.offsetWidth>0&&(el.scrollHeight>el.clientHeight+2||el.scrollWidth>el.clientWidth+2)).map(el=>el.className);
                        return {small,clipped,width:e.clientWidth,scrollWidth:e.scrollWidth, headerAligned: !br || !mr || br.right<=mr.left, badImages:[...document.images].filter(i=>i.complete&&!i.naturalWidth&&i.getBoundingClientRect().width>0&&i.src.startsWith(location.origin)).map(i=>new URL(i.src).pathname).slice(0,8)}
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
                    page.locator('.dial').evaluate("node=>node.scrollIntoView({block:'center',behavior:'instant'})")
                    page.locator('.dial').hover()
                    page.mouse.wheel(0,100)
                    page.wait_for_timeout(180)
                    states.append(snap('unit'))
                    dial=page.locator('.dial')
                    dial.focus()
                    page.keyboard.press('Home')
                    page.wait_for_timeout(550 if args.motion else 80)
                    page.keyboard.press('ArrowDown')
                    page.wait_for_timeout(550 if args.motion else 80)
                    if dial.get_attribute('aria-activedescendant')!='lesson-1':
                        errors.append('Keyboard did not select the second lesson')
                    page.keyboard.press('Enter')
                    if not page.evaluate("!!document.activeElement.closest('.useNow')"):
                        errors.append('Enter did not reach current lesson resources')
                    page.locator('#search-open').click()
                    page.locator('#term').fill('平安')
                    page.wait_for_timeout(100)
                    if not page.locator('.matches .choose').count(): errors.append('Search returned no lessons')
                    states.append(snap('search'))
                    page.keyboard.press('Escape')
                    # A non-empty search input consumes the first Escape on Chromium.
                    if page.locator('#finder').is_visible():
                        page.keyboard.press('Escape')
                    page.locator('#finder').wait_for(state='hidden')
                    if not page.locator('#search-open').evaluate("el=>el===document.activeElement"):
                        errors.append('Search did not restore focus')
                if name=='solve':
                    stage=page.locator('.book-stage')
                    stage.evaluate("el=>el.scrollIntoView({block:'center',behavior:'instant'})")
                    box=stage.bounding_box()
                    x,y=box['x']+.4*box['width'],box['y']+.48*box['height']
                    page.mouse.move(x,y)
                    page.mouse.down()
                    page.mouse.move(x-min(.35*box['width'],210),y,steps=9)
                    page.mouse.up()
                    page.wait_for_timeout(650 if args.motion else 100)
                    if page.locator('#apps-title').inner_text()!='時代と流れ' or page.locator('#workbook').is_visible():
                        errors.append('Dragging the shelf should advance one volume without opening a link')
                    states.append(snap('book-selected'))
                    if w==390 and not args.large_text:
                        # A real touch sequence also exercises implicit capture on the cover.
                        touch=ctx.new_cdp_session(page)
                        def swipe(kind,location=None):
                            points=[] if location is None else [{'x':location,'y':y,'id':1}]
                            touch.send('Input.dispatchTouchEvent',dict(type=kind,touchPoints=points))
                        swipe('touchStart',x)
                        for n in range(1,11):
                            swipe('touchMove',x-box['width']*.035*n)
                        page.wait_for_timeout(110)
                        swipe('touchEnd')
                        page.wait_for_timeout(650 if args.motion else 100)
                        touch.detach()
                        if page.locator('#apps-title').inner_text()!='10分間テスト' or page.locator('#workbook').is_visible() or len(ctx.pages)>1:
                            errors.append('Touching and dragging a cover should move the shelf, not open a book')
                        states.append(snap('swipe'))
                    page.locator('#prints').evaluate("el=>el.scrollIntoView({block:'start',behavior:'instant'})")
                    page.wait_for_timeout(900 if args.motion else 100)
                    states.append(snap('book-index'))
                    page.locator('[data-fold="0"]').click()
                    page.locator('#fold-eras button').first.click()
                    if not page.locator('#fold-pages a').count():
                        errors.append('Fold has no exercise links')
                    page.locator('#fold-search').click()
                    page.wait_for_timeout(700 if args.motion else 150)
                    if not page.locator('#workbook').evaluate('(el)=>el.open'):
                        errors.append('Workbook dialog did not open')
                    states.append(snap('workbook'))
                    page.keyboard.press('Escape')
                    page.locator('#workbook').wait_for(state='hidden')
                    if not page.locator('#fold-search').evaluate("el=>el===document.activeElement"):
                        errors.append('Closing the workbook did not restore focus')
                    page.locator('[data-fold="1"]').click()
                    page.locator('#fold-search').click()
                    page.locator('#workbook').wait_for(state='visible')
                    if '図版読解' not in page.locator('#workbook h2').inner_text():
                        errors.append('Wrong workbook after changing books')
                    page.locator('#in-book').fill('29')
                    numbers=page.locator('#workbook .leaf-no').all_text_contents()
                    if not numbers or any(n!='29' for n in numbers):
                        errors.append('Check exact book number search')
                    states.append(snap('book-search'))
                    page.locator('#workbook header button').click()
                if name=='practice':
                    if page.locator('.art-index [data-period="3"]').count():
                        page.locator('.art-index [data-period="3"]').click()
                        if not page.locator('.periods [aria-pressed="true"]').count():
                            errors.append('Period selection lost its active section')
                        page.locator('#material-query').fill('天平')
                        if not page.locator('#print-list .leaf').count():
                            errors.append('Search should include other eras')
                        states.append(snap('practice-search'))
                        page.locator('#material-query').fill('')
                if name=='training':
                    if page.locator('.training-gates a').count()!=2:
                        errors.append('Missing practice destination')
                if name=='past':
                    states.append(snap('past-exam'))
                    if w<768:
                        strip=page.locator('#rack .rack-viewport')
                        strip.scroll_into_view_if_needed()
                        rect=strip.bounding_box()
                        touch=ctx.new_cdp_session(page)
                        def slide(start,end):
                            for i in range(13):
                                point=dict(x=rect['x']+rect['width']*(start+(end-start)*i/12),y=rect['y']+rect['height']*.55,id=1)
                                touch.send('Input.dispatchTouchEvent',dict(type='touchMove' if i else 'touchStart',touchPoints=[point]))
                            page.wait_for_timeout(150)
                            touch.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
                            page.wait_for_timeout(550)
                            if page.locator('#paper-panel[open]').count():
                                errors.append('Swipe opened an exam')
                            return strip.evaluate('el=>el.scrollLeft')
                        def case_positions():
                            return strip.evaluate('el=>[".oak",".spine"].map(s=>el.querySelector(s).getBoundingClientRect().left)')
                        initial=case_positions()
                        forward=slide(.85,.18)
                        if any(abs(x-y-forward)>1 for x,y in zip(initial,case_positions())):
                            errors.append('Wooden case and spines did not travel together')
                        states.append(snap('swipe'))
                        if slide(.18,.85)>=forward:
                            errors.append('Exam shelf did not scroll both ways')
                        touch.detach()
                        page.get_by_role('button',name='右の本を表示').click()
                        page.wait_for_timeout(650 if args.motion else 100)
                        if not page.get_by_role('button',name='右の本を表示').is_disabled():
                            page.get_by_role('button',name='右の本を表示').click()
                            page.wait_for_timeout(650 if args.motion else 100)
                        if abs(strip.locator('.oak').bounding_box()['x']+strip.locator('.oak').bounding_box()['width']-rect['x']-rect['width'])>1:
                            errors.append('Right edge of case unreachable')
                        states.append(snap('case-end'))
                    page.locator('#rack .spine').first.click()
                    page.wait_for_timeout(480)
                    page.locator('#paper-panel[open] a').first.wait_for()
                    states.append(snap('exam-detail'))
                    page.locator('#paper-close').click()
                    page.locator('#exam-toggle').click()
                    page.locator('#material-query').fill('立教')
                    if not page.locator('details[open] .official-date a').count():
                        errors.append('Single university search should expand results')
                    states.append(snap('university'))
                if name=='watch':
                    page.locator('.filter-toggle').click()
                    if page.locator('.filter-toggle').get_attribute('aria-expanded')!='true': errors.append('Video filter is closed')
                    states.append(snap('filter'))
                if name=='research':
                    page.locator('#query').fill('伊能図')
                    page.locator('#reset').click()
                    if page.locator('#query').input_value(): errors.append('Search reset failed')
                if name=='visit':
                    page.locator('.story').first.click()
                    page.locator('#reader').wait_for(state='visible')
                    states.append(snap('article'))
                    page.locator('.reader-heading a').click()
                    page.locator('#journal').wait_for(state='visible')
                if name=='top':
                    page.locator('.see-art').click()
                    page.locator('[data-zoom="in"]').click()
                    states.append(snap('art'))
                    page.keyboard.press('Escape')
                result=dict(page=name,viewport=[w,h],states=states,errors=errors,missingLocal=sorted(set(bad)))
                results.append(result)
                print(name,w,h,'overflow',max(s['scrollWidth']-s['width'] for s in states),'errors',len(errors),'local HTTP failures',len(bad),flush=True)
                page.close()
            ctx.close()
        browser.close()
    server.shutdown()
    (out/'results.json').write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding='utf-8')
    failed=[r for r in results if r['errors'] or r['missingLocal'] or any(s['scrollWidth']>s['width']+1 or not s['headerAligned'] or s['badImages'] or s['small'] or s['clipped'] for s in r['states'])]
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
    p.add_argument('--large-text',action='store_true',help='Check 200% root text size without changing viewport')
    p.add_argument('--motion',action='store_true',help='Also allow normal motion; use alongside reduced-motion run')
    raise SystemExit(run(p.parse_args()))
