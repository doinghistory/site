(() => {
  'use strict';
  const {safeUrl, normalizeEra, groups, forPage, movie, ordered} = window.Catalog;
  const $ = selector => document.querySelector(selector);
  const panels = $('.panels'), minor = $('.minor'), side = $('.dialSide');
  const dial = $('.dial'), tray = $('.useNow'), up = $('.up'), down = $('.down');
  const finder = $('#finder'), term = $('#term'), results = $('.matches');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const query = new URLSearchParams(location.search);
  const historyKey = 'rekishi-jishu-v1';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(historyKey)) || {}; } catch {}
  const pins = new Set(Array.isArray(saved.pins) ? saved.pins : []);
  const resume = new Map();
  const shown = new Map();
  let subjects = [], periods = [], current, activeEra, activePart;
  let position = 0, raf = 0, held = null, ignoreClicks = 0, bookmarkView = false;
  const clean = s => String(s || '').normalize('NFKC').toLowerCase().replace(/[\s・、。]/g,'');
  const splitTitle = s => {
    const title = s.normalize('NFKC').trim();
    const m = title.match(/^(?:第|No\.?\s*)?(\d+)(?:回|[.、\s:ー-]+)\s*(.+)/i);
    return m ? {number:Number(m[1]), title:m[2]} : {title};
  };
  const inPart = (c, value) => {
    const era = normalizeEra(value);
    return !!era && (era === c.title || c.title.split('・').includes(era) ||
      (era === '昭和戦前' && c.title === '昭和戦前') ||
      (era === '戦後' && c.title === '占領期') || (era === '令和' && c.title.includes('平成')) ||
      c.title.startsWith(era));
  };
  function el(tag, parent, cls, label) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (label != null) node.textContent = label;
    parent.append(node);
    return node;
  }
  function button(parent, cls, label, handler) {
    const node = el('button',parent,cls,label);
    node.type = 'button';
    node.onclick = handler;
    return node;
  }
  function save() {
    try { localStorage.setItem(historyKey,JSON.stringify({recent:saved.recent, pins:[...pins]})); } catch {}
  }
  // Match explicitly numbered exercise series only. Never infer a worksheet number
  // from a test number, or a video from its position in the public feed.
  function catalogue(rows, exercises, videos) {
    const figures = new Map(), tests = new Map(), films = new Map();
    for (const item of exercises) {
      const m = item.title.normalize('NFKC').match(/^(地図・図解問題|10分間テスト)\s*(\d+)(?:\s+|[.、])(.+)/);
      if (!m || !safeUrl(item.url)) continue;
      const series = m[1] === '10分間テスト' ? tests : figures;
      const number = +m[2];
      if (!series.has(number)) series.set(number, []);
      series.get(number).push({...item, label:m[3], code:number});
    }
    for (const v of videos) {
      const row = movie(v);
      if (row?.id) films.set(row.id, {...row,label:splitTitle(row.title).title});
    }
    const all = [];
    const eras = window.LEARN_INDEX.map(e => {
      const era = {...e, sections:[]};
      for (const part of e.sections) {
        const chapter = {title:part.title,era,items:[]};
        era.sections.push(chapter);
        for (const unit of part.items) {
          const item = {...unit,chapter,era,groups:new Map()};
          chapter.items.push(item);
          all.push(item);
        }
      }
      return era;
    });
    function add(x, kind, row) {
      if (!row) return;
      const url = safeUrl(row.url);
      if (!x.groups.has(kind)) x.groups.set(kind,[]);
      const list = x.groups.get(kind);
      if (!list.some(r => url ? r.url === url : r.title === row.title)) list.push({...row,url});
    }
    for (const row of ordered(rows)) {
      const {number, title} = splitTitle(row.title);
      const eraName = normalizeEra(row.era);
      const era = eras.find(e => e.title === eraName || groups[e.title]?.includes(eraName) || e.sections.some(c => inPart(c,eraName)));
      const pool = era ? all.filter(x => x.era === era) : all;
      const match = clean(title).replace(/(授業プリント|スライド|演習プリント)$/,'');
      let x = pool.find(x => clean(x.title) === match) ||
        (number && pool.find(x => x.number === number));
      if (!x) {
        // Keep new ledger units visible even before a corresponding outline is added.
        let owner = era;
        if (!owner) {
          owner = eras.find(e => e.title === 'その他');
          if (!owner) { owner = {title:'その他',image:'10',crop:50,sections:[]}; eras.push(owner); }
        }
        let chapter = owner.sections.find(c => inPart(c,eraName));
        if (!chapter) {
          const name = eraName || '通史';
          chapter = owner.sections.find(c => c.title === name);
          if (!chapter) {chapter = {title:name,era:owner,items:[]}; owner.sections.push(chapter);}
        }
        x = {id:'lesson-'+eraName+'-'+(number || match),title,chapter,era:owner,number,groups:new Map()};
        chapter.items.push(x);
        all.push(x);
      }
      if (number) x.number = number;
      const kind = /スライド/.test(row.kind) ? 'スライド' : /演習|ワークシート/.test(row.kind) ? '演習プリント' :
        /プリント/.test(row.kind) ? '授業プリント' : row.kind || '資料';
      add(x, kind, {...row,label:title,code:number});
    }
    for (const x of all) {
      for (const n of x.figures || []) for (const row of figures.get(n) || []) add(x,'図版読解',row);
      for (const n of x.tests || []) for (const row of tests.get(n) || []) add(x,'10分間テスト',row);
      for (const id of x.videos || []) add(x,'関連動画',films.get(id));
      x.links = [...x.groups.values()].flat();
      x.search = clean([x.era.title,x.chapter.title,x.title,x.words,...x.links.map(r=>r.title)].join(' '));
    }
    for (const e of eras) {
      for (const c of e.sections) c.items = c.items.filter(x => x.links.length);
      e.sections = e.sections.filter(c => c.items.length);
    }
    return eras.filter(e => e.sections.length);
  }
  function link(parent,row) {
    const a = el(row.url?'a':'span',parent,'material');
    if (row.code) el('span',a,'refno',row.code);
    el('span',a,'caption',row.label || row.title);
    if (!row.url) {
      el('span',a,'pending','準備中');
      return a;
    }
    a.href = row.url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.setAttribute('aria-label',row.title+'を別のタブで開く');
    a.title = row.title;
    el('i',a,'external').setAttribute('aria-hidden','true');
    a.onclick = () => { saved.recent = current.id; save(); };
    return a;
  }
  function mark() {
    const on = pins.has(current.id);
    const b = tray.querySelector('.mark-unit');
    b.setAttribute('aria-pressed',on);
    b.title = on ? 'しおりを外す' : 'しおりを挟む';
    b.setAttribute('aria-label',b.title);
    $('#saved-open').classList.toggle('marked',pins.size>0);
  }
  function displayLinks(x) {
    tray.replaceChildren();
    const lines = el('div',tray,'resource-lines');
    const pin = button(tray,'mark-unit','',()=>{
      if (pins.has(x.id)) pins.delete(x.id); else pins.add(x.id);
      mark();save();
    });
    pin.append($('#saved-open svg').cloneNode(true));
    mark();
    const sorted = [...x.groups].sort(([a],[b]) => Number(b==='授業プリント')-Number(a==='授業プリント'));
    for (const [kind,rows] of sorted) {
      const block = el('div',lines,'resource-line');
      if (rows.length === 1) {
        const a = link(block,rows[0]);
        const label = el('span',a,'category',kind);
        a.prepend(label);
        if (a.href) a.setAttribute('aria-label',kind+'　'+rows[0].title+'を別のタブで開く');
      } else {
        const group = el('details',block);
        const head = el('summary',group);
        el('span',head,'category',kind);
        el('span',head,'selection-count',rows.length+(kind==='関連動画'?'本':'件'));
        el('span',head,'toggle').setAttribute('aria-hidden','true');
        const body = el('div',group,'material-options');
        for (const r of rows) link(body,r);
        group.ontoggle = () => {
          if (!group.open) return;
          for (const sibling of lines.querySelectorAll('details')) if(sibling!==group)sibling.open=false;
          if (!reduce.matches) body.animate([{transform:'translateY(-6px)'},{transform:'none'}],{duration:190});
        };
      }
    }
    if (!reduce.matches) lines.animate([{transform:'translateY(6px)'},{transform:'none'}],{duration:220});
  }
  function switches() {
    panels.replaceChildren();
    for (const [i,e] of periods.entries()) {
      const b = button(panels,'wing','',()=>jump(recalled(e)));
      el('span',b,'',e.title);
      b.style.setProperty('--picture','url("../assets/top-inline-'+e.image+'.jpg")');
      b.style.setProperty('--pos',e.crop+'%');
      b.style.setProperty('--bend',((periods.length-1)/2-i)*9+'deg');
    }
  }
  function recalled(part) {
    const list = part.items || part.sections.flatMap(c => c.items);
    return list.find(x => x.id === resume.get(part.title)) || list[0];
  }
  function select(x) {
    if(current&&current.id!==x.id){saved.recent=x.id;save();}
    current=x;
    resume.set(x.era.title,x.id);
    resume.set(x.chapter.title,x.id);
    if (activeEra!==x.era) {
      activeEra=x.era;
      [...panels.children].forEach((b,i)=>{
        const on=periods[i]===x.era;
        b.classList.toggle('wide',on);
        b.setAttribute('aria-pressed',on);
      });
      minor.replaceChildren();
      for (const c of x.era.sections) button(minor,'',c.title,()=>jump(recalled(c)));
    }
    if (activePart!==x.chapter) {
      activePart=x.chapter;
      [...minor.children].forEach((b,i)=>b.setAttribute('aria-pressed',x.era.sections[i]===x.chapter));
    }
    displayLinks(x);
    $('#selection').textContent=x.chapter.title+'　'+x.title;
    up.disabled=x.idx===0;
    down.disabled=x.idx===subjects.length-1;
  }
  const clamp=n=>Math.min(subjects.length-1,Math.max(0,n));
  // Short viewports and long titles must never collide with adjacent rows.
  const reading = dial.closest('.reading');
  function fitNames() {
    reading.classList.remove('flat');
    if (document.documentElement.hasAttribute('data-large-type')) return;
    const rows = [...shown.values()].filter(b=>!b.hidden);
    reading.classList.toggle('flat', rows.some(b=>b.scrollHeight>b.clientHeight+1));
  }
  let lastWidth=0;
  new ResizeObserver(([entry])=>{
    if (entry.contentRect.width!==lastWidth) {lastWidth=entry.contentRect.width;fitNames();}
  }).observe(side);
  new ResizeObserver(([entry])=>{
    finder.style.setProperty('--finder-offset',entry.target.offsetHeight+'px');
  }).observe(finder.querySelector('.finder-head'));
  new MutationObserver(fitNames).observe(document.documentElement,{attributes:true,attributeFilter:['data-large-type']});
  if (document.fonts) document.fonts.ready.then(fitNames);
  function draw() {
    const k=clamp(Math.round(position));
    for (const [i,b] of shown) if (Math.abs(i-k)>5) {b.remove();shown.delete(i);}
    for (let i=Math.max(k-5,0);i<=Math.min(k+5,subjects.length-1);i++) {
      let b=shown.get(i);
      if (!b) {
        b=el('div',dial,'wheelRow',subjects[i].title);
        b.id='lesson-'+i;
        b.setAttribute('role','option');
        b.setAttribute('aria-posinset',i+1);
        b.setAttribute('aria-setsize',subjects.length);
        b.onclick=()=>{
          if (performance.now()<ignoreClicks) return;
          if (current.idx===i) { focusLinks();return; }
          jump(subjects[i]);
        };
        shown.set(i,b);
      }
      const r=i-position,d=Math.abs(r);
      b.style.transform='rotateX('+(-21*r)+'deg) translateZ(var(--radius))';
      // Keep readable contrast on every visible, selectable row.
      b.hidden=d>2.5;
      b.style.order=i;
      b.dataset.near=String(Math.abs(i-k)<=1);
      b.style.opacity=Math.max(.78,1-d*.09);
      b.classList.toggle('focused',i===k);
      b.setAttribute('aria-selected',i===k);
    }
    dial.setAttribute('aria-activedescendant','lesson-'+k);
  }
  function focusLinks() {tray.querySelector('a,summary,button')?.focus();}
  function jump(x,instant=false) {
    if (!x)return;
    cancelAnimationFrame(raf);
    const delta=x.idx-position;
    const from=Math.abs(delta)>3?x.idx-2.55*Math.sign(delta):position;
    const ms=instant||reduce.matches?0:Math.abs(delta)>1?480:300;
    const begin=performance.now();
    select(x);
    function tick(now) {
      const f=ms?Math.max(0,Math.min(1,(now-begin)/ms)):1;
      position=from+(x.idx-from)*(1-(1-f)**3.5);
      draw();
      if (f<1) raf=requestAnimationFrame(tick);
      else fitNames();
    }
    tick(begin);
  }
  function step(n) {
    const x=subjects[clamp(current.idx+n)];
    if(x!==current)jump(x);
  }
  up.onclick=()=>step(-1);
  down.onclick=()=>step(1);
  // Wheel gestures should not steal page scrolling on the hero, footer or links.
  let lastStep=-Infinity, lastEvent=-Infinity, accumulated=0;
  side.addEventListener('wheel',e=>{
    if (e.target.closest('.useNow,input,select,button')||document.documentElement.hasAttribute('data-large-type')||!current||e.ctrlKey||e.metaKey||e.shiftKey||Math.abs(e.deltaY)<=Math.abs(e.deltaX)||
        held) return;
    const rect=dial.getBoundingClientRect();
    if (rect.top<document.querySelector('.mast').offsetHeight || rect.bottom>innerHeight) return;
    const sign=Math.sign(e.deltaY);
    if (!subjects[current.idx+sign])return;
    e.preventDefault();
    const now=performance.now();
    if (now-lastEvent>155||Math.sign(accumulated)!==sign) accumulated=0;
    lastEvent=now;
    accumulated+=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);
    if (Math.abs(accumulated)<26 || now-lastStep<105)return;
    lastStep=now;
    accumulated=0;
    step(sign);
  },{passive:false});
  dial.onkeydown=e=>{
    const steps={ArrowUp:-1,ArrowDown:1,PageUp:-5,PageDown:5,Home:-subjects.length,End:subjects.length};
    if (!current)return;
    if (e.key==='Enter'||e.key===' ') {e.preventDefault();focusLinks();return;}
    if (Object.hasOwn(steps,e.key)){e.preventDefault();step(steps[e.key]);}
  };
  dial.onpointerdown=e=>{
    if (!current||!e.isPrimary||e.button!==0||document.documentElement.hasAttribute('data-large-type')||reading.classList.contains('flat'))return;
    held={id:e.pointerId,start:e.clientY,pos:position,moved:false};
  };
  dial.onpointermove=e=>{
    if (held?.id!==e.pointerId)return;
    const y=held.start-e.clientY;
    if (!held.moved&&Math.abs(y)<6)return;
    if (!held.moved) {cancelAnimationFrame(raf);dial.setPointerCapture(e.pointerId);held.moved=true;}
    position=clamp(held.pos+y/(dial.clientHeight/5.4));
    draw();
  };
  function endDrag(e) {
    if (held?.id!==e.pointerId)return;
    if (held.moved){ignoreClicks=performance.now()+165;jump(subjects[Math.round(position)]);}
    held=null;
  }
  dial.onpointerup=endDrag;
  dial.onpointercancel=endDrag;
  dial.onlostpointercapture=endDrag;
  function find() {
    const q=clean(term.value);
    const num=q.match(/^(?:第|no\.?|プリント)?(\d+)番?$/)?.[1];
    const hits=[];
    for (const x of subjects) {
      if (bookmarkView&&!pins.has(x.id))continue;
      const resourceMatch=num&&x.links.find(row=>row.code===+num);
      if (num?x.number!==+num&&!resourceMatch:!x.search.includes(q)) continue;
      hits.push({x,other:num&&x.number!==+num?resourceMatch:null});
    }
    if (num)hits.sort((a,b)=>Number(!!a.other)-Number(!!b.other));
    results.replaceChildren();
    $('.finder-count').textContent=hits.length?hits.length+' 単元':bookmarkView?'単元の右下にあるしおりを押すと、ここに保存できます。':'該当する教材がありません。';
    for (const {x,other} of hits) {
      const row=el('div',results,'match');
      const open=button(row,'choose','',()=>{
        finder.close();jump(x);dial.focus({preventScroll:true});
        dial.scrollIntoView({block:'center',behavior:'instant'});
      });
      el('span',open,'match-era',x.chapter.title);
      el('span',open,'',x.title);
      if (other)el('span',open,'matched',other.title);
      const paper=x.groups.get('授業プリント')?.find(r=>r.url);
      if (paper&&!other) {
        const a=el('a',row,'open-print','プリント '+(paper.code||'')+' ↗');
        a.href=paper.url;a.target='_blank';a.rel='noopener noreferrer';
        a.onclick=()=>{saved.recent=x.id;save();};
      }
    }
  }
  function openFinder(pinned) {
    bookmarkView=pinned;
    $('#finder-title').textContent=pinned?'しおり':'教材を探す';
    term.value='';term.hidden=pinned;
    find();finder.showModal();finder.scrollTop=0;
    if (!pinned)term.focus();
  }
  $('#search-open').onclick=()=>openFinder(false);
  $('#saved-open').onclick=()=>openFinder(true);
  term.oninput=find;
  term.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)results.querySelector('.choose')?.click();};
  finder.onclick=e=>{
    if (e.target!==finder)return;
    const r=finder.getBoundingClientRect();
    if (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)finder.close();
  };
  function apply(rows,exercises,videos) {
    const expanded = tray.querySelector('details[open] .category')?.textContent;
    const next=catalogue(rows,exercises,videos);
    const first=!current;
    const want=normalizeEra(query.get('era'));
    const kind=query.get('kind')==='プリント'?'授業プリント':query.get('kind');
    const last=current?.id??saved.recent;
    periods=next;
    subjects=periods.flatMap(e=>e.sections.flatMap(c=>c.items));
    subjects.forEach((x,i)=>x.idx=i);
    cancelAnimationFrame(raf);held=null;
    dial.replaceChildren();shown.clear();
    switches();
    if (!subjects.length) {
      current=null;minor.replaceChildren();tray.textContent='教材は準備中です。';up.disabled=down.disabled=true;
    } else {
      const targets=subjects.filter(x=>(!want||x.era.title===want||inPart(x.chapter,want))&&(!kind||x.groups.has(kind)));
      const initial=first&&(want||kind)?targets[0]:null;
      const target=initial||subjects.find(x=>x.id===last)||subjects.find(x=>x.id===22)||subjects[0];
      position=target.idx;
      jump(target,true);
      if (expanded && last === target.id) {
        for (const d of tray.querySelectorAll('details')) {
          if (d.querySelector('.category').textContent===expanded) d.open=true;
        }
      }
    }
    if(finder.open)find();
  }
  apply(window.LEARN_FALLBACK || window.MATERIALS_SNAPSHOT,window.WORKBOOK_ROWS||[],window.MIRU_SNAPSHOT||[]);
  Catalog.refresh(data=>{
    apply(forPage(data,'学ぶ'), data.filter(r=>/演習プリント/.test(r.kind)&&(!r.section||/鍛える|問う|解く/.test(r.section))),forPage(data,'観る'));
  });
})();
