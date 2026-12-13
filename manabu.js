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
  function clear() { kind = ''; era.clear(); update(); }
  const panel = Catalog.filterPanel(clear);
  options.add(new Option('全種類', ''));
  types.forEach(type => options.add(new Option(type, type)));
  function typeOf(row) {
    if (row.kind.includes('スライド')) return 'スライド';
    if (/演習|ワークシート/.test(row.kind)) return '演習プリント';
    if (/プリント/.test(row.kind)) return '授業プリント';
    return row.kind || '資料';
  }
  function render() {
    const byEra = era.populate(rows);
    const present = new Set(rows.map(typeOf));
    const commonType = present.size === 1 && !kind ? typeOf(rows[0]) : '';
    document.querySelector('#title').textContent = commonType || '授業の教材';
    for (const option of options.options) {
      option.hidden = Boolean(option.value && option.value !== kind && !present.has(option.value));
    }
    options.parentElement.hidden = present.size < 2 && !kind;
    panel.update(byEra || !options.parentElement.hidden, kind || era.value);
    options.value = kind;
    const selected = ordered(rows.filter(r => matchesEra(r, era.value) && (!kind || typeOf(r) === kind)));
    const groups = new Map();
    for (const row of selected) {
      const id = [row.era,row.title].join('/');
      if (!groups.has(id)) groups.set(id, []);
      groups.get(id).push(row);
    }
    document.querySelector('#count').textContent = groups.size ? groups.size + '件' : '';
    const lessonsByTitle = [...groups.values()];
    // 同じ時代の図版が続くときは、授業番号を行頭にそろえる。
    const compact = new Set(lessonsByTitle.map(([r]) => r.era)).size < groups.size;
    list.innerHTML = lessonsByTitle.map(lessons => {
      const {title,era} = lessons[0];
      const number = title.match(/^([0-9０-９]+)[.．、\s]+(?=.)/);
      const single = commonType && lessons.length === 1;
      const links = lessons.map(r => {
        const label = escape(typeOf(r));
        return r.url ? `<a href="${escape(r.url)}" target="_blank" rel="noopener noreferrer" aria-label="${escape(title)}　${label}">${single ? '' : label}<i class="external" aria-hidden="true"></i></a>`
          : `<span class="pending">${single ? '' : label + '　'}準備中</span>`;
      }).join('');
      const art = compact && !lessons[0].thumb ? '' : periodArt(lessons[0]);
      const indexed = compact && !art && number;
      return `<article class="lesson${single ? ' single' : ''}${indexed ? ' indexed' : ''}">
        ${indexed ? `<span class="num">${escape(number[1])}</span>` : art}
        <div class="entry-text">
          <div class="lesson-info"><span class="num">${number && !indexed ? escape(number[1]) : ''}</span>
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
    list.innerHTML = `<div class="empty"><p>${escape(label)}はまだ掲載されていません。</p>${videoLink}</div>`;
  }
  function update() {
    setParams({kind, era:era.value});
    render();
  }
  options.addEventListener('change', () => { kind = options.value; update(); });
  render();
  Catalog.refresh(data => {
    rows = forPage(data,'学ぶ');
    films = forPage(data,'観る').map(Catalog.movie).filter(Boolean);
    render();
  });
})();
