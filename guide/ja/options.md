# オプション

[English](../en/options.md)

### List

|Category|Option name|[Configuration scope](https://code.visualstudio.com/api/references/contribution-points#Configuration-property-schema)|[Front matter](usage.md#front-matter-keys)|
|:---|:---|:---|:---|
|[Save options](#save-options)|[markdown-pdf.type](#markdown-pdftype)| | |
||[markdown-pdf.convertOnSave](#markdown-pdfconvertonsave)| | |
||[markdown-pdf.convertOnSaveExclude](#markdown-pdfconvertonsaveexclude)| | |
||[markdown-pdf.outputDirectory](#markdown-pdfoutputdirectory)| | |
||[markdown-pdf.outputDirectoryRelativePathFile](#markdown-pdfoutputdirectoryrelativepathfile)| | |
|[Styles options](#styles-options)|[markdown-pdf.styles](#markdown-pdfstyles)| |✓ (depends on sanitize)|
||[markdown-pdf.stylesRelativePathFile](#markdown-pdfstylesrelativepathfile)| |✓ (depends on sanitize)|
||[markdown-pdf.stylesInline](#markdown-pdfstylesinline)| |✓|
||[markdown-pdf.includeDefaultStyles](#markdown-pdfincludedefaultstyles)| |✓|
|[Syntax highlight options](#syntax-highlight-options)|[markdown-pdf.highlight](#markdown-pdfhighlight)| |✓|
||[markdown-pdf.highlightStyle](#markdown-pdfhighlightstyle)| |✓|
|[Markdown options](#markdown-options)|[markdown-pdf.breaks](#markdown-pdfbreaks)| |✓|
|[Emoji options](#emoji-options)|[markdown-pdf.emoji](#markdown-pdfemoji)| |✓|
|[Configuration options](#configuration-options)|[markdown-pdf.executablePath](#markdown-pdfexecutablepath)| | |
||[markdown-pdf.chromium.autoDownload](#markdown-pdfchromiumautodownload)| | |
||[markdown-pdf.StatusbarMessageTimeout](#markdown-pdfstatusbarmessagetimeout)| | |
|[Common Options](#common-options)|[markdown-pdf.scale](#markdown-pdfscale)| |✓|
|[HTML options](#html-options)|[markdown-pdf.embedImages](#markdown-pdfembedimages)| |✓ (only false)|
|[PDF options](#pdf-options)|[markdown-pdf.displayHeaderFooter](#markdown-pdfdisplayheaderfooter)|resource|✓|
||[markdown-pdf.headerTemplate](#markdown-pdfheadertemplate)|resource|✓|
||[markdown-pdf.footerTemplate](#markdown-pdffootertemplate)|resource|✓|
||[markdown-pdf.printBackground](#markdown-pdfprintbackground)|resource|✓|
||[markdown-pdf.orientation](#markdown-pdforientation)|resource|✓|
||[markdown-pdf.pageRanges](#markdown-pdfpageranges)|resource|✓|
||[markdown-pdf.format](#markdown-pdfformat)|resource|✓|
||[markdown-pdf.width](#markdown-pdfwidth)|resource|✓|
||[markdown-pdf.height](#markdown-pdfheight)|resource|✓|
||[markdown-pdf.margin.top](#markdown-pdfmargintop)|resource|✓|
||[markdown-pdf.margin.bottom](#markdown-pdfmarginbottom)|resource|✓|
||[markdown-pdf.margin.right](#markdown-pdfmarginright)|resource|✓|
||[markdown-pdf.margin.left](#markdown-pdfmarginleft)|resource|✓|
|[PNG JPEG options](#png-jpeg-options)|[markdown-pdf.quality](#markdown-pdfquality)| |✓|
||[markdown-pdf.clip.x](#markdown-pdfclipx)| |✓|
||[markdown-pdf.clip.y](#markdown-pdfclipy)| |✓|
||[markdown-pdf.clip.width](#markdown-pdfclipwidth)| |✓|
||[markdown-pdf.clip.height](#markdown-pdfclipheight)| |✓|
||[markdown-pdf.omitBackground](#markdown-pdfomitbackground)| |✓|
|[PlantUML options](#plantuml-options)|[markdown-pdf.plantumlOpenMarker](#markdown-pdfplantumlopenmarker)| |✓|
||[markdown-pdf.plantumlCloseMarker](#markdown-pdfplantumlclosemarker)| |✓|
||[markdown-pdf.plantumlServer](#markdown-pdfplantumlserver)| | |
|[markdown-it-include options](#markdown-it-include-options)|[markdown-pdf.markdown-it-include.enable](#markdown-pdfmarkdown-it-includeenable)| |✓ (only false)|
||[markdown-pdf.markdown-it-include.additionalFolders](#markdown-pdfmarkdown-it-includeadditionalfolders)|machine| |
|[mermaid options](#mermaid-options)|[markdown-pdf.mermaidServer](#markdown-pdfmermaidserver)| | |
|[math options](#math-options)|[markdown-pdf.math.enabled](#markdown-pdfmathenabled)| |✓|
||[markdown-pdf.math.katex.macros](#markdown-pdfmathkatexmacros)| |✓|
|[Sanitize options](#sanitize-options)|[markdown-pdf.sanitize](#markdown-pdfsanitize)| | |

### Save options

#### `markdown-pdf.type`
  - 出力フォーマット: pdf, html, png, jpeg
  - 複数の出力フォーマットをサポート
  - Default: pdf

```javascript
"markdown-pdf.type": [
  "pdf",
  "html",
  "png",
  "jpeg"
],
```

#### `markdown-pdf.convertOnSave`
  - 保存時の自動変換を有効にします
  - boolean. Default: false
  - 設定の反映には、Visual Studio Code の再起動が必要です

#### `markdown-pdf.convertOnSaveExclude`
  - `markdown-pdf.convertOnSave` で書き出さないファイルを、正規表現のリストで指定します
  - ファイル名だけと照合します。フォルダ名は対象になりません
  - 全ての `\` は `\\` と記述する必要があります

```javascript
"markdown-pdf.convertOnSaveExclude": [
  "^work",
  "work.md$",
  "work|test",
  "[0-9][0-9][0-9][0-9]-work",
  "\\.draft\\.md$"
],
```

#### `markdown-pdf.outputDirectory`
  - 出力ディレクトリを指定します
  - 全ての `\` は `\\` と記述する必要があります (Windows)

```javascript
"markdown-pdf.outputDirectory": "C:\\work\\output",
```

  - 相対パス
    - `Markdownファイル` を開いた場合、ファイルからの相対パスとして解釈されます
    - `フォルダ` を開いた場合、ルートフォルダからの相対パスとして解釈されます
    - `ワークスペース` を開いた場合、それぞれのルートフォルダからの相対パスとして解釈されます
      - [マルチルート ワークスペース](https://code.visualstudio.com/docs/editor/multi-root-workspaces) を参照してください

```javascript
"markdown-pdf.outputDirectory": "output",
```

  - 相対パス (ホームディレクトリ)
    - パスが `~` で始まっている場合、ホームディレクトリからの相対パスとして解釈されます

```javascript
"markdown-pdf.outputDirectory": "~/output",
```

  - `相対パス`でディレクトリを設定した場合、ディレクトリが存在しなければ作成されます
  - `絶対パス`でディレクトリを設定した場合、ディレクトリが存在しなければエラーになります

#### `markdown-pdf.outputDirectoryRelativePathFile`
  - `markdown-pdf.outputDirectoryRelativePathFile` オプションが `true` に設定されている場合、[markdown-pdf.outputDirectory](#markdown-pdfoutputdirectory) で設定した相対パスは、ファイルからの相対パスとして解釈されます
  - フォルダやワークスペースからの相対パスを避けたい場合に使うことが出来ます
  - boolean. Default: false

### Styles options

#### `markdown-pdf.styles`
  - 使用するスタイルシートを、ローカルのパスまたは `https://` で始まる URL で指定します
  - ファイルが存在しない場合、スキップされます
  - 相対パスの基準、`~` や絶対パスの書き方は、[markdown-pdf.styles のパス](styling.md#styles-path) を参照してください

```javascript
"markdown-pdf.styles": [
  "css/markdown-pdf.css",
  "https://xxx/markdown-pdf.css"
],
```

#### `markdown-pdf.stylesRelativePathFile`
  - `markdown-pdf.stylesRelativePathFile` オプションが `true` に設定されている場合、[markdown-pdf.styles](#markdown-pdfstyles) で設定した相対パスは、ファイルからの相対パスとして解釈されます
  - 既定の `false` では、相対パスは Markdown ファイルを含むワークスペースフォルダが基準になり、ファイルが開いたフォルダの中にないときだけ Markdown ファイルが基準になります。[markdown-pdf.styles のパス](styling.md#styles-path) を参照してください
  - フォルダやワークスペースからの相対パスを避けたい場合に使うことが出来ます
  - boolean. Default: false

#### `markdown-pdf.stylesInline`
  - `true` に設定すると、[markdown-pdf.styles](#markdown-pdfstyles) に指定したローカルのスタイルシートを、リンクではなく内容ごと出力に埋め込みます
  - 出力した HTML を、スタイルシートを付けずに共有または移動するときに使います。埋め込まれないものは、[スタイルシートを出力に埋め込む](styling.md#styles-inline) を参照してください
  - boolean. Default: false

#### `markdown-pdf.includeDefaultStyles`
  - デフォルトのスタイルシート(VSCode, markdown-pdf)を有効にします
  - boolean. Default: true

### Syntax highlight options

#### `markdown-pdf.highlight`
  - Syntax highlighting を有効にします
  - boolean. Default: true

#### `markdown-pdf.highlightStyle`
  - 現在の `highlight.js` のスタイルファイル名を指定します。例: `github.css`, `monokai.css`, `base16/solarized-dark.css`
  - [ファイル名のリスト](https://github.com/highlightjs/highlight.js/tree/11.11.1/src/styles)
  - [highlight.js demo](https://highlightjs.org/demo)
  - PDF と HTML で配色を変えるには、[PDF と HTML でコードの色を変える](styling.md#code-colors-by-format) を参照してください

```javascript
"markdown-pdf.highlightStyle": "github.css",
```

### Markdown options

#### `markdown-pdf.breaks`
  - 改行を有効にします
  - boolean. Default: false

### Emoji options

#### `markdown-pdf.emoji`
  - 絵文字を有効にします [EMOJI CHEAT SHEET](https://www.webfx.com/tools/emoji-cheat-sheet/)
  - boolean. Default: true

### Configuration options

#### `markdown-pdf.executablePath`
  - Markdown PDF が通常選ぶブラウザの代わりに実行する Google Chrome / Microsoft Edge / Chromium のパスを指定します
  - この設定がインストール済みブラウザの検出や管理済み Chromium のダウンロードとどう連携するかは、[How is the Chromium browser selected?](chromium.md#how-is-the-chromium-browser-selected) を参照してください
  - 全ての `\` は `\\` と記述する必要があります (Windows)
  - この設定はエクスポートのたびに読み込まれるため、変更は Visual Studio Code を再起動しなくても次のエクスポートから反映されます

```javascript
"markdown-pdf.executablePath": "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe"
```

#### `markdown-pdf.chromium.autoDownload`
  - インストール済みブラウザが見つからないとき、管理済み Chromium を自動ダウンロードするかを指定します
  - boolean. Default: true
  - `false` の場合、Markdown PDF は Chromium を自動ダウンロードせず、[markdown-pdf.executablePath](#markdown-pdfexecutablepath)、インストール済みの Google Chrome / Microsoft Edge / Chromium、または以前にダウンロード済みでキャッシュに残っている Chromium のみを使用します。どれも見つからない場合、エクスポートはエラーになります。
  - 完全な解決順序は [How is the Chromium browser selected?](chromium.md#how-is-the-chromium-browser-selected) を参照してください

```javascript
"markdown-pdf.chromium.autoDownload": true
```

#### `markdown-pdf.StatusbarMessageTimeout`
  - ステータスバーのメッセージ (出力したファイル名など) を表示する時間をミリ秒で指定します
  - number. Default: 10000

```javascript
"markdown-pdf.StatusbarMessageTimeout": 10000
```

### Common Options

#### `markdown-pdf.scale`
  - ページレンダリングのスケール。PDF 出力にのみ適用されます
  - number. Default: 1

```javascript
"markdown-pdf.scale": 1
```

### HTML options

#### `markdown-pdf.embedImages`
  - `true` に設定すると、文書内のローカル画像を、リンクではなく内容ごと出力した HTML ファイルに埋め込みます
  - HTML 出力のみ対象です
  - 出力した HTML を共有または移動するときに使います。埋め込まれないものは、[HTML を画像ごと共有する](usage.md#embed-images) を参照してください
  - 信頼できない文書では有効にしないでください。文書が参照している画像ファイルがコンピューター上にあると、HTML ファイルにコピーされます
  - boolean. Default: false

### PDF options

  - pdf only. [puppeteer page.pdf options](https://github.com/puppeteer/puppeteer/blob/main/docs/api/puppeteer.pdfoptions.md)

#### `markdown-pdf.displayHeaderFooter`
  - ヘッダーとフッター表示を有効にします
  - boolean. Default: true
  - このオプションを有効にすると、ヘッダーとフッターが両方表示されます
  - 片方だけを表示したい場合は、表示しない側のテンプレートに空文字 `""` を指定します。[ヘッダーだけ、またはフッターだけを消す](headers-footers.md#hide-header-or-footer) を参照してください
  - テンプレートでの CSS、画像、リンク、レイアウトの指定方法は、[PDF のヘッダー・フッターのスタイルと画像](headers-footers.md#header-footer-styles-and-images)と[ヘッダー・フッターのレシピ](headers-footers.md#header-footer-recipes)を参照してください
  - ヘッダー非表示
    ```javascript
    "markdown-pdf.headerTemplate": "",
    ```
  - フッター非表示
    ```javascript
    "markdown-pdf.footerTemplate": "",
    ```

#### `markdown-pdf.headerTemplate`
  - ヘッダーを出力する為のHTMLテンプレートを指定します
  - このオプションを使用するには、`markdown-pdf.displayHeaderFooter` を `true` に設定する必要があります。
  - CSS や画像の指定方法は、[PDF のヘッダー・フッターのスタイルと画像](headers-footers.md#header-footer-styles-and-images)を参照してください。
  - `<span class='date'></span>` : 日付。フォーマットは環境に依存します
  - `<span class='title'></span>` : Markdown ファイル名
  - `<span class='url'></span>` : Markdown フルパスファイル名
  - `<span class='pageNumber'></span>` : 現在のページ番号
  - `<span class='totalPages'></span>` : ドキュメントの総ページ数
  - `%%ISO-DATETIME%%` : 現在の日付と時刻 (UTC)。ISOベース フォーマット (`YYYY-MM-DD hh:mm:ss`)
  - `%%ISO-DATE%%` : 現在の日付 (UTC)。ISOベース フォーマット (`YYYY-MM-DD`)
  - `%%ISO-TIME%%` : 現在の時刻 (UTC)。ISOベース フォーマット (`hh:mm:ss`)
  - `%%LOCAL-DATETIME%%` : お使いのタイムゾーンでの現在の日付と時刻 (`YYYY-MM-DD hh:mm:ss`)
  - `%%LOCAL-DATE%%` : お使いのタイムゾーンでの現在の日付 (`YYYY-MM-DD`)
  - `%%LOCAL-TIME%%` : お使いのタイムゾーンでの現在の時刻 (`hh:mm:ss`)
  - `%%LOCAL-DATE:形式%%` / `%%LOCAL-TIME:形式%%` : 同じ日付や時刻を、指定した形式で出力します。たとえば2026年1月5日の9時5分に `%%LOCAL-DATE:DD/MM/YYYY%% %%LOCAL-TIME:hh:mm%%` と書くと、`05/01/2026 09:05` と出力されます
    - 日付: `YYYY` (年)、`MM` / `M` (月)、`DD` / `D` (日)。時刻: `hh` / `h` (時、24時間表記)、`mm` / `m` (分)、`ss` / `s` (秒)。2文字で書くと、1桁の値の前に0を付けます。大文字と小文字は区別しません。そのため `mm` は、`LOCAL-DATE` では常に月、`LOCAL-TIME` では常に分になります
    - それ以外の文字は、`MMM` や `YY` のような対応していない書き方も含めて、そのまま出力します。ひと続きの英字は、全体がそのプレースホルダーで使える書き方だけでできているときに置き換えます。たとえば `LOCAL-TIME` では、`hhmm` や1文字の `h` は置き換え、`hhmmJST` は置き換えません。置き換えられる文字をそのまま出力したいときや、値のすぐ隣に英字を置きたいときは、プレースホルダーの外に書いてください。たとえば `%%LOCAL-TIME:hh%%h%%LOCAL-TIME:mm%%` は `09h05` と出力されます
    - 月の名前、曜日、AM/PM には対応していません
    - 形式に `%`、`<`、`>` は使えません。HTML タグはプレースホルダーの外に書いてください: `<b>%%LOCAL-DATE:DD/MM/YYYY%%</b>`。`&#x2D;` のような16進の文字参照も、中の英字が置き換わることがあるので、外に書いてください
    - `%%LOCAL-DATETIME%%` には形式を指定できません。上の例のように、日付と時刻を並べて書いてください
    - WSL、SSH、Dev Containers では、接続先の環境のタイムゾーンを使います
  - `%%ISO-...%%` はパソコンのタイムゾーンではなく協定世界時 (UTC) で出力します。たとえば日本時間の午前9時より前は、前日の日付になります。現地の日時を表示するには `%%LOCAL-...%%` を使ってください
  - Default (version1.5.0以降): Markdown ファイル名 と 日付を `%%ISO-DATE%%` で表示します
    ```javascript
    "markdown-pdf.headerTemplate": "<div style=\"font-size: 9px; margin-left: 1cm;\"> <span class='title'></span></div> <div style=\"font-size: 9px; margin-left: auto; margin-right: 1cm; \">%%ISO-DATE%%</div>",
    ```
  - Default (version1.4.4以前): Markdown ファイル名 と 日付を `<span class='date'></span>` で表示します
    ```javascript
    "markdown-pdf.headerTemplate": "<div style=\"font-size: 9px; margin-left: 1cm;\"> <span class='title'></span></div> <div style=\"font-size: 9px; margin-left: auto; margin-right: 1cm; \"> <span class='date'></span></div>",
    ```

#### `markdown-pdf.footerTemplate`
  - フッターを出力する為のHTMLテンプレートを指定します
  - 詳細は、[markdown-pdf.headerTemplate](#markdown-pdfheadertemplate) を参照してください
  - Default: {現在のページ番号} / {ドキュメントの総ページ数} を表示します
    ```javascript
    "markdown-pdf.footerTemplate": "<div style=\"font-size: 9px; margin: 0 auto;\"> <span class='pageNumber'></span> / <span class='totalPages'></span></div>",
    ```

#### `markdown-pdf.printBackground`
  - 背景のグラフィックを出力
  - boolean. Default: true

#### `markdown-pdf.orientation`
  - ページの向き
  - portrait(縦向き) or landscape(横向き)
  - Default: portrait

#### `markdown-pdf.pageRanges`
  - 出力するページ範囲 例) '1-5, 8, 11-13'
  - Default: 全ページ

```javascript
"markdown-pdf.pageRanges": "1,4-",
```

#### `markdown-pdf.format`
  - 用紙のフォーマット
  - Letter, Legal, Tabloid, Ledger, A0, A1, A2, A3, A4, A5, A6
  - Default: A4

```javascript
"markdown-pdf.format": "A4",
```

#### `markdown-pdf.width`
#### `markdown-pdf.height`
  - 用紙の幅/高さ、 単位(mm, cm, in, px)
  - 幅と高さの両方を指定してください
  - このオプションが指定されている場合、markdown-pdf.format オプションより優先されます

```javascript
"markdown-pdf.width": "10cm",
"markdown-pdf.height": "20cm",
```

#### `markdown-pdf.margin.top`
#### `markdown-pdf.margin.bottom`
#### `markdown-pdf.margin.right`
#### `markdown-pdf.margin.left`
  - 用紙の余白、単位(mm, cm, in, px)

```javascript
"markdown-pdf.margin.top": "1.5cm",
"markdown-pdf.margin.bottom": "1cm",
"markdown-pdf.margin.right": "1cm",
"markdown-pdf.margin.left": "1cm",
```

### PNG, JPEG options

  - png and jpeg only. [puppeteer page.screenshot options](https://github.com/puppeteer/puppeteer/blob/main/docs/api/puppeteer.screenshotoptions.md)

#### `markdown-pdf.quality`
  - jpeg only. イメージの品質を 0-100 の範囲で指定します。 png では無効です。

```javascript
"markdown-pdf.quality": 100,
```

#### `markdown-pdf.clip.x`
#### `markdown-pdf.clip.y`
#### `markdown-pdf.clip.width`
#### `markdown-pdf.clip.height`
  - ページの切り抜き領域を指定します
  - 4つの値をすべて指定してください。1つでも足りないと、ページ全体が出力されます
  - number

```javascript
// 切り抜き領域のX軸の基点を指定します。ページの左上が原点です。
"markdown-pdf.clip.x": 0,

// 切り抜き領域のY軸の基点を指定します。ページの左上が原点です。
"markdown-pdf.clip.y": 0,

// 切り抜き領域の幅を指定します
"markdown-pdf.clip.width": 1000,

// 切り抜き領域の高さを指定します
"markdown-pdf.clip.height": 1000,
```

#### `markdown-pdf.omitBackground`
  - デフォルトの白い背景ではなく、透過によるスクリーンショットのキャプチャーを有効にします
  - boolean. Default: false

### PlantUML options

#### `markdown-pdf.plantumlOpenMarker`
  - `@startuml` / `@enduml` ブロックマーカー記法で使用する開始区切り文字です。別の開始マーカーを使いたい場合に変更します。
  - Default: @startuml

#### `markdown-pdf.plantumlCloseMarker`
  - `@startuml` / `@enduml` ブロックマーカー記法で使用する終了区切り文字です。別の終了マーカーを使いたい場合に変更します。
  - Default: @enduml

#### `markdown-pdf.plantumlServer`
  - Plantuml server. e.g. http://localhost:8080
  - Default: http://www.plantuml.com/plantuml
  - 例えば、PlantUMLサーバをローカルで実行するには次のようにします [#139](https://github.com/yzane/vscode-markdown-pdf/issues/139) :
    ```
    docker run -d -p 8080:8080 plantuml/plantuml-server:jetty
    ```
    [plantuml/plantuml-server - Docker Hub](https://hub.docker.com/r/plantuml/plantuml-server/)

### markdown-it-include options

#### `markdown-pdf.markdown-it-include.enable`
  - markdown-it-include を有効にします
  - boolean. Default: true

#### `markdown-pdf.markdown-it-include.additionalFolders`
  - ワークスペースのフォルダの外で、include を許可するフォルダを指定します
  - 絶対パスか、`~/` で始まるパスで指定してください
  - この設定はユーザー設定とリモート設定でのみ有効です。ワークスペースの設定では指定できません
  - この形式で書かれた、存在するフォルダ以外の項目は無視され、ログに記録されます
  - array of strings. Default: []

```javascript
"markdown-pdf.markdown-it-include.additionalFolders": [
  "~/shared-notes"
],
```

### mermaid options

#### `markdown-pdf.mermaidServer`
  - mermaid server
  - Default: https://unpkg.com/mermaid/dist/mermaid.min.js
  - 既定の URL は常に最新の Mermaid を読み込みます。バージョンを固定する方法は [Mermaid のバージョンと対応する図](features.md#mermaid-version) を参照してください

### math options

#### `markdown-pdf.math.enabled`
  - `$…$`, `$$…$$`, `\(…\)`, `\[…\]`, ` ```math ` フェンスドコードブロックを KaTeX で数式としてレンダリングするかを切り替えます。
  - VS Code 標準の Markdown プレビューの挙動と一致します。
  - `false` に設定すると、`$…$` と `$$…$$` は文字のまま、` ```math ` は通常のコードブロックとして出力されます。`\(` と `\[` は Markdown の規則に従うため、`(` と `[` として出力されます（`$X$` のようなプレースホルダが文書内にあり、数式として解釈されてほしくない場合に使用）。
  - 単一ドキュメントだけ数式を無効化したい場合は、該当箇所の `$` を `\$` にエスケープするか、YAML フロントマターで設定を上書きします:

    ```yaml
    ---
    math:
      enabled: false
    ---
    ```
  - boolean. Default: true

#### `markdown-pdf.math.katex.macros`
  - KaTeX レンダラーに渡す、ユーザー定義の [KaTeX マクロ](https://katex.org/docs/options.html)。
  - 例: `{ "\\RR": "\\mathbb{R}" }`
  - ドキュメントごとのマクロは YAML フロントマターで指定できます。この設定のマクロに追加され、同じ名前があればフロントマター側が優先されます:

    ```yaml
    ---
    math:
      katex:
        macros:
          "\\RR": "\\mathbb{R}"
    ---
    ```
  - Default: {}

### Sanitize options

#### `markdown-pdf.sanitize`
  - Markdown 内の Raw HTML のサニタイズモード
  - `"gfm"`: GFM の禁止タグ、`<object>` / `<embed>` / `<link>` のタグ、および危険な属性を除去（既定）
  - `"gfm-allow-style"`: `"gfm"` と同様、ただし `<style>` 要素と `<link>` 要素は残す
  - `"none"`: サニタイズ無効（従来の動作、非推奨）
  - Default: `"gfm"`

```javascript
"markdown-pdf.sanitize": "gfm",
```
