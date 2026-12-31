# README 再構成の積み残し4件 設計書

- 作成日: 2026-12-13
- ブランチ: `feature/readme-restructure`(`20261213-01` の実装の続き。`develop` へのマージ前に片付ける)
- 関連: `docs/superpowers/specs/20261213-01-readme-restructure-design.md`

## 1. 目的

README 再構成(第1段階)の実装で「今回は直さない」とした4件を、`develop` へマージする前に片付ける。

| # | 積み残し | 種類 |
|---|---|---|
| A | `markdown-pdf.styles` の URL に `@` があるとスタイルが当たらない | 製品コードのバグ |
| B | プレビュー画像の生成結果が、いまの画像(手で切り抜いたもの)と違う | 生成スクリプト |
| C | `sample/` が旧 README から作られたまま | 生成スクリプトと成果物 |
| D | 英語版 `options.md` の `styles` の書き出しが「ローカルパスの一覧」のまま | 文章 |

## 2. ゴール・非ゴール

- ゴール
  - A: `https://cdn.jsdelivr.net/npm/water.css@2/out/dark.css` のような版付きの URL が、書いたとおりの形で出力 HTML の `<link>` に入る。
  - B: `npm run update-readme-previews` を実行するだけで、余白を切り落とした画像が `guide/images/` に出来る(手作業の切り抜きが要らない)。
  - C: `sample/` の中身と、ガイドの「Sample files」の説明が一致する。
  - D: `styles` の説明の1行目から、ローカルパスと URL の両方を書けることが分かる。
- 非ゴール
  - 使い方の画像3つの撮り直し(`20261213-01` の Task 5b。実画面の撮影が必要)。→ 2027-01-01 に対応([20261231-06](20261231-06-context-menu-design.md)): `usage1.gif` と `usage2.gif` は GIF のまま撮り直し、`settings.gif` は文章で足りるので削除した。
  - GitHub Pages(第2段階)。

## 3. 現状の確認結果

### A. `@` のバグ

- `src/extension.ts` の `fixHref()` は、http / https のとき `vscode.Uri.parse(href).toString()` を返す。この `toString()` が `@` を `%40` に書き換える。jsDelivr は `%40` を含む URL に 400 を返すため、スタイルが当たらない(PDF に限らず全形式)。
- その下で呼ぶ `utils.resolveHref()` は、http / https / data を**何も変えずに返す**処理をすでに持っている(単体テストもある)。つまり `fixHref()` の http / https 分岐は重複で、しかも値を壊している。

### B. プレビュー画像

- いまの5枚(`PlantUML.png` 150x169 など)は、コミット `f78f5eb` で「手で切り抜いた」と記録されている。
- 生成スクリプト(`test/sample/update-readme-previews.ts`)は PNG 出力をそのままコピーするので、ページ全体(800x600 など)の画像になる。
- リポジトリに PNG を扱うライブラリは入っていない。

### C. sample

- `test/sample/generate-sample.ts` は `README.md` を4形式に変換して `sample/README.*` に置く。
- 新しい README は概要だけ(237 行、機能の例は無い)なので、変換しても「この拡張で何が出来るか」の見本にならない。機能の例と画像は `guide/en/features.md` に移っている。

## 4. 検討した進め方

### A. `@` のバグ

1. **`fixHref()` の http / https 分岐を消し、`utils.resolveHref()` に任せる(採用)**。重複が無くなり、URL は書いたとおりに使われる。変更は数行。
2. `toString(true)`(符号化を省く指定)に変える。`@` は直るが、VS Code 側の書き換えが残り、ほかの文字で同じことが起きうる。
3. `%40` を `@` に戻す置換を足す。原因を残したままの後付けになる。

`Uri.parse().toString()` を通さなくなることで、これまで副作用として行われていた書き換えも無くなる。Codex(gpt-6.2-sol)のレビュー(2026-12-13)を受けて、差が出る点を次のとおり扱う。

- **`"`、`&`、`<` などを含む URL**: 旧経路では `"` が `%22` になっていたので、`href="..."` が途中で切れなかった。書き換えをやめると生の `"` が属性を閉じてしまう。そこで `<link>` を組み立てる `buildStyleTags()` で、`href` の値を HTML の属性値としてエスケープする(`&` → `&amp;`、`"` → `&quot;`、`'` → `&#39;`、`<` → `&lt;`、`>` → `&gt;`)。URL そのものは変えず、ブラウザが読み戻したときに元の文字列になる。ローカルパスから作った `file://` の値にも同じ処理がかかる(`&` を含むパスが正しく扱われるようになる)。
- **前後の空白**: 旧経路では末尾の空白が `%20` になり、先頭の空白は URI のエラーになっていた。今後はブラウザの解釈どおり、前後の空白は無視される(`"https://example.com/style.css "` は `style.css` を取りに行く)。設定の書き損じを救う方向の変化なので、これを仕様とする(作り手の判断)。
- **途中の空白・非 ASCII 文字**: ブラウザが自分で符号化するので変わらない。
- **旧経路が符号化していたその他の文字**: URL の中の `'` は旧経路で `%27`、`\` は `%5C` になっていた。今後は書いたとおりにブラウザへ渡るので、`'` はそのまま送られ、`\` はブラウザが `/` と解釈する。サーバーによっては別のファイルを指しうる。符号化した形が必要な場合は、設定に `%27` や `%5C` と書けば、そのまま使われる(Codex の2回目のレビューの指摘。まず見かけない URL なので、仕様の変化として記録するにとどめる)。
- **`new URL()` が受け付けない値**(範囲外のポートなど): http / https と判定されず、ローカルパスとして扱われて見つからない。旧経路でも読み込めない値なので、対応しない。

### B. プレビュー画像

1. **生成スクリプトに「余白の切り落とし」を足す(採用)**。背景色(左上の画素)と違う画素の範囲を求め、周囲に 8px の余白を付けて切り出す。PNG の読み書きに `pngjs` を開発用の依存として追加する(配布物には入らない)。
2. いまの画像を正とし、生成スクリプトを「参考」に格下げする。次に機能の例を変えたとき、また手作業になる。
3. 変換時の画面サイズを画像ごとに指定する。例を変えるたびに数値の調整が要る。

切り落とした結果は、手で切り抜いた今の画像と数ピクセル違ってよい。5枚とも作り直してコミットする。

### C. sample

1. **見本の元を `guide/en/features.md` に変える(採用)**。機能の例と描画結果の画像が全部入っているので、旧 README から作っていた見本に一番近い。ファイル名は `sample/features.pdf` / `.html` / `.png` / `.jpeg` に変え、`sample/README.*` は消す。
2. 新しい `README.md` から作り直す(ファイル名はそのまま)。手間は最小だが、見本の中身が概要だけになる。
3. 見本用の Markdown を別に書く。内容を二重に持つことになる。

案1では `sample/README.*` への古いリンク(公開済みの旧 README や過去の issue コメントにあるもの)が切れる。旧 README は次のリリースで新しい README に置き換わるので、影響は過去のコメントに限られると判断した(作り手の判断。名前を残したい場合は、案1のままファイル名だけ `README.*` に戻せる)。

### D. 文章

英語版の1行目を、日本語版(「スタイルシートのパスを指定します」)と同じく、ローカルパスにも URL にも当てはまる書き方に直す。

## 5. 設計

### A

- `src/extension.ts` の `fixHref()` から http / https の分岐(`vscode.Uri.parse` を使う部分)を削除する。
- `fixHref()` の前のコメントを書き換える。いまは「VS Code の `fixHref()` のコピー」とだけ書いてあるが、分岐を消すとコピー元と同じ部分がほぼ残らない。何をする関数か(URL はそのまま、ローカルパスは `utils.resolveHref()` が解決)を先に書き、由来は「もとはこれを元にした」として残す。マルチルートの Wiki へのリンクは外す。関数名は変えない。
- `src/utils.ts` の `buildStyleTags()` で、`<link>` の `href` に入れる値(`markdown.styles` と `markdown-pdf.styles` の両方)を属性値としてエスケープする。エスケープは `utils.ts` 内の小さな関数 `escapeHtmlAttribute(value: string): string` にまとめる。
- テスト
  - 単体: `utils.resolveHref()` が `@` を含む https の URL をそのまま返すこと。
  - 単体: `escapeHtmlAttribute()` と、`buildStyleTags()` が `"` や `&` を含む値をエスケープして `href` に入れること。
  - 結合(`test/integration/`): `markdown-pdf.styles` に、`@`、`?v=1.0`、`#`、`%20`、`+`、利用者が最初から書いた `%40`、`&`、`"` を含む https の URL を設定して HTML に変換し、出力の `<link>` から読み戻した `href` が設定した URL と一致すること。直す前は `@` が `%40`、`=` が `%3D` になって失敗する。`markdown.styles` 側の経路も1件確かめる。
- `CHANGELOG.md` の次の版の欄に `### Fixes` を足し、1行書く。
- あわせて、B・C の実装で古くなった `test/README.md` / `test/README.ja.md` の記述(生成元 `README.md`、生成先 `sample/README.*`、`images/`)を、`guide/en/features.md`、`sample/features.*`、`guide/images/` に直す(Codex の指摘。文章だけ)。

補足(2026-12-13 に確認): `fixHref()` のコピー元である VS Code の Markdown プレビュー(コミット `0c47c04` の `previewContentProvider.ts`)には、この拡張と同じ `Uri.parse(href).toString()` の分岐があった。現在の VS Code(`extensions/markdown-language-features/src/preview/documentRenderer.ts`)は、`http:` / `https:` / `file:` で始まる値をそのまま返し、`<link>` の `href` には `escapeAttribute()`(`&`、`"`、`'` を置き換える)をかけている。今回の修正はこれと同じ形になる。`file:` で始まる値をそのまま返す点は VS Code と違うままだが、今回のバグとは別の話なので触らない。

### B

- `test/sample/trim-png.ts` に `trimPngWhitespace(png: Buffer, margin?: number): Buffer` を作る(既定の余白 8px。全面が背景色なら元のまま返す)。
- `update-readme-previews.ts` は、コピーの代わりにこの関数の結果を `guide/images/` に書く。スイート名とテスト名の「README」を実態(ガイド)に合わせる。
- `pngjs` と `@types/pngjs` を `devDependencies` に追加する。
- 単体テスト: 小さな PNG をテスト内で作り、切り出し後の幅と高さ、余白、全面背景のときに変わらないことを確かめる。
- 5枚を作り直し、目で見て確かめてからコミットする。

### C

- `generate-sample.ts` の元ファイルを `guide/en/features.md` に変え、出力を `sample/features.*` にコピーする(変換で `guide/en/` に出来たファイルは消す)。
- `sample/README.*` を削除し、`sample/features.*` を追加する。
- `guide/en/features.md` と `guide/ja/features.md` の「Sample files」の説明とリンクを直す(「このページを各形式に変換したもの」)。
- `docs/release-process.md` の sample の手順に書いてあるファイル名を確かめ、必要なら直す。

### D

- `guide/en/options.md` の `markdown-pdf.styles` の1行目を直す。日本語版は変更不要。

## 6. 完了の条件

- `npm run test:unit` と `npm run test:integration` が通る。
- `npm run update-readme-previews` と `npm run sample` が無人で通り、出来たファイルがコミットされている。
- ガイドのリンク切れ検査(既存の単体テスト)が通る。
