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
