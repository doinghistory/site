(() => {
  'use strict';
  const {safeUrl, escape, ordered, forPage, normalizeEra, matchesEra, setParams}=Catalog;
  const {books, describe, match, eras, options, line}=StudyIndex;
  const $=s=>document.querySelector(s);
  const params=new URLSearchParams(location.search);
  const stage=$('.book-stage'), volumes=[...stage.querySelectorAll('.volume')];
  const apps=window.HISTORY_SITE_CONFIG.APPS;
  const library=[
    {title:'一問一答',label:'山川出版社',url:safeUrl(apps.yamakawa)||volumes[0].href},
    {title:'時代と流れ',label:'文英堂',url:safeUrl(apps.jidaiToNagare)||volumes[1].href},
    ...books
  ];
  const directory=$('#exercises'), dialog=$('#workbook'), chapters=$('#chapter');
  const pages=$('#workbook .pages'), inBook=$('#in-book'), search=$('#print-search');
  const mode=$('#modes'), era=$('#eras'), action=$('#book-open');
  const pad=n=>String(n).padStart(2,'0');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let count=library.length-1, current=-1, opened=null, rows=[], exercises=[];
  let position=0, goal=0, frame=0, previousTime=0, gesture=null, blockClickUntil=0;
  const wrap=value=>((value%count)+count)%count;
  const switches=library.map((book,i)=>{
    if (!volumes[i]) {
      const copy=volumes[2].cloneNode(true);
      stage.append(copy);
      volumes.push(copy);
    }
    const volume=volumes[i];
    volume.setAttribute('draggable','false');
    volume.querySelector('img')?.setAttribute('draggable','false');
    if(book.url) volume.href=book.url;
    else {
      volume.querySelector('b').textContent=book.title;
      volume.querySelector('.volume-front').style.backgroundColor=book.color;
      volume.setAttribute('aria-controls','prints');
    }
    volume.setAttribute('aria-label',book.title+'を開く');
    const choice=document.createElement(book.url?'a':'button');
    choice.dataset.book=i;
    if(book.url) {
      choice.href=book.url; choice.target='_blank'; choice.rel='noopener noreferrer';
    } else {
      choice.type='button';
      choice.setAttribute('aria-haspopup','dialog');
    }
    choice.innerHTML='<span class="leaf-no">'+pad(i+1)+'</span><span>'+escape(book.title)+'</span><small></small>'+
      (book.url?'<i class="external" aria-hidden="true"></i>':'<i class="open-mark" aria-hidden="true"></i>');
    choice.onclick=()=>{
      go(i);
      if (!book.url) open(i);
    };
    volume.addEventListener('click',e=>{
      if (!book.url) {go(i);folds.show(i-2);}
      else if (i!==current) {e.preventDefault();go(i);}
    });
    directory.append(choice);
    return choice;
  });
  function label(i,force=false) {
    if(current===i&&!force)return;
    current=i;
    const book=library[i];
    $('#book-number').textContent=pad(i+1);
    $('#book-total').textContent=pad(count);
    $('#apps-title').textContent=book.title;
    $('#book-publisher').textContent=book.label || '演習プリント　'+book.items.length+'件';
    action.href=book.url || '#prints';
    action.firstChild.textContent=book.url?'演習を始める ':'目次を開く ';
    action.setAttribute('aria-label',book.title+(book.url?'の演習を始める（別のタブ）':'の目次を開く'));
    if(book.url) {action.target='_blank';action.removeAttribute('aria-haspopup');}
    else {action.removeAttribute('target');action.removeAttribute('aria-haspopup');}
    switches.forEach((button,j)=>{
      if(i===j)button.setAttribute('aria-current','true');
      else button.removeAttribute('aria-current');
      volumes[j].tabIndex=i===j?0:-1;
    });
  }
  action.onclick=e=>{if(current>=2){e.preventDefault();folds.show(current-2);}};
  // Each stop gives the apparent centre, scale, turn, tilt and opacity of a book.
  // Interpolate from fractional positions, even while dragging across the last book.
  const desktop=[[-8,42,.76,-62,-7,0],[32,49,1,-16,1,1],[66,56,.57,-18,0,1],[78,57,.42,-30,0,1],[85,58,.32,-38,0,1],[88,58,.23,-52,0,0]];
  const phone=[[-9,39,.72,-62,-7,0],[34,48,1,-16,1,1],[69,53,.57,-18,0,1],[80,54,.44,-26,0,1],[88,55,.37,-28,0,1],[90,55,.23,-50,0,0]];
  let width=0,height=0,step=1;
  function paint() {
    const stops=width<520?phone:desktop;
    volumes.forEach((volume,i)=>{
      const r=wrap(i-position+1)-1;
      volume.hidden=i>=count || r>=4 || r<=-1;
      if(volume.hidden)return;
      const k=Math.floor(r)+1, t=r-Math.floor(r);
      const [x,y,scale,rotate,tilt,opacity]=stops[k].map((v,n)=>v+(stops[k+1][n]-v)*t);
      volume.style.transform='translate3d('+width*x/100+'px,'+height*y/100+'px,0) translate(-50%,-50%) scale('+scale+') rotateY('+rotate+'deg) rotateZ('+tilt+'deg)';
      volume.style.zIndex=String(100-Math.round((r+1)*15));
      // Fading the 3D parent flattens its children and paints the back over the cover.
      volume.style.setProperty('--book-alpha',opacity);
    });
  }
  function measure() {
    width=stage.clientWidth;
    height=stage.clientHeight;
    step=Math.min(width*.42,230);
    paint();
  }
  function tick(now) {
    frame=0;
    const dt=previousTime?Math.min(.05,(now-previousTime)/1000):.016;
    previousTime=now;
    position+=(goal-position)*(1-Math.exp(-13*dt));
    if(Math.abs(goal-position)<.002 || reduced.matches) position=goal;
    paint();
    if(position!==goal) frame=requestAnimationFrame(tick);
    else {position=goal=wrap(goal);previousTime=0;}
  }
  function settle(target) {
    goal=Math.round(target);
    label(wrap(goal));
    if(reduced.matches){position=goal=wrap(goal);paint();}
    else if(!frame) frame=requestAnimationFrame(tick);
  }
  function go(index) {
    const jump=wrap(index-goal);
    settle(goal+(jump>count/2?jump-count:jump));
  }
  document.querySelectorAll('.turn-book').forEach((b,i)=>b.onclick=()=>settle(goal+(i?1:-1)));
  $('#choices').addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.altKey||e.metaKey||e.ctrlKey)return;
    e.preventDefault();
    const onCover=stage.contains(document.activeElement);
    settle(goal+(e.key==='ArrowRight'?1:-1));
    if(onCover)action.focus({preventScroll:true});
  });
  stage.addEventListener('dragstart',e=>e.preventDefault());
  stage.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||gesture)return;
    blockClickUntil=0;
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,time:e.timeStamp,v:0,drag:false};
  });
  window.addEventListener('pointermove',e=>{
    const g=gesture;
    if(!g||e.pointerId!==g.id)return;
    const dx=e.clientX-g.x,dy=e.clientY-g.y;
    if(!g.drag) {
      if(Math.max(Math.abs(dx),Math.abs(dy))<5)return;
      if(Math.abs(dx)<Math.abs(dy)){gesture=null;return;}
      stage.setPointerCapture(g.id);
      stage.classList.add('dragging');
      cancelAnimationFrame(frame);frame=previousTime=0;
      g.origin=position;g.drag=true;
    }
    const dt=Math.max(1,e.timeStamp-g.time);
    g.v=.55*g.v+.45*(g.lastX-e.clientX)/dt;
    g.time=e.timeStamp;g.lastX=e.clientX;
    position=g.origin-dx/step;
    label(wrap(Math.round(position)));
    paint();
  });
  function finish(e){
    const g=gesture;
    if(!g||e.pointerId!==g.id)return;
    gesture=null;
    if(!g.drag)return;
    stage.classList.remove('dragging');
    blockClickUntil=performance.now()+400;
    const inertia=e.type==='pointerup' && e.timeStamp-g.time<85 && !reduced.matches ? Math.max(-.4,Math.min(.4,g.v*85/step)) : 0;
    settle(position+inertia);
  }
  window.addEventListener('pointerup',finish);
  window.addEventListener('pointercancel',finish);
  // Touch starts with implicit capture on the cover. Its loss bubbles when the stage takes over.
  stage.addEventListener('lostpointercapture',e=>{if(e.target===stage)finish(e);});
  stage.addEventListener('click',e=>{
    if(e.detail && performance.now()<blockClickUntil){e.preventDefault();e.stopImmediatePropagation();}
  },true);
  new ResizeObserver(measure).observe(stage);
  function draw(reset=true) {
    const found=opened.items.filter(r=>matchesEra(r,chapters.value)&&match(r,inBook.value));
    $('#workbook-count').textContent=found.length+'件';
    const groups=new Map();
    for(const row of found){
      const key=row.era||'通史';
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(row);
    }
    pages.innerHTML=[...groups].map(([name,items])=>'<section><h3>'+escape(name)+'</h3>'+
      items.map(r=>line(r,'book')).join('')+'</section>').join('') ||
      '<p class="no-result">'+(opened.items.length?'該当する教材はありません。<button type="button">条件を解除</button>':'掲載準備中です。')+'</p>';
    if(reset)pages.scrollTop=0;
  }
  function open(i) {
    opened=library[i]; inBook.value='';
    $('#workbook-title').textContent=opened.title;
    dialog.style.setProperty('--binding',opened.color);
    options(chapters,eras(opened.items),'全時代','');
    draw();
    dialog.showModal();
    dialog.scrollTop=pages.scrollTop=0;
  }
  inBook.oninput=chapters.onchange=()=>draw();
  pages.onclick=e=>{if(e.target.closest('.no-result button')){inBook.value=chapters.value='';draw();inBook.focus();}};
  $('#workbook header button').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  function display() {
    const querying=!!search.value.trim();
    directory.hidden=querying;
    $('.other-prints').hidden=querying || !rows.length;
    const found=querying ? [...exercises,...rows].filter(r=>match(r,search.value)) :
      rows.filter(r=>(!mode.value||r.kind.includes(mode.value)) && matchesEra(r,era.value));
    $('#count').textContent=querying?found.length+'件':'';
    $('#print-list').innerHTML=found.map(r=>line(r,'search')).join('');
    if(querying) {
      let appsFound=0;
      switches.forEach((b,i)=>{
        b.hidden=i>1||!match(library[i],search.value);
        if(!b.hidden)appsFound++;
      });
      directory.hidden=!appsFound;
      $('#count').textContent=(found.length+appsFound)+'件';
    } else switches.forEach((b,i)=>b.hidden=i>=count);
    if (!found.length && (querying ? directory.hidden : rows.length)) {
      $('#print-list').innerHTML='<p class="no-result">該当する教材はありません。<button type="button">条件を解除</button></p>';
    }
  }
  search.oninput=display;
  mode.onchange=era.onchange=()=>{setParams({mode:mode.value,era:era.value});display();};
  $('#print-list').onclick=e=>{
    if(e.target.closest('.no-result button')) {
      search.value=mode.value=era.value='';mode.onchange();search.focus();
    }
  };
  function load(items,other) {
    rows=ordered(other).map(describe);
    exercises=ordered(items.filter(r=>safeUrl(r.url))).map(describe);
    for(const book of books)book.items=exercises.filter(r=>r.book===book).sort((a,b)=>Number(a.number)-Number(b.number));
    count=library.length-(books.at(-1).items.length?0:1);
    switches.forEach((button,i)=>button.querySelector('small').textContent=i<2?'アプリ':library[i].items.length+'件');
    const kinds=[...new Set(rows.map(r=>r.kind).filter(Boolean))];
    options(mode,kinds,'全形式',mode.value||params.get('mode'));
    options(era,eras(rows),'全時代',era.value||params.get('era'));
    mode.hidden=kinds.length<2;era.hidden=era.options.length<3;
    if(!gesture) {goal=wrap(goal);position=goal;label(goal,true);}
    if(dialog.open) {options(chapters,eras(opened.items),'全時代');draw(false);}
    display();measure();folds.refresh();
  }
  const folds=makeOrihon(books,i=>{open(i+2);inBook.focus();},i=>go(i+2));
  if(params.has('era')||params.has('mode')) $('#directory').open=true;
  load(window.WORKBOOK_ROWS,window.TOU_SNAPSHOT);
  Catalog.refresh(data=>load(data.filter(r=>/演習プリント/.test(r.kind)&&(!r.section||/鍛える|問う|解く/.test(r.section))),forPage(data,'解く')));
})();
