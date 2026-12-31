# Styling

[日本語](../ja/styling.md)

<a id="styles-path"></a>

## Paths in markdown-pdf.styles

A relative path in [markdown-pdf.styles](options.md#markdown-pdfstyles) is resolved as follows:

- **Default** (`"markdown-pdf.stylesRelativePathFile": false`): from the workspace folder that contains the Markdown file, that is, the folder you opened in VS Code (in a multi-root workspace, the root folder that contains the file). Only when the Markdown file is not in an open folder (for example, you opened just the file) is the path resolved from the Markdown file's folder.
- **`"markdown-pdf.stylesRelativePathFile": true`**: always from the Markdown file's folder.

For example, with this layout, where `my-project` is the folder opened in VS Code:

```text
my-project/
├── css/
│   └── pdf.css
└── docs/
    └── manual.md
```

With the default setting, `manual.md` uses `css/pdf.css` like this:

```json
{
  "markdown-pdf.styles": ["css/pdf.css"]
}
```

With `stylesRelativePathFile` set to `true`, the same file is written relative to `docs/`:

```json
{
  "markdown-pdf.styles": ["../css/pdf.css"],
  "markdown-pdf.stylesRelativePathFile": true
}
```

Other ways to specify a stylesheet:

- A path that starts with `~` is resolved from your home directory.
- An absolute path can be used as it is.
- A URL that starts with `https://` can also be used. It is loaded at each export, so an internet connection is needed.
- Write a plain path. Do not wrap it in `file://`: a `file://` URL is not recognized as a path, and the stylesheet is not found.
- On Windows, write each `\` as `\\`, because settings.json is JSON.

```json
{
  "markdown-pdf.styles": [
    "~/markdown-pdf/common.css",
    "C:\\Users\\<USERNAME>\\Documents\\markdown-pdf.css"
  ]
}
```

<a id="styles-inline"></a>

## Embed your stylesheets in the output

By default, the exported HTML links to the files in [markdown-pdf.styles](options.md#markdown-pdfstyles) by their absolute path on your computer. The styles are lost when the HTML is opened where that path does not exist, for example on another computer, or in a Windows browser after exporting in WSL.

Set [markdown-pdf.stylesInline](options.md#markdown-pdfstylesinline) to `true` to embed the contents of these files in the output:

```json
{
  "markdown-pdf.styles": ["css/pdf.css"],
  "markdown-pdf.stylesInline": true
}
```

The following are not embedded:

- **Stylesheets given as a URL**: they stay links.
- **Stylesheets in VS Code's `markdown.styles` setting**: they stay links. To embed one, add it to `markdown-pdf.styles`.
- **Files that your CSS refers to**, such as fonts and images in `url(...)`, and stylesheets in `@import`: relative paths no longer work, because they are resolved from the exported HTML file instead of the CSS file. This also applies to PDF, PNG and JPEG output, where they are resolved from the Markdown file's folder. Use an `https://` URL, or a `data:` URI for fonts and images.
- **Images in the Markdown document**: to embed them in HTML output, see [Share an HTML file with its images](usage.md#embed-images).

A stylesheet also stays a link when the file cannot be read, is not saved as UTF-8, or contains the text `</style`. In these cases, a warning is written to the "Markdown PDF" output channel. The same applies to some more stylesheets when a document sets these options in its front matter. See "Stylesheets" in [Set options per document with front matter](usage.md#front-matter-keys).

<a id="emoji-size"></a><a id="how-can-i-change-emoji-size-"></a>

## Change the emoji size

To change the emoji size, add the following to your stylesheet in [markdown-pdf.styles](options.md#markdown-pdfstyles):

```css
.emoji {
  height: 2em;
}
```

<a id="page-break"></a>

## Page Break

To insert a page break, put the following on a line of its own:

``` html
<div class="page"></div>
```

The self-closing form `<div class="page"/>` also works in PDF, but it is not recommended: in HTML output it is not normalized, so the content after it ends up inside the page-break element.

<a id="avoid-page-splits"></a>

## Keep blocks from splitting across pages

Code blocks and tables are split at page boundaries. To move a code block or table that does not fit in the rest of the page to the next page instead, add this to your stylesheet in [markdown-pdf.styles](options.md#markdown-pdfstyles):

```css
pre, table {
  page-break-inside: avoid;
}
```

A block taller than one page is still split.

Diagrams and images behave differently: when one does not fit in the space left on the page, it moves to the next page and leaves a blank area, and one taller than a page is cut at the page boundary. To keep each diagram and image on one page, limit its height:

```css
.mermaid svg,
img {
  max-height: 22cm;
}
```

`22cm` fits A4 with the default margins. For other paper sizes or margins, use a value a little smaller than the printable height of the page.

<a id="css-recipes"></a>

## CSS recipes

Do not edit the CSS files in the extension folder: they are replaced when the extension is updated. Write your rules in your own CSS file and add it to [markdown-pdf.styles](options.md#markdown-pdfstyles) (see [Paths in markdown-pdf.styles](#styles-path)):

```json
{
  "markdown-pdf.styles": ["css/pdf.css"]
}
```

Your stylesheets are loaded after the built-in ones, so a rule with the same selector overrides the default.

### Code font and size

```css
/* Code blocks */
pre code {
  font-family: "Courier New", monospace;
  font-size: 12px;
}

/* Inline code */
:not(pre):not(.hljs) > code {
  font-family: "Courier New", monospace;
  font-size: 0.9em;
}
```

Inline code needs the selector `:not(pre):not(.hljs) > code`. The built-in style for inline code uses it, and a plain `code` rule cannot override that style.

### Inline code color

```css
:not(pre):not(.hljs) > code {
  color: #A31515;
}
```

<a id="code-colors-by-format"></a>

### Different code colors in PDF and HTML

To use light code colors in PDF and dark ones in HTML, leave [markdown-pdf.highlightStyle](options.md#markdown-pdfhighlightstyle) at its default and add this line at the top of your stylesheet:

```css
@import url("https://cdn.jsdelivr.net/npm/highlight.js@11/styles/monokai.min.css") screen;
```

`screen` applies the style to HTML, PNG and JPEG. PDF, which uses `print`, keeps the default light colors. For another style, replace `monokai` with a name from the [list of styles](https://github.com/highlightjs/highlight.js/tree/11.11.1/src/styles).

- HTML, PNG and JPEG always get the same colors.
- Some colors and spacing of the default style remain where the added style does not set them.
- An internet connection is needed, both when you export and when the HTML is opened. To avoid this, copy the style into your stylesheet as described below.

To use the style without an internet connection:

1. Open the style file, for example [monokai.min.css](https://cdn.jsdelivr.net/npm/highlight.js@11/styles/monokai.min.css), in a browser and copy all of its content.
2. In the folder you opened in VS Code, create a file such as `code-colors.css`. Paste the content inside `@media screen { ... }`, and do not add the `@import` line:

   ```css
   @media screen {
     /* Paste the whole content of the style file here. It looks like this: */
     pre code.hljs { display: block; overflow-x: auto; padding: 1em }
     .hljs { background: #272822; color: #ddd }
     /* ... */
   }
   ```

3. Set the file in [markdown-pdf.styles](options.md#markdown-pdfstyles):

   ```json
   {
     "markdown-pdf.styles": ["code-colors.css"]
   }
   ```

The files are then placed like this. The setting stays the same for Markdown files in subfolders:

```text
my-project/
├── .vscode/
│   └── settings.json
├── code-colors.css
└── docs/
    └── manual.md
```

To put the file somewhere else, see [Paths in markdown-pdf.styles](#styles-path). To share the HTML as one file, see [Embed your stylesheets in the output](#styles-inline).

### Background color of the whole page

```css
@page {
  background-color: #f5f0e6;
}
```

This colors the whole sheet, including the margins. `body { background-color: ... }` colors only the content area. Keep [markdown-pdf.printBackground](options.md#markdown-pdfprintbackground) set to `true` (the default).

### Border on every page

```css
@page {
  border: 2px solid #000;
  padding: 5mm;
}
```

The border is drawn along the page margins set by `markdown-pdf.margin.*`.

### Heading line spacing

```css
h2 {
  line-height: 1.5;
}
```

### Vertical lines in tables

The built-in style draws only horizontal lines in tables, like VS Code's Markdown preview. To draw all cell borders, as on GitHub:

```css
table > thead > tr > th,
table > tbody > tr > td,
table > tbody > tr + tr > td {
  border: 1px solid #d0d7de;
}
```

### Keyboard keys

`<kbd>` tags are kept in the output but have no built-in style. To make them look like keys:

```css
kbd {
  display: inline-block;
  padding: 2px 5px;
  font-family: monospace;
  font-size: 0.85em;
  border: 1px solid #c6cbd1;
  border-bottom-color: #959da5;
  border-radius: 3px;
  box-shadow: inset 0 -1px 0 #959da5;
  background-color: #fafbfc;
}
```

### Checkboxes

To change only the color of the checkboxes in task lists:

```css
input[type="checkbox"] {
  accent-color: #d73a49;
}
```

To draw your own checkbox, remove the native look with `appearance: none` and style both states. This also removes the native check mark, so style the checked state yourself:

```css
input[type="checkbox"] {
  appearance: none;
  width: 1em;
  height: 1em;
  border: 1px solid #555;
  border-radius: 2px;
  vertical-align: middle;
}

input[type="checkbox"]:checked {
  background-color: #555;
}
```

To hide the list bullets of task list items only:

```css
li:has(> input[type="checkbox"]),
li:has(> p > input[type="checkbox"]) {
  list-style: none;
}
```

### Watermark

Put the watermark text in a [container](features.md#container) block:

```markdown
::: watermark
CONFIDENTIAL
:::
```

An element with `position: fixed` is printed on every page:

```css
.watermark {
  position: fixed;
  top: 40%;
  left: 0;
  width: 100%;
  text-align: center;
  font-size: 80px;
  color: rgba(0, 0, 0, 0.1);
  transform: rotate(-30deg);
  z-index: -1;
}
```

### Two columns

Wrap the text in a [container](features.md#container) block:

```markdown
::: two-columns
Text to show in two columns.
:::
```

```css
.two-columns {
  column-count: 2;
  column-gap: 2em;
}
```

### Using github-markdown.css

[github-markdown.css](https://github.com/sindresorhus/github-markdown-css) styles only elements inside an element with the class `markdown-body`, and the exported document has a plain `<body>`. Add the CSS file to `markdown-pdf.styles` and wrap the whole document in a [container](features.md#container) block, which renders as `<div class="markdown-body">`:

```markdown
::: markdown-body
# Title

Your document.
:::
```
