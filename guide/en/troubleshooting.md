# Troubleshooting

[日本語](../ja/troubleshooting.md)

<a id="why-is-my-raw-html-being-escaped-or-removed"></a>

## Why is my raw HTML being escaped or removed?

Earlier versions of this extension passed all raw HTML in Markdown through to the renderer without validation. Tags such as `<script>` and `<iframe>` could therefore execute during preview or PDF rendering, creating XSS-like risk when opening untrusted Markdown files ([#411](https://github.com/yzane/vscode-markdown-pdf/issues/411)).

Starting with 2.1.0, raw HTML inside the Markdown body is sanitized by default per the [GFM Disallowed Raw HTML extension](https://github.github.com/gfm/#disallowed-raw-html-extension-). Behavior is controlled by `markdown-pdf.sanitize`:

| Mode | Behavior |
| --- | --- |
| `"gfm"` (default) | Strip GFM's disallowed tags, `<object>`, `<embed>` and `<link>` tags, and dangerous attributes. Recommended when opening Markdown files authored by others. |
| `"gfm-allow-style"` | Same as `"gfm"` but keeps `<style>` and `<link>`, so you can embed CSS directly in a Markdown file to produce a self-contained PDF, or load a stylesheet with `<link>`. **Use only with content you trust** — even without `<script>`, CSS can issue requests to attacker-controlled URLs via `url(...)` / `@import` / `@font-face` and leak information (known as CSS exfiltration). |
| `"none"` | Disable sanitization. Legacy behavior. Not recommended. |

**What `"gfm"` removes**

GFM's disallowed tags:
`<title>`, `<textarea>`, `<style>`, `<xmp>`, `<iframe>`, `<noembed>`, `<noframes>`, `<script>`, `<plaintext>`

For the disallowed tags above, starting with 2.2.0, block-level `<style>` / `<script>` / `<iframe>` elements are removed together with their content, so CSS or JavaScript source no longer appears as literal text in the output. All other cases — the remaining disallowed tags, and inline occurrences of any disallowed tag — have their opening `<` escaped to `&lt;` (content preserved as visible text). In 2.1.0, everything was escaped.

Tags removed while their content is kept:
`<object>`, `<embed>`, `<link>`

These tags are removed and do not appear as text. The content between `<object>` and `</object>`, such as a fallback image, stays in the output; without such content, nothing is shown. Use the following instead:

- To show an SVG file, use `<img src="figure.svg">` or a Markdown image.
- To load a stylesheet, use `markdown-pdf.styles`. For content you trust, you can also set `markdown-pdf.sanitize` to `"gfm-allow-style"` to keep `<link>`.

Attributes:
- `on*` event handlers (`onclick`, `onload`, …)
- `href` / `src` / `xlink:href` / `action` / `formaction` whose value starts with `javascript:`
- `http-equiv` of `<meta>`, unless its value is `content-type`, `content-language` or `x-ua-compatible`
- `href` / `xlink:href` of the SVG `<use>` element, unless it refers to a shape in the same document by `#id`, as in `<use href="#icon">`
- `attributeName` of an SVG animation that changes `href` or `xlink:href`. The animation no longer has any effect

**Sanitize notification**

Starting with 2.2.0, when elements are removed or attributes are stripped during an export, a notification summarizes what was neutralized: a toast with a "Show Details" button on manual export, or an entry in the "Markdown PDF" output channel on [Auto convert](usage.md#usage-auto-convert).

**Migrating from inline `<style>`**

If you used to customize PDF layout by writing `<style>` directly inside a Markdown file, move that CSS into a `.css` file and reference it via `markdown-pdf.styles`. External stylesheets are loaded from your VS Code settings, not from the Markdown body, so they are not affected by sanitization.

Caveats for external CSS:

- CSS can still make outbound network requests through `@import url(...)`, `background: url(...)`, attribute selectors with `url(...)`, etc. Only reference stylesheet files you trust.
- When `markdown-pdf.stylesRelativePathFile` is `true`, the stylesheet path is resolved relative to the opened Markdown file. Be cautious about opening Markdown from untrusted locations that may ship a malicious sibling `.css`.
- With `"gfm-allow-style"` or `"none"`, a document can also choose its stylesheets in the [front matter](usage.md#front-matter-keys).

**Sanitization scope**

Sanitized:
- Raw HTML written inside the Markdown body (rendered via markdown-it's `html_block` / `html_inline`)
- Content pulled in by the Include feature (`:[label](path.md)`) — it goes through the same renderer
- [Header and footer templates in the front matter](headers-footers.md#header-footer-per-document). With `"gfm"`, they also follow the rules of `"gfm-allow-style"`, so `<style>` works there

Not sanitized:
- External CSS loaded via `markdown-pdf.styles` (by design — user-configured trust boundary)
- Header and footer templates in your VS Code settings
- The extension's built-in stylesheets and HTML template
- HTML emitted by the extension itself (mermaid, highlight.js, emoji, PlantUML). Text taken from the document, such as the source of a Mermaid diagram or the name after `:::`, is escaped so that the browser does not read it as HTML. Mermaid handles HTML in diagram labels by its own rules

**Included files:** with `"gfm-allow-style"` or `"none"`, a document can send the text of the files it includes to another server. Use these modes only with documents you trust.

<a id="raw-html-tips"></a>

## Tips for raw HTML

**Tag names in text.** When you mention a tag name such as `<html>` or `<head>` in ordinary text, put it in backquotes. Without them it is treated as raw HTML and may not appear as text in the output. If sanitization removes the tag, as it does with `<embed>`, the text disappears and the sanitize notification also reports it.

**Cut-off tags.** A tag without its closing `>`, for example because the closing quotation mark is missing as in `<p title="note>`, can appear as text in the output unless `markdown-pdf.sanitize` is `"none"`.

**`<` in CSS.** With `markdown-pdf.sanitize` set to `"gfm-allow-style"`, put a space after `<` in a `<style>` element, as in `@media (400px < width)`. In `400px<width`, the `<` is taken for the start of a tag and the rule does not work.

**Markdown inside an HTML block.** Markdown between HTML tags is converted only when blank lines separate it from the tags:

```markdown
<div class="note">

**This text is bold.**

</div>
```

**Links to local files.** A `file:` URL in Markdown link syntax, such as `[sample](file:///C:/temp/sample.html)`, does not become a link: markdown-it, the Markdown parser, does not accept `file:` links. Write the link in HTML instead, and it becomes a link in the PDF:

```markdown
<a href="file:///C:/temp/sample.html">sample</a>
```

Whether a `file:` link can be opened from the PDF depends on the PDF viewer.

<a id="include-outside-folders"></a>

## Why is a file not included?

[Include](features.md#include) reads only some files, so that a document from someone else cannot use it to copy any file on your computer into the output. When a file cannot be included, an `INCLUDE ERROR` message appears where the include is. After a manual export a notification also appears; click **Show Details** to see the files. With Auto convert, look at the **Markdown PDF** output channel.

**`… is outside the folders that files can be included from.`** The file must be in the workspace folder that contains the document, or in the folder of the document when it is outside the workspace. Either:

- open a folder that contains both the document and the file, or
- add the folder of the file to [markdown-pdf.markdown-it-include.additionalFolders](options.md#markdown-pdfmarkdown-it-includeadditionalfolders) in your user or remote settings.

A symbolic link or junction must also point to a place inside these folders. In a workspace with several folders, only the folder that contains the document counts.

If you open a very large folder, such as a drive or your home folder, everything in it can be included. Check the output of a document from someone else before you share it.

**The include stays an ordinary link.** Only Markdown, text, HTML, SVG and PlantUML files can be included. See [Include](features.md#include) for the extensions. No message or notification appears for this; only the log records it.

**`… inside an HTML block was not expanded.`** The include stays as written, and the notification and the log report it. Put a blank line before and after the include:

```markdown
<div class="note">

:[Note](note.md)

</div>
```

**`… was not included because the document includes too much content.`** The document is over a [limit](features.md#include).

<a id="include-output-changes"></a>

## Why does a document with includes look different?

Each included file is now read on its own, so text is no longer joined across files:

- A file that holds only table rows does not continue a table in the main document.
- An include line right above or below text, or another include line, starts a separate paragraph.
- An include line without indentation or `>` below a list or quote is not part of it.
- `---` or `===` below an include does not turn the included text into a heading.
- A numbered list split across files starts again in each file, from the number written there.
- A file with several paragraphs, included inside a sentence, becomes one paragraph.
- Code in an included file is shown as written, even if it contains the include syntax.
- A PlantUML marker changed in the front matter applies only to the main document. Included files use the markers from your settings.
- The front matter of an included Markdown file is not printed. This also affects a file that starts with a `---` line when the text up to the next `---` line looks like front matter, such as `Note: this is a draft`. To print that text, put a blank line before the first `---`.

<a id="includes-and-raw-html"></a>

## Includes and raw HTML

These limits apply to a document that includes at least one file, unless `markdown-pdf.sanitize` is `"none"`. A notification or the log tells you when raw HTML was changed. Ignored diagram settings are not reported.

- **Mermaid:** write diagrams as ` ```mermaid ` code blocks. A diagram written in raw HTML is drawn only when it is a `div`, `p`, `pre` or `span` element with nothing but text and `<br>` inside, written as one HTML block: start a line with the opening tag (put a `span` opening tag on a line of its own, with a blank line before it), and leave no blank line before the closing tag. `::: mermaid` is not drawn.
- `themeCSS`, `fontFamily` and `altFontFamily` set inside a diagram are ignored. `theme` and `themeVariables` still work (with Mermaid 12 or older, except `fontFamily` inside `themeVariables`).
- The `href` of a `<base>` element is removed. Write full URLs instead.
- The `loading` attribute is removed, so images load at once.

If a document that includes files comes from someone else, use Mermaid 13 or later (see [Mermaid version](features.md#mermaid-version)).

<a id="front-matter-ignored"></a>

## Why are my front matter settings ignored?

When a setting in the [front matter](usage.md#front-matter-keys) cannot be used, only that setting is ignored, and the export continues. After a manual export, a notification says `Some settings in the front matter were ignored`. Click **Show Details** to see the settings and the reasons. With Auto convert, look at the **Markdown PDF** output channel. For example:

```text
Front matter: 'markdown-pdf.scale' was ignored: expected a number from 0.1 to 2.
```

| Reason in the log | What to do |
| --- | --- |
| `expected ...` | Write a value of the kind that the message names. For example, write `true`, not `yes` or `"true"`. |
| `expected nested keys.` | Write the names below the key. For example, write `margin.top: 2cm`, not `margin: 2cm`. |
| `the value of each macro has to be text.` | Put the value of the macro in quotation marks. |
| `set both width and height.` | Add the missing one, or use `format`. |
| `Markdown PDF has no such setting.` | Check the spelling in the [option list](options.md#list). |
| `write it under "markdown-pdf:", without the prefix.` | Write `format: A5` on an indented line below `markdown-pdf:`, not `markdown-pdf.format: A5`. |
| `it cannot be set in front matter.` | Set it in your VS Code settings. |
| `front matter can only turn it off.` | To turn it on, use your VS Code settings. |
| `it works in front matter only when markdown-pdf.sanitize is "gfm-allow-style" or "none".` | See "Stylesheets" in [Set options per document with front matter](usage.md#front-matter-keys). |

**No message appears, but the setting has no effect.** Check the following:

- The setting is on an indented line below `markdown-pdf:`. Other tools also use names such as `format`, so a setting written directly in the front matter is not reported. Only [six settings](usage.md#front-matter-keys), such as `breaks`, work there.
- The front matter starts on the first line of the file, and is between two lines that contain only `---`.
- For a header or footer, `displayHeaderFooter` is `true`. A value in the front matter takes priority over your VS Code settings.

When at least one setting was taken from the front matter, the log of the export has a line such as `Front matter settings: orientation, margin.top`. If there is no such line, none were taken. When you choose a paper size, `width` and `height` can be in this line although you did not write them.

**`The front matter could not be read as YAML. The file was not generated.`** The front matter has a mistake in its YAML, so the export stops. Click **Show Details** to see the line with the mistake. Common causes are HTML written [without `>-` or quotation marks](headers-footers.md#header-footer-per-document) and tabs used for indentation. Indent with spaces.

<a id="how-do-i-troubleshoot-a-failed-export"></a>

## How do I troubleshoot a failed export?

Starting with 2.2.0, the extension writes detailed logs to the **Markdown PDF** output channel. Open it via **View** > **Output** and select **Markdown PDF** in the dropdown.

- When an export fails, the error toast describes what failed and, for common causes (Chromium launch failure, locked output file, permission denied, disk full, invalid output directory), adds a one-line hint. The **Show Details** button opens the log with the full context, error message, and stack trace.
- Every export logs an environment snapshot and conversion context block at the start, so the log alone is usually enough to see what happened.
- Run `Markdown PDF: Output Diagnostics` from the Command Palette to print environment and configuration diagnostics: extension version, VS Code / OS information, the Chromium path and how it was selected, and relevant settings. Home directory paths are masked.

When filing an issue, please attach the output of `Markdown PDF: Output Diagnostics` and the log shown by **Show Details**.

<a id="fonts"></a>

## Fonts

**CJK characters show as boxes on Linux.** The PDF uses the fonts installed on the machine that exports it. If Chinese, Japanese or Korean characters show as boxes, install a CJK font on that machine (for example, `fonts-noto-cjk` on Debian or Ubuntu) and export again.

**Copied text comes out in reverse order in macOS Preview or Pages.** This happens with some variable fonts, and the same problem has been reported with Chrome's own "Save as PDF". The default stylesheet uses the macOS system font, which seems to be affected. Specify a non-variable font in your stylesheet ([markdown-pdf.styles](options.md#markdown-pdfstyles)), or copy the text from another PDF viewer:

```css
body {
  font-family: Arial, Helvetica, sans-serif;
}
```

<a id="pdf-viewers"></a>

## Links and comments in PDF viewers

Whether links in the PDF can be clicked, and whether you can add comments to it, depends on the PDF viewer. Markdown PDF writes links as standard PDF link annotations and does not restrict the PDF in any way.

- If links work in one viewer but not in another, that viewer may not support them (some viewers, for example the Kindle app, do not support links). Open the PDF in another viewer.
- If a viewer reports "Commenting: Not Allowed" (some older Adobe Reader versions have been reported to do this), use a current Adobe Acrobat Reader or another PDF viewer that supports comments.
