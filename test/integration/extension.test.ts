import assert from 'assert';
import fs from 'fs';
import os from 'os';
import path from 'path';
import * as vscode from 'vscode';
import { getEdgeAndChromiumCandidates } from '../../src/chromium-resolver';

const FIXTURES_DIR = path.resolve(__dirname, 'fixtures');
const EXPECTED_DIR = path.resolve(__dirname, 'expected');

function normalizeHtml(html: string): string {
  return html
    .replace(/\r\n?/g, '\n')
    .replace(/file:\/\/\/[^\s"'<>]*/g, 'file:///NORMALIZED_PATH')
    .replace(/\d{4}-\d{2}-\d{2}/g, 'YYYY-MM-DD')
    .replace(/\d{2}:\d{2}:\d{2}/g, 'HH:MM:SS');
}

async function executeMarkdownPdfCommand(mdFileName: string, command: string): Promise<void> {
  const mdPath = path.resolve(FIXTURES_DIR, mdFileName);
  const doc = await vscode.workspace.openTextDocument(mdPath);
  await vscode.window.showTextDocument(doc);
  await vscode.commands.executeCommand(command);
  await new Promise<void>((resolve) => setTimeout(resolve, 2000));
}

function waitForFile(filePath: string, maxWait = 30000): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    if (fs.existsSync(filePath)) {
      resolve();
      return;
    }

    const interval = 500;
    let waited = 0;
    const timer = setInterval(() => {
      waited += interval;
      if (fs.existsSync(filePath)) {
        clearInterval(timer);
        resolve();
      } else if (waited >= maxWait) {
        clearInterval(timer);
        reject(new Error(`File not found after ${maxWait}ms: ${filePath}`));
      }
    }, interval);
  });
}

function safeDelete(filePath: string): void {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch (error) {
    // Ignore cleanup failures to avoid masking test failures.
  }
}

interface HtmlFeature {
  name: string;
  expectedName?: string;
}

const HTML_FEATURES: HtmlFeature[] = [
  { name: 'plantuml' },
  { name: 'syntax-highlighting' },
  { name: 'emoji' },
  { name: 'checkbox' },
  { name: 'container' },
  { name: 'include' },
  { name: 'mermaid' },
  { name: 'plantuml-custom-marker' },
  { name: 'plantuml-fence' },
  { name: 'frontmatter-breaks' },
  { name: 'frontmatter-no-emoji' },
  { name: 'breaks' },
  { name: 'image' },
  { name: 'include-codeblock' },
  { name: 'math' },
  { name: 'math-disabled' },
  { name: 'page-break' },
  { name: 'footnotes' },
  { name: 'frontmatter-settings' },
];

suite('Integration HTML Snapshot Tests', () => {
  const originalListeners: ((...args: unknown[]) => void)[] = [];

  suiteSetup(function () {
    originalListeners.push(...(process.listeners('uncaughtException') as ((...args: unknown[]) => void)[]));
    process.removeAllListeners('uncaughtException');
    process.on('uncaughtException', (error: Error) => {
      if (error.message && error.message.includes('spawn java ENOENT')) {
        return;
      }
      throw error;
    });
  });

  suiteTeardown(function () {
    process.removeAllListeners('uncaughtException');
    originalListeners.forEach((listener) => process.on('uncaughtException', listener as NodeJS.UncaughtExceptionListener));
  });

  HTML_FEATURES.forEach(({ name, expectedName = name }) => {
    test(`${name}: HTML snapshot matches expected`, async function () {
      this.timeout(60000);

      const mdFile = `${name}.md`;
      const generatedHtmlPath = path.resolve(FIXTURES_DIR, `${name}.html`);
      const expectedHtmlPath = path.resolve(EXPECTED_DIR, `${expectedName}.html`);

      try {
        await executeMarkdownPdfCommand(mdFile, 'extension.markdown-pdf.html');
        await waitForFile(generatedHtmlPath);

        const generatedHtml = normalizeHtml(fs.readFileSync(generatedHtmlPath, 'utf-8'));
        const expectedHtml = normalizeHtml(
          fs.readFileSync(expectedHtmlPath, 'utf-8')
            .replace(`<title>${expectedName}.md</title>`, `<title>${name}.md</title>`)
        );
        assert.strictEqual(generatedHtml, expectedHtml);
      } finally {
        safeDelete(generatedHtmlPath);
      }
    });
  });
});

suite('Visual Inspection Tests', () => {
  const TMP_DIR = path.resolve(__dirname, '..', '..', 'tmp');
  const srcMd = path.resolve(FIXTURES_DIR, '_all-features.md');
  const srcPdf = path.resolve(FIXTURES_DIR, '_all-features.pdf');

  suiteSetup(function () {
    fs.mkdirSync(TMP_DIR, { recursive: true });

    const contents = HTML_FEATURES.map(({ name }) => {
      const filePath = path.resolve(FIXTURES_DIR, `${name}.md`);
      return fs.readFileSync(filePath, 'utf-8');
    });
    fs.writeFileSync(srcMd, contents.join('\n\n---\n\n'), 'utf-8');
  });

  suiteTeardown(function () {
    safeDelete(srcMd);
    safeDelete(srcPdf);
  });

  test('generates combined PDF for visual inspection', async function () {
    this.timeout(60000);

    await executeMarkdownPdfCommand('_all-features.md', 'extension.markdown-pdf.pdf');
    await waitForFile(srcPdf);

    fs.copyFileSync(srcMd, path.resolve(TMP_DIR, '_all-features.md'));
    fs.copyFileSync(srcPdf, path.resolve(TMP_DIR, '_all-features.pdf'));

    const stat = fs.statSync(path.resolve(TMP_DIR, '_all-features.pdf'));
    assert.ok(stat.size > 0, 'PDF file should not be empty');
  });
});

suite('Error Handling Tests', () => {
  test('should not crash when run on a non-markdown file', async function () {
    this.timeout(30000);

    const txtPath = path.resolve(FIXTURES_DIR, '_error-test.txt');
    fs.writeFileSync(txtPath, 'This is not markdown', 'utf-8');

    try {
      const doc = await vscode.workspace.openTextDocument(txtPath);
      await vscode.window.showTextDocument(doc);

      await assert.doesNotReject(async () => {
        await vscode.commands.executeCommand('extension.markdown-pdf.html');
      });

      await new Promise<void>((resolve) => setTimeout(resolve, 2000));
      assert.ok(!fs.existsSync(txtPath.replace('.txt', '.html')), 'HTML file should not be generated for .txt input');
    } finally {
      safeDelete(txtPath);
    }
  });

  test('should continue conversion when include target is missing', async function () {
    this.timeout(60000);

    const generatedHtmlPath = path.resolve(FIXTURES_DIR, 'include-missing.html');

    try {
      await executeMarkdownPdfCommand('include-missing.md', 'extension.markdown-pdf.html');
      await waitForFile(generatedHtmlPath);

      const generatedHtml = fs.readFileSync(generatedHtmlPath, 'utf-8');
      assert.ok(
        generatedHtml.includes("INCLUDE ERROR: File 'nonexistent.md' not found."),
        'HTML should contain the error with the path as written'
      );
      assert.ok(
        generatedHtml.includes('<p>After include</p>'),
        'HTML should contain content after the missing include'
      );
    } finally {
      safeDelete(generatedHtmlPath);
    }
  });

  test('should report one error and write no file when the front matter is not valid YAML', async function () {
    this.timeout(60000);

    // Generated and removed by the test. The base name must not match a fixture.
    const mdPath = path.resolve(FIXTURES_DIR, '_front-matter-error.md');
    const outputPaths = ['html', 'pdf', 'png', 'jpeg'].map((type) => path.resolve(FIXTURES_DIR, '_front-matter-error.' + type));
    const originalShowError = vscode.window.showErrorMessage;
    const errors: string[] = [];
    outputPaths.forEach((file) => fs.rmSync(file, { force: true }));

    try {
      fs.writeFileSync(mdPath, '---\nheaderTemplate: <div style="font-size: 9px">\n---\n', 'utf-8');
      (vscode.window as { showErrorMessage: unknown }).showErrorMessage = async (message: string) => {
        errors.push(message);
        return undefined;
      };

      await assert.doesNotReject(() => executeMarkdownPdfCommand(mdPath, 'extension.markdown-pdf.all'));

      assert.deepStrictEqual(errors, ['ERROR: The front matter could not be read as YAML. The file was not generated.']);
      assert.deepStrictEqual(outputPaths.filter((file) => fs.existsSync(file)), []);
    } finally {
      (vscode.window as { showErrorMessage: unknown }).showErrorMessage = originalShowError;
      [mdPath, ...outputPaths].forEach(safeDelete);
    }
  });

  test('should not crash when run on an untitled document', async function () {
    this.timeout(30000);

    const doc = await vscode.workspace.openTextDocument({ language: 'markdown', content: '# Untitled' });
    await vscode.window.showTextDocument(doc);

    await assert.doesNotReject(async () => {
      await vscode.commands.executeCommand('extension.markdown-pdf.html');
    });

    await new Promise<void>((resolve) => setTimeout(resolve, 2000));
  });
});

// Reads a file until it contains `marker`. The export writes asynchronously,
// so a file that already exists can still be empty or partial.
async function readFileUntilContains(filePath: string, marker: string, maxWait = 30000): Promise<string> {
  const interval = 500;
  for (let waited = 0; ; waited += interval) {
    const content = fs.readFileSync(filePath, 'utf-8');
    if (content.includes(marker)) {
      return content;
    }
    if (waited >= maxWait) {
      throw new Error(`"${marker}" not found in ${filePath} after ${maxWait}ms`);
    }
    await new Promise<void>((resolve) => setTimeout(resolve, interval));
  }
}

function extractStylesheetHrefs(html: string): string[] {
  const pattern = /<link rel="stylesheet" href="([^"]*)" type="text\/css">/g;
  return Array.from(html.matchAll(pattern), (match) => match[1]);
}

// Reverses the attribute escaping; &amp; goes last so that an escaped
// ampersand is not decoded twice.
function unescapeHtmlAttribute(value: string): string {
  return value
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

suite('Styles URL Tests', () => {
  const STYLE_URLS = [
    'https://cdn.jsdelivr.net/npm/water.css@2/out/dark.css',
    'https://example.com/style.css?v=1.0',
    'https://example.com/a%20b+c.css#frag',
    'https://example.com/pkg%402/style.css', // user-written %40 must stay as written
    'https://example.com/style.css?a=1&b=2',
    'https://example.com/a"b.css',
    "https://example.com/it's.css",
    ' https://example.com/padded.css ', // surrounding spaces are written as set
  ];
  const MARKDOWN_STYLE_URL = 'https://example.com/markdown@1/style.css';

  test('should write style URLs to the HTML as they are set', async function () {
    this.timeout(90000);

    const generatedHtmlPath = path.resolve(FIXTURES_DIR, 'checkbox.html');
    const markdownPdfConfig = vscode.workspace.getConfiguration('markdown-pdf');
    const markdownConfig = vscode.workspace.getConfiguration('markdown');
    // Keep the global values, not the effective ones, so that a setting that
    // was unset stays unset after the test.
    const originalMarkdownPdfStyles = markdownPdfConfig.inspect('styles')?.globalValue;
    const originalMarkdownStyles = markdownConfig.inspect('styles')?.globalValue;

    // A leftover from an earlier run would be read as this run's output.
    fs.rmSync(generatedHtmlPath, { force: true });
    assert.ok(!fs.existsSync(generatedHtmlPath), 'stale checkbox.html should be removed before the test');

    try {
      await markdownPdfConfig.update('styles', STYLE_URLS, vscode.ConfigurationTarget.Global);
      await markdownConfig.update('styles', [MARKDOWN_STYLE_URL], vscode.ConfigurationTarget.Global);

      await executeMarkdownPdfCommand('checkbox.md', 'extension.markdown-pdf.html');
      await waitForFile(generatedHtmlPath);
      const html = await readFileUntilContains(generatedHtmlPath, '</html>');

      const hrefs = extractStylesheetHrefs(html).map(unescapeHtmlAttribute);
      for (const url of [...STYLE_URLS, MARKDOWN_STYLE_URL]) {
        assert.ok(hrefs.includes(url), `href should be written as set: ${url}\nactual: ${JSON.stringify(hrefs)}`);
      }

      // Comparing the decoded values alone would pass with an unescaped "&".
      assert.ok(
        html.includes('href="https://example.com/style.css?a=1&amp;b=2"'),
        '"&" in href should be escaped in the HTML'
      );
    } finally {
      safeDelete(generatedHtmlPath);

      // Try both restores even if one fails, then report the failures.
      const restoreErrors: unknown[] = [];
      try {
        await markdownPdfConfig.update('styles', originalMarkdownPdfStyles, vscode.ConfigurationTarget.Global);
      } catch (error) {
        restoreErrors.push(error);
      }
      try {
        await markdownConfig.update('styles', originalMarkdownStyles, vscode.ConfigurationTarget.Global);
      } catch (error) {
        restoreErrors.push(error);
      }
      if (restoreErrors.length > 0) {
        throw new Error('Failed to restore the styles settings: ' + restoreErrors.map(String).join('; '));
      }
    }
  });
});

suite('Styles Inline Tests', () => {
  test('should embed a local stylesheet and keep a URL as a link', async function () {
    this.timeout(60000);

    const cssPath = path.resolve(FIXTURES_DIR, '_styles-inline.css');
    const generatedHtmlPath = path.resolve(FIXTURES_DIR, 'checkbox.html');
    const url = 'https://example.com/style.css';
    const config = vscode.workspace.getConfiguration('markdown-pdf');
    const originalValues = ['styles', 'stylesInline'].map((key) => ({ key, value: config.inspect(key)?.globalValue }));

    // A leftover from an earlier run would be read as this run's output.
    fs.rmSync(generatedHtmlPath, { force: true });

    try {
      fs.writeFileSync(cssPath, 'h1 { color: rgb(1, 2, 3); }', 'utf-8');
      // No folder is open, so the relative path is resolved from the Markdown file.
      await config.update('styles', ['_styles-inline.css', url], vscode.ConfigurationTarget.Global);
      await config.update('stylesInline', true, vscode.ConfigurationTarget.Global);

      await executeMarkdownPdfCommand('checkbox.md', 'extension.markdown-pdf.html');
      await waitForFile(generatedHtmlPath);
      const html = await readFileUntilContains(generatedHtmlPath, '</html>');

      assert.ok(html.includes('<style>\nh1 { color: rgb(1, 2, 3); }\n</style>'), 'local stylesheet should be embedded');
      assert.deepStrictEqual(extractStylesheetHrefs(html), [url]);
    } finally {
      safeDelete(generatedHtmlPath);
      safeDelete(cssPath);

      // Try every restore even if one fails, then report the failures.
      const results = await Promise.allSettled(
        originalValues.map(({ key, value }) => config.update(key, value, vscode.ConfigurationTarget.Global))
      );
      const failures = results.filter((result) => result.status === 'rejected');
      if (failures.length > 0) {
        throw new Error('Failed to restore the styles settings: ' + failures.map((failure) => String(failure.reason)).join('; '));
      }
    }
  });
});

suite('Embed Images Tests', () => {
  // Generated and removed by the test. The base name must not match a fixture.
  const MD_NAME = '_embed-images.md';
  const PNG_BASE64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const DATA_URI = 'data:image/png;base64,' + PNG_BASE64;
  const mdPath = path.resolve(FIXTURES_DIR, MD_NAME);
  const htmlPath = path.resolve(FIXTURES_DIR, '_embed-images.html');
  const pdfPath = path.resolve(FIXTURES_DIR, '_embed-images.pdf');
  const imagePaths = [path.resolve(FIXTURES_DIR, '_embed a&b.png'), path.resolve(FIXTURES_DIR, '..', '_embed-outside.png')];
  const generatedPaths = [mdPath, htmlPath, pdfPath, ...imagePaths];

  const SOURCE = [
    '![markdown](_embed%20a&b.png)',
    '',
    '<img alt="block" src="_embed a&amp;b.png">',
    '',
    'text <img alt="inline" src="_embed a&amp;b.png"> text',
    '',
    '![outside](../_embed-outside.png)',
    '',
    '![missing](_embed-missing.png)',
    '',
    '![web](https://example.com/a.png)',
    '',
  ].join('\n');

  function getImageSrc(html: string, alt: string): string | undefined {
    const tag = (html.match(/<img[^>]*>/g) ?? []).find((img) => img.includes('alt="' + alt + '"'));
    return tag && /src="([^"]*)"/.exec(tag)?.[1];
  }

  async function withEmbedImages(value: unknown, run: () => Promise<void>): Promise<void> {
    const config = vscode.workspace.getConfiguration('markdown-pdf');
    const originalValue = config.inspect('embedImages')?.globalValue;
    generatedPaths.forEach((file) => fs.rmSync(file, { force: true }));
    try {
      fs.writeFileSync(mdPath, SOURCE, 'utf-8');
      imagePaths.forEach((file) => fs.writeFileSync(file, Buffer.from(PNG_BASE64, 'base64')));
      await config.update('embedImages', value, vscode.ConfigurationTarget.Global);
      await run();
    } finally {
      generatedPaths.forEach(safeDelete);
      await config.update('embedImages', originalValue, vscode.ConfigurationTarget.Global);
    }
  }

  async function exportHtml(): Promise<string> {
    await executeMarkdownPdfCommand(MD_NAME, 'extension.markdown-pdf.html');
    await waitForFile(htmlPath);
    return readFileUntilContains(htmlPath, '</html>');
  }

  test('should embed local images and keep the other references', async function () {
    this.timeout(60000);
    await withEmbedImages(true, async () => {
      const html = await exportHtml();
      for (const alt of ['markdown', 'block', 'inline', 'outside']) {
        assert.strictEqual(getImageSrc(html, alt), DATA_URI, alt + ' image should be embedded');
      }
      assert.strictEqual(getImageSrc(html, 'missing'), '_embed-missing.png');
      assert.strictEqual(getImageSrc(html, 'web'), 'https://example.com/a.png');
    });
  });

  test('should not embed images when the value is not the boolean true', async function () {
    this.timeout(60000);
    await withEmbedImages('true', async () => {
      const html = await exportHtml();
      assert.ok(!html.includes(DATA_URI));
      assert.strictEqual(getImageSrc(html, 'outside'), '../_embed-outside.png');
      assert.strictEqual(getImageSrc(html, 'inline'), '_embed a&amp;b.png');
    });
  });

  test('should still export PDF when embedImages is on', async function () {
    this.timeout(60000);
    await withEmbedImages(true, async () => {
      await executeMarkdownPdfCommand(MD_NAME, 'extension.markdown-pdf.pdf');
      await waitForFile(pdfPath);
      assert.ok(fs.statSync(pdfPath).size > 0);
    });
  });
});

suite('Raw HTML Scan Tests', () => {
  // Generated and removed by the test. The base name must not match a fixture.
  const MD_NAME = '_raw-html-scan.md';
  const PNG_BASE64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const mdPath = path.resolve(FIXTURES_DIR, MD_NAME);
  const htmlPath = path.resolve(FIXTURES_DIR, '_raw-html-scan.html');
  const imagePath = path.resolve(FIXTURES_DIR, '_raw-html-scan.png');
  const generatedPaths = [mdPath, htmlPath, imagePath];
  const IMG_TAG = '<img alt="lt" src="_raw-html-scan.png">';
  const VIDEO_TAG = '<video controls src="a.mp4"></video>';

  const SOURCE = ['<div>', '1 < 2', IMG_TAG, '</div>', '', VIDEO_TAG, ''].join('\n');

  async function exportHtmlWith(embedImages: boolean): Promise<string> {
    const config = vscode.workspace.getConfiguration('markdown-pdf');
    const originalValue = config.inspect('embedImages')?.globalValue;
    generatedPaths.forEach((file) => fs.rmSync(file, { force: true }));
    try {
      fs.writeFileSync(mdPath, SOURCE, 'utf-8');
      fs.writeFileSync(imagePath, Buffer.from(PNG_BASE64, 'base64'));
      await config.update('embedImages', embedImages, vscode.ConfigurationTarget.Global);
      await executeMarkdownPdfCommand(MD_NAME, 'extension.markdown-pdf.html');
      await waitForFile(htmlPath);
      return await readFileUntilContains(htmlPath, '</html>');
    } finally {
      generatedPaths.forEach(safeDelete);
      await config.update('embedImages', originalValue, vscode.ConfigurationTarget.Global);
    }
  }

  test('should keep the tags that follow a "<" used as text', async function () {
    this.timeout(60000);
    const html = await exportHtmlWith(false);
    assert.ok(html.includes(IMG_TAG), 'img tag should be kept as written');
    assert.ok(html.includes(VIDEO_TAG), 'video tag should be kept as written');
  });

  test('should embed an image that follows a "<" used as text', async function () {
    this.timeout(60000);
    const html = await exportHtmlWith(true);
    assert.ok(html.includes('<img alt="lt" src="data:image/png;base64,' + PNG_BASE64 + '">'), 'image should be embedded');
    assert.ok(html.includes(VIDEO_TAG), 'video tag should be kept as written');
  });
});

suite('Removed Tags Tests', () => {
  // Generated and removed by the test. The base name must not match a fixture.
  const MD_NAME = '_removed-tags.md';
  const mdPath = path.resolve(FIXTURES_DIR, MD_NAME);
  const htmlPath = path.resolve(FIXTURES_DIR, '_removed-tags.html');
  const generatedPaths = [mdPath, htmlPath];
  const IMG_TAG = '<img src="fallback.png">';

  const SOURCE = [
    '<object data="x.svg">',
    IMG_TAG,
    '</object>',
    '',
    '<link rel="stylesheet" href="x.css">',
    '',
    '<meta http-equiv="refresh" content="0;url=x.html">',
    '',
  ].join('\n');

  test('should remove embedding tags and keep their fallback content', async function () {
    this.timeout(60000);
    const config = vscode.workspace.getConfiguration('markdown-pdf');
    const settings = { sanitize: 'gfm', embedImages: false };
    const originalValues = Object.keys(settings).map((key) => [key, config.inspect(key)?.globalValue] as const);
    generatedPaths.forEach((file) => fs.rmSync(file, { force: true }));
    try {
      fs.writeFileSync(mdPath, SOURCE, 'utf-8');
      for (const [key, value] of Object.entries(settings)) {
        await config.update(key, value, vscode.ConfigurationTarget.Global);
      }
      await executeMarkdownPdfCommand(MD_NAME, 'extension.markdown-pdf.html');
      await waitForFile(htmlPath);
      const html = await readFileUntilContains(htmlPath, '</html>');
      const body = /<body[\s\S]*<\/body>/.exec(html)?.[0] ?? '';
      assert.ok(body.includes(IMG_TAG), 'fallback content should be kept');
      for (const removed of ['<object', '<link', 'refresh']) {
        assert.ok(!body.includes(removed), removed + ' should not remain');
      }
      assert.ok(body.includes('<meta content="0;url=x.html">'), 'meta should stay without http-equiv');
    } finally {
      generatedPaths.forEach(safeDelete);
      for (const [key, value] of originalValues) {
        await config.update(key, value, vscode.ConfigurationTarget.Global);
      }
    }
  });
});

suite('Browser Launch Tests', () => {
  // Windows can start VS Code with a compatibility layer, and Edge then relaunches
  // itself and exits, so the export failed with "Code: 0" (#473). If this test fails for
  // that reason, the relaunched msedge.exe processes stay and have to be ended by hand.
  test('exports with Edge when a Windows compatibility layer is inherited', async function () {
    this.timeout(60000);

    const edgePath = process.platform === 'win32'
      ? getEdgeAndChromiumCandidates().find((candidate) => /msedge\.exe$/i.test(candidate) && fs.existsSync(candidate))
      : undefined;
    if (!edgePath) {
      this.skip();
    }

    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'markdown-pdf-edge-'));
    const mdPath = path.join(tempDir, 'edge.md');
    const generatedPdfPath = path.join(tempDir, 'edge.pdf');
    const config = vscode.workspace.getConfiguration('markdown-pdf');
    const originalExecutablePath = config.inspect('executablePath')?.globalValue;
    const originalLayer = process.env.__COMPAT_LAYER;

    try {
      fs.writeFileSync(mdPath, '# Edge\n', 'utf-8');
      await config.update('executablePath', edgePath, vscode.ConfigurationTarget.Global);
      process.env.__COMPAT_LAYER = 'DetectorsAppHealth';

      await executeMarkdownPdfCommand(mdPath, 'extension.markdown-pdf.pdf');
      await waitForFile(generatedPdfPath, 15000);

      assert.ok(fs.statSync(generatedPdfPath).size > 0, 'PDF file should not be empty');
      assert.strictEqual(process.env.__COMPAT_LAYER, 'DetectorsAppHealth', 'the environment of VS Code should not change');
    } finally {
      if (originalLayer === undefined) {
        delete process.env.__COMPAT_LAYER;
      } else {
        process.env.__COMPAT_LAYER = originalLayer;
      }
      await config.update('executablePath', originalExecutablePath, vscode.ConfigurationTarget.Global);
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });
});

suite('Header and Footer Tests', () => {
  // Generated and removed by the test. The base name must not match a fixture.
  const MD_NAME = '_empty-header-footer.md';
  const mdPath = path.resolve(FIXTURES_DIR, MD_NAME);
  const pdfPath = path.resolve(FIXTURES_DIR, '_empty-header-footer.pdf');
  const generatedPaths = [mdPath, pdfPath];

  async function exportPdfSizeWith(settings: Record<string, unknown>): Promise<number> {
    const config = vscode.workspace.getConfiguration('markdown-pdf');
    const originalValues = Object.keys(settings).map((key) => [key, config.inspect(key)?.globalValue] as const);
    generatedPaths.forEach((file) => fs.rmSync(file, { force: true }));
    try {
      fs.writeFileSync(mdPath, 'body\n', 'utf-8');
      for (const [key, value] of Object.entries(settings)) {
        await config.update(key, value, vscode.ConfigurationTarget.Global);
      }
      await executeMarkdownPdfCommand(MD_NAME, 'extension.markdown-pdf.pdf');
      await waitForFile(pdfPath);
      return fs.statSync(pdfPath).size;
    } finally {
      generatedPaths.forEach(safeDelete);
      for (const [key, value] of originalValues) {
        await config.update(key, value, vscode.ConfigurationTarget.Global);
      }
    }
  }

  test('should hide only the header or footer whose template is an empty string', async function () {
    this.timeout(60000);
    // PDF text is compressed, so compare sizes: a printed header or footer adds text and a font.
    const withoutHeaderFooter = await exportPdfSizeWith({ displayHeaderFooter: false });
    const withEmptyTemplates = await exportPdfSizeWith({ displayHeaderFooter: true, headerTemplate: '', footerTemplate: '' });
    assert.strictEqual(withEmptyTemplates, withoutHeaderFooter);
    // The footer must still be printed when only the header is empty.
    const withEmptyHeader = await exportPdfSizeWith({ displayHeaderFooter: true, headerTemplate: '' });
    assert.ok(withEmptyHeader > withoutHeaderFooter, 'the footer should still be printed');
  });
});

suite('Include Guard Tests', () => {
  const SOURCE = [
    ':[a](part.md)',
    '::: mermaid\nA\n:::',
    '<base href="https://example.invalid/">',
    '```mermaid\nflowchart LR\nA --> B\n```',
  ].join('\n\n');
  const CONTAINER = '<div class="mermaid">\n<p>A</p>';
  const BASE = '<base href="https://example.invalid/">';
  const FENCE = '<div class="mermaid">flowchart LR\nA --&gt; B\n</div>';
  const SECURE = "secure: ['secure', ";

  async function exportHtmlWith(settings: Record<string, unknown>): Promise<string> {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'markdown-pdf-guard-'));
    const mdPath = path.join(tempDir, 'main.md');
    const htmlPath = path.join(tempDir, 'main.html');
    const config = vscode.workspace.getConfiguration('markdown-pdf');
    const originalValues = Object.keys(settings).map((key) => [key, config.inspect(key)?.globalValue] as const);
    try {
      fs.writeFileSync(mdPath, SOURCE, 'utf-8');
      fs.writeFileSync(path.join(tempDir, 'part.md'), 'Included text.\n', 'utf-8');
      for (const [key, value] of Object.entries(settings)) {
        await config.update(key, value, vscode.ConfigurationTarget.Global);
      }
      await executeMarkdownPdfCommand(mdPath, 'extension.markdown-pdf.html');
      await waitForFile(htmlPath);
      return normalizeHtml(await readFileUntilContains(htmlPath, '</html>'));
    } finally {
      for (const [key, value] of originalValues) {
        await config.update(key, value, vscode.ConfigurationTarget.Global);
      }
      // On Windows, the file watcher of VS Code can still hold the folder for a moment.
      fs.rmSync(tempDir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
    }
  }

  test('should limit raw HTML and diagrams in a document that includes a file', async function () {
    this.timeout(60000);
    const html = await exportHtmlWith({});
    assert.ok(html.includes('<p>Included text.</p>'));
    assert.ok(html.includes('<div>\n<p>A</p>'), 'the container should have no class');
    assert.ok(html.includes('<base>'), 'the base element should have no href');
    assert.ok(html.includes(FENCE), 'the code block should still be a diagram');
    assert.ok(html.includes(SECURE), 'diagrams should not be able to set CSS');
  });

  test('should change nothing when sanitize is none', async function () {
    this.timeout(60000);
    const html = await exportHtmlWith({ sanitize: 'none' });
    assert.ok(html.includes('<p>Included text.</p>'));
    assert.ok([CONTAINER, BASE, FENCE].every((text) => html.includes(text)));
    assert.ok(!html.includes(SECURE));
  });

  test('should change nothing when includes are disabled', async function () {
    this.timeout(60000);
    const html = await exportHtmlWith({ 'markdown-it-include.enable': false });
    assert.ok(!html.includes('Included text.'));
    assert.ok([CONTAINER, BASE, FENCE].every((text) => html.includes(text)));
    assert.ok(!html.includes(SECURE));
  });
});

suite('Front Matter Settings Tests', () => {
  let tempDir: string;

  setup(function () {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'markdown-pdf-front-matter-'));
  });

  teardown(function () {
    // On Windows, the file watcher of VS Code can still hold the folder for a moment.
    fs.rmSync(tempDir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  });

  async function exportHtml(name: string, source: string): Promise<string> {
    const htmlPath = path.join(tempDir, name + '.html');
    fs.writeFileSync(path.join(tempDir, name + '.md'), source, 'utf-8');
    await executeMarkdownPdfCommand(path.join(tempDir, name + '.md'), 'extension.markdown-pdf.html');
    await waitForFile(htmlPath);
    return readFileUntilContains(htmlPath, '</html>');
  }

  async function withSettings(settings: Record<string, unknown>, run: () => Promise<void>): Promise<void> {
    const config = vscode.workspace.getConfiguration('markdown-pdf');
    const originalValues = Object.keys(settings).map((key) => [key, config.inspect(key)?.globalValue] as const);
    try {
      for (const [key, value] of Object.entries(settings)) {
        await config.update(key, value, vscode.ConfigurationTarget.Global);
      }
      await run();
    } finally {
      for (const [key, value] of originalValues) {
        await config.update(key, value, vscode.ConfigurationTarget.Global);
      }
    }
  }

  test('should leave out the highlight style sheet when highlight is false', async function () {
    this.timeout(60000);
    const body = '```js\nconst a = 1;\n```\n';
    // A rule, not a class: the setting only decides about the style sheet.
    const rule = /\.hljs-/;
    assert.ok(rule.test(await exportHtml('default', body)), 'the style sheet should be there by default');
    const html = await exportHtml('off', '---\nmarkdown-pdf:\n  highlight: false\n---\n' + body);
    assert.ok(!rule.test(html), 'the style sheet should be left out');
  });

  test('should use the PlantUML markers in the document but not in the files it includes', async function () {
    this.timeout(60000);
    fs.writeFileSync(path.join(tempDir, 'part.md'), '# secret\n', 'utf-8');
    const html = await exportHtml('main', [
      '---',
      'markdown-pdf: {plantumlOpenMarker: "#", plantumlCloseMarker: "%%"}',
      '---',
      ':[a](part.md)',
      '',
      '#',
      'Bob -> Alice : hello',
      '%%',
      '',
    ].join('\n'));
    assert.match(html, /<h1[^>]*>secret<\/h1>/);
    assert.strictEqual((html.match(/<img[^>]*\/svg\//g) ?? []).length, 1, 'only the diagram of the document should be an image');
  });

  test('should not embed a file that only a link names .css', async function () {
    this.timeout(60000);
    fs.writeFileSync(path.join(tempDir, 'real.css'), 'h1 { color: rgb(1, 2, 3); }', 'utf-8');
    fs.writeFileSync(path.join(tempDir, 'secret.txt'), 'SECRET TEXT', 'utf-8');
    try {
      fs.symlinkSync(path.join(tempDir, 'secret.txt'), path.join(tempDir, 'link.css'));
    } catch {
      this.skip(); // Windows can refuse to create symbolic links.
    }

    const styles = ['real.css', 'link.css'];
    const assertOnlyRealIsEmbedded = (html: string): void => {
      assert.ok(html.includes('<style>\nh1 { color: rgb(1, 2, 3); }\n</style>'), 'a real style sheet should be embedded');
      assert.ok(!html.includes('SECRET TEXT'));
      assert.strictEqual(extractStylesheetHrefs(html).length, 1, 'the link should stay a link');
    };
    await withSettings({ sanitize: 'none' }, async () => {
      assertOnlyRealIsEmbedded(await exportHtml('own', `---\nmarkdown-pdf:\n  styles: [${styles}]\n  stylesInline: true\n---\nbody\n`));
    });
    // The document can also bring a link with the name of a style sheet in the user's settings.
    await withSettings({ styles }, async () => {
      assertOnlyRealIsEmbedded(await exportHtml('settings', '---\nmarkdown-pdf:\n  stylesInline: true\n---\nbody\n'));
    });
  });

  test('should embed only .css files when the front matter turns stylesInline on', async function () {
    this.timeout(60000);
    fs.writeFileSync(path.join(tempDir, 'style.txt'), 'h1 { color: rgb(1, 2, 3); }', 'utf-8');
    const embedded = '<style>\nh1 { color: rgb(1, 2, 3); }\n</style>';
    await withSettings({ styles: ['style.txt'] }, async () => {
      const html = await exportHtml('front-matter', '---\nmarkdown-pdf:\n  stylesInline: true\n---\nbody\n');
      assert.ok(!html.includes('rgb(1, 2, 3)'), 'the content should not be embedded');
      assert.strictEqual(extractStylesheetHrefs(html).length, 1, 'the link should stay a link');
    });
    await withSettings({ styles: ['style.txt'], stylesInline: true }, async () => {
      const html = await exportHtml('settings', 'body\n');
      assert.ok(html.includes(embedded), 'the settings alone should embed any file');
      assert.deepStrictEqual(extractStylesheetHrefs(html), []);
    });
  });

  // The paper size in points.
  async function exportPdfPaperSize(name: string, source: string): Promise<readonly [number, number]> {
    const pdfPath = path.join(tempDir, name + '.pdf');
    fs.writeFileSync(path.join(tempDir, name + '.md'), source, 'utf-8');
    await executeMarkdownPdfCommand(path.join(tempDir, name + '.md'), 'extension.markdown-pdf.pdf');
    await waitForFile(pdfPath);
    const box = /\/MediaBox \[([^\]]*)\]/.exec(fs.readFileSync(pdfPath, 'latin1'));
    assert.ok(box, 'the PDF should have a page size');
    const [left, bottom, right, top] = box[1].trim().split(/\s+/).map(Number);
    return [right - left, top - bottom];
  }

  function assertPaperSize([width, height]: readonly [number, number], expected: readonly [number, number]): void {
    const isClose = Math.abs(width - expected[0]) <= 1 && Math.abs(height - expected[1]) <= 1;
    assert.ok(isClose, `expected ${expected.join(' x ')}, got ${width} x ${height}`);
  }

  test('should use the paper size and the orientation of the front matter', async function () {
    this.timeout(60000);
    const source = '---\nmarkdown-pdf: {format: A5, orientation: landscape}\n---\nbody\n';
    assertPaperSize(await exportPdfPaperSize('main', source), [596, 420]);
  });

  test('should prefer the format of the front matter over the width and height of the settings', async function () {
    this.timeout(60000);
    await withSettings({ width: '10cm', height: '20cm' }, async () => {
      assertPaperSize(await exportPdfPaperSize('settings', 'body\n'), [283, 567]);
      assertPaperSize(await exportPdfPaperSize('front-matter', '---\nmarkdown-pdf: {format: A5}\n---\nbody\n'), [420, 596]);
    });
  });

  test('should export the clip area of the front matter to PNG', async function () {
    this.timeout(60000);
    const mdPath = path.join(tempDir, 'main.md');
    const pngPath = path.join(tempDir, 'main.png');
    fs.writeFileSync(mdPath, '---\nmarkdown-pdf: {clip: {x: 0, y: 0, width: 120, height: 60}}\n---\nbody\n', 'utf-8');
    await executeMarkdownPdfCommand(mdPath, 'extension.markdown-pdf.png');
    await waitForFile(pngPath);
    const png = fs.readFileSync(pngPath);
    assert.deepStrictEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [120, 60]);
  });

  test('should report removed elements of the body and a template, and an ignored setting, once for all types', async function () {
    this.timeout(120000);
    const originalShowWarning = vscode.window.showWarningMessage;
    const warnings: string[] = [];
    const mdPath = path.join(tempDir, 'main.md');
    fs.writeFileSync(mdPath, '---\nmarkdown-pdf: {footerTemplate: "<script></script>", scale: 3}\n---\n<iframe src="x.html"></iframe>\n', 'utf-8');
    try {
      (vscode.window as { showWarningMessage: unknown }).showWarningMessage = async (message: string) => {
        warnings.push(message);
        return undefined;
      };
      await executeMarkdownPdfCommand(mdPath, 'extension.markdown-pdf.all');
    } finally {
      (vscode.window as { showWarningMessage: unknown }).showWarningMessage = originalShowWarning;
    }
    assert.deepStrictEqual(warnings, [
      'Markdown PDF: removed <iframe>, <script> for security. See output for details.',
      'Some settings in the front matter were ignored (1).',
    ]);
    const missing = ['html', 'pdf', 'png', 'jpeg'].filter((type) => !fs.existsSync(path.join(tempDir, 'main.' + type)));
    assert.deepStrictEqual(missing, [], 'every type should be exported');
  });

  test('should show one warning without text from the document when settings are ignored', async function () {
    this.timeout(60000);
    const originalShowWarning = vscode.window.showWarningMessage;
    const warnings: string[] = [];
    try {
      (vscode.window as { showWarningMessage: unknown }).showWarningMessage = async (message: string) => {
        warnings.push(message);
        return undefined;
      };
      await exportHtml('main', '---\nmarkdown-pdf: {scale: 3, "[x](command:y)": 1}\n---\nbody\n');
    } finally {
      (vscode.window as { showWarningMessage: unknown }).showWarningMessage = originalShowWarning;
    }
    assert.deepStrictEqual(warnings, ['Some settings in the front matter were ignored (2).']);
  });
});

suite('Include Range Tests', () => {
  test('should include from another folder only after it is added to additionalFolders', async function () {
    this.timeout(60000);

    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'markdown-pdf-include-'));
    const mdPath = path.join(tempDir, 'docs', 'main.md');
    const htmlPath = path.join(tempDir, 'docs', 'main.html');
    const sharedDir = path.join(tempDir, 'shared');
    const config = vscode.workspace.getConfiguration('markdown-pdf');
    const key = 'markdown-it-include.additionalFolders';
    const originalValue = config.inspect(key)?.globalValue;

    async function exportHtml(): Promise<string> {
      fs.rmSync(htmlPath, { force: true });
      await executeMarkdownPdfCommand(mdPath, 'extension.markdown-pdf.html');
      await waitForFile(htmlPath);
      return readFileUntilContains(htmlPath, '</html>');
    }

    try {
      fs.mkdirSync(path.dirname(mdPath));
      fs.mkdirSync(sharedDir);
      fs.writeFileSync(mdPath, ':[a](../shared/a.md)\n', 'utf-8');
      fs.writeFileSync(path.join(sharedDir, 'a.md'), 'Text from the shared folder.\n', 'utf-8');

      const before = await exportHtml();
      assert.ok(before.includes("INCLUDE ERROR: '../shared/a.md' is outside the folders that files can be included from."));
      assert.ok(!before.includes('Text from the shared folder.'));

      await config.update(key, [sharedDir], vscode.ConfigurationTarget.Global);
      assert.ok((await exportHtml()).includes('<p>Text from the shared folder.</p>'));
    } finally {
      await config.update(key, originalValue, vscode.ConfigurationTarget.Global);
      // On Windows, the file watcher of VS Code can still hold the folder for a moment.
      fs.rmSync(tempDir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
    }
  });
});

suite('Output Name Tests', () => {
  // A folder named like a Markdown file: only the last extension may be replaced.
  const DIR = path.resolve(FIXTURES_DIR, '_output-name.md');
  const SOURCES = ['doc.md', 'README'];

  // Returns the document that was exported.
  async function exportAsMarkdown(filePath: string, command: string): Promise<vscode.TextDocument> {
    const opened = await vscode.workspace.openTextDocument(filePath);
    const doc = await vscode.languages.setTextDocumentLanguage(opened, 'markdown');
    await vscode.window.showTextDocument(doc);
    await vscode.commands.executeCommand(command);
    await new Promise<void>((resolve) => setTimeout(resolve, 2000));
    return doc;
  }

  function writeSource(name: string, content: string): string {
    const filePath = path.join(DIR, name);
    fs.writeFileSync(filePath, content, 'utf-8');
    return filePath;
  }

  async function assertExportsHtml(name: string): Promise<void> {
    const content = `# Source ${name}\n`;
    const source = writeSource(name, content);
    const output = path.join(DIR, path.parse(name).name + '.html');

    await exportAsMarkdown(source, 'extension.markdown-pdf.html');
    await waitForFile(output, 10000);
    await readFileUntilContains(output, '</html>', 10000);

    assert.strictEqual(fs.readFileSync(source, 'utf-8'), content, `${name} should not change`);
  }

  setup(function () {
    fs.rmSync(DIR, { recursive: true, force: true });
    fs.mkdirSync(DIR);
  });

  teardown(function () {
    fs.rmSync(DIR, { recursive: true, force: true });
  });

  SOURCES.forEach((name) => {
    test(`should export ${name} to HTML next to it`, async function () {
      this.timeout(60000);
      await assertExportsHtml(name);
    });

    test(`should export ${name} to HTML in outputDirectory without overwriting it`, async function () {
      this.timeout(60000);
      const config = vscode.workspace.getConfiguration('markdown-pdf');
      const originalValue = config.inspect('outputDirectory')?.globalValue;
      try {
        await config.update('outputDirectory', DIR, vscode.ConfigurationTarget.Global);
        await assertExportsHtml(name);
      } finally {
        await config.update('outputDirectory', originalValue, vscode.ConfigurationTarget.Global);
      }
    });
  });

  test('should export doc.md to PDF next to it', async function () {
    this.timeout(60000);
    await exportAsMarkdown(writeSource('doc.md', '# Source\n'), 'extension.markdown-pdf.pdf');
    await waitForFile(path.join(DIR, 'doc.pdf'), 30000);
  });

  test('should not overwrite an HTML source with its HTML export', async function () {
    this.timeout(60000);
    const content = '<p>hand written</p>\n';
    const source = writeSource('page.html', content);

    const originalShowError = vscode.window.showErrorMessage;
    const errors: string[] = [];
    try {
      (vscode.window as { showErrorMessage: unknown }).showErrorMessage = async (message: string) => {
        errors.push(message);
        return undefined;
      };
      const doc = await exportAsMarkdown(source, 'extension.markdown-pdf.html');

      // Without these the test would pass when the export never reaches the check.
      assert.strictEqual(doc.languageId, 'markdown');
      assert.deepStrictEqual(errors, ['ERROR: The output file is the same as the source file. The file was not generated.']);
    } finally {
      (vscode.window as { showErrorMessage: unknown }).showErrorMessage = originalShowError;
    }

    assert.strictEqual(fs.readFileSync(source, 'utf-8'), content);
  });
});

suite('Temporary HTML Tests', () => {
  // Generated and removed by the test. The base name must not match a fixture.
  const MD_NAME = '_tmp-html.md';
  const mdPath = path.resolve(FIXTURES_DIR, MD_NAME);
  const pdfPath = path.resolve(FIXTURES_DIR, '_tmp-html.pdf');
  const blockerPath = path.resolve(FIXTURES_DIR, '_tmp-html_tmp.html');
  const nextTmpPath = path.resolve(FIXTURES_DIR, '_tmp-html-2_tmp.html');
  const generatedPaths = [mdPath, pdfPath, blockerPath, nextTmpPath];

  function removeGenerated(): void {
    generatedPaths.forEach((file) => fs.rmSync(file, { recursive: true, force: true }));
  }

  // Exports to PDF and returns the error notifications, which are not shown.
  async function exportPdfCapturingErrors(): Promise<string[]> {
    const originalShowError = vscode.window.showErrorMessage;
    const errors: string[] = [];
    try {
      (vscode.window as { showErrorMessage: unknown }).showErrorMessage = async (message: string) => {
        errors.push(message);
        return undefined;
      };
      await executeMarkdownPdfCommand(MD_NAME, 'extension.markdown-pdf.pdf');
    } finally {
      (vscode.window as { showErrorMessage: unknown }).showErrorMessage = originalShowError;
    }
    return errors;
  }

  async function exportPdfBeside(createBlocker: () => void, readBlocker: () => string): Promise<void> {
    removeGenerated();
    try {
      fs.writeFileSync(mdPath, '# Temporary HTML\n', 'utf-8');
      createBlocker();

      await executeMarkdownPdfCommand(MD_NAME, 'extension.markdown-pdf.pdf');
      await waitForFile(pdfPath);

      assert.ok(fs.statSync(pdfPath).size > 0, 'PDF file should not be empty');
      assert.strictEqual(readBlocker(), 'mine');
      assert.ok(!fs.existsSync(nextTmpPath), 'the temporary HTML of the export should be removed');
    } finally {
      removeGenerated();
    }
  }

  test('should keep a file that has the temporary HTML name', async function () {
    this.timeout(60000);
    await exportPdfBeside(
      () => fs.writeFileSync(blockerPath, 'mine', 'utf-8'),
      () => fs.readFileSync(blockerPath, 'utf-8')
    );
  });

  test('should keep a folder that has the temporary HTML name', async function () {
    this.timeout(60000);
    const keptPath = path.join(blockerPath, 'keep.txt');
    await exportPdfBeside(
      () => {
        fs.mkdirSync(blockerPath);
        fs.writeFileSync(keptPath, 'mine', 'utf-8');
      },
      () => fs.readFileSync(keptPath, 'utf-8')
    );
  });

  test('should remove the temporary HTML when the export fails', async function () {
    this.timeout(60000);
    const keptPath = path.join(pdfPath, 'keep.txt');
    const originalOpen = fs.promises.open;
    let created = 0;
    removeGenerated();
    try {
      fs.writeFileSync(mdPath, '# Temporary HTML\n', 'utf-8');
      // The PDF cannot be written over a folder, which fails after the temporary HTML is made.
      fs.mkdirSync(pdfPath);
      fs.writeFileSync(keptPath, 'mine', 'utf-8');
      // Records that the temporary HTML really was made before the export failed.
      fs.promises.open = async (...args: Parameters<typeof originalOpen>) => {
        const handle = await originalOpen(...args);
        if (path.basename(String(args[0])) === path.basename(blockerPath) && args[1] === 'wx') {
          created += 1;
        }
        return handle;
      };

      const errors = await exportPdfCapturingErrors();

      assert.strictEqual(created, 1, 'the temporary HTML should have been created');
      assert.strictEqual(errors.length, 1, errors.join('\n'));
      assert.ok(errors[0].startsWith('ERROR: Failed to export pdf.'), errors[0]);
      assert.ok(!fs.existsSync(blockerPath), 'the temporary HTML of the export should be removed');
      assert.deepStrictEqual(fs.readdirSync(pdfPath), ['keep.txt']);
      assert.strictEqual(fs.readFileSync(keptPath, 'utf-8'), 'mine');
    } finally {
      fs.promises.open = originalOpen;
      removeGenerated();
    }
  });

  test('should report one error when the temporary HTML cannot be created', async function () {
    this.timeout(60000);
    // The bundled extension shares this fs module, so the stub reaches it on every platform.
    const originalOpen = fs.promises.open;
    let refused = 0;
    removeGenerated();
    try {
      fs.writeFileSync(mdPath, '# Temporary HTML\n', 'utf-8');
      fs.promises.open = async (...args: Parameters<typeof originalOpen>) => {
        if (path.basename(String(args[0])) === path.basename(blockerPath)) {
          refused += 1;
          throw Object.assign(new Error('permission denied'), { code: 'EACCES' });
        }
        return originalOpen(...args);
      };

      const errors = await exportPdfCapturingErrors();

      assert.strictEqual(refused, 1);
      assert.deepStrictEqual(errors, [
        'ERROR: Could not create a temporary HTML file next to the Markdown file. '
          + 'Check that the folder is writable and has free space.',
      ]);
      assert.ok(!fs.existsSync(pdfPath), 'no PDF should be made');
    } finally {
      fs.promises.open = originalOpen;
      removeGenerated();
    }
  });
});

suite('Output Check Tests', () => {
  // Generated and removed by the test. The base name must not match a fixture.
  const MD_NAME = '_output-check.md';
  const [mdPath, htmlPath, pdfPath, pngPath, jpegPath] = ['md', 'html', 'pdf', 'png', 'jpeg']
    .map((extension) => path.resolve(FIXTURES_DIR, '_output-check.' + extension));
  const generatedPaths = [mdPath, htmlPath, pdfPath, pngPath, jpegPath];

  test('should report one error and export the other types when an output cannot be checked', async function () {
    this.timeout(90000);
    // The bundled extension shares this fs module, so the stubs reach it on every platform.
    const originalStat = fs.statSync;
    const originalShowError = vscode.window.showErrorMessage;
    const errors: string[] = [];
    generatedPaths.forEach((file) => fs.rmSync(file, { force: true }));
    try {
      fs.writeFileSync(mdPath, '# Output check\n', 'utf-8');
      (fs as { statSync: unknown }).statSync = (filePath: fs.PathLike, options?: fs.StatSyncOptions) => {
        if (path.basename(String(filePath)) === path.basename(pdfPath)) {
          throw Object.assign(new Error('too many symbolic links'), { code: 'ELOOP' });
        }
        return originalStat(filePath, options);
      };
      (vscode.window as { showErrorMessage: unknown }).showErrorMessage = async (message: string) => {
        errors.push(message);
        return undefined;
      };

      await executeMarkdownPdfCommand(MD_NAME, 'extension.markdown-pdf.all');

      assert.strictEqual(errors.length, 1, errors.join('\n'));
      assert.ok(errors[0].startsWith('ERROR: Failed to export pdf.'), errors[0]);
      for (const output of [htmlPath, pngPath, jpegPath]) {
        await waitForFile(output, 10000);
      }
      (fs as { statSync: unknown }).statSync = originalStat;
      assert.ok(!fs.existsSync(pdfPath), 'the unchecked output should not be written');
    } finally {
      (fs as { statSync: unknown }).statSync = originalStat;
      (vscode.window as { showErrorMessage: unknown }).showErrorMessage = originalShowError;
      generatedPaths.forEach(safeDelete);
    }
  });
});

/** Gives every test of a suite its own folder with a.md and b.md, and collects the messages that are shown. */
function useExportFolder(prefix: string) {
  const originalShowWarning = vscode.window.showWarningMessage;
  const originalShowError = vscode.window.showErrorMessage;
  const shown: { warnings: string[]; errors: string[] } = { warnings: [], errors: [] };
  let dir = '';

  const uriOf = (name: string) => vscode.Uri.file(path.join(dir, name));
  const isExported = (name: string) => fs.existsSync(uriOf(name).fsPath);

  async function readExported(name: string, marker: string): Promise<string> {
    await waitForFile(uriOf(name).fsPath, 10000);
    await readFileUntilContains(uriOf(name).fsPath, '</html>', 10000);
    return readFileUntilContains(uriOf(name).fsPath, marker, 0);
  }

  setup(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
    fs.writeFileSync(uriOf('a.md').fsPath, '# Document A\n', 'utf-8');
    fs.writeFileSync(uriOf('b.md').fsPath, '# Document B\n', 'utf-8');
    shown.warnings = [];
    shown.errors = [];
    (vscode.window as { showWarningMessage: unknown }).showWarningMessage = async (message: string) => {
      shown.warnings.push(message);
      return undefined;
    };
    (vscode.window as { showErrorMessage: unknown }).showErrorMessage = async (message: string) => {
      shown.errors.push(message);
      return undefined;
    };
  });

  teardown(async () => {
    (vscode.window as { showWarningMessage: unknown }).showWarningMessage = originalShowWarning;
    (vscode.window as { showErrorMessage: unknown }).showErrorMessage = originalShowError;
    // Unsaved changes would open a dialog when the tab is closed.
    for (const document of vscode.workspace.textDocuments.filter((candidate) => candidate.isDirty)) {
      await vscode.window.showTextDocument(document);
      await vscode.commands.executeCommand('workbench.action.files.revert');
    }
    await vscode.commands.executeCommand('workbench.action.closeAllEditors');
    // VS Code can hold the folder for a moment after the tabs are closed.
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  });

  return { uriOf, isExported, readExported, shown };
}

const waitForUnwantedOutput = () => new Promise<void>((resolve) => setTimeout(resolve, 2000));

suite('Export Target Tests', () => {
  const PREVIEW_EDITOR = 'vscode.markdown.preview.editor';
  const NO_DOCUMENT_MESSAGE = 'No Markdown file is open in the active tab. Open the Markdown source, then export again.';
  const { uriOf, isExported, readExported, shown } = useExportFolder('markdown-pdf-target-');
  const exportHtml = () => vscode.commands.executeCommand('extension.markdown-pdf.html');

  // The extension host learns about tab changes with a delay.
  async function waitForActiveTab(description: string, matches: (input: unknown) => boolean): Promise<void> {
    const interval = 50;
    for (let waited = 0; ; waited += interval) {
      const tab = vscode.window.tabGroups.activeTabGroup.activeTab;
      if (tab && matches(tab.input)) {
        return;
      }
      assert.ok(waited < 10000, `${description} did not become the active tab (active: ${tab?.label})`);
      await new Promise<void>((resolve) => setTimeout(resolve, interval));
    }
  }

  function waitForCustomEditor(uri: vscode.Uri): Promise<void> {
    return waitForActiveTab('the custom editor of ' + uri.toString(), (input) =>
      input instanceof vscode.TabInputCustom && input.uri.toString() === uri.toString());
  }

  async function openPreview(uri: vscode.Uri, viewColumn = vscode.ViewColumn.One): Promise<void> {
    await vscode.commands.executeCommand('vscode.openWith', uri, PREVIEW_EDITOR, viewColumn);
    await waitForCustomEditor(uri);
  }

  test('should export the document of the active preview', async function () {
    this.timeout(30000);
    await openPreview(uriOf('a.md'));

    await exportHtml();

    await readExported('a.html', 'Document A');
    assert.deepStrictEqual(shown.warnings, []);
    await waitForCustomEditor(uriOf('a.md'));
    // Tabs of earlier suites can still be open, so only the tabs of this document count.
    const inputs = vscode.window.tabGroups.all.flatMap((group) => group.tabs).map((tab) => tab.input)
      .filter((input) => (input as { uri?: vscode.Uri } | undefined)?.uri?.toString() === uriOf('a.md').toString());
    assert.strictEqual(inputs.length, 1, 'the source should not be opened in another tab');
    assert.ok(inputs[0] instanceof vscode.TabInputCustom);
  });

  test('should export the previewed document when another editor is visible', async function () {
    this.timeout(30000);
    await openPreview(uriOf('a.md'));
    await vscode.window.showTextDocument(uriOf('b.md'), { viewColumn: vscode.ViewColumn.Two });
    await vscode.commands.executeCommand('workbench.action.focusFirstEditorGroup');
    await waitForCustomEditor(uriOf('a.md'));

    await exportHtml();

    await readExported('a.html', 'Document A');
    await waitForUnwantedOutput();
    assert.ok(!isExported('b.html'), 'the visible document next to the preview should not be exported');
  });

  for (const fragment of ['', 'x']) {
    test(`should export unsaved changes from the preview${fragment ? ' opened from a link to a heading' : ''}`, async function () {
      this.timeout(30000);
      await openPreview(uriOf('a.md').with({ fragment }));
      const edit = new vscode.WorkspaceEdit();
      edit.insert(uriOf('a.md'), new vscode.Position(0, 0), '# Unsaved heading\n\n');
      assert.ok(await vscode.workspace.applyEdit(edit));

      await exportHtml();

      await readExported('a.html', 'Unsaved heading');
      assert.ok(!fs.readFileSync(uriOf('a.md').fsPath, 'utf-8').includes('Unsaved heading'), 'the source should still be unsaved');
    });
  }

  test('should ask to save when an untitled document is previewed', async function () {
    this.timeout(30000);
    const document = await vscode.workspace.openTextDocument({ language: 'markdown', content: '# Untitled' });
    await vscode.window.showTextDocument(document);
    await vscode.commands.executeCommand('reopenActiveEditorWith', PREVIEW_EDITOR);
    await waitForCustomEditor(document.uri);

    await exportHtml();

    assert.deepStrictEqual(shown.warnings, ['Please save the file!']);
  });

  test('should not export a visible document when an image is active', async function () {
    this.timeout(30000);
    fs.copyFileSync(path.resolve(__dirname, '../../images/icon.png'), uriOf('image.png').fsPath);
    await vscode.window.showTextDocument(uriOf('b.md'), { viewColumn: vscode.ViewColumn.Two });
    await vscode.commands.executeCommand('vscode.open', uriOf('image.png'), vscode.ViewColumn.One);
    await waitForCustomEditor(uriOf('image.png'));

    await exportHtml();

    await waitForUnwantedOutput();
    assert.ok(!isExported('b.html'), 'the visible document next to the image should not be exported');
    assert.strictEqual(shown.errors.length, 1, shown.errors.join('\n'));
  });

  test('should not export a remembered Markdown document when a non-Markdown editor is active', async function () {
    this.timeout(30000);
    fs.writeFileSync(uriOf('note.txt').fsPath, 'Plain text\n', 'utf-8');
    await vscode.window.showTextDocument(uriOf('a.md'), { preview: false });
    await vscode.window.showTextDocument(uriOf('note.txt'), { preview: false });
    await waitForActiveTab('note.txt', (input) =>
      input instanceof vscode.TabInputText && input.uri.toString() === uriOf('note.txt').toString());

    await exportHtml();

    await waitForUnwantedOutput();
    assert.ok(!isExported('a.html'), 'the Markdown document opened before should not be exported');
    assert.ok(!isExported('note.html'), 'a file that is not Markdown should not be exported');
  });

  test('should explain what to do when the active tab has no document', async function () {
    this.timeout(30000);
    await vscode.commands.executeCommand('workbench.action.openSettings');
    await waitForActiveTab('the settings', (input) => input === undefined);
    await exportHtml();
    assert.deepStrictEqual(shown.warnings, [NO_DOCUMENT_MESSAGE]);

    await vscode.commands.executeCommand('workbench.action.closeAllEditors');
    shown.warnings = [];
    await vscode.commands.executeCommand('markdown.showPreview', uriOf('a.md'));
    await waitForActiveTab('the preview panel', (input) => input instanceof vscode.TabInputWebview);
    await exportHtml();
    await waitForUnwantedOutput();
    assert.deepStrictEqual(shown.warnings, [NO_DOCUMENT_MESSAGE]);
    assert.ok(!isExported('a.html'), 'nothing should be exported without a known document');
  });
});

suite('Explorer Selection Tests', () => {
  const { uriOf, isExported, readExported, shown } = useExportFolder('markdown-pdf-selection-');
  const exportHtml = (...args: unknown[]) => vscode.commands.executeCommand('extension.markdown-pdf.html', ...args);
  const exportSelection = (names: readonly string[]) => exportHtml(uriOf(names[0]), names.map(uriOf));

  function writeSource(name: string, content: string): void {
    fs.mkdirSync(path.dirname(uriOf(name).fsPath), { recursive: true });
    fs.writeFileSync(uriOf(name).fsPath, content, 'utf-8');
  }

  test('should export every selected file without opening it', async function () {
    this.timeout(30000);
    writeSource('c.md', '# Document C\n');
    writeSource('d.md', '# Document D\n');
    await vscode.commands.executeCommand('workbench.action.closeAllEditors');
    await vscode.window.showTextDocument(uriOf('b.md'), { preview: false });

    await exportSelection(['c.md', 'd.md']);

    await readExported('c.html', 'Document C');
    await readExported('d.html', 'Document D');
    await waitForUnwantedOutput();
    assert.ok(!isExported('b.html'), 'the document in the active tab should not be exported');
    assert.deepStrictEqual(
      vscode.window.tabGroups.all.flatMap((group) => group.tabs).map((tab) => tab.label),
      ['b.md'],
    );
    assert.deepStrictEqual(shown, { warnings: [], errors: [] });
  });

  test('should skip other items with one warning', async function () {
    this.timeout(30000);
    writeSource('c.md', '# Document C\n');
    writeSource('note.txt', 'Plain text\n');
    fs.copyFileSync(path.resolve(__dirname, '../../images/icon.png'), uriOf('image.png').fsPath);
    fs.mkdirSync(uriOf('sub').fsPath);

    await exportSelection(['note.txt', 'image.png', 'sub', 'c.md']);

    await readExported('c.html', 'Document C');
    assert.deepStrictEqual(shown, {
      warnings: ['Skipped 3 selected items that are not Markdown files or could not be opened: note.txt, image.png, sub'],
      errors: [],
    });
  });

  test('should stop at a file that fails and name the remaining files', async function () {
    this.timeout(30000);
    writeSource('d.md', '# Document D\n');
    writeSource('bad.md', '---\nbreaks: [\n---\n# Bad\n');
    writeSource('c.md', '# Document C\n');
    writeSource('note.txt', 'Plain text\n');

    await exportSelection(['d.md', 'bad.md', 'note.txt', 'c.md']);

    await readExported('d.html', 'Document D');
    await waitForUnwantedOutput();
    assert.ok(!isExported('bad.html'), 'the file with invalid front matter should not be exported');
    assert.ok(!isExported('c.html'), 'the file after the failure should not be exported');
    assert.strictEqual(shown.errors.length, 1, shown.errors.join('\n'));
    assert.deepStrictEqual(shown.warnings, ['Export stopped because bad.md could not be exported. Not exported yet: c.md']);
  });

  test('should stop when an HTML file cannot be written', async function () {
    this.timeout(30000);
    writeSource('c.md', '# Document C\n');
    fs.mkdirSync(uriOf('a.html').fsPath);

    await exportSelection(['a.md', 'c.md']);

    await waitForUnwantedOutput();
    assert.ok(!isExported('c.html'), 'the file after the failure should not be exported');
    assert.strictEqual(shown.errors.length, 1, shown.errors.join('\n'));
    assert.deepStrictEqual(shown.warnings, ['Export stopped because a.md could not be exported. Not exported yet: c.md']);
  });

  test('should try the other types of a file before stopping', async function () {
    this.timeout(60000);
    writeSource('c.md', '# Document C\n');
    fs.mkdirSync(uriOf('a.pdf').fsPath);

    await vscode.commands.executeCommand('extension.markdown-pdf.all', uriOf('a.md'), [uriOf('a.md'), uriOf('c.md')]);

    assert.deepStrictEqual(['a.html', 'a.png', 'a.jpeg', 'c.html'].filter(isExported), ['a.html', 'a.png', 'a.jpeg']);
    assert.strictEqual(shown.errors.length, 1, shown.errors.join('\n'));
    assert.deepStrictEqual(shown.warnings, ['Export stopped because a.md could not be exported. Not exported yet: c.md']);
  });

  test('should not name items that would be skipped when it stops', async function () {
    this.timeout(30000);
    writeSource('note.txt', 'Plain text\n');
    fs.mkdirSync(uriOf('a.html').fsPath);

    await exportSelection(['a.md', 'note.txt']);

    assert.strictEqual(shown.errors.length, 1, shown.errors.join('\n'));
    assert.deepStrictEqual(shown.warnings, []);
  });

  test('should finish each file before the next one', async function () {
    this.timeout(30000);
    writeSource('x/same.md', '# Document X\n\n' + 'A long line of text.\n'.repeat(50000));
    writeSource('y/same.md', '# Document Y\n');
    fs.mkdirSync(uriOf('out').fsPath);
    const config = vscode.workspace.getConfiguration('markdown-pdf');
    await config.update('outputDirectory', uriOf('out').fsPath, vscode.ConfigurationTarget.Global);
    try {
      await exportSelection(['x/same.md', 'y/same.md']);

      const html = fs.readFileSync(uriOf('out/same.html').fsPath, 'utf-8');
      assert.ok(html.includes('Document Y') && html.trimEnd().endsWith('</html>'), 'the last file should be complete');
      assert.ok(!html.includes('A long line of text.'), 'nothing of the file before should be left');
    } finally {
      await config.update('outputDirectory', undefined, vscode.ConfigurationTarget.Global);
    }
  });

  for (const [place, argument] of [
    ['editor', () => uriOf('b.md')],
    ['preview', () => ({ webview: 'vscode.markdown.preview.editor' })],
  ] as const) {
    test(`should export the active document when the ${place} menu passes no selection`, async function () {
      this.timeout(30000);
      await vscode.window.showTextDocument(uriOf('a.md'));

      await exportHtml(argument());

      await readExported('a.html', 'Document A');
      await waitForUnwantedOutput();
      assert.ok(!isExported('b.html'), 'the argument should not decide which document is exported');
    });
  }

  test('should ignore an array that a key binding passes', async function () {
    this.timeout(30000);
    await vscode.window.showTextDocument(uriOf('a.md'));

    await exportHtml('b.md', []);

    await readExported('a.html', 'Document A');
  });

  test('should export nothing for an empty selection', async function () {
    this.timeout(30000);
    writeSource('c.md', '# Document C\n');
    await vscode.window.showTextDocument(uriOf('a.md'));

    await exportHtml(uriOf('c.md'), []);

    await waitForUnwantedOutput();
    assert.deepStrictEqual(['a.html', 'b.html', 'c.html'].filter(isExported), []);
    assert.deepStrictEqual(shown.errors, []);
  });

  test('should export the same text to every type when the document is edited during the export', async function () {
    this.timeout(60000);
    writeSource('c.md', '# Document C\n');
    await vscode.window.showTextDocument(uriOf('c.md'), { preview: false });
    const config = vscode.workspace.getConfiguration('markdown-pdf');
    await config.update('type', ['pdf', 'html'], vscode.ConfigurationTarget.Global);
    try {
      const exporting = vscode.commands.executeCommand('extension.markdown-pdf.settings', uriOf('c.md'), [uriOf('c.md')]);
      const tmpHtml = uriOf('c_tmp.html').fsPath;
      while (!fs.existsSync(tmpHtml)) {
        await new Promise<void>((resolve) => setTimeout(resolve, 5));
      }
      const edit = new vscode.WorkspaceEdit();
      edit.insert(uriOf('c.md'), new vscode.Position(0, 0), '# Later heading\n\n');
      assert.ok(await vscode.workspace.applyEdit(edit));
      assert.ok(!isExported('c.html'), 'the edit should come before the HTML export');
      await exporting;

      assert.ok(!(await readExported('c.html', 'Document C')).includes('Later heading'));
    } finally {
      await config.update('type', undefined, vscode.ConfigurationTarget.Global);
    }
  });

  test('should export unsaved changes of a selected file', async function () {
    this.timeout(30000);
    writeSource('c.md', '# Document C\n');
    await vscode.window.showTextDocument(uriOf('c.md'), { preview: false });
    const edit = new vscode.WorkspaceEdit();
    edit.insert(uriOf('c.md'), new vscode.Position(0, 0), '# Unsaved heading\n\n');
    assert.ok(await vscode.workspace.applyEdit(edit));
    await vscode.window.showTextDocument(uriOf('b.md'), { preview: false });

    await exportSelection(['c.md']);

    await readExported('c.html', 'Unsaved heading');
    assert.ok(!fs.readFileSync(uriOf('c.md').fsPath, 'utf-8').includes('Unsaved heading'), 'the source should still be unsaved');
  });
});
