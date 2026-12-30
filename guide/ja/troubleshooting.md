# トラブルシューティング

[English](../en/troubleshooting.md)

<a id="why-is-my-raw-html-being-escaped-or-removed"></a>

## Raw HTML がエスケープ／除去されるのはなぜ？

以前のバージョンでは Markdown 内の Raw HTML を検証せずにそのままレンダラに渡していたため、`<script>` や `<iframe>` 等がプレビュー／PDF 生成時に実行される可能性があり、信頼できない Markdown を開いたときに XSS のリスクがありました（[#411](https://github.com/yzane/vscode-markdown-pdf/issues/411)）。

バージョン 2.1.0 から、Markdown 本文内の Raw HTML は既定で [GFM Disallowed Raw HTML 拡張](https://github.github.com/gfm/#disallowed-raw-html-extension-) に準拠したサニタイズが適用されます。挙動は `markdown-pdf.sanitize` で制御します:

| モード | 挙動 |
| --- | --- |
| `"gfm"` (既定) | GFM の禁止タグ、`<object>` / `<embed>` / `<link>` のタグ、および危険な属性を除去。他者が作成した Markdown を開く可能性がある通常利用に推奨。 |
| `"gfm-allow-style"` | `"gfm"` と同様、ただし `<style>` と `<link>` は残す。自身で書いた Markdown に CSS を同梱して 1 ファイル完結の PDF を作成したい場合や、`<link>` で CSS を読み込みたい場合向け。**信頼できるコンテンツに限って使用してください** — `<script>` を許可しなくても、CSS の `url(...)` / `@import` / `@font-face` 経由で攻撃者が指定する URL にリクエストを発生させて情報を漏えいさせる手口 (CSS exfiltration) が知られています。 |
| `"none"` | サニタイズ無効。従来互換。基本的に非推奨。 |

**`"gfm"` で除去される対象**

GFM の禁止タグ:
`<title>`, `<textarea>`, `<style>`, `<xmp>`, `<iframe>`, `<noembed>`, `<noframes>`, `<script>`, `<plaintext>`

上の禁止タグについては、バージョン 2.2.0 から、ブロックレベルの `<style>` / `<script>` / `<iframe>` 要素は中身ごと除去されるため、CSS や JavaScript のソースコードが可視テキストとして出力に残ることはなくなりました。それ以外のケース — 上記のその他の禁止タグ、および任意の禁止タグのインライン出現 — は開きの `<` が `&lt;` にエスケープされ、中身は可視テキストとして残ります。2.1.0 ではすべてがエスケープされていました。

タグだけを取り除く要素:
`<object>`, `<embed>`, `<link>`

これらのタグは取り除かれ、文字としても表示されません。`<object>` と `</object>` の間に書いた代わりの画像などの内容は、出力に残ります。間に内容がなければ、何も表示されません。代わりに次の方法を使ってください。

- SVG ファイルを表示するには、`<img src="figure.svg">` か Markdown の画像を使います。
- CSS を読み込むには、`markdown-pdf.styles` を使います。信頼できるコンテンツであれば、`markdown-pdf.sanitize` を `"gfm-allow-style"` にして `<link>` を残すこともできます。

属性:
- `on*` イベントハンドラ（`onclick`, `onload` 等）
- `href` / `src` / `xlink:href` / `action` / `formaction` の値が `javascript:` で始まるもの
- `<meta>` の `http-equiv`（値が `content-type`、`content-language`、`x-ua-compatible` の場合を除く）
- SVG の `<use>` 要素の `href` / `xlink:href`（`<use href="#icon">` のように、同じ文書の中の図形を `#id` で参照する場合を除く）
- `href` や `xlink:href` を変える SVG アニメーションの `attributeName`。アニメーションは働かなくなります

**サニタイズ通知**

バージョン 2.2.0 から、エクスポート時に要素の除去や属性の除去が発生した場合、その内容が通知で報告されます: 手動エクスポート時は「Show Details」ボタン付きトースト、[自動変換](usage.md#usage-auto-convert)時は「Markdown PDF」出力チャネルへの記録となります。

**本文内 `<style>` からの移行**

PDF レイアウト調整のために Markdown 本文内で `<style>` を使っていた場合、CSS を別ファイルに移し `markdown-pdf.styles` で読み込むことで同等のカスタマイズが可能です。外部スタイルシートは VS Code 設定から読み込まれるため、本文の Raw HTML とは異なりサニタイズの影響を受けません。

外部 CSS の注意点:

- CSS は `@import url(...)`, `background: url(...)`, 属性セレクタ + `url(...)` 等によって外部送信が可能です。信頼できる CSS ファイルのみを指定してください。
- `markdown-pdf.stylesRelativePathFile: true` の場合、スタイルシートのパスは開いた Markdown ファイルからの相対として解決されます。信頼できない場所にある Markdown を開くと、隣接する悪意ある `.css` を読み込む可能性があります。

**サニタイズの適用範囲**

サニタイズ対象:
- Markdown 本文内に書かれた Raw HTML（markdown-it の `html_block` / `html_inline` として処理されるもの）
- Include 機能（`:[label](path.md)`）でインクルードされたファイルの内容（同じレンダラを通るため自動的に適用されます）

サニタイズ対象外:
- `markdown-pdf.styles` で指定された外部 CSS（意図的に対象外。ユーザー設定による明示指定が信頼境界）
- 拡張内蔵の CSS およびテンプレート HTML
- 拡張自身が生成する HTML（mermaid、highlight.js、emoji、PlantUML の出力）。Mermaid の図のソースや `:::` の後ろの名前など、本文から取り込む文字はエスケープされ、ブラウザが HTML として読むことはありません。図のラベルの中の HTML は、Mermaid が独自の規則で処理します

**Include したファイル:** `"gfm-allow-style"` と `"none"` では、文書が Include したファイルの内容を別のサーバーへ送ることができます。この2つのモードは、信頼できる文書にだけ使ってください。

<a id="raw-html-tips"></a>

## 生 HTML を書くときの注意

**文中のタグ名**: 文章の中で `<html>` や `<head>` などのタグ名を書くときは、バッククォートで囲んでください。囲まないと生 HTML として扱われ、出力に文字として表示されないことがあります。`<embed>` のようにサニタイズで取り除かれるタグの場合は、文字が消えるうえに、サニタイズ通知でも報告されます。

**途中で切れたタグ**: `<p title="note>` のように引用符を閉じ忘れるなどして、タグの終わりの `>` がないものは、出力に文字として表示されることがあります(`markdown-pdf.sanitize` が `"none"` の場合を除く)。

**CSS の `<`**: `markdown-pdf.sanitize` が `"gfm-allow-style"` の場合、`<style>` の中の `<` の後には、`@media (400px < width)` のように空白を入れてください。`400px<width` のように書くと、`<` がタグの始まりとみなされ、その指定が効きません。

**HTML ブロックの中の Markdown**: HTML タグの間に書いた Markdown は、タグとの間を空行で区切ったときだけ変換されます。

```markdown
<div class="note">

**この文字は太字になります。**

</div>
```

**ローカルファイルへのリンク**: `[sample](file:///C:/temp/sample.html)` のように Markdown のリンク記法で書いた `file:` の URL はリンクになりません。Markdown のパーサである markdown-it が `file:` のリンクを受け付けないためです。HTML で書けば、PDF でもリンクになります。

```markdown
<a href="file:///C:/temp/sample.html">sample</a>
```

PDF から `file:` のリンクを開けるかどうかは、PDF ビューアによります。

<a id="include-outside-folders"></a>

## ファイルが Include されないのはなぜ？

[Include](features.md#include) が読めるファイルは限られています。他者が作成した文書が Include を使って、PC の中の任意のファイルを出力に取り込めないようにするためです。ファイルを Include できないと、その位置に `INCLUDE ERROR` のメッセージが表示されます。手動エクスポートでは通知も表示されるので、**Show Details** を押して対象のファイルを確認してください。自動変換の場合は、**Markdown PDF** 出力チャネルを確認してください。

**`… is outside the folders that files can be included from.`** 対象のファイルは、文書が入っているワークスペースのフォルダの中(文書がワークスペースの外にある場合は、文書のフォルダの中)に置く必要があります。次のいずれかで解決します。

- 文書と対象のファイルの両方を含むフォルダを開く
- 対象のファイルのフォルダを、ユーザー設定かリモート設定の [markdown-pdf.markdown-it-include.additionalFolders](options.md#markdown-pdfmarkdown-it-includeadditionalfolders) に追加する

シンボリックリンクやジャンクションは、リンク先もこれらのフォルダの中にある必要があります。複数のフォルダを開いたワークスペースでは、文書が入っているフォルダだけが対象です。

ドライブやホームフォルダのような大きなフォルダを開くと、その中のすべてが Include の対象になります。他者が作成した文書の出力は、人に渡す前に内容を確認してください。

**Include が普通のリンクのままになる**: Include できるのは、Markdown・テキスト・HTML・SVG・PlantUML のファイルだけです。拡張子は [Include](features.md#include) を参照してください。この場合はメッセージも通知も表示されず、ログにだけ記録されます。

**`… inside an HTML block was not expanded.`** Include は書いたとおりに残り、通知とログで知らせます。Include の前後に空行を入れてください。

```markdown
<div class="note">

:[Note](note.md)

</div>
```

**`… was not included because the document includes too much content.`** 文書が [上限](features.md#include) を超えています。

<a id="include-output-changes"></a>

## Include を使う文書の出力が変わったのはなぜ？

Include したファイルは1つずつ独立して解釈されるようになり、ファイルをまたいで文がつながることはなくなりました。

- 表の行だけを書いたファイルは、本体の文書の表の続きになりません。
- 文や別の Include の行のすぐ上や下に書いた Include の行は、別の段落になります。
- リストや引用のすぐ下にある、字下げも `>` もない Include の行は、リストや引用に含まれません。
- Include のすぐ下の `---` や `===` で、差し込んだ文が見出しになることはありません。
- 複数のファイルに分けた番号付きリストは、ファイルごとに、そこに書いた番号から始まります。
- 複数の段落があるファイルを文の途中に Include すると、1つの段落になります。
- Include したファイルの中のコードは、Include の記法が含まれていても、書いたとおりに表示されます。
- front matter で変えた PlantUML の記号は、本体の文書だけで使われます。Include したファイルでは、設定の記号が使われます。

<a id="includes-and-raw-html"></a>

## Include と生 HTML

次の制限は、ファイルを1つでも Include した文書に適用されます(`markdown-pdf.sanitize` が `"none"` の場合を除く)。生 HTML を変更した場合は、通知かログで知らせます。図の中の設定を無視した場合は、知らせません。

- **Mermaid:** 図は ` ```mermaid ` のコードブロックで書いてください。生 HTML で書いた図が描かれるのは、中身が文字と `<br>` だけの `div`・`p`・`pre`・`span` 要素を、1つのブロックとして書いた場合だけです。1つの HTML ブロックにするため、開始タグは行の先頭に書き(`span` は前に空行を入れ、開始タグだけの行にします)、終了タグまで空行を入れないでください。`::: mermaid` は図になりません。
- 図の中で指定した `themeCSS`・`fontFamily`・`altFontFamily` は無視されます。`theme` と `themeVariables` は今までどおり使えます(Mermaid 12 以前では、`themeVariables` の中の `fontFamily` を除く)。
- `<base>` 要素の `href` は取り除かれます。完全な URL を書いてください。
- `loading` 属性は取り除かれ、画像はすぐに読み込まれます。

他者が作成した、ファイルを Include する文書を扱う場合は、Mermaid 13 以降を使ってください([Mermaid のバージョン](features.md#mermaid-version) を参照)。

<a id="how-do-i-troubleshoot-a-failed-export"></a>

## エクスポート失敗時のトラブルシューティング方法は？

バージョン 2.2.0 から、拡張は詳細ログを **Markdown PDF** 出力チャネルに記録します。**表示** > **出力** を開き、ドロップダウンから **Markdown PDF** を選択してください。

- エクスポートが失敗すると、エラートーストに何が失敗したかが表示され、よくある原因（Chromium の起動失敗、出力ファイルのロック、権限不足、ディスク容量不足、出力先ディレクトリの不正）には対処ヒントが 1 行添えられます。**Show Details** ボタンを押すと、コンテキスト・エラーメッセージ・スタックトレースを含むログが開きます。
- 各エクスポートの開始時に環境スナップショットと変換コンテキストがログに記録されるため、通常はログだけで状況を把握できます。
- コマンドパレットから `Markdown PDF: Output Diagnostics` を実行すると、環境・設定の診断情報（拡張のバージョン、VS Code / OS 情報、Chromium のパスと選択経緯、関連設定）が出力されます。ホームディレクトリのパスはマスクされます。

issue を発行する際は、`Markdown PDF: Output Diagnostics` の出力と **Show Details** で表示されるログを添付してください。

<a id="fonts"></a>

## フォント

**Linux で CJK の文字が四角(豆腐)になる**: PDF には、エクスポートするマシンに入っているフォントが使われます。日本語・中国語・韓国語の文字が四角で表示される場合は、そのマシンに CJK フォント(Debian や Ubuntu なら `fonts-noto-cjk` など)を入れて、もう一度エクスポートしてください。

**macOS のプレビューや Pages でコピーした文字が逆順になる**: 一部の可変フォントで起こる現象で、Chrome 自身の「PDF に保存」でも同じ問題が報告されています。既定のスタイルシートが使う macOS のシステムフォントも影響を受けるようです。スタイルシート([markdown-pdf.styles](options.md#markdown-pdfstyles))で可変でないフォントを指定するか、ほかの PDF ビューアからコピーしてください。

```css
body {
  font-family: Arial, Helvetica, sans-serif;
}
```

<a id="pdf-viewers"></a>

## PDF ビューアでのリンクと注釈

PDF のリンクをクリックできるか、PDF に注釈(コメント)を付けられるかは、PDF ビューアによります。Markdown PDF はリンクを標準的な PDF のリンク注釈として書き込み、PDF に制限は一切かけていません。

- あるビューアではリンクが効き、別のビューアでは効かない場合、そのビューアがリンクに対応していない可能性があります(Kindle アプリなど、リンクに対応していないビューアがあります)。別のビューアで開いてください。
- ビューアが注釈を許可しない(「Commenting: Not Allowed」などと表示される)場合(古い Adobe Reader の一部のバージョンで起こると報告されています)は、現行の Adobe Acrobat Reader か、注釈に対応したほかの PDF ビューアを使ってください。
