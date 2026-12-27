'use strict';
const $=s=>document.querySelector(s), all=OfficialSources.rows.flatMap(r=>r.sources), box=$('#results'), dialog=$('dialog');
const esc=Catalog.escape, kind={value:''}, school=$('#school'), year={value:''}, query=$('input'), saved=$('#saved');
const common='大学入学共通テスト', order=['東京大学','京都大学','一橋大学','早稲田大学','慶應義塾大学','上智大学','明治大学','青山学院大学','立教大学','中央大学','法政大学','学習院大学',common];
const category=s=>s===common?'共通テスト':order.slice(0,3).includes(s)?'国公立':'私立';
const name=s=>s===common?'共通テスト':s;
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/\s/g,'');
const date=s=>s.date.slice(5).replace('-','.');
const yr=s=>s.date.slice(0,4);
const full=s=>s.uni+' '+yr(s)+'年度 '+s.date.slice(5,7)+'月'+s.date.slice(8)+'日 '+s.label;
let favorites=new Set(),current,only=false,flat=false;
const vp=$('#viewport'),card=$('#card'),variant=$('#variant'),criteria=$('#criteria');
let v=1,zoom=1;
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
function el(p,tag,c='',t=''){
 const node=document.createElement(tag);node.className=c;node.textContent=t;p.append(node);return node;
}
function chooser(p,values,object){
 values.forEach((val,i)=>{
 const b=el($(p),'button','',val||'すべて');b.value=val;
 b.onclick=()=>{object.value=val;if(object===kind)options();draw();};
 });
}
chooser('#kinds',['','国公立','私立','共通テスト'],kind);
chooser('#years',['','2026','2025'],year);
try{favorites=new Set(JSON.parse(localStorage.getItem('rekishi-favorites')||'[]'));}catch{}
function options(){
 const old=school.value;
 school.replaceChildren(new Option('全大学',''));
 for(const s of order)if(!kind.value||category(s)===kind.value)school.add(new Option(name(s),s));
 school.value=[...school.options].some(o=>o.value===old)?old:'';
}
options();
const narrow=matchMedia('(max-width:767px)');
narrow.addEventListener('change',()=>{if(v===1&&!flat)route(false)});
let annual=false, visible=[],groups=[];
function addBook(p,group){
 const s=group[0],b=el(p,'button',flat?'entry':'volume');
 b.dataset.id=s.id;b.group=group;
 const stamp=category(s.uni)==='共通テスト'?'共通':category(s.uni);
 const years=[...new Set(group.map(yr))];
 b.title=name(s.uni)+' '+years.join('・')+'年度　'+group.length+'件';
 b.setAttribute('aria-label',b.title);b.setAttribute('aria-controls','card');
 b.innerHTML=flat?'<b>'+name(s.uni)+'</b><span>'+years.join('・')+'年度</span><time>'+group.length+'件</time><strong>›</strong>':
 '<small>'+stamp+'</small><b>'+name(s.uni)+'</b><time>'+(annual?yr(s):'')+'</time><i>過去問</i>';
 if(v===1&&!flat&&!annual){
  b.querySelector('time').textContent=years.join(' ');
  b.dataset.kind=category(s.uni);
 }
 decorate(b);
 b.onclick=()=>{if(!card.hidden&&b.classList.contains('pulled'))hide();else{show(s,b);if(v===1&&document.activeElement===b&&b.matches(':focus-visible'))$('#close').focus({preventScroll:true});if(!flat&&innerWidth<768){if(v===2||v===1)vp.scrollTop+=b.getBoundingClientRect().top-vp.getBoundingClientRect().top-24;else b.scrollIntoView({block:'start',inline:'nearest'});}}};
}
function decorate(b){
 const star=b.group.some(s=>favorites.has(s.id));
 b.classList.toggle('star',star);
 b.querySelector(flat?'strong':'i').textContent=flat?(star?'★　›':'›'):(star?'★':annual?'':v===1?'歴':'過去問');
}
function render(){
 const terms=query.value.trim().split(/\s+/).map(norm);
 const results=all.filter(s=>(!only||favorites.has(s.id))&&(!kind.value||category(s.uni)===kind.value)&&(!year.value||yr(s)===year.value)&&(!school.value||s.uni===school.value)&&terms.every(q=>norm(full(s)+category(s.uni)+s.date+date(s)+'日本史').includes(q)))
 .sort((a,b)=>b.date.slice(0,4)-a.date.slice(0,4)||order.indexOf(a.uni)-order.indexOf(b.uni)||a.date.localeCompare(b.date));
 const browsing=!flat&&results.length>0;
 document.body.className='v'+v+(browsing?' browsing':'');
 vp.className=browsing?'shelving':'';
 $('#filter').hidden=!browsing;
 $('#shelf').setAttribute('aria-pressed',!flat);$('#list').setAttribute('aria-pressed',flat);
 $('#home').setAttribute('aria-pressed',!only&&!kind.value&&!school.value);
 $('#center').setAttribute('aria-pressed',kind.value==='共通テスト');
 saved.setAttribute('aria-pressed',only);
 $('#kinds').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',kind.value===b.value));
 $('#years').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',year.value===b.value));
 visible=results;
 const map=new Map();
 for(const s of results){
  const k=s.uni+(annual?yr(s):'');
  if(!map.has(k))map.set(k,[]);
  map.get(k).push(s);
 }
 groups=[...map.values()];
 if(!annual)groups.sort((a,b)=>order.indexOf(a[0].uni)-order.indexOf(b[0].uni));
 $('#bySchool').setAttribute('aria-pressed',!annual);
 $('#byYear').setAttribute('aria-pressed',annual);
 $('output').textContent=groups.length+'冊　'+results.length+'件';
 document.body.classList.toggle('annual',annual);

 box.className=browsing?'case':'list';box.replaceChildren();
 if(!results.length){
  el(box,'p','',only&&!favorites.size?'お気に入りに登録した過去問はありません。':'一致する過去問がありません。');
  el(box,'button','','すべて表示').onclick=reset;return;
 }
 const rows=(p,items)=>{const r=el(p,'div','books');items.forEach(s=>addBook(r,s));};
 if(flat){
  const r=el(box,'section');el(el(r,'div','rowhead'),'h2','',annual?'年度別':'大学別');rows(r,groups);
 }else if(v===4){
  const buckets=[];
  for(const cat of ['国公立','私立','共通テスト']){
   const matches=groups.filter(g=>category(g[0].uni)===cat);
   for(let i=0;i<matches.length;i+=5)buckets.push(matches.slice(i,i+5));
  }
  for(const g of buckets){
   const p=el(box,'section','cube');el(p,'h2','',category(g[0][0].uni));rows(p,g);
  }
  while(box.children.length<6)el(box,'section','cube');
 }else if(v===2){
  const p=el(box,'section','space');let start=0;const ordered=groups.slice().sort((a,b)=>Number(category(a[0].uni)==='私立')-Number(category(b[0].uni)==='私立'));
  for(const n of [4,4,5,5]){rows(p,ordered.slice(start,start+n));start+=n;}
 }else{
  const chunk=v===1?(narrow.matches?5:13):10;
  let stacks=annual?[...new Set(results.map(yr))].map(y=>[y+'年度',groups.filter(g=>yr(g[0])===y)]):[['大学別',groups]];
  if(!annual&&v===1)stacks=[['国公立大学・共通テスト',groups.filter(g=>category(g[0].uni)!=='私立')],['私立大学',groups.filter(g=>category(g[0].uni)==='私立')]];
  for(const [label,items] of stacks){
   for(let i=0;i<items.length;i+=chunk){
    const p=el(box,'section','unit');
    if(v===1)el(p,'h2','',label==='国公立大学・共通テスト'?[...new Set(items.map(g=>g[0].uni===common?'共通テスト':'国公立大学'))].join('・'):label);
    rows(p,items.slice(i,i+chunk));
   }
  }
  while(box.children.length<(narrow.matches&&v===1?1:2))el(box,'section','unit');
 }
}
function hide(){
 card.hidden=true;$('.pulled')?.classList.remove('pulled');
}
function draw(){
 hide();render();vp.scrollTo(0,0);setScale(1);
}
function place(b){
 if(card.hidden||!b)return;
 const frame=$('.stage').getBoundingClientRect(),r=b.getBoundingClientRect();
 if(innerWidth<768||v===2||flat){card.style.left='';card.style.top='';return;}
 const w=card.offsetWidth,h=card.offsetHeight;
 const right=Math.max(r.right-frame.left+20,v===4?b.parentNode.getBoundingClientRect().right-frame.left+16:frame.width*.55),left=r.left-frame.left-w-20;
 const near=r.right-frame.left+20;
 const x=right+w<frame.width-12?right:near+w<frame.width-12?near:left;
 card.style.left=Math.max(12,Math.min(x,frame.width-w-12))+'px';
 card.style.top=Math.max(12,Math.min(r.top-frame.top-6,frame.height-h-12))+'px';
}
function show(s,b){
 const fresh=card.hidden||!b.classList.contains('pulled');
 hide();current=s;b.classList.add('pulled');
 const temp=document.createElement('div');temp.innerHTML=OfficialSources.entry({title:s.uni,sources:[s]});
 const links=temp.querySelector('.official-date div:last-child');
 links.querySelectorAll('a').forEach(a=>{
 const t=a.textContent;a.title=t;a.textContent=t.startsWith('問題')&&!s.external?'問題を見る（PDF）':t.startsWith('解答（')||t==='解答 ↗'?'解答を見る':t.replace(' ↗','');
 });
 const info=$('#info');info.replaceChildren();
 if(v===2&&!flat){card.classList.toggle("opposite",b.getBoundingClientRect().left>innerWidth*.5);
  const cover=el(el(info,'div','preview'),'div');el(cover,'b','',name(s.uni));el(cover,'strong','',yr(s));
 }
 const copy=el(info,'div','copy'),title=el(copy,'h2','',name(s.uni));title.id='title';
 const years=el(copy,'div','dates years');
 for(const y of new Set(b.group.map(yr))){
  const tab=el(years,'button','',y+'年度');
  if(v===1&&b.group.every(item=>yr(item)===y))tab.disabled=true;
  tab.setAttribute('aria-pressed',yr(s)===y);
  tab.onclick=()=>{show(b.group.find(item=>yr(item)===y),b);$('.years [aria-pressed=true]').focus({preventScroll:true});};
 }
 const papers=b.group.filter(item=>yr(item)===yr(s));
 if(v===1&&papers.length>1){
  const label=el(copy,'label','schedule','学部・試験日');
  const sel=el(label,'select');
  for(const item of papers){
   const opt=el(sel,'option','',date(item).replace('.','月')+'日　'+item.label);
   opt.value=item.id;opt.selected=item===s;
  }
  sel.onchange=()=>{show(papers.find(item=>item.id===sel.value),b);$('.schedule select').focus({preventScroll:true})};
  if(s.label.length>11)el(copy,'p','',s.label);
 }else{
 if(v===1){el(copy,'small','single',Number(s.date.slice(5,7))+'月'+Number(s.date.slice(8))+'日');}else{
 const days=el(copy,'div','dates days');
 for(const paper of b.group.filter(item=>yr(item)===yr(s))){
  const tab=el(days,'button','',Number(paper.date.slice(5,7))+'月'+Number(paper.date.slice(8))+'日');
  tab.title=paper.label;tab.setAttribute('aria-pressed',paper===s);
  tab.onclick=()=>{show(paper,b);$('.days [aria-pressed=true]').focus({preventScroll:true});};
 }

 }
 el(copy,'p','',s.label+(s.kind==='地理歴史'?'（地理歴史）':''));
 }
 copy.append(links);
 $('#save').textContent=favorites.has(s.id)?'★ お気に入り済み':'☆ お気に入り';
 $('#save').setAttribute('aria-pressed',favorites.has(s.id));
 card.hidden=false;card.scrollTop=0;place(b);
 if(fresh&&v===1&&!reduced.matches){
   card.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{delay:85,duration:230,easing:'cubic-bezier(.2,.8,.22,1)',fill:'backwards'});
 }else if(fresh&&!reduced.matches)card.animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:190});
}
$('#save').onclick=()=>{
 const id=current.id;
 if(favorites.has(id))favorites.delete(id);else favorites.add(id);
 try{localStorage.setItem('rekishi-favorites',JSON.stringify([...favorites]));}catch{}
 if(only&&!favorites.has(id)){draw();return;}
 const b=$('.pulled'),star=favorites.has(id);decorate(b);
 $('#save').textContent=star?'★ お気に入り済み':'☆ お気に入り';
 $('#save').setAttribute('aria-pressed',star);
};
$('#close').onclick=()=>{const b=$('.pulled');hide();b?.focus({preventScroll:true});};
function reset(){only=false;query.value=kind.value=school.value=year.value='';options();draw();}
$('#reset').onclick=reset;
saved.onclick=()=>{only=!only;draw();};
school.onchange=query.oninput=draw;
$('#list').onclick=()=>{flat=true;draw();};
$('#shelf').onclick=()=>{flat=false;draw();};
$('#home').onclick=()=>{flat=false;reset();};
$('#center').onclick=()=>{reset();kind.value='共通テスト';options();draw();};
$('#unis').onclick=()=>dialog.showModal();
$('.head button').onclick=()=>dialog.close();
for(const u of order){
 const b=el($('#unilist'),'button','',name(u));el(b,'span','',all.filter(s=>s.uni===u).length+'件');
 b.onclick=()=>{dialog.close();reset();school.value=u;draw();};
}
function filters(on){criteria.classList.toggle('open',on);$('#filter').setAttribute('aria-expanded',on);}
$('#filter').onclick=()=>{hide();filters(!criteria.classList.contains('open'));};
vp.addEventListener('click',e=>{filters(false);if(!e.target.closest('button'))hide();});
document.onkeydown=e=>{
 if(dialog.open)return;
 if(e.key==='Escape'){if(!card.hidden)$('#close').click();filters(false);}
 if(e.target.matches('input,select'))return;
 if(e.key==='/'){e.preventDefault();query.focus();}
};
function setScale(value,x=vp.clientWidth*.5,y=vp.clientHeight*.5){
 const old=zoom;zoom=Math.max(.65,Math.min(2.5,value));
 box.style.setProperty('--zoom',zoom);
 $('#fit').textContent=Math.round(zoom*100)+'%';
 $('#less').disabled=zoom<=.65;$('#more').disabled=zoom>=2.5;
 vp.scrollTo((vp.scrollLeft+x)*zoom/old-x,(vp.scrollTop+y)*zoom/old-y);
 place($('.pulled'));
}
$('#less').onclick=()=>setScale(zoom/1.24);
$('#more').onclick=()=>setScale(zoom*1.24);
$('#fit').onclick=()=>{setScale(1);vp.scrollTo(0,0);};
let pts=new Map(),drag,block=0,flight=0;
function dist(){const [a,b]=pts.values();return Math.hypot(a.x-b.x,a.y-b.y);}
vp.onpointerdown=e=>{
 if(flat||!box.classList.contains('case')||e.button!==0)return;
 cancelAnimationFrame(flight);
 pts.set(e.pointerId,e);
 drag={x:e.x,y:e.y,l:vp.scrollLeft,t:vp.scrollTop,time:e.timeStamp,lastX:e.x,lastY:e.y,vx:0,vy:0,scale:zoom,d:pts.size===2?dist():0};
};
vp.onpointermove=e=>{
 if(!drag||!pts.has(e.pointerId))return;
 pts.set(e.pointerId,e);
 const dx=e.x-drag.x,dy=e.y-drag.y;
 if(!drag.moved&&Math.hypot(dx,dy)<6&&pts.size<2)return;
 if(!drag.moved){drag.moved=true;hide();vp.classList.add('grab');}
 vp.setPointerCapture(e.pointerId);
 if(pts.size===2&&drag.d){setScale(drag.scale*dist()/drag.d);return;}
 const dt=Math.max(8,e.timeStamp-drag.time);
 drag.vx=(drag.lastX-e.x)/dt;drag.vy=(drag.lastY-e.y)/dt;
 drag.lastX=e.x;drag.lastY=e.y;drag.time=e.timeStamp;
 vp.scrollTo(drag.l-dx,drag.t-dy);
};
function release(e){
 if(!drag||!pts.has(e.pointerId))return;
 pts.clear();vp.classList.remove('grab');const g=drag;drag=null;
 if(!g.moved)return;block=performance.now()+320;
 if(reduced.matches||e.timeStamp-g.time>100||g.d)return;
 let x=Math.max(-47,Math.min(47,g.vx*15)),y=Math.max(-47,Math.min(47,g.vy*15));
 function coast(){vp.scrollBy(x,y);x*=.88;y*=.88;if(Math.hypot(x,y)>1)flight=requestAnimationFrame(coast);}
 coast();
}
window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);
vp.addEventListener('click',e=>{if(e.detail&&performance.now()<block){e.preventDefault();e.stopImmediatePropagation();}},true);
vp.addEventListener('wheel',e=>{
 if(flat)return;
 if(e.ctrlKey||e.metaKey){e.preventDefault();const r=vp.getBoundingClientRect();setScale(zoom*Math.exp(-e.deltaY*.005),e.x-r.left,e.y-r.top);}
 else if(!e.shiftKey&&vp.scrollHeight<=vp.clientHeight+1&&Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();vp.scrollLeft+=e.deltaY;}
},{passive:false});
vp.onscroll=()=>{const b=$('.pulled');if(!b)return;
 const r=b.getBoundingClientRect(),frame=vp.getBoundingClientRect();
 if(r.right<frame.left||r.left>frame.right||r.bottom<frame.top||r.top>frame.bottom)hide();else place(b);
};
window.onresize=()=>place($('.pulled'));
function route(first){
 const id=!card.hidden?current?.id:null;
 const [mode,sort]=location.hash.slice(1).split('-');
 v=Number(mode);v=1;
 annual=v!==2&&sort==='year';
 variant.value=v;filters(false);draw();
 const b=id?[...box.querySelectorAll('[data-id]')].find(el=>el.group.some(s=>s.id===id)):null;
 if(b){
  b.scrollIntoView({block:'nearest',inline:'nearest'});show(all.find(s=>s.id===id),b);
 }else if(first&&v!==1&&v!==2&&innerWidth>=960){
  const firstBook=$('.volume');if(firstBook)show(firstBook.group[0],firstBook);
 }
}
variant.onchange=()=>{location.hash=variant.value+(annual?'-year':'');};
$('#bySchool').onclick=()=>location.hash=v+'-school';
$('#byYear').onclick=()=>location.hash=v+'-year';
window.onhashchange=()=>route(false);
route(true);
