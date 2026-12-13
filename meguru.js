(() => {
  'use strict';
  const journal = document.querySelector('#journal');
  const reader = document.querySelector('#reader');
  const nav = document.querySelector('#journal-filters');
  const list = document.querySelector('#journal-list');
  const cover = document.querySelector('.cover');
  const skip = document.querySelector('.skip');
  const categories = ['', ...new Set(ENTRIES.map(e => e.category))];
  nav.innerHTML = categories.map(c => `<button type="button" data-filter="${c}">${c || 'すべて'}</button>`).join('');
  function show(category = '') {
    nav.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed',b.dataset.filter===category));
    list.innerHTML = ENTRIES.filter(e => !category || e.category === category).map(e => `
      <a class="story story-${e.id}" href="#entry-${e.id}">
        <img loading="lazy" src="${e.image}" alt="${e.alt}">
        <div>
          <p class="story-kind">${e.category}</p>
          <h3>${e.title}</h3>
          <p class="intro">${e.intro}</p>
        </div>
      </a>`).join('');
  }
  function route() {
    const entry = ENTRIES.find(e => location.hash === '#entry-'+e.id);
    cover.hidden = journal.hidden = Boolean(entry);
    reader.hidden = !entry;
    document.body.classList.toggle('is-reading',Boolean(entry));
    skip.href = entry ? '#reader' : '#journal';
    skip.textContent = entry ? '本文へ' : '読み物一覧へ';
    if (!entry) {
      document.title = '巡る｜歴史する';
      if (['#entries','#journal','#content'].includes(location.hash)) {
        journal.scrollIntoView({behavior:'instant'});
      }
      if (location.hash === '#top') window.scrollTo({top:0,behavior:'instant'});
      return;
    }
    const next = ENTRIES[(ENTRIES.indexOf(entry)+1)%ENTRIES.length];
    const license = entry.license === 'CC BY-SA 4.0' ?
      '<a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>（縮小・一覧では一部を表示）' :
      entry.license || '';
    reader.innerHTML = `
      <header class="reader-heading">
        <a href="#entries">読み物一覧</a><span>${entry.category}</span>
        <h1>${entry.title}</h1>
      </header>
      <figure>
        <a href="${entry.image}" target="_blank" rel="noopener" aria-label="図版を拡大して開く"><img alt="${entry.alt}" src="${entry.image}"></a>
        <figcaption class="credit"><a href="${entry.credit}" target="_blank" rel="noopener noreferrer">${entry.caption}</a>　${license}</figcaption>
      </figure>
      <div class="prose">
        ${entry.body.map(p => `<p>${p}</p>`).join('')}
        <p class="source-note">参考資料<br><a class="text-link" href="${entry.url}" target="_blank" rel="noopener noreferrer">${entry.source}</a></p>
        <nav class="reader-end"><a href="#entries">読み物一覧</a><a class="next-mark" href="#entry-${next.id}">${next.title}</a></nav>
      </div>`;
    document.title = entry.title + '｜巡る｜歴史する';
    window.scrollTo({top:0,behavior:'instant'});
    reader.focus({preventScroll:true});
  }
  nav.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (button) show(button.dataset.filter);
  });
  // Keep the article URL intact when moving focus within the same article.
  for (const link of [skip, document.querySelector('.to-top')]) {
    link.addEventListener('click', event => {
      if (reader.hidden) return;
      event.preventDefault();
      reader.focus({preventScroll:true});
      window.scrollTo({top:0});
    });
  }
  show();
  window.addEventListener('hashchange',route);
  route();
})();
