(() => {
  'use strict';
  const root = document.body.dataset.root;
  const page = document.documentElement;
  if (location.hash || performance.getEntriesByType('navigation')[0]?.type === 'back_forward') {
    page.classList.add('skip-entrance');
  }
  // Keep deep links and long jumps instant. Animate only short moves within a page.
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link?.hash || link.origin !== location.origin || link.pathname !== location.pathname) return;
    const target = document.getElementById(link.hash.slice(1));
    page.classList.toggle('short-jump', !!target && Math.abs(target.getBoundingClientRect().top) < 2 * innerHeight);
  }, true);

  // Observe the actual root text size, including changes made while the page is open.
  const probe=document.createElement('span');
  probe.className='type-measure';
  probe.setAttribute('aria-hidden','true');
  document.body.append(probe);
  function adaptType() {
    page.toggleAttribute('data-large-type',probe.getBoundingClientRect().width>=20);
  }
  adaptType();
  new ResizeObserver(adaptType).observe(probe);

  const header = document.querySelector('.site-header');
  const cover = document.querySelector('.cover');
  const opener = document.querySelector('.site-menu-button');
  const art = document.querySelector('#plate');
  const menu = document.createElement('dialog');
  const entries = [
    ['manabu', '学ぶ', '授業プリント・スライド', 'catalog', 17],
    ['tou', '解く', '演習アプリ・一問一答', 'choices', 19],
    ['kitaeru', '鍛える', '演習プリント・過去問', 'practice-options', 21],
    ['miru', '観る', '授業動画・おすすめ動画', 'materials', 23],
    ['shiraberu', '調べる', '史料・文献・地図', 'content', 25],
    ['meguru', '巡る', '読み物', 'journal', 27]
  ].map(([id, label, text, anchor, image]) => {
    const link = document.querySelector(`[data-nav="${id}"]`);
    return {
      id, label, text, url:link.href, shortcut:link.href + '#' + anchor,
      picture:root + 'assets/top-inline-' + image + '.jpg',
      active:link.hasAttribute('aria-current')
    };
  });
  const current = entries.findIndex(item => item.active);
  menu.id = 'siteDrawer';
  menu.setAttribute('aria-labelledby', 'menu-title');
  menu.innerHTML = `
    <div class="menu-top">
      <h2 id="menu-title">歴史する</h2>
      <form method="dialog"><button class="close" aria-label="メニューを閉じる" autofocus>閉じる</button></form>
    </div>
    <nav aria-label="目次">
      ${entries.map(item => `
        <div class="menu-row" data-page="${item.id}">
          <a href="${item.url}"${item.active ? ' aria-current="page"' : ''}>
            <img src="${item.picture}" alt="" loading="lazy">${item.label}
          </a>
          ${item.id==='kitaeru' ? `<a href="${root}practice.html">演習プリント</a><a href="${root}exams.html">過去問演習</a>` : `<a href="${item.shortcut}">${item.text}</a>`}
        </div>`).join('')}
    </nav>
    <div class="menu-end"><a href="${root}index.html">トップページ</a><a href="${root}index.html#era-index">時代別索引</a></div>`;
  const rows = menu.querySelectorAll('.menu-row');
  function selectImage(row) {
    if (row.classList.contains('selected')) return;
    for (const item of rows) {
      item.classList.toggle('previous', menu.open && item.classList.contains('selected'));
      item.classList.toggle('selected', item === row);
    }
  }
  rows.forEach(row => {
    row.addEventListener('pointerenter',() => selectImage(row));
    row.addEventListener('focusin',() => selectImage(row));
  });

  const footer = document.querySelector('.site-footer');
  const next = entries[(current + 1) % entries.length];
  if (current !== -1 && entries[current].id !== "kitaeru") {
    footer.insertAdjacentHTML('afterbegin', `
      <a class="next-section" href="${next.shortcut}">
        <img src="${next.picture}" loading="lazy" alt="">
        <div><span>${next.label}</span>${next.text}<i aria-hidden="true"></i></div>
      </a>`);
  }
  footer.querySelector('.foot-inner').insertAdjacentHTML('beforebegin', `
    <nav class="foot-index" aria-label="授業の目次">
      ${entries.map(item => `<a href="${item.shortcut}"${item.active ? ' aria-current="page"' : ''}>${item.label}</a>`).join('')}
    </nav>`);

  header.after(menu);
  opener.addEventListener('click', () => {
    opener.setAttribute('aria-expanded', 'true');
    selectImage(rows[Math.max(current,0)]);
    menu.showModal();
    menu.scrollTop = 0;
  });
  menu.addEventListener('close', () => opener.setAttribute('aria-expanded', 'false'));
  document.querySelectorAll('.see-art, [data-open-art]').forEach(button => {
    button.addEventListener('click', () => art.showModal());
  });
  for (const dialog of [menu, art].filter(Boolean)) {
    dialog.addEventListener('click', event => {
      if (event.target.closest('a') && dialog === menu) dialog.close();
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
    window.addEventListener('pageshow', () => { if (dialog.open) dialog.close(); });
  }
  if (cover) new IntersectionObserver(([entry]) => {
    header.classList.toggle('solid', !entry.isIntersecting);
  }, {rootMargin: '-70px 0px 0px'}).observe(cover);

  // Only the navigation uses the web font. The homepage title is a single local artwork.
  const script = document.createElement('script');
  script.src = 'https://use.typekit.net/iro6lgt.js';
  script.async = true;
  script.onload = () => {
    if (!window.Typekit) return;
    const glyph = document.createElement('span');
    glyph.textContent = '解く';
    glyph.className = 'nav-ink';
    glyph.setAttribute('aria-hidden', 'true');
    document.querySelector('[data-nav="tou"]').append(glyph);
    window.Typekit.load({async:true, active: () => {
      if (!Array.from(document.fonts).some(f => f.family.replace(/['"]/g,'') === 'kokuryu' && f.status === 'loaded')) return;
      document.documentElement.classList.add('has-brush');
    }});
  };
  document.head.append(script);
})();
