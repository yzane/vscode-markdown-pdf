# Markdown PDF

<p>
  <img src="images/banner.png" alt="Markdown PDF" width="400">
</p>

この VS Code 拡張機能は Markdown ファイルを pdf、html、png、jpeg ファイルに変換します。

[English README](README.md) | [ユーザーガイド](guide/ja/README.md) | [はじめかた](#はじめかた)

## What's New

バージョン 2 以降の主な新機能と改善点です。既存動作に影響する変更は [仕様変更](#仕様変更) を参照してください。

### 2.3.0

- 用紙の大きさ、余白、ヘッダー、フッターなどを、文書ごとにフロントマターで設定できるように対応（[詳細](guide/ja/usage.md#front-matter-keys)）
- GitHub と同じ書き方の脚注のサポートを追加（[詳細](guide/ja/features.md#footnotes)）
- エクスプローラーと Markdown プレビューの右クリックメニューに、エクスポートのコマンドを追加（[詳細](guide/ja/usage.md#usage-menu)）
- エクスプローラーで選択した複数の Markdown ファイルを、まとめてエクスポートできるように対応（[詳細](guide/ja/usage.md#usage-menu)）
- 画像とスタイルシートを、出力する HTML ファイルに埋め込むオプションを追加（[詳細](guide/ja/usage.md#embed-images)）
- ヘッダーとフッターに、現地の日付と時刻を好きな形式で表示できるように対応（[詳細](guide/ja/headers-footers.md#header-footer-recipes)）
- `/` で始まるパスの画像を、ワークスペースのフォルダから探すように対応（[詳細](guide/ja/usage.md#image-paths)）
- クラス図の `<<interface>>` のように、山括弧で囲んだ文字を含む Mermaid の図の描画に対応（[詳細](guide/ja/features.md#mermaid)）
- スタイルやヘッダー、フッターなどの例を載せたユーザーガイドを、日本語と英語で追加（[詳細](guide/ja/README.md)）

### 2.2.0

- エラー通知を改善し、対処ヒントと Show Details ボタンを追加（[詳細](guide/ja/troubleshooting.md#how-do-i-troubleshoot-a-failed-export)）
- 新しい Markdown PDF 出力チャネルへの詳細ログ出力を追加（[詳細](guide/ja/troubleshooting.md#how-do-i-troubleshoot-a-failed-export)）
- 不具合報告用の `Markdown PDF: Output Diagnostics` コマンドを追加（[詳細](guide/ja/troubleshooting.md#how-do-i-troubleshoot-a-failed-export)）

### 2.1.0

- `` ```plantuml `` フェンスドコードブロック記法のサポートを追加（[詳細](guide/ja/features.md#plantuml)）
- KaTeX による数式描画のサポートを追加（[詳細](guide/ja/features.md#math)）
- Chrome Stable 最新版の自動ダウンロードに対応（[詳細](guide/ja/options.md#markdown-pdfchromiumautodownload)）

## 仕様変更

バージョン 2 以降で既存動作に影響する変更です。詳細はユーザーガイドの [移行](guide/ja/migration.md) を参照してください。

### 2.3.0

- **Include**（`:[label](path.md)` を使う文書だけが対象です）
    - 読めるファイル: Markdown・テキスト・HTML・SVG・PlantUML のファイルだけになり、既定ではワークスペースのフォルダ（なければ文書のフォルダ）の中に限られます（[詳細](guide/ja/troubleshooting.md#include-outside-folders)）
    - 出力: ファイルが1つずつ独立して解釈されるため、一部の文書は出力が変わります。Include したファイルのフロントマターは出力されなくなり、元の文書のフロントマターで変えた PlantUML のマーカーも適用されなくなりました（[詳細](guide/ja/troubleshooting.md#include-output-changes)）
    - Raw HTML: Include を使う文書では、HTML で書いた Mermaid の図など、一部が制限されます（[詳細](guide/ja/troubleshooting.md#includes-and-raw-html)）
- **Raw HTML**: `<object>` / `<embed>` タグは、`markdown-pdf.sanitize` が `"gfm"`（既定）または `"gfm-allow-style"` の場合に除去されます。`<link>` タグは `"gfm"` の場合に除去されます（[詳細](guide/ja/troubleshooting.md#why-is-my-raw-html-being-escaped-or-removed)）
- **脚注**: `[^label]:` で始まる行は脚注になり、どこからも参照されていなければ出力されません（[詳細](guide/ja/features.md#footnotes)）

### 2.2.0

- `markdown-pdf.sanitize` が `"gfm"`（既定）または `"gfm-allow-style"` の場合、ブロックレベルの `<script>` / `<iframe>` 要素はエスケープして可視テキストとして残す代わりに、中身ごと除去されるようになりました。ブロックレベルの `<style>` 要素も `"gfm"` では同様に除去され、`"gfm-allow-style"` では残ります。エクスポート時に除去が発生した場合は通知で報告されます。
    - 詳細: [Raw HTML がエスケープ／除去されるのはなぜ？](guide/ja/troubleshooting.md#why-is-my-raw-html-being-escaped-or-removed)

### 2.1.0

- セキュリティ強化: XSS のリスクに対応するため（[#411](https://github.com/yzane/vscode-markdown-pdf/issues/411)）、Markdown 内の Raw HTML が既定で [GFM Disallowed Raw HTML 拡張](https://github.github.com/gfm/#disallowed-raw-html-extension-) に準拠してサニタイズされるようになりました。`<script>` / `<iframe>` / `<style>` 等のタグおよび `on*` / `javascript:` 属性が Markdown 本文から除去されます。挙動は新しい [markdown-pdf.sanitize](guide/ja/options.md#markdown-pdfsanitize) 設定で制御できます。
    - 詳細: [Why is my raw HTML being escaped or removed?](guide/ja/troubleshooting.md#why-is-my-raw-html-being-escaped-or-removed)

### 2.0.0

- 見出し ID の生成が GitHub 互換の VS Code slug 生成に変わりました。既存ドキュメント内の内部アンカーが変わる可能性があります。
    - 詳細: [Why did my heading anchors change?](guide/ja/migration.md#why-did-my-heading-anchors-change)
- highlight.js がバージョン 9 から 11 にアップグレードされました。一部のハイライトスタイル名が変更または削除されています。
    - 詳細: [Why did my syntax highlight style stop working?](guide/ja/migration.md#why-did-my-syntax-highlight-style-stop-working)
- フロントマターの解析がより厳格になりました。従来受け入れられていた一部の形式が拒否される場合があります。
    - 詳細: [Why is my front matter no longer parsed?](guide/ja/migration.md#why-is-my-front-matter-no-longer-parsed)
- Chromium はインストール済みの Chrome/Edge を優先して解決され、見つからなければ初回使用時に自動ダウンロードされます。
    - 詳細: [How is the Chromium browser selected?](guide/ja/chromium.md#how-is-the-chromium-browser-selected) / [Where is Chromium downloaded?](guide/ja/chromium.md#where-is-chromium-downloaded)

## 機能

### 出力形式

編集中の Markdown ファイルを PDF、HTML、PNG、JPEG のいずれか、または4つすべてに変換できます。詳しくは [使い方](guide/ja/usage.md#usage-commands) を参照してください。

### 見た目のカスタマイズ

#### CSS

`markdown-pdf.styles` 設定で、自分で用意したスタイルシートを出力に適用できます。詳しくは [スタイル](guide/ja/styling.md) と [markdown-pdf.styles](guide/ja/options.md#markdown-pdfstyles) を参照してください。

```json
"markdown-pdf.styles": ["markdown-pdf.css"]
```

#### ヘッダーとフッター

PDF の各ページには、既定でヘッダー（ファイル名と日付）とフッター（ページ番号）が付きます。内容は HTML のテンプレートで変えられ、ページ番号や総ページ数などを差し込めます。詳しくは [ヘッダーとフッター](guide/ja/headers-footers.md) と [markdown-pdf.headerTemplate](guide/ja/options.md#markdown-pdfheadertemplate) を参照してください。

```json
"markdown-pdf.footerTemplate": "<div style=\"font-size: 10px; margin: 0 auto;\">Page <span class='pageNumber'></span> / <span class='totalPages'></span></div>"
```

#### 改ページ

次の行を置いた位置で改ページします。詳しくは [改ページ](guide/ja/styling.md#page-break) を参照してください。

```html
<div class="page"></div>
```

#### 文書ごとの設定

Markdown ファイルの先頭に設定を書くと、用紙の大きさ、余白、ヘッダーなどを、その文書だけ変えられます。詳しくは [フロントマターで文書ごとに設定する](guide/ja/usage.md#front-matter-keys) を参照してください。

```yaml
---
markdown-pdf:
  format: A5
  orientation: landscape
---
```

### 記法の拡張

コードブロックは highlight.js で色分けされ、`:smile:` のような絵文字のショートコードは絵文字に変換されます。このほか、次の記法が使えます。

#### Checkbox

タスクリストを GitHub と同じようにチェックボックスとして表示します。詳しくは [Checkbox](guide/ja/features.md#checkbox) を参照してください。

```markdown
- [ ] Task A
- [x] Task B
```

![checkbox](guide/images/checkbox.png)

#### Heading IDs

見出しに GitHub 互換の ID が付くので、`[Section](#section)` のようなリンクが出力の中でも使えます。詳しくは [Heading IDs](guide/ja/features.md#heading-ids) を参照してください。

#### Footnotes

GitHub と同じように、`[^1]` で注を書けます。注は文書の末尾に一覧で出力されます。詳しくは [Footnotes](guide/ja/features.md#footnotes) を参照してください。

```markdown
Text with a note[^1].

[^1]: The note.
```

#### Container

`:::` で囲んだ部分を注記や警告のブロックにします。`:::` の後に書いた名前が CSS のクラスになるので、見た目を CSS で整えられます。詳しくは [Container](guide/ja/features.md#container) を参照してください。

```markdown
::: warning
**Warning:** here be dragons
:::
```

![container](guide/images/container.png)

#### Include

別の Markdown ファイルの内容を差し込みます。詳しくは [Include](guide/ja/features.md#include) を参照してください。

```markdown
:[Changelog](CHANGELOG.md)
```

### 図と数式

#### PlantUML

[PlantUML](https://plantuml.com/) で UML 図を描けます。詳しくは [PlantUML](guide/ja/features.md#plantuml) を参照してください。

````markdown
```plantuml
Bob -[#red]> Alice : hello
Alice -[#0000FF]->Bob : ok
```
````

![PlantUML](guide/images/PlantUML.png)

#### Mermaid

[Mermaid](https://mermaid.js.org/) で図を描けます。詳しくは [Mermaid](guide/ja/features.md#mermaid) を参照してください。

````markdown
```mermaid
stateDiagram
    [*] --> First
    state First {
        [*] --> second
        second --> [*]
    }
```
````

![mermaid](guide/images/mermaid.png)

#### Math

LaTeX の数式を書けます。描画には [KaTeX](https://katex.org/) を使い、ネットワーク接続は要りません。詳しくは [Math](guide/ja/features.md#math) を参照してください。

```markdown
Inline: $E = mc^2$

$$\int_0^\infty e^{-x^2}\,dx = \frac{\sqrt{\pi}}{2}$$
```

![math](guide/images/math.png)

## はじめかた

<div>
<a id="使い方"></a><a id="コマンド-パレット"></a><a id="メニュー"></a><a id="自動変換"></a><a id="拡張機能-設定"></a>
</div>

1. VS Code の拡張機能ビューで `Markdown PDF` を検索してインストールします。
1. 保存済みの Markdown ファイルを開きます。
1. `F1` または `Ctrl+Shift+P`（macOS は `Cmd+Shift+P`）を押し、`export` と入力して `Markdown PDF: Export (pdf)` を選びます。
1. Markdown ファイルと同じフォルダに PDF が出来ます。最初の変換は時間がかかることがあります。Google Chrome、Microsoft Edge、Chromium のどれもインストールされていない場合、先に Chromium をダウンロードするためです（[Chromium](#chromium) を参照）。

![usage1](guide/images/usage1.gif)

ほかの使い方:

- **右クリックメニュー**: エディタ、エクスプローラー、Markdown プレビュー(VS Code 1.119 以降)の右クリックメニューにも同じ変換コマンドがあります。詳しくは [メニュー](guide/ja/usage.md#usage-menu) を参照してください。
- **ほかの形式**: `Export (html)`、`Export (png)`、`Export (jpeg)`、`Export (all: pdf, html, png, jpeg)` があります。詳しくは [コマンド](guide/ja/usage.md#usage-commands) を参照してください。
- **保存時の自動変換**: `"markdown-pdf.convertOnSave": true` を設定し、VS Code を再起動します。詳しくは [自動変換](guide/ja/usage.md#usage-auto-convert) を参照してください。
- **設定の変え方**: **ファイル > 基本設定 > 設定**（`Ctrl+,`、macOS は `Cmd+,`）を開き、`markdown-pdf` で検索します。詳しくは [拡張機能 設定](guide/ja/usage.md#usage-extension-settings) と [オプション](guide/ja/options.md) を参照してください。

## Chromium

Markdown PDF は PDF、PNG、JPEG への変換に Chromium ベースのブラウザを使います。[markdown-pdf.executablePath](guide/ja/options.md#markdown-pdfexecutablepath) が設定されていればそのブラウザを、なければインストール済みの Google Chrome、Microsoft Edge、Chromium を使います。どれも見つからない場合は初回の使用時に Chromium をダウンロードし、以降は Chrome Stable の最新版に合わせて更新します。ダウンロードさせたくない場合は [markdown-pdf.chromium.autoDownload](guide/ja/options.md#markdown-pdfchromiumautodownload) を `false` にします。

探す順番、ダウンロード先、プロキシの設定は [Chromium](guide/ja/chromium.md) を参照してください。

## ドキュメント

<div>
<a id="目次"></a><a id="list"></a><a id="basic-syntax-extensions"></a><a id="content-composition"></a><a id="diagrams--math"></a><a id="fenced-code-block"></a><a id="block-markers"></a><a id="sample-files"></a><a id="オプション"></a><a id="list-1"></a>
<a id="save-options"></a><a id="markdown-pdftype"></a><a id="markdown-pdfconvertonsave"></a><a id="markdown-pdfconvertonsaveexclude"></a><a id="markdown-pdfoutputdirectory"></a><a id="markdown-pdfoutputdirectoryrelativepathfile"></a><a id="styles-options"></a><a id="markdown-pdfstyles"></a><a id="markdown-pdfstylesrelativepathfile"></a><a id="markdown-pdfincludedefaultstyles"></a>
<a id="syntax-highlight-options"></a><a id="markdown-pdfhighlight"></a><a id="markdown-pdfhighlightstyle"></a><a id="markdown-options"></a><a id="markdown-pdfbreaks"></a><a id="emoji-options"></a><a id="markdown-pdfemoji"></a><a id="configuration-options"></a><a id="markdown-pdfexecutablepath"></a><a id="markdown-pdfchromiumautodownload"></a>
<a id="common-options"></a><a id="markdown-pdfscale"></a><a id="pdf-options"></a><a id="markdown-pdfdisplayheaderfooter"></a><a id="markdown-pdfheadertemplate"></a><a id="markdown-pdffootertemplate"></a><a id="markdown-pdfprintbackground"></a><a id="markdown-pdforientation"></a><a id="markdown-pdfpageranges"></a><a id="markdown-pdfformat"></a>
<a id="markdown-pdfwidth"></a><a id="markdown-pdfheight"></a><a id="markdown-pdfmargintop"></a><a id="markdown-pdfmarginbottom"></a><a id="markdown-pdfmarginright"></a><a id="markdown-pdfmarginleft"></a><a id="png-jpeg-options"></a><a id="markdown-pdfquality"></a><a id="markdown-pdfclipx"></a><a id="markdown-pdfclipy"></a>
<a id="markdown-pdfclipwidth"></a><a id="markdown-pdfclipheight"></a><a id="markdown-pdfomitbackground"></a><a id="plantuml-options"></a><a id="markdown-pdfplantumlopenmarker"></a><a id="markdown-pdfplantumlclosemarker"></a><a id="markdown-pdfplantumlserver"></a><a id="markdown-it-include-options"></a><a id="markdown-pdfmarkdown-it-includeenable"></a><a id="mermaid-options"></a>
<a id="markdown-pdfmermaidserver"></a><a id="math-options"></a><a id="markdown-pdfmathenabled"></a><a id="markdown-pdfmathkatexmacros"></a><a id="sanitize-options"></a><a id="markdown-pdfsanitize"></a><a id="faq"></a><a id="絵文字-サイズの変更方法は"></a><a id="文字コードの自動判定"></a><a id="出力ディレクトリ"></a>
<a id="見出しのアンカーが変わったのはなぜ"></a><a id="シンタックスハイライトのスタイルが効かなくなったのはなぜ"></a><a id="フロントマターが解析されなくなったのはなぜ"></a><a id="raw-html-がエスケープ除去されるのはなぜ"></a><a id="エクスポート失敗時のトラブルシューティング方法は"></a><a id="chromium-ブラウザはどのように選択されますか"></a><a id="chromium-はどこにダウンロードされますか"></a><a id="既知の問題"></a><a id="markdown-pdfstyles-option"></a>
<a id="why-did-my-heading-anchors-change"></a><a id="why-did-my-syntax-highlight-style-stop-working"></a><a id="why-is-my-front-matter-no-longer-parsed"></a><a id="why-is-my-raw-html-being-escaped-or-removed"></a><a id="how-do-i-troubleshoot-a-failed-export"></a><a id="how-is-the-chromium-browser-selected"></a><a id="where-is-chromium-downloaded"></a>
</div>

以前この README にあった詳しい説明は、ユーザーガイドに移しました。

- [使い方](guide/ja/usage.md): コマンド、右クリックメニュー、自動変換、設定、診断情報の出力
- [機能](guide/ja/features.md): 記法の拡張、図と数式の詳細、サンプルファイル
- [オプション](guide/ja/options.md): `markdown-pdf.*` の全設定
- [スタイル](guide/ja/styling.md): CSS、改ページ、絵文字のサイズ
- [ヘッダーとフッター](guide/ja/headers-footers.md): PDF のヘッダーとフッターのテンプレート
- [Chromium](guide/ja/chromium.md): ブラウザの選ばれ方とダウンロード
- [トラブルシューティング](guide/ja/troubleshooting.md): 変換の失敗、Raw HTML、フォント、PDF ビューア
- [移行](guide/ja/migration.md): v2.x へのアップグレードでの変更点

## [Change Log](CHANGELOG.md)

変更履歴の全文は [CHANGELOG.md](CHANGELOG.md) を参照してください。

## License

MIT


## Sponsor

Markdown PDF が役に立ったら、[GitHub Sponsors](https://github.com/sponsors/yzane) で開発を支援いただけます。


## Special thanks
* [puppeteer/puppeteer](https://github.com/puppeteer/puppeteer)
* [markdown-it/markdown-it](https://github.com/markdown-it/markdown-it)
* [markdown-it/markdown-it-emoji](https://github.com/markdown-it/markdown-it-emoji)
* [HenrikJoreteg/emoji-images](https://github.com/HenrikJoreteg/emoji-images)
* [highlightjs/highlight.js](https://github.com/highlightjs/highlight.js)
* [markdown-it/markdown-it-container](https://github.com/markdown-it/markdown-it-container)
* [markdown-it/markdown-it-footnote](https://github.com/markdown-it/markdown-it-footnote)
* [gmunguia/markdown-it-plantuml](https://github.com/gmunguia/markdown-it-plantuml)
* [mermaid-js/mermaid](https://github.com/mermaid-js/mermaid)
* [KaTeX/KaTeX](https://github.com/KaTeX/KaTeX)
* [microsoft/vscode-markdown-it-katex](https://github.com/microsoft/vscode-markdown-it-katex)
