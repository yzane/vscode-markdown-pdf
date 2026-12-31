# Migration

[日本語](../ja/migration.md)

<a id="why-did-my-heading-anchors-change"></a>

## Why did my heading anchors change?

Starting with 2.0.0, Markdown PDF generates heading IDs using a custom `markdown-it-named-headers` implementation that follows GitHub-compatible VS Code slug generation. Compared to the previous implementation, the new slug generator preserves CJK characters and underscores while removing unsupported punctuation, which can cause existing internal anchors (e.g. `#some-heading`) to resolve differently.

If your Markdown relies on specific anchor strings (for example, a table of contents or cross-document links), re-check the generated anchors after exporting and update the links as needed.

<a id="why-did-my-syntax-highlight-style-stop-working"></a>

## Why did my syntax highlight style stop working?

Starting with 2.0.0, Markdown PDF uses `highlight.js` v11 (previously v9). Some style names from v9 have been renamed or removed. Markdown PDF maps legacy style names to current names where possible and shows a warning message when a configured style cannot be found. If no mapping is available, the extension falls back to `tomorrow.css`.

Please check the [available styles](https://github.com/highlightjs/highlight.js/tree/11.11.1/src/styles) and update your [markdown-pdf.highlightStyle](options.md#markdown-pdfhighlightstyle) setting to a current style name.

<a id="why-is-my-front-matter-no-longer-parsed"></a>

## Why is my front matter no longer parsed?

Starting with 2.0.0, Markdown PDF parses YAML front matter with a custom implementation instead of `gray-matter`. The new parser is stricter and rejects the following cases that the old parser may have accepted:

- Top-level YAML sequences (arrays) as front matter
- Front matter that does not parse into a plain object
- Malformed YAML structures

A valid front matter must be a YAML mapping (object) at the top level, for example:

``` yaml
---
title: My Document
breaks: true
---
```

To change Markdown PDF settings for one document, write them under `markdown-pdf:` in the front matter. A few of them, such as `breaks` in this example, also work without it. See [Set options per document with front matter](usage.md#front-matter-keys).

BOM-prefixed files are still supported.
