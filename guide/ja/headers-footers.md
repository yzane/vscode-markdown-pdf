# ヘッダーとフッター

[English](../en/headers-footers.md)

<a id="hide-header-or-footer"></a>

## ヘッダーだけ、またはフッターだけを消す

[markdown-pdf.displayHeaderFooter](options.md#markdown-pdfdisplayheaderfooter) は、ヘッダーとフッターをまとめて表示したり消したりする設定です。片方だけを消したいときは、消したい側のテンプレートに空の要素 `"<div></div>"` を指定します。

ヘッダーを消して、フッターは残す場合:

```json
{
  "markdown-pdf.displayHeaderFooter": true,
  "markdown-pdf.headerTemplate": "<div></div>"
}
```

フッターを消して、ヘッダーは残す場合:

```json
{
  "markdown-pdf.displayHeaderFooter": true,
  "markdown-pdf.footerTemplate": "<div></div>"
}
```

空文字 `""` は使わないでください。Markdown PDF はテンプレートをそのまま Chromium の PDF 印刷に渡しますが、Chromium は空のテンプレートを「指定なし」とみなし、代わりに既定のヘッダー（日付とタイトル）やフッター（ファイルの URL とページ番号）を出力します。

ヘッダーとフッターを両方とも消すには、`"markdown-pdf.displayHeaderFooter": false` を指定します。

<a id="header-footer-styles-and-images"></a>

## PDF のヘッダー・フッターのスタイルと画像

Chromium は PDF のヘッダーとフッターを本文とは別に描画するため、テンプレートに `markdown-pdf.styles` は適用されません。CSS は [`markdown-pdf.headerTemplate`](options.md#markdown-pdfheadertemplate) または [`markdown-pdf.footerTemplate`](options.md#markdown-pdffootertemplate) に直接書いてください。インライン CSS や日付のプレースホルダーは設定欄の例を参照してください。テンプレート内でクラスを定義する場合は `<style>` ブロックが使えます。

```html
<style>.hf { font-size: 9px; font-family: sans-serif; }</style>
<div class="hf"><span class="title"></span></div>
```

テンプレートでは、HTTP(S) URL、`file:` URL、相対パスで参照した画像も読み込まれません。

画像を Base64 に変換し、次の `settings.json` の例にある `BASE64_PNG_DATA` を変換後の文字列に置き換えてください。JPEG の場合は `data:image/png;base64,` を `data:image/jpeg;base64,` に変更します。

```json
{
  "markdown-pdf.displayHeaderFooter": true,
  "markdown-pdf.headerTemplate": "<div style='margin-left: 1cm'><img src='data:image/png;base64,BASE64_PNG_DATA' alt='Logo' style='height: 16px'></div>"
}
```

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

**画像の下に線を引く**: `text-decoration: underline` では画像の下に線が引かれません。代わりに外側の `div` に `border-bottom` を指定します。

```json
{
  "markdown-pdf.displayHeaderFooter": true,
  "markdown-pdf.headerTemplate": "<div style='margin: 0 1cm; width: calc(100% - 2cm); padding-bottom: 2px; border-bottom: 1px solid #000;'><img src='data:image/png;base64,BASE64_PNG_DATA' alt='Logo' style='height: 16px'></div>"
}
```

**1ページ目だけヘッダー・フッターを消す**: これはできません。Chromium はテンプレートを全ページに印刷し、現行の Chrome では `@page :first` でも消せません。ヘッダー・フッターの無い表紙が必要な場合は、表紙だけを `"markdown-pdf.displayHeaderFooter": false` で別にエクスポートし、他のツールで PDF を結合してください。
