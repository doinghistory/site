// 教材台帳の公開CSVを優先し、通信できない場合だけ掲載済みの教材を使う。
window.LEARN_FALLBACK = [
  {
    "title": "29 室町文化",
    "era": "室町",
    "kind": "授業プリント",
    "url": "",
    "desc": "室町文化を史料と問いから考える"
  },
  {
    "title": "57.中央集権化",
    "era": "明治",
    "kind": "授業プリント",
    "url": "https://drive.google.com/file/d/1QOZ7h6C9_8A5z5oYXzWTarkBhyxCdnAN/view?usp=drive_link",
    "desc": "明治政府はどのようにして社会を中央集権化していったのか"
  },
  {
    "title": "16 天皇の絶対化と律令",
    "era": "奈良",
    "kind": "授業プリント",
    "url": "https://drive.google.com/file/d/1062YsZsJ9kBRibZa_6aGHNvWiaBQg7HE/view?usp=drive_link",
    "desc": "どのようにして天皇は神格化していったのか"
  },
  {
    "title": "17 平城京の景観",
    "era": "奈良",
    "kind": "授業プリント",
    "url": "https://drive.google.com/file/d/1L4Z0VhoE85q9EolZ4VIN0zXYf-LRDrpR/view?usp=drive_link",
    "desc": "平城京とはどのような都であったのか"
  },
  {
    "title": "18 奈良朝の政変",
    "era": "奈良",
    "kind": "授業プリント",
    "url": "https://drive.google.com/file/d/1MvkFFHieoEY4bz1ePdE16n6pY6tgpCB5/view?usp=drive_link",
    "desc": "なぜ奈良時代の政治は激動であったのか"
  },
  {
    "title": "19 鎮護国家の時代",
    "era": "奈良",
    "kind": "授業プリント",
    "url": "https://drive.google.com/file/d/1lZZyuQeK_a6wdCQz789J34SYxj2YTwlB/view?usp=drive_link",
    "desc": "聖武天皇はなぜ大仏を造立したのか"
  }
];

// id は固定。図版・テスト番号は各シリーズの番号で、授業プリント番号とは別。
window.LEARN_INDEX = [
  { title: "原始・古代", image: "08", crop: 24, sections: [
    { title: "旧石器・縄文", items: [
      { id: 3, title: "人類の進化と日本列島", figures: [1, 2, 3], tests: [1] },
      { id: 5, title: "縄文の暮らしと信仰", figures: [4, 5] },
    ]},
    { title: "弥生・古墳", items: [
      { id: 7, title: "稲作の始まりと弥生の村", figures: [6, 7], tests: [2] },
      { id: 9, title: "邪馬台国と卑弥呼", figures: [8, 9] },
      { id: 11, title: "古墳の出現とヤマト政権", figures: [10, 11], tests: [3], words: "倭の五王" },
      { id: 13, title: "古墳文化の変化", figures: [12, 13], tests: [4] },
    ]},
    { title: "飛鳥", items: [
      { id: 15, title: "飛鳥の朝廷と大陸文化", figures: [14, 15], tests: [5], words: "推古天皇 聖徳太子 厩戸王 蘇我氏" },
      { id: 16, title: "大化の改新", figures: [16], tests: [6], words: "乙巳の変 中大兄皇子 中臣鎌足" },
      { id: 18, title: "律令国家への道と白鳳文化", figures: [17, 18], tests: [7], words: "白村江 壬申の乱 天武天皇 持統天皇" },
    ]},
    { title: "奈良", items: [
      { id: 19, title: "天皇の絶対化と律令", figures: [19], tests: [8], number: 16, words: "大宝律令 律令制" },
      { id: 20, title: "民衆の負担と税制", figures: [20], words: "租庸調" },
      { id: 21, title: "遣唐使と東アジア", figures: [21] },
      { id: 22, title: "平城京の景観", figures: [22], tests: [9], number: 17, videos: ["a-EqZb_Mpvk", "664bLKc1Rfs"], words: "平城宮 へいじょうきょう" },
      { id: 23, title: "地方の役所と支配", figures: [23] },
      { id: 25, title: "奈良朝の政変", figures: [24, 25], tests: [10], number: 18, videos: ["6Lqn4i7nqD0", "X0NfA7u3iAc", "ByxGAfGBWRA"], words: "長屋王の変 藤原四子 橘諸兄 藤原広嗣の乱" },
      { id: 26, title: "班田収授と土地政策", figures: [26], words: "三世一身法 墾田永年私財法" },
      { id: 27, title: "国史の編纂と万葉集", figures: [27] },
      { id: 29, title: "鎮護国家の時代", figures: [28, 29], tests: [11], number: 19, videos: ["BE6cKD0kOQs"], words: "大仏 東大寺 聖武天皇 天平文化" },
    ]},
    { title: "平安", items: [
      { id: 31, title: "平安遷都と政治改革", figures: [30, 31], tests: [12], words: "桓武天皇 平安京" },
      { id: 34, title: "平安仏教と貴族社会", figures: [32, 33, 34], tests: [13], words: "最澄 空海" },
      { id: 36, title: "摂関政治と藤原氏", figures: [35, 36], tests: [14], words: "藤原道長 藤原頼通" },
      { id: 39, title: "国風文化の広がり", figures: [37, 38, 39], tests: [15], words: "紫式部 源氏物語" },
      { id: 41, title: "地方支配と荘園の発達", figures: [40, 41], tests: [16] },
      { id: 43, title: "武士の成長", figures: [42, 43], tests: [17] },
      { id: 45, title: "院政と荘園公領制", figures: [44, 45], tests: [18], words: "白河上皇" },
      { id: 48, title: "平氏政権と院政期の文化", figures: [46, 47, 48], tests: [19], words: "平清盛" },
    ]},
  ]},
  { title: "中世", image: "09", crop: 47, sections: [
    { title: "鎌倉", items: [
      { id: 50, title: "源平の争乱と鎌倉幕府", figures: [49, 50], tests: [20], words: "源頼朝 源義経 御恩 奉公" },
      { id: 53, title: "朝廷と幕府・承久の乱", figures: [51, 52, 53], words: "北条政子" },
      { id: 56, title: "執権政治と武士の暮らし", figures: [54, 55, 56], tests: [21] },
      { id: 58, title: "蒙古襲来とその影響", figures: [57, 58], tests: [22], words: "元寇 フビライ" },
      { id: 61, title: "社会の変化と幕府の衰退", figures: [59, 60, 61] },
      { id: 63, title: "鎌倉仏教", figures: [62, 63], tests: [23] },
      { id: 65, title: "中世の文学と美術", figures: [64, 65], tests: [24] },
    ]},
    { title: "南北朝", items: [
      { id: 67, title: "建武の新政と南北朝の動乱", figures: [66, 67], tests: [25], words: "後醍醐天皇 足利尊氏" },
      { id: 68, title: "守護大名と国人一揆", figures: [68] },
    ]},
    { title: "室町", items: [
      { id: 70, title: "室町幕府の仕組み", figures: [69, 70], tests: [26] },
      { id: 73, title: "東アジアの交易と琉球", figures: [71, 72, 73], tests: [27], words: "勘合 日明貿易" },
      { id: 76, title: "惣村と応仁の乱", figures: [74, 75, 76], tests: [28] },
      { id: 78, title: "農業と商工業の発達", figures: [77, 78] },
      { id: 81, title: "室町文化", figures: [79, 80, 81], tests: [29,30], number: 29, words: "北山文化 東山文化 金閣 銀閣 足利義満 足利義政" },
      { id: 83, title: "庶民の文化と信仰", figures: [82, 83] },
    ]},
    { title: "戦国", items: [
      { id: 85, title: "戦国大名と分国支配", figures: [84, 85], tests: [31] },
      { id: 86, title: "都市と町衆", figures: [86], tests: [32] },
      { id: 88, title: "南蛮貿易とキリスト教", figures: [87, 88] },
    ]},
  ]},
  { title: "近世", image: "27", crop: 32, sections: [
    { title: "安土桃山", items: [
      { id: 90, title: "信長と秀吉の天下統一", figures: [89, 90], tests: [33], words: "織田信長 豊臣秀吉" },
      { id: 92, title: "検地・刀狩と朝鮮侵略", figures: [91, 92], tests: [34] },
      { id: 94, title: "桃山文化", figures: [93, 94], tests: [35] },
    ]},
    { title: "江戸前期", items: [
      { id: 96, title: "江戸幕府と幕藩体制", figures: [95, 96], tests: [36], words: "徳川家康 関ヶ原" },
      { id: 99, title: "幕府の機構と朝廷・寺社", figures: [97, 98, 99], tests: [37], words: "参勤交代" },
      { id: 102, title: "鎖国と四つの窓口", figures: [100, 101, 102], tests: [38] },
      { id: 103, title: "寛永期の文化", figures: [103] },
      { id: 106, title: "身分と村・町の暮らし", figures: [104, 105, 106], tests: [39] },
      { id: 109, title: "産業と商業の発達", figures: [107, 108, 109] },
      { id: 112, title: "文治政治と正徳の政治", figures: [110, 111, 112], tests: [40] },
    ]},
    { title: "江戸中期", items: [
      { id: 114, title: "農業生産と諸産業", figures: [113, 114], tests: [41] },
      { id: 116, title: "交通網の整備", figures: [115, 116] },
      { id: 118, title: "三都の発展と金融", figures: [117, 118], tests: [42] },
      { id: 119, title: "元禄の文学", figures: [119], tests: [43] },
      { id: 122, title: "儒学と元禄美術", figures: [120, 121, 122], tests: [44] },
      { id: 125, title: "享保の改革と一揆", figures: [123, 124, 125], tests: [45], words: "徳川吉宗" },
      { id: 126, title: "田沼意次の政治", figures: [126] },
      { id: 130, title: "洋学・国学と宝暦天明文化", figures: [127, 128, 129, 130], tests: [46] },
    ]},
    { title: "江戸後期", items: [
      { id: 132, title: "寛政の改革と対外危機", figures: [131, 132], tests: [47], words: "松平定信" },
      { id: 134, title: "大塩の乱と天保の改革", figures: [133, 134], tests: [48], words: "水野忠邦" },
      { id: 136, title: "経済の変化と雄藩の成長", figures: [135, 136] },
      { id: 139, title: "化政文化と教育", figures: [137, 138, 139], tests: [49] },
    ]},
    { title: "幕末", items: [
      { id: 141, title: "開国と開港", figures: [140, 141], tests: [50], words: "ペリー" },
      { id: 143, title: "公武合体と尊王攘夷", figures: [142, 143], tests: [51] },
      { id: 145, title: "倒幕運動と江戸幕府の滅亡", figures: [144, 145], tests: [52], words: "大政奉還" },
      { id: 146, title: "幕末の科学と文化", figures: [146] },
    ]},
  ]},
  { title: "近代", image: "13", crop: 33, sections: [
    { title: "明治前期", items: [
      { id: 147, title: "戊辰戦争と新政府の発足", figures: [147], tests: [53] },
      { id: 149, title: "中央集権化", figures: [148, 149], tests: [54], number: 57, words: "廃藩置県 版籍奉還 明治維新" },
      { id: 151, title: "四民平等と地租改正", figures: [150, 151] },
      { id: 153, title: "殖産興業と貨幣制度", figures: [152, 153], tests: [55] },
      { id: 155, title: "文明開化と教育", figures: [154, 155], tests: [56] },
      { id: 157, title: "明治初期の外交と士族反乱", figures: [156, 157] },
      { id: 159, title: "自由民権運動", figures: [158, 159], tests: [57], words: "板垣退助" },
      { id: 161, title: "松方財政と民権運動の再編", figures: [160, 161] },
      { id: 164, title: "大日本帝国憲法と初期議会", figures: [162, 163, 164], tests: [58], words: "伊藤博文" },
    ]},
    { title: "明治後期", items: [
      { id: 165, title: "条約改正", figures: [165], tests: [59] },
      { id: 168, title: "日清戦争と政党", figures: [166, 167, 168], tests: [60] },
      { id: 170, title: "日英同盟と日露戦争", figures: [169, 170], tests: [61], words: "日英同盟" },
      { id: 172, title: "日露戦争後の政治と外交", figures: [171, 172], tests: [62,63] },
      { id: 175, title: "産業革命と鉄道", figures: [173, 174, 175], tests: [64] },
      { id: 177, title: "農村の変化と社会運動", figures: [176, 177] },
      { id: 180, title: "近代の思想・教育・科学", figures: [178, 179, 180], tests: [65] },
      { id: 182, title: "明治の文学と芸術", figures: [181, 182], tests: [66,67] },
    ]},
    { title: "大正", items: [
      { id: 184, title: "大正政変とその後", figures: [183, 184] },
      { id: 187, title: "第一次世界大戦と大戦景気", figures: [185, 186, 187], tests: [68] },
      { id: 189, title: "米騒動と政党内閣", figures: [188, 189] },
      { id: 191, title: "ワシントン体制", figures: [190, 191], tests: [69] },
      { id: 193, title: "社会運動と護憲三派", figures: [192, 193], words: "大正デモクラシー" },
      { id: 195, title: "大衆文化の誕生", figures: [194, 195], tests: [70] },
    ]},
    { title: "昭和戦前", items: [
      { id: 198, title: "金融恐慌と世界恐慌", figures: [196, 197, 198], tests: [71] },
      { id: 200, title: "満州事変と政党内閣の崩壊", figures: [199, 200] },
      { id: 203, title: "軍部の台頭と二・二六事件", figures: [201, 202, 203], tests: [72], words: "二二六事件 226事件" },
      { id: 205, title: "日中戦争と国際関係", figures: [204, 205] },
      { id: 208, title: "戦時統制と人びとの暮らし", figures: [206, 207, 208] },
      { id: 211, title: "第二次世界大戦と三国同盟", figures: [209, 210, 211], tests: [73] },
      { id: 213, title: "太平洋戦争の展開", figures: [212, 213], tests: [74] },
      { id: 215, title: "国民生活の崩壊と敗戦", figures: [214, 215] },
    ]},
  ]},
  { title: "現代", image: "16", crop: 28, sections: [
    { title: "占領期", items: [
      { id: 218, title: "占領の始まり", figures: [216, 217, 218], tests: [75], words: "GHQ" },
      { id: 220, title: "財閥解体と農地改革", figures: [219, 220], tests: [76] },
      { id: 222, title: "日本国憲法の制定", figures: [221, 222] },
      { id: 223, title: "戦後の暮らしと大衆運動", figures: [223] },
      { id: 226, title: "冷戦と朝鮮戦争", figures: [224, 225, 226] },
      { id: 228, title: "講和条約と日米安保", figures: [227, 228], tests: [77] },
    ]},
    { title: "高度成長期", items: [
      { id: 231, title: "独立回復と55年体制", figures: [229, 230, 231] },
      { id: 233, title: "安保改定と保守政権", figures: [232, 233] },
      { id: 236, title: "経済復興と高度経済成長", figures: [234, 235, 236], tests: [78], words: "高度成長" },
      { id: 239, title: "大衆消費社会と公害", figures: [237, 238, 239] },
      { id: 241, title: "石油危機と高度成長の終焉", figures: [240, 241] },
    ]},
    { title: "昭和末・平成", items: [
      { id: 243, title: "経済大国とバブル経済", figures: [242, 243] },
      { id: 245, title: "冷戦の終結と地域紛争", figures: [244, 245], tests: [79] },
      { id: 246, title: "55年体制の崩壊", figures: [246] },
      { id: 248, title: "平成不況と社会の変化", figures: [247, 248] },
    ]},
  ]},
];
