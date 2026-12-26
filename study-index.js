// 本棚の表示名と台帳の教材名を一か所で対応付ける。
window.StudyIndex = (() => {
  'use strict';
  const {escape, safeUrl, normalizeEra, groups} = Catalog;
  const books = [
    ['10分間テスト','10分間テスト','#253d43'],
    ['地図・図解問題','図版読解','#6a433a'],
    ['地図・図解問題 入試演習編','図版読解 入試演習編','#404964'],
    ['地図・図解問題 入試演習編Ⅱ','図版読解 入試演習編Ⅱ','#544262'],
    ['準拠テスト','準拠テスト','#375344'],
    ['読み解く日本史','読み解く日本史','#76352e'],
    ['日本史年表問題','日本史年表問題','#36495a'],
    ['入試論述','入試論述','#68503d'],
    ['その他の演習','その他の演習','#363635']
  ].map(([key,title,color])=>({key,title,color}));
  const prefixes = books.slice(0,-1).sort((a,b)=>b.key.length-a.key.length);
  const normal = text => String(text || '').normalize('NFKC').toLowerCase()
    .replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
  function describe(row) {
    const book=prefixes.find(b=>row.title.startsWith(b.key));
    const rest=book ? row.title.slice(book.key.length).trim() : row.title;
    const match=book && rest.match(/^[-第]?([0-9０-９]+)(?:回)?\s*(.*)$/);
    return {...row, book:book||books.at(-1), number:match ? normal(match[1]) : '',
      name:match?.[2] || rest || row.title, label:book?.title || row.kind || '演習プリント'};
  }
  function match(row,query) {
    const words=normal(query).trim().split(/\s+/).filter(Boolean);
    if (!words.length) return true;
    const text=normal([row.era, row.title, row.label, row.kind, row.desc, row.provider].join(' '));
    return words.every(word=>/^\d+$/.test(word) && row.number && word.length<4
      ? Number(word)===Number(row.number) : text.includes(word));
  }
  function eras(rows) {
    const set=new Set(rows.map(r=>normalizeEra(r.era)).filter(Boolean));
    const ordered=Object.values(groups).flat();
    return [...ordered.filter(v=>set.has(v)), ...[...set].filter(v=>!ordered.includes(v))];
  }
  function options(menu,values,all,current=menu.value) {
    menu.replaceChildren(new Option(all,''),...values.map(v=>new Option(v,v)));
    menu.value=values.includes(current)?current:'';
  }
  function line(row, context='period') {
    const url=safeUrl(row.url);
    const note=[context==='book'?'':row.label,context==='search'?row.era:''].filter(Boolean).join('　');
    const meta=note?'<small>'+escape(note)+'</small>':'';
    const number=row.number?'<span class="leaf-no">'+escape(row.number.padStart(2,'0'))+'</span>':'';
    const text=number+'<span class="leaf-name">'+meta+escape(row.name)+'</span>';
    return url ? '<a class="leaf" href="'+escape(url)+'" target="_blank" rel="noopener noreferrer">'+text+'<i class="external" aria-hidden="true"></i></a>'
      : '<div class="leaf pending">'+text+'<small>準備中</small></div>';
  }
  return {books,describe,match,eras,options,line};
})();
