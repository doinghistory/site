(() => {
  const list = document.querySelector('#print-list');
  let rows = window.KITAERU_SNAPSHOT;
  const modes = [...document.querySelectorAll('[data-choose]')].map(a => a.dataset.choose);
  const catalog = MaterialsUI({list, modes, render});
  function type(r) {
    if (/模試|模擬/.test(r.kind)) return '模試過去問';
    if (/過去問|入試/.test(r.kind)) return '過去問演習';
    return '演習プリント';
  }
  const series = /^(10分間テスト|地図・図解問題)([0-9０-９]+)\s+(.+)$/;
  function item(r, index, previous) {
    if (r.sources) return OfficialSources.entry(r,previous);
    const match = r.title.match(series);
    if (!match || !r.url) return Catalog.printRow(r);
    const [,name,number,title] = match;
    const heading = previous?.title.match(series)?.[1] === name ? '' : `<h3 class="series-title">${name}</h3>`;
    const {escape} = Catalog;
    return `${heading}<article class="print-item exercise">
      <span class="num">${escape(number)}</span>
      <h4><a href="${escape(r.url)}" target="_blank" rel="noopener noreferrer"
        aria-label="${escape(r.title)}　${escape(r.era)}">${escape(title)}</a></h4>
      <span class="fine">${escape(r.era)}</span><i class="external" aria-hidden="true"></i>
    </article>`;
  }
  function render() {
    if(typeof OfficialSources==='undefined') return catalog.show(rows,type,item);
    OfficialSources.remember(list);
    catalog.show([...rows,...OfficialSources.rows],type,item);
  }
  render();
  if (typeof OfficialSources!=='undefined') OfficialSources.connect().then(active=>{
    if(!active) return;
    const id = OfficialSources.focus?.id || OfficialSources.rows[0].sources[0].id;
    const paper = document.getElementById('paper-'+id);
    if(!paper) return;
    paper.closest('details').open=true;
    render();
    requestAnimationFrame(()=>document.getElementById('paper-'+id)?.scrollIntoView({block:'start'}));
  });
  Catalog.refresh(data => {rows=Catalog.forPage(data,'鍛える'); render();});
})();

