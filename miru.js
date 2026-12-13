(() => {
  'use strict';
  const {escape, movie, safeUrl} = Catalog;
  const $ = selector => document.querySelector(selector);
  let rows = window.MIRU_SNAPSHOT.map(movie).filter(Boolean);
  const type = r => r.kind.includes('おすすめ') ? 'おすすめ動画' : '授業動画';
  const catalog = MaterialsUI({list:$('#video-list'), modes:['授業動画','おすすめ動画'], video:true, render});
  function thumbnail(r) {
    const src = safeUrl(r.thumb) || (r.id ? window.MIRU_LOCAL_THUMBS[r.id] || 'https://i.ytimg.com/vi/'+r.id+'/hqdefault.jpg' : '');
    return `<div class="film-image">
        ${src ? `<img src="${escape(src)}" loading="lazy" alt="">` : ''}
        <i aria-hidden="true"></i>${r.duration ? `<time>${escape(r.duration)}</time>` : ''}
      </div>`;
  }
  function item(r,index) {
    return `<article><a class="film-row${index === 0 ? ' film-lead' : ''}" href="${escape(r.url)}" target="_blank" rel="noopener noreferrer">
      ${thumbnail(r)}
      <div><p class="fine">${escape([r.era,type(r)].filter(Boolean).join('　'))}</p>
        <h3>${escape(r.title)}</h3>
        <p class="fine source">${escape(r.provider)}</p>
      </div>
      <time>${escape(r.date)}</time><i class="external" aria-hidden="true"></i>
    </a></article>`;
  }
  function render() { catalog.show(rows,type,item); }
  document.addEventListener('error', e => {
    if (e.target.matches?.('.film-image img')) e.target.remove();
  },true);
  render();
  Catalog.refresh(data => {
    rows = Catalog.forPage(data,'観る').map(movie).filter(Boolean);
    render();
  });
})();
