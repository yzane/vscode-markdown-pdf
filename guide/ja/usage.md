# 使い方

[English](../en/usage.md)

<a id="usage-commands"></a>

## コマンド

Markdown ファイルを開き、[コマンド パレット](#usage-command-palette) またはエディタの [右クリックメニュー](#usage-menu) から以下のコマンドを実行します。どちらからでも同じエクスポートのコマンドを使えます。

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

1. Markdown ファイルを開きます
1. エディタ上で右クリックして、[コマンド](#usage-commands) のいずれかを選択します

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

![demo](../images/settings.gif)

<a id="front-matter-keys"></a>

## フロントマターで文書ごとに設定する

Markdown ファイルの先頭に YAML フロントマターを書くと、その文書に限って設定を上書きできます。フロントマターで指定できる設定は、[オプションの一覧](options.md#list)の「Front matter」の列に ✓ が付いています。

キーは、設定名から `markdown-pdf.` を除いた名前です。`math.enabled` のように `.` を含むものは、入れ子にして書きます。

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

✓ の付いていない設定は、フロントマターに書いても無視されます。settings.json で指定してください。プロジェクトごとに値を変えたい場合は、そのフォルダのワークスペース設定（`.vscode/settings.json`）に書きます。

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

エクスポートのコマンドは、アクティブなエディタが Markdown ファイルのときだけ表示されます。Markdown のエディタをクリックしてから、もう一度コマンド パレットを開いてください。

### 複数の Markdown ファイルを1つの PDF にする

各ファイルを [Include](features.md#include) で並べた親文書を作り、その親文書をエクスポートします。

```markdown
:[第1章](chapter1.md)

:[第2章](chapter2.md)
```

### 先にファイルをローカルフォルダに保存する

変換するファイルは、ローカルフォルダに保存されている必要があります。一度も保存していない新規ファイルや、仮想ワークスペース（Azure DevOps など）のファイルはエクスポートできません。保存済みのファイルであれば、未保存の変更もエクスポートに反映されます。
