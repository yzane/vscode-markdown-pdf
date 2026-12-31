# Features

[日本語](../ja/features.md)

Markdown PDF adds the following authoring features on top of the default Markdown renderer when converting to PDF, HTML, PNG, or JPEG.

## List

| Category | Feature | Description | Example |
|---|---|---|---|
| [Basic syntax extensions](#basic-syntax-extensions) | [Syntax highlighting](https://highlightjs.org/demo) | Code block highlighting via highlight.js | ` ```js ` |
| | [Emoji](https://www.webfx.com/tools/emoji-cheat-sheet/) | Emoji shortcodes | `:smile:` |
| | [Checkbox](#checkbox) | GitHub-style task lists | `- [ ]` / `- [x]` |
| | [Heading IDs](#heading-ids) | GitHub-compatible heading anchors | `# Heading` → `#heading` |
| | [Footnotes](#footnotes) | Numbered notes at the end of the document | `[^1]` |
| [Content composition](#content-composition) | [Container](#container) | Admonition-like blocks | `::: warning` |
| | [Include](#include) | Embed Markdown fragments | `:[label](path.md)` |
| [Diagrams & math](#diagrams--math) | [PlantUML](#plantuml) | UML diagrams from code blocks | `@startuml` … `@enduml` |
| | [Mermaid](#mermaid) | Diagrams from fenced code blocks | ` ```mermaid ` |
| | [Math](#math) | LaTeX math via KaTeX | `$E = mc^2$` |

## Basic syntax extensions

### Checkbox

Render `- [ ]` / `- [x]` task-list items as disabled checkboxes, mirroring GitHub's task list rendering. Useful for status reports and checklists that should stay visible in the exported output.

Markdown
```
- [ ] Task A
- [x] Task B
```

Preview

![checkbox](../images/checkbox.png)

### Heading IDs

Headings receive GitHub-compatible anchor IDs automatically, so internal links such as `[Section](#section)` resolve the same way they do on GitHub. ASCII headings are lowercased with spaces replaced by hyphens; non-ASCII headings keep their original characters.

| Heading | Generated ID |
|---|---|
| `# My Heading` | `#my-heading` |
| `# API Reference` | `#api-reference` |
| `# 日本語見出し` | `#日本語見出し` |

<a id="custom-heading-id"></a>

#### Link to a heading with an ID of your choice

To link with an ID that differs from the heading text, put `<a id="..."></a>` right before the heading, with a blank line above and below it. The link jumps to the heading in both HTML and PDF.

```markdown
[Go to the installation steps](#install)

<a id="install"></a>

## Installation steps
```

The `## Installation steps {#install}` syntax is not supported: `{#install}` is printed as text.

See also: [Why did my heading anchors change?](migration.md#why-did-my-heading-anchors-change) on the Migration page.

<a id="footnotes"></a>

### Footnotes

Write `[^label]` in the text and `[^label]: note` on a line of its own, as on GitHub. The notes are listed at the end of the document, with links in both directions, in HTML and PDF.

```markdown
Markdown PDF supports footnotes[^1] with any label[^details].

[^1]: A short note.

[^details]: A note can have several paragraphs.

    Indent them by four spaces.
```

- The numbers follow the order of the references. The label itself is not printed, and it cannot contain spaces, `[`, `]` or `^`. Upper and lower case letters are the same: `[^Note]` refers to `[^note]:`.
- A `[^label]` without a note stays as it is. A note that is never referenced is not printed.
- To print a line such as `[^abc]: any other letter` as text, or `[^1]` when a note with that label exists, put a backslash before it: `\[^abc]: any other letter`.
- Put a reference after a link, not inside the link text. Leave a blank line between a quote and a note.
- The inline form `^[note]` is not supported.
- In PDF, the notes are at the end of the document, not at the bottom of each page.
- Each [included](#include) file has its own labels, so several files can use `[^1]`. When a file has no note for a label, the note is taken from the files it includes, then from the file that includes it and the other files included there.
  - A file with notes has to be included on its own line. When it is included inside a sentence, a list item with other text or a table cell, its notes are printed as text.

To change how footnotes look, use the classes `footnote-ref` (the number in the text), `footnotes` (the list), `footnotes-sep` (the line above it) and `footnote-backref` (the link back) in [markdown-pdf.styles](options.md#markdown-pdfstyles).

## Content composition

### Container

Admonition-like blocks via [markdown-it-container](https://github.com/markdown-it/markdown-it-container). The identifier after `:::` becomes the block's CSS class, so you can style warnings, tips, and notes by pairing it with [markdown-pdf.styles](options.md#markdown-pdfstyles).

Markdown
```
::: warning
**Warning:** here be dragons
:::
```

Stylesheet (for example `markdown-pdf.css`)
```css
.warning {
  border-left: 4px solid #f0ad4e;
  background: #fff8e1;
  padding: 12px 16px;
  margin: 8px 0;
}
```

Settings
```json
"markdown-pdf.styles": ["markdown-pdf.css"]
```

Preview

![container](../images/container.png)

See also: [markdown-pdf.styles](options.md#markdown-pdfstyles).

### Include

Embed the content of another Markdown file inline using `:[alternate-text](relative-path-to-file.md)`. If a referenced fragment cannot be read (missing file, permission error, etc.), the extension reports the error at the include site and continues exporting the rest of the document.

A link to a URL right after a colon, such as `See:[docs](https://example.com/)`, is not an include and stays an ordinary link. To write an ordinary link to a local file right after a colon, put a space after the colon.

**Which files can be included**

- Files in the workspace folder that contains the document, including its subfolders. When the document is outside the workspace, or no folder is open, files in the folder of the document and its subfolders. Other folders can be added with [markdown-pdf.markdown-it-include.additionalFolders](options.md#markdown-pdfmarkdown-it-includeadditionalfolders).
- Markdown (`.md`, `.mkd`, `.mdwn`, `.mdown`, `.markdown`, `.markdn`, `.mdtxt`, `.mdtext`, `.workbook`), `.txt`, `.html`, `.htm`, `.svg`, `.puml` and `.plantuml` files. With any other extension, it stays an ordinary link.

A relative path starts from the folder of the file that contains the include.

**Where an include works**

- On a line of its own: the file is read as Markdown and inserted as headings, paragraphs, lists and so on.
- Inside a sentence, a heading or a table cell: the file is inserted as part of that text. Lists and headings in it appear as plain characters.
- Inside an HTML block: put a blank line before and after the include.
- It is not expanded in code, math, PlantUML diagrams, HTML tags and comments, or in the URL of a link or image.

**Front matter** at the top of an included Markdown file is not printed, and the settings in it are not used. Only the front matter of the document you export counts.

**Limits** for one export: 1,000 includes, 10 MB of included files in total, and 20 levels of includes inside includes. An include over a limit shows an error, and the export continues.

See [Why is a file not included?](troubleshooting.md#include-outside-folders) if a file is not included.

Given the following directory layout (where `README.md` is the document being exported):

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

See also: [markdown-pdf.markdown-it-include.enable](options.md#markdown-pdfmarkdown-it-includeenable).

## Diagrams & math

### PlantUML

Render UML diagrams via [PlantUML](https://plantuml.com/) using [markdown-it-plantuml](https://github.com/gmunguia/markdown-it-plantuml). Two equivalent syntaxes are supported; both produce the same `<img>` tag and share the [markdown-pdf.plantumlServer](options.md#markdown-pdfplantumlserver) setting.

#### Fenced code block

A ```` ```plantuml ```` fenced code block. This is the common fence convention used across the PlantUML ecosystem (for example, [GitLab renders this form natively](https://docs.gitlab.com/administration/integration/plantuml/) when the PlantUML integration is enabled).

Markdown

````
```plantuml
Bob -[#red]> Alice : hello
Alice -[#0000FF]->Bob : ok
```
````

Diagrams that start with something other than `@startuml`, such as Gantt charts and mind maps, also work: write them in the fence together with their `@start…` and `@end…` lines.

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

`@startuml` / `@enduml` block markers. The markers can be customized via [markdown-pdf.plantumlOpenMarker](options.md#markdown-pdfplantumlopenmarker) and [markdown-pdf.plantumlCloseMarker](options.md#markdown-pdfplantumlclosemarker).

Markdown

```
@startuml
Bob -[#red]> Alice : hello
Alice -[#0000FF]->Bob : ok
@enduml
```

Preview (either form produces the same image)

![PlantUML](../images/PlantUML.png)

See also: [markdown-pdf.plantumlServer](options.md#markdown-pdfplantumlserver).

### Mermaid

Render diagrams from fenced code blocks via [Mermaid](https://mermaid.js.org/). The Mermaid library is loaded from the URL configured in [markdown-pdf.mermaidServer](options.md#markdown-pdfmermaidserver) (defaults to a CDN).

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

#### Mermaid version and supported diagrams

The default [markdown-pdf.mermaidServer](options.md#markdown-pdfmermaidserver) URL has no version number, so it always loads the latest Mermaid, and the output can change when a new Mermaid version is released. To keep the output the same, set a URL with a version number:

```json
{
  "markdown-pdf.mermaidServer": "https://unpkg.com/mermaid@13/dist/mermaid.min.js"
}
```

Markdown PDF draws Mermaid and [PlantUML](#plantuml) diagrams only. Other diagram syntaxes, such as flowchart.js (` ```flow `), are not supported.

### Math

Render LaTeX math via [KaTeX](https://katex.org/). Uses [@vscode/markdown-it-katex](https://github.com/microsoft/vscode-markdown-it-katex) (the same plugin VS Code's built-in Markdown preview ships) for `$…$`, `$$…$$`, and `\begin{env}…\end{env}`, plus a small in-house plugin for `\(…\)` and `\[…\]` bracket delimiters. Rendering runs in Node, so no network access is required.

Supported notations:

- Inline: `$E = mc^2$`, `\(E = mc^2\)`
- Display: `$$\int_0^\infty f(x)\,dx$$`, `\[\alpha\]`
- LaTeX environments: `\begin{aligned}a &= b\\c &= d\end{aligned}`
- Fenced code block:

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

- [markdown-pdf.math.enabled](options.md#markdown-pdfmathenabled) — disable math rendering
- [markdown-pdf.math.katex.macros](options.md#markdown-pdfmathkatexmacros) — custom KaTeX macros

## Sample files

This page converted to each output format:

- [pdf](../../sample/features.pdf)
- [html](../../sample/features.html)
- [png](../../sample/features.png)
- [jpeg](../../sample/features.jpeg)
