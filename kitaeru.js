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
  function render() {
    catalog.show(rows,type,Catalog.printRow);
  }
  render();
  Catalog.refresh(data => {rows=Catalog.forPage(data,'鍛える'); render();});
})();
