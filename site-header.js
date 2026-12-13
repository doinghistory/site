(() => {
  'use strict';
  const root = document.body.dataset.root;
  const header = document.querySelector('.site-header');
  const cover = document.querySelector('.cover');
  const opener = document.querySelector('.site-menu-button');
  const art = document.querySelector('#plate');
  const menu = document.createElement('dialog');
  const entries = [
    ['manabu', '学ぶ', '授業プリント・スライド', 'catalog'],
    ['tou', '解く', '演習アプリ・一問一答', 'apps-title'],
    ['kitaeru', '鍛える', '演習プリント・過去問', 'practice-options'],
    ['miru', '観る', '授業動画・おすすめ動画', 'materials'],
    ['shiraberu', '調べる', '史料・文献・地図', 'content'],
    ['meguru', '巡る', '読み物', 'journal']
  ];
  menu.id = 'siteDrawer';
  menu.setAttribute('aria-labelledby', 'menu-title');
  menu.innerHTML = `
    <div class="menu-top">
      <h2 id="menu-title">目次</h2>
      <form method="dialog"><button class="close" aria-label="目次を閉じる" autofocus>閉じる</button></form>
    </div>
    <nav aria-label="目次">
      ${entries.map(([id, label, text, anchor]) => {
        const link = document.querySelector(`[data-nav="${id}"]`);
        const current = link.hasAttribute('aria-current') ? ' aria-current="page"' : '';
        return `<div class="menu-row">
          <a href="${link.href}"${current}>${label}</a>
          <a href="${link.href}#${anchor}">${text}</a>
        </div>`;
      }).join('')}
    </nav>
    <div class="menu-end"><a href="${root}index.html">トップページ</a><a href="${root}index.html#emaki">時代別索引</a></div>`;
  header.after(menu);
  opener.addEventListener('click', () => {
    opener.setAttribute('aria-expanded', 'true');
    menu.showModal();
  });
  menu.addEventListener('close', () => opener.setAttribute('aria-expanded', 'false'));
  document.querySelectorAll('.see-art, [data-open-art]').forEach(button => {
    button.addEventListener('click', () => art.showModal());
  });
  for (const dialog of [menu, art]) {
    dialog.addEventListener('click', event => {
      if (event.target.closest('a') && dialog === menu) dialog.close();
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
    window.addEventListener('pageshow', () => { if (dialog.open) dialog.close(); });
  }
  new IntersectionObserver(([entry]) => {
    header.classList.toggle('solid', !entry.isIntersecting);
  }, {rootMargin: '-70px 0px 0px'}).observe(cover);

  // The brush lettering is also available as a local image while the typeface loads.
  const title = document.querySelector('.main-title');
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
      title?.classList.add('typeset');
    }});
  };
  document.head.append(script);
})();
