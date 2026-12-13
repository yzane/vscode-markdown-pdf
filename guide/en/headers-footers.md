# Headers and Footers

[日本語](../ja/headers-footers.md)

<a id="hide-header-or-footer"></a>

## Hide only the header or only the footer

[markdown-pdf.displayHeaderFooter](options.md#markdown-pdfdisplayheaderfooter) turns the header and the footer on or off together. To keep one and hide the other, set the template of the one you want to hide to an empty element, `"<div></div>"`.

Hide the header and keep the footer:

```json
{
  "markdown-pdf.displayHeaderFooter": true,
  "markdown-pdf.headerTemplate": "<div></div>"
}
```

Hide the footer and keep the header:

```json
{
  "markdown-pdf.displayHeaderFooter": true,
  "markdown-pdf.footerTemplate": "<div></div>"
}
```

Do not use an empty string (`""`). Markdown PDF passes the template unchanged to Chromium's PDF printing, and Chromium treats an empty template as "not set" and prints its own default header (date and title) or footer (file URL and page numbers) instead.

To hide both the header and the footer, set `"markdown-pdf.displayHeaderFooter": false`.
