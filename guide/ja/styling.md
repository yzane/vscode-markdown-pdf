# スタイル

[English](../en/styling.md)

<a id="styles-path"></a>

## markdown-pdf.styles のパス

[markdown-pdf.styles](options.md#markdown-pdfstyles) に書いた相対パスは、次のように解釈されます。

- **既定**（`"markdown-pdf.stylesRelativePathFile": false`）: Markdown ファイルを含むワークスペースフォルダ、つまり VS Code で開いたフォルダが基準です（マルチルート ワークスペースでは、そのファイルを含むルートフォルダ）。Markdown ファイルが開いたフォルダの中にないとき（ファイルだけを開いた場合など）に限り、Markdown ファイルのあるフォルダが基準になります。
- **`"markdown-pdf.stylesRelativePathFile": true`**: 常に Markdown ファイルのあるフォルダが基準です。

たとえば次の構成で、`my-project` を VS Code で開いているとします。

```text
my-project/
├── css/
│   └── pdf.css
└── docs/
    └── manual.md
```

既定の設定では、`manual.md` から `css/pdf.css` を使うには次のように書きます。

```json
{
  "markdown-pdf.styles": ["css/pdf.css"]
}
```

`stylesRelativePathFile` を `true` にした場合は、同じファイルを `docs/` からの相対パスで書きます。

```json
{
  "markdown-pdf.styles": ["../css/pdf.css"],
  "markdown-pdf.stylesRelativePathFile": true
}
```

そのほかの書き方:

- `~` で始まるパスは、ホームディレクトリが基準になります。
- 絶対パスはそのまま使えます。
- `https://` で始まる URL も指定できます。エクスポートのたびに読み込まれるので、インターネット接続が必要です。
- パスはそのまま書き、`file://` で包まないでください。`file://` の URL はパスとして扱われず、スタイルシートが見つかりません。
- Windows では、settings.json が JSON なので `\` を `\\` と書きます。

```json
{
  "markdown-pdf.styles": [
    "~/markdown-pdf/common.css",
    "C:\\Users\\<USERNAME>\\Documents\\markdown-pdf.css"
  ]
}
```

<a id="styles-inline"></a>

## スタイルシートを出力に埋め込む

既定では、出力した HTML は [markdown-pdf.styles](options.md#markdown-pdfstyles) のファイルに、お使いの PC 上の絶対パスでリンクします。そのパスが存在しない環境で HTML を開くと、スタイルが適用されません。別の PC で開く場合や、WSL で出力した HTML を Windows のブラウザで開く場合が該当します。

[markdown-pdf.stylesInline](options.md#markdown-pdfstylesinline) を `true` にすると、これらのファイルの内容が出力に埋め込まれます。

```json
{
  "markdown-pdf.styles": ["css/pdf.css"],
  "markdown-pdf.stylesInline": true
}
```

次のものは埋め込まれません。

- **URL で指定したスタイルシート**: リンクのままです。
- **VS Code の `markdown.styles` 設定のスタイルシート**: リンクのままです。埋め込むには `markdown-pdf.styles` に追加してください。
- **CSS から参照しているファイル**（`url(...)` のフォントや画像、`@import` のスタイルシート）: 相対パスの基準が CSS ファイルではなく出力した HTML ファイルになるため、参照できなくなります。PDF、PNG、JPEG の出力でも同じで、基準は Markdown ファイルのあるフォルダになります。`https://` の URL を使うか、フォントと画像は `data:` URI で書いてください。
- **Markdown 本文の画像**: HTML 出力に埋め込むには、[HTML を画像ごと共有する](usage.md#embed-images) を参照してください。

ファイルを読み込めない場合、UTF-8 で保存されていない場合、`</style` という文字列を含む場合も、リンクのままになります。このときは「Markdown PDF」出力チャンネルに警告が記録されます。文書のフロントマターでこれらの設定を書いた場合は、ほかにもリンクのままになるスタイルシートがあります。[フロントマターで文書ごとに設定する](usage.md#front-matter-keys) の「スタイルシート」を参照してください。

<a id="emoji-size"></a><a id="how-can-i-change-emoji-size-"></a>

## 絵文字のサイズを変える

絵文字のサイズを変えるには、[markdown-pdf.styles](options.md#markdown-pdfstyles) で指定したスタイルシートに次の設定を追加します。

```css
.emoji {
  height: 2em;
}
```

<a id="page-break"></a>

## 改ページ

改ページを入れたい位置に、次の行を単独で書きます。

``` html
<div class="page"></div>
```

自己終了形式の `<div class="page"/>` も PDF では動きますが、HTML 出力では正しく閉じられず、後に続く内容がこの要素の中に取り込まれてしまうため、おすすめしません。

<a id="avoid-page-splits"></a>

## ブロックがページをまたいで分かれないようにする

コードブロックや表は、ページの境界で分かれます。ページの残りに収まらないコードブロックや表を、分けずに次のページへ送るには、[markdown-pdf.styles](options.md#markdown-pdfstyles) で指定したスタイルシートに次の行を追加します。

```css
pre, table {
  page-break-inside: avoid;
}
```

1ページより高いブロックは、それでも分かれます。

図と画像は扱いが異なります。ページの残りに収まらない図や画像は次のページへ送られ、元のページに空白が残ります。また1ページより高いものは、ページの境界で切れます。図や画像を1ページに収めるには、高さを制限します。

```css
.mermaid svg,
img {
  max-height: 22cm;
}
```

`22cm` は A4 で余白が既定値の場合に収まる値です。用紙サイズや余白が異なる場合は、ページの印刷範囲の高さより少し小さい値を指定してください。

<a id="css-recipes"></a>

## CSS レシピ

拡張機能のフォルダにある CSS ファイルは編集しないでください。拡張機能を更新すると置き換えられます。自分の CSS ファイルにルールを書き、[markdown-pdf.styles](options.md#markdown-pdfstyles) に指定します（[markdown-pdf.styles のパス](#styles-path)を参照）。

```json
{
  "markdown-pdf.styles": ["css/pdf.css"]
}
```

指定したスタイルシートは組み込みのスタイルの後に読み込まれるため、同じセレクタのルールは既定のスタイルを上書きします。

### コードのフォントとサイズ

```css
/* Code blocks */
pre code {
  font-family: "Courier New", monospace;
  font-size: 12px;
}

/* Inline code */
:not(pre):not(.hljs) > code {
  font-family: "Courier New", monospace;
  font-size: 0.9em;
}
```

インラインコードには `:not(pre):not(.hljs) > code` というセレクタが必要です。組み込みのインラインコードのスタイルがこのセレクタを使っているため、単なる `code` のルールでは上書きできません。

### インラインコードの色

```css
:not(pre):not(.hljs) > code {
  color: #A31515;
}
```

<a id="code-colors-by-format"></a>

### PDF と HTML でコードの色を変える

PDF のコードは明るい配色、HTML のコードは暗い配色にするには、[markdown-pdf.highlightStyle](options.md#markdown-pdfhighlightstyle) を既定値のままにし、スタイルシートの先頭に次の行を追加します。

```css
@import url("https://cdn.jsdelivr.net/npm/highlight.js@11/styles/monokai.min.css") screen;
```

`screen` を付けると、このスタイルは HTML、PNG、JPEG に適用されます。PDF は `print` として扱われるため、既定の明るい配色のままです。別のスタイルを使うには、`monokai` を[スタイルの一覧](https://github.com/highlightjs/highlight.js/tree/11.11.1/src/styles)にある名前に置き換えます。

- HTML、PNG、JPEG は常に同じ配色になります。
- 追加したスタイルが指定していない色や余白は、既定のスタイルのものが残ります。
- 出力するときと HTML を開くときに、インターネット接続が必要です。接続なしで使うには、次の手順でスタイルをスタイルシートにコピーします。

インターネット接続なしで使う手順:

1. スタイルのファイル（例: [monokai.min.css](https://cdn.jsdelivr.net/npm/highlight.js@11/styles/monokai.min.css)）をブラウザで開き、内容をすべてコピーします。
2. VS Code で開いたフォルダの直下に、`code-colors.css` などの名前でファイルを作ります。コピーした内容を `@media screen { ... }` の中に貼り付けます。`@import` の行は書きません。

   ```css
   @media screen {
     /* Paste the whole content of the style file here. It looks like this: */
     pre code.hljs { display: block; overflow-x: auto; padding: 1em }
     .hljs { background: #272822; color: #ddd }
     /* ... */
   }
   ```

3. [markdown-pdf.styles](options.md#markdown-pdfstyles) にこのファイルを指定します。

   ```json
   {
     "markdown-pdf.styles": ["code-colors.css"]
   }
   ```

ファイルの配置は次のようになります。Markdown ファイルがサブフォルダにあっても、設定は変わりません。

```text
my-project/
├── .vscode/
│   └── settings.json
├── code-colors.css
└── docs/
    └── manual.md
```

別の場所に置く場合は、[markdown-pdf.styles のパス](#styles-path) を参照してください。HTML を1ファイルで共有するには、[スタイルシートを出力に埋め込む](#styles-inline) を参照してください。

### 用紙全体の背景色

```css
@page {
  background-color: #f5f0e6;
}
```

余白を含めた用紙全体に色が付きます。`body { background-color: ... }` では本文の領域にしか色が付きません。[markdown-pdf.printBackground](options.md#markdown-pdfprintbackground) は `true`（既定値）のままにしてください。

### 全ページの枠線

```css
@page {
  border: 2px solid #000;
  padding: 5mm;
}
```

枠線は `markdown-pdf.margin.*` で指定した余白に沿って描かれます。

### 見出しの行間

```css
h2 {
  line-height: 1.5;
}
```

### 表の縦罫線

組み込みのスタイルは、VS Code の Markdown プレビューと同じく、表に横罫線だけを引きます。GitHub のようにすべてのセルに罫線を引くには、次のようにします。

```css
table > thead > tr > th,
table > tbody > tr > td,
table > tbody > tr + tr > td {
  border: 1px solid #d0d7de;
}
```

### キーボードのキー

`<kbd>` タグは出力に残りますが、組み込みのスタイルがありません。キーのように見せるには、次のようにします。

```css
kbd {
  display: inline-block;
  padding: 2px 5px;
  font-family: monospace;
  font-size: 0.85em;
  border: 1px solid #c6cbd1;
  border-bottom-color: #959da5;
  border-radius: 3px;
  box-shadow: inset 0 -1px 0 #959da5;
  background-color: #fafbfc;
}
```

### チェックボックス

タスクリストのチェックボックスの色だけを変えるには、次のようにします。

```css
input[type="checkbox"] {
  accent-color: #d73a49;
}
```

チェックボックスを独自に描くには、`appearance: none` で標準の見た目を消し、両方の状態にスタイルを指定します。標準のチェックマークも消えるため、チェック済みの状態は自分でスタイルを指定してください。

```css
input[type="checkbox"] {
  appearance: none;
  width: 1em;
  height: 1em;
  border: 1px solid #555;
  border-radius: 2px;
  vertical-align: middle;
}

input[type="checkbox"]:checked {
  background-color: #555;
}
```

タスクリストの項目だけ、リストの行頭記号を消すには、次のようにします。

```css
li:has(> input[type="checkbox"]),
li:has(> p > input[type="checkbox"]) {
  list-style: none;
}
```

### 透かし

透かしの文字を[コンテナ](features.md#container)ブロックに書きます。

```markdown
::: watermark
CONFIDENTIAL
:::
```

`position: fixed` の要素は全ページに印刷されます。

```css
.watermark {
  position: fixed;
  top: 40%;
  left: 0;
  width: 100%;
  text-align: center;
  font-size: 80px;
  color: rgba(0, 0, 0, 0.1);
  transform: rotate(-30deg);
  z-index: -1;
}
```

### 2段組

文章を[コンテナ](features.md#container)ブロックで囲みます。

```markdown
::: two-columns
2段組で表示する文章。
:::
```

```css
.two-columns {
  column-count: 2;
  column-gap: 2em;
}
```

### github-markdown.css を使う

[github-markdown.css](https://github.com/sindresorhus/github-markdown-css) は、クラス `markdown-body` を持つ要素の中にある要素にしかスタイルを適用しません。一方、出力される文書の `<body>` にはクラスが付いていません。CSS ファイルを `markdown-pdf.styles` に指定し、文書全体を[コンテナ](features.md#container)ブロックで囲んでください。このブロックは `<div class="markdown-body">` として出力されます。

```markdown
::: markdown-body
# タイトル

本文。
:::
```
