# Usage

[日本語](../ja/usage.md)

<a id="usage-commands"></a>

## Commands

Run one of the following commands from the [Command Palette](#usage-command-palette) or from a [right-click menu](#usage-menu). The same export commands are available in both places.

In VS Code 1.119 or later, they also work while the Markdown preview opened with `Ctrl+Shift+V` (macOS: `Cmd+Shift+V`) is the active tab. The previewed document is exported.

| Command | Output |
|---|---|
| `Markdown PDF: Export (settings.json)` | The formats set in [markdown-pdf.type](options.md#markdown-pdftype) (default: pdf) |
| `Markdown PDF: Export (pdf)` | pdf |
| `Markdown PDF: Export (html)` | html |
| `Markdown PDF: Export (png)` | png |
| `Markdown PDF: Export (jpeg)` | jpeg |
| `Markdown PDF: Export (all: pdf, html, png, jpeg)` | pdf, html, png and jpeg |

`Markdown PDF: Output Diagnostics` is available from the Command Palette only. See [Output Diagnostics](#usage-output-diagnostics).

<a id="usage-command-palette"></a>

### Command Palette

1. Open the Markdown file
1. Press `F1` or `Ctrl+Shift+P` (macOS: `Cmd+Shift+P`)
1. Type `export` and select one of the [commands](#usage-commands)

![usage1](../images/usage1.gif)

<a id="usage-menu"></a>

### Menu

1. Right-click in one of these places:
   - the editor of a Markdown file
   - a Markdown file in the Explorer. The file does not have to be open. To export several files, select them first, then right-click one of the Markdown files. They are exported one after another. Items that are not Markdown files are skipped, and the export stops at a file that fails
   - the Markdown preview opened with `Ctrl+Shift+V` (macOS: `Cmd+Shift+V`) in VS Code 1.119 or later. The menu is not available in a preview opened to the side
1. Open **Markdown PDF** and select one of the [commands](#usage-commands). The names in this menu leave out `Markdown PDF:`

If [markdown-pdf.outputDirectory](options.md#markdown-pdfoutputdirectory) sends files with the same name from different folders to one folder, only the last one is kept.

![usage2](../images/usage2.gif)

<a id="usage-output-diagnostics"></a>

## Output Diagnostics

To collect environment information for a bug report, run `Markdown PDF: Output Diagnostics` from the Command Palette. The extension version, VS Code / OS information, the Chromium path and relevant settings are written to the **Markdown PDF** output channel. See [How do I troubleshoot a failed export?](troubleshooting.md#how-do-i-troubleshoot-a-failed-export).

<a id="usage-auto-convert"></a>

## Auto convert

1. Set `"markdown-pdf.convertOnSave": true` in your settings (see [Extension Settings](#usage-extension-settings))
1. Restart Visual Studio Code. The setting is read only when the extension starts
1. Open the Markdown file
1. Each time you save the file, it is converted to the formats set in [markdown-pdf.type](options.md#markdown-pdftype)

To exclude files from auto convert, use [markdown-pdf.convertOnSaveExclude](options.md#markdown-pdfconvertonsaveexclude).

<a id="usage-extension-settings"></a>

## Extension Settings

Markdown PDF settings start with `markdown-pdf.`. See [Options](options.md) for the full list. See also [Visual Studio Code User and Workspace Settings](https://code.visualstudio.com/docs/configure/settings).

- **Settings editor**: Select **File > Preferences > Settings** (`Ctrl+,`, macOS: `Cmd+,`) and type `markdown-pdf` in the search box.
- **settings.json**: Run `Preferences: Open User Settings (JSON)` (or `Preferences: Open Workspace Settings (JSON)`) from the Command Palette, and add `markdown-pdf.*` settings.

<a id="front-matter-keys"></a>

## Set options per document with front matter

To change settings for one document only, write them under `markdown-pdf:` in YAML front matter at the top of the Markdown file:

``` yaml
---
markdown-pdf:
  format: A5
  orientation: landscape
  margin:
    top: 2cm
  headerTemplate: ""
---
```

This document is exported on A5 paper in landscape orientation, with a top margin of 2 cm and without a header. Everything else follows your VS Code settings.

The key is the setting name without the `markdown-pdf.` prefix. A name that contains a `.`, such as `margin.top`, is written as nested keys as above, or on one line as `margin.top: 2cm`.

**Which settings can be used**

The "Front matter" column of the [option list](options.md#list) shows this:

| Mark | Meaning |
|---|---|
| ✓ | Can be used |
| ✓ (only false) | Can only be turned off, with `false`. A document cannot give itself permission to read files on your computer |
| ✓ (depends on sanitize) | Can be used only when [markdown-pdf.sanitize](options.md#markdown-pdfsanitize) in your VS Code settings is `"gfm-allow-style"` or `"none"`. See "Stylesheets" below |
| (empty) | Cannot be used. These settings are about your computer and VS Code, not about one document. For example, a document you receive should not be able to run a program or choose where files are written |

Set all other settings in settings.json. To use different values for one project, put them in that folder's workspace settings (`.vscode/settings.json`). The exception is [markdown-pdf.markdown-it-include.additionalFolders](options.md#markdown-pdfmarkdown-it-includeadditionalfolders), which works only in user or remote settings.

**Which value is used**

A setting under `markdown-pdf:` takes priority over the same setting in VS Code. Each setting is decided separately: if you write only `margin.top`, the other margins come from your VS Code settings.

**Empty values**

- `headerTemplate:` with nothing after the colon is the same as not writing it. Your VS Code setting is used.
- `headerTemplate: ""` hides the header, as in the VS Code settings.
- For settings whose default is `""`, writing `""` cancels the value from your VS Code settings: `pageRanges: ""` prints all pages, and `width: ""` turns off both `width` and `height`. Settings that always need a value, such as `format`, `orientation`, `scale` and `quality`, do not accept `""`.

**Paper size**

Write `format`, or both `width` and `height`. A `width` without a `height`, or the other way round, is ignored. If you write `format`, a `width` and `height` in your VS Code settings are not used.

**Stylesheets**

`styles` and `stylesRelativePathFile` depend on `markdown-pdf.sanitize`, because with the default `"gfm"` a document cannot bring its own CSS. `styles` is a list of `https://` or `http://` URLs, or paths that end with `.css`. Paths on another computer, such as `\\server\share\report.css`, cannot be used. The list replaces the one in your VS Code settings:

``` yaml
---
markdown-pdf:
  styles:
    - css/report.css
---
```

When `stylesInline` is `true` and the front matter sets `styles`, `stylesRelativePathFile` or `stylesInline`, a stylesheet is not embedded in the output if its real file name does not end with `.css` or if it contains `@import`. It stays a link, and a warning is written to the "Markdown PDF" output channel.

Relative paths work as in the setting. See [Paths in markdown-pdf.styles](styling.md#styles-path).

**Settings that also work without `markdown-pdf:`**

`breaks`, `emoji`, `plantumlOpenMarker`, `plantumlCloseMarker`, `math.enabled` and `math.katex.macros` can also be written directly in the front matter. In that case, write `math` as nested keys:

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

If a setting is in both places, the one under `markdown-pdf:` is used. Macros from both places are combined.

**When a setting is ignored**

A setting that cannot be used, or a value that is not accepted, is ignored, and the export continues. After a manual export, a notification appears; click **Show Details** to see which settings were ignored and why. With [Auto convert](#usage-auto-convert), the reasons are only in the **Markdown PDF** output channel. See [Why are my front matter settings ignored?](troubleshooting.md#front-matter-ignored).

<a id="auto-guess-encoding"></a>

## Auto guess encoding of files

Using `files.autoGuessEncoding` option of the Visual Studio Code is useful because it automatically guesses the character code. See [files.autoGuessEncoding](https://code.visualstudio.com/updates/v1_11#_auto-guess-encoding-of-files)

```javascript
"files.autoGuessEncoding": true,
```

<a id="usage-output-directory"></a>

## Output directory

To always save the output in a directory relative to the Markdown file, set [markdown-pdf.outputDirectory](options.md#markdown-pdfoutputdirectory) and set [markdown-pdf.outputDirectoryRelativePathFile](options.md#markdown-pdfoutputdirectoryrelativepathfile) to `true`.

For example, to output to the "output" directory in the same directory as the Markdown file, set it as follows.

```javascript
"markdown-pdf.outputDirectory" : "output",
"markdown-pdf.outputDirectoryRelativePathFile": true,
```

<a id="image-paths"></a>

## Paths of images

A relative path, such as `![](images/photo.png)`, starts from the folder of the document.

A path that starts with `/`, such as `![](/images/photo.png)` or `<img src="/images/photo.png">`, starts from the workspace folder that contains the document, as in the VS Code preview. When several folders are open, only the folder that contains the document is used.

If the image is not there, or the document is not in an open folder, the path is used as written: an absolute path on your computer, such as `/home/user/photo.png` (on Windows, on the drive of the document; in HTML output without embedded images, on the drive of the HTML file).

- **In an included file**, both kinds of paths start from the exported document or its workspace folder, not from the included file. A path that starts with `/` therefore points to the same image in every file.
- **In HTML output**, a path that starts with `/` is written as a relative path, such as `../images/photo.png`, when the image is in the workspace folder. Like other relative paths, it no longer works when the HTML file is moved without the images. To avoid this, [embed the images](#embed-images).
- **Links**, such as `[text](/docs/page.md)`, are not changed.

<a id="embed-images"></a>

## Share an HTML file with its images

By default, the exported HTML links to the images in your document. The images are lost when you send the HTML to someone, move it, or export it to another folder with [markdown-pdf.outputDirectory](options.md#markdown-pdfoutputdirectory).

Set [markdown-pdf.embedImages](options.md#markdown-pdfembedimages) to `true` to embed the images on your computer in the HTML file. If you also use your own stylesheets, turn on [markdown-pdf.stylesInline](styling.md#styles-inline) as well:

```json
{
  "markdown-pdf.embedImages": true,
  "markdown-pdf.stylesInline": true
}
```

Images written as `![](image.png)` and as `<img src="image.png">` are embedded, including images outside the folder of the document. The supported file types are PNG, JPEG, GIF, SVG, WebP, BMP, AVIF and ICO.

The following are not embedded:

- **Images on the web**, PlantUML diagrams and the Mermaid library: they are loaded from the internet when the HTML is opened.
- **Images in `srcset`**, for example in a `<picture>` element: the browser may choose one of them instead of the embedded image, and show a broken image.
- **Images that your CSS refers to** with `url(...)`.
- **Images in other HTML elements**, for example in an inline `<svg>` or the `poster` of a `<video>`. No notification appears for these.
- **Part of an SVG file**, such as `icons.svg#home`.
- **Files over 10 MB**, and images that would bring the total over 100 MB.
- **Images on another computer** (paths such as `\\server\share\image.png`), unless the document is on the same network share. In that case, write a path relative to the document.

An image also stays a link when the file is not found or cannot be read. When images on your computer were not embedded, a notification appears, and the reasons are written to the "Markdown PDF" output channel. With [automatic conversion](#usage-auto-convert), they are only written to the output channel.

**Do not turn this on for documents you do not trust.** Any image file on your computer that the document refers to is copied into the HTML file, and anyone you send the file to can see it.

<a id="usage-tips"></a>

## Usage tips

### Export files that do not end in .md

The export commands work on any file whose language mode is Markdown. Change the language mode with **Change Language Mode** (click the language name in the status bar), or associate the file extension with Markdown in settings.json:

```json
{
  "files.associations": {
    "*.txt": "markdown"
  }
}
```

### The commands do not appear in the Command Palette

The export commands appear only while the active tab is a Markdown file. They do not appear while a preview opened to the side is active. Click in the Markdown editor, then open the Command Palette again.

### Combine several Markdown files into one PDF

Create a parent document that lists the files with [Include](features.md#include), and export the parent document:

```markdown
:[Chapter 1](chapter1.md)

:[Chapter 2](chapter2.md)
```

### Save the file to a local folder first

The file must be saved to a local folder. A new file that has never been saved, and files in a virtual workspace (for example, Azure DevOps), cannot be exported. Unsaved changes to a saved file are included in the export.
