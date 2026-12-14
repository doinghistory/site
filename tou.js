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
  const directory = document.createElement('div');
  directory.id = 'exercises';
  directory.className = 'exercise-directory';
  list.before(directory);
  const series = ['10分間テスト','地図・図解問題 入試演習編Ⅱ','地図・図解問題 入試演習編',
    '地図・図解問題','準拠テスト','読み解く日本史','日本史年表問題','入試論述'];
  let activeSeries = '';
  function category(entry) {
    return series.find(name => entry.title.startsWith(name)) || 'その他の演習';
  }
  function showDirectory() {
    const counts = new Map();
    for (const entry of exercises) {
      if (!Catalog.safeUrl(entry.url)) continue;
      const name = category(entry);
      counts.set(name,(counts.get(name) || 0)+1);
    }
    directory.replaceChildren();
    for (const [name,count] of counts) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = name;
      const total = document.createElement('small');
      total.textContent = count+'件　→';
      button.append(total);
      button.onclick = () => openWorkbook(name);
      directory.append(button);
    }
  }
  function drawPages() {
    const entries = exercises.filter(entry => Catalog.safeUrl(entry.url) &&
      (activeSeries ? category(entry) === activeSeries : entry.title.startsWith('地図・図解問題')))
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
      const prefix = activeSeries || '地図・図解問題';
      const title = entry.title.startsWith(prefix) ? entry.title.slice(prefix.length).trim().replace(/^[-第](?=\d)/,'') || entry.title : entry.title;
      link.setAttribute('aria-label',entry.title);
      const number = title.match(/^\d+/)?.[0] || '';
      const label = document.createElement('span');
      label.textContent = number;
      link.append(label, document.createTextNode(title.slice(number.length).replace(/^回\s*/, '').trim()));
      row.append(link);
    }
    dialog.dataset.series = current;
    dialog.querySelector('.pages').replaceChildren(...(shelves.length ? shelves : ['掲載準備中']));
  }
  periods.onchange=drawPages;
  dialog.querySelector('button').onclick=()=>dialog.close();
  function openWorkbook(name = current === 2 ? '10分間テスト' : '') {
    activeSeries = name;
    periods.value=''; drawPages(); dialog.querySelector('h2').textContent=name || titles[current];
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
  showDirectory();
  Catalog.refresh(data => {
    exercises = data.filter(r => /演習プリント/.test(r.kind) &&
      (!r.section || /鍛える|問う|解く/.test(r.section)));
    showDirectory();
    if (dialog.open) drawPages();
    rows = forPage(data,'解く');
    render();
  });
})();
