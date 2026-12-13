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
  const titles = ['一問一答','時代と流れ'];
  const publishers = ['山川出版社','文英堂'];
  const volumes = [...document.querySelectorAll('.volume')];
  const switches = [...document.querySelectorAll('[data-book]')];
  function selectBook(index) {
    volumes.forEach((book,i) => book.classList.toggle('active', i === index));
    switches.forEach((button,i) => button.setAttribute('aria-pressed',String(i === index)));
    document.querySelector('#apps-title').textContent = titles[index];
    document.querySelector('#book-publisher').textContent = publishers[index];
    document.querySelector('#book-open').href = volumes[index].href;
  }
  switches.forEach((button,index) => button.addEventListener('click', () => selectBook(index)));
  volumes.forEach((book,index) => book.addEventListener('click',event => {
    if (!book.classList.contains('active')) {event.preventDefault();selectBook(index);}
  }));
  document.querySelector('#choices').addEventListener('keydown',event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const index = switches[0].getAttribute('aria-pressed') === 'true' ? 1 : 0;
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
  Catalog.refresh(data => {rows=forPage(data,'解く'); render();});
})();
