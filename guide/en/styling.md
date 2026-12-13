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

Other kinds of paths:

- A path that starts with `~` is resolved from your home directory.
- An absolute path can be used as it is.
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

## How can I change emoji size ?

1. Add the following to your stylesheet which was specified in the markdown-pdf.styles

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
