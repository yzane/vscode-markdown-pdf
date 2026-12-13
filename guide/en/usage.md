# Usage

[日本語](../ja/usage.md)

<a id="usage-commands"></a>

## Commands

Open a Markdown file, then run one of the following commands from the [Command Palette](#usage-command-palette) or from the editor's [right-click menu](#usage-menu). The same export commands are available in both places.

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

1. Open the Markdown file
1. Right click in the editor and select one of the [commands](#usage-commands)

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

![demo](../images/settings.gif)

<a id="front-matter-keys"></a>

## Front matter keys

YAML front matter at the top of a Markdown file can override a few settings for that document only. Only these six keys are read:

| Front matter key | Overrides | Value |
|---|---|---|
| `breaks` | [markdown-pdf.breaks](options.md#markdown-pdfbreaks) | `true` or `false` |
| `emoji` | [markdown-pdf.emoji](options.md#markdown-pdfemoji) | `true` or `false` |
| `plantumlOpenMarker` | [markdown-pdf.plantumlOpenMarker](options.md#markdown-pdfplantumlopenmarker) | text |
| `plantumlCloseMarker` | [markdown-pdf.plantumlCloseMarker](options.md#markdown-pdfplantumlclosemarker) | text |
| `math.enabled` | [markdown-pdf.math.enabled](options.md#markdown-pdfmathenabled) | `true` or `false` |
| `math.katex.macros` | [markdown-pdf.math.katex.macros](options.md#markdown-pdfmathkatexmacros) | macro name to definition; added to the macros in the setting, and a front matter macro wins when the names are the same |

Write the keys at the top level, without the `markdown-pdf.` prefix. `math.enabled` and `math.katex.macros` are nested:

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

All other settings cannot be changed in front matter. This includes the PDF layout settings such as [markdown-pdf.displayHeaderFooter](options.md#markdown-pdfdisplayheaderfooter), [markdown-pdf.headerTemplate](options.md#markdown-pdfheadertemplate) and [markdown-pdf.margin.top](options.md#markdown-pdfmargintop): set them in settings.json. To use different values for one project, put them in that folder's workspace settings (`.vscode/settings.json`).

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

The export commands appear only while the active editor is a Markdown file. Click in the Markdown editor, then open the Command Palette again.

### Combine several Markdown files into one PDF

Create a parent document that lists the files with [Include](features.md#include), and export the parent document:

```markdown
:[Chapter 1](chapter1.md)

:[Chapter 2](chapter2.md)
```

### Save the file to a local folder first

The file must be saved to a local folder. A new file that has never been saved, and files in a virtual workspace (for example, Azure DevOps), cannot be exported. Unsaved changes to a saved file are included in the export.
