(() => {
  const {escape, ordered, matchesEra, setParams, forPage, tabs} = Catalog;
  const params = new URLSearchParams(location.search);
  const modes = ['一問一答','一文論述','年代整序'];
  const picker = document.querySelector('#modes');
  const list = document.querySelector('#print-list');
  const era = Catalog.eraFilter(params.get('era'), change);
  let mode = modes.includes(params.get('mode')) ? params.get('mode') : '';
  let rows = window.TOU_SNAPSHOT;
  const apps = window.HISTORY_SITE_CONFIG.APPS;
  for (const [id,url] of [['yamakawa',apps.yamakawa],['jidai',apps.jidaiToNagare]]) {
    if (Catalog.safeUrl(url)) document.getElementById(id).href = url;
  }
  const titles = ['一問一答','時代と流れ','10分間テスト','図版読解'];
  const publishers = ['山川出版社','文英堂','日本史演習','日本史演習'];
  const volumes = [...document.querySelectorAll('.volume')];
  const switches = [...document.querySelectorAll('[data-book]')];
  const dialog = document.querySelector('#workbook');
  const periods = dialog.querySelector('select');
  let exercises = window.WORKBOOK_ROWS;
  let current = 0;
  function drawPages() {
    const prefix = current === 2 ? '10分間テスト' : '地図・図解問題';
    const entries = exercises.filter(r => r.title.startsWith(prefix) && Catalog.safeUrl(r.url))
      .sort((a,b) => a.title.localeCompare(b.title,'ja',{numeric:true}));
    const selected = periods.value;
    periods.replaceChildren(new Option('すべて',''), ...[...new Set(entries.map(r=>r.era))].map(e=>new Option(e,e)));
    periods.value = selected;
    const shelves = [];
    let shelf, row, previousEra;
    for (const entry of entries) {
      if (periods.value && periods.value !== entry.era) continue;
      if (entry.era !== previousEra || !shelf) {
        shelf = document.createElement('section');
        const heading = document.createElement('h3');
        heading.textContent = entry.era || '通史';
        row = document.createElement('div');
        row.className = 'shelf-row';
        shelf.append(heading, row);
        shelves.push(shelf);
        previousEra = entry.era;
      }
      const link = document.createElement('a');
      link.href = entry.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      const title = entry.title.slice(prefix.length).trim();
      const number = title.match(/^\d+/)?.[0] || '';
      const label = document.createElement('span');
      label.textContent = number;
      link.append(label, document.createTextNode(title.slice(number.length).trim()));
      row.append(link);
    }
    dialog.dataset.series = current;
    dialog.querySelector('.pages').replaceChildren(...(shelves.length ? shelves : ['掲載準備中']));
  }
  periods.onchange=drawPages;
  dialog.querySelector('button').onclick=()=>dialog.close();
  function openWorkbook() {
    periods.value=''; drawPages(); dialog.querySelector('h2').textContent=titles[current];
    dialog.showModal(); dialog.scrollTop=0;
  }
  document.querySelector('#book-open').onclick=e=>{if(current>=2){e.preventDefault();openWorkbook();}};
  function selectBook(index) {
    current=index;
    volumes.forEach((book,i) => { book.classList.toggle('active',i===index); book.dataset.position=(i-index+4)%4; });
    switches.forEach((button,i) => button.setAttribute('aria-pressed',String(i === index)));
    document.querySelector('#apps-title').textContent = titles[index];
    document.querySelector('#book-publisher').textContent = publishers[index];
    document.querySelector('#book-open').href = volumes[index].href || '#workbook';
    document.querySelector('#book-open').firstChild.textContent=index>=2?'目次を開く ':'演習を始める ';
  }
  switches.forEach((button,index) => button.addEventListener('click', () => {selectBook(index);if(index>=2)openWorkbook();}));
  volumes.forEach((book,index) => book.addEventListener('click',event => {
    if(index>=2){selectBook(index);openWorkbook();return;}
    if (!book.classList.contains('active')) {event.preventDefault();selectBook(index);}
  }));
  document.querySelector('#choices').addEventListener('keydown',event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const index = (current+(event.key==='ArrowRight'?1:3))%4;
    selectBook(index);switches[index].focus();
  });
  selectBook(0);
  function clear() { mode = ''; era.clear(); change(); }
  const panel = Catalog.filterPanel(clear);
  tabs(picker,modes,mode);
  function render() {
    const byEra = era.populate(rows);
    const formats = modes.filter(m => rows.some(r => r.kind.includes(m)));
    picker.hidden = formats.length < 2 && !mode;
    picker.querySelectorAll('button').forEach(b => {
      b.hidden = Boolean(b.dataset.value && b.dataset.value !== mode && !formats.includes(b.dataset.value));
      b.setAttribute('aria-pressed', b.dataset.value === mode);
    });
    panel.update(byEra || !picker.hidden, mode || era.value);
    const selected = ordered(rows.filter(r => (!mode || r.kind.includes(mode)) && matchesEra(r,era.value)));
    document.querySelector('#count').textContent = selected.length ? selected.length+'件' : '';
    list.innerHTML = selected.map(Catalog.printRow).join('');
    if (!selected.length) {
      list.innerHTML = `<div class="empty"><p>${escape([era.value,mode || 'プリント'].filter(Boolean).join('の'))}はまだ掲載されていません。</p><a href="#apps-title">演習アプリへ</a></div>`;
    }
  }
  function change() {
    setParams({mode,era:era.value});
    render();
  }
  picker.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) {mode=b.dataset.value; change();}
  });
  render();
  Catalog.refresh(data => {exercises=forPage(data,'鍛える'); if(dialog.open)drawPages(); rows=forPage(data,'解く'); render();});
})();
