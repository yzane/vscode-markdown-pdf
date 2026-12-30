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
