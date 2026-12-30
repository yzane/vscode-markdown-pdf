# サニタイズの対象を、実際に動く書き方に合わせる 設計

> **公開についての注意:** この文書とテストには、サニタイズをすり抜ける入力の例が含まれる。リポジトリは公開されており、リリース済みの 2.2.0 も同じ動作をする。修正版をリリースする前に origin へプッシュすると、未修正の版の抜け道を公開することになる。

## 対応進捗

> 完了した項目にチェックを入れ、末尾に完了日を追記する。次の対象 = 最初の未チェック項目。

- [x] 原因の特定と試作による確認(2026-12-30)
- [x] spec 単独のレビューと反映(Fable 5.2 / Codex、2026-12-30。Codex は抜け道の探索を除いて実施)
- [x] 実装 plan の作成([20261230-05-sanitize-remaining-html.md](../plans/20261230-05-sanitize-remaining-html.md)、2026-12-30)
- [x] spec と plan のレビューと反映(Fable 5.2 / Codex、2026-12-30)
- [x] ユーザーの承認(2026-12-30)
- [x] 実装・テスト・CHANGELOG・ガイド(英日)(2026-12-30)
- [x] マージ前レビュー(Fable 5.2 / Codex、2026-12-30)
- [x] `develop` へマージ(2026-12-31)

## 背景・目的

既定の `markdown-pdf.sanitize: "gfm"` でも、本文に書いた生 HTML からスクリプトが動く書き方が残っている。[タグの区切り方の修正](20261230-01-html-tag-scan-design.md)で「別に扱う課題」とした、除去の対象と値の解釈に関わるものである。GFM の一覧は github.com での表示を前提にしており、GitHub は別の仕組みでも除去しているため、一覧だけでは足りない。

目的は、`gfm` と `gfm-allow-style` で、本文の生 HTML からスクリプトが動く書き方と、別のページに置き換わる書き方をなくすこと。`none` は変えない。

## 原因の確認(`develop` `61a03ea`)

変換処理をそのまま動かし、出力した HTML を Chrome 159 と Firefox 162 で開いた。PDF は Chrome で書き出した。

| 書き方 | 結果(`gfm`、`gfm-allow-style` とも) |
| --- | --- |
| `<object data="…">`、`<embed src="…">`(data URL、隣の HTML や SVG、外部のページ) | 開いただけで、埋め込んだ文書のスクリプトが動く(両ブラウザと PDF)。PDF には、指定したローカルファイルの中身も載る |
| `<meta http-equiv="refresh" content="0;url=…">` | 開いただけで別のページに移動する(両ブラウザと PDF)。PDF の中身も移動先に置き換わる |
| `href="java&#10;script:…"`、`&#106;avascript:`、`javascript&colon;`、先頭の制御文字 | クリックで動く(両ブラウザ)。PDF にも `javascript:` のリンクが残る |
| `xlink:href`、`action`、`formaction` の `javascript:` | クリックで動く(両ブラウザ)。`xlink:href` は PDF にも残る |
| SVG の `<set attributeName="href" to="javascript:…">`、`<animate attributeName="href" values="#a;javascript:…">` など、アニメーションで後から付けるリンク | クリックで動く(両ブラウザ)。PDF にも残る |
| SVG の `<use href="icons.svg#a">`(`xlink:href` も同じ。アニメーションで付ける場合も同じ) | Firefox で開いただけで、`icons.svg` の中のイベント属性が動く。Chrome と PDF では動かない |
| `<link rel="stylesheet" href="https://…">` | 外部の CSS が読み込まれる。`gfm` は `<style>` を禁止しているのに、同じことができる |

「動く」ことを確認できなかった書き方は、「対象にしないもの」に挙げる。

## 検討した案

### 要素(`object`、`embed`、`link`)

1. **タグだけを取り除き、間の内容は残す(採用)**: `<object>` の中には、表示できないときの代わりの内容を書く決まりがある。タグを取り除けば、ブラウザが `object` に対応していないときと同じ表示になる。
2. **GFM の禁止タグと同じく `<` をエスケープする**: タグの文字が本文に現れる。`embed` と `link` は中身のない要素なので、見せても意味がない。
3. **`data` や `src` の属性だけを取り除く**: `<param>` など別の指定方法が残り、ブラウザごとの扱いに左右される。

### `meta`

1. **`http-equiv` 属性を取り除く(採用)**: `<meta charset>` や `<meta name="viewport">`、microdata の `<meta itemprop>` は無害なので残る。HTML から変換した文書の先頭にはこれらがよくあり、書き出しのたびに通知を出さずに済む。
2. **要素ごと取り除く**: 単純だが、無害な `meta` でも通知が出る。

### 許可したものだけを残す方式(DOMPurify など)への置き換え

最も堅牢だが、依存が増え、正しい HTML の出力まで変わる。[前の設計](20261230-01-html-tag-scan-design.md)で見送った理由は今も同じで、今回も採らない。

## 設計

### 判断 1: `object`、`embed`、`link` のタグを取り除く

- 開始タグ、閉じタグ、自己閉じのタグを取り除き、間の内容は、これまでどおりサニタイズして残す。ブロックでもインラインでも同じ。
- `gfm-allow-style` では `link` を残す。`link` ではスクリプトは動かず、外部の CSS を読み込むことは、このモードが許している `<style>` の `@import` でもできるため。`object` と `embed` は取り除く。
- 開始タグを取り除いたら、`removedElements` に名前を1件加える。通知とログの形式は変えない(`removed <object>`)。
- GFM の一覧を返す `getDisallowedTags()` は変えず、別の一覧にする。
- 取り除くタグの属性は見ないため、`strippedAttributes` には数えない。閉じタグは何も記録しない。
- 残す要素のうち、文字として読む要素(`noscript` と、`gfm-allow-style` の `style`)の中でも同じように取り除く。前の設計の判断 5 のとおり、中身が HTML として読まれる場合があるため。
- `gfm-allow-style` で残す `link` は、`rel` の種類を問わない。
- 取り除いた前後の文字がつながって新しいタグにならないように、既存の `dropped` の仕組み([前の設計](20261230-01-html-tag-scan-design.md)の判断 4)を使う。

### 判断 2: `meta` の `http-equiv` を取り除く

値が `content-type`、`content-language`、`x-ua-compatible` のとき(大文字小文字は区別しない)だけ残し、ほかはすべて取り除く。文字参照は解釈せず、書かれた文字のまま比べる。`refresh` をどう書き換えても、一覧に一致しないため取り除かれる。値がないときや空のときも取り除く。`strippedAttributes` には `http-equiv` と記録する。

### 判断 3: `javascript:` の判定を、ブラウザの読み方に合わせる

値を次の順に処理し、`javascript:` で始まれば属性を取り除く。大文字小文字は区別しない。

1. 文字参照を文字に戻す。`embed-images.ts` で使っている `entities` の `decodeHTMLAttribute()` を使う。
2. タブ、LF、CR を取り除く([URL の標準](https://url.spec.whatwg.org/#concept-basic-url-parser)の規則)。
3. 先頭の空白と制御文字(U+0000〜U+0020)を取り除く。今の判定が読み飛ばしている、ほかの空白文字(ノーブレークスペースなど)も、引き続き読み飛ばす。

対象の属性は、要素の種類に関係なく `href`、`src`(今と同じ)と、`xlink:href`、`action`、`formaction` とする。

`strippedAttributes` の名前は、今と同じ `属性名(javascript:)` の形にする。

### 判断 4: SVG の `<use>` は、同じ文書の中だけを参照させる

`use` の `href` と `xlink:href` は、文字参照を戻した値の最初の文字が `#` のときだけ残す。ほかは、値がないときも含めて取り除き、`属性名(external)` と記録する。判断 3 の `javascript:` にも当てはまるときは、`属性名(javascript:)` と記録する。

先頭の空白は読み飛ばさない。空白を含む値は、ブラウザが別のファイルへの参照として解決することがあり、Firefox で実際に動いたため。文書の中で定義した図形の参照(`<use href="#icon">`)は変わらない。

### 判断 5: SVG のアニメーションで、リンク先を変えさせない

要素の種類に関係なく、`attributeName` の値(文字参照を戻し、前後の空白を除いたもの)が `href` か、`:href` で終わるときは、`attributeName` を取り除き、`attributeName(href)` と記録する。対象の属性がなくなり、アニメーションは働かない。大文字小文字は区別しない。

変更後の値(`to`、`from`、`by`、`values`)を1つずつ調べる方法もあるが、`javascript:` と `<use>` の外部参照の両方を判定することになり、書き方も多い。リンク先や画像を動かすアニメーションは文書ではまず使わないため、まとめて止める。

### 判断 6: 判定を新しいファイルに置く

判断 2〜5 の判定は、新しいファイル `src/dangerous-attributes.ts` に移す。`html-sanitizer.ts` は 372 行あり、走査と判定を分けるほうが読みやすいため。

### 変えないこと

- `none` では何もサニタイズしない。
- GFM の禁止タグの扱い、`on*` 属性の除去の条件、通知とログの形式。
- 上に挙げた書き方を含まない文書の出力。
- 画像のパスの変換。`<object>` の中から残した `<img>` も、本文に直接書いた `<img>` と同じ扱いになる。

### 対象にしないもの

両ブラウザで動かなかったもの:

- `href`、`target="_blank"` のリンク、フォームの送信先に書いた `data:text/html` の URL
- `vbscript:`、`view-source:`、`xml:base`、`<base href="javascript:…">`
- `attributeName="onclick"` の `<set>`、`additive="sum"` での値の連結
- `<img>` や SVG の `<image>` で読み込む SVG の中のスクリプト、`data:` の URL や別のサイトを参照する `<use>`
- `<use>` 以外の SVG の外部参照(`feImage`、`mpath`、`textPath`、グラデーション、`fill`、`clip-path` など)
- `frameset`(テンプレートに `<body>` があるため無視される)、`portal`、`fencedframe`、`applet`、`isindex`
- MathML のリンク、`background` 属性や `style` 属性に書いた `javascript:`

ほかの理由で対象にしないもの:

- `<base href="…">`: 後ろの相対 URL の基準が変わる。スクリプトは動かず、テンプレートの Mermaid と CSS は `base` より前に読み込まれる。文書の作者は絶対 URL も書けるので、できることは増えない。
- 外部の画像、`style` 属性の `url()`、フォーム: 本文から外部のリソースを読み込めること自体は、GFM と同じく禁止しない。

## 出力が変わる場合

| 書いたもの | 現在 | 変更後(`gfm`) |
| --- | --- | --- |
| `<object data="a.svg" type="image/svg+xml"></object>` | SVG が表示される | 何も表示されず、通知が出る。`<img src="a.svg">` なら表示される |
| `<object data="a.svg"><img src="a.png"></object>` | `a.svg` が表示される | `a.png` が表示される |
| `<object data="a.pdf">PDF を表示できません。</object>` | PDF が表示される | 「PDF を表示できません。」が表示される |
| `<embed src="a.svg">` | SVG が表示される | 何も表示されず、通知が出る |
| `<link rel="stylesheet" href="my.css">` | CSS が効く | 効かず、通知が出る。`markdown-pdf.styles` で指定するか、`gfm-allow-style` にする |
| `<meta http-equiv="refresh" …>` | 別のページに移動する | 移動せず、通知が出る |
| `<meta charset="utf-8">` | 残る | 残る(変更なし) |
| `<meta http-equiv="Cache-Control" …>` など、許可しない `http-equiv` | 残る(効果はない) | `http-equiv` がなくなり、通知が出る |
| `<use href="icons.svg#a">` | Firefox では表示される。Chrome と PDF では、もともと表示されない | 表示されず、通知が出る |
| `<use href="#a">` | 表示される | 表示される(変更なし) |
| `<use href=" #a">`(`#` の前に空白がある) | 表示される | 表示されず、通知が出る |
| `<image>` や `<use>` の中の `<animate attributeName="href" …>` | 画像や図形が切り替わる | 切り替わらず、通知が出る |
| `<a href="javascript&colon;…">` | リンクが動く | リンクでない文字になり、通知が出る |

通知が出るのは、手動で書き出したときである。自動変換では、今と同じく出力チャネルに記録するだけにする。`gfm-allow-style` の `<style>` の中に `content: "<object>"` のように書いた文字も取り除かれる。

公開リポジトリの issue とコメント 1,616 件を調べたところ、本文での `object` と `embed` の使用例はなかった。`link` は、拡張が出力した HTML やテンプレートへの追記の例だけだった。

`<embed>` などのタグ名を、バッククォートで囲まずに文章に書いた場合、表示は今と同じく消えたままで、新しく通知が出る。

## 試作による確認(2026-12-30)

使い捨ての試作(リポジトリには入れない)で確かめた。

- **個別の書き方**: 97 種類を HTML にして、Chrome 159 と Firefox 162 で開き、クリックもした。`develop` では Chrome で 28 種類、Firefox で 37 種類のスクリプトが動き、試作では `gfm` と `gfm-allow-style` のどちらでも 0 だった。別に 36 種類を Chrome で HTML と PDF に書き出し、試作ではスクリプトの実行、ページの移動、PDF に残る `javascript:` のリンクがどれも 0 だった。
- **ランダムな文書**: 壊れやすい断片をつないだ Markdown を変換し、Chrome の DOM に、禁止した要素と属性が残るかを、スクリプトが有効な解析と無効な解析の両方で調べた。URL の判定にはブラウザの `URL` を使った。`develop` では 1,000 件中 274 件、試作では `gfm` と `gfm-allow-style` のそれぞれ 30,000 件で 0 件。
- **`javascript:` の判定**: ランダムな値をブラウザごとに 40,000 件作り、ブラウザ自身の解釈と比べた(レビューで実施)。見逃しは 0 件だった。
- **普通の文書への影響**: 作業フォルダの Markdown 516 ファイル(依存パッケージの文書を含む)の変換結果と除去の記録は、3つのモードすべてで `develop` と一致した。

## 実装したコードでの確認(2026-12-30)

- **個別の書き方**: 97 種類は、`gfm` と `gfm-allow-style` のどちらでも、Chrome 159 と Firefox 162 でスクリプトが動かなかった。36 種類の HTML と PDF への書き出しでも、スクリプトの実行、ページの移動、PDF に残る `javascript:` のリンクは 0 だった。
- **ランダムな文書**: 2つのモードで 15,000 件ずつ、シードを変えて2回(計 60,000 件)で 0 件。同じ確認で、`develop` は 1,000 件中 274 件。
- **普通の文書への影響**: Markdown 516 ファイルの変換結果と除去の記録は、3つのモードすべてで `develop` と一致した。
- **外部の CSS**: HTML でも PDF でも、`gfm` では読み込まれず、`gfm-allow-style` では読み込まれた。
- **マージ前のレビュー**: Fable 5.2 が、別に作ったランダムな文書 20,000 件と、個別の書き方 36 種類(両ブラウザ)、PDF 13 種類を確かめ、どれも 0 件だった。

## テスト

- **単体(`test/unit/dangerous-attributes.test.ts`、新規)**: 判断 2〜5 の各規則を、入力と期待値の表で固定する。取り除かないもの(`https:`、`title="javascript: …"`、`attributeName="x"`、`<use href="#a">`、`java script:`、`%6Aavascript:` など)も含める。
- **単体(`test/unit/sanitize-removed-tags.test.ts`、新規)**: 判断 1。モードごとの違い、中身が残ること、中身もサニタイズされること、前後がつながらないこと、`noscript` と `style` の中、記録。
- **単体(`test/unit/markdown-it-sanitize.test.ts` に追加)**: markdown-it を通した、ブロックとインライン、空行で分かれた `object`。
- **結合**: `object` などを含む文書を HTML に書き出し、取り除かれることと、代わりの内容の画像が残ることを確認する。
- **既存のテストは変更せずに通ること。**
- **手動**: 実装したコードで、上の確認を PDF も含めてもう一度行う。ブラウザが必要なため、自動テストには入れない。

## 文書の更新

- `CHANGELOG.md` の未リリースの節: `### Breaking Changes` に、`object`、`embed`、`link` の除去と代わりの書き方を書く。`### Fixes` に、属性の判定と `http-equiv` を書く。すり抜ける入力の具体例は書かない。
- `guide/en/troubleshooting.md`・`guide/ja/troubleshooting.md` の「`"gfm"` で除去される対象」: 取り除くタグと属性、代わりの書き方(`<img>`、`markdown-pdf.styles`)。モードの表の `gfm-allow-style` に `link` を加える。
- `guide/en/options.md`・`guide/ja/options.md` と `package.json` の `markdown-pdf.sanitize` の説明: `gfm-allow-style` が残すものに `<link>` を加える。
- [前の設計書](20261230-01-html-tag-scan-design.md)の「別に扱う課題」の該当する2項目に、本設計へのリンクを付ける。
- README の「Breaking Changes」への転記は、リリースの準備で行う。
- 該当する open の issue はないため、返信案は作らない。

## 別に扱う課題(今回は直さない)

- include と通知の問題は、`bugfix/include-file-access` で扱う。
- Chrome の `--no-sandbox`、共有フォルダ形式の画像、Mermaid の読み込み方は、次のリリースの後に扱う。

本拡張のサニタイズは緩和策であり、信頼できない文書を安全に扱うことは保証しない。この位置づけは変えない。

## 受け入れ条件

- 「原因の確認」の各書き方で、Chrome と Firefox でスクリプトが動かず、別のページに移動しない。PDF に `javascript:` のリンクが残らない。
- 本文の `<link>` で指定した外部の CSS が、HTML でも PDF でも、`gfm` では読み込まれず、`gfm-allow-style` では読み込まれる。
- `<object>` の代わりの内容が表示される。
- 実装したコードでのランダムな文書の確認が 0 件で、Markdown 516 ファイルの変換結果が `develop` と一致する。
- `npm run test:unit`、`npm run check`、`npm run build`、`npm run test:integration` が成功し、`src/dangerous-attributes.ts` の行・分岐カバレッジが 80% 以上。
