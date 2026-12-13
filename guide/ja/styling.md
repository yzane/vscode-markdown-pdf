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

相対パス以外の書き方:

- `~` で始まるパスは、ホームディレクトリが基準になります。
- 絶対パスはそのまま使えます。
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

## 絵文字 サイズの変更方法は？

1. 以下の設定を markdown-pdf.styles で指定したスタイルシートに追加します。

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
