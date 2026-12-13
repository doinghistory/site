(() => {
  'use strict';
  const groups = {
    '原始・古代': ['旧石器', '縄文', '弥生', '古墳', '飛鳥', '奈良', '平安'],
    '中世': ['鎌倉', '南北朝', '室町', '戦国'],
    '近世': ['安土桃山', '江戸', '幕末'],
    '近代': ['明治', '大正', '昭和戦前'],
    '現代': ['戦後', '平成', '令和']
  };
  const escape = s => String(s ?? '').replace(/[&<>"']/g, ch => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  })[ch]);
  function safeUrl(value) {
    try {
      const url = new URL(value);
      return /^https?:$/.test(url.protocol) ? url.href : '';
    } catch { return ''; }
  }
  function normalizeEra(value) {
    return (value || '').replace(/時代|\s/g, '').replace(/安土・桃山/g, '安土桃山')
      .replace(/昭和前期|昭和・戦前|戦前昭和/g, '昭和戦前')
      .replace(/昭和後期|昭和・?戦後/g, '戦後').replace(/^古代$/, '原始・古代');
  }
  function groupOf(era) {
    const value = normalizeEra(era);
    return Object.keys(groups).find(key => key === value || groups[key].includes(value)) || '';
  }
  function matchesEra(row, era) {
    if (!era) return true;
    const value = normalizeEra(row.era);
    return value.includes(era) || (groups[era] || []).some(v => value.includes(v));
  }
  function setParams(params) {
    if (location.protocol === 'file:') return;
    const u = new URL(location.href);
    for (const [key,value] of Object.entries(params)) {
      if (value) u.searchParams.set(key, value);
      else u.searchParams.delete(key);
    }
    history.replaceState(null, '', u);
  }
  function parse(text) {
    const rows = [];
    let row = [], value = '', quoted = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (ch === '"') {
        if (quoted && text[i+1] === '"') { value += '"'; i++; }
        else quoted = !quoted;
      } else if (!quoted && (ch === ',' || ch === '\n')) {
        row.push(value.trim());
        value = '';
        if (ch === '\n') { rows.push(row); row = []; }
      } else if (ch !== '\r') value += ch;
    }
    if (row.length || value) rows.push([...row, value.trim()]);
    const first = rows.findIndex(columns => columns.includes('タイトル') || columns.includes('教材名'));
    if (first === -1 || quoted) throw new Error('教材台帳を読み取れません');
    const headings = rows[first];
    const today = new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Tokyo'}).format(new Date());
    return rows.slice(first+1).map(cells =>
      Object.fromEntries(headings.map((h,i) => [h, cells[i] || '']))
    ).filter(r => {
      if (/^(false|no|off|0|下書き|非公開)$/i.test(r.公開)) return false;
      const date = /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})/.exec(r.公開日);
      return !date || [date[1],date[2].padStart(2,'0'),date[3].padStart(2,'0')].join('-') <= today;
    }).map(r => ({
      section: r.掲載先 || '', title:r.タイトル || r.教材名, kind:r.種別 || r.種類 || '',
      era:r.時代 || '', desc:r.ひとこと説明 || r.説明 || '', date:r.公開日 || '',
      url:safeUrl(r.URL || r.リンク || r['リンク(URL)']), format:r.形式 || '',
      order: r.表示順 && Number.isFinite(Number(r.表示順)) ? Number(r.表示順) : 9999,
      thumb:safeUrl(r.サムネイルURL), provider:r.提供 || r.チャンネル || r.出典 || '',
      duration:r.時間 || r.長さ || ''
    })).filter(r => r.title);
  }
  function forPage(rows, page) {
    const kinds = {
      学ぶ: /授業プリント|スライド|資料|ワークシート|配布プリント/,
      解く: /一問一答|一文論述|年代整序/,
      鍛える: /演習|正誤|組合せ|空欄|過去問|模試|模擬試験|入試/,
      観る: /動画/
    };
    return rows.filter(r => {
      if (r.section && !r.section.replace(/問う/g, '解く').includes(page)) return false;
      if (r.section && (page === '学ぶ' || page === '観る')) return true;
      return kinds[page].test(r.kind);
    });
  }
  function movie(record) {
    const url = safeUrl(record.url);
    if (!url) return null;
    const u = new URL(url);
    let id = '';
    if (/(^|\.)(youtube\.com|youtube-nocookie\.com|youtu\.be)$/.test(u.hostname)) {
      id = u.searchParams.get('v') || u.pathname.split('/').filter(Boolean).at(-1) || '';
      if (!/^[\w-]{11}$/.test(id)) return null;
    }
    const verified = window.MIRU_VERIFIED?.[id];
    return {...record, url, id, era:record.era || verified?.era || '',
      provider:record.provider || verified?.provider || ''};
  }
  function ordered(rows) {
    return rows.slice().sort((a,b) => Number(!a.url) - Number(!b.url) ||
      (a.order ?? 9999) - (b.order ?? 9999) || a.title.localeCompare(b.title, 'ja', {numeric:true}));
  }
  // Paint the local list first. Only a well-formed public sheet may replace it.
  async function refresh(apply) {
    const status = document.querySelector('#data-status');
    if (location.protocol === 'file:') return;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    try {
      const response = await fetch(window.HISTORY_SITE_CONFIG.SHEET_CSV_URL, {signal:controller.signal,cache:'no-store'});
      if (!response.ok) throw new Error();
      const rows = parse(await response.text());
      apply(rows);
      status?.replaceChildren();
    } catch {
      if (!status) return;
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.textContent = '再読み込み';
      retry.addEventListener('click', () => {
        status.textContent = '読み込み中…';
        refresh(apply);
      }, {once:true});
      status.replaceChildren('更新できなかったため、保存済みの一覧を表示しています。 ', retry);
    } finally { clearTimeout(timer); }
  }
  function tabs(container, values, selected, all = 'すべて') {
    container.innerHTML = ['', ...values].map(v =>
      `<button type="button" data-value="${escape(v)}" aria-pressed="${v === selected}">${escape(v || all)}</button>`
    ).join('');
  }
  // 絞り込みを使わなくても、最初から全件を読める。
  function filterPanel(clear) {
    const toggle = document.querySelector('.filter-toggle');
    const panel = document.querySelector('#catalogue-filter');
    const reset = document.createElement('button');
    reset.type = 'button';
    reset.className = 'clear-active';
    reset.textContent = 'すべて表示';
    reset.hidden = true;
    toggle.before(reset);
    function open(show) {
      panel.hidden = !show;
      toggle.setAttribute('aria-expanded', String(show));
      toggle.textContent = show ? '閉じる' : '絞り込み';
    }
    toggle.addEventListener('click', () => open(panel.hidden));
    panel.addEventListener('keydown', event => {
      if (event.key === 'Escape') { open(false); toggle.focus(); }
    });
    reset.addEventListener('click', () => {
      clear();
      open(false);
      if (!toggle.hidden) toggle.focus({preventScroll:true});
    });
    return {
      close: () => open(false),
      update(available, active) {
        reset.hidden = !active;
        toggle.hidden = !available;
        if (toggle.hidden) open(false);
      }
    };
  }
  function eraFilter(initial, change) {
    let era = groupOf(initial) ? normalizeEra(initial) : '';
    const main = document.querySelector('#eras'), sub = document.querySelector('#era-detail');
    let periods = [];
    let lastRows;
    function update(value) {
      const group = groupOf(value);
      if (periods.length && periods.length <= 6) {
        const choices = value && !periods.includes(value) ? [value, ...periods] : periods;
        tabs(main, choices, value, '全時代');
        sub.hidden = true;
        era = value;
        return;
      }
      if (!main.children.length) tabs(main, Object.keys(groups), group, '全時代');
      main.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.value === group));
      if (sub.dataset.group !== group) {
        sub.dataset.group = group;
        sub.hidden = !group;
        tabs(sub, groups[group] || [], group === value ? '' : value, '全期間');
      }
      sub.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.value === (group === value ? '' : value)));
      era = value;
    }
    update(era);
    for (const box of [main,sub]) {
      box.addEventListener('click', event => {
        const b = event.target.closest('button');
        if (!b) return;
        update(b.dataset.value || (box === sub ? groupOf(era) : ''));
        if (!b.isConnected) main.querySelector('[aria-pressed=true]').focus({preventScroll:true});
        change(era);
      });
    }
    function populate(rows) {
      if (rows === lastRows) {
        main.parentElement.hidden = periods.length < 2 && !era;
        return !main.parentElement.hidden;
      }
      lastRows = rows;
      const present = new Set(rows.map(r => normalizeEra(r.era)).filter(groupOf));
      periods = Object.entries(groups).flatMap(([name,items]) => [name, ...items]).filter(item => present.has(item));
      main.replaceChildren();
      delete sub.dataset.group;
      update(era);
      main.parentElement.hidden = periods.length < 2 && !era;
      return !main.parentElement.hidden;
    }
    return {get value(){return era;}, clear(){update('');}, populate};
  }
  // 授業ごとのサムネイルがない場合は、時代を示す図版を使う。
  const illustrations = new Map(Object.entries({
    縄文:'04', 古墳:'05', 飛鳥:'06', 奈良:'07', 平安:'08', 鎌倉:'09', 室町:'10',
    安土桃山:'11', 江戸:'12', 明治:'13', 大正:'14', 戦後:'15', 平成:'16'
  }));
  function periodArt(row) {
    const id = illustrations.get(normalizeEra(row.era));
    const src = safeUrl(row.thumb) || (id && `${document.body.dataset.root}assets/top-inline-${id}.jpg`);
    return src ? `<img class="period-art" loading="lazy" src="${escape(src)}" alt="">` : '';
  }
  document.addEventListener('error', event => {
    if (event.target.matches?.('.period-art')) event.target.remove();
  }, true);
  function printRow(r) {
    const title = escape(r.title);
    const link = safeUrl(r.url);
    const meta = [r.era,r.kind,r.format].filter(Boolean).map(escape).join('　');
    return `<article class="print-item">
      ${periodArt(r)}
      <div class="entry-text">
        <div class="fine">${meta}</div>
        <h3>${link ? `<a href="${escape(link)}" target="_blank" rel="noopener noreferrer">${title}</a>` : title}</h3>
        ${link && r.desc ? `<p>${escape(r.desc)}</p>` : ''}
      </div>
      <div class="print-side">${link
        ? `<time>${escape(r.date)}</time><i class="external" aria-hidden="true"></i>`
        : '<span class="pending">準備中</span>'}</div>
    </article>`;
  }
  window.Catalog = {periodArt, printRow, escape, safeUrl, normalizeEra, groups, matchesEra, forPage, movie, ordered, setParams, refresh, filterPanel, eraFilter, tabs};
})();
