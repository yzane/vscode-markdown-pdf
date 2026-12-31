# 機能

[English](../en/features.md)

Markdown PDF は、Markdown を PDF / HTML / PNG / JPEG に変換する際、標準の Markdown レンダラーに以下の機能を追加します。

## List

| カテゴリ | 機能 | 説明 | 記法例 |
|---|---|---|---|
| [Basic syntax extensions](#basic-syntax-extensions) | [Syntax highlighting](https://highlightjs.org/demo) | highlight.js によるコードブロックのハイライト | ` ```js ` |
| | [Emoji](https://www.webfx.com/tools/emoji-cheat-sheet/) | 絵文字ショートコード | `:smile:` |
| | [Checkbox](#checkbox) | GitHub 形式のタスクリスト | `- [ ]` / `- [x]` |
| | [Heading IDs](#heading-ids) | GitHub 互換の見出しアンカー | `# Heading` → `#heading` |
| | [Footnotes](#footnotes) | 文書の末尾にまとめる番号付きの注 | `[^1]` |
| [Content composition](#content-composition) | [Container](#container) | 注記ブロック | `::: warning` |
| | [Include](#include) | Markdown フラグメントの埋め込み | `:[label](path.md)` |
| [Diagrams & math](#diagrams--math) | [PlantUML](#plantuml) | コードブロックから UML 図を生成 | `@startuml` … `@enduml` |
| | [Mermaid](#mermaid) | フェンスドコードブロックから図を生成 | ` ```mermaid ` |
| | [Math](#math) | KaTeX による LaTeX 数式 | `$E = mc^2$` |

## Basic syntax extensions

### Checkbox

`- [ ]` / `- [x]` のタスクリスト項目を、GitHub と同様に無効化済みのチェックボックスとしてレンダリングします。エクスポート後の出力でステータスを視認できるようにしたい進捗表やチェックリストに有用です。

Markdown
```
- [ ] Task A
- [x] Task B
```

Preview

![checkbox](../images/checkbox.png)

### Heading IDs

見出しには GitHub 互換のアンカー ID が自動的に付与されるため、`[Section](#section)` のような内部リンクが GitHub と同じ挙動になります。ASCII の見出しは小文字化され空白はハイフンに、非 ASCII の見出しは元の文字がそのまま使われます。

| 見出し | 生成される ID |
|---|---|
| `# My Heading` | `#my-heading` |
| `# API Reference` | `#api-reference` |
| `# 日本語見出し` | `#日本語見出し` |

<a id="custom-heading-id"></a>

#### 好きな ID でリンクする

見出しの文字とは別の ID でリンクしたい場合は、見出しの直前に `<a id="..."></a>` を置きます。前後には空行を入れてください。HTML でも PDF でも、リンクからその見出しに移動できます。

```markdown
[インストール手順へ](#install)

<a id="install"></a>

## インストール手順
```

`## インストール手順 {#install}` のような記法には対応していません。`{#install}` がそのまま文字として出力されます。

See also: 移行ページの [見出しのアンカーが変わったのはなぜ？](migration.md#why-did-my-heading-anchors-change)

<a id="footnotes"></a>

### Footnotes

GitHub と同じように、本文に `[^label]` を書き、単独の行に `[^label]: note` を書きます。注は文書の末尾に一覧で出力されます。HTML でも PDF でも、参照と注の間をリンクでどちらの向きにも移動できます。

```markdown
Markdown PDF supports footnotes[^1] with any label[^details].

[^1]: A short note.

[^details]: A note can have several paragraphs.

    Indent them by four spaces.
```

- 番号は参照の順に付きます。ラベル自体は出力されません。ラベルには空白、`[`、`]`、`^` を含められません。大文字と小文字は区別しません。`[^Note]` は `[^note]:` の注を指します。
- 注の無い `[^label]` は、そのまま残ります。一度も参照されない注は出力されません。
- `[^abc]: any other letter` のような行や、同じラベルの注があるときの `[^1]` を文字として出力するには、前にバックスラッシュを置きます（例: `\[^abc]: any other letter`）。
- 参照はリンクの文字の中ではなく、リンクの後に置きます。引用と注の間には空行を入れます。
- インライン形式の `^[note]` には対応していません。
- PDF では、注は各ページの下ではなく、文書の末尾にまとまります。
- [Include](#include) した各ファイルは独自のラベルを持つので、複数のファイルで `[^1]` を使えます。あるラベルの注がファイルに無い場合は、そのファイルが Include するファイルから注を取ります。そこにも無い場合は、そのファイルを Include するファイルと、そこで Include されるほかのファイルから取ります。
  - 注を含むファイルは、単独の行で Include してください。同じ行にほかの文字があるときや、表のセルの中で Include したときは、注は文字として出力されます。

脚注の見た目を変えるには、[markdown-pdf.styles](options.md#markdown-pdfstyles) でクラス `footnote-ref`（本文中の番号）、`footnotes`（一覧）、`footnotes-sep`（一覧の上の線）、`footnote-backref`（本文へ戻るリンク）を使います。

## Content composition

### Container

[markdown-it-container](https://github.com/markdown-it/markdown-it-container) による注記風ブロック。`:::` の後ろに書いた識別子がブロックの CSS クラスになるため、[markdown-pdf.styles](options.md#markdown-pdfstyles) と組み合わせて警告・ヒント・補足などのスタイルを与えられます。

Markdown
```
::: warning
**Warning:** here be dragons
:::
```

スタイルシート（例: `markdown-pdf.css`）
```css
.warning {
  border-left: 4px solid #f0ad4e;
  background: #fff8e1;
  padding: 12px 16px;
  margin: 8px 0;
}
```

設定
```json
"markdown-pdf.styles": ["markdown-pdf.css"]
```

Preview

![container](../images/container.png)

See also: [markdown-pdf.styles](options.md#markdown-pdfstyles)

### Include

`:[alternate-text](relative-path-to-file.md)` で別の Markdown ファイルの内容をインラインで埋め込みます。参照先のフラグメントを読み込めない場合（ファイルが存在しない、権限エラーなど）は、Include 記述位置にエラーを表示したうえで残りのドキュメントのエクスポートは継続されます。

`参照:[ドキュメント](https://example.com/)` のようにコロンの直後に書いた URL へのリンクは、Include とは見なされず、通常のリンクのままになります。コロンの直後にローカルファイルへの通常のリンクを書く場合は、コロンの後に空白を入れてください。

**Include できるファイル**

- 文書が入っているワークスペースのフォルダと、その下のファイル。文書がワークスペースの外にある場合や、フォルダを開いていない場合は、文書のフォルダと、その下のファイル。ほかのフォルダは [markdown-pdf.markdown-it-include.additionalFolders](options.md#markdown-pdfmarkdown-it-includeadditionalfolders) で追加できます。
- Markdown(`.md`、`.mkd`、`.mdwn`、`.mdown`、`.markdown`、`.markdn`、`.mdtxt`、`.mdtext`、`.workbook`)、`.txt`、`.html`、`.htm`、`.svg`、`.puml`、`.plantuml` のファイル。それ以外の拡張子は、普通のリンクのままになります。

相対パスは、その Include を書いたファイルのフォルダが基準です。

**Include が働く場所**

- Include だけの行: ファイルを Markdown として解釈し、見出し・段落・リストなどとして差し込みます。
- 文の途中・見出し・表のセル: ファイルの中身を、その文の一部として差し込みます。中のリストや見出しは、記号のまま文字として表示されます。
- HTML ブロックの中: Include の前後に空行を入れてください。
- コード、数式、PlantUML の図、HTML のタグとコメント、リンクや画像の URL の中では展開されません。

**フロントマター**: Include した Markdown ファイルの先頭にあるフロントマターは出力されず、そこに書いた設定も使われません。使われるのは、エクスポートする文書のフロントマターだけです。

**上限**(1回のエクスポートあたり): Include は 1,000 回まで、差し込むファイルの合計は 10 MB まで、Include の入れ子は 20 段までです。超えた Include はエラーを表示し、エクスポートは継続されます。

ファイルが取り込まれない場合は [ファイルが Include されないのはなぜ？](troubleshooting.md#include-outside-folders) を参照してください。

以下のディレクトリ構成（`README.md` がエクスポート対象のドキュメント）を例にします:

```
├── [plugins]
│  └── README.md
├── CHANGELOG.md
└── README.md
```

Markdown
```
README Content

:[Plugins](./plugins/README.md)

:[Changelog](CHANGELOG.md)
```

Preview
```
Content of README.md

Content of plugins/README.md

Content of CHANGELOG.md
```

See also: [markdown-pdf.markdown-it-include.enable](options.md#markdown-pdfmarkdown-it-includeenable)

## Diagrams & math

### PlantUML

[markdown-it-plantuml](https://github.com/gmunguia/markdown-it-plantuml) を使って [PlantUML](https://plantuml.com/) で UML 図をレンダリングします。2 つの等価な記法をサポートし、いずれも同じ `<img>` タグを生成し、[markdown-pdf.plantumlServer](options.md#markdown-pdfplantumlserver) 設定を共有します。

#### Fenced code block

```` ```plantuml ```` のフェンスドコードブロック記法です。これは PlantUML のエコシステムで一般的なフェンス記法（例: PlantUML 連携が有効なとき [GitLab はこの記法をネイティブにレンダリング](https://docs.gitlab.com/administration/integration/plantuml/) します）。

Markdown

````
```plantuml
Bob -[#red]> Alice : hello
Alice -[#0000FF]->Bob : ok
```
````

ガント図やマインドマップなど、`@startuml` 以外で始まる図も、`@start…` / `@end…` の行ごとフェンスの中に書けば描画できます。

````
```plantuml
@startgantt
[Design] lasts 5 days
[Build] lasts 10 days
[Build] starts at [Design]'s end
@endgantt
```

```plantuml
@startmindmap
* Project
** Plan
** Build
*** Test
@endmindmap
```
````

#### Block markers

`@startuml` / `@enduml` ブロックマーカーです。マーカーは [markdown-pdf.plantumlOpenMarker](options.md#markdown-pdfplantumlopenmarker) / [markdown-pdf.plantumlCloseMarker](options.md#markdown-pdfplantumlclosemarker) でカスタマイズ可能です。

Markdown

```
@startuml
Bob -[#red]> Alice : hello
Alice -[#0000FF]->Bob : ok
@enduml
```

Preview (either form produces the same image)

![PlantUML](../images/PlantUML.png)

See also: [markdown-pdf.plantumlServer](options.md#markdown-pdfplantumlserver)

### Mermaid

[Mermaid](https://mermaid.js.org/) によってフェンスドコードブロックから図をレンダリングします。Mermaid のライブラリは [markdown-pdf.mermaidServer](options.md#markdown-pdfmermaidserver) で指定された URL から読み込まれます（既定値は CDN）。

Markdown

<pre>
```mermaid
stateDiagram
    [*] --> First
    state First {
        [*] --> second
        second --> [*]
    }
```
</pre>

Preview

![mermaid](../images/mermaid.png)

<a id="mermaid-version"></a>

#### Mermaid のバージョンと対応する図

[markdown-pdf.mermaidServer](options.md#markdown-pdfmermaidserver) の既定の URL にはバージョンの指定が無いため、常に最新の Mermaid が読み込まれ、Mermaid の新しいバージョンが出ると出力が変わることがあります。出力を変えたくない場合は、バージョンを指定した URL を設定します。

```json
{
  "markdown-pdf.mermaidServer": "https://unpkg.com/mermaid@13/dist/mermaid.min.js"
}
```

Markdown PDF が描画する図は Mermaid と [PlantUML](#plantuml) だけです。flowchart.js（` ```flow `）など、それ以外の図の記法には対応していません。

### Math

[KaTeX](https://katex.org/) による LaTeX 数式レンダリング。`$…$` / `$$…$$` / `\begin{env}…\end{env}` は [@vscode/markdown-it-katex](https://github.com/microsoft/vscode-markdown-it-katex)（VS Code 標準の Markdown プレビューと同じプラグイン）で、`\(…\)` / `\[…\]` のブラケット区切りは自前の小さなプラグインで処理します。レンダリングは Node 上で実行され、ネットワーク接続は不要です。

対応記法:

- インライン: `$E = mc^2$`, `\(E = mc^2\)`
- ディスプレイ: `$$\int_0^\infty f(x)\,dx$$`, `\[\alpha\]`
- LaTeX 環境: `\begin{aligned}a &= b\\c &= d\end{aligned}`
- フェンスドコードブロック:

    ````
    ```math
    \sum_{i=1}^{n} i = \frac{n(n+1)}{2}
    ```
    ````

Markdown

<pre>
Inline: $E = mc^2$

Display:

$$\int_0^\infty e^{-x^2}\,dx = \frac{\sqrt{\pi}}{2}$$

LaTeX environment:

\begin{aligned}
x + y &= 10 \\
x - y &= 4
\end{aligned}
</pre>

Preview

![math](../images/math.png)

See also:

- [markdown-pdf.math.enabled](options.md#markdown-pdfmathenabled) — 数式レンダリングの無効化
- [markdown-pdf.math.katex.macros](options.md#markdown-pdfmathkatexmacros) — KaTeX のユーザー定義マクロ

## Sample files

このページの英語版を各形式に変換したものです。

- [pdf](../../sample/features.pdf)
- [html](../../sample/features.html)
- [png](../../sample/features.png)
- [jpeg](../../sample/features.jpeg)
