# Options

[日本語](../ja/options.md)

### List

|Category|Option name|[Configuration scope](https://code.visualstudio.com/api/references/contribution-points#Configuration-property-schema)|[Front matter](usage.md#front-matter-keys)|
|:---|:---|:---|:---|
|[Save options](#save-options)|[markdown-pdf.type](#markdown-pdftype)| | |
||[markdown-pdf.convertOnSave](#markdown-pdfconvertonsave)| | |
||[markdown-pdf.convertOnSaveExclude](#markdown-pdfconvertonsaveexclude)| | |
||[markdown-pdf.outputDirectory](#markdown-pdfoutputdirectory)| | |
||[markdown-pdf.outputDirectoryRelativePathFile](#markdown-pdfoutputdirectoryrelativepathfile)| | |
|[Styles options](#styles-options)|[markdown-pdf.styles](#markdown-pdfstyles)| |✓ (depends on sanitize)|
||[markdown-pdf.stylesRelativePathFile](#markdown-pdfstylesrelativepathfile)| |✓ (depends on sanitize)|
||[markdown-pdf.stylesInline](#markdown-pdfstylesinline)| |✓|
||[markdown-pdf.includeDefaultStyles](#markdown-pdfincludedefaultstyles)| |✓|
|[Syntax highlight options](#syntax-highlight-options)|[markdown-pdf.highlight](#markdown-pdfhighlight)| |✓|
||[markdown-pdf.highlightStyle](#markdown-pdfhighlightstyle)| |✓|
|[Markdown options](#markdown-options)|[markdown-pdf.breaks](#markdown-pdfbreaks)| |✓|
|[Emoji options](#emoji-options)|[markdown-pdf.emoji](#markdown-pdfemoji)| |✓|
|[Configuration options](#configuration-options)|[markdown-pdf.executablePath](#markdown-pdfexecutablepath)| | |
||[markdown-pdf.chromium.autoDownload](#markdown-pdfchromiumautodownload)| | |
||[markdown-pdf.StatusbarMessageTimeout](#markdown-pdfstatusbarmessagetimeout)| | |
|[Common Options](#common-options)|[markdown-pdf.scale](#markdown-pdfscale)| |✓|
|[HTML options](#html-options)|[markdown-pdf.embedImages](#markdown-pdfembedimages)| |✓ (only false)|
|[PDF options](#pdf-options)|[markdown-pdf.displayHeaderFooter](#markdown-pdfdisplayheaderfooter)|resource|✓|
||[markdown-pdf.headerTemplate](#markdown-pdfheadertemplate)|resource|✓|
||[markdown-pdf.footerTemplate](#markdown-pdffootertemplate)|resource|✓|
||[markdown-pdf.printBackground](#markdown-pdfprintbackground)|resource|✓|
||[markdown-pdf.orientation](#markdown-pdforientation)|resource|✓|
||[markdown-pdf.pageRanges](#markdown-pdfpageranges)|resource|✓|
||[markdown-pdf.format](#markdown-pdfformat)|resource|✓|
||[markdown-pdf.width](#markdown-pdfwidth)|resource|✓|
||[markdown-pdf.height](#markdown-pdfheight)|resource|✓|
||[markdown-pdf.margin.top](#markdown-pdfmargintop)|resource|✓|
||[markdown-pdf.margin.bottom](#markdown-pdfmarginbottom)|resource|✓|
||[markdown-pdf.margin.right](#markdown-pdfmarginright)|resource|✓|
||[markdown-pdf.margin.left](#markdown-pdfmarginleft)|resource|✓|
|[PNG JPEG options](#png-jpeg-options)|[markdown-pdf.quality](#markdown-pdfquality)| |✓|
||[markdown-pdf.clip.x](#markdown-pdfclipx)| |✓|
||[markdown-pdf.clip.y](#markdown-pdfclipy)| |✓|
||[markdown-pdf.clip.width](#markdown-pdfclipwidth)| |✓|
||[markdown-pdf.clip.height](#markdown-pdfclipheight)| |✓|
||[markdown-pdf.omitBackground](#markdown-pdfomitbackground)| |✓|
|[PlantUML options](#plantuml-options)|[markdown-pdf.plantumlOpenMarker](#markdown-pdfplantumlopenmarker)| |✓|
||[markdown-pdf.plantumlCloseMarker](#markdown-pdfplantumlclosemarker)| |✓|
||[markdown-pdf.plantumlServer](#markdown-pdfplantumlserver)| | |
|[markdown-it-include options](#markdown-it-include-options)|[markdown-pdf.markdown-it-include.enable](#markdown-pdfmarkdown-it-includeenable)| |✓ (only false)|
||[markdown-pdf.markdown-it-include.additionalFolders](#markdown-pdfmarkdown-it-includeadditionalfolders)|machine| |
|[mermaid options](#mermaid-options)|[markdown-pdf.mermaidServer](#markdown-pdfmermaidserver)| | |
|[math options](#math-options)|[markdown-pdf.math.enabled](#markdown-pdfmathenabled)| |✓|
||[markdown-pdf.math.katex.macros](#markdown-pdfmathkatexmacros)| |✓|
|[Sanitize options](#sanitize-options)|[markdown-pdf.sanitize](#markdown-pdfsanitize)| | |

### Save options

#### `markdown-pdf.type`
  - Output format: pdf, html, png, jpeg
  - Multiple output formats support
  - Default: pdf

```javascript
"markdown-pdf.type": [
  "pdf",
  "html",
  "png",
  "jpeg"
],
```

#### `markdown-pdf.convertOnSave`
  - Enable Auto convert on save
  - boolean. Default: false
  - To apply the settings, you need to restart Visual Studio Code

#### `markdown-pdf.convertOnSaveExclude`
  - Files that `markdown-pdf.convertOnSave` does not export, as a list of regular expressions
  - They are matched against the file name only, not the folder
  - All `\` need to be written as `\\`

```javascript
"markdown-pdf.convertOnSaveExclude": [
  "^work",
  "work.md$",
  "work|test",
  "[0-9][0-9][0-9][0-9]-work",
  "\\.draft\\.md$"
],
```

#### `markdown-pdf.outputDirectory`
  - Output Directory
  - All `\` need to be written as `\\` (Windows)

```javascript
"markdown-pdf.outputDirectory": "C:\\work\\output",
```

  - Relative path
    - If you open the `Markdown file`, it will be interpreted as a relative path from the file
    - If you open a `folder`, it will be interpreted as a relative path from the root folder
    - If you open the `workspace`, it will be interpreted as a relative path from each root folder
      - See [Multi-root Workspaces](https://code.visualstudio.com/docs/editor/multi-root-workspaces)

```javascript
"markdown-pdf.outputDirectory": "output",
```

  - Relative path (home directory)
    - If path starts with  `~`, it will be interpreted as a relative path from the home directory

```javascript
"markdown-pdf.outputDirectory": "~/output",
```

  - If you set a directory with a `relative path`, it will be created if the directory does not exist
  - If you set a directory with an `absolute path`, an error occurs if the directory does not exist

#### `markdown-pdf.outputDirectoryRelativePathFile`
  - If `markdown-pdf.outputDirectoryRelativePathFile` option is set to `true`, the relative path set with [markdown-pdf.outputDirectory](#markdown-pdfoutputdirectory) is interpreted as relative from the file
  - It can be used to avoid relative paths from folders and workspaces
  - boolean. Default: false

### Styles options

#### `markdown-pdf.styles`
  - A list of stylesheets to use, given as local paths or URLs that start with `https://`
  - If the file does not exist, it will be skipped
  - For how relative paths are resolved, and how to write `~` and absolute paths, see [Paths in markdown-pdf.styles](styling.md#styles-path)

```javascript
"markdown-pdf.styles": [
  "css/markdown-pdf.css",
  "https://xxx/markdown-pdf.css"
],
```

#### `markdown-pdf.stylesRelativePathFile`

  - If `markdown-pdf.stylesRelativePathFile` option is set to `true`, the relative path set with [markdown-pdf.styles](#markdown-pdfstyles) is interpreted as relative from the file
  - With the default `false`, a relative path is interpreted as relative from the workspace folder that contains the Markdown file, and from the Markdown file only when the file is not in an open folder. See [Paths in markdown-pdf.styles](styling.md#styles-path)
  - It can be used to avoid relative paths from folders and workspaces
  - boolean. Default: false

#### `markdown-pdf.stylesInline`
  - If set to `true`, the contents of the local stylesheets in [markdown-pdf.styles](#markdown-pdfstyles) are embedded in the output instead of being linked
  - Use it when you share or move an exported HTML file without its stylesheets. For what is not embedded, see [Embed your stylesheets in the output](styling.md#styles-inline)
  - boolean. Default: false

#### `markdown-pdf.includeDefaultStyles`
  - Enable the inclusion of default Markdown styles (VSCode, markdown-pdf)
  - boolean. Default: true

### Syntax highlight options

#### `markdown-pdf.highlight`
  - Enable Syntax highlighting
  - boolean. Default: true

#### `markdown-pdf.highlightStyle`
  - Set the current `highlight.js` style file name. Examples: `github.css`, `monokai.css`, `base16/solarized-dark.css`
  - [file name list](https://github.com/highlightjs/highlight.js/tree/11.11.1/src/styles)
  - [highlight.js demo](https://highlightjs.org/demo)
  - To use different colors in PDF and HTML, see [Different code colors in PDF and HTML](styling.md#code-colors-by-format)

```javascript
"markdown-pdf.highlightStyle": "github.css",
```

### Markdown options

#### `markdown-pdf.breaks`
  - Enable line breaks
  - boolean. Default: false

### Emoji options

#### `markdown-pdf.emoji`
  - Enable emoji. [EMOJI CHEAT SHEET](https://www.webfx.com/tools/emoji-cheat-sheet/)
  - boolean. Default: true

### Configuration options

#### `markdown-pdf.executablePath`
  - Path to a Google Chrome, Microsoft Edge, or Chromium executable to run instead of the browser Markdown PDF would otherwise select
  - See [How is the Chromium browser selected?](chromium.md#how-is-the-chromium-browser-selected) for how this setting interacts with installed browser detection and the managed Chromium download
  - All `\` need to be written as `\\` (Windows)
  - The setting is read at each export, so a change applies from the next export without restarting Visual Studio Code

```javascript
"markdown-pdf.executablePath": "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe"
```

#### `markdown-pdf.chromium.autoDownload`
  - Automatically download a managed Chromium when no installed browser is found
  - boolean. Default: true
  - When `false`, Markdown PDF does not download Chromium and uses only [markdown-pdf.executablePath](#markdown-pdfexecutablepath), an installed Google Chrome / Microsoft Edge / Chromium, or a Chromium that was already downloaded earlier and is still in the cache. Export fails if none is available.
  - See [How is the Chromium browser selected?](chromium.md#how-is-the-chromium-browser-selected) for the full resolution order

```javascript
"markdown-pdf.chromium.autoDownload": true
```

#### `markdown-pdf.StatusbarMessageTimeout`
  - How long a status bar message (for example, the exported file name) is shown, in milliseconds
  - number. Default: 10000

```javascript
"markdown-pdf.StatusbarMessageTimeout": 10000
```

### Common Options

#### `markdown-pdf.scale`
  - Scale of the page rendering. Applies to PDF output only
  - number. Default: 1

```javascript
"markdown-pdf.scale": 1
```

### HTML options

#### `markdown-pdf.embedImages`
  - If set to `true`, local images in the document are embedded in the exported HTML file instead of being linked
  - HTML output only
  - Use it when you share or move an exported HTML file. For what is not embedded, see [Share an HTML file with its images](usage.md#embed-images)
  - Do not enable it for documents you do not trust: any image file on your computer that the document refers to is copied into the HTML file
  - boolean. Default: false

### PDF options

  - pdf only. [puppeteer page.pdf options](https://github.com/puppeteer/puppeteer/blob/main/docs/api/puppeteer.pdfoptions.md)

#### `markdown-pdf.displayHeaderFooter`
  - Enables header and footer display
  - boolean. Default: true
  - Activating this option will display both the header and footer
  - If you wish to display only one of them, set the template of the other to an empty string (`""`). See [Hide only the header or only the footer](headers-footers.md#hide-header-or-footer)
  - For custom CSS, images, links and layout in the templates, see [Styles and images in PDF headers and footers](headers-footers.md#header-footer-styles-and-images) and [Header and footer recipes](headers-footers.md#header-footer-recipes)
  - To hide the header
    ```javascript
    "markdown-pdf.headerTemplate": "",
    ```
  - To hide the footer
    ```javascript
    "markdown-pdf.footerTemplate": "",
    ```

#### `markdown-pdf.headerTemplate`
  - Specifies the HTML template for outputting the header
  - To use this option, you must set `markdown-pdf.displayHeaderFooter` to `true`
  - For custom CSS or images, see [Styles and images in PDF headers and footers](headers-footers.md#header-footer-styles-and-images)
  - `<span class='date'></span>` : formatted print date. The format depends on the environment
  - `<span class='title'></span>` : markdown file name
  - `<span class='url'></span>` : markdown full path name
  - `<span class='pageNumber'></span>` : current page number
  - `<span class='totalPages'></span>` : total pages in the document
  - `%%ISO-DATETIME%%` : current date and time (UTC) in ISO-based format (`YYYY-MM-DD hh:mm:ss`)
  - `%%ISO-DATE%%` : current date (UTC) in ISO-based format (`YYYY-MM-DD`)
  - `%%ISO-TIME%%` : current time (UTC) in ISO-based format (`hh:mm:ss`)
  - `%%LOCAL-DATETIME%%` : current date and time in your time zone (`YYYY-MM-DD hh:mm:ss`)
  - `%%LOCAL-DATE%%` : current date in your time zone (`YYYY-MM-DD`)
  - `%%LOCAL-TIME%%` : current time in your time zone (`hh:mm:ss`)
  - `%%LOCAL-DATE:format%%` / `%%LOCAL-TIME:format%%` : the same date or time in the format you write. For example, at 9:05 on January 5, 2026, `%%LOCAL-DATE:DD/MM/YYYY%% %%LOCAL-TIME:hh:mm%%` prints `05/01/2026 09:05`
    - Date: `YYYY` (year), `MM` / `M` (month), `DD` / `D` (day). Time: `hh` / `h` (hour, 24-hour clock), `mm` / `m` (minute), `ss` / `s` (second). Double letters add a leading zero. Uppercase and lowercase letters work the same, so `mm` is always the month in `LOCAL-DATE` and the minute in `LOCAL-TIME`
    - Other text is printed as it is, including unsupported forms such as `MMM` and `YY`. A word is replaced only when all of it is made of the forms above for that placeholder. In `LOCAL-TIME`, for example, `hhmm` and a single `h` are replaced, but `hhmmJST` is not. To print a letter that would be replaced, or to put letters right next to the value, write them outside the placeholder: `%%LOCAL-TIME:hh%%h%%LOCAL-TIME:mm%%` prints `09h05`
    - Month names, days of the week and AM/PM are not supported
    - The format cannot contain `%`, `<` or `>`. Write HTML tags outside the placeholder: `<b>%%LOCAL-DATE:DD/MM/YYYY%%</b>`. Also write hexadecimal character references such as `&#x2D;` outside, because the letters in them can be replaced
    - `%%LOCAL-DATETIME%%` does not take a format. Write the date and the time side by side as in the example above
    - In WSL, SSH and Dev Containers, the time zone of the remote environment is used
  - The `%%ISO-...%%` placeholders use UTC, not the time zone of your computer, so depending on the time of day the date can differ from your local date. To print the local date and time, use the `%%LOCAL-...%%` placeholders
  - Default (version 1.5.0 and later): Displays the Markdown file name and the date using `%%ISO-DATE%%`
    ```javascript
    "markdown-pdf.headerTemplate": "<div style=\"font-size: 9px; margin-left: 1cm;\"> <span class='title'></span></div> <div style=\"font-size: 9px; margin-left: auto; margin-right: 1cm; \">%%ISO-DATE%%</div>",
    ```
  - Default (version 1.4.4 and earlier): Displays the Markdown file name and the date using `<span class='date'></span>`
    ```javascript
    "markdown-pdf.headerTemplate": "<div style=\"font-size: 9px; margin-left: 1cm;\"> <span class='title'></span></div> <div style=\"font-size: 9px; margin-left: auto; margin-right: 1cm; \"> <span class='date'></span></div>",
    ```

#### `markdown-pdf.footerTemplate`
  - Specifies the HTML template for outputting the footer
  - For more details, refer to [markdown-pdf.headerTemplate](#markdown-pdfheadertemplate)
  - Default: Displays the {current page number} / {total pages in the document}
    ```javascript
    "markdown-pdf.footerTemplate": "<div style=\"font-size: 9px; margin: 0 auto;\"> <span class='pageNumber'></span> / <span class='totalPages'></span></div>",
    ```

#### `markdown-pdf.printBackground`
  - Print background graphics
  - boolean. Default: true

#### `markdown-pdf.orientation`
  - Paper orientation
  - portrait or landscape
  - Default: portrait

#### `markdown-pdf.pageRanges`
  - Paper ranges to print, e.g., '1-5, 8, 11-13'
  - Default: all pages

```javascript
"markdown-pdf.pageRanges": "1,4-",
```

#### `markdown-pdf.format`
  - Paper format
  - Letter, Legal, Tabloid, Ledger, A0, A1, A2, A3, A4, A5, A6
  - Default: A4

```javascript
"markdown-pdf.format": "A4",
```

#### `markdown-pdf.width`
#### `markdown-pdf.height`
  - Paper width / height, accepts values labeled with units(mm, cm, in, px)
  - Set both the width and the height
  - If it is set, it overrides the markdown-pdf.format option

```javascript
"markdown-pdf.width": "10cm",
"markdown-pdf.height": "20cm",
```

#### `markdown-pdf.margin.top`
#### `markdown-pdf.margin.bottom`
#### `markdown-pdf.margin.right`
#### `markdown-pdf.margin.left`
  - Paper margins.units(mm, cm, in, px)

```javascript
"markdown-pdf.margin.top": "1.5cm",
"markdown-pdf.margin.bottom": "1cm",
"markdown-pdf.margin.right": "1cm",
"markdown-pdf.margin.left": "1cm",
```

### PNG, JPEG options

  - png and jpeg only. [puppeteer page.screenshot options](https://github.com/puppeteer/puppeteer/blob/main/docs/api/puppeteer.screenshotoptions.md)

#### `markdown-pdf.quality`
  - jpeg only. The quality of the image, between 0-100. Not applicable to png images

```javascript
"markdown-pdf.quality": 100,
```

#### `markdown-pdf.clip.x`
#### `markdown-pdf.clip.y`
#### `markdown-pdf.clip.width`
#### `markdown-pdf.clip.height`
  - An object which specifies clipping region of the page
  - Set all four values. If one is missing, the whole page is captured
  - number

```javascript
//  x-coordinate of top-left corner of clip area
"markdown-pdf.clip.x": 0,

// y-coordinate of top-left corner of clip area
"markdown-pdf.clip.y": 0,

// width of clipping area
"markdown-pdf.clip.width": 1000,

// height of clipping area
"markdown-pdf.clip.height": 1000,
```

#### `markdown-pdf.omitBackground`
  - Hides default white background and allows capturing screenshots with transparency
  - boolean. Default: false

### PlantUML options

#### `markdown-pdf.plantumlOpenMarker`
  - Opening delimiter for the `@startuml` / `@enduml` block marker syntax. Change this if you want to use a different start marker.
  - Default: @startuml

#### `markdown-pdf.plantumlCloseMarker`
  - Closing delimiter for the `@startuml` / `@enduml` block marker syntax. Change this if you want to use a different end marker.
  - Default: @enduml

#### `markdown-pdf.plantumlServer`
  - Plantuml server. e.g. http://localhost:8080
  - Default: http://www.plantuml.com/plantuml
  - For example, to run Plantuml Server locally [#139](https://github.com/yzane/vscode-markdown-pdf/issues/139) :
    ```
    docker run -d -p 8080:8080 plantuml/plantuml-server:jetty
    ```
    [plantuml/plantuml-server - Docker Hub](https://hub.docker.com/r/plantuml/plantuml-server/)

### markdown-it-include options

#### `markdown-pdf.markdown-it-include.enable`
  - Enable markdown-it-include.
  - boolean. Default: true

#### `markdown-pdf.markdown-it-include.additionalFolders`
  - Folders outside the workspace folder that files can be included from.
  - Use absolute paths or paths that start with `~/`.
  - This setting works only in user or remote settings, not in workspace settings.
  - An entry that is not an existing folder written this way is ignored and recorded in the log.
  - array of strings. Default: []

```javascript
"markdown-pdf.markdown-it-include.additionalFolders": [
  "~/shared-notes"
],
```

### mermaid options

#### `markdown-pdf.mermaidServer`
  - mermaid server
  - Default: https://unpkg.com/mermaid/dist/mermaid.min.js
  - The default URL always loads the latest Mermaid. To pin the version, see [Mermaid version and supported diagrams](features.md#mermaid-version)

### math options

#### `markdown-pdf.math.enabled`
  - Enable math rendering via KaTeX for `$…$`, `$$…$$`, `\(…\)`, `\[…\]`, and ` ```math ` fenced code blocks.
  - Matches the behavior of VS Code's built-in Markdown preview.
  - Set to `false` to turn math off. ` ```math ` is then an ordinary code block, and everything else follows the usual Markdown rules: `$` is printed as it is, and `\(` and `\[` are printed as `(` and `[` (use this if your document contains `$X$`-style placeholders that should not be parsed as math).
  - To disable math in a single document only, escape the `$` as `\$` at the call site, or override this setting via YAML front matter:

    ```yaml
    ---
    math:
      enabled: false
    ---
    ```
  - boolean. Default: true

#### `markdown-pdf.math.katex.macros`
  - User-defined [KaTeX macros](https://katex.org/docs/options.html) passed to the KaTeX renderer.
  - Example: `{ "\\RR": "\\mathbb{R}" }`
  - Per-document macros can be supplied via YAML front matter. They are added to the macros in this setting, and take precedence when the names are the same:

    ```yaml
    ---
    math:
      katex:
        macros:
          "\\RR": "\\mathbb{R}"
    ---
    ```
  - Default: {}

### Sanitize options

#### `markdown-pdf.sanitize`
  - Sanitization mode for raw HTML in Markdown
  - `"gfm"`: Strip GFM's disallowed tags, `<object>`, `<embed>` and `<link>` tags, and dangerous attributes (default)
  - `"gfm-allow-style"`: Same as `"gfm"` but keeps `<style>` and `<link>` elements
  - `"none"`: Disable sanitization (legacy behavior, not recommended)
  - Default: `"gfm"`

```javascript
"markdown-pdf.sanitize": "gfm",
```
