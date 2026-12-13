# Usage

[日本語](../ja/usage.md)

## Commands

Open a Markdown file, then run one of the following commands from the [Command Palette](#command-palette) or from the editor's [right-click menu](#menu). The same export commands are available in both places.

| Command | Output |
|---|---|
| `Markdown PDF: Export (settings.json)` | The formats set in [markdown-pdf.type](options.md#markdown-pdftype) (default: pdf) |
| `Markdown PDF: Export (pdf)` | pdf |
| `Markdown PDF: Export (html)` | html |
| `Markdown PDF: Export (png)` | png |
| `Markdown PDF: Export (jpeg)` | jpeg |
| `Markdown PDF: Export (all: pdf, html, png, jpeg)` | pdf, html, png and jpeg |

`Markdown PDF: Output Diagnostics` is available from the Command Palette only. See [Output Diagnostics](#output-diagnostics).

### Command Palette

1. Open the Markdown file
1. Press `F1` or `Ctrl+Shift+P` (macOS: `Cmd+Shift+P`)
1. Type `export` and select one of the [commands](#commands)

![usage1](../images/usage1.gif)

### Menu

1. Open the Markdown file
1. Right click in the editor and select one of the [commands](#commands)

![usage2](../images/usage2.gif)

## Output Diagnostics

To collect environment information for a bug report, run `Markdown PDF: Output Diagnostics` from the Command Palette. The extension version, VS Code / OS information, the Chromium path and relevant settings are written to the **Markdown PDF** output channel. See [How do I troubleshoot a failed export?](troubleshooting.md#how-do-i-troubleshoot-a-failed-export).

## Auto convert

1. Set `"markdown-pdf.convertOnSave": true` in your settings (see [Extension Settings](#extension-settings))
1. Restart Visual Studio Code. The setting is read only when the extension starts
1. Open the Markdown file
1. Each time you save the file, it is converted to the formats set in [markdown-pdf.type](options.md#markdown-pdftype)

To exclude files from auto convert, use [markdown-pdf.convertOnSaveExclude](options.md#markdown-pdfconvertonsaveexclude).

## Extension Settings

Markdown PDF settings start with `markdown-pdf.`. See [Options](options.md) for the full list. See also [Visual Studio Code User and Workspace Settings](https://code.visualstudio.com/docs/customization/userandworkspace).

- **Settings editor**: Select **File > Preferences > Settings** (`Ctrl+,`, macOS: `Cmd+,`) and type `markdown-pdf` in the search box.
- **settings.json**: Run `Preferences: Open User Settings (JSON)` (or `Preferences: Open Workspace Settings (JSON)`) from the Command Palette, and add `markdown-pdf.*` settings.

![demo](../images/settings.gif)

## Auto guess encoding of files

Using `files.autoGuessEncoding` option of the Visual Studio Code is useful because it automatically guesses the character code. See [files.autoGuessEncoding](https://code.visualstudio.com/updates/v1_11#_auto-guess-encoding-of-files)

```javascript
"files.autoGuessEncoding": true,
```

## Output directory

If you always want to output to the relative path directory from the Markdown file.

For example, to output to the "output" directory in the same directory as the Markdown file, set it as follows.

```javascript
"markdown-pdf.outputDirectory" : "output",
"markdown-pdf.outputDirectoryRelativePathFile": true,
```
