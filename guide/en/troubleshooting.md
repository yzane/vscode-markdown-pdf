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

**Sanitization scope**

Sanitized:
- Raw HTML written inside the Markdown body (rendered via markdown-it's `html_block` / `html_inline`)
- Content pulled in by the Include feature (`:[label](path.md)`) — it goes through the same renderer

Not sanitized:
- External CSS loaded via `markdown-pdf.styles` (by design — user-configured trust boundary)
- The extension's built-in stylesheets and HTML template
- HTML emitted by the extension itself (mermaid, highlight.js, emoji, PlantUML). Text taken from the document, such as the source of a Mermaid diagram or the name after `:::`, is escaped so that the browser does not read it as HTML. Mermaid handles HTML in diagram labels by its own rules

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
