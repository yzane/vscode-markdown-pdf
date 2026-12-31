// Runs with test/integration-workspace/workspace open as the workspace folder.
import assert from 'assert';
import fs from 'fs';
import path from 'path';
import * as vscode from 'vscode';

const WORKSPACE_DIR = path.resolve(__dirname, 'workspace');

// The export writes asynchronously, so the file can appear before it is complete.
async function readWhenComplete(filePath: string, maxWait = 30000): Promise<string> {
  const interval = 500;
  for (let waited = 0; ; waited += interval) {
    const content = fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf-8') : '';
    if (content.includes('</html>')) {
      return content;
    }
    assert.ok(waited < maxWait, 'HTML was not written within ' + maxWait + 'ms: ' + filePath);
    await new Promise<void>((resolve) => setTimeout(resolve, interval));
  }
}

suite('Workspace Folder Include Tests', () => {
  test('should include a file from a neighbouring folder of the workspace', async function () {
    this.timeout(60000);

    const htmlPath = path.join(WORKSPACE_DIR, 'docs', 'main.html');
    fs.rmSync(htmlPath, { force: true });

    try {
      const doc = await vscode.workspace.openTextDocument(path.join(WORKSPACE_DIR, 'docs', 'main.md'));
      await vscode.window.showTextDocument(doc);
      await vscode.commands.executeCommand('extension.markdown-pdf.html');

      const html = await readWhenComplete(htmlPath);
      assert.ok(html.includes('<p>Text from the neighbouring folder.</p>'), html.slice(-500));
    } finally {
      fs.rmSync(htmlPath, { force: true });
    }
  });

  test('should not take additionalFolders from the workspace settings', () => {
    const config = vscode.workspace.getConfiguration('markdown-pdf');
    // Shows that the workspace settings file was loaded at all.
    assert.strictEqual(config.get('breaks'), true);
    assert.deepStrictEqual(config.get('markdown-it-include.additionalFolders'), []);
  });
});

const IMAGE_NAMES = ['markdown', 'inline', 'block', 'included'];

async function exportDocument(name: string, type: 'html' | 'pdf' | 'png' | 'jpeg'): Promise<void> {
  const doc = await vscode.workspace.openTextDocument(path.join(WORKSPACE_DIR, 'docs', name + '.md'));
  await vscode.window.showTextDocument(doc);
  await vscode.commands.executeCommand('extension.markdown-pdf.' + type);
}

/** Exports a document to HTML and returns the src of each image by its alt text. */
async function exportImageSources(name: string): Promise<Record<string, string>> {
  const htmlPath = path.join(WORKSPACE_DIR, 'docs', name + '.html');
  fs.rmSync(htmlPath, { force: true });
  try {
    await exportDocument(name, 'html');
    const tags = (await readWhenComplete(htmlPath)).match(/<img\b[^>]*>/g) ?? [];
    return Object.fromEntries(tags.map((tag) => [/\balt="([^"]*)"/.exec(tag)![1], /\bsrc="([^"]*)"/.exec(tag)![1]]));
  } finally {
    fs.rmSync(htmlPath, { force: true });
  }
}

async function readPdfWhenComplete(filePath: string, maxWait = 30000): Promise<string> {
  const interval = 500;
  for (let waited = 0; ; waited += interval) {
    const content = fs.existsSync(filePath) ? fs.readFileSync(filePath, 'latin1') : '';
    if (content.trimEnd().endsWith('%%EOF')) {
      return content;
    }
    assert.ok(waited < maxWait, 'PDF was not written within ' + maxWait + 'ms: ' + filePath);
    await new Promise<void>((resolve) => setTimeout(resolve, interval));
  }
}

async function waitForFile(filePath: string, maxWait = 30000): Promise<void> {
  const interval = 500;
  for (let waited = 0; !fs.existsSync(filePath) || fs.statSync(filePath).size === 0; waited += interval) {
    assert.ok(waited < maxWait, 'No output was written within ' + maxWait + 'ms: ' + filePath);
    await new Promise<void>((resolve) => setTimeout(resolve, interval));
  }
}

suite('Workspace Root Image Tests', () => {
  test('should write images that start with "/" as paths relative to the document', async function () {
    this.timeout(60000);

    const sources = await exportImageSources('images');

    assert.deepStrictEqual(sources, Object.fromEntries(IMAGE_NAMES.map((name) => [name, '../img/' + name + '.png'])));
  });

  test('should keep a path that has no file in the workspace folder', async function () {
    this.timeout(60000);

    const sources = await exportImageSources('missing-image');

    assert.deepStrictEqual(sources, { missing: '/img/missing.png' });
  });

  test('should embed images that start with "/"', async function () {
    this.timeout(120000);

    // Global, because the settings file of the workspace is under version control.
    const config = vscode.workspace.getConfiguration('markdown-pdf');
    const previous = config.inspect('embedImages')?.globalValue;
    try {
      await config.update('embedImages', true, vscode.ConfigurationTarget.Global);

      const sources = await exportImageSources('images');
      const missing = await exportImageSources('missing-image');

      assert.deepStrictEqual(Object.keys(sources).sort(), [...IMAGE_NAMES].sort());
      for (const name of IMAGE_NAMES) {
        const image = fs.readFileSync(path.join(WORKSPACE_DIR, 'img', name + '.png'));
        assert.strictEqual(sources[name], 'data:image/png;base64,' + image.toString('base64'), name);
      }
      assert.deepStrictEqual(missing, { missing: '/img/missing.png' });
    } finally {
      await config.update('embedImages', previous, vscode.ConfigurationTarget.Global);
    }
  });

  test('should put every image that starts with "/" into the PDF', async function () {
    this.timeout(60000);

    const pdfPath = path.join(WORKSPACE_DIR, 'docs', 'images.pdf');
    fs.rmSync(pdfPath, { force: true });
    try {
      await exportDocument('images', 'pdf');

      const pdf = await readPdfWhenComplete(pdfPath);
      // Each image has its own colour. A missing one would add the broken image icon.
      assert.strictEqual(pdf.match(/\/Subtype \/Image/g)?.length, IMAGE_NAMES.length);
    } finally {
      fs.rmSync(pdfPath, { force: true });
    }
  });
});

suite('Invalid Image Path Tests', () => {
  test('should export HTML when the percent-encoding of image paths is not valid', async function () {
    this.timeout(60000);

    const sources = await exportImageSources('invalid-image');

    assert.deepStrictEqual(sources, {
      relative: 'img%FF.png',
      root: '/img/img%FF.png',
      inline: 'img%FF.png',
      block: '/img/50%.png',
      included: 'img%FF.png',
      valid: '../img/markdown.png',
    });
  });

  test('should export PDF with the other images when the percent-encoding of image paths is not valid', async function () {
    this.timeout(60000);

    const pdfPath = path.join(WORKSPACE_DIR, 'docs', 'invalid-image.pdf');
    fs.rmSync(pdfPath, { force: true });
    try {
      await exportDocument('invalid-image', 'pdf');

      const pdf = await readPdfWhenComplete(pdfPath);
      // The valid image is 8 pixels wide. The broken image icon has another size.
      assert.match(pdf, /\/Subtype \/Image[^>]*\/Width 8\b/);
    } finally {
      fs.rmSync(pdfPath, { force: true });
    }
  });

  for (const type of ['png', 'jpeg'] as const) {
    test('should export ' + type.toUpperCase() + ' when the percent-encoding of image paths is not valid', async function () {
      this.timeout(60000);

      const outputPath = path.join(WORKSPACE_DIR, 'docs', 'invalid-image.' + type);
      fs.rmSync(outputPath, { force: true });
      try {
        await exportDocument('invalid-image', type);

        await waitForFile(outputPath);
      } finally {
        fs.rmSync(outputPath, { force: true });
      }
    });
  }
});
