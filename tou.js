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
  const series = ['10分間テスト','地図・図解問題','地図・図解問題 入試演習編',
    '地図・図解問題 入試演習編Ⅱ','準拠テスト','読み解く日本史','日本史年表問題','入試論述'];
  const prefixes = [...series].sort((a,b)=>b.length-a.length);
  const titles = ['一問一答','時代と流れ','10分間テスト','図版読解','図版読解 入試演習編',
    '図版読解 入試演習編Ⅱ',...series.slice(4),'その他の演習'];
  const publishers = ['山川出版社','文英堂'];
  const volumes = [...document.querySelectorAll('.volume')];
  const switches = [...document.querySelectorAll('[data-book]')];
  const colors = ['#253d43','#6a433a','#404964','#544262','#375344','#76352e','#36495a','#534731','#363635'];
  for (let i=4; i<titles.length; i++) {
    const book = volumes[2].cloneNode(true);
    book.setAttribute('aria-label',titles[i]+'を開く');
    book.querySelector('b').textContent=titles[i];
    book.querySelector('.volume-front').style.backgroundColor=colors[i-2];
    volumes[2].parentElement.append(book);
    volumes.push(book);
    const tab = document.createElement('button');
    tab.type='button';
    tab.dataset.book=i;
    tab.textContent=titles[i];
    switches[0].parentElement.append(tab);
    switches.push(tab);
  }
  let bookCount = titles.length-1;
  const dialog = document.querySelector('#workbook');
  const periods = dialog.querySelector('select');
  let exercises = window.WORKBOOK_ROWS;
  let current = 0;
  const directory = document.createElement('div');
  directory.id = 'exercises';
  directory.className = 'exercise-directory';
  list.before(directory);
  let activeSeries = '';
  function category(entry) {
    return prefixes.find(name => entry.title.startsWith(name)) || 'その他の演習';
  }
  function showDirectory() {
    const counts = new Map();
    for (const entry of exercises) {
      if (!Catalog.safeUrl(entry.url)) continue;
      const name = category(entry);
      counts.set(name,(counts.get(name) || 0)+1);
    }
    bookCount = counts.has('その他の演習') ? titles.length : titles.length-1;
    switches.at(-1).hidden = bookCount < titles.length;
    selectBook(current % bookCount);
    directory.replaceChildren();
    for (const [name,count] of counts) {
      const button = document.createElement('button');
      button.type = 'button';
      const bookIndex = name==='その他の演習' ? titles.length-1 : series.indexOf(name)+2;
      button.textContent = titles[bookIndex];
      const total = document.createElement('small');
      total.textContent = count+'件　→';
      button.append(total);
      button.onclick = () => {
        selectBook(bookIndex);
        openWorkbook();
      };
      directory.append(button);
    }
  }
  function drawPages() {
    const entries = exercises.filter(entry => Catalog.safeUrl(entry.url) &&
      category(entry) === activeSeries)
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
    document.getElementById('workbook-count').textContent = (periods.value || 'すべての時代')+'　'+shelves.reduce((count,s)=>count+s.querySelectorAll('a').length,0)+'件';
    dialog.querySelector('.pages').replaceChildren(...(shelves.length ? shelves : ['掲載準備中']));
  }
  periods.onchange=drawPages;
  dialog.querySelector('button').onclick=()=>dialog.close();
  function openWorkbook(name = series[current-2] || 'その他の演習') {
    activeSeries = name;
    periods.value=''; drawPages(); dialog.querySelector('h2').textContent=titles[current];
    dialog.showModal(); dialog.scrollTop=0;
  }
  document.querySelector('#book-open').onclick=e=>{if(current>=2){e.preventDefault();openWorkbook();}};
  function selectBook(index) {
    current=index;
    volumes.forEach((book,i) => {
      const position=(i-index+bookCount)%bookCount;
      book.hidden=i>=bookCount || position>3;
      book.classList.toggle('active',i===index);
      book.dataset.position=position;
      book.tabIndex=i===index?0:-1;
      if(i>=2)book.setAttribute('aria-haspopup','dialog');
    });
    switches.forEach((button,i) => {
      button.setAttribute('aria-pressed',String(i === index));
      if (i>=2) button.setAttribute('aria-haspopup','dialog');
    });
    document.querySelector('#apps-title').textContent = titles[index];
    document.querySelector('#book-publisher').textContent = publishers[index] || '日本史演習';
    const action = document.querySelector('#book-open');
    action.href = volumes[index].href || '#workbook';
    action.setAttribute('aria-label',titles[index]+(index>=2?'の目次を開く':'の演習を始める（別のタブ）'));
    if (index>=2) {action.removeAttribute('target');action.setAttribute('aria-haspopup','dialog');}
    else {action.target='_blank';action.removeAttribute('aria-haspopup');}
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
    const index = (current+(event.key==='ArrowRight'?1:-1)+bookCount)%bookCount;
    selectBook(index);switches[index].focus();
  });
  for (const delta of [-1,1]) {
    const arrow=document.createElement('button');
    arrow.type='button';
    arrow.className='turn-book';
    arrow.textContent=delta===1?'→':'←';
    arrow.setAttribute('aria-label',delta===1?'次の本':'前の本');
    arrow.onclick=()=>selectBook((current+delta+bookCount)%bookCount);
    document.querySelector('.book-kicker').append(arrow);
  }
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
