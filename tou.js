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
  tabs(picker,modes,mode);
  function render() {
    picker.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.value === mode));
    const selected = ordered(rows.filter(r => (!mode || r.kind.includes(mode)) && matchesEra(r,era.value)));
    document.querySelector('#count').textContent = selected.length ? selected.length+'件' : '';
    list.innerHTML = selected.map(Catalog.printRow).join('');
    if (!selected.length) {
      list.innerHTML = `<div class="empty"><p>${escape([era.value,mode || 'プリント'].filter(Boolean).join('の'))}はまだ掲載されていません。</p>${mode || era.value ? '<button type="button">プリントをすべて見る</button>' : ''}<a href="#apps-title">演習アプリへ</a></div>`;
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
  list.addEventListener('click', e => {
    if (e.target.closest('button')) {mode=''; era.clear(); change();}
  });
  render();
  Catalog.refresh(data => {rows=forPage(data,'解く'); render();});
})();
