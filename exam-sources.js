// 公式の公開情報のみ。原本・分析データは格納しない。
const OfficialSources = (() => {
  const exams = [
    {"id":"r268","uni":"立教大学","date":"2026-02-08","label":"一般入試","kind":"問題","url":"https://www.rikkyo.ac.jp/admissions/undergraduate/mknpps000003zs4v-att/mknpps000003zshb.pdf"},
    {"id":"r269","uni":"立教大学","date":"2026-02-09","label":"一般入試","kind":"問題","url":"https://www.rikkyo.ac.jp/admissions/undergraduate/mknpps000003zs4v-att/mknpps000003zshh.pdf"},
    {"id":"r2611","uni":"立教大学","date":"2026-02-11","label":"文学部","kind":"問題","url":"https://www.rikkyo.ac.jp/admissions/undergraduate/mknpps000003zs4v-att/mknpps000003zshn.pdf"},
    {"id":"r2612","uni":"立教大学","date":"2026-02-12","label":"一般入試","kind":"問題","url":"https://www.rikkyo.ac.jp/admissions/undergraduate/mknpps000003zs4v-att/mknpps000003zsht.pdf"},
    {"id":"r2613","uni":"立教大学","date":"2026-02-13","label":"一般入試","kind":"問題","url":"https://www.rikkyo.ac.jp/admissions/undergraduate/mknpps000003zs4v-att/mknpps000003zshz.pdf"},
    {"id":"w2617","uni":"早稲田大学","date":"2026-02-17","label":"文学部","kind":"問題","url":"https://www.waseda.jp/inst/admission/assets/uploads/2026/06/24_2026_ippan_nihonshi.pdf"},
    {"id":"w2619","uni":"早稲田大学","date":"2026-02-19","label":"教育学部","kind":"問題","url":"https://www.waseda.jp/inst/admission/other/2025/12/23/19548/"},
    {"id":"k2615","uni":"慶應義塾大学","date":"2026-02-15","label":"文学部","kind":"解答例・出題意図","url":"https://www.keio.ac.jp/files/8011497fcf02de3bb3847596d5fe734e1c29537c0bf3d639b321d81a14c26eb0"},
    {"id":"k2616","uni":"慶應義塾大学","date":"2026-02-16","label":"法学部","kind":"解答例・出題意図","url":"https://www.keio.ac.jp/files/eddab875eb4b78fdf790974e3a327b7bac156647de760de942fff0eee7debc2e"},
    {"id":"t26","uni":"東京大学","date":"2026-02-26","label":"文科各類","kind":"地理歴史","url":"https://www.u-tokyo.ac.jp/content/400239119.pdf"},
    {"id":"t25","uni":"東京大学","date":"2025-02-26","label":"文科各類","kind":"地理歴史","url":"https://www.u-tokyo.ac.jp/content/400287589.pdf"},
    {"id":"ky26","uni":"京都大学","date":"2026-02-26","label":"前期日程","kind":"問題","url":"https://www.kyoto-u.ac.jp/sites/default/files/inline-files/admissionsundergradpast_eqR08_eqdocumentsR08_2M093-a01a14fb205cfeca002e7998e1728d63.pdf"},
    {"id":"ky25","uni":"京都大学","date":"2025-02-26","label":"前期日程","kind":"問題","url":"https://www.kyoto-u.ac.jp/sites/default/files/inline-files/admissionsundergradpast_eqR07_eqdocumentsR07_2M093-635c3b496f53e1d7202559e929f61a93.pdf"},
    {"id":"h26","uni":"一橋大学","date":"2026-02-26","label":"前期日程","kind":"地理歴史","url":"https://juken.hit-u.ac.jp/admission/info/files/R8_06_chireki_zenki_mondai.pdf"},
    {"id":"c26","uni":"大学入学共通テスト","date":"2026-01-17","label":"本試験","kind":"問題","url":"https://www.dnc.ac.jp/albums/abm.php?d=2144&f=abm00017563.pdf&n=2026_ol_03_rekishisougounihonshitankyuu.pdf"},
    {"id":"c25","uni":"大学入学共通テスト","date":"2025-01-18","label":"本試験","kind":"問題","url":"https://www.dnc.ac.jp/albums/abm.php?d=771&f=abm00017607.pdf&n=2025_op_03_rekisisougounihonshitankyuu.pdf"}
  ];
  const {escape} = Catalog;
  const common = '大学入学共通テスト';
  const params = new URLSearchParams(location.hash.slice(1));
  const focus = exams.find(e => e.id === params.get('focus'));
  const ready = (params.get('exams') || '').split(',');
  const expanded = new Set();
  let reports = '';
  // Only allow the designated analysis origin. Access control lives on that site.
  async function connect() {
    const target = params.get('reports');
    if (!target || !globalThis.crypto?.subtle) return false;
    const hash = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(target));
    if (Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('') !==
        '2704523cf2c5ba9163f314040e7ea586731a1e2578b3b7603c897cf21fc701a3') return false;
    reports = target;
    expanded.add(focus?.uni || exams[0].uni);
    return true;
  }
  const rows = Array.from(new Set(exams.map(e=>e.uni))).map((title,i) => {
    const sources = exams.filter(e=>e.uni===title);
    return {title, sources,kind:'過去問演習',url:sources[0].url,date:sources[0].date,
      desc:'大学入試 日本史 歴史総合 日本史探究 公式 '+sources.map(e=>e.label+' '+e.date).join(' '),
      order:-100+i};
  });
  function remember(list) {
    for (const group of list.querySelectorAll('details[data-school]')) {
      if(group.open) expanded.add(group.dataset.school);
      else expanded.delete(group.dataset.school);
    }
  }
  function entry(row,prev) {
    const ct = row.title===common;
    const heading = ct ? '大学入学共通テスト' : '大学別入試';
    const legend = !prev?.sources || (prev.title===common)!==ct
      ? '<h3 class="official-heading">'+heading+'<small>公式資料'+(reports?'　／　出題傾向は教員限定':'')+'</small></h3>' : '';
    const name=ct?'歴史総合，日本史探究':row.title;
    const years=[...new Set(row.sources.map(s=>s.date.slice(0,4)))].join('・');
    return legend+'<details class="official-school" data-school="'+escape(row.title)+'" '+(expanded.has(row.title)?'open':'')+'>'+
      '<summary><span>'+escape(name)+'</span><small>'+years+'年度</small></summary>'+
      row.sources.map(s=>{
        const [year,month,day]=s.date.split('-').map(Number);
        const label=s.kind==='解答例・出題意図'?'公式の解答例・出題意図':s.id==='w2619'?'公式の過去問一覧':'公式の過去問を見る';
        const report=reports && ready.includes(s.id) ? '<a href="'+escape(reports)+'/#'+(ct?'common':'report')+'/'+s.id+'" target="_blank" rel="noopener noreferrer">出題傾向を見る</a>':'';
        return '<div class="official-date" id="paper-'+s.id+'"><div><time datetime="'+s.date+'">'+year+'年'+month+'月'+day+'日</time>　'+escape(s.label)+
          (s.kind==='地理歴史'?'（地理歴史）':'')+'</div><div><a href="'+escape(s.url)+'" target="_blank" rel="noopener noreferrer">'+label+' ↗</a>'+report+'</div></div>';
      }).join('')+'</details>';
  }
  return {rows,entry,connect,remember,focus};
})();
