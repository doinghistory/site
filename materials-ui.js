(() => {
  'use strict';
  const normalize = value => String(value || '').normalize('NFKC').toLowerCase()
    .replace(/[ァ-ヶ]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 96));
  const date = row => Date.parse(row.date || '') || 0;

  window.MaterialsUI = function ({list, modes, video = false, render}) {
    const params = new URLSearchParams(location.search);
    const panel = document.querySelector('#catalogue-filter');
    const modeNav = document.querySelector('#modes');
    const content = panel.querySelector('.filter-content');
    content.insertAdjacentHTML('beforeend', `
      <label class="query-field">キーワード<input type="search" id="material-query" autocomplete="off"></label>
      <label>並び順<select id="material-sort"><option value="">授業順</option><option value="new">新しい順</option><option value="title">名称順</option></select></label>
      <label class="ready-toggle" ${video ? 'hidden' : ''}><input type="checkbox" id="material-ready">公開済みのみ</label>
      <button class="clear-materials" type="button">条件をクリア</button>`);
    const input = content.querySelector('#material-query');
    const select = content.querySelector('#material-sort');
    const checkbox = content.querySelector('#material-ready');
    input.value = params.get('q') || '';
    select.value = ['new','title'].includes(params.get('sort')) ? params.get('sort') : '';
    checkbox.checked = !video && params.get('ready') === '1';
    let mode = modes.includes(params.get('mode')) ? params.get('mode') : '';
    let page = 1;
    const pager = document.createElement('nav');
    pager.className = 'pager';
    pager.setAttribute('aria-label','ページ送り');
    list.after(pager);
    const reset = document.createElement('button');
    reset.type = 'button';
    reset.textContent = '絞り込みを解除';
    panel.after(reset);
    reset.className = 'clear-active';
    const era = video ? Catalog.eraFilter(params.get('era'), change) : document.querySelector('#era');
    if (!video) {
      for (const [name,periods] of Object.entries(Catalog.groups)) {
        const group = document.createElement('optgroup');
        group.label = name;
        for (const period of periods) group.append(new Option(period,period));
        era.append(group);
      }
      const initial = Catalog.normalizeEra(params.get('era'));
      if (Array.from(era.options).some(o => o.value === initial)) era.value = initial;
      era.addEventListener('change', change);
    }
    const active = () => Boolean(era.value || input.value.trim() || checkbox.checked || select.value);
    if (active()) panel.open = true;
    Catalog.tabs(modeNav,modes,mode);
    function change() {
      page = 1;
      Catalog.setParams({mode,era:era.value,q:input.value.trim(),sort:select.value,ready:checkbox.checked ? '1' : ''});
      render();
    }
    function clearFilters() {
      if (video) era.clear();
      else era.value = '';
      input.value = select.value = '';
      checkbox.checked = false;
    }
    function clearAll() {
      mode = '';
      clearFilters();
      change();
    }
    content.querySelector('.clear-materials').addEventListener('click', clearAll);
    reset.addEventListener('click', () => {clearFilters(); change(); panel.querySelector('summary').focus({preventScroll:true});});
    input.addEventListener('input', change);
    select.addEventListener('change', change);
    checkbox.addEventListener('change', change);
    modeNav.addEventListener('click', e => {
      const button = e.target.closest('[data-value]');
      if (button) {mode = button.dataset.value; change();}
    });
    document.querySelectorAll('[data-choose]').forEach(link => {
      link.addEventListener('click', () => {
        clearFilters();
        mode = link.dataset.choose;
        panel.open = false;
        change();
      });
    });
    pager.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b || b.disabled) return;
      page += Number(b.dataset.step);
      render();
      list.tabIndex = -1;
      list.focus({preventScroll:true});
      list.scrollIntoView({behavior:'instant'});
    });
    list.addEventListener('click', e => {
      if (e.target.closest('button[data-clear]')) clearAll();
    });
    function show(data, type, row) {
      const terms = normalize(input.value.trim()).split(/\s+/).filter(Boolean);
      const rows = data.filter(r => (!mode || type(r) === mode) && Catalog.matchesEra(r,era.value)
        && (!checkbox.checked || r.url) && terms.every(t =>
          normalize([r.era,r.title,r.kind,r.desc,r.provider].join(' ')).includes(t)
        ));
      if (select.value === 'new') rows.sort((a,b) => date(b) - date(a));
      else if (select.value === 'title') rows.sort((a,b) => a.title.localeCompare(b.title,'ja',{numeric:true}));
      else rows.sort((a,b) => Number(!a.url)-Number(!b.url) || (a.order ?? 9999)-(b.order ?? 9999)
        || (video ? 0 : a.title.localeCompare(b.title,'ja',{numeric:true})));
      modeNav.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.value === mode));
      document.querySelectorAll('[data-choose]').forEach(a => {
        if (a.dataset.choose === mode) a.setAttribute('aria-current','true');
        else a.removeAttribute('aria-current');
      });
      reset.hidden = !active();
      const pages = Math.max(1, Math.ceil(rows.length/20));
      page = Math.min(page,pages);
      const start = (page-1)*20;
      const info = document.querySelector('#count');
      info.textContent = (era.value ? era.value+'　' : '') + (rows.length ? rows.length+(video ? '本' : '件') : '');
      pager.hidden = pages <= 1;
      pager.innerHTML = `<button type="button" data-step="-1" ${page===1?'disabled':''}>前へ</button>
        <span>${page} / ${pages}</span><button type="button" data-step="1" ${page===pages?'disabled':''}>次へ</button>`;
      if (rows.length) {
        list.innerHTML = rows.slice(start,start+20).map(r => row(r)).join('');
      } else {
        const text = active() ? 'この条件に合う'+(video?'動画':'教材')+'はありません。'
          : (mode || (video?'動画':'教材'))+'はまだ掲載されていません。';
        list.innerHTML = `<div class="empty"><p>${text}</p>${mode || active() ? '<button type="button" data-clear>すべて表示</button>' : ''}</div>`;
      }
    }
    return {show};
  };
})();
