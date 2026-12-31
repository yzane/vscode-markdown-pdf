# フロントマターで文書ごとに設定する 設計

> **公開についての注意:** この文書とテストは、リリース済みの 2.2.0 にも残っている問題(20261230-04〜06)を前提にしている。修正版をリリースする前に origin へプッシュしない。

- ブランチ: `feature/front-matter-settings`(worktree: `.worktrees/feature-front-matter-settings/`)
- 起点: `develop` `c469f21`

## 対応進捗

> 完了した項目にチェックを入れ、末尾に完了日を追記する。次の対象 = 最初の未チェック項目。

- [x] 調査と確認(2026-12-31。Chrome 159 でのヘッダーの動作、include したファイルのフロントマターの出方)
- [x] spec 単独のレビューと反映(Fable 5.2 / Codex、2026-12-31)
- [x] 実装 plan の作成([20261231-02-front-matter-settings.md](../plans/20261231-02-front-matter-settings.md)、2026-12-31)
- [x] spec と plan のレビューと反映(Fable 5.2 / Codex、2026-12-31)
- [x] ユーザーの承認(2026-12-31。include したファイルのフロントマターを表示する設定は付けない)
- [x] 実装・テスト・CHANGELOG・ガイド(英日)(2026-12-31)
- [x] マージ前レビューと [#376](https://github.com/yzane/vscode-markdown-pdf/pull/376) の返信案(2026-12-31。Fable 5.2 / Codex、修正後の Codex の再レビュー1回)
- [x] `develop` へマージ(2026-12-31)

## 背景・目的

用紙の向き、余白、ヘッダーなどを文書ごとに変えたいという要望が、[#82](https://github.com/yzane/vscode-markdown-pdf/issues/82)、[#147](https://github.com/yzane/vscode-markdown-pdf/issues/147)、[#173](https://github.com/yzane/vscode-markdown-pdf/issues/173)、PR [#376](https://github.com/yzane/vscode-markdown-pdf/pull/376) で続いている。今、フロントマターで変えられるのは `breaks`、`emoji`、`plantumlOpenMarker`、`plantumlCloseMarker`、`math.enabled`、`math.katex.macros` の6つだけである。

2026-12-30 のユーザーの決定: セキュリティなどの理由で向かないものを除き、すべての設定をまとめて対応する。PR #376 の内容(ヘッダーとフッター)もここに含める。

### 目標

- 文書の先頭に書いた設定が、その文書の書き出しにだけ効く。
- 人からもらった文書を書き出しても、フロントマターのせいで、できることが増えない。基準は「`sanitize: gfm` の本文に書けることと、PDF の見た目を変えることまで」とする。
- 書き間違えた設定が黙って無視されず、どのキーがなぜ使われなかったか分かる。
- 今使える6つのキーは、書き方も動作も変えない。

### 対象外

- フロントマターの値をヘッダーなどに差し込むこと([#367](https://github.com/yzane/vscode-markdown-pdf/issues/367))。`title` や `version` などの値は `markdown-pdf:` の外に書くものなので、この設計とは重ならない。読み込んだフロントマター全体を後の処理に渡せる形にしておく。
- TOML のフロントマター(#147)。文書のタイトル([#209](https://github.com/yzane/vscode-markdown-pdf/issues/209)、[#382](https://github.com/yzane/vscode-markdown-pdf/issues/382))。
- 新しい設定項目の追加。

## 設計

### 判断 1: キーは `markdown-pdf:` の下にまとめて書く

```yaml
---
title: 月次報告
markdown-pdf:
  format: A5
  orientation: landscape
  margin:
    top: 2cm
  headerTemplate: ""
---
```

名前は、設定名から `markdown-pdf.` を除いたもの。`.` を含む名前は入れ子で書く。設定名の一覧からそのまま写せるよう、`margin.top: 2cm` と1行で書いてもよい。

検討した案:

| 案 | 良い点 | 欠点 |
| --- | --- | --- |
| A. `format: A5` のように直接書く | 短い。#82、#147、PR #376 の例はこの形。今の6つのキーと同じ | ほかのツールのキーと重なる。[Quarto](https://quarto.org/docs/reference/formats/html.html) の `format: html`、[Zenn](https://zenn.dev/zenn/articles/zenn-cli-guide) の `emoji: 🐱` と `type: tech` など。書き間違いなのか別のツール用なのかを区別できず、警告を出せない |
| **B. `markdown-pdf:` の下に書く(採用)** | 重ならない。中にあるものはすべてこの拡張への指定なので、間違いを知らせられる。今後設定が増えても、既存の文書の意味が変わらない | 1行と字下げが増える。今の6つのキーと書き方が2通りになる |
| C. 重ならない名前だけ直接書けるようにする | #376 の例がそのまま動く | どちらに書くかをキーごとに覚える必要がある |

- 今の6つのキーは、これまでどおり直接書いても働く。型が違うときも、これまでどおり黙って無視する(Zenn の `emoji: 🐱` で毎回警告が出ないように)。
- 同じ6つを `markdown-pdf:` の下に書いてもよい。両方にあるときは `markdown-pdf:` の下を使う。
- `margin.top` を1行の形と入れ子の両方で書いたときは、後に書いたほうを使う。
- `markdown-pdf: A5` や `margin: 2cm` のように、入れ子にするところに値を書いたものは、間違いとして扱う(判断 5)。
- `markdown-pdf.format: A5` のように、設定名をそのまま直接書いたものは働かない。間違いやすいので、判断 5 の形で「`markdown-pdf:` の下に書く」と知らせる。

### 判断 2: どの設定に対応するか

全 46 個を、文書から変えられると何が起きるかで分ける。

**対応する(30 個)**

| 設定 | 備考 |
| --- | --- |
| `format`、`orientation`、`width`、`height`、`margin.top`、`margin.bottom`、`margin.left`、`margin.right`、`scale`、`pageRanges`、`printBackground` | 用紙と余白。PDF の見た目だけが変わる |
| `displayHeaderFooter`、`headerTemplate`、`footerTemplate` | HTML を書けるため、判断 3 の処理をする |
| `quality`、`clip.x`、`clip.y`、`clip.width`、`clip.height`、`omitBackground` | 画像の見た目だけが変わる |
| `includeDefaultStyles`、`highlight`、`highlightStyle`、`stylesInline` | `highlightStyle` は、同梱している CSS の名前だけを受け付ける(後述)。`stylesInline` で埋め込まれるのは、利用者が自分で設定した CSS だけである |
| `breaks`、`emoji`、`plantumlOpenMarker`、`plantumlCloseMarker`、`math.enabled`、`math.katex.macros` | 対応済み。PlantUML の記号は、今と同じく書き出した文書の中だけで使い、include したファイルには使わない(後述) |

**条件つきで対応する(4 個)**

| 設定 | 条件 | 理由 |
| --- | --- | --- |
| `styles`、`stylesRelativePathFile` | VS Code の設定で `sanitize` が `gfm-allow-style` か `none` のとき | 既定の `gfm` は、本文の `<style>` と `<link>` を取り除いている。フロントマターから CSS を読み込めると、その抜け道になる。CSS は外部に通信でき、include した文字の一部を調べることもできる(20261230-04 の判断 7)。`gfm-allow-style` なら、同じことを本文に書けるので、できることは増えない。`stylesRelativePathFile` は、利用者が設定した `css/my.css` を、文書の隣にある別のファイルに差し替えられるため、同じ扱いにする |
| `markdown-it-include.enable`、`embedImages` | `false`(無効にする)だけ。`true` は、設定で有効にしていても間違いとして扱う | 有効にすると、文書がファイルの読み込みや画像の埋め込みを自分に許可できる。利用者が切っているものを文書が入れられないようにする |

**対応しない(12 個)**

| 設定 | 理由 |
| --- | --- |
| `executablePath` | 文書が、任意のプログラムを起動できてしまう |
| `mermaidServer` | 指定した URL のスクリプトがそのまま動く |
| `sanitize` | 文書が、自分に対する保護を切れてしまう |
| `markdown-it-include.additionalFolders` | 文書が、読める範囲を自分で広げられてしまう。ユーザー設定でしか使えないようにしている(20261230-04 の判断 2) |
| `plantumlServer` | include したファイルの図も、指定したサーバーに送られる。20261230-04 は「送り先は文書からは変えられない」ことを前提にしている |
| `outputDirectory`、`outputDirectoryRelativePathFile` | 意図しない場所にファイルやフォルダが作られ、同じ名前のファイルが上書きされる |
| `type` | 「PDF だけ」と設定している人の `index.md` が、隣にある手書きの `index.html` を上書きできてしまう。どの形式を作るかは、文書ではなく操作する人が決めるものとする |
| `convertOnSave`、`convertOnSaveExclude` | VS Code の起動時に1度だけ読む設定と、ほかのファイルを名前で除外する設定。文書から有効にすると、保存しただけで書き出しが始まる |
| `chromium.autoDownload` | 利用者の PC と通信の方針であり、文書の性質ではない |
| `StatusbarMessageTimeout` | VS Code の画面の設定であり、文書に関係しない |

`package.json` にない `markdown-pdf.debug` は、知らないキーとして扱う。

**個別の規則**

- `highlightStyle`: 今は設定の値をそのままファイルのパスにつなぐため、`../../…` と書けば同梱の CSS 以外のファイルも読める。フロントマターでは、`package.json` の選択肢にある名前と完全に一致するものだけを受け付ける。ファイルの有無で調べると、Windows では `base16/../github.css` のような書き方も通ってしまうため。名前を変えた古いスタイル(`github-gist.css` など)は受け付けない。`""` は既定の配色に戻す。
- `styles`: 文字列の配列。`https://` か `http://` の URL と、`.css` で終わるパスだけを受け付ける。`stylesInline` と組み合わせて、CSS ではないファイルの中身を出力に埋め込めないようにするため。`\\host\share` や `//host/share` で始まるパスも受け付けない。`stylesInline` では拡張が自分で開くため、HTML の書き出しだけで相手のサーバーに接続してしまう。パスの基準は、設定に書いたときと同じ(`stylesRelativePathFile` に従う)。設定の `styles` には足さず、置き換える。
  - `stylesInline` で埋め込むときは、リンクをたどった実際のファイルも `.css` で終わることを確かめる。違えば埋め込まず、`<link>` のままにする。文書と一緒に配られた `a.css` という名前のシンボリックリンクから、別のファイルの中身が HTML に入らないようにするため。Windows の短い名前(`NOTES~1.CSS`)も、元の名前に直して確かめる。`@import` を含む CSS も埋め込まず、`<link>` のままにする。埋め込むと、相対パスの `@import` の基準が CSS ファイルから出力した HTML の場所に変わる。文書がその名前のファイルを一緒に配れば、`sanitize` が `gfm` でも、独自の CSS を読み込ませることができてしまうため。この2つは、フロントマターに `styles`、`stylesRelativePathFile`、`stylesInline` のどれかがあるときだけ確かめ(`stylesInline` だけでも、利用者が設定した相対パスの場所に、文書と一緒に配られたリンクが置かれていることがあるため)、設定だけのときは今と同じにする。
- `format`、`width`、`height`: 用紙の大きさとして、ひとまとめに決める。フロントマターに `format` か、`width` と `height` の両方か、`""` の寸法があれば、設定の `width` と `height` は使わない。そのままだと、設定では `width` と `height` が優先されるため、`format: A5` が効かない。
  - `width` と `height` が両方あれば、それを使う(`format` より優先。設定と同じ)。
  - 寸法が片方だけのときは、その寸法を間違いとして扱い、書いていないのと同じにする。ほかに `format` や `""` がなければ、設定の寸法がそのまま使われる。今の処理では、片方だけだと Chrome が「高さが 0」のエラーを返し、書き出しが失敗する。
  - それ以外は `format` を使う。フロントマターになければ、設定の `format` を使う。`width: ""` は、このように設定の寸法を取り消したいときに書く。
- `math.katex.macros`: 今と同じく、設定のマクロに足し、同じ名前だけを上書きする。直接書いたものと `markdown-pdf:` の下に書いたものも、同じように足し合わせる。
- `plantumlOpenMarker`、`plantumlCloseMarker`: include したファイルには、今と同じく VS Code の設定の値だけを使う。`markdown-pdf:` の下に書いたときも同じ。ここに文書の値を使うと、include したファイルの普通の文が図とみなされ、PlantUML のサーバーに送られる(20261230-04 の判断 1)。

`test/unit` で、`package.json` のすべての設定がこの3つの分類のどれかに入っていることを確かめる。設定を追加した人が、分類を決めないと通らないようにするため。

### 判断 3: ヘッダーとフッターの HTML もサニタイズする

本文のサニタイズは、ヘッダーとフッターのテンプレートには働いていない。設定に書くものは利用者自身が書いたものだったからである。フロントマターから書けるようになると、文書の作者が書いた HTML になる。

Chrome 159 で確かめた結果:

| 書いたもの | 結果 |
| --- | --- |
| `<script>`、`onerror` | 動かない |
| HTTP の画像、`meta refresh` | 通信しない。ページも移動しない |
| `file:` の `iframe` と `object` | 中身は出ない |
| `<style>` | 効く。範囲はヘッダーとフッターの中だけで(互いには影響する)、本文には影響しない |
| 外部の CSS の `<link>`、`@import`、`@font-face` | 通信せず、PDF の書き出しが失敗する |
| `<a href="javascript:…">` | PDF にリンクが残る |
| `class="url"` | 文書のフルパスが印刷される |

このため、フロントマターから来たテンプレートは、PDF に書き出すときに、本文と同じ `sanitizeRawHtml()` でサニタイズする。設定から来たテンプレートは変えない。

- `gfm-allow-style` の規則を、ブロックの扱い(`<script>` などを中身ごと取り除く)で使う。`sanitize` が `gfm` のときもこの規則を使う。`<style>` はテンプレートの中にしか効かず、ガイドでも使い方を案内しているため。
- 日付などの置き換え(`%%LOCAL-DATE:…%%`)、サニタイズ、空かどうかの確認、の順に行う。先にサニタイズすると、`href="%%LOCAL-DATE:javascript%%:…"` のような書き方が、置き換えた後に `javascript:` になる。
- サニタイズで空になったものをそのまま Chrome に渡すと、フルパスを含む既定のフッターが印刷される(#405 と同じ)。
- 取り除いたものは、本文のサニタイズの報告に足して、同じ通知とログに含める。複数の形式を1度に書き出しても消えないよう、本文の報告とは別に、PDF を書き出したときのものを持っておく。
- `sanitize` が `none` のときは、本文と同じく何もしない。
- `url` クラスは取り除かない。相対リンクが1つでもある文書の PDF には、今でもリンク先としてフルパスが入る(Chrome で確かめた)ため、取り除いても、文書にできることは減らない。「残る注意点」に書く。

### 判断 4: 優先順位と空の値

優先順位(上が強い):

1. 実行したコマンド(Export (pdf) などの形式)
2. フロントマターの `markdown-pdf:` の下
3. フロントマターに直接書いた6つのキー
4. VS Code の設定(フォルダ、ワークスペース、ユーザー、既定値)

キーごとに決める。フロントマターに `margin.top` だけを書けば、ほかの余白は設定のものを使う。

| 書き方 | 意味 |
| --- | --- |
| `headerTemplate:`(値なし)、`headerTemplate: null` | 書いていないのと同じ。設定の値を使う |
| `headerTemplate: ""` | 設定に `""` と書いたのと同じ。この例ではヘッダーを消す |
| `width: ""`、`pageRanges: ""`、`clip.x: ""` など、既定値が `""` の設定 | 設定で指定した値を取り消す |
| `format: ""`、`scale: ""` など、空に意味がない設定 | 間違いとして扱う |

`markdown-pdf:` の下のキーが値なしか間違いのときは、書いていないのと同じになる。つまり、直接書いたキーがあればそれを、なければ設定の値を使う。

型と値:

| 設定 | 受け付ける値 |
| --- | --- |
| 真偽値の設定 | `true` と `false` だけ。`yes`、`on`、`"true"` は受け付けない |
| `width`、`height`、`margin.*` | 0 以上の数に `mm`、`cm`、`in`、`px` を付けた文字列。単位のない数は px(今の設定と同じ)。`width` と `height` は 0 より大きい値だけ。`margin.*` の `""` は今の設定と同じく余白 0 |
| `scale` | 0.1〜2 の数(Chrome が受け付ける範囲)。`.inf` と `.nan` は、ほかの数の設定でも受け付けない |
| `quality` | 0〜100 の整数 |
| `clip.*` | 0 以上の数。`clip.width` と `clip.height` は 1 以上(Puppeteer が整数に丸め、0 になると失敗するため) |
| `format`、`orientation` | 設定と同じ選択肢。大文字と小文字は区別せず、選択肢の書き方に直して使う |
| `pageRanges` | `1-5, 8, 11-`、`-3` の形の文字列。ページは 1 以上で、`5-1` のような逆順は受け付けない。`pageRanges: 3` のように YAML で数になる書き方は、文字列に直して受け付ける。配列は受け付けない |
| `styles` | 文字列の配列。1つでも受け付けないものがあれば、`styles` 全体を間違いとして扱う |
| テンプレート | 文字列 |
| `plantumlOpenMarker`、`plantumlCloseMarker` | 空でない文字列 |
| `math.katex.macros` | 文字列を値に持つ入れ子。文字列でない値は、そのマクロだけを間違いとして扱う |

### 判断 5: 間違いは、そのキーだけを無視して知らせる

- 使えないキー、知らないキー、受け付けない値は、そのキーだけを無視し、設定の値で書き出しを続ける。
- 値だけでは分からない失敗(ページ数を超える `pageRanges`、用紙に収まらない余白、大きすぎる `clip`)は、設定に書いたときと同じく、書き出しのエラーになる。次の「使った設定のキー」のログで原因を探せる。
- 通知は固定の文と件数だけにする: `Some settings in the front matter were ignored (2).` と **Show Details** ボタン。1回の書き出しで1度だけ出す。自動変換(`convertOnSave`)のときはログだけに残す。画像の埋め込みや include の警告と同じ形で、文書に書かれた文字は入れない(20261230-04 の判断 5)。
- ログには、キーと理由を1行ずつ残す。値は書かない(YAML のエラーの詳しい内容だけは、今と同じく、間違いのある行を含む)。知らないキーの名前は、改行を除き、長ければ縮める。100 行までにし、残りは件数だけを書く。

  ```text
  Front matter: 'markdown-pdf.scale' was ignored: expected a number from 0.1 to 2.
  Front matter: 'markdown-pdf.executablePath' was ignored: it cannot be set in front matter.
  Front matter: 'markdown-pdf.margn' was ignored: Markdown PDF has no such setting.
  ```

- 使った設定のキーも、書き出しの開始時に1行でログに残す(`Front matter settings: format, margin.top`)。「設定が効かない」という相談のときに、フロントマターが原因か分かるようにする。
- **YAML として読めないとき:** 今と同じく書き出しを中止する。`headerTemplate: <div style="font-size: 9px">` のように引用符なしで書くと起きやすくなるため、通知を `Markdown PDF: export failed. …` から、原因の分かる `The front matter could not be read as YAML. The file was not generated.` に変える。行番号を含む詳しい内容は、今と同じくログに出る。フロントマターを無視して書き出すと、意図と違う PDF ができたことに気づけないため、中止のままにする。

### 判断 6: include したファイルのフロントマターは、設定として使わず、出力にも出さない

- include したファイルのフロントマターに書いた設定は、今と同じく使わない。文書の設定は、書き出した文書だけで決まる。
- 今は、include したファイルのフロントマターがそのまま本文に出る(区切り線と、`title: … breaks: true` という見出しになる)。設定をフロントマターに書く人が増えると、章ごとのファイルを1つにまとめる文書で必ず起きるため、取り除く。
- ブロックの include でも、文の途中の include でも取り除く。取り除いたファイルは、通知を出さずにログにだけ残す。
- 取り除くのは、拡張子が Markdown のファイルで、`---` の間が YAML の入れ子(`キー: 値`)として読めるときだけ。読めないときは今と同じく本文とみなす。区切り線で始まるだけの文章を消さないため。それでも、`---` の間に `注意: この章は下書きです。` のような文が1つだけある文章は、フロントマターと区別できず、消える。VS Code のプレビューや GitHub、そしてこの拡張の書き出した文書自体と同じ扱いである。

### 判断 7: 読み取りを1か所にまとめる

- `src/front-matter.ts`(新規): `parseFrontMatter()` を `utils.ts` から移し、`removeFrontMatter()` を加える。
- `src/front-matter-settings.ts`(新規): 判断 1、2、4 の表と検証。`vscode` に依存しない。フロントマターのデータを受け取り、使う値の `Map` と、無視したものの一覧を返す。
- `src/output-config.ts`(新規): PDF と画像の設定の組み立てを `extension.ts` から移す。
- `src/notification-text.ts`: 判断 5 の通知とログの文。
- `src/extension.ts`: 形式ごとに、文書と一緒に読み、`readSetting(名前)` を通して「フロントマターにあればその値、なければ VS Code の設定」を返す。各処理はこれを使う。ただし、include したファイルの PlantUML の記号と、対応しない設定は、今までどおり VS Code の設定から直接読む。
  - 文書の URI を渡して読んでいる設定(PDF の設定)と、渡さずに読んでいる設定の区別は変えない。複数のフォルダを開いているときに、使われる設定が変わらないようにするため。

検討した別の案は、設定を読む各箇所に `getFrontMatterString(…) ?? 設定` を書き足す方法(PR #376 と今の6つのキーの形)。変更は小さいが、30 か所に検証が散り、対応しないキーや間違いを知らせる場所がなくなるため採らない。

複数の形式を1度に書き出すときは、今と同じく形式ごとに文書を読み直す。

### 一緒に直す不具合

`clip.x` と `clip.y` に `0` を設定すると、範囲の指定全体が無視される(`0 || null` が `null` になるため)。ガイドの例がこの値を使っている。フロントマターでも同じ処理を通るので、ここで直す。`quality` の `0` が 100 になるのも同じ原因で、合わせて直す。

## 出力が変わる文書

| 文書 | 今 | 変更後 |
| --- | --- | --- |
| フロントマターに `markdown-pdf:` がある | 無視される | 設定として読む |
| Markdown を include していて、そのファイルにフロントマターがある | 区切り線と見出しとして出る | 出ない |
| include したファイルが区切り線で始まり、次の区切り線までが `名前: 文` だけ | 区切り線と見出しか段落として出る | 出ない(ログに残る) |
| `clip.x` か `clip.y` が 0 で、4つとも設定している | ページ全体の画像になる | 指定した範囲の画像になる |
| `quality` が 0 | 100 として扱う | 0 として扱う |

上のどれにも当てはまらない文書の出力は変わらない。

## 残る注意点

- フロントマターで `includeDefaultStyles: false` や大きな `clip` を指定して、読みにくい出力を作ることはできる。影響はその文書の出力だけなので、防がない。
- `sanitize` が `gfm-allow-style` のときの注意(本文の CSS が外部の URL を読み込める)は、フロントマターの `styles` にも同じように当てはまる。
- **PDF に入るフルパス:** 相対リンクのある文書の PDF には、`file:///C:/Users/…` のリンク先が入る。ヘッダーの `url` クラスも同じパスを印刷する。どちらも利用者の PC のフォルダ名とユーザー名を含む。リンクの扱いは以前からのもので、直すなら両方を合わせて別に行う。
- リンクや画像と同じく、ヘッダーに書いた `https://` のリンクは PDF に残る。

## テスト

- 単体:
  - `test/unit/front-matter-settings.test.ts`: 分類の表が `package.json` と一致すること。対応する設定ごとに、受け付ける値と受け付けない値。`null` と `""`。入れ子と `margin.top` の書き方。直接書いた6つのキーの動作が変わらないこと。優先順位。`styles` などの条件。`highlightStyle` の `../`。用紙の大きさの組み合わせ。`__proto__` や、同じ値を何重にも参照する YAML、自分自身を参照する YAML で壊れないこと。
  - テンプレートのサニタイズ: `javascript:`、`<style>` が残ること、`<script>` だけのフッターが空になり、既定のフッターが出ないこと、`none`。日付の書式を使って `javascript:` を組み立てたもの。
  - `test/unit/front-matter.test.ts`: 既存の `parseFrontMatter` のテストはそのまま通ること。`removeFrontMatter` が取り除く場合と残す場合。
  - include: フロントマターのある Markdown、`.txt`、区切り線で始まる文章、文の途中の include。
  - 通知とログの文: 文書の文字が通知に入らないこと。
- 結合: `markdown-pdf:` の下で PlantUML の記号を変え、include したファイルの文が図にならないこと。フロントマターで `highlight`、`highlightStyle`、`includeDefaultStyles`、`breaks` を変えた HTML。`format` と `orientation` を変えた PDF の用紙の大きさ。既存の期待値は変えない。
- 実機(Chrome): ヘッダーとフッター、余白、`pageRanges`、JPEG の `clip` と `quality`。全形式の書き出しで、ヘッダーから取り除いたものが通知とログに出ること。通知と Show Details。

## 文書

- ガイド(英日):
  - `usage.md` の「Set options per document with front matter」を書き直す。書き方、優先順位、空の値、無視されたときの調べ方。
  - `options.md` の `width` と `height` に「両方を指定する」を加える。一覧の「Front matter」の列(`✓`、`✓ (only false)`、`✓ (depends on sanitize)`)。表の文言は英日とも英語。
  - `headers-footers.md`: 文書ごとにヘッダーを変える例。`: `、` #`、先頭の `%` で壊れないよう、`>-` を使う書き方を勧める。
  - `features.md` の Include: フロントマターは出力されないこと。
  - `troubleshooting.md`: 「フロントマターの設定が効かない」。新しいアンカーを `test/fixtures/guide-published-anchors.txt` に追加する。
- `README`(英日): 機能の一覧に短い紹介とリンク。`CHANGELOG.md`: Breaking Changes(include したファイルのフロントマター)、Changes、Fixes(`clip`、`quality`)。
- `docs/pr-triage-wave1.md` の B-6(#376 の返信案)、`docs/issue-triage-wave2.md` の #82、#147、#173 の返信案。
