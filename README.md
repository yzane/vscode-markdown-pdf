# Markdown PDF

<p>
  <img src="images/banner.png" alt="Markdown PDF" width="400">
</p>

This VS Code extension converts Markdown files to pdf, html, png or jpeg files.

[Japanese README](README.ja.md) | [User Guide](guide/en/README.md) | [Getting Started](#getting-started)

## What's New

Highlights of new features and improvements since v2. See [Breaking Changes](#breaking-changes) for changes that may affect existing behavior.

### 2.3.0

- Set the paper size, margins, header, footer and more for one document in its front matter ([details](guide/en/usage.md#front-matter-keys))
- Add footnotes, as on GitHub ([details](guide/en/features.md#footnotes))
- Add the export commands to the right-click menu of the Explorer and the Markdown preview ([details](guide/en/usage.md#usage-menu))
- Export several Markdown files in one go by selecting them in the Explorer ([details](guide/en/usage.md#usage-menu))
- Add options to embed images and stylesheets in the exported HTML file ([details](guide/en/usage.md#embed-images))
- Print the local date and time in headers and footers, in the format you want ([details](guide/en/headers-footers.md#header-footer-recipes))
- Find images whose path starts with `/` in the workspace folder ([details](guide/en/usage.md#image-paths))
- Draw Mermaid diagrams that contain text in angle brackets, such as `<<interface>>` in a class diagram ([details](guide/en/features.md#mermaid))
- Add a user guide in English and Japanese, with examples for styles, headers, footers and more ([details](guide/en/README.md))

### 2.2.0

- Improve error notifications with actionable hints and a Show Details button ([details](guide/en/troubleshooting.md#how-do-i-troubleshoot-a-failed-export))
- Add detailed logging to the new Markdown PDF output channel ([details](guide/en/troubleshooting.md#how-do-i-troubleshoot-a-failed-export))
- Add `Markdown PDF: Output Diagnostics` command for bug reports ([details](guide/en/troubleshooting.md#how-do-i-troubleshoot-a-failed-export))

### 2.1.0

- Add PlantUML fenced code block support ([details](guide/en/features.md#plantuml))
- Add math rendering via KaTeX ([details](guide/en/features.md#math))
- Auto-download latest Chrome Stable ([details](guide/en/options.md#markdown-pdfchromiumautodownload))

## Breaking Changes

Changes since v2 that may affect existing behavior. See the [Migration](guide/en/migration.md) page of the user guide for details.

### 2.3.0

- **Includes** (only documents that use <code>:[label]&#40;path.md)</code>)
    - Files that can be included: only Markdown, text, HTML, SVG and PlantUML files, by default only in the workspace folder (or the folder of the document) ([details](guide/en/troubleshooting.md#include-outside-folders))
    - Output: each file is read on its own, so some documents look different. The front matter of included files is no longer printed, and PlantUML markers set in the front matter of the main document no longer apply to them ([details](guide/en/troubleshooting.md#include-output-changes))
    - Raw HTML: some of it, such as Mermaid diagrams written in HTML, is limited in these documents ([details](guide/en/troubleshooting.md#includes-and-raw-html))
- **Raw HTML**: `<object>` and `<embed>` tags are removed with `markdown-pdf.sanitize: "gfm"` (default) or `"gfm-allow-style"`, and `<link>` tags with `"gfm"` ([details](guide/en/troubleshooting.md#why-is-my-raw-html-being-escaped-or-removed))
- **Footnotes**: a line that starts with `[^label]:` is now a footnote, and is not printed when nothing refers to it ([details](guide/en/features.md#footnotes))

### 2.2.0

- With `markdown-pdf.sanitize: "gfm"` (default) or `"gfm-allow-style"`, block-level `<script>` and `<iframe>` elements are now removed together with their content, instead of being escaped and left as visible text in the output. Block-level `<style>` elements are also removed with `"gfm"`; `"gfm-allow-style"` keeps them. A notification reports what was removed during an export.
    - Details: [Why is my raw HTML being escaped or removed?](guide/en/troubleshooting.md#why-is-my-raw-html-being-escaped-or-removed)

### 2.1.0

- Security hardening: To mitigate XSS-like risk ([#411](https://github.com/yzane/vscode-markdown-pdf/issues/411)), raw HTML in Markdown is now sanitized by default following the [GFM Disallowed Raw HTML extension](https://github.github.com/gfm/#disallowed-raw-html-extension-). Tags such as `<script>`, `<iframe>`, `<style>`, and `on*` / `javascript:` attributes are stripped from Markdown body content. The behavior is controlled by the new [markdown-pdf.sanitize](guide/en/options.md#markdown-pdfsanitize) setting.
    - Details: [Why is my raw HTML being escaped or removed?](guide/en/troubleshooting.md#why-is-my-raw-html-being-escaped-or-removed)

### 2.0.0

- Heading IDs now follow GitHub-compatible VS Code slug generation. Existing internal anchors in your documents may change.
    - Details: [Why did my heading anchors change?](guide/en/migration.md#why-did-my-heading-anchors-change)
- Highlight.js upgraded from v9 to v11. Some highlight style names have been renamed or removed.
    - Details: [Why did my syntax highlight style stop working?](guide/en/migration.md#why-did-my-syntax-highlight-style-stop-working)
- Front matter parsing is now stricter. Some previously accepted formats may be rejected.
    - Details: [Why is my front matter no longer parsed?](guide/en/migration.md#why-is-my-front-matter-no-longer-parsed)
- Chromium is resolved from an installed Chrome/Edge browser first, or auto-downloaded on first use.
    - Details: [How is the Chromium browser selected?](guide/en/chromium.md#how-is-the-chromium-browser-selected) / [Where is Chromium downloaded?](guide/en/chromium.md#where-is-chromium-downloaded)

## Features

### Output formats

Export the Markdown file you are editing to PDF, HTML, PNG or JPEG, or to all four at once. See [Usage](guide/en/usage.md#usage-commands).

### Customizing the look

#### CSS

Apply your own stylesheet to the output with the `markdown-pdf.styles` setting. See [Styling](guide/en/styling.md) and [markdown-pdf.styles](guide/en/options.md#markdown-pdfstyles).

```json
"markdown-pdf.styles": ["markdown-pdf.css"]
```

#### Headers and footers

PDF pages get a header (file name and date) and a footer (page number) by default. You can change them with HTML templates, using placeholders such as the page number and the total number of pages. See [Headers and Footers](guide/en/headers-footers.md) and [markdown-pdf.headerTemplate](guide/en/options.md#markdown-pdfheadertemplate).

```json
"markdown-pdf.footerTemplate": "<div style=\"font-size: 10px; margin: 0 auto;\">Page <span class='pageNumber'></span> / <span class='totalPages'></span></div>"
```

#### Page Break

Start a new page wherever you put this line. See [Page Break](guide/en/styling.md#page-break).

```html
<div class="page"></div>
```

#### Per-document settings

Change the paper size, margins, header and more for one document by writing the settings at the top of the Markdown file. See [Set options per document with front matter](guide/en/usage.md#front-matter-keys).

```yaml
---
markdown-pdf:
  format: A5
  orientation: landscape
---
```

### Syntax extensions

Code blocks are highlighted with highlight.js, and emoji shortcodes such as `:smile:` are converted to emoji. Markdown PDF also supports the following syntax.

#### Checkbox

Task lists are rendered as checkboxes, as on GitHub. See [Checkbox](guide/en/features.md#checkbox).

```markdown
- [ ] Task A
- [x] Task B
```

![checkbox](guide/images/checkbox.png)

#### Heading IDs

Headings get GitHub-compatible IDs, so links such as `[Section](#section)` work in the output. See [Heading IDs](guide/en/features.md#heading-ids).

#### Footnotes

Write notes with `[^1]`, as on GitHub. They are listed at the end of the document. See [Footnotes](guide/en/features.md#footnotes).

```markdown
Text with a note[^1].

[^1]: The note.
```

#### Container

Wrap text in `:::` blocks to make notes and warnings. The name after `:::` becomes a CSS class you can style. See [Container](guide/en/features.md#container).

```markdown
::: warning
**Warning:** here be dragons
:::
```

![container](guide/images/container.png)

#### Include

Insert the content of another Markdown file. See [Include](guide/en/features.md#include).

<pre><code>:[Changelog]&#40;CHANGELOG.md)</code></pre>

### Diagrams & math

#### PlantUML

Draw UML diagrams with [PlantUML](https://plantuml.com/). See [PlantUML](guide/en/features.md#plantuml).

````markdown
```plantuml
Bob -[#red]> Alice : hello
Alice -[#0000FF]->Bob : ok
```
````

![PlantUML](guide/images/PlantUML.png)

#### Mermaid

Draw diagrams with [Mermaid](https://mermaid.js.org/). See [Mermaid](guide/en/features.md#mermaid).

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

Write LaTeX math. It is rendered with [KaTeX](https://katex.org/) and needs no network access. See [Math](guide/en/features.md#math).

```markdown
Inline: $E = mc^2$

$$\int_0^\infty e^{-x^2}\,dx = \frac{\sqrt{\pi}}{2}$$
```

![math](guide/images/math.png)

## Getting Started

<div>
<a id="usage"></a><a id="command-palette"></a><a id="menu"></a><a id="auto-convert"></a><a id="extension-settings"></a>
</div>

1. Install Markdown PDF from the Extensions view in VS Code (search for `Markdown PDF`).
1. Open a saved Markdown file.
1. Press `F1` or `Ctrl+Shift+P` (macOS: `Cmd+Shift+P`), type `export`, and select `Markdown PDF: Export (pdf)`.
1. The PDF is saved in the same folder as the Markdown file. The first export may take a while: if no Google Chrome, Microsoft Edge or Chromium is installed, Markdown PDF downloads Chromium first (see [Chromium](#chromium)).

![usage1](guide/images/usage1.gif)

Other ways to use it:

- **Right-click menu**: The same export commands are in the right-click menu of the editor, the Explorer and the Markdown preview (VS Code 1.119 or later). See [Menu](guide/en/usage.md#usage-menu).
- **Other formats**: `Export (html)`, `Export (png)`, `Export (jpeg)` and `Export (all: pdf, html, png, jpeg)`. See [Commands](guide/en/usage.md#usage-commands).
- **Convert on save**: Set `"markdown-pdf.convertOnSave": true` and restart VS Code. See [Auto convert](guide/en/usage.md#usage-auto-convert).
- **Change settings**: Open **File > Preferences > Settings** (`Ctrl+,`, macOS: `Cmd+,`) and search for `markdown-pdf`. See [Extension Settings](guide/en/usage.md#usage-extension-settings) and [Options](guide/en/options.md).

## Chromium

Markdown PDF uses a Chromium-based browser for PDF, PNG and JPEG export. It uses the browser set in [markdown-pdf.executablePath](guide/en/options.md#markdown-pdfexecutablepath) if any, then an installed Google Chrome, Microsoft Edge or Chromium. If none is found, it downloads Chromium on first use and keeps it up to date with Chrome Stable. To turn the download off, set [markdown-pdf.chromium.autoDownload](guide/en/options.md#markdown-pdfchromiumautodownload) to `false`.

See [Chromium](guide/en/chromium.md) for the search order, the download location and proxy settings.

## Documentation

<div>
<a id="table-of-contents"></a><a id="list"></a><a id="basic-syntax-extensions"></a><a id="content-composition"></a><a id="fenced-code-block"></a><a id="block-markers"></a><a id="sample-files"></a><a id="options"></a><a id="list-1"></a><a id="save-options"></a>
<a id="markdown-pdftype"></a><a id="markdown-pdfconvertonsave"></a><a id="markdown-pdfconvertonsaveexclude"></a><a id="markdown-pdfoutputdirectory"></a><a id="markdown-pdfoutputdirectoryrelativepathfile"></a><a id="styles-options"></a><a id="markdown-pdfstyles"></a><a id="markdown-pdfstylesrelativepathfile"></a><a id="markdown-pdfincludedefaultstyles"></a><a id="syntax-highlight-options"></a>
<a id="markdown-pdfhighlight"></a><a id="markdown-pdfhighlightstyle"></a><a id="markdown-options"></a><a id="markdown-pdfbreaks"></a><a id="emoji-options"></a><a id="markdown-pdfemoji"></a><a id="configuration-options"></a><a id="markdown-pdfexecutablepath"></a><a id="markdown-pdfchromiumautodownload"></a><a id="common-options"></a>
<a id="markdown-pdfscale"></a><a id="pdf-options"></a><a id="markdown-pdfdisplayheaderfooter"></a><a id="markdown-pdfheadertemplate"></a><a id="markdown-pdffootertemplate"></a><a id="markdown-pdfprintbackground"></a><a id="markdown-pdforientation"></a><a id="markdown-pdfpageranges"></a><a id="markdown-pdfformat"></a><a id="markdown-pdfwidth"></a>
<a id="markdown-pdfheight"></a><a id="markdown-pdfmargintop"></a><a id="markdown-pdfmarginbottom"></a><a id="markdown-pdfmarginright"></a><a id="markdown-pdfmarginleft"></a><a id="png-jpeg-options"></a><a id="markdown-pdfquality"></a><a id="markdown-pdfclipx"></a><a id="markdown-pdfclipy"></a><a id="markdown-pdfclipwidth"></a>
<a id="markdown-pdfclipheight"></a><a id="markdown-pdfomitbackground"></a><a id="plantuml-options"></a><a id="markdown-pdfplantumlopenmarker"></a><a id="markdown-pdfplantumlclosemarker"></a><a id="markdown-pdfplantumlserver"></a><a id="markdown-it-include-options"></a><a id="markdown-pdfmarkdown-it-includeenable"></a><a id="mermaid-options"></a><a id="markdown-pdfmermaidserver"></a>
<a id="math-options"></a><a id="markdown-pdfmathenabled"></a><a id="markdown-pdfmathkatexmacros"></a><a id="sanitize-options"></a><a id="markdown-pdfsanitize"></a><a id="faq"></a><a id="how-can-i-change-emoji-size-"></a><a id="auto-guess-encoding-of-files"></a><a id="output-directory"></a><a id="why-did-my-heading-anchors-change"></a>
<a id="why-did-my-syntax-highlight-style-stop-working"></a><a id="why-is-my-front-matter-no-longer-parsed"></a><a id="why-is-my-raw-html-being-escaped-or-removed"></a><a id="how-do-i-troubleshoot-a-failed-export"></a><a id="how-is-the-chromium-browser-selected"></a><a id="where-is-chromium-downloaded"></a><a id="known-issues"></a><a id="markdown-pdfstyles-option"></a>
</div>

The details that used to be in this README are now in the user guide:

- [Usage](guide/en/usage.md): commands, right-click menu, auto convert, settings, diagnostics
- [Features](guide/en/features.md): syntax extensions, diagrams and math in detail, sample files
- [Options](guide/en/options.md): every `markdown-pdf.*` setting
- [Styling](guide/en/styling.md): CSS, page breaks, emoji size
- [Headers and Footers](guide/en/headers-footers.md): PDF header and footer templates
- [Chromium](guide/en/chromium.md): how the browser is chosen and downloaded
- [Troubleshooting](guide/en/troubleshooting.md): failed exports, raw HTML, fonts, PDF viewers
- [Migration](guide/en/migration.md): changes when upgrading to v2.x

## [Change Log](CHANGELOG.md)

See [CHANGELOG.md](CHANGELOG.md) for the full change history.

## License

MIT


## Sponsor

If you find Markdown PDF useful, you can support continued development via [GitHub Sponsors](https://github.com/sponsors/yzane).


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
