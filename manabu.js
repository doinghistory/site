(() => {
  const {escape, matchesEra, ordered, forPage, setParams, periodArt} = Catalog;
  const query = new URLSearchParams(location.search);
  const types = ['授業プリント','スライド','演習プリント'];
  const options = document.querySelector('#kinds');
  const list = document.querySelector('#list');
  let rows = window.MATERIALS_SNAPSHOT;
  let films = window.MIRU_SNAPSHOT || [];
  let kind = query.get('kind') === 'プリント' ? types[0] : query.get('kind');
  if (!types.includes(kind)) kind = '';
  const era = Catalog.eraFilter(query.get('era'), update);
  options.add(new Option('全種類', ''));
  types.forEach(type => options.add(new Option(type, type)));
  function typeOf(row) {
    if (row.kind.includes('スライド')) return 'スライド';
    if (/演習|ワークシート/.test(row.kind)) return '演習プリント';
    if (/プリント/.test(row.kind)) return '授業プリント';
    return row.kind || '資料';
  }
  function render() {
    options.value = kind;
    const selected = ordered(rows.filter(r => matchesEra(r, era.value) && (!kind || typeOf(r) === kind)));
    const groups = new Map();
    for (const row of selected) {
      const id = [row.era,row.title].join('/');
      if (!groups.has(id)) groups.set(id, []);
      groups.get(id).push(row);
    }
    document.querySelector('#count').textContent = groups.size ? groups.size + '件' : '';
    list.innerHTML = [...groups.values()].map(lessons => {
      const {title,era} = lessons[0];
      const number = title.match(/^([0-9０-９]+)[.．、\s]+(?=.)/);
      const links = lessons.map(r => {
        const label = escape(typeOf(r));
        return r.url ? `<a href="${escape(r.url)}" target="_blank" rel="noopener noreferrer" aria-label="${escape(title)}　${label}">${label}<i class="external" aria-hidden="true"></i></a>`
          : `<span class="pending">${label}　準備中</span>`;
      }).join('');
      return `<article class="lesson">
        ${periodArt(lessons[0])}
        <div class="entry-text">
          <div class="lesson-info"><span class="num">${number ? escape(number[1]) : ''}</span>
            <span class="fine">${escape(era)}</span></div>
          <h3>${escape(number ? title.slice(number[0].length) : title)}</h3>
        </div>
        <div class="lesson-links">${links}</div>
      </article>`;
    }).join('');
    if (groups.size) return;
    const label = [era.value,kind || '教材'].filter(Boolean).join('の');
    const related = era.value && films.filter(f => matchesEra(f, era.value)).length;
    const videoLink = related ? `<a href="../miru.html?era=${encodeURIComponent(era.value)}#materials">${escape(era.value)}の動画を見る（${related}本）</a>` : '';
    list.innerHTML = `<div class="empty"><p>${escape(label)}はまだ掲載されていません。</p>${videoLink}${kind || era.value ? '<button type="button">教材をすべて見る</button>' : ''}</div>`;
  }
  function update() {
    setParams({kind, era:era.value});
    render();
  }
  options.addEventListener('change', () => { kind = options.value; update(); });
  list.addEventListener('click', e => {
    if (e.target.closest('button')) { kind = ''; era.clear(); update(); }
  });
  render();
  Catalog.refresh(data => {
    rows = forPage(data,'学ぶ');
    films = forPage(data,'観る').map(Catalog.movie).filter(Boolean);
    render();
  });
})();
