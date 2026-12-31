# Change Log

## X.Y.Z (YYYY/MM/DD)

### Breaking Changes

* Includes (`:[label](path.md)`) can now read only Markdown, text, HTML, SVG and PlantUML files in the workspace folder that contains the document, or in the folder of the document when it is outside the workspace. A link to another file type stays an ordinary link. To include from other folders, add them to the new `markdown-pdf.markdown-it-include.additionalFolders` setting. See [Why is a file not included?](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/troubleshooting.md#include-outside-folders)
* Each included file is now read on its own. The output changes when one table, paragraph or numbered list is split across files, and an include inside an HTML block is no longer expanded unless blank lines surround it. See [Why does a document with includes look different?](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/troubleshooting.md#include-output-changes)
* In a document that includes files, some Mermaid diagrams written as raw HTML, and `::: mermaid` blocks, are not drawn (write them as `mermaid` code blocks), the `href` of `<base>` and the `loading` attribute are removed, and `themeCSS`, `fontFamily` and `altFontFamily` set inside a diagram are ignored. This does not apply when `markdown-pdf.sanitize` is `"none"`. See [Includes and raw HTML](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/troubleshooting.md#includes-and-raw-html)
* The front matter of an included Markdown file is no longer printed. It used to appear in the output as a horizontal line and a heading. This also affects an included file that starts with a `---` line when the text up to the next `---` line looks like front matter (`name: text`). See [Why does a document with includes look different?](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/troubleshooting.md#include-output-changes)
* Sanitization now also covers `<object>`, `<embed>` and `<link>`: with `markdown-pdf.sanitize` set to `"gfm"` (default) or `"gfm-allow-style"`, `<object>` and `<embed>` tags in the Markdown body are removed. `"gfm"` also removes `<link>`; `"gfm-allow-style"` keeps it. The content between `<object>` and `</object>`, such as a fallback image, is kept; without it, nothing is shown. To show an SVG file, use `<img>` or a Markdown image; to load a stylesheet, use `markdown-pdf.styles`
* A line that starts with `[^label]:` is now a footnote. It moves to the end of the document, and is not printed when nothing refers to it. To print it as text, write `\[^label]:`. See [Footnotes](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/features.md#footnotes)
* Markers set with `plantumlOpenMarker` and `plantumlCloseMarker` in the front matter now apply only to the main document, not to the files it includes. Included files use the markers from your settings

### Changes

* Add `markdown-pdf.stylesInline` option (default: `false`) to embed local stylesheets from `markdown-pdf.styles` in the output instead of linking to them, so that an exported HTML file keeps its styles when it is opened on another computer [#427](https://github.com/yzane/vscode-markdown-pdf/pull/427)
* Add `markdown-pdf.embedImages` option (default: `false`) to embed local images in the exported HTML file instead of linking to them, so that the images are still shown when the file is moved or sent to someone [#236](https://github.com/yzane/vscode-markdown-pdf/issues/236)
* Add `%%LOCAL-DATE%%`, `%%LOCAL-TIME%%` and `%%LOCAL-DATETIME%%` to `markdown-pdf.headerTemplate` and `markdown-pdf.footerTemplate` to print the date and time in your time zone. The date and the time can also be printed in the format you want, such as `%%LOCAL-DATE:DD/MM/YYYY%%` and `%%LOCAL-TIME:hh:mm%%` [#74](https://github.com/yzane/vscode-markdown-pdf/issues/74) [#95](https://github.com/yzane/vscode-markdown-pdf/issues/95) [#210](https://github.com/yzane/vscode-markdown-pdf/issues/210)
* Add support for footnotes (`[^1]` in the text and `[^1]: note` on its own line), as on GitHub. The notes are listed at the end of the document. Previously, `[^1]` was printed as text or became a link. See [Footnotes](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/features.md#footnotes) [#131](https://github.com/yzane/vscode-markdown-pdf/issues/131) [#229](https://github.com/yzane/vscode-markdown-pdf/issues/229) [#250](https://github.com/yzane/vscode-markdown-pdf/pull/250)
* Full-width spaces and no-break spaces at the start and end of a paragraph or a heading are now kept in the output, such as the indent at the start of a Japanese paragraph. Previously, they were removed
* Add settings for one document: most settings, such as the paper size, margins, header, footer and code colors, can now be written under `markdown-pdf:` in the front matter. Until now, `markdown-pdf:` in front matter had no effect. Settings such as `executablePath` and `outputDirectory` cannot be used there, so that a document you receive cannot run a program or choose where files are written. A notification or the log tells you when a setting was ignored. See [Set options per document with front matter](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/usage.md#front-matter-keys) [#82](https://github.com/yzane/vscode-markdown-pdf/issues/82) [#147](https://github.com/yzane/vscode-markdown-pdf/issues/147) [#173](https://github.com/yzane/vscode-markdown-pdf/issues/173) [#376](https://github.com/yzane/vscode-markdown-pdf/pull/376)
* Add the export commands to the right-click menu of Markdown files in the Explorer and of the Markdown preview opened with `Ctrl+Shift+V` (VS Code 1.119 or later). Select several Markdown files in the Explorer to export them one after another. In the editor, the commands are now grouped in a "Markdown PDF" submenu. See [Menu](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/usage.md#usage-menu)
* Images whose path starts with `/`, such as `![](/images/photo.png)`, are now found in the workspace folder that contains the document, as in the VS Code preview. If the image is not there, the path is used as written, as before. In HTML output, the path of an image found this way is written relative to the document (`../images/photo.png`). See [Paths of images](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/usage.md#image-paths) [#90](https://github.com/yzane/vscode-markdown-pdf/issues/90) [#447](https://github.com/yzane/vscode-markdown-pdf/issues/447)
* If you use the browser that Markdown PDF downloads, it is downloaded once more at the first PDF, PNG or JPEG export after this update, because it is now kept in another folder. If the download fails or `markdown-pdf.chromium.autoDownload` is `false`, the one you already have is used
* Slim the README down to an overview and move the detailed documentation into the new user guide (`guide/`), available in English and Japanese

### Fixes

* Fix: code in an included file that shows the include syntax was expanded, and the export could run without ending
* Fix: the whole export failed when an included file could not be read, for example because of its permissions. The error is now shown where the include is, and the export continues
* Fix: a byte order mark at the start of an included file stayed in the text, so a heading on the first line was not a heading
* Security: includes are limited to the folders and file types described above, and are limited in number, total size and depth
* Security: each included file is read on its own, so its text does not become part of a link URL or image address written in another file, and cannot complete an HTML tag left open there (except when `markdown-pdf.sanitize` is `"none"`)
* Security: include warnings in notifications no longer contain text from the document, setting values shown in notifications can no longer become links, and include error messages in the exported file no longer add the full path of the file
* Fix: when the automatic browser download was interrupted, or an export was started while it was running, PDF, PNG and JPEG export kept failing until the folder was deleted by hand. The browser is now downloaded again automatically [#445](https://github.com/yzane/vscode-markdown-pdf/issues/445)
* Fix: export failed when a newer browser could not be downloaded, even if the one downloaded earlier was still usable
* Fix: a browser download that started during an export did not use the `http.proxy` setting and showed no progress in the status bar
* Fix: when a document was edited during an export to several formats, the files could have different contents
* Fix: text after display math on the same line (e.g. `\[x\] where x is ...`) was missing from the output
* Fix: export failed with `No active Editor!` while a Markdown preview opened with `Ctrl+Shift+V` was the active tab (VS Code 1.119 or later), or exported another document that was visible next to it. The document shown in the preview is now exported [#456](https://github.com/yzane/vscode-markdown-pdf/issues/456) [#458](https://github.com/yzane/vscode-markdown-pdf/pull/458)
* Fix: with `markdown-pdf.convertOnSave`, saving a file exported the document in the active editor even when another file was saved, and failed while the Markdown preview was the active tab. The saved document is now exported
* Fix: display math opened with `\[` in a list item could take in the text after the list, up to the next `\]`
* Fix: stylesheets set by URL in `markdown-pdf.styles` were not applied when the URL contained `@` (e.g. a versioned CDN URL such as `water.css@2`)
* Fix: the whole export failed when the path or URL of one image contained percent-encoding that is not valid UTF-8 (e.g. `![](img%FF.png)`). PDF, PNG and JPEG export also failed for such an image, or for a `%` on its own (e.g. `<img src="50%.png">`), in an HTML block. The path is now used without decoding it, and the rest of the document is exported even if that image is not found
* Fix: a link to a URL written right after a colon (e.g. `See:[docs](https://example.com/)`) was taken as an include directive and replaced with an `INCLUDE ERROR` message [#181](https://github.com/yzane/vscode-markdown-pdf/issues/181) [#351](https://github.com/yzane/vscode-markdown-pdf/pull/351)
* Fix: setting `markdown-pdf.headerTemplate` or `markdown-pdf.footerTemplate` to an empty string did not hide the header or the footer. The browser's default header (date and title) or footer (the full path of a temporary file and page numbers) was printed instead [#405](https://github.com/yzane/vscode-markdown-pdf/issues/405) [#385](https://github.com/yzane/vscode-markdown-pdf/issues/385)
* Fix: images and other tags disappeared from the output when they followed a `<` used as text in raw HTML (e.g. `1 < 2`)
* Fix: on Windows, export with Microsoft Edge failed with `Failed to launch the browser process: Code: 0` when Windows had started VS Code with a compatibility layer (the `__COMPAT_LAYER` environment variable) [#473](https://github.com/yzane/vscode-markdown-pdf/issues/473)
* Fix: raw HTML tags that have an attribute without a value were broken (e.g. `<video controls src="a.mp4">`)
* Security: raw HTML sanitization now finds tags, attributes and comments by the same rules as browsers. Malformed HTML could previously keep disallowed elements and attributes in the output. A tag that is cut off before its `>`, for example by a missing closing quotation mark, can now appear as text
* Fix: Mermaid diagrams that contain text in angle brackets, such as `<<interface>>` in a class diagram or `Map<String, Object>` in a sequence diagram, failed with a syntax error or were drawn incorrectly [#176](https://github.com/yzane/vscode-markdown-pdf/issues/176) [#195](https://github.com/yzane/vscode-markdown-pdf/issues/195) [#315](https://github.com/yzane/vscode-markdown-pdf/issues/315) [#397](https://github.com/yzane/vscode-markdown-pdf/issues/397) [#414](https://github.com/yzane/vscode-markdown-pdf/issues/414)
* Security: the text of Mermaid diagrams and the names of `:::` containers are now escaped in the output, in every `markdown-pdf.sanitize` mode. HTML written in these places was previously not covered by `markdown-pdf.sanitize`. An arrow (`-->`) in a diagram also no longer ends an HTML comment that was opened inside an HTML block before it
* Security: raw HTML sanitization now reads attribute values the way browsers do, and covers more attributes that can hold a script URL. It also removes `http-equiv` from `<meta>` (except `content-type`, `content-language` and `x-ua-compatible`), SVG `<use>` references other than `#id`, and SVG animations of `href`
* Fix: PDF, PNG and JPEG export deleted a file or folder named `<document>_tmp.html` next to the Markdown file. The temporary file now gets another name when that one is taken, and only the file created by the export is deleted
* Fix: export failed when the name of a parent folder contained the extension of the document (e.g. `notes.md/test.md`) or when the document had no extension. In these cases, HTML export to the folder of the document set in `markdown-pdf.outputDirectory` overwrote the document itself [#226](https://github.com/yzane/vscode-markdown-pdf/issues/226)
* Fix: PNG and JPEG export ignored the clip area when `markdown-pdf.clip.x` or `markdown-pdf.clip.y` was `0`, and JPEG export used quality 100 when `markdown-pdf.quality` was `0`
* Fix: a document that has the same name as its output file (e.g. an `.html` file opened in the Markdown language mode and exported to HTML) was overwritten. The export now stops with an error
* Fix: the link to the list of styles in the description of the `markdown-pdf.highlightStyle` setting was broken
* Fix: when a list item contained an HTML comment with a blank line in it, the rest of the document was missing from the output
* Security: update bundled packages that have published security advisories (`js-yaml`, `markdown-it`, `linkify-it`, `ws`, `ip-address`, `basic-ftp`, `semver`)

## 2.2.0 (2026/07/28)

### Breaking Changes

* Sanitization behavior change: with `markdown-pdf.sanitize` set to `"gfm"` (default) or `"gfm-allow-style"`, block-level `<script>` and `<iframe>` elements in the Markdown body are now removed entirely — tag and content — instead of having the opening `<` escaped and the content left as visible text in the output. Block-level `<style>` elements are removed in the same way with `"gfm"`, and kept with `"gfm-allow-style"`. This prevents CSS / JavaScript source code from appearing as literal text in exported files. Inline occurrences are still escaped as before. When something is removed during an export, a notification summarizes what was removed: a toast with a "Show Details" button on manual export, or an entry in the "Markdown PDF" output channel on automatic convert-on-save [#437](https://github.com/yzane/vscode-markdown-pdf/issues/437)

### Changes

* Add `Markdown PDF: Output Diagnostics` command (Command Palette) that writes environment and configuration diagnostics — extension version, VS Code / OS info, Chromium path and its resolution source, and relevant settings — to the "Markdown PDF" output channel. Home directory paths are masked. Attach its output when filing an issue
* Add a "Markdown PDF" output channel (log level aware) that collects all extension logs, and log an environment snapshot and conversion context at the start of each export to make failure reports diagnosable [#437](https://github.com/yzane/vscode-markdown-pdf/issues/437)
* Improve error notifications: toasts now describe what failed in plain language instead of showing internal function names, add a one-line hint for common causes (Chromium launch failure, locked output file / permission denied, disk full, invalid output directory — with an "Open Settings" shortcut where applicable), and provide a "Show Details" button that opens the log with the full context, error message, and stack trace [#437](https://github.com/yzane/vscode-markdown-pdf/issues/437)
* Chromium resolution failures now report the underlying reason — network / proxy download failure, `markdown-pdf.chromium.autoDownload` disabled, or no usable browser found — instead of a generic "Chromium does not exist" message [#436](https://github.com/yzane/vscode-markdown-pdf/issues/436)
* Error logs now follow `Error.cause` chains and expand `AggregateError`, and missing shared system libraries (a common Chromium launch failure on minimal Linux environments) are detected and called out explicitly

### Fixes

* Fix: Documents containing an unmatched backtick before a fenced code block no longer have a chunk of content duplicated as raw Markdown in the export. The `markdown-it-include` code-region scanner could pair an opening backtick with a closing backtick on the far side of a fenced block, producing overlapping protected regions that were emitted twice. Affects 2.0.0 through 2.1.0; the include scan runs on every export because `markdown-pdf.markdown-it-include.enable` defaults to `true` [#443](https://github.com/yzane/vscode-markdown-pdf/issues/443) [#444](https://github.com/yzane/vscode-markdown-pdf/pull/444)
* Fix: Export no longer hangs indefinitely when `markdown-pdf.sanitize` is `"none"` and the document contains scripts that open blocking dialogs (`alert()`, `confirm()`, `prompt()`, `beforeunload`). Such dialogs are now auto-dismissed during rendering and recorded in the output channel
* Fix: When HTML generation fails, the export is now skipped instead of writing a corrupted file. Previously the literal string `undefined` or template-wrapped garbage was written to the output path, silently overwriting a previous good export
* Fix: The `Exporting (pdf) ...` progress notification no longer stays open indefinitely when post-export cleanup stalls. Browser shutdown is now bounded by a timeout, and the temporary HTML file is reliably removed [#374](https://github.com/yzane/vscode-markdown-pdf/issues/374)

## 2.1.0 (2026/05/24)

### Breaking Changes

* Security hardening: Raw HTML in Markdown is now sanitized by default according to the [GFM Disallowed Raw HTML extension](https://github.github.com/gfm/#disallowed-raw-html-extension-). The following are removed from Markdown body content:
  * Tags: `<script>`, `<iframe>`, `<style>`, `<textarea>`, `<title>`, `<xmp>`, `<noembed>`, `<noframes>`, `<plaintext>` (opening `<` is escaped to `&lt;`, content is preserved as visible text)
  * `on*` event handler attributes (`onclick`, `onload`, etc.)
  * `href` / `src` attributes whose value begins with `javascript:`
* The behavior is controlled by the new `markdown-pdf.sanitize` setting (`"gfm"` / `"gfm-allow-style"` / `"none"`, default `"gfm"`). See README for details and migration notes.
* To preserve pre-change behavior, set `markdown-pdf.sanitize` to `"none"`. To keep inline `<style>` only, use `"gfm-allow-style"`. Existing layout CSS can also be migrated to external files via `markdown-pdf.styles`.

### Changes

* Add `markdown-pdf.sanitize` setting for raw HTML sanitization (see Breaking Changes above)
* Add support for `` ```plantuml `` fenced code blocks as a PlantUML syntax in addition to the existing `@startuml` / `@enduml` block markers. Both are supported on equal footing (the fence form is the same one used by VS Code preview, GitHub, and GitLab) [#92](https://github.com/yzane/vscode-markdown-pdf/issues/92) [#162](https://github.com/yzane/vscode-markdown-pdf/issues/162) [#389](https://github.com/yzane/vscode-markdown-pdf/issues/389)
* Automatically download the latest Chrome Stable build when Chromium is needed, instead of using only the build id pinned by `puppeteer-core`. If the Chrome for Testing API is unreachable, the extension falls back to the latest cached build, and finally to the `puppeteer-core` bundled build id. Add the new `markdown-pdf.chromium.autoDownload` setting (default `true`); set it to `false` to opt out of the automatic download and rely on an installed system browser (Chrome / Chromium / Edge) or `markdown-pdf.executablePath`.
* Add math rendering support via KaTeX for `$...$`, `$$...$$`, `\(...\)`, `\[...\]`, and `` ```math `` fenced code blocks (matches VS Code's built-in Markdown preview). Controlled by the new `markdown-pdf.math.enabled` (default `true`) and `markdown-pdf.math.katex.macros` settings.

## 2.0.1 (2026/04/14)

### Fixes

* Fix: Self-closing `<div class="page" />` now correctly triggers a page break [#428](https://github.com/yzane/vscode-markdown-pdf/issues/428)

## 2.0.0 (2026/04/13)

### Breaking Changes

* Heading IDs now follow GitHub-compatible VS Code slug generation. Existing internal anchors in your documents may change.
* Highlight.js upgraded from v9 to v11. Some highlight style names have been renamed or removed. Legacy names are mapped to current names when possible, and `tomorrow.css` is used as a fallback when no mapping is available.
* Front matter parsing is now handled by a custom implementation. YAML sequences and non-plain objects in front matter are now rejected.
* Chromium download and cache management moved to a built-in `chromium-resolver`. The previous temporary directory fallback has been removed; the managed Chromium is stored under the VS Code global storage directory.

### Changes

* Migrate source code to TypeScript and bundle the extension with esbuild
* Bundle `puppeteer-core` and manage Chromium via the built-in `chromium-resolver`, preferring an installed Chrome/Edge and falling back to an automatic download
* Replace `markdown-it-include`, `markdown-it-named-headers`, and `markdown-it-checkbox` with in-repo custom implementations
* Remove `cheerio`, `mustache`, and `gray-matter` dependencies in favor of internal implementations
* Add unit and integration test suites using `vscode-test-cli`, including sample generation and HTML snapshot comparison
* Simplify VS Code variant detection and remove the obsolete temp-cache fallback

### Fixes

* Fix global storage path resolution for the Chromium cache
* Gracefully handle include errors in the custom `markdown-it-include` plugin
* Image `src` transformation now handles quoted attributes, flexible spacing, and raw-text contexts correctly
* Front matter parsing now handles BOM-prefixed files and rejects invalid structures

## 1.6.0 (2025/04/15)
* Fix: Allow underscores in section header identifiers [#404](https://github.com/yzane/vscode-markdown-pdf/pull/404)
* Update: align slug generation with [latest VSCode behavior](https://github.com/microsoft/vscode/blob/c07cee3039c8ea6e9bab02645599ec9e7796fd4c/extensions/markdown-language-features/src/slugify.ts#L27)

## 1.5.0 (2023/09/08)
* Improve: The default date format for headers and footers has been changed to the ISO-based format (YYYY-MM-DD).
  * Support different date formats in templates [#197](https://github.com/yzane/vscode-markdown-pdf/pull/197)
* Improve: Avoid TimeoutError: Navigation timeout of 30000 ms exceeded and TimeoutError: waiting for Page.printToPDF failed: timeout 30000ms exceeded [#266](https://github.com/yzane/vscode-markdown-pdf/pull/266)
* Fix: Fix description of outputDirectoryRelativePathFile [#238](https://github.com/yzane/vscode-markdown-pdf/pull/238)
* README
  * Add: Specification Changes
  * Fix: Broken link

## 1.4.4 (2020/03/19)
* Change: mermaid javascript reads from URL instead of from local file
  * Add: `markdown-pdf.mermaidServer` option
  * add an option to disable mermaid [#175](https://github.com/yzane/vscode-markdown-pdf/issues/175)
* Add: `markdown-pdf.plantumlServer` option
  * support configuration of plantUML server [#139](https://github.com/yzane/vscode-markdown-pdf/issues/139)
* Add: configuration scope
  * extend setting 'headerTemplate' with scope\.\.\. [#184](https://github.com/yzane/vscode-markdown-pdf/pull/184)
* Update: [slug](https://github.com/yzane/vscode-markdown-pdf/commit/3f4aeaa724999c46fc37423d4b188fd7ce72ffce) for markdown-it-named-headers
* Update: markdown.css, markdown-pdf.css
* Update: dependent packages
* Fix: Fix for issue \#186 [#187](https://github.com/yzane/vscode-markdown-pdf/pull/187)
* Fix: move the Meiryo font to the end of the font-family setting
  * Meiryo font causing \\ to show as ¥ [#83](https://github.com/yzane/vscode-markdown-pdf/issues/83)
  * Backslash false encoded [#124](https://github.com/yzane/vscode-markdown-pdf/issues/124)
  * Errors in which 한글\(korean word\) is not properly printed [#148](https://github.com/yzane/vscode-markdown-pdf/issues/148)
* Fix: Improve the configuration schema of package.json
    * Some settings can now be set from the settings editor.

## 1.4.3 (2020/03/12)
* Fix: markdown-include regular expression
    * Fix: Unable to export to pdf from markdown [#166](https://github.com/yzane/vscode-markdown-pdf/issues/166)
    * Fix: python code export err [#178](https://github.com/yzane/vscode-markdown-pdf/issues/178)
* Fix: Add support for Ubuntu and Centos
    * Fix: Error: Failed to lanuch chrome! [#97](https://github.com/yzane/vscode-markdown-pdf/issues/97)
    * Fix: I failed to launch chrome in WSL [#160](https://github.com/yzane/vscode-markdown-pdf/issues/160)
    * Fix: Unable to export to pdf from markdown [#166](https://github.com/yzane/vscode-markdown-pdf/issues/166)

## 1.4.2 (2020/02/16)
* Add: Support [gray-matter](https://github.com/jonschlinkert/gray-matter) (preview)
    * Avoid to display front matter [#157](https://github.com/yzane/vscode-markdown-pdf/pull/157)
    * Currently, only some settings can be specified.
* Fix: Improve the configuration schema of package.json
    * Some settings can now be set from the settings editor.
* Fix: Specifying custom style sheets with a relative path does not work [#170](https://github.com/yzane/vscode-markdown-pdf/pull/170)
* Fix: Pass language to markdown-pdf puppeteer [#172](https://github.com/yzane/vscode-markdown-pdf/pull/172)
    * Date Format [#95](https://github.com/yzane/vscode-markdown-pdf/issues/95)
* Improve: Reduce Regex strictness of markdown-it-include [#174](https://github.com/yzane/vscode-markdown-pdf/pull/174)

## 1.4.1 (2019/10/28)
* Fix: "ReferenceError: MarkdownPdf is not defined" on auto create PDF on save in VSCodium [#156](https://github.com/yzane/vscode-markdown-pdf/issues/156)

## 1.4.0 (2019/10/27)
* Add: Support [mermaid](https://github.com/knsv/mermaid)
    * Added mermaid support. [#144](https://github.com/yzane/vscode-markdown-pdf/pull/144)

## 1.3.1 (2019/09/30)
* Update: README
* Update: CHANGELOG

## 1.3.0 (2019/09/30)
* Add: Support [markdown-it-include](https://github.com/camelaissani/markdown-it-include)
    * Integrate markdown-it-include plugin [#138](https://github.com/yzane/vscode-markdown-pdf/pull/138)
    * Add: `markdown-pdf.markdown-it-include.enable` option
* Update: README

## 1.2.1 (2019/09/23)
* Fix: fix typo, grammar [#122](https://github.com/yzane/vscode-markdown-pdf/pull/122)
* Add: Option to specify the plantuml delimiter [#104](https://github.com/yzane/vscode-markdown-pdf/pull/104)
* Update: dependencies packages
* Update: README
   * Delete the description of the obsolete options.

## 1.2.0 (2018/05/03)
* Add: Support [markdown-it-plantuml](https://github.com/gmunguia/markdown-it-plantuml)
    * Support for lightweight diagrams (PlantUML) [#60](https://github.com/yzane/vscode-markdown-pdf/issues/60)

## 1.1.0 (2018/05/03)
* Add: Support [markdown-it-container](https://github.com/markdown-it/markdown-it-container) [#72](https://github.com/yzane/vscode-markdown-pdf/issues/72)

## 1.0.5 (2018/05/03)
* Improve: Exception handling
* Improve: Chromium install check
* Add: Page break
    * Is it possible to insert page breaks? [#25](https://github.com/yzane/vscode-markdown-pdf/issues/25)
* Update: README
    * FAQ: Page break
* Update: markdown-pdf.css
    * Add: Meiryo to font-family

## 1.0.4 (2018/05/01)
* Fix: Display error message when downloading Chromium
* Improve: Chromium install. Display download progress on status bar

## 1.0.3 (2018/04/30)
* Fix: Support [Multi-root Workspaces](https://code.visualstudio.com/docs/editor/multi-root-workspaces) with `markdown-pdf.styles` option
    * Japanese font is not good [#79](https://github.com/yzane/vscode-markdown-pdf/issues/79)
    * relative stylesheet paths are not working when multiple folders in workspace [#68](https://github.com/yzane/vscode-markdown-pdf/issues/68)
* Fix: `markdown-pdf.styles` option
    * [BUG] Custom PDF style not being used [#35](https://github.com/yzane/vscode-markdown-pdf/issues/35)
    * How to change font size of generated pdf [#40](https://github.com/yzane/vscode-markdown-pdf/issues/40)
    * How do you change font-family? [#64](https://github.com/yzane/vscode-markdown-pdf/issues/64)

* Improve: Support [Multi-root Workspaces](https://code.visualstudio.com/docs/editor/multi-root-workspaces) with `markdown-pdf.outputDirectory` option
    * How do I specify a relative output directory? [#29](https://github.com/yzane/vscode-markdown-pdf/issues/29)

* Fix: File encoding
    * Not correctly rendering Windows 1252 encoding [#39](https://github.com/yzane/vscode-markdown-pdf/issues/39)
    * First H1 header not recognized if file starts with UTF-8 BOM [#44](https://github.com/yzane/vscode-markdown-pdf/issues/44)

* Fix: Can not convert pdf [#76](https://github.com/yzane/vscode-markdown-pdf/issues/76)

* Add: `markdown-pdf.outputDirectoryRelativePathFile` option
* Add: `markdown-pdf.stylesRelativePathFile` option

## 1.0.2 (2018/04/24)
* Improve: puppeteer install [#76](https://github.com/yzane/vscode-markdown-pdf/issues/76), [#77](https://github.com/yzane/vscode-markdown-pdf/issues/77)

## 1.0.1 (2018/04/21)
* Add: Allow online (https) CSS in `markdown-pdf.styles` [#67](https://github.com/yzane/vscode-markdown-pdf/issues/67)

## 1.0.0 (2018/04/15)
* Change: Replace pdf converter with puppeteer instead of html-pdf
* Add: Support multiple types in markdown-pdf.type option
    * Add: Define Multiple outputformats [#20](https://github.com/yzane/vscode-markdown-pdf/issues/20)
* Add: Support markdown-it-named-headers
    * Fix: TOC extension not working on Convert Markdown to PDF [#31](https://github.com/yzane/vscode-markdown-pdf/issues/31)
* Add: Increase menu items (pdf, html, png, jpeg)
* Update: dependencies packages

## 0.1.8 (2018/03/22)
* Add: markdown-pdf.includeDefaultStyles option [#49](https://github.com/yzane/vscode-markdown-pdf/issues/49)
* Fix: Inline code blocks do not use a proportional font [#26](https://github.com/yzane/vscode-markdown-pdf/issues/26)
* Update: dependencies packages

## 0.1.7 (2017/04/05)
* Change: Display completion message on status bar [#19](https://github.com/yzane/vscode-markdown-pdf/issues/19)
* Add: markdown-pdf.convertOnSaveExclude option [#16](https://github.com/yzane/vscode-markdown-pdf/issues/16)
* Fix: broken code-blocks [#18](https://github.com/yzane/vscode-markdown-pdf/pull/18)
* Fix: Image path error [#14](https://github.com/yzane/vscode-markdown-pdf/issues/14)
* Update: [markdown.css](https://github.com/Microsoft/vscode/blob/master/extensions/markdown/media/markdown.css) of the vscode
* Update: dependencies packages

## 0.1.6 (2017/02/05)
* Fix: Relative path error of markdown-pdf.styles [#9](https://github.com/yzane/vscode-markdown-pdf/issues/9)
* Fix: Output file is not created [#10](https://github.com/yzane/vscode-markdown-pdf/issues/10)
* Add: markdown-pdf.outputDirectory option

## 0.1.5 (2017/01/09)

* Add: Support for relative path in markdown-pdf.styles option [#5](https://github.com/yzane/vscode-markdown-pdf/issues/5)
* Fix: ERROR: phantomjs binary does not exist [#2](https://github.com/yzane/vscode-markdown-pdf/issues/2)
* Update: README
* Add: CHANGELOG
* Update: dependencies packages

## 0.1.4 (2016/09/19)

* Add: markdown-pdf.convertOnSave option

## 0.1.3 (2016/08/29)

* Fix: Color of the inline code (`)

## 0.1.2 (2016/08/20)

* Add: Ability to convert markdown file from editor context
* Update: README

## 0.1.1 (2016/08/16)

* Add: Japanese README

## 0.1.0 (2016/08/14)

* Initial release.
