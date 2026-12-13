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
