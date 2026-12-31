# Headers and Footers

[日本語](../ja/headers-footers.md)

<a id="hide-header-or-footer"></a>

## Hide only the header or only the footer

[markdown-pdf.displayHeaderFooter](options.md#markdown-pdfdisplayheaderfooter) turns the header and the footer on or off together. To keep one and hide the other, set the template of the one you want to hide to an empty string (`""`).

Hide the header and keep the footer:

```json
{
  "markdown-pdf.displayHeaderFooter": true,
  "markdown-pdf.headerTemplate": ""
}
```

Hide the footer and keep the header:

```json
{
  "markdown-pdf.displayHeaderFooter": true,
  "markdown-pdf.footerTemplate": ""
}
```

To hide both the header and the footer, set `"markdown-pdf.displayHeaderFooter": false`.

<a id="header-footer-styles-and-images"></a>

## Styles and images in PDF headers and footers

Chromium renders PDF headers and footers separately from the document, so `markdown-pdf.styles` does not apply to these templates. Put CSS directly in [`markdown-pdf.headerTemplate`](options.md#markdown-pdfheadertemplate) or [`markdown-pdf.footerTemplate`](options.md#markdown-pdffootertemplate). The option reference shows inline styles and date placeholders. To define a class in the template itself, use a `<style>` block.

```html
<style>.hf { margin-left: 1cm; font-size: 9px; font-family: sans-serif; }</style>
<div class="hf"><span class="title"></span></div>
```

Output:

![Header styled with a class](../images/header-style.png)

The templates also do not load images referenced by HTTP(S) URLs, `file:` URLs, or relative paths.

To use an image, convert it to Base64 text and embed the text in the template.

**1. Convert the image to Base64**

Windows (PowerShell). Give the full path of the file. The result is copied to the clipboard.

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("C:\path\to\logo.png")) | Set-Clipboard
```

macOS. The result is copied to the clipboard.

```bash
base64 -i logo.png | pbcopy
```

Linux. The result is printed in the terminal; copy it from there.

```bash
base64 -w 0 logo.png
```

**2. Paste it into the template**

Replace `BASE64_PNG_DATA` in this `settings.json` example with the converted text. For a JPEG, use `data:image/jpeg;base64,` instead of `data:image/png;base64,`.

```json
{
  "markdown-pdf.displayHeaderFooter": true,
  "markdown-pdf.headerTemplate": "<div style='margin-left: 1cm'><img src='data:image/png;base64,BASE64_PNG_DATA' alt='Logo' style='height: 16px'></div>"
}
```

Output:

![Header with a logo image](../images/header-image.png)

Use the same HTML in `markdown-pdf.footerTemplate` to place the image in the footer.

<a id="header-footer-recipes"></a>

## Header and footer recipes

**Links.** A link to an absolute URL, such as `<a href='https://example.com/'>example.com</a>`, becomes a clickable link in the PDF. A link to a place in the document, such as `href='#top'`, does not work in a header or footer.

**Layout.** Make the outer `div` a flex container with `width: 100%`. This example puts the file name on the left and the page number on the right:

```json
{
  "markdown-pdf.displayHeaderFooter": true,
  "markdown-pdf.headerTemplate": "<div style='display: flex; width: 100%; padding: 0 1cm; box-sizing: border-box; font-size: 9px;'><span class='title'></span><span style='margin-left: auto;'><span class='pageNumber'></span> / <span class='totalPages'></span></span></div>"
}
```

Output:

![Header with the file name on the left and the page number on the right](../images/header-layout.png)

**Date and time format.** The `%%LOCAL-DATE:format%%` and `%%LOCAL-TIME:format%%` placeholders print the local date and time in the format you write. This example puts the file name on the left and the date and time on the right:

```json
{
  "markdown-pdf.displayHeaderFooter": true,
  "markdown-pdf.headerTemplate": "<div style='display: flex; width: 100%; padding: 0 1cm; box-sizing: border-box; font-size: 9px;'><span class='title'></span><span style='margin-left: auto;'>%%LOCAL-DATE:DD/MM/YYYY%% %%LOCAL-TIME:hh:mm%%</span></div>"
}
```

For the letters you can use in a format, see [markdown-pdf.headerTemplate](options.md#markdown-pdfheadertemplate).

**A line under an image.** `text-decoration: underline` does not draw a line under an image. Put a `border-bottom` on the outer `div` instead:

```json
{
  "markdown-pdf.displayHeaderFooter": true,
  "markdown-pdf.headerTemplate": "<div style='margin: 0 1cm; width: calc(100% - 2cm); padding-bottom: 2px; border-bottom: 1px solid #000;'><img src='data:image/png;base64,BASE64_PNG_DATA' alt='Logo' style='height: 16px'></div>"
}
```

Output:

![Header with a line under the logo image](../images/header-border.png)

**No header or footer on the first page only.** This is not possible. Chromium prints the templates on every page, and `@page :first` does not remove them in current Chrome. To get a cover page without them, export the cover separately with `"markdown-pdf.displayHeaderFooter": false` and merge the PDFs with another tool.

<a id="header-footer-per-document"></a>

## Change the header or footer for one document

Write the templates under `markdown-pdf:` in the front matter of the document. This example prints a title on the left and the date on the right, and hides the footer:

```yaml
---
markdown-pdf:
  headerTemplate: >-
    <div style="font-size: 9px; margin-left: 1cm;">Project report</div>
    <div style="font-size: 9px; margin-left: auto; margin-right: 1cm;">%%LOCAL-DATE%%</div>
  footerTemplate: ""
---
```

If `markdown-pdf.displayHeaderFooter` is `false` in your VS Code settings, add `displayHeaderFooter: true` as well. For the other settings and the rules for front matter, see [Set options per document with front matter](usage.md#front-matter-keys).

**Use `>-` for HTML.** Put `>-` after the colon, and write the HTML on the next lines, indented as above. You can then use any characters in the HTML. Without `>-` or quotation marks around the value, YAML gives some characters a special meaning:

- A colon followed by a space, as in `font-size: 9px`, or a `%` at the start of the value is an error, and no file is created.
- A space followed by `#` starts a comment. The rest of the line disappears without a message.

**HTML that is removed.** Templates in the front matter are sanitized by the rules of `"gfm-allow-style"`, also when `markdown-pdf.sanitize` is `"gfm"`. With `"none"`, they are not sanitized. For example, `<script>`, `onclick` and `javascript:` links are removed. A `<style>` block is kept, because it only affects the header and footer. A notification or the log tells you when something was removed. Templates in your VS Code settings are not changed. See [Why is my raw HTML being escaped or removed?](troubleshooting.md#why-is-my-raw-html-being-escaped-or-removed).

**No external CSS.** Do not load CSS with `<link>` or `@import` in a template. The PDF export fails. Write the CSS in a `<style>` block or in `style` attributes instead.

**The full path of the file.** `<span class='url'></span>` prints the full path of the Markdown file, which can contain your user name. When you export a document from someone else, check its header and footer before you share the PDF.
