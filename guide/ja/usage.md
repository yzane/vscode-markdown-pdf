# 使い方

[English](../en/usage.md)

## コマンド

Markdown ファイルを開き、[コマンド パレット](#コマンド-パレット) またはエディタの [右クリックメニュー](#メニュー) から以下のコマンドを実行します。どちらからでも同じエクスポートのコマンドを使えます。

| コマンド | 出力 |
|---|---|
| `Markdown PDF: Export (settings.json)` | [markdown-pdf.type](options.md#markdown-pdftype) で指定した形式 (既定: pdf) |
| `Markdown PDF: Export (pdf)` | pdf |
| `Markdown PDF: Export (html)` | html |
| `Markdown PDF: Export (png)` | png |
| `Markdown PDF: Export (jpeg)` | jpeg |
| `Markdown PDF: Export (all: pdf, html, png, jpeg)` | pdf、html、png、jpeg のすべて |

`Markdown PDF: Output Diagnostics` はコマンド パレットからのみ実行できます。[診断情報の出力](#診断情報の出力) を参照してください。

### コマンド パレット

1. Markdown ファイルを開きます
1. `F1` キーを押すか、`Ctrl+Shift+P` キー (macOS: `Cmd+Shift+P`) を入力します
1. `export` と入力し、[コマンド](#コマンド) のいずれかを選択します

![usage1](../images/usage1.gif)

### メニュー

1. Markdown ファイルを開きます
1. エディタ上で右クリックして、[コマンド](#コマンド) のいずれかを選択します

![usage2](../images/usage2.gif)

## 診断情報の出力

不具合報告用の環境情報を収集するには、コマンド パレットから `Markdown PDF: Output Diagnostics` を実行します。拡張のバージョン、VS Code / OS 情報、Chromium のパス、関連設定が **Markdown PDF** 出力チャネルに出力されます。[エクスポート失敗時のトラブルシューティング方法は？](troubleshooting.md#how-do-i-troubleshoot-a-failed-export) を参照してください。

## 自動変換

1. 設定で `"markdown-pdf.convertOnSave": true` を指定します ([拡張機能 設定](#拡張機能-設定) を参照)
1. Visual Studio Code を再起動します。この設定は拡張機能の起動時にだけ読み込まれます
1. Markdown ファイルを開きます
1. ファイルを保存するたびに、[markdown-pdf.type](options.md#markdown-pdftype) で指定した形式に自動で変換されます

自動変換から除外するファイルは [markdown-pdf.convertOnSaveExclude](options.md#markdown-pdfconvertonsaveexclude) で指定します。

## 拡張機能 設定

Markdown PDF の設定は `markdown-pdf.` で始まります。すべての設定は [オプション](options.md) を参照してください。[Visual Studio Code User and Workspace Settings](https://code.visualstudio.com/docs/customization/userandworkspace) も参照してください。

- **設定エディタ**: メニューから **ファイル > 基本設定 > 設定** を選択し (`Ctrl+,`、macOS: `Cmd+,`)、検索欄に `markdown-pdf` と入力します。
- **settings.json**: コマンド パレットから `Preferences: Open User Settings (JSON)` (または `Preferences: Open Workspace Settings (JSON)`) を実行し、`markdown-pdf.*` の設定を追加します。

![demo](../images/settings.gif)

## 文字コードの自動判定

Visual Studio Code の `files.autoGuessEncoding` オプションを使うと、文字コードが自動判定されるので便利です。

```javascript
"files.autoGuessEncoding": true,
```

## 出力ディレクトリ

常に Markdown ファイルからの相対パスのディレクトリに出力したい場合。

例えば、Markdown ファイルと同じディレクトリの "output"ディレクトリに出力する場合、次のように設定してください。

```javascript
"markdown-pdf.outputDirectory" : "output",
"markdown-pdf.outputDirectoryRelativePathFile": true,
```
