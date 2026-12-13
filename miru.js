(() => {
  'use strict';
  const {escape, movie, safeUrl} = Catalog;
  const $ = selector => document.querySelector(selector);
  let rows = window.MIRU_SNAPSHOT.map(movie).filter(Boolean);
  let slide = 0;
  const type = r => r.kind.includes('おすすめ') ? 'おすすめ動画' : '授業動画';
  const catalog = MaterialsUI({list:$('#video-list'), modes:['授業動画','おすすめ動画'], video:true, render});
  function thumbnail(r) {
    const src = safeUrl(r.thumb) || (r.id ? window.MIRU_LOCAL_THUMBS[r.id] || 'https://i.ytimg.com/vi/'+r.id+'/hqdefault.jpg' : '');
    return `<div class="film-image">
        ${src ? `<img src="${escape(src)}" loading="lazy" alt="">` : ''}
        <i aria-hidden="true"></i>${r.duration ? `<time>${escape(r.duration)}</time>` : ''}
      </div>`;
  }
  function feature(direction = 0) {
    slide += direction;
    const lessons = rows.filter(r => type(r) === '授業動画');
    const picks = lessons.length ? lessons : rows;
    $('.featured').hidden = !picks.length;
    if (!picks.length) return;
    slide = (slide + picks.length) % picks.length;
    const r = picks[slide];
    $('#filmstrip').innerHTML = `<a class="film-lead" href="${escape(r.url)}" target="_blank" rel="noopener noreferrer">
      ${thumbnail(r)}
      <div><p class="film-type">${escape([type(r),r.era].filter(Boolean).join('　／　'))}</p>
        <h2>${escape(r.title)}</h2>
        ${r.desc ? `<p>${escape(r.desc)}</p>` : ''}
        <span class="watch">${r.id ? 'YouTubeで見る' : '動画を開く'} <i class="external" aria-hidden="true"></i></span>
      </div></a>`;
    if (direction) $('.film-lead').classList.add(direction > 0 ? 'forward' : 'backward');
    $('.film-controls').hidden = picks.length < 2;
    $('#slide-count').textContent = (slide+1)+' / '+picks.length;
  }
  function item(r) {
    return `<article><a class="film-row" href="${escape(r.url)}" target="_blank" rel="noopener noreferrer">
      ${thumbnail(r)}
      <div><p class="fine">${escape([r.era,type(r),r.format].filter(Boolean).join('　'))}</p>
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
  $('#previous').addEventListener('click', () => feature(-1));
  $('#next').addEventListener('click', () => feature(1));
  render();
  feature();
  Catalog.refresh(data => {
    rows = Catalog.forPage(data,'観る').map(movie).filter(Boolean);
    render();
    feature();
  });
})();
