# 使い方

[English](../en/usage.md)

<a id="usage-commands"></a>

## コマンド

[コマンド パレット](#usage-command-palette) または [右クリックメニュー](#usage-menu) から以下のコマンドを実行します。どちらからでも同じエクスポートのコマンドを使えます。

VS Code 1.119 以降では、`Ctrl+Shift+V`(macOS: `Cmd+Shift+V`)で Markdown プレビューを表示しているタブでも実行できます。プレビューの文書がエクスポートされます。

| コマンド | 出力 |
|---|---|
| `Markdown PDF: Export (settings.json)` | [markdown-pdf.type](options.md#markdown-pdftype) で指定した形式 (既定: pdf) |
| `Markdown PDF: Export (pdf)` | pdf |
| `Markdown PDF: Export (html)` | html |
| `Markdown PDF: Export (png)` | png |
| `Markdown PDF: Export (jpeg)` | jpeg |
| `Markdown PDF: Export (all: pdf, html, png, jpeg)` | pdf、html、png、jpeg のすべて |

`Markdown PDF: Output Diagnostics` はコマンド パレットからのみ実行できます。[診断情報の出力](#usage-output-diagnostics) を参照してください。

<a id="usage-command-palette"></a>

### コマンド パレット

1. Markdown ファイルを開きます
1. `F1` キーを押すか、`Ctrl+Shift+P` キー (macOS: `Cmd+Shift+P`) を入力します
1. `export` と入力し、[コマンド](#usage-commands) のいずれかを選択します

![usage1](../images/usage1.gif)

<a id="usage-menu"></a>

### メニュー

1. 次のどこかで右クリックします
   - Markdown ファイルのエディタ
   - エクスプローラーの Markdown ファイル。ファイルを開いておく必要はありません。複数のファイルを変換するには、先に選択してから、その中の Markdown ファイルを右クリックします。1つずつ順に変換します。Markdown でない項目は飛ばし、変換に失敗したファイルがあるとそこで止まります
   - VS Code 1.119 以降で、`Ctrl+Shift+V`(macOS: `Cmd+Shift+V`)で開いた Markdown プレビュー。横に表示したプレビューでは使えません
1. **Markdown PDF** を開き、[コマンド](#usage-commands) のいずれかを選択します。このメニューでは、名前の `Markdown PDF:` の部分は表示されません

[markdown-pdf.outputDirectory](options.md#markdown-pdfoutputdirectory) の設定で、別のフォルダにある同じ名前のファイルが1つのフォルダに出力される場合は、最後のファイルだけが残ります。

![usage2](../images/usage2.gif)

<a id="usage-output-diagnostics"></a>

## 診断情報の出力

不具合報告用の環境情報を収集するには、コマンド パレットから `Markdown PDF: Output Diagnostics` を実行します。拡張のバージョン、VS Code / OS 情報、Chromium のパス、関連設定が **Markdown PDF** 出力チャネルに出力されます。[エクスポート失敗時のトラブルシューティング方法は？](troubleshooting.md#how-do-i-troubleshoot-a-failed-export) を参照してください。

<a id="usage-auto-convert"></a>

## 自動変換

1. 設定で `"markdown-pdf.convertOnSave": true` を指定します ([拡張機能 設定](#usage-extension-settings) を参照)
1. Visual Studio Code を再起動します。この設定は拡張機能の起動時にだけ読み込まれます
1. Markdown ファイルを開きます
1. ファイルを保存するたびに、[markdown-pdf.type](options.md#markdown-pdftype) で指定した形式に自動で変換されます

自動変換から除外するファイルは [markdown-pdf.convertOnSaveExclude](options.md#markdown-pdfconvertonsaveexclude) で指定します。

<a id="usage-extension-settings"></a>

## 拡張機能 設定

Markdown PDF の設定は `markdown-pdf.` で始まります。すべての設定は [オプション](options.md) を参照してください。[Visual Studio Code User and Workspace Settings](https://code.visualstudio.com/docs/configure/settings) も参照してください。

- **設定エディタ**: メニューから **ファイル > 基本設定 > 設定** を選択し (`Ctrl+,`、macOS: `Cmd+,`)、検索欄に `markdown-pdf` と入力します。
- **settings.json**: コマンド パレットから `Preferences: Open User Settings (JSON)` (または `Preferences: Open Workspace Settings (JSON)`) を実行し、`markdown-pdf.*` の設定を追加します。

<a id="front-matter-keys"></a>

## フロントマターで文書ごとに設定する

1つの文書だけ設定を変えるには、Markdown ファイルの先頭に YAML フロントマターを置き、`markdown-pdf:` の下に設定を書きます。

``` yaml
---
markdown-pdf:
  format: A5
  orientation: landscape
  margin:
    top: 2cm
  headerTemplate: ""
---
```

この文書は、A5 の横向きの用紙に、上の余白を 2 cm にして、ヘッダーなしで出力されます。そのほかは VS Code の設定に従います。

キーは、設定名から `markdown-pdf.` を除いた名前です。`margin.top` のように `.` を含むものは、上の例のように入れ子にするか、`margin.top: 2cm` のように1行で書きます。

**使える設定**

[オプションの一覧](options.md#list)の「Front matter」の列で確認できます。

| 印 | 意味 |
|---|---|
| ✓ | 使えます |
| ✓ (only false) | `false` を書いて無効にすることだけできます。文書が、コンピューター上のファイルの読み込みを自分に許可することはできません |
| ✓ (depends on sanitize) | VS Code の設定で [markdown-pdf.sanitize](options.md#markdown-pdfsanitize) が `"gfm-allow-style"` か `"none"` のときだけ使えます。下の「スタイルシート」を参照してください |
| (空欄) | 使えません。文書ではなく、コンピューターや VS Code に関する設定です。たとえば、人から受け取った文書が、プログラムを起動したり、ファイルの出力先を決めたりできないようにしています |

それ以外の設定は settings.json に書いてください。プロジェクトごとに値を変えたい場合は、そのフォルダのワークスペース設定（`.vscode/settings.json`）に書きます。ただし [markdown-pdf.markdown-it-include.additionalFolders](options.md#markdown-pdfmarkdown-it-includeadditionalfolders) は、ユーザー設定とリモート設定でのみ有効です。

**どの値が使われるか**

`markdown-pdf:` の下に書いた設定は、VS Code の同じ設定より優先されます。優先順位は設定ごとに決まります。`margin.top` だけを書いた場合、ほかの余白は VS Code の設定に従います。

**空の値**

- `headerTemplate:` のように、コロンの後に何も書かない場合は、書いていないのと同じです。VS Code の設定が使われます。
- `headerTemplate: ""` と書くと、VS Code の設定に書いた場合と同じように、ヘッダーが消えます。
- 既定値が `""` の設定では、`""` と書くと、VS Code の設定の値が取り消されます。`pageRanges: ""` と書くとすべてのページが出力され、`width: ""` と書くと `width` と `height` の両方が使われなくなります。`format`、`orientation`、`scale`、`quality` のように必ず値が要る設定では、`""` は受け付けられません。

**用紙の大きさ**

`format` か、`width` と `height` の両方を書いてください。`width` と `height` の片方だけを書いた場合は、無視されます。`format` を書くと、VS Code の設定の `width` と `height` は使われません。

**スタイルシート**

`styles` と `stylesRelativePathFile` が使えるかどうかは、`markdown-pdf.sanitize` で決まります。既定の `"gfm"` では、文書が独自の CSS を持ち込めないためです。`styles` には、`https://` か `http://` の URL、または `.css` で終わるパスを、リストで書きます。`\\server\share\report.css` のような、別のコンピューター上のパスは使えません。VS Code の設定のリストは使われず、このリストに置き換わります。

``` yaml
---
markdown-pdf:
  styles:
    - css/report.css
---
```

`stylesInline` が `true` のとき、フロントマターに `styles`、`stylesRelativePathFile`、`stylesInline` のどれかを書いていると、実際のファイル名が `.css` で終わらないスタイルシートと、`@import` を含むスタイルシートは、出力に埋め込まれません。リンクのままになり、「Markdown PDF」出力チャンネルに警告が記録されます。

相対パスの基準は、設定に書いた場合と同じです。[markdown-pdf.styles のパス](styling.md#styles-path) を参照してください。

**`markdown-pdf:` なしでも使える設定**

`breaks`、`emoji`、`plantumlOpenMarker`、`plantumlCloseMarker`、`math.enabled`、`math.katex.macros` は、フロントマターに直接書くこともできます。この場合、`math` は入れ子にして書いてください。

``` yaml
---
breaks: true
math:
  enabled: true
  katex:
    macros:
      "\\RR": "\\mathbb{R}"
---
```

両方に書いた場合は、`markdown-pdf:` の下の値が使われます。マクロは、両方に書いたものが合わせて使われます。

**設定が無視された場合**

使えない設定や、受け付けられない値は無視され、エクスポートは続行されます。手動エクスポートでは通知が表示されるので、**Show Details** を押して、無視された設定と理由を確認してください。[自動変換](#usage-auto-convert)の場合、理由は **Markdown PDF** 出力チャネルにだけ記録されます。詳しくは [フロントマターの設定が効かないのはなぜ？](troubleshooting.md#front-matter-ignored) を参照してください。

<a id="auto-guess-encoding"></a>

## 文字コードの自動判定

Visual Studio Code の `files.autoGuessEncoding` オプションを使うと、文字コードが自動判定されるので便利です。

```javascript
"files.autoGuessEncoding": true,
```

<a id="usage-output-directory"></a>

## 出力ディレクトリ

常に Markdown ファイルからの相対パスのディレクトリに出力するには、[markdown-pdf.outputDirectory](options.md#markdown-pdfoutputdirectory) を指定し、[markdown-pdf.outputDirectoryRelativePathFile](options.md#markdown-pdfoutputdirectoryrelativepathfile) を `true` にします。

例えば、Markdown ファイルと同じディレクトリの "output"ディレクトリに出力する場合、次のように設定してください。

```javascript
"markdown-pdf.outputDirectory" : "output",
"markdown-pdf.outputDirectoryRelativePathFile": true,
```

<a id="image-paths"></a>

## 画像のパス

`![](images/photo.png)` のような相対パスは、文書のフォルダが基準です。

`![](/images/photo.png)` や `<img src="/images/photo.png">` のように `/` で始まるパスは、VS Code のプレビューと同じく、文書が入っているワークスペースのフォルダが基準です。複数のフォルダを開いているときは、文書が入っているフォルダだけを使います。

そこに画像がない場合や、文書が開いているフォルダに入っていない場合は、書かれたままのパスを使います。`/home/user/photo.png` のような、コンピューター上の絶対パスになります（Windows では、文書と同じドライブの中を探します。画像を埋め込まない HTML 出力では、HTML ファイルと同じドライブです）。

- **Include したファイルの中**: どちらのパスも、Include したファイルではなく、エクスポートする文書のフォルダとワークスペースのフォルダが基準です。そのため、`/` で始まるパスは、どのファイルに書いても同じ画像を指します。
- **HTML 出力**: 画像がワークスペースのフォルダにあれば、`/` で始まるパスは `../images/photo.png` のような相対パスで書き出されます。ほかの相対パスと同じく、HTML ファイルだけを移すと画像が表示されなくなります。これを避けるには、[画像を埋め込んで](#embed-images)ください。
- **リンク**: `[text](/docs/page.md)` などのリンクは変わりません。

<a id="embed-images"></a>

## HTML を画像ごと共有する

既定では、出力した HTML は文書内の画像をリンクで参照します。そのため、HTML を人に送ったり、別の場所に移したり、[markdown-pdf.outputDirectory](options.md#markdown-pdfoutputdirectory) で別のフォルダに出力したりすると、画像が表示されなくなります。

[markdown-pdf.embedImages](options.md#markdown-pdfembedimages) を `true` にすると、コンピューター上の画像が HTML ファイルに埋め込まれます。独自のスタイルシートを使っている場合は、[markdown-pdf.stylesInline](styling.md#styles-inline) も有効にしてください。

```json
{
  "markdown-pdf.embedImages": true,
  "markdown-pdf.stylesInline": true
}
```

`![](image.png)` と `<img src="image.png">` のどちらで書いた画像も埋め込まれます。文書のフォルダの外にある画像も対象です。対応しているファイル形式は PNG、JPEG、GIF、SVG、WebP、BMP、AVIF、ICO です。

次のものは埋め込まれません。

- **Web 上の画像**、PlantUML の図、Mermaid のライブラリ: HTML を開いたときにインターネットから読み込まれます。
- **`srcset` の画像**（`<picture>` 要素の中など）: ブラウザが埋め込んだ画像の代わりにこちらを選び、画像が壊れて表示されることがあります。
- **CSS から `url(...)` で参照している画像**
- **ほかの HTML 要素の画像**（インラインの `<svg>` の中や、`<video>` の `poster` など）: 通知も表示されません。
- **SVG ファイルの一部**（`icons.svg#home` など）
- **10 MB を超えるファイル**と、合計が 100 MB を超えることになる画像
- **別のコンピューター上の画像**（`\\server\share\image.png` のようなパス）: 文書が同じ共有フォルダにある場合は埋め込まれます。その場合は、文書からの相対パスで書いてください。

ファイルが見つからない場合や読み込めない場合も、リンクのままになります。コンピューター上の画像を埋め込めなかったときは通知が表示され、理由が「Markdown PDF」出力チャンネルに記録されます。[自動変換](#usage-auto-convert) のときは、出力チャンネルへの記録だけです。

**信頼できない文書では有効にしないでください。** 文書が参照している画像ファイルがコンピューター上にあると、HTML ファイルにコピーされ、ファイルを渡した相手に見えてしまいます。

<a id="usage-tips"></a>

## 使い方のヒント

### 拡張子が .md 以外のファイルを変換する

言語モードが Markdown のファイルであれば、拡張子が .md でなくてもエクスポートできます。**言語モードの変更**（ステータスバーの言語名をクリック）で言語モードを変えるか、settings.json でその拡張子を Markdown に関連付けます。

```json
{
  "files.associations": {
    "*.txt": "markdown"
  }
}
```

### コマンドがコマンド パレットに出てこない

エクスポートのコマンドは、アクティブなタブが Markdown ファイルのときだけ表示されます。横に表示したプレビューがアクティブなときは表示されません。Markdown のエディタをクリックしてから、もう一度コマンド パレットを開いてください。

### 複数の Markdown ファイルを1つの PDF にする

各ファイルを [Include](features.md#include) で並べた親文書を作り、その親文書をエクスポートします。

```markdown
:[第1章](chapter1.md)

:[第2章](chapter2.md)
```

### 先にファイルをローカルフォルダに保存する

変換するファイルは、ローカルフォルダに保存されている必要があります。一度も保存していない新規ファイルや、仮想ワークスペース（Azure DevOps など）のファイルはエクスポートできません。保存済みのファイルであれば、未保存の変更もエクスポートに反映されます。
