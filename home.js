(() => {
  const {groups, escape, forPage, movie, matchesEra, ordered} = Catalog;
  const links = document.querySelector('#era-links');
  const publicLinks = document.querySelector('#available');
  const strip = document.querySelector('#eras-strip');
  const arrows = document.querySelectorAll('[data-direction]');
  const index = document.querySelector('#era-index');
  function revealIndex() {
    if (location.hash === '#era-index') index.open = true;
  }
  revealIndex();
  window.addEventListener('hashchange', revealIndex);
  document.querySelectorAll('a[href$="#era-index"]').forEach(a => {
    a.addEventListener('click', () => { index.open = true; });
  });
  function updateArrows() {
    arrows[0].disabled = strip.scrollLeft <= 1;
    arrows[1].disabled = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 1;
  }
  for (const button of arrows) {
    button.addEventListener('click', () => {
      const step = strip.children[1].offsetLeft - strip.children[0].offsetLeft;
      const count = Math.max(1, Math.floor(strip.clientWidth / step) - 1);
      strip.scrollBy({left: Number(button.dataset.direction) * count * step});
    });
  }
  strip.addEventListener('scroll', updateArrows, {passive:true});
  new ResizeObserver(updateArrows).observe(strip);
  updateArrows();
  function render(materials, videos) {
    const movies = videos.map(movie).filter(Boolean);
    const ready = ordered(materials).filter(r => r.url);
    function targetFor(era) {
      const filmsOnly = !ready.some(r => matchesEra(r, era)) && movies.some(r => matchesEra(r, era));
      const target = filmsOnly ? 'miru.html' : 'learn/';
      return `${target}?era=${era}#${filmsOnly ? 'materials' : 'catalog'}`;
    }
    const link = era => `<a href="${targetFor(era)}">${era}</a>`;
    for (const a of strip.querySelectorAll('a')) {
      const periods = (a.dataset.periods || a.dataset.period).split(' ');
      const live = periods.find(era => ready.some(r => matchesEra(r,era)) || movies.some(r => matchesEra(r,era)));
      a.href = targetFor(live || periods[0]);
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
