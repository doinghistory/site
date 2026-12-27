function makeOrihon(books,search,select) {
  'use strict';
  const byId=id=>document.getElementById(id);
  const view=byId('fold-view'), pages=byId('fold-pages'), tabs=byId('fold-books'), rail=byId('fold-eras');
  const prev=byId('fold-prev'),next=byId('fold-next'), calm=matchMedia('(prefers-reduced-motion: reduce)');
  const eras='旧石器 縄文 弥生 古墳 飛鳥 奈良 平安 鎌倉 南北朝 室町 戦国 安土桃山 江戸 幕末 明治 大正 昭和戦前 戦後 平成'.split(' ');
  const images={
    縄文:['jomon','三内丸山遺跡','76% 50%'],古墳:['kofun','大仙陵古墳'],
    飛鳥:['asuka','中宮寺　菩薩半跏像','50% 14%'],奈良:['nara','興福寺　阿修羅像','51% 50%'],
    平安:['heian','源氏物語絵巻','24% 50%'],鎌倉:['kamakura','空也上人立像','80% 50%'],
    室町:['muromachi','洛中洛外図屏風','56% 50%'],戦国:['muromachi','洛中洛外図屏風','100% 50%'],
    安土桃山:['momoyama','唐獅子図屏風','40% 50%'],江戸:['edo','東洲斎写楽'],
    幕末:['bakumatsu','歌川広重　大はしあたけの夕立','50% 74%'],明治:['meiji','東京名所　郵便局　江戸橋図','26% 50%'],
    大正:['taisho','雑誌『キング』創刊号','50% 22%'],昭和戦前:['showa','真珠湾攻撃','46% 50%'],戦後:['sengo','街頭テレビに集まる人々','62% 30%']
  };
  let active=1, era='江戸', width, height, font, faces=[], starts, position=0, goal=0, frame, time, opening=1, drag, block=0, timer;
  const make=(tag,parent,title='')=>{
    const node=document.createElement(tag);node.textContent=title;parent.append(node);return node;
  };
  const seen=new Set();
  try {for(const key of JSON.parse(localStorage.getItem('tou-opened')||'[]'))seen.add(key);} catch {}
  function mark(link){
    link.dataset.seen='';
    seen.add(link.href);
    try {localStorage.setItem('tou-opened',JSON.stringify([...seen]));} catch {}
  }
  function highlight(group,node){
    for(const b of group.children)b.setAttribute('aria-pressed',String(b===node));
    if(node)group.scrollLeft=node.offsetLeft-group.offsetLeft+(node.offsetWidth-group.clientWidth)/2;
  }
  function face(name,illustration=false){
    const node=make('div',pages);
    node.className='fold-face'+(illustration?' fold-image':'');
    node.dataset.era=name;
    node.dataset.index=faces.length;
    faces.push(node);
    if(illustration){
      const pic=images[name];
      if(pic){
        const img=make('img',node);
        img.alt='';img.src='assets/folds/'+pic[0]+'.webp';img.draggable=false;
        img.style.objectPosition=pic[2]||'center';
        make('small',node,pic[1]);
      }
      make('b',node,name);
    }
    return node;
  }
  function refresh(unfold=false){
    clearTimeout(timer);
    width=pages.clientWidth;height=pages.clientHeight;font=parseFloat(getComputedStyle(pages).fontSize);
    const per=Math.max(1,Math.floor(height/Math.max(44,font*2.8))-1);
    const groups=new Map(eras.map(name=>[name,[]]));
    books.forEach((book,i)=>{
      const b=tabs.children[i]||make('button',tabs,book.title.replace('図版読解 ',''));
      b.dataset.fold=i;b.hidden=!book.items.length;
      b.onclick=()=>{choose(i);select(i);};
    });
    if(!books[active].items.length)active=Math.max(0,books.findIndex(b=>b.items.length));
    highlight(tabs,tabs.children[active]);
    for(const item of books[active].items){
      const name=item.era||'その他';
      if(!groups.has(name))groups.set(name,[]);
      groups.get(name).push(item);
    }
    faces=[];starts=new Map();pages.replaceChildren();rail.replaceChildren();
    face(books[active].title,true);
    for(const [name,items] of groups){
      const b=make('button',rail,name);
      b.disabled=!items.length;
      if(!items.length)continue;
      const target=faces.length+1.5;
      starts.set(name,{target,b});b.onclick=()=>move(target);
      face(name,true);
      for(let i=0;i<items.length;i+=per){
        const node=face(name);
        make('h3',node,name+(items.length>per?'　'+(1+i/per)+' / '+Math.ceil(items.length/per):''));
        for(const item of items.slice(i,i+per)){
          const link=make('a',node);
          link.href=item.url;link.target='_blank';link.rel='noopener noreferrer';link.draggable=false;
          link.title=item.name;
          if(seen.has(link.href))link.dataset.seen='';
          make('small',link,item.number?item.number.padStart(2,'0'):'–');
          make('span',link,item.name);
        }
      }
    }
    position=goal=starts.get(era)?.target||starts.values().next().value?.target||.5;
    era=null;
    if(unfold&&!calm.matches)opening=0;
    paint();run();
  }
  function paint(){
    const x=[0],angles=[];
    for(let i=0;i<faces.length;i++){
      const r=Math.abs(2*Math.floor(i/2)+1-position);
      const a=(86+(Math.min(70,9+12*Math.max(0,r-1.4))-86)*opening)*Math.PI/180;
      angles.push(a);x.push(x[i]+width*Math.cos(a));
    }
    const j=Math.floor(position),center=x[j]+(position-j)*(x[j+1]-x[j]);
    const limit=view.clientWidth/2+width;
    faces.forEach((node,i)=>{
      const dx=x[i]-center,a=angles[i],odd=i%2;
      node.hidden=Math.abs(dx)>limit;
      if(node.hidden)return;
      const off=Math.abs(i+.5-position)>Math.max(.6,view.clientWidth/2/width);
      if(node.off!==off){
        node.off=off;
        for(const a of node.querySelectorAll('a'))a.inert=off;
      }
      node.style.transform='translate3d('+dx+'px,0,'+(odd?-width*Math.sin(a):0)+'px) rotateY('+(odd?-a:a)+'rad)';
      node.style.setProperty('--fold-shade',Math.max(0,Math.sin(a)*(odd?.34:.78)-.05));
    });
    const current=faces[Math.max(1,j)]?.dataset.era;
    if(era!==current){era=current;highlight(rail,starts.get(era)?.b);}
    prev.disabled=goal<=.5;next.disabled=goal>=faces.length-.5;
  }
  function tick(now){
    frame=0;
    const dt=Math.min(50,now-time);time=now;
    opening=calm.matches?1:Math.min(1,opening+dt/720);
    position+=(goal-position)*(calm.matches||drag?1:1-Math.exp(-dt/104));
    if(Math.abs(goal-position)<.002)position=goal;
    paint();
    if(position!==goal||opening<1)frame=requestAnimationFrame(tick);
  }
  function run(){if(!frame){time=performance.now();frame=requestAnimationFrame(tick);}}
  function move(value){goal=Math.max(.5,Math.min(faces.length-.5,value));run();}
  function snap(value){move(Math.floor(value)+.5);}
  function choose(i){active=i;refresh(true);}
  prev.onclick=()=>snap(goal-1);next.onclick=()=>snap(goal+1);
  byId('fold-search').onclick=()=>search(active);
  view.onkeydown=e=>{
    const target={ArrowLeft:goal-1,ArrowRight:goal+1,Home:0,End:faces.length}[e.key];
    if(target!==undefined){e.preventDefault();snap(target);view.focus({preventScroll:true});}
  };
  view.addEventListener('wheel',e=>{
    if(e.ctrlKey||e.metaKey)return;
    const horizontal=Math.abs(e.deltaX)>Math.abs(e.deltaY);
    if(!horizontal && (e.clientX<view.clientWidth*.1||e.clientX>view.clientWidth*.9||view.getBoundingClientRect().top>innerHeight*.28||view.getBoundingClientRect().bottom<innerHeight*.8))return;
    const delta=(horizontal?e.deltaX:e.deltaY)*(e.deltaMode?32:1);
    if(delta<0&&goal<=.5||delta>0&&goal>=faces.length-.5)return;
    e.preventDefault();
    move(goal+delta/(width*.48));clearTimeout(timer);timer=setTimeout(()=>snap(goal),155);
  },{passive:false});
  view.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    clearTimeout(timer);drag={id:e.pointerId,x:e.clientX,last:e.clientX,t:e.timeStamp,start:position,v:0};
  };
  view.onpointermove=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const dx=drag.x-e.clientX;
    if(!drag.moved&&Math.abs(dx)<6)return;
    drag.moved=true;view.setPointerCapture(e.pointerId);
    drag.v=(drag.last-e.clientX)/Math.max(1,e.timeStamp-drag.t);drag.last=e.clientX;drag.t=e.timeStamp;
    move(drag.start+dx/width);
  };
  function finish(e){
    if(!drag||drag.id!==e.pointerId)return;
    if(drag.moved){
      block=performance.now()+350;
      snap(goal+(calm.matches||e.timeStamp-drag.t>85?0:Math.max(-2,Math.min(2,drag.v*145/width))));
    }
    drag=null;
  }
  window.addEventListener('pointerup',finish);window.addEventListener('pointercancel',finish);
  view.onclick=e=>{
    if(e.detail&&performance.now()<block){e.preventDefault();return;}
    const link=e.target.closest('a'),node=e.target.closest('.fold-face');
    if(link)mark(link);
    else if(node)move(Number(node.dataset.index)+.5);
  };
  new ResizeObserver(()=>{
    if(width&&(width!==pages.clientWidth||height!==pages.clientHeight||font!==parseFloat(getComputedStyle(pages).fontSize)))refresh();
  }).observe(pages);
  const observer=new IntersectionObserver(entries=>{
    if(entries[0].isIntersecting){observer.disconnect();opening=calm.matches?1:0;run();}
  });
  observer.observe(view);
  return {refresh,show(i){
    choose(i);
    const root=byId('prints');root.focus({preventScroll:true});root.scrollIntoView({behavior:calm.matches?'instant':'smooth'});
  }};
}
