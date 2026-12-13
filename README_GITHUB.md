# 歴史する｜高校日本史

[公開サイト](https://doinghistory.github.io/site/)は GitHub Pages で配信しています。HTML、CSS、JavaScript を直接編集できます。ビルドは不要です。

## 教材の更新

教材を追加するときは、[教材管理台帳の記入方法](MATERIALS_GUIDE.md)に沿って公開用シートを更新します。トップの時代別索引と「学ぶ」「解く」「鍛える」「観る」は、このシートを読み込みます。シートと演習アプリの接続先は `site-config.js` にあります。

「学ぶ」「解く」は時代と種類から選べます。「鍛える」「観る」はキーワード検索と並べ替えにも対応し、1ページに20件まで表示します。絞り込んだ後のURLをコピーすると、生徒に同じ条件の一覧を渡せます。

| ページ | 教材・読み物へのリンク | 編集箇所 |
| --- | --- | --- |
| トップ | [授業の目次](https://doinghistory.github.io/site/#gates) | `index.html` と `home.js` |
| 学ぶ | [授業の教材](https://doinghistory.github.io/site/learn/#catalog) | `learn/index.html` と `manabu.js` |
| 解く | [演習アプリ](https://doinghistory.github.io/site/tou.html#apps-title)と[プリント教材](https://doinghistory.github.io/site/tou.html#prints) | `tou.html` と `tou.js` |
| 鍛える | [演習の種類](https://doinghistory.github.io/site/kitaeru.html#practice-options) | `kitaeru.html` と `kitaeru.js` |
| 観る | [動画一覧](https://doinghistory.github.io/site/miru.html#materials) | `miru.html` と `miru.js` |
| 調べる | [資料を探す](https://doinghistory.github.io/site/shiraberu.html#content) | `shiraberu-data.js` |
| 巡る | [読み物](https://doinghistory.github.io/site/meguru.html#journal) | `meguru-data.js` |

「巡る」の記事には見出し、写真、撮影者や所蔵者、参考資料のリンクを付けます。記事の `id` はURLの一部になるので、掲載後も同じ値を使ってください。

## 通信が不安定なとき

教材の一覧は、まずサイトに保存した控えを表示し、公開シートを読み込めたら差し替えます。取得に失敗したときは各教材ページの「再読み込み」を使えます。教材の差し替えや取り下げの際は、該当する控えも更新してください。

- 「学ぶ」は `materials-data.js`
- 「解く」は `tou-data.js`
- 「鍛える」は `kitaeru-data.js`
- 「観る」は `miru-data.js`

公開用シートには学籍番号、成績、個人の連絡先などを記入しないでください。教材ファイルの共有範囲は Google Drive などの保存先で管理します。
