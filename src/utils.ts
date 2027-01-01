// Shared helpers for the markdown-pdf extension: file I/O, path and URL
// resolution, HTML/CSS assembly, and option builders for markdown-it and
// Puppeteer.
import fs from 'fs';
import os from 'os';
import path from 'path';
import type { HLJSApi } from 'highlight.js';
import plantumlEncoder from 'plantuml-encoder';
import { decodeHTMLAttribute } from 'entities';
import type { ImageEmbedder } from './embed-images';
import { replaceLocalDateTimes } from './local-datetime';
import type { SanitizeMode, SanitizeReport } from './html-sanitizer';
import { findClosingTag, scanMarkup } from './html-scanner';
import type { Markup } from './html-scanner';
import type { ImageSrcResolver } from './workspace-images';
import { githubSlugify } from './markdown-it-named-headers';
import { logWarn, formatError } from './logger';

export { parseFrontMatter } from './front-matter';
export { getDisallowedTags, sanitizeRawHtml } from './html-sanitizer';
export type { SanitizeMode, SanitizeOptions, SanitizeReport } from './html-sanitizer';

/** Returns `a` when `a` is a defined boolean (including false); otherwise returns `b`. */
export function setBooleanValue(a: boolean | undefined | null, b: boolean | undefined): boolean | undefined {
  if (a === false) {
    return false;
  } else {
    return a || b;
  }
}

/** Checks whether a path exists, logging and returning false on any fs error. */
export function isExistsPath(filePath: string): boolean {
  if (filePath.length === 0) {
    return false;
  }
  try {
    fs.accessSync(filePath);
    return true;
  } catch (error: unknown) {
    console.warn((error as Error).message);
    return false;
  }
}

/** Checks whether a path exists and is a directory, logging and returning false otherwise. */
export function isExistsDir(dirname: string): boolean {
  if (dirname.length === 0) {
    return false;
  }
  try {
    if (fs.statSync(dirname).isDirectory()) {
      return true;
    } else {
      console.warn('Directory does not exist!');
      return false;
    }
  } catch (error: unknown) {
    console.warn((error as Error).message);
    return false;
  }
}

/** Generates a GitHub-compatible slug from a heading title. */
export function Slug(string: string): string {
  return githubSlugify(string);
}

/**
 * Substitutes %%ISO-DATETIME%%, %%ISO-DATE%%, and %%ISO-TIME%% placeholders with the current UTC values,
 * and %%LOCAL-DATETIME%%, %%LOCAL-DATE%%, and %%LOCAL-TIME%% placeholders with the local values of `now`.
 */
export function transformTemplate(templateText: string, now: Date = new Date()): string {
  if (templateText.indexOf('%%ISO-DATETIME%%') !== -1) {
    templateText = templateText.replace('%%ISO-DATETIME%%', new Date().toISOString().substr(0, 19).replace('T', ' '));
  }
  if (templateText.indexOf('%%ISO-DATE%%') !== -1) {
    templateText = templateText.replace('%%ISO-DATE%%', new Date().toISOString().substr(0, 10));
  }
  if (templateText.indexOf('%%ISO-TIME%%') !== -1) {
    templateText = templateText.replace('%%ISO-TIME%%', new Date().toISOString().substr(11, 8));
  }

  return replaceLocalDateTimes(templateText, now);
}

/** Removes the "file://" that resolveHref() puts before a path. */
function removeFileScheme(filename: string): string {
  if (filename.indexOf('file://') !== 0) {
    return filename;
  }
  return process.platform === 'win32'
    ? filename.replace(/^file:\/\/\//, '').replace(/^file:\/\//, '')
    : filename.replace(/^file:\/\//, '');
}

/**
 * Reads a file synchronously, stripping file:// URI prefixes beforehand.
 * Returns '' on any I/O failure; warnings are logged via logWarn (not-found vs read-error) and errors are never re-thrown.
 */
export function readFile(filename: string, encode?: BufferEncoding | null): string | Buffer {
  if (filename.length === 0) {
    return '';
  }
  if (!encode && encode !== null) {
    encode = 'utf-8';
  }
  filename = removeFileScheme(filename);
  try {
    return fs.readFileSync(filename, encode);
  } catch (error: unknown) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === 'ENOENT') {
      logWarn(`File not found: ${filename}`);
    } else {
      logWarn(`Failed to read file: ${filename}`, formatError(error));
    }
    return '';
  }
}

/** Reads a CSS file and wraps its contents in a <style> tag, or returns '' when the file is empty. */
export function makeCss(filename: string): string {
  const css = readFile(filename);
  if (css) {
    return '\n<style>\n' + css + '\n</style>\n';
  } else {
    return '';
  }
}

const KATEX_FONT_MIME: Record<string, string> = {
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
};

/**
 * Builds an inline <style> tag for KaTeX CSS with every url(fonts/...)
 * reference rewritten to a base64 data: URI. Produces a fully self-contained
 * stylesheet so the generated HTML stays portable when copied or moved.
 * Returns '' when the KaTeX CSS file is not present at the expected location.
 */
export function buildKatexStyleTag(baseDir: string): string {
  const cssPath = path.join(baseDir, 'styles', 'katex', 'katex.min.css');
  const rawCss = readFile(cssPath);
  if (typeof rawCss !== 'string' || !rawCss) {
    return '';
  }
  const katexDir = path.join(baseDir, 'styles', 'katex');
  const urlRe = /url\(\s*(['"]?)([^'")]+)\1\s*\)/g;
  const inlined = rawCss.replace(urlRe, function (match, _quote, href: string) {
    // Skip URLs that are already absolute or data: URIs.
    if (/^(data:|https?:|file:)/i.test(href)) {
      return match;
    }
    const normalized = href.replace(/^\.\//, '').split('?')[0].split('#')[0];
    const fontPath = path.join(katexDir, normalized);
    // Guard against path traversal: only allow files below styles/katex/.
    const relative = path.relative(katexDir, fontPath);
    if (relative.startsWith('..') || path.isAbsolute(relative)) {
      return match;
    }
    if (!isExistsPath(fontPath)) {
      return match;
    }
    const ext = path.extname(fontPath).toLowerCase();
    const mime = KATEX_FONT_MIME[ext];
    if (!mime) {
      return match;
    }
    const buffer = fs.readFileSync(fontPath);
    const base64 = buffer.toString('base64');
    return 'url(data:' + mime + ';base64,' + base64 + ')';
  });
  return '\n<style>\n' + inlined + '\n</style>\n';
}

/** Resolves an image src to an absolute file:// URL, or returns the original src for remote URLs. */
export function convertImgPath(src: string, filename: string): string {
  let href = decodeHref(src);
  href = href.replace(/("|')/g, '')
    .replace(/\\/g, '/')
    .replace(/#/g, '%23');
  let protocol: string | null = null;
  try {
    protocol = new URL(href).protocol;
  } catch {
    // href is not a valid URL (relative path, etc.)
  }
  if (protocol === 'file:' && href.indexOf('file:///') !== 0) {
    return href.replace(/^file:\/\//, 'file:///');
  } else if (protocol === 'file:') {
    return href;
  } else if (!protocol || path.isAbsolute(href)) {
    href = path.resolve(path.dirname(filename), href).replace(/\\/g, '/')
      .replace(/#/g, '%23');
    if (href.indexOf('//') === 0) {
      return 'file:' + href;
    } else if (href.indexOf('/') === 0) {
      return 'file://' + href;
    } else {
      return 'file:///' + href;
    }
  } else {
    return src;
  }
}

/** Returns true when filename matches any of the given regex pattern strings. */
export function isExcludeFile(filename: string, patterns: string[] | undefined | string): boolean {
  if (!patterns || !Array.isArray(patterns) || patterns.length === 0) {
    return false;
  }
  for (let i = 0; i < patterns.length; i++) {
    const re = new RegExp(patterns[i]);
    if (re.test(filename)) {
      return true;
    }
  }
  return false;
}

/** Resolves a style href to an absolute file:// URL, leaving http/https/data URLs untouched. */
export function resolveHref(href: string | undefined | null, resourceFsPath: string, stylesRelativePathFile: boolean | undefined, workspaceFsPath: string | undefined): string | undefined | null {
  if (!href) {
    return href;
  }

  let protocol: string | null = null;
  try {
    protocol = new URL(href).protocol;
  } catch {
    // Not a valid absolute URL
  }
  if (protocol === 'http:' || protocol === 'https:' || protocol === 'data:') {
    return href;
  }

  if (href.indexOf('~') === 0) {
    return 'file://' + href.replace(/^~/, os.homedir());
  }

  if (path.isAbsolute(href) || path.win32.isAbsolute(href)) {
    return 'file://' + href;
  }

  if (stylesRelativePathFile === false && workspaceFsPath) {
    return 'file://' + path.join(workspaceFsPath, href);
  }

  return 'file://' + path.join(path.dirname(resourceFsPath), href);
}

/**
 * Resolves the output directory for a converted file.
 * Returns null when a configured absolute outputDirectory does not exist.
 */
export function resolveOutputDir(filename: string, outputDirectory: string | undefined | null, outputDirectoryRelativePathFile: boolean | undefined, resourceFsPath: string, workspaceFsPath: string | undefined): string | null {
  if (!outputDirectory || outputDirectory.length === 0) {
    return filename;
  }

  if (outputDirectory.indexOf('~') === 0) {
    return path.join(outputDirectory.replace(/^~/, os.homedir()), path.basename(filename));
  }

  if (path.isAbsolute(outputDirectory)) {
    if (!isExistsDir(outputDirectory)) {
      return null;
    }
    return path.join(outputDirectory, path.basename(filename));
  }

  if (outputDirectoryRelativePathFile === false && workspaceFsPath) {
    return path.join(workspaceFsPath, outputDirectory, path.basename(filename));
  }

  return path.join(path.dirname(resourceFsPath), outputDirectory, path.basename(filename));
}

const LEGACY_HIGHLIGHT_STYLE_ALIASES: Record<string, string> = {
  'github-gist.css': 'github.css',
  'kimbie.dark.css': 'kimbie-dark.css',
  'kimbie.light.css': 'kimbie-light.css',
  'qtcreator_dark.css': 'qtcreator-dark.css',
  'qtcreator_light.css': 'qtcreator-light.css',
};

function resolveHighlightStyle(baseDir: string, highlightStyle: string): { filename: string; requestedStyle: string; resolvedStyle: string; usedFallback: boolean } {
  const resolvedStyle = LEGACY_HIGHLIGHT_STYLE_ALIASES[highlightStyle] || highlightStyle;
  const stylePath = path.join(baseDir, 'node_modules', 'highlight.js', 'styles', resolvedStyle);

  if (fs.existsSync(stylePath)) {
    return {
      filename: stylePath,
      requestedStyle: highlightStyle,
      resolvedStyle: resolvedStyle,
      usedFallback: resolvedStyle !== highlightStyle,
    };
  }

  return {
    filename: path.join(baseDir, 'styles', 'tomorrow.css'),
    requestedStyle: highlightStyle,
    resolvedStyle: 'tomorrow.css',
    usedFallback: true,
  };
}

interface BuildStyleTagsOptions {
  includeDefaultStyles: boolean;
  highlight: boolean;
  highlightStyle: string;
  markdownStyles: string[] | string;
  markdownPdfStyles: string[] | string;
  stylesInline?: boolean;
  /**
   * The front matter chose the stylesheets or turned stylesInline on. Embeds only
   * files whose real name ends with .css and that do not load others with @import.
   */
  chosenByDocument?: boolean;
  baseDir: string;
  onMissingHighlightStyle?: (requestedStyle: string, resolvedStyle: string) => void;
  resolveHrefFn: (href: string) => string;
  /** Used for markdownStyles instead of resolveHrefFn. */
  resolveMarkdownHrefFn?: (href: string) => string;
}

/**
 * Escapes a value for use inside a double- or single-quoted HTML attribute.
 * The ampersand is replaced first so that the entities added here are not escaped again.
 */
export function escapeHtmlAttribute(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/** Checks the name of the file that the href leads to after following links and short names. Logs why it cannot be used. */
function leadsToCssFile(href: string): boolean {
  try {
    // Only the native version expands a Windows short name: NOTES~1.CSS can be notes.css_backup.
    if (/\.css$/i.test(fs.realpathSync.native(removeFileScheme(href)))) {
      return true;
    }
    logWarn(`Stylesheet not inlined because the name of the linked file does not end with ".css", using a link instead: ${href}`);
  } catch (error) {
    logWarn(`Stylesheet not inlined because its path could not be resolved, using a link instead: ${href}`, formatError(error));
  }
  return false;
}

/**
 * Embeds a stylesheet given as a resolved href from resolveHref() in a <style> tag.
 * Returns '' when the file is empty, and null when the stylesheet has to stay a
 * <link>: it is not a readable local UTF-8 file, its content would close the
 * <style> tag early and inject the rest into the document as HTML, or it does not
 * meet the conditions of chosenByDocument.
 */
function inlineLocalStylesheet(href: string, chosenByDocument: boolean): string | null {
  if (!href.startsWith('file://')) {
    return null;
  }
  if (chosenByDocument && !leadsToCssFile(href)) {
    return null;
  }
  const content = readFile(href, null);
  if (typeof content === 'string') {
    return null; // readFile() has already logged why the file could not be read.
  }
  let css: string;
  try {
    // TextDecoder also drops a byte order mark, which would become part of the
    // first selector inside a <style> tag and disable that rule.
    css = new TextDecoder('utf-8', { fatal: true }).decode(content);
  } catch {
    logWarn(`Stylesheet not inlined because it is not valid UTF-8, using a link instead: ${href}`);
    return null;
  }
  if (/<\/style/i.test(css)) {
    logWarn(`Stylesheet not inlined because it contains "</style", using a link instead: ${href}`);
    return null;
  }
  // Once embedded, a relative @import is resolved from the exported file. The document
  // could come with a file of that name, and so get its own CSS in.
  if (chosenByDocument && /@import/i.test(css)) {
    logWarn(`Stylesheet not inlined because it contains "@import", using a link instead: ${href}`);
    return null;
  }
  return css ? '\n<style>\n' + css + '\n</style>\n' : '';
}

/** Builds the concatenated <style> and <link> tags for default, highlight, and user styles. */
export function buildStyleTags(options: BuildStyleTagsOptions): string {
  let style = '';
  let filename = '';

  if (options.includeDefaultStyles) {
    filename = path.join(options.baseDir, 'styles', 'markdown.css');
    style += makeCss(filename);
  }

  if (options.includeDefaultStyles) {
    if (options.markdownStyles && Array.isArray(options.markdownStyles) && options.markdownStyles.length > 0) {
      const resolveMarkdownHref = options.resolveMarkdownHrefFn ?? options.resolveHrefFn;
      for (let i = 0; i < options.markdownStyles.length; i++) {
        const markdownHref = resolveMarkdownHref(options.markdownStyles[i]);
        style += '<link rel="stylesheet" href="' + escapeHtmlAttribute(markdownHref) + '" type="text/css">';
      }
    }
  }

  if (options.highlight) {
    if (options.highlightStyle) {
      const resolvedHighlight = resolveHighlightStyle(options.baseDir, options.highlightStyle);
      filename = resolvedHighlight.filename;
      if (options.onMissingHighlightStyle && resolvedHighlight.usedFallback) {
        options.onMissingHighlightStyle(resolvedHighlight.requestedStyle, resolvedHighlight.resolvedStyle);
      }
      style += makeCss(filename);
    } else {
      filename = path.join(options.baseDir, 'styles', 'tomorrow.css');
      style += makeCss(filename);
    }
  }

  if (options.includeDefaultStyles) {
    filename = path.join(options.baseDir, 'styles', 'markdown-pdf.css');
    style += makeCss(filename);
  }

  if (options.markdownPdfStyles && Array.isArray(options.markdownPdfStyles) && options.markdownPdfStyles.length > 0) {
    for (let i = 0; i < options.markdownPdfStyles.length; i++) {
      const markdownPdfHref = options.resolveHrefFn(options.markdownPdfStyles[i]);
      // Settings are not type-checked, so a string such as "false" must not enable inlining.
      const inlined = options.stylesInline === true ? inlineLocalStylesheet(markdownPdfHref, options.chosenByDocument === true) : null;
      style += inlined ?? '<link rel="stylesheet" href="' + escapeHtmlAttribute(markdownPdfHref) + '" type="text/css">';
    }
  }

  return style;
}

export interface PdfConfig {
  path: string;
  width: string;
  height: string;
  format: string;
  orientation: string;
  scale: number | undefined;
  displayHeaderFooter: boolean | undefined;
  headerTemplate: string;
  footerTemplate: string;
  printBackground: boolean | undefined;
  pageRanges: string;
  margin: { top: string; right: string; bottom: string; left: string };
}

// Chromium treats an empty template as "not set" and prints its own header or footer,
// which can include the full path of the temporary file. An empty element prints nothing.
const HIDDEN_TEMPLATE = '<div></div>';

export type TemplateKey = 'headerTemplate' | 'footerTemplate';

/**
 * Builds the options object passed to Puppeteer's page.pdf() call. An empty header or footer template hides that side.
 * sanitizeTemplate gets the templates as Chromium would read them, because a placeholder can complete a "javascript:" URL.
 */
export function buildPdfOptions(
  config: PdfConfig,
  sanitizeTemplate: (key: TemplateKey, html: string) => string = (_key, html) => html,
): Record<string, unknown> {
  let formatOption: string = '';
  if (!config.width && !config.height) {
    formatOption = config.format || 'A4';
  }
  // One instant for both templates, so that header and footer agree.
  const now = new Date();
  const buildTemplate = (key: TemplateKey): string =>
    sanitizeTemplate(key, transformTemplate(config[key], now)) || HIDDEN_TEMPLATE;

  return {
    path: config.path,
    scale: config.scale,
    displayHeaderFooter: config.displayHeaderFooter,
    headerTemplate: buildTemplate('headerTemplate'),
    footerTemplate: buildTemplate('footerTemplate'),
    printBackground: config.printBackground,
    landscape: config.orientation === 'landscape',
    pageRanges: config.pageRanges,
    format: formatOption,
    width: config.width,
    height: config.height,
    margin: config.margin,
    timeout: 0,
  };
}

export interface ImageConfig {
  path: string;
  type: string;
  quality: number;
  clip: { x: number | null; y: number | null; width: number | null; height: number | null };
  omitBackground: boolean | undefined;
}

/** Builds the options object passed to Puppeteer's page.screenshot() call. */
export function buildImageOptions(config: ImageConfig): Record<string, unknown> {
  const qualityOption = config.type === 'png' ? undefined : config.quality;
  const clip = config.clip;

  if (clip && clip.x !== null && clip.y !== null && clip.width !== null && clip.height !== null) {
    return {
      path: config.path,
      quality: qualityOption,
      fullPage: false,
      clip: {
        x: clip.x,
        y: clip.y,
        width: clip.width,
        height: clip.height,
      },
      omitBackground: config.omitBackground,
    };
  }

  return {
    path: config.path,
    quality: qualityOption,
    fullPage: true,
    omitBackground: config.omitBackground,
  };
}

// Mermaid reads the text of the <div>, so angle brackets are escaped to keep it from
// being read as HTML. "&" stays: Mermaid decodes character references once, so
// escaping it would change diagrams that write them. A browser reads "</br>" as
// "<br>" but Mermaid does not, so it is rewritten before escaping.
function escapeMermaidSource(source: string): string {
  return source
    .replace(/<\/br[\t\n\f\r \/]*>/gi, '<br>')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/** Returns a markdown-it highlight callback that renders mermaid blocks as <div> with angle brackets escaped, and other languages via highlight.js. */
export function buildHighlightCallback(hljs: HLJSApi, escapeHtml: (str: string) => string): (str: string, lang: string) => string {
  return function (str: string, lang: string): string {
    if (lang && lang.match(/\bmermaid\b/i)) {
      return '<div class="mermaid">' + escapeMermaidSource(str) + '</div>';
    }

    if (lang && hljs.getLanguage(lang)) {
      try {
        str = hljs.highlight(str, { language: lang, ignoreIllegals: true }).value;
      } catch (error) {
        str = escapeHtml(str);
      }
    } else {
      str = escapeHtml(str);
    }

    return '<pre class="hljs"><code><div>' + str + '</div></code></pre>';
  };
}

interface MarkdownItConfig {
  breaks: boolean | undefined;
  hljs: HLJSApi;
  escapeHtml: (str: string) => string;
}

/** Builds the options object passed to the markdown-it constructor. */
export function buildMarkdownItOptions(config: MarkdownItConfig): Record<string, unknown> {
  return {
    html: true,
    breaks: config.breaks,
    highlight: buildHighlightCallback(config.hljs, config.escapeHtml),
  };
}

interface PlantumlConfig {
  frontmatterOpenMarker: string | undefined;
  frontmatterCloseMarker: string | undefined;
  settingsOpenMarker: string;
  settingsCloseMarker: string;
  server: string;
}

/** Builds the options object passed to the markdown-it-plantuml plugin. */
export function buildPlantumlOptions(config: PlantumlConfig): { openMarker: string; closeMarker: string; server: string } {
  return {
    openMarker: config.frontmatterOpenMarker || config.settingsOpenMarker || '@startuml',
    closeMarker: config.frontmatterCloseMarker || config.settingsCloseMarker || '@enduml',
    server: config.server,
  };
}

interface HtmlViewDataConfig {
  title: string;
  style: string;
  content: string;
  mermaidServer: string;
  /** Keeps the settings inside diagrams from adding CSS, which would apply conditions to the whole page. */
  lockDiagramStyles?: boolean;
}

// Settings that a diagram may not change. The list replaces the one of Mermaid, so it
// starts with those. The others become text in the style sheet of the diagram.
// Compare it with the defaults of Mermaid when Mermaid gets a new major version.
const MERMAID_SECURE_KEYS = [
  'secure', 'securityLevel', 'startOnLoad', 'maxTextSize', 'suppressErrorRendering', 'maxEdges',
  'themeCSS', 'fontFamily', 'altFontFamily',
];

/** Builds the view model passed to the HTML template renderer. */
export function buildHtmlViewData(config: HtmlViewDataConfig): {
  title: string;
  style: string;
  content: string;
  mermaid: string;
  mermaidSecure: string;
} {
  return {
    title: config.title,
    style: config.style,
    content: config.content,
    mermaid: '<script src="' + config.mermaidServer + '"></script>',
    mermaidSecure: config.lockDiagramStyles
      ? '\n      secure: [' + MERMAID_SECURE_KEYS.map((key) => "'" + key + "'").join(', ') + '],'
      : '',
  };
}

/** Substitutes {{{key}}} placeholders in a template with matching values from view. */
export function renderTemplate(template: string, view: Record<string, string>): string {
  return template.replace(/\{\{\{(\w+)\}\}\}/g, function (match: string, key: string): string {
    return key in view ? view[key] : match;
  });
}

/** Resolves the requested export types from an option string and the configured default, or null for an unsupported type. */
export function resolveExportTypes(optionType: string | undefined, configuredType: string[] | string | undefined): string[] | null {
  const typesFormat = ['html', 'pdf', 'png', 'jpeg'];

  if (typesFormat.indexOf(optionType as string) >= 0) {
    return [optionType as string];
  }

  if (optionType === 'settings') {
    const resolved = configuredType || 'pdf';
    if (Array.isArray(resolved)) {
      return resolved;
    }
    return [resolved];
  }

  if (optionType === 'all') {
    return typesFormat;
  }

  return null;
}

/**
 * Transforms an image href for the given export type: decoded for html, absolute file:// for others.
 * With an embedder, html gets a data URI instead when the image can be embedded.
 */
export function transformImageHref(href: string, type: string, filename: string, embedder?: ImageEmbedder): string {
  if (type === 'html') {
    return embedder?.embedSrc(href) ?? decodeHref(href).replace(/("|')/g, '');
  }
  return convertImgPath(href, filename);
}

/** Percent-decodes an href, or returns it unchanged when the encoding is not valid UTF-8 (e.g. %FF). */
function decodeHref(href: string): string {
  try {
    return decodeURIComponent(href);
  } catch {
    return href;
  }
}

/**
 * Transforms raw HTML blocks for non-html export types:
 * - Rewrites src attributes of <img> tags to absolute file:// URLs
 * - Normalizes self-closing non-void elements to open/close pairs
 *
 * With an embedder (html export), only embeds the images of <img src> and
 * leaves everything else as written.
 *
 * Skips content inside comments, <script>, <style>, and <textarea>. From an
 * unclosed tag, comment or one of those elements on, the input is kept as is.
 */
export function transformHtmlBlock(html: string, filename: string, embedder?: ImageEmbedder): string {
  return mapTags(html, (source, start, markup) => transformTag(source, start, markup, filename, embedder));
}

/**
 * Replaces the src of raw <img> tags with what resolve returns for its decoded value.
 * Everything else stays as written, with the same parts skipped as in transformHtmlBlock().
 */
export function rewriteImageSources(html: string, resolve: ImageSrcResolver): string {
  return mapTags(html, (source, start, markup) => rewriteImageSource(source, start, markup, resolve));
}

// Returns html with each opening and closing tag replaced by what mapTag returns for it.
function mapTags(html: string, mapTag: (html: string, start: number, tag: TagMarkup) => string): string {
  if (!html) {
    return '';
  }
  const comments = createCommentEndTracker(html);
  let result = '';
  let index = 0;
  while (index < html.length) {
    const open = html.indexOf('<', index);
    if (open === -1) {
      break;
    }
    result += html.slice(index, open);
    const markup = scanMarkup(html, open);
    if (markup.kind === 'text') {
      result += '<';
      index = open + 1;
      continue;
    }
    if (!markup.closed) {
      return result + html.slice(open);
    }
    if (markup.kind === 'comment') {
      index = comments.endOf(open, markup);
      result += html.slice(open, index);
    } else if (!markup.closing && isRawTextElement(markup.name)) {
      const closingTag = findClosingTag(html, markup.name, markup.end);
      if (!closingTag) {
        return result + html.slice(open);
      }
      result += html.slice(open, closingTag.end);
      index = closingTag.end;
    } else {
      comments.enterTag(open, markup);
      result += mapTag(html, open, markup);
      index = markup.end;
    }
  }
  return result + html.slice(index);
}

// Tells where a comment ends. HTML ends a CDATA section at the first ">", but SVG and MathML
// at "]]>": skipping to there keeps example markup in such a section as written.
function createCommentEndTracker(html: string): {
  enterTag: (start: number, tag: TagMarkup) => void;
  endOf: (start: number, comment: CommentMarkup) => number;
} {
  const cdataEnd = createCdataEndFinder(html);
  let foreignDepth = 0;
  return {
    enterTag(start, tag) {
      if (tag.name !== 'svg' && tag.name !== 'math') {
        return;
      }
      if (tag.closing) {
        foreignDepth = Math.max(0, foreignDepth - 1);
      } else if (!html.slice(start, tag.end).endsWith('/>')) {
        foreignDepth++;
      }
    },
    endOf(start, comment) {
      return comment.type === 'cdata' && foreignDepth > 0 ? cdataEnd(start, comment.end) : comment.end;
    },
  };
}

function createCdataEndFinder(html: string): (start: number, htmlEnd: number) => number {
  let missing = false;
  return function (start, htmlEnd) {
    if (missing) {
      return htmlEnd;
    }
    const close = html.indexOf(']]>', start + '<![CDATA['.length);
    // Without one here, there is none further on either.
    missing = close === -1;
    return missing ? htmlEnd : close + ']]>'.length;
  };
}

function isRawTextElement(tagName: string): boolean {
  return tagName === 'script' || tagName === 'style' || tagName === 'textarea';
}

type TagMarkup = Extract<Markup, { kind: 'tag' }>;
type CommentMarkup = Extract<Markup, { kind: 'comment' }>;

const VOID_ELEMENTS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr',
  'img', 'input', 'link', 'meta', 'source', 'track', 'wbr',
]);

// Returns the tag at html[start] with its images rewritten; closing tags are kept as written.
function transformTag(html: string, start: number, markup: TagMarkup, filename: string, embedder?: ImageEmbedder): string {
  const asWritten = html.slice(start, markup.end);
  if (markup.closing) {
    return asWritten;
  }
  if (embedder) {
    return embedTagImages(html, start, markup, embedder);
  }
  if (markup.name !== 'img') {
    return normalizeSelfClosingTag(asWritten, markup.name);
  }
  return rewriteAttributes(html, start, markup, function (name, value) {
    return name === 'src' ? convertImgPath(value, filename) : null;
  });
}

function rewriteImageSource(html: string, start: number, markup: TagMarkup, resolve: ImageSrcResolver): string {
  const asWritten = html.slice(start, markup.end);
  // Picked before rewriting: browsers read only the first src, even one without a value,
  // which rewriteAttributes() would skip over.
  const src = markup.attributes.find((attribute) => attribute.name === 'src');
  if (markup.closing || markup.name !== 'img' || !src || src.value === null) {
    return asWritten;
  }
  const resolved = resolve(decodeHTMLAttribute(src.value).replace(/^[\t\n\f\r ]+|[\t\n\f\r ]+$/g, ''));
  if (resolved === null) {
    return asWritten;
  }
  // "&" first: the value is decoded, and rewriteAttributes() leaves "&" alone.
  return rewriteAttributes(html, start, { ...markup, attributes: [src] }, () => resolved.replace(/&/g, '&amp;'));
}

function normalizeSelfClosingTag(tag: string, tagName: string): string {
  if (!tag.endsWith('/>') || VOID_ELEMENTS.has(tagName)) {
    return tag;
  }
  // trimEnd() would also drop a no-break space, which belongs to the tag in HTML.
  let end = tag.length - 2;
  while ('\t\n\f\r '.includes(tag[end - 1])) {
    end--;
  }
  return tag.slice(0, end) + '></' + tagName + '>';
}

function embedTagImages(html: string, start: number, markup: TagMarkup, embedder: ImageEmbedder): string {
  const isImg = markup.name === 'img';
  if (!isImg && markup.name !== 'source') {
    return html.slice(start, markup.end);
  }
  const seen = new Set<string>();
  return rewriteAttributes(html, start, markup, function (name, value) {
    // Browsers ignore every attribute after the first with the same name.
    if (seen.has(name)) {
      return null;
    }
    seen.add(name);
    if (name === 'srcset') {
      embedder.checkSrcset(value);
      return null;
    }
    return isImg && name === 'src' ? embedder.embedHtmlAttribute(value) : null;
  });
}

/**
 * Calls rewrite with the lowercase name and raw value of each attribute that has one.
 * A returned string replaces the value, double-quoted and escaped; null keeps the
 * attribute exactly as written.
 */
function rewriteAttributes(
  html: string,
  start: number,
  markup: TagMarkup,
  rewrite: (name: string, value: string) => string | null,
): string {
  let result = '';
  let copied = start;
  for (const attribute of markup.attributes) {
    if (attribute.value === null) {
      continue;
    }
    const newValue = rewrite(attribute.name, attribute.value);
    if (newValue === null) {
      continue;
    }
    const openingQuote = attribute.quote ? attribute.valueStart - 1 : attribute.valueStart;
    // "<" too: a decoded %3C must not form a closing tag after sanitizing.
    const escaped = newValue.replace(/"/g, '&quot;').replace(/</g, '&lt;');
    result += html.slice(copied, openingQuote) + '"' + escaped + '"';
    copied = attribute.end;
  }
  return result + html.slice(copied, markup.end);
}

/** Builds an <img> tag carrying a base64-encoded emoji, or a ':name:' fallback when emoji data is missing. */
export function buildEmojiTag(emoji: string, emojiData: string | undefined | null): string {
  if (emojiData) {
    return '<img class="emoji" alt="' + emoji + '" src="data:image/png;base64,' + emojiData + '" />';
  }
  return ':' + emoji + ':';
}

/** Returns validate and render callbacks for the markdown-it-container plugin. */
export function buildContainerRenderer(): { validate: (name: string) => number; render: (tokens: Array<{ info: string }>, idx: number) => string } {
  return {
    validate: function (name: string): number {
      return name.trim().length;
    },
    render: function (tokens: Array<{ info: string }>, idx: number): string {
      if (tokens[idx].info.trim() !== '') {
        // The name is document text: unescaped, it could close the attribute or the tag.
        return '<div class="' + escapeHtmlAttribute(tokens[idx].info.trim()) + '">\n';
      }
      return '</div>\n';
    },
  };
}

/** Generates a temporary html filename derived from the source markdown filename. */
export function generateTmpHtmlFilename(filename: string, attempt = 1): string {
  const f = path.parse(filename);
  const suffix = attempt > 1 ? '-' + attempt : '';
  return path.join(f.dir, f.name + suffix + '_tmp.html');
}

/**
 * Builds an <img> tag for a PlantUML source string. Produces the same
 * structural <img> format as markdown-it-plantuml (same server, /svg/
 * endpoint, alt="uml diagram") so that both the @startuml/@enduml path
 * and the ```plantuml fence path render equivalent diagrams.
 */
export function buildPlantumlImgTag(source: string, server: string): string {
  const encoded = plantumlEncoder.encode(source);
  return '<img src="' + server + '/svg/' + encoded + '" alt="uml diagram">';
}

// Counts occurrences of each string, preserving first-seen order.
function tallyOccurrences(items: string[]): Array<{ name: string; count: number }> {
  const order: string[] = [];
  const counts = new Map<string, number>();
  for (const item of items) {
    if (!counts.has(item)) {
      order.push(item);
    }
    counts.set(item, (counts.get(item) || 0) + 1);
  }
  return order.map(function (name) {
    // name is always present in counts here (it was added to `order` on first sight).
    return { name: name, count: counts.get(name)! };
  });
}

// Short, human-facing summary for the warning toast (no counts; kinds only).
export function buildSanitizeSummary(report: SanitizeReport): string {
  const parts: string[] = [];
  const removedKinds = tallyOccurrences(report.removedElements).map(function (e) {
    return '<' + e.name + '>';
  });
  if (removedKinds.length > 0) {
    parts.push('removed ' + removedKinds.join(', '));
  }
  if (report.strippedAttributes.length > 0) {
    parts.push('stripped unsafe attribute(s)');
  }
  // Fall back to a generic phrase for an empty report so the sentence stays well-formed
  // (the only caller guards against empty, but keep the function safe in isolation).
  const body = parts.length > 0 ? parts.join('; ') : 'sanitized raw HTML';
  return 'Markdown PDF: ' + body + ' for security. See output for details.';
}

// Detailed line(s) for the output channel, including mode and per-kind counts.
export function buildSanitizeLogDetail(report: SanitizeReport, mode: SanitizeMode): string {
  const segments: string[] = [];
  const removed = tallyOccurrences(report.removedElements).map(function (e) {
    return '<' + e.name + '>×' + e.count;
  });
  const stripped = tallyOccurrences(report.strippedAttributes).map(function (e) {
    return e.name + '×' + e.count;
  });
  if (removed.length > 0) {
    segments.push('removed ' + removed.join(', '));
  }
  if (stripped.length > 0) {
    segments.push('stripped ' + stripped.join(', '));
  }
  const head = 'Sanitized raw HTML (mode: ' + mode + ')';
  const lines: string[] = [segments.length > 0 ? head + ': ' + segments.join('; ') + '.' : head + '.'];
  if (report.removedElements.indexOf('style') !== -1) {
    lines.push('Tip: to keep <style>, set "markdown-pdf.sanitize": "gfm-allow-style".');
  }
  return lines.join('\n');
}

export type AwaitWithTimeoutResult<T> =
  | { timedOut: false; value: T }
  | { timedOut: true };

export async function awaitWithTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<AwaitWithTimeoutResult<T>> {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  let timedOut = false;

  const observedPromise = promise.catch((error) => {
    if (timedOut) {
      return undefined as T;
    }
    throw error;
  });

  try {
    const timeoutPromise = new Promise<AwaitWithTimeoutResult<T>>((resolve) => {
      timeoutId = setTimeout(() => {
        timedOut = true;
        resolve({ timedOut: true });
      }, timeoutMs);
    });

    const valuePromise = observedPromise.then((value): AwaitWithTimeoutResult<T> => {
      return { timedOut: false, value };
    });

    return await Promise.race([valuePromise, timeoutPromise]);
  } finally {
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId);
    }
  }
}
