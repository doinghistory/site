// 公式の公開情報のみ。原本・分析データは格納しない。
const OfficialSources = (() => {
  // 過去問収集台帳の公開リンク（2026-12-14）
  const exams = [
    {"id":"gak2605","uni":"学習院大学","date":"2026-02-05","label":"国際文化交流学部","kind":"問題","url":"https://www.univ.gakushuin.ac.jp/admissions/docs/2026_06C_J.pdf","answer":"https://www.univ.gakushuin.ac.jp/admissions/docs/2026_Point_J.pdf","written":null,"external":false},
    {"id":"m2605","uni":"明治大学","date":"2026-02-05","label":"全学部統一","kind":"問題","url":"https://akahon.net/public/uploads/Document/QuestionAnswer/meiji/meiji_2026_0205_jh_q.pdf","answer":"https://akahon.net/public/uploads/Document/QuestionAnswer/meiji/meiji_2026_0205_jh_a.pdf","written":null,"external":true},
    {"id":"gak2606","uni":"学習院大学","date":"2026-02-06","label":"経済学部、法学部","kind":"問題","url":"https://www.univ.gakushuin.ac.jp/admissions/docs/2026_02C01P_J.pdf","answer":"https://www.univ.gakushuin.ac.jp/admissions/docs/2026_Point_J.pdf","written":null,"external":false},
    {"id":"soph2606","uni":"上智大学","date":"2026-02-06","label":"TEAPスコア利用方式","kind":"問題","url":"https://akahon.net/public/uploads/Document/QuestionAnswer/sophia/sophia_2026_0206_jh_q.pdf","answer":"https://adm.sophia.ac.jp/assets/uploads/sites/2/2026/02/20260206_TEAP_jhistory_mark.pdf","written":"https://adm.sophia.ac.jp/assets/uploads/sites/2/2026/02/20260206_TEAP_jhistory_kijutsu.pdf","external":true},
    {"id":"agu2607","uni":"青山学院大学","date":"2026-02-07","label":"文学部、教育人間科学部、経済学部、法学部、経営学部、国際政治経済学部、総合文化政策学部、社会情報学部、地球社会共生学部、コミュニティ人間科学部","kind":"問題","url":"https://ac.cdn-aoyamagakuin.com/wp-content/uploads/2026/03/ad_mondai_20260207_03_nihonshi_L9uFnbg4.pdf","answer":"https://ac.cdn-aoyamagakuin.com/wp-content/uploads/2026/03/ad_mohan_20260207_03_nihonshi_D3zxRvCn.pdf","written":null,"external":false},
    {"id":"hse2607","uni":"法政大学","date":"2026-02-07","label":"文学部、経営学部、人間環境学部、グローバル教養学部","kind":"問題","url":"https://akahon.net/public/uploads/Document/QuestionAnswer/hosei/hosei_2026_0207_jh_q.pdf","answer":"https://akahon.net/public/uploads/Document/QuestionAnswer/hosei/hosei_2026_0207_jh_a.pdf","written":null,"external":true},
    {"id":"hse2608","uni":"法政大学","date":"2026-02-08","label":"法学部、文学部、経営学部","kind":"問題","url":"https://akahon.net/public/uploads/Document/QuestionAnswer/hosei/hosei_2026_0208_jh_q.pdf","answer":"https://akahon.net/public/uploads/Document/QuestionAnswer/hosei/hosei_2026_0208_jh_a.pdf","written":null,"external":true},
    {"id":"m2608","uni":"明治大学","date":"2026-02-08","label":"情報コミュニケーション学部","kind":"問題","url":"https://akahon.net/public/uploads/Document/QuestionAnswer/meiji/meiji_2026_0208_jh_q.pdf","answer":"https://akahon.net/public/uploads/Document/QuestionAnswer/meiji/meiji_2026_0208_jh_a.pdf","written":null,"external":true},
    {"id":"r268","uni":"立教大学","date":"2026-02-08","label":"文学部、経済学部、社会学部、法学部、観光学部、コミュニティ福祉学部、経営学部、現代心理学部、異文化コミュニケーション学部、スポーツウエルネス学部、環境学部","kind":"問題","url":"https://www.rikkyo.ac.jp/admissions/undergraduate/mknpps000003zs4v-att/mknpps000003zshb.pdf","answer":"https://www.rikkyo.ac.jp/admissions/undergraduate/mknpps000003zs4v-att/mknpps000003zsic.pdf","written":null,"external":false},
    {"id":"gak2609","uni":"学習院大学","date":"2026-02-09","label":"文学部","kind":"問題","url":"https://www.univ.gakushuin.ac.jp/admissions/docs/2026_03C_J.pdf","answer":"https://www.univ.gakushuin.ac.jp/admissions/docs/2026_Point_J.pdf","written":null,"external":false},
    {"id":"ch2609","uni":"中央大学","date":"2026-02-09","label":"法学部、経済学部、商学部、文学部、総合政策学部","kind":"問題","url":"https://www.chuo-u.ac.jp/common_d/connect/admission/exam/answer_example/2026/q/6.pdf","answer":"https://www.chuo-u.ac.jp/common_d/connect/admission/exam/answer_example/2026/a/6.pdf","written":null,"external":false},
    {"id":"hse2609","uni":"法政大学","date":"2026-02-09","label":"経済学部、社会学部、現代福祉学部","kind":"問題","url":"https://akahon.net/public/uploads/Document/QuestionAnswer/hosei/hosei_2026_0209_jh_q.pdf","answer":"https://akahon.net/public/uploads/Document/QuestionAnswer/hosei/hosei_2026_0209_jh_a.pdf","written":null,"external":true},
    {"id":"r269","uni":"立教大学","date":"2026-02-09","label":"文学部、経済学部、社会学部、法学部、観光学部、コミュニティ福祉学部、経営学部、現代心理学部、異文化コミュニケーション学部、スポーツウエルネス学部、環境学部","kind":"問題","url":"https://www.rikkyo.ac.jp/admissions/undergraduate/mknpps000003zs4v-att/mknpps000003zshh.pdf","answer":"https://www.rikkyo.ac.jp/admissions/undergraduate/mknpps000003zs4v-att/mknpps000003zsii.pdf","written":null,"external":false},
    {"id":"gak2610","uni":"学習院大学","date":"2026-02-10","label":"法学部、文学部、国際社会科学部","kind":"問題","url":"https://www.univ.gakushuin.ac.jp/admissions/docs/2026_01C03P05P_J.pdf","answer":"https://www.univ.gakushuin.ac.jp/admissions/docs/2026_Point_J.pdf","written":null,"external":false},
    {"id":"ch2610","uni":"中央大学","date":"2026-02-10","label":"文学部","kind":"問題","url":"https://www.chuo-u.ac.jp/common_d/connect/admission/exam/answer_example/2026/q/12.pdf","answer":"https://www.chuo-u.ac.jp/common_d/connect/admission/exam/answer_example/2026/a/12.pdf","written":null,"external":false},
    {"id":"gak2611","uni":"学習院大学","date":"2026-02-11","label":"国際社会科学部、経済学部","kind":"問題","url":"https://www.univ.gakushuin.ac.jp/admissions/docs/2026_05C02P_J.pdf","answer":"https://www.univ.gakushuin.ac.jp/admissions/docs/2026_Point_J.pdf","written":null,"external":false},
    {"id":"ch2611","uni":"中央大学","date":"2026-02-11","label":"商学部","kind":"問題","url":"https://www.chuo-u.ac.jp/common_d/connect/admission/exam/answer_example/2026/q/19.pdf","answer":"https://www.chuo-u.ac.jp/common_d/connect/admission/exam/answer_example/2026/a/19.pdf","written":null,"external":false},
    {"id":"m2611","uni":"明治大学","date":"2026-02-11","label":"政治経済学部","kind":"問題","url":"https://akahon.net/public/uploads/Document/QuestionAnswer/meiji/meiji_2026_0211_jh_q.pdf","answer":"https://akahon.net/public/uploads/Document/QuestionAnswer/meiji/meiji_2026_0211_jh_a.pdf","written":null,"external":true},
    {"id":"r2611","uni":"立教大学","date":"2026-02-11","label":"文学部","kind":"問題","url":"https://www.rikkyo.ac.jp/admissions/undergraduate/mknpps000003zs4v-att/mknpps000003zshn.pdf","answer":"https://www.rikkyo.ac.jp/admissions/undergraduate/mknpps000003zs4v-att/mknpps000003zsio.pdf","written":null,"external":false},
    {"id":"w2612","uni":"早稲田大学","date":"2026-02-12","label":"文化構想学部","kind":"問題","url":"https://www.waseda.jp/inst/admission/assets/uploads/2026/03/23_2026_ippan_nihonshi.pdf","answer":"https://www.waseda.jp/flas/cms/assets/uploads/2026/02/2026_cms_admission.pdf","written":null,"external":false},
    {"id":"ch2612","uni":"中央大学","date":"2026-02-12","label":"法学部","kind":"問題","url":"https://www.chuo-u.ac.jp/common_d/connect/admission/exam/answer_example/2026/q/27.pdf","answer":"https://www.chuo-u.ac.jp/common_d/connect/admission/exam/answer_example/2026/a/27.pdf","written":null,"external":false},
    {"id":"hse2612","uni":"法政大学","date":"2026-02-12","label":"経済学部、社会学部、スポーツ健康学部","kind":"問題","url":"https://akahon.net/public/uploads/Document/QuestionAnswer/hosei/hosei_2026_0212_jh_q.pdf","answer":"https://akahon.net/public/uploads/Document/QuestionAnswer/hosei/hosei_2026_0212_jh_a.pdf","written":null,"external":true},
    {"id":"r2612","uni":"立教大学","date":"2026-02-12","label":"文学部、経済学部、社会学部、法学部、観光学部、コミュニティ福祉学部、経営学部、現代心理学部、異文化コミュニケーション学部、スポーツウエルネス学部、環境学部","kind":"問題","url":"https://www.rikkyo.ac.jp/admissions/undergraduate/mknpps000003zs4v-att/mknpps000003zsht.pdf","answer":"https://www.rikkyo.ac.jp/admissions/undergraduate/mknpps000003zs4v-att/mknpps000003zsiu.pdf","written":null,"external":false},
    {"id":"ch2613","uni":"中央大学","date":"2026-02-13","label":"商学部","kind":"問題","url":"https://www.chuo-u.ac.jp/common_d/connect/admission/exam/answer_example/2026/q/33.pdf","answer":"https://www.chuo-u.ac.jp/common_d/connect/admission/exam/answer_example/2026/a/33.pdf","written":null,"external":false},
    {"id":"m2613","uni":"明治大学","date":"2026-02-13","label":"文学部","kind":"問題","url":"https://akahon.net/public/uploads/Document/QuestionAnswer/meiji/meiji_2026_0213_jh_q.pdf","answer":"https://akahon.net/public/uploads/Document/QuestionAnswer/meiji/meiji_2026_0213_jh_a.pdf","written":null,"external":true},
    {"id":"r2613","uni":"立教大学","date":"2026-02-13","label":"文学部、経済学部、社会学部、法学部、観光学部、コミュニティ福祉学部、経営学部、現代心理学部、異文化コミュニケーション学部、スポーツウエルネス学部、環境学部","kind":"問題","url":"https://www.rikkyo.ac.jp/admissions/undergraduate/mknpps000003zs4v-att/mknpps000003zshz.pdf","answer":"https://www.rikkyo.ac.jp/admissions/undergraduate/mknpps000003zs4v-att/mknpps000003zsj0.pdf","written":null,"external":false},
    {"id":"k2614","uni":"慶應義塾大学","date":"2026-02-14","label":"商学部","kind":"問題","url":"https://www.keio.ac.jp/files/ed54dba07efcf04a69ace9726ab4271defb9b50044071af565f77c1a008ef09b","answer":"https://www.keio.ac.jp/files/c447965992382934bb906022f77d3b9d167ee245e25cdfd7e6cc6b6fee35342c","written":null,"external":false},
    {"id":"agu2614","uni":"青山学院大学","date":"2026-02-14","label":"文学部","kind":"問題","url":"https://ac.cdn-aoyamagakuin.com/wp-content/uploads/2026/03/ad_mondai_20260214_03_nihonshi_Y2dKVPLp.pdf","answer":"https://ac.cdn-aoyamagakuin.com/wp-content/uploads/2026/03/ad_mohan_20260214_04_nihonshi_Aa8ib5Fp.pdf","written":null,"external":false},
    {"id":"ch2614","uni":"中央大学","date":"2026-02-14","label":"経済学部","kind":"問題","url":"https://www.chuo-u.ac.jp/common_d/connect/admission/exam/answer_example/2026/q/39.pdf","answer":"https://www.chuo-u.ac.jp/common_d/connect/admission/exam/answer_example/2026/a/39.pdf","written":null,"external":false},
    {"id":"m2614","uni":"明治大学","date":"2026-02-14","label":"法学部","kind":"問題","url":"https://akahon.net/public/uploads/Document/QuestionAnswer/meiji/meiji_2026_0214_jh_q.pdf","answer":"https://akahon.net/public/uploads/Document/QuestionAnswer/meiji/meiji_2026_0214_jh_a.pdf","written":null,"external":true},
    {"id":"k2615","uni":"慶應義塾大学","date":"2026-02-15","label":"文学部","kind":"解答例・出題意図","url":"https://www.keio.ac.jp/files/8011497fcf02de3bb3847596d5fe734e1c29537c0bf3d639b321d81a14c26eb0","answer":null,"written":null,"external":false},
    {"id":"w2615","uni":"早稲田大学","date":"2026-02-15","label":"法学部","kind":"問題","url":"https://www.waseda.jp/inst/admission/assets/uploads/2026/04/12_2026_ippan_nihonshi.pdf","answer":"https://www.waseda.jp/folaw/law/news/2026/02/24/21134/","written":null,"external":false},
    {"id":"ch2615","uni":"中央大学","date":"2026-02-15","label":"経済学部","kind":"問題","url":"https://www.chuo-u.ac.jp/common_d/connect/admission/exam/answer_example/2026/q/45.pdf","answer":"https://www.chuo-u.ac.jp/common_d/connect/admission/exam/answer_example/2026/a/45.pdf","written":null,"external":false},
    {"id":"m2615","uni":"明治大学","date":"2026-02-15","label":"農学部","kind":"問題","url":"https://akahon.net/public/uploads/Document/QuestionAnswer/meiji/meiji_2026_0215_jh_q.pdf","answer":"https://akahon.net/public/uploads/Document/QuestionAnswer/meiji/meiji_2026_0215_jh_a.pdf","written":null,"external":true},
    {"id":"k2616","uni":"慶應義塾大学","date":"2026-02-16","label":"法学部","kind":"解答例・出題意図","url":"https://www.keio.ac.jp/files/eddab875eb4b78fdf790974e3a327b7bac156647de760de942fff0eee7debc2e","answer":null,"written":null,"external":false},
    {"id":"hse2616","uni":"法政大学","date":"2026-02-16","label":"法学部、国際文化学部、キャリアデザイン学部","kind":"問題","url":"https://akahon.net/public/uploads/Document/QuestionAnswer/hosei/hosei_2026_0216_jh_q.pdf","answer":"https://akahon.net/public/uploads/Document/QuestionAnswer/hosei/hosei_2026_0216_jh_a.pdf","written":null,"external":true},
    {"id":"m2616","uni":"明治大学","date":"2026-02-16","label":"商学部","kind":"問題","url":"https://akahon.net/public/uploads/Document/QuestionAnswer/meiji/meiji_2026_0216_jh_q.pdf","answer":"https://akahon.net/public/uploads/Document/QuestionAnswer/meiji/meiji_2026_0216_jh_a.pdf","written":null,"external":true},
    {"id":"w2617","uni":"早稲田大学","date":"2026-02-17","label":"文学部","kind":"問題","url":"https://www.waseda.jp/inst/admission/assets/uploads/2026/06/24_2026_ippan_nihonshi.pdf","answer":null,"written":null,"external":false},
    {"id":"agu2619","uni":"青山学院大学","date":"2026-02-19","label":"経済学部","kind":"問題","url":"https://ac.cdn-aoyamagakuin.com/wp-content/uploads/2026/03/ad_mondai_20260219_02_nihonshi_h2HB8Seq.pdf","answer":"https://ac.cdn-aoyamagakuin.com/wp-content/uploads/2026/03/ad_mohan_20260219_02_nihonshi_q6EwP5kU.pdf","written":null,"external":false},
    {"id":"w2619","uni":"早稲田大学","date":"2026-02-19","label":"教育学部","kind":"問題","url":"https://www.waseda.jp/inst/admission/assets/uploads/2026/04/15_2026_ippan_nihonshi.pdf","answer":null,"written":null,"external":false},
    {"id":"w2621","uni":"早稲田大学","date":"2026-02-21","label":"商学部","kind":"問題","url":"https://www.waseda.jp/inst/admission/assets/uploads/2026/06/16_2026_ippan_nihonshi.pdf","answer":"https://www.waseda.jp/fcom/soc/assets/uploads/2026/03/2026_jh.pdf","written":null,"external":false},
    {"id":"h26","uni":"一橋大学","date":"2026-02-26","label":"商学部、経済学部、法学部、社会学部","kind":"地理歴史","url":"https://juken.hit-u.ac.jp/admission/info/files/R8_06_chireki_zenki_mondai.pdf","answer":null,"written":null,"external":false},
    {"id":"ky26","uni":"京都大学","date":"2026-02-26","label":"総合人間学部（文系）、文学部、教育学部（文系）、法学部、経済学部（文系）","kind":"問題","url":"https://www.kyoto-u.ac.jp/sites/default/files/inline-files/admissionsundergradpast_eqR08_eqdocumentsR08_2M093-a01a14fb205cfeca002e7998e1728d63.pdf","answer":null,"written":null,"external":false},
    {"id":"t26","uni":"東京大学","date":"2026-02-26","label":"文科一類、文科二類、文科三類","kind":"地理歴史","url":"https://www.u-tokyo.ac.jp/content/400239119.pdf","answer":null,"written":null,"external":false},
    {"id":"gak2506","uni":"学習院大学","date":"2025-02-06","label":"経済学部、法学部","kind":"問題","url":"https://www.univ.gakushuin.ac.jp/admissions/docs/2025_02C01P_J.pdf","answer":"https://www.univ.gakushuin.ac.jp/admissions/docs/2025_Point_J.pdf","written":null,"external":false},
    {"id":"soph2506","uni":"上智大学","date":"2025-02-06","label":"TEAPスコア利用方式","kind":"問題","url":"https://adm.sophia.ac.jp/assets/uploads/sites/2/2026/03/2_2025_TEAPjhistory.pdf","answer":"https://adm.sophia.ac.jp/assets/uploads/sites/2/2025/02/20250206_TEAP_nihonshi_mark.pdf","written":"https://adm.sophia.ac.jp/assets/uploads/sites/2/2025/02/20250206_TEAP_nihonshi_kijutsu0226.pdf","external":false},
    {"id":"gak2509","uni":"学習院大学","date":"2025-02-09","label":"文学部","kind":"問題","url":"https://www.univ.gakushuin.ac.jp/admissions/docs/2025_03C_J.pdf","answer":"https://www.univ.gakushuin.ac.jp/admissions/docs/2025_Point_J.pdf","written":null,"external":false},
    {"id":"gak2510","uni":"学習院大学","date":"2025-02-10","label":"法学部、国際社会科学部","kind":"問題","url":"https://www.univ.gakushuin.ac.jp/admissions/docs/2025_01C05P_J.pdf","answer":"https://www.univ.gakushuin.ac.jp/admissions/docs/2025_Point_J.pdf","written":null,"external":false},
    {"id":"gak2511","uni":"学習院大学","date":"2025-02-11","label":"国際社会科学部、経済学部","kind":"問題","url":"https://www.univ.gakushuin.ac.jp/admissions/docs/2025_05C02P_J.pdf","answer":"https://www.univ.gakushuin.ac.jp/admissions/docs/2025_Point_J.pdf","written":null,"external":false},
    {"id":"ky25","uni":"京都大学","date":"2025-02-26","label":"総合人間学部（文系）、文学部、教育学部（文系）、法学部、経済学部（文系）","kind":"問題","url":"https://www.kyoto-u.ac.jp/sites/default/files/inline-files/admissionsundergradpast_eqR07_eqdocumentsR07_2M093-635c3b496f53e1d7202559e929f61a93.pdf","answer":null,"written":null,"external":false},
    {"id":"t25","uni":"東京大学","date":"2025-02-26","label":"文科一類、文科二類、文科三類","kind":"地理歴史","url":"https://www.u-tokyo.ac.jp/content/400287589.pdf","answer":null,"written":null,"external":false},
    {"id":"c26","uni":"大学入学共通テスト","date":"2026-01-17","label":"本試験","kind":"問題","url":"https://www.dnc.ac.jp/albums/abm.php?d=2144&f=abm00017563.pdf&n=2026_ol_03_rekishisougounihonshitankyuu.pdf","answer":null,"written":null,"external":false},
    {"id":"c25","uni":"大学入学共通テスト","date":"2025-01-18","label":"本試験","kind":"問題","url":"https://www.dnc.ac.jp/albums/abm.php?d=771&f=abm00017607.pdf&n=2025_op_03_rekisisougounihonshitankyuu.pdf","answer":null,"written":null,"external":false}
  ];
  exams.sort((a,b)=>Number(b.uni==='立教大学')-Number(a.uni==='立教大学'));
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
      desc:'大学入試 日本史 歴史総合 日本史探究 公開資料 '+sources.map(e=>e.label+' '+e.date).join(' '),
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
      ? '<h3 class="official-heading">'+heading+'<small>公開資料'+(reports?'　／　出題傾向は教員限定':'')+'</small></h3>' : '';
    const name=ct?'歴史総合，日本史探究':row.title;
    const years=[...new Set(row.sources.map(s=>s.date.slice(0,4)))].join('・');
    return legend+'<details class="official-school" data-school="'+escape(row.title)+'" '+(expanded.has(row.title)?'open':'')+'>'+
      '<summary><span>'+escape(name)+'</span><small>'+years+'年度</small></summary>'+
      row.sources.map(s=>{
        const [year,month,day]=s.date.split('-').map(Number);
        const link=(url,text)=>'<a href="'+escape(url)+'" target="_blank" rel="noopener noreferrer">'+text+' ↗</a>';
        const label=s.kind==='解答例・出題意図'?'公式の解答例・出題意図':s.external?'問題（赤本オンライン）':'問題（公式）';
        const links=[link(s.url,label)];
        if(s.answer && s.answer!==s.url) links.push(link(s.answer,s.answer.startsWith('https://akahon.net/')?'解答（赤本オンライン）':'解答'));
        if(s.written) links.push(link(s.written,'記述解答'));
        const report=reports && ready.includes(s.id) ? '<a href="'+escape(reports)+'/#'+(ct?'common':'report')+'/'+s.id+'" target="_blank" rel="noopener noreferrer">出題傾向を見る</a>':'';
        return '<div class="official-date" id="paper-'+s.id+'"><div><time datetime="'+s.date+'">'+year+'年'+month+'月'+day+'日</time>　'+escape(s.label)+
          (s.kind==='地理歴史'?'（地理歴史）':'')+'</div><div>'+links.join('')+report+'</div></div>';
      }).join('')+'</details>';
  }
  return {rows,entry,connect,remember,focus};
})();
