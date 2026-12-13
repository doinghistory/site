(() => {
  const {groups, escape, forPage, movie, matchesEra, ordered} = Catalog;
  const links = document.querySelector('#era-links');
  const publicLinks = document.querySelector('#available');
  function render(materials, videos) {
    const movies = videos.map(movie).filter(Boolean);
    const ready = ordered(materials).filter(r => r.url);
    function link(era) {
      const filmsOnly = !ready.some(r => matchesEra(r, era)) && movies.some(r => matchesEra(r, era));
      const target = filmsOnly ? 'miru.html' : 'learn/';
      return `<a href="${target}?era=${era}#${filmsOnly ? 'materials' : 'catalog'}">${era}</a>`;
    }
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
