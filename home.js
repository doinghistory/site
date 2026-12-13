(() => {
  const {groups, escape, forPage, movie, matchesEra, ordered} = Catalog;
  const links = document.querySelector('#era-links');
  const publicLinks = document.querySelector('#available');
  const index = document.querySelector('#era-index');
  const isIndexLink = () => ['#era-index', '#emaki'].includes(location.hash);
  function openIndex() {
    if (!index.open) index.showModal();
    index.scrollTop = 0;
  }
  // Keep bookmarks to the former timeline usable.
  if (isIndexLink()) openIndex();
  window.addEventListener('hashchange', () => {
    if (isIndexLink()) openIndex();
    else index.close();
  });
  index.addEventListener('close', () => {
    if (isIndexLink()) history.replaceState(history.state, '', location.pathname + location.search);
  });
  index.addEventListener('click', e => {
    if (e.target !== index) return;
    const rect = index.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) index.close();
  });
  document.querySelectorAll('a[href$="#era-index"]').forEach(a => {
    a.setAttribute('aria-haspopup', 'dialog');
    a.setAttribute('aria-controls', 'era-index');
    a.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      document.getElementById('siteDrawer')?.close();
      openIndex();
    });
  });
  function render(materials, videos) {
    const movies = videos.map(movie).filter(Boolean);
    const ready = ordered(materials).filter(r => r.url);
    function targetFor(era) {
      const filmsOnly = !ready.some(r => matchesEra(r, era)) && movies.some(r => matchesEra(r, era));
      const target = filmsOnly ? 'miru.html' : 'learn/';
      return `${target}?era=${era}#${filmsOnly ? 'materials' : 'catalog'}`;
    }
    const link = era => `<a href="${targetFor(era)}">${era}</a>`;
    links.innerHTML = Object.entries(groups).map(([name,periods]) =>
      `<div>${link(name)}<div class="periods">${periods.map(link).join('')}</div></div>`
    ).join('');
    const latest = [...ready].sort((a,b) => (b.date || '').localeCompare(a.date || ''))[0];
    const periods = Object.values(groups).flat();
    const firstEra = movies.find(r => periods.includes(r.era))?.era;
    publicLinks.innerHTML = (latest ? `<a href="${escape(latest.url)}" rel="noopener noreferrer" target="_blank">${escape(latest.kind)}　${escape(latest.title.replace(/^([0-9０-９]+)[.．、\s]+/, '$1　'))} <i class="external" aria-hidden="true"></i></a>` : '') +
      (movies.length ? `<a href="miru.html${firstEra ? '?era='+encodeURIComponent(firstEra) : ''}#materials">${firstEra ? escape(firstEra)+'の動画' : '動画一覧'}　${movies.filter(r=>!firstEra||r.era===firstEra).length}本</a>` : '');
  }
  render(window.MATERIALS_SNAPSHOT, window.MIRU_SNAPSHOT);
  Catalog.refresh(rows => render(forPage(rows,'学ぶ'),forPage(rows,'観る')));
})();
