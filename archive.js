(()=>{
'use strict';
const get=id=>document.getElementById(id);
const panel=get('paper-panel'), rack=get('rack'), finder=get('book-finder'), search=finder.querySelector('input');
const names=['東京大学','京都大学','一橋大学','早稲田大学','慶應義塾大学','上智大学','明治大学','青山学院大学','立教大学','中央大学','法政大学','学習院大学','大学入学共通テスト'];
const tablet=matchMedia('(max-width:959px)'), reduced=matchMedia('(prefers-reduced-motion:reduce)');
const year=s=>s.date.slice(0,4), norm=t=>t.normalize('NFKC').toLowerCase().replace(/\s/g,'');
const key='rekishi-favorites';
let bookmarks=new Set(), only=false, mounted=false, selected, pending;
try{bookmarks=new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch{}
function add(parent,tag,text,cls){
 const n=document.createElement(tag);if(cls)n.className=cls;n.textContent=text;parent.append(n);return n;
}
let observer;
function enableSwipe(books){
 const controls=add(rack,'div','','rack-turn');
 const prev=add(controls,'button','←');
 add(controls,'span','スワイプ');
 const next=add(controls,'button','→');
 prev.setAttribute('aria-label','左の本を表示');
 next.setAttribute('aria-label','右の本を表示');
 function update(){
  const extent=books.scrollWidth-books.clientWidth;
  controls.hidden=extent<=1;
  prev.disabled=books.scrollLeft<=1;
  next.disabled=books.scrollLeft>=extent-1;
 }
 function turn(dir){
  books.scrollBy({left:dir*books.clientWidth*.75,behavior:reduced.matches?'instant':'smooth'});
 }
 prev.onclick=()=>turn(-1);
 next.onclick=()=>turn(1);
 books.addEventListener('scroll',update,{passive:true});
 observer=new ResizeObserver(update);
 observer.observe(books);
 update();
}
function draw(){
 observer?.disconnect();
 const matches=search.value.trim().split(/\s+/).map(norm);
 const rows=OfficialSources.rows.map(row=>{
  const i=names.indexOf(row.title);
  const group=i===12?'共通テスト':i<0?'その他':i<3?'国公立':'私立';
  const title=i===12?group:row.title;
  const papers=row.sources.filter(s=>(!only||bookmarks.has(s.id))&&matches.every(q=>norm([row.title,title,group,s.label,s.date,year(s)+'年度'].join('|')).includes(q))).sort((a,b)=>year(b).localeCompare(year(a))||a.date.localeCompare(b.date));
  return {title,group,papers,index:i<0?names.length:i};
 }).filter(r=>r.papers.length).sort((a,b)=>a.index-b.index);
 rack.replaceChildren();
 if(rows.length){
   const row=add(rack,'div','','oak'), books=add(row,'div','','bindings');
   let last;
   for(const book of rows){
    if(last!==book.group)add(add(books,'span','','divider'),'span',book.group==='共通テスト'?'共通':book.group);
    last=book.group;
    const b=add(books,'button','','spine');
    const editions=[...new Set(book.papers.map(year))];
    b.setAttribute('aria-label',book.title+'　'+editions.join('・')+'年度');
    b.setAttribute('aria-haspopup','dialog');b.dataset.school=book.title;
    add(b,'span',String(book.index+1).padStart(2,'0'),'no');
    add(b,'b',book.title);
    add(b,'small',editions.length>1?editions.at(-1)+'–'+editions[0].slice(2):editions[0]);
    const mark=add(b,'i','歴');
    if(book.papers.some(s=>bookmarks.has(s.id)))mark.textContent='★';
    b.onclick=()=>openBook(book,b);
   }
   if(tablet.matches)enableSwipe(books);
 }
 if(!rows.length)add(rack,'p',only&&!bookmarks.size?'お気に入りはまだありません。':'条件に合う過去問がありません。','no-books');
 get('book-count').textContent=rows.length+'冊　／　'+rows.reduce((n,r)=>n+r.papers.length,0)+'件';
 get('reset-books').hidden=!only&&!search.value;
}
function openBook(book,b){
 clearTimeout(pending);
 selected?.classList.remove('out');
 selected=b;b.classList.add('out');
 get('paper-group').textContent=book.group==='共通テスト'?'大学入学共通テスト':book.group+'大学';
 get('paper-name').textContent=book.title;
 const tabs=get('paper-years'), body=get('paper-rows');
 tabs.replaceChildren();
 function display(y){
  for(const tab of tabs.children)tab.setAttribute('aria-pressed',tab.value===y);
  body.replaceChildren();
  for(const s of book.papers.filter(s=>year(s)===y)){
   const line=add(body,'section','', 'paper-item');
   add(line,'time',Number(s.date.slice(5,7))+'月'+Number(s.date.slice(8))+'日');
   add(line,'h3',s.label+(s.kind==='地理歴史'?'（地理歴史）':''));
   const star=add(line,'button','','keep');
   function paint(){
    star.setAttribute('aria-label',s.label+'をお気に入りに登録');
    star.setAttribute('aria-pressed',bookmarks.has(s.id));
    star.textContent=bookmarks.has(s.id)?'★':'☆';
   }
   star.onclick=()=>{
    if(bookmarks.has(s.id))bookmarks.delete(s.id);else bookmarks.add(s.id);
    try{localStorage.setItem(key,JSON.stringify([...bookmarks]))}catch{}
    paint();
    b.querySelector('i').textContent=book.papers.some(item=>bookmarks.has(item.id))?'★':'歴';
   };
   paint();
   const fragment=document.createElement('template');
   fragment.innerHTML=OfficialSources.entry({title:s.uni,sources:[s]});
   const links=add(line,'div','','paper-links');
   links.append(...fragment.content.querySelectorAll('a'));
  }
  get('paper-rows').scrollTop=0;
 }
 for(const y of new Set(book.papers.map(year))){
  const tab=add(tabs,'button',y+'年度');tab.value=y;tab.onclick=()=>display(y);
 }
 display(year(book.papers[0]));
 pending=setTimeout(()=>{
  if(!b.isConnected||!b.getClientRects().length){b.classList.remove('out');return;}
  panel.showModal();get('paper-rows').scrollTop=0;
 },reduced.matches?0:180);
}
get('paper-close').onclick=()=>panel.close();
panel.onclick=e=>{if(e.target===panel)panel.close()};
panel.onclose=()=>{
 selected?.classList.remove('out');
 if(only){draw();([...rack.querySelectorAll('.spine')].find(b=>b.dataset.school===selected.dataset.school)||get('book-stars')).focus({preventScroll:true})}
};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.open){clearTimeout(pending);selected?.classList.remove('out');if(!finder.hidden&&!selected?.classList.contains('out'))closeSearch()}});
function closeSearch(){
 finder.hidden=true;get('book-search').setAttribute('aria-expanded','false');
 search.value='';draw();get('book-search').focus({preventScroll:true});
}
get('book-search').onclick=()=>{
 if(!finder.hidden)return closeSearch();
 finder.hidden=false;get('book-search').setAttribute('aria-expanded','true');search.focus();
};
finder.querySelector('button').onclick=closeSearch;
search.oninput=draw;
get('book-stars').onclick=()=>{only=!only;get('book-stars').setAttribute('aria-pressed',only);draw()};
get('reset-books').onclick=()=>{only=false;search.value='';get('book-stars').setAttribute('aria-pressed',false);draw()};
tablet.addEventListener('change',()=>{if(mounted)draw()});
window.mountArchive=()=>{if(mounted)return;mounted=true;draw()};
})();
