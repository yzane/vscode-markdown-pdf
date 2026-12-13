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

## フロントマターで変えられる設定

Markdown ファイルの先頭に YAML フロントマターを書くと、その文書に限っていくつかの設定を上書きできます。読み取られるのは次の6つのキーだけです。

| フロントマターのキー | 上書きする設定 | 値 |
|---|---|---|
| `breaks` | [markdown-pdf.breaks](options.md#markdown-pdfbreaks) | `true` または `false` |
| `emoji` | [markdown-pdf.emoji](options.md#markdown-pdfemoji) | `true` または `false` |
| `plantumlOpenMarker` | [markdown-pdf.plantumlOpenMarker](options.md#markdown-pdfplantumlopenmarker) | 文字列 |
| `plantumlCloseMarker` | [markdown-pdf.plantumlCloseMarker](options.md#markdown-pdfplantumlclosemarker) | 文字列 |
| `math.enabled` | [markdown-pdf.math.enabled](options.md#markdown-pdfmathenabled) | `true` または `false` |
| `math.katex.macros` | [markdown-pdf.math.katex.macros](options.md#markdown-pdfmathkatexmacros) | マクロ名と定義の組。設定のマクロに追加され、同じ名前があればフロントマター側が優先されます |

キーは `markdown-pdf.` を付けずにトップレベルに書きます。`math.enabled` と `math.katex.macros` は入れ子にします。

``` yaml
---
breaks: true
emoji: false
math:
  enabled: true
  katex:
    macros:
      "\\RR": "\\mathbb{R}"
---
```

これ以外の設定はフロントマターでは変えられません。[markdown-pdf.displayHeaderFooter](options.md#markdown-pdfdisplayheaderfooter)、[markdown-pdf.headerTemplate](options.md#markdown-pdfheadertemplate)、[markdown-pdf.margin.top](options.md#markdown-pdfmargintop) などの PDF のレイアウトに関する設定も同じで、settings.json で指定します。プロジェクトごとに値を変えたい場合は、そのフォルダのワークスペース設定（`.vscode/settings.json`）に書きます。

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
