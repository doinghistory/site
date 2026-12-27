(() => {
  'use strict';
  const {groups,normalizeEra,forPage,safeUrl,escape,setParams,ordered}=Catalog;
  const {describe,match,line,options}=StudyIndex;
  const $=s=>document.querySelector(s);
  const list=$('#print-list'), sidebar=$('.art-index'), periods=$('.periods');
  const input=$('#material-query'), select=$('#series'), sort=$('#material-sort'), ready=$('#material-ready');
  const filter=$('#catalogue-filter'), toggle=$('.filter-toggle');
  const modes=[...document.querySelectorAll('[data-choose]')];
  const params=new URLSearchParams(location.search);
  const images=['08','09','10','13','16'];
  const [print,past,mock]=modes.map(b=>b.dataset.choose);
  const official=typeof OfficialSources!=='undefined'?OfficialSources:null;
  let mode=document.body.dataset.training==='exams'?past:params.get('mode')===mock?mock:print;
  if(official?.focus || new URLSearchParams(location.hash.slice(1)).has('reports'))mode=past;
  let rows=[],period=normalizeEra(params.get('era')),year=params.get('year')||'';
  let groupsNow=[], selectedGroup, subgroups=[];
  const stored=new Map();
  const type=r=>/模試|模擬/.test(r.kind)?mock:/過去問|入試/.test(r.kind)?past:print;
  const eraOf=r=>normalizeEra(r.era)||'通史';
  const date=r=>Date.parse(r.date)||0;
  const yearsOf=r=>r.sources?r.sources.map(s=>s.date.slice(0,4)):[r.title.match(/(?:19|20)\d{2}/)?.[0]||''];
  let initialSeries=params.get('series');
  input.value=params.get('q')||'';
  sort.value=['new','title'].includes(params.get('sort'))?params.get('sort'):'';
  ready.checked=params.get('ready')==='1';
  function save() {
    setParams({mode,era:mode===print?period:'',year:mode!==print?year:'',q:input.value.trim(),series:select.value,sort:sort.value,ready:ready.checked?'1':''});
  }
  function setFilter(show) {
    filter.hidden=!show; toggle.setAttribute('aria-expanded',String(show));
    toggle.textContent=show?'閉じる':(select.value||ready.checked||sort.value?'絞り込み中':'絞り込み');
  }
  toggle.onclick=()=>setFilter(filter.hidden);
  let preferShelf = !(official?.focus || location.hash.includes('reports=') || year || input.value || sort.value || ready.checked);
  const frame=$('#archive'), shelfToggle=$('#exam-toggle');
  function displayShelf(){
    const show=mode===past && preferShelf;
    $('#exam-options').hidden=mode!==past;
    frame.hidden=!show;
    $('#materials').classList.toggle('shelf-active',show);
    shelfToggle.textContent=show?'一覧':'本棚に戻る';
    shelfToggle.setAttribute('aria-label',show?'台帳を含む一覧へ':'本棚に戻る');
    if(show)window.mountArchive();
  }
  shelfToggle.onclick=()=>{preferShelf=!preferShelf;displayShelf()};
  function chooseSection() {
    displayShelf();
    const items=rows.filter(r=>type(r)===mode);
    input.placeholder=mode===print?'全時代から検索':mode===past?'大学・学部・年度で検索':'模試名・年度で検索';
    $('.find-print span').textContent=input.placeholder;
    modes.forEach(b=>{
      const which=b.dataset.choose;
      b.hidden=which===mock ? (!itemsOf(mock)&&mode!==mock) : which===(document.body.dataset.training==='exams'?print:past);
      if(which===mock)b.textContent=mode===mock?'戻る':mock;
      if(b.tagName==='H1')b.textContent=mode;
      if(which===mode)b.setAttribute('aria-current','true');
      else b.removeAttribute('aria-current');
    });
    sidebar.classList.toggle('year-index',mode!==print);
    sidebar.setAttribute('aria-label',mode===print?'時代を選ぶ':'年度を選ぶ');
    if(mode===print) {
      const left=new Set(items.map(eraOf));
      groupsNow=Object.entries(groups).map(([name,parts],i)=>{
        const sections=[...parts,name].filter(p=>left.delete(p));
        return {name,sections,art:'assets/top-inline-'+images[i]+'.jpg'};
      }).filter(g=>g.sections.length);
      if(left.size)groupsNow.push({name:'通史・その他',sections:[...left],art:'kitaeru-section1.jpg'});
      selectedGroup=groupsNow.find(g=>g.sections.includes(period)||g.name===period)||groupsNow[0];
      if(!selectedGroup?.sections.includes(period))period=selectedGroup?.sections[0]||'';
      sidebar.innerHTML=groupsNow.map((g,i)=>'<button type="button" data-period="'+i+'"><img src="'+g.art+'" alt=""><span>'+escape(g.name)+'</span></button>').join('');
    } else {
      const years=[...new Set(items.flatMap(yearsOf))].filter(Boolean).sort().reverse();
      if(!years.includes(year))year='';
      sidebar.innerHTML='<img class="index-image" alt="" src="kitaeru-section'+(mode===past?'2':'3')+'.jpg">'+
        ['',...years].map(y=>'<button data-year="'+escape(y)+'" type="button"><span>'+(y?escape(y)+'年度':'すべての年度')+'</span></button>').join('');
    }
    const kinds=[...new Set(items.filter(r=>!r.sources).map(r=>r.label))];
    options(select,kinds,'すべて',select.value||initialSeries||'');
    $('#series-field').hidden=mode!==print||kinds.length<2;
    if(mode!==print)select.value='';
    setFilter(!filter.hidden);
    changePeriods();
  }
  function itemsOf(name) {return rows.some(r=>type(r)===name);}
  function changePeriods() {
    subgroups=mode===print ? selectedGroup?.sections||[] : [];
    periods.hidden=subgroups.length<2;
    periods.innerHTML=subgroups.map(value=>'<button type="button" data-sub="'+escape(value)+'">'+escape(value)+'</button>').join('');
    render();
  }
  function render() {
    const query=input.value.trim();
    const searching=mode===print && !!query;
    for(const b of sidebar.querySelectorAll('button')){
      const on=mode===print ? !searching && groupsNow[b.dataset.period]===selectedGroup : b.dataset.year===year;
      b.setAttribute('aria-pressed',String(on));
    }
    for(const b of periods.children)b.setAttribute('aria-pressed',String(!searching&&b.dataset.sub===period));
    let selected=[];
    for(const r of rows) {
      if(type(r)!==mode || (ready.checked&&!r.url) || (select.value&&r.label!==select.value))continue;
      if(mode===print && !searching && period && eraOf(r)!==period)continue;
      if(r.sources) {
        const sources=r.sources.filter(s=>(!year||s.date.startsWith(year)) &&
          match({title:r.title+' '+s.label+' '+s.date+' '+s.date.slice(0,4)+'年度 '+(r.title.includes('共通')?'共通テスト':'大学入試')},query));
        if(sources.length)selected.push({...r,sources});
      } else if((mode===print||!year||yearsOf(r).includes(year)) && match(r,query))selected.push(r);
    }
    if(sort.value==='new')selected.sort((a,b)=>date(b)-date(a));
    else if(sort.value==='title')selected.sort((a,b)=>a.title.localeCompare(b.title,'ja',{numeric:true}));
    else selected=ordered(selected);
    if(mode===past)selected.sort((a,b)=>Number(b.title==='大学入学共通テスト')-Number(a.title==='大学入学共通テスト'));
    $('#catalogue-title').textContent=mode===print?(searching?'全時代の検索結果':period||mode):(year?year+'年度':'すべての年度');
    const total=selected.reduce((n,r)=>n+(r.sources?.length||1),0);
    $('#count').textContent=total+'件';
    official?.remember(list);
    list.innerHTML=selected.map((r,i)=>r.sources?official.entry(r,selected[i-1]):line(r,searching||mode!==print?'search':'period')).join('') ||
      '<p class="no-result">'+(itemsOf(mode)?'この条件に合う教材はありません。<button type="button">条件を解除</button>':'掲載準備中です。')+'</p>';
    if(query&&selected.length===1&&selected[0]?.sources)list.querySelector('details').open=true;
  }
  function update(){render();save();}
  function align() {
    const anchor=$('#materials');
    if(anchor.getBoundingClientRect().top<0)anchor.scrollIntoView({block:'start',behavior:'instant'});
  }
  sidebar.onclick=e=>{
    const button=e.target.closest('button');
    if(!button)return;
    if(mode===print){
      stored.set(selectedGroup.name,period);
      selectedGroup=groupsNow[button.dataset.period];
      period=stored.get(selectedGroup.name)||selectedGroup.sections[0];
      input.value='';changePeriods();
    } else {year=button.dataset.year;render();}
    save();align();
  };
  periods.onclick=e=>{
    const b=e.target.closest('[data-sub]');
    if(b){period=b.dataset.sub;input.value='';update();align();}
  };
  function clear() {
    input.value=sort.value=select.value='';ready.checked=false;
    initialSeries='';year='';setFilter(false);
  }
  modes.filter(b=>b.dataset.choose===mock).forEach(b=>b.onclick=e=>{
    e.preventDefault();mode=mode===mock?(document.body.dataset.training==='exams'?past:print):mock;
    clear();chooseSection();save();
    if(location.hash!=='#materials')history.replaceState(null,'',location.pathname+location.search+'#materials');
    $('#materials').scrollIntoView({block:'start',behavior:'instant'});
  });
  input.oninput=update;
  select.onchange=sort.onchange=ready.onchange=()=>{initialSeries='';update();};
  function reset(){clear();update();toggle.focus({preventScroll:true});}
  $('#reset-list').onclick=reset;
  list.onclick=e=>{if(e.target.closest('.no-result button'))reset();};
  function load(items){
    rows=[...items.map(describe),...(official?.rows||[])];
    chooseSection();
  }
  const cached=window.KITAERU_SNAPSHOT||[];
  const known=new Set(cached.map(r=>r.url));
  load([...cached,...(window.WORKBOOK_ROWS||[]).filter(r=>safeUrl(r.url)&&!known.has(r.url)).map(r=>({...r,kind:print}))]);
  official?.connect().then(active=>{
    if(!active&&!official.focus)return;
    const id=official.focus?.id||official.rows[0].sources[0].id;
    if(mode!==past)return;
    const paper=document.getElementById('paper-'+id);
    if(!paper)return;
    paper.closest('details').open=true;
    render();
    requestAnimationFrame(()=>document.getElementById('paper-'+id)?.scrollIntoView({block:'start'}));
  });
  Catalog.refresh(data=>load(forPage(data,'鍛える')));
})();
