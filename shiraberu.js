(() => {
  const terms = new URLSearchParams(location.search);
  const categories = ['', '史料・公文書', '画像・文化財', '文献', '地図', '横断検索', '調べ方'];
  let category = categories.includes(terms.get('category')) ? terms.get('category') : '';
  const query = document.querySelector('#query');
  const reset = document.querySelector('#reset');
  const nav = document.querySelector('#categories');
  const results = document.querySelector('#resource-list');
  const normalize = text => text.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0)-96));
  query.value = terms.get('q') || '';
  nav.innerHTML = categories.map(c => `<button type="button" data-category="${c}">${c || 'すべて'}</button>`).join('');
  function render() {
    nav.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.category === category));
    const words = normalize(query.value.trim()).split(/\s+/).filter(Boolean);
    const matches = RESOURCES.filter(r =>
      (!category || r.category === category) && words.every(w =>
        normalize([r.title,r.category,r.description,r.provider,r.keywords].join(' ')).includes(w)
      )
    );
    if (location.protocol !== 'file:') {
      const u = new URL(location.href);
      for (const [key,value] of Object.entries({category,q:query.value.trim()})) {
        if (value) u.searchParams.set(key,value);
        else u.searchParams.delete(key);
      }
      history.replaceState(null,'',u);
    }
    reset.hidden = !words.length && !category;
    document.querySelector('#result-count').textContent = (category || '資料サイト') + '　' + matches.length + '件';
    results.innerHTML = matches.length ? matches.map(r => `
      <article>
        <a class="resource" href="${r.url}" target="_blank" rel="noopener noreferrer">
          <div><h3>${r.title}</h3><p class="fine">${r.provider}</p></div>
          <p>${r.description}</p>
          <i class="external" aria-hidden="true"></i>
        </a>
      </article>`).join('') : '<p class="no-results">一致する資料サイトがありません。</p>';
  }
  nav.addEventListener('click', event => {
    const b = event.target.closest('button');
    if (b) {category = b.dataset.category; render();}
  });
  document.querySelector('#search-form').addEventListener('submit', e => {
    e.preventDefault(); render();
    document.querySelector('.results-meta').scrollIntoView({block:'nearest'});
  });
  query.addEventListener('input', render);
  reset.addEventListener('click', () => {
    query.value = category = '';
    render();
    query.focus({preventScroll:true});
  });
  render();
})();
