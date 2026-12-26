# 「歴史する」のデザイン仕様

高校生が自習中に、スマホや学校の端末で単元を探し、資料を開き、同じ場所に戻れることを最優先する。GitHub Pages で配信する HTML・CSS・JavaScript で実装する。教材管理台帳と既存の教材 URL を保つ。

判断の主軸は **Apple Human Interface Guidelines**。操作のしやすさ、読みやすさ、選択状態の分かりやすさ、画面・文字サイズへの適応を優先する。Web 用の具体的な数値はこのプロジェクトで定める。実装の共通定義は [design-tokens.css](design-tokens.css) に置き、全ページの最初のローカル CSS として読み込む。

## 1　六つの公式資料から採用した原則

| 公式資料 | 間隔と整列 | グリッドと画面幅への適応 | 文字と階層 | このサイトでの判断 |
|---|---|---|---|---|
| Apple HIG [レイアウト](https://developer.apple.com/design/human-interface-guidelines/layout)・[文字](https://developer.apple.com/design/human-interface-guidelines/typography)・[アクセシビリティ](https://developer.apple.com/design/human-interface-guidelines/accessibility)・[色](https://developer.apple.com/design/human-interface-guidelines/color) | 近さで関係を示し、基準線をそろえる | 利用できる領域や文字サイズが変わっても読む順序と操作を保つ | 役割に応じた文字、拡大、十分な明暗差 | 全ページの判断基準。表示が窮屈なら情報を縦に並べる |
| Google Material 3 [レイアウト](https://developer.android.com/develop/ui/compose/layouts/adaptive/canonical-layouts)・[幅区分](https://developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes)・[文字](https://developer.android.com/develop/ui/compose/designsystems/material3) | 一覧と詳細をまとまりごとに分ける | ウィンドウの幅に応じてペイン数を変え、選択中の項目を保つ | 見出し、本文、ラベルなど役割を区別 | 「学ぶ」の単元選択と教材を広い画面では並列、狭い画面では縦に配置。Google の Material 3 実装ガイドを参照 |
| Microsoft Fluent 2 [配置](https://fluent2.microsoft.design/layout)・[文字](https://fluent2.microsoft.design/typography) | 4px 基準の共通尺度 | 列・列間・外余白を分け、幅ごとに調整 | 文字の大きさと行送りに段階を設ける | 本サイトの間隔は 4px 単位に一本化。本文と見出しの行送りを定義 |
| IBM Carbon [間隔](https://carbondesignsystem.com/building-blocks/foundations/spacing/overview/)・[2x Grid](https://carbondesignsystem.com/elements/2x-grid/overview/)・[文字](https://carbondesignsystem.com/elements/typography/overview/) | 2・4・8px を含む段階と用途別トークン | グリッドに沿ってグループを整列 | 作業向けと表現向けの文字の役割を分離 | トークンの役割分けを採用。教材一覧と作品の題字を別扱いにする |
| Atlassian [間隔](https://atlassian.design/foundations/spacing/)・[グリッド](https://atlassian.design/foundations/grid/)・[文字](https://atlassian.design/foundations/typography/) | 8px 基準で要素間の関係を表す | 12列を基に余白と列間を管理 | 見出しと本文の意味を役割で定める | 関連する項目の距離をそろえる。別の間隔表は追加しない |
| Ant Design [配置](https://ant.design/docs/spec/layout/)・[文字](https://ant.design/docs/spec/font/) | 共通の整列軸を設ける | 24列で細かい分割が可能 | サイズと行送りを対で決める | 一覧の番号・題名・操作列を整列。教材閲覧には最大12列で足りるため24列は使わない |

**判断が競合した場合**は、読めることと操作できること、教材への到達、サイト内の一貫性、演出の順で優先する。上表の他社の数値は比較用。実装には以下の一つの仕様を使う。

## 2　間隔とグリッド

間隔は **4 CSS px 刻みの単一スケール**。許可する `--space-N` は 0・4・8・12・16・20・24・28・32・36・40・44・48・52・56・64・72・80・96・112・128。端数の余白、別スケール、ページごとの再定義を禁止する。

- 4〜8 はアイコンと文字など直結するもの。12 は同じ行の要素（`--space-inline`）、16 は同じまとまりの上下（`--space-stack`）。
- 一覧の行内余白は `--row-pad`、パネルの内側は `--panel-pad`。内容のグループを分けるときは 24〜48、大きな節の区切りは `--space-section`。項目が多くても間隔を個別に縮めない。
- 見出し、一覧の先頭、検索欄は共通コンテナの左端でそろえる。番号列と右側の操作列は、題名が折り返しても位置を保つ。コンテナは `--page`、最大幅 1200px、読み物の本文は最大 760px。左右中央に配置する。

| 利用できる幅（CSS px） | 列数 | 列間 | 左右の最小余白 | 節間 | 学ぶ／調べる／巡る |
|---|---:|---:|---:|---:|---|
| 359 以下 | 4 | 16 | 16 | 40 | 縦積み |
| 360〜767 | 4 | 16 | 20 | 40 | 縦積み |
| 768〜1023 | 8 | 24 | 32 | 64 | 4+4 ／ 2+6 ／ 4+4 |
| 1024 以上 | 12 | 32 | 40 | 80 | 6+6 ／ 3+9 ／ 7+5 |

列数はグリッドの分割単位。スマホの一覧は全列を使って1件ずつ表示する。端末名に依存させない。既存の補助境界 399・639・959/960px は小さな操作部やヘッダー、画面高 510・540・680・735・800px は短い画面と作品の構図の調整用。新しい境界は実際の表示の破綻を確認したうえで、共通定義と検査を同時に更新する。

## 3　文字、状態、操作

| 役割 | 既定の定義 | 運用 |
|---|---|---|
| 本文・補足 | `--type-body` 16、`--type-caption` 14 | 本文行高は 1.75。重要な操作や注記を小さくしすぎない |
| 教材名・見出し | `--type-item` 18/20、`--type-heading` 24/28/32 | 見出し行高は 1.5。番号、教材名、補足を同じ強さで並べない |
| 書体・色 | `--serif`・`--sans`、`--paper`・`--ink`・`--sub`・`--brass`・`--dark-*` | 作品と日本語見出しの明朝を維持。操作や補足は読み取りやすさを優先 |
| 操作領域 | `--control-height` 44、`--control-height-large` 48、`--icon-size` 24 | 主要操作は縦横とも 44 CSS px 以上を目標とする。これは Web 用に選んだ基準。アイコンの実寸と指で押せる範囲を分ける |
| 角丸 | `--radius-none`、`--radius-small`、`--radius-medium`、`--radius-round`、`--radius-pill` | 原則は角形。2px・4px は細部、円・カプセルは既存用途に限る |

- 文字は rem で指定する。16px 基準で `--type-N` は 12・14・16・18・20・24・28・32・36・40・48・56・64・72。ブラウザの文字設定やズームを制限しない。実測した 1rem が 20 CSS px 以上なら `data-large-type` を付け、折り返しや縦積みを優先する。通常でも長い単元名は重なりを避ける。
- 明暗差は通常の文字で 4.5:1、大きな文字と操作に必要な輪郭は 3:1 以上を目標とする。選択は線・太さ・位置と適切な ARIA 属性でも伝える。フォーカスは明暗に合わせて `--focus` または `--focus-dark` を使い、強制カラーでも確認する。
- 遷移はリンク、状態変更はボタン。ラベルと見出しで目的を明示する。キーボードの順序を読む順序に合わせ、ダイアログを閉じたら開いた操作へ戻す。動きを減らす設定では、動きに頼らず同じ教材と状態に到達できること。
- 寸法・間隔・角丸・文字サイズは CSS、HTML、JS に個別の固定値を追加しない。必要な役割はこの仕様とトークン、検査を一緒に更新する。旧来の `--size-*` と `--type-fluid-*` は既存の作品や造形を維持するための定義。新しい要素の余白には転用しない。
- 画像上の題字の座標、筆文字、書影内の版面、3D の遠近や回転、画面の安全領域、罫線・影・フォーカス線は造形や表示領域の指定。UI の余白スケールと分けて管理する。小さく見える奥の本と同じ選択肢を、文字のボタンからも操作可能にする。

## 4　適用範囲と画面ごとの確認点

共通ヘッダーは「歴史する」を左、ナビとメニューを右に保つ。本文へのスキップ、メニュー、作品の拡大、ページ末尾の導線を確認する。共通ナビから利用する本番7ページと、そのページが参照するコンポーネントを対象とする。過去の試作と互換リダイレクトは検査の除外リストで管理し、再び公開導線に加える際に移行する。

| 画面 | 確認する内容 |
|---|---|
| [トップ](index.html) | 作品の構図と筆文字を保つ。拡大時はリード文を横書きにして全文に到達できるようにする |
| [学ぶ](learn/index.html) | 黒地、時代、単元、教材の順。ホイール、矢印、キー、検索のいずれでも探せること。長い題名や拡大時の重なりを防ぐ |
| [解く](tou.html) | 白い本棚、表紙、選択ボタン、目次で表示名を一致させる。台帳の分類名は内部で対応付ける |
| [鍛える](kitaeru.html) | 教材種別から過去問へ進み、大学・年度と資料の対応が読み取れること |
| [観る](miru.html) | 一覧と絞り込みの開閉、検索欄、選択状態、動画名と画像を確認する |
| [調べる](shiraberu.html) | 検索欄、資料名、説明を読み順に置く。小さな画面でも伊能図へ進めること |
| [巡る](meguru.html) | 記事一覧、写真、本文の順序を保ち、記事から一覧に戻ったときに元のリンクを見つけられること |

## 5　毎回のビジュアルチェック

1. 編集前に本ファイル・共通トークン・対象 HTML/CSS/JS・データの経路を読み、現在の画面を表示する。新規ページは検査の PAGES に追加する。
2. 下記の検査を実行する。初回は `python -m pip install playwright` と `python -m playwright install chromium` で準備する。
3. 320×670、360×720、390×844、768×1024、1024×768、1366×900、844×390 で通常文字とルート文字サイズ 200% を確認する。標準の検査は動きを減らす設定。通常アニメーションも別途確認する。
4. 出力された PNG を開く。ロゴとナビの位置、見出しと項目の左端、行間とまとまり、選択状態、背景との明暗差、拡大時の折り返し、横スクロール、固定要素による隠れを確認する。長い題名、タッチとキーボード、開閉後のフォーカスも見る。
5. 違反や不整合は修正して再撮影する。検査結果と目視の両方を確認してから完了とし、対象、未確認の環境、オンラインとオフラインの違いを報告する。

```sh
python scripts/check-design.py
python scripts/visual-check.py --offline --output visual-check/standard
python scripts/visual-check.py --offline --large-text --output visual-check/large-type
python scripts/visual-check.py --offline --motion --quick --output visual-check/motion
```

公開台帳の保存データで再現する場合は `--offline --csv <公開CSVのパス>` を指定する。実際のオンライン同期は `--offline` と `--csv` を外して別途確認する。GitHub Actions は静的検査と通常文字・拡大文字のブラウザ検査を実行する。スクリーンショットと判定結果は `rendered-screens` に7日間保存する。自動検査だけでは、実機の読み上げの自然さや美的な判断は確定できない。
