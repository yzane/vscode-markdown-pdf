# ヘッダーとフッター

[English](../en/headers-footers.md)

<a id="hide-header-or-footer"></a>

## ヘッダーだけ、またはフッターだけを消す

[markdown-pdf.displayHeaderFooter](options.md#markdown-pdfdisplayheaderfooter) は、ヘッダーとフッターをまとめて表示したり消したりする設定です。片方だけを消したいときは、消したい側のテンプレートに空文字 `""` を指定します。

ヘッダーを消して、フッターは残す場合:

```json
{
  "markdown-pdf.displayHeaderFooter": true,
  "markdown-pdf.headerTemplate": ""
}
```

フッターを消して、ヘッダーは残す場合:

```json
{
  "markdown-pdf.displayHeaderFooter": true,
  "markdown-pdf.footerTemplate": ""
}
```

ヘッダーとフッターを両方とも消すには、`"markdown-pdf.displayHeaderFooter": false` を指定します。

<a id="header-footer-styles-and-images"></a>

## PDF のヘッダー・フッターのスタイルと画像

Chromium は PDF のヘッダーとフッターを本文とは別に描画するため、テンプレートに `markdown-pdf.styles` は適用されません。CSS は [`markdown-pdf.headerTemplate`](options.md#markdown-pdfheadertemplate) または [`markdown-pdf.footerTemplate`](options.md#markdown-pdffootertemplate) に直接書いてください。インライン CSS や日付のプレースホルダーは設定欄の例を参照してください。テンプレート内でクラスを定義する場合は `<style>` ブロックが使えます。

```html
<style>.hf { margin-left: 1cm; font-size: 9px; font-family: sans-serif; }</style>
<div class="hf"><span class="title"></span></div>
```

出力例:

![クラスでスタイルを指定したヘッダー](../images/header-style.png)

テンプレートでは、HTTP(S) URL、`file:` URL、相対パスで参照した画像も読み込まれません。

画像を使うには、画像を Base64 という文字列に変換して、テンプレートに直接埋め込みます。

**1. 画像を Base64 に変換する**

Windows（PowerShell）。ファイルはフルパスで指定します。結果はクリップボードに入ります。

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("C:\path\to\logo.png")) | Set-Clipboard
```

macOS。結果はクリップボードに入ります。

```bash
base64 -i logo.png | pbcopy
```

Linux。結果はターミナルに表示されるので、コピーしてください。

```bash
base64 -w 0 logo.png
```

**2. テンプレートに貼り付ける**

次の `settings.json` の例にある `BASE64_PNG_DATA` を、変換した文字列に置き換えてください。JPEG の場合は `data:image/png;base64,` を `data:image/jpeg;base64,` に変更します。

```json
{
  "markdown-pdf.displayHeaderFooter": true,
  "markdown-pdf.headerTemplate": "<div style='margin-left: 1cm'><img src='data:image/png;base64,BASE64_PNG_DATA' alt='Logo' style='height: 16px'></div>"
}
```

出力例:

![ロゴ画像を入れたヘッダー](../images/header-image.png)

フッターに画像を入れる場合は、同じ HTML を `markdown-pdf.footerTemplate` に指定してください。

<a id="header-footer-recipes"></a>

## ヘッダー・フッターのレシピ

**リンク**: `<a href='https://example.com/'>example.com</a>` のような絶対 URL へのリンクは、PDF でもクリックできるリンクになります。`href='#top'` のような文書内の位置へのリンクは、ヘッダーやフッターでは機能しません。

**レイアウト**: 外側の `div` を `width: 100%` のフレックスコンテナにします。次の例では、ファイル名を左に、ページ番号を右に置きます。

```json
{
  "markdown-pdf.displayHeaderFooter": true,
  "markdown-pdf.headerTemplate": "<div style='display: flex; width: 100%; padding: 0 1cm; box-sizing: border-box; font-size: 9px;'><span class='title'></span><span style='margin-left: auto;'><span class='pageNumber'></span> / <span class='totalPages'></span></span></div>"
}
```

出力例:

![ファイル名を左、ページ番号を右に置いたヘッダー](../images/header-layout.png)

**日付と時刻の形式**: `%%LOCAL-DATE:形式%%` と `%%LOCAL-TIME:形式%%` を使うと、現地の日付と時刻を指定した形式で出力できます。次の例では、ファイル名を左に、日付と時刻を右に置きます。

```json
{
  "markdown-pdf.displayHeaderFooter": true,
  "markdown-pdf.headerTemplate": "<div style='display: flex; width: 100%; padding: 0 1cm; box-sizing: border-box; font-size: 9px;'><span class='title'></span><span style='margin-left: auto;'>%%LOCAL-DATE:YYYY年M月D日%% %%LOCAL-TIME:hh:mm%%</span></div>"
}
```

形式に使える文字は [markdown-pdf.headerTemplate](options.md#markdown-pdfheadertemplate) を参照してください。

**画像の下に線を引く**: `text-decoration: underline` では画像の下に線が引かれません。代わりに外側の `div` に `border-bottom` を指定します。

```json
{
  "markdown-pdf.displayHeaderFooter": true,
  "markdown-pdf.headerTemplate": "<div style='margin: 0 1cm; width: calc(100% - 2cm); padding-bottom: 2px; border-bottom: 1px solid #000;'><img src='data:image/png;base64,BASE64_PNG_DATA' alt='Logo' style='height: 16px'></div>"
}
```

出力例:

![ロゴ画像の下に線を引いたヘッダー](../images/header-border.png)

**1ページ目だけヘッダー・フッターを消す**: これはできません。Chromium はテンプレートを全ページに印刷し、現行の Chrome では `@page :first` でも消せません。ヘッダー・フッターの無い表紙が必要な場合は、表紙だけを `"markdown-pdf.displayHeaderFooter": false` で別にエクスポートし、他のツールで PDF を結合してください。

<a id="header-footer-per-document"></a>

## 文書ごとにヘッダーやフッターを変える

文書のフロントマターで、`markdown-pdf:` の下にテンプレートを書きます。次の例では、題名を左に、日付を右に印刷し、フッターを消します。

```yaml
---
markdown-pdf:
  headerTemplate: >-
    <div style="font-size: 9px; margin-left: 1cm;">Project report</div>
    <div style="font-size: 9px; margin-left: auto; margin-right: 1cm;">%%LOCAL-DATE%%</div>
  footerTemplate: ""
---
```

VS Code の設定で `markdown-pdf.displayHeaderFooter` を `false` にしている場合は、`displayHeaderFooter: true` も書いてください。ほかの設定や、フロントマターの書き方は、[フロントマターで文書ごとに設定する](usage.md#front-matter-keys) を参照してください。

**HTML には `>-` を使う**: コロンの後に `>-` と書き、次の行から、上の例のように字下げして HTML を書きます。こうすると、HTML にどの文字でも使えます。`>-` を使わず、値を引用符でも囲まない場合、YAML は一部の文字を特別な意味に解釈します。

- `font-size: 9px` のようにコロンの後に空白があるか、値の先頭に `%` があると、エラーになり、ファイルは作られません。
- 空白の後に `#` があると、そこから後ろがコメントとみなされます。メッセージは出ず、その行の残りが消えます。

**取り除かれる HTML**: フロントマターに書いたテンプレートは、`markdown-pdf.sanitize` が `"gfm"` の場合も、`"gfm-allow-style"` の規則でサニタイズされます。`"none"` の場合はサニタイズされません。たとえば、`<script>`、`onclick`、`javascript:` のリンクは取り除かれます。`<style>` は、ヘッダーとフッターの中にしか効かないため、残ります。取り除いたものがあれば、通知かログで報告されます。VS Code の設定に書いたテンプレートは変わりません。[Raw HTML がエスケープ／除去されるのはなぜ？](troubleshooting.md#why-is-my-raw-html-being-escaped-or-removed) を参照してください。

**外部の CSS は使えない**: テンプレートの中で、`<link>` や `@import` を使って CSS を読み込まないでください。PDF のエクスポートが失敗します。代わりに、`<style>` ブロックか `style` 属性に CSS を書いてください。

**ファイルのフルパス**: `<span class='url'></span>` は、Markdown ファイルのフルパスを印刷します。フルパスには、ユーザー名が含まれることがあります。他者が作成した文書をエクスポートしたときは、PDF を人に渡す前に、ヘッダーとフッターを確認してください。
