import assert from 'assert';
import fs from 'fs';
import path from 'path';
import * as vscode from 'vscode';

const WORKSPACE_ROOT = path.resolve(__dirname, '..', '..');
const SAMPLE_DIR = path.resolve(WORKSPACE_ROOT, 'sample');
// The features page holds every feature example with its rendered image.
const SAMPLE_SOURCE_MD = path.resolve(WORKSPACE_ROOT, 'guide', 'en', 'features.md');
const SAMPLE_NAME = 'features';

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

suite('Generate Sample Files', () => {
  const FORMATS = ['pdf', 'html', 'png', 'jpeg'];

  // The export writes next to the source file.
  function generatedPath(fmt: string): string {
    return path.resolve(path.dirname(SAMPLE_SOURCE_MD), `${SAMPLE_NAME}.${fmt}`);
  }

  test('convert guide/en/features.md to all formats and copy to sample/', async function () {
    this.timeout(120000);

    fs.mkdirSync(SAMPLE_DIR, { recursive: true });
    // A file left by an interrupted run would be picked up as this run's output.
    for (const fmt of FORMATS) {
      fs.rmSync(generatedPath(fmt), { force: true });
    }

    try {
      const doc = await vscode.workspace.openTextDocument(SAMPLE_SOURCE_MD);
      await vscode.window.showTextDocument(doc);
      await vscode.commands.executeCommand('extension.markdown-pdf.all');

      for (const fmt of FORMATS) {
        const generated = generatedPath(fmt);
        await waitForFile(generated);

        const dest = path.resolve(SAMPLE_DIR, `${SAMPLE_NAME}.${fmt}`);
        fs.copyFileSync(generated, dest);

        assert.ok(fs.existsSync(dest), `sample/${SAMPLE_NAME}.${fmt} should exist`);
        const stat = fs.statSync(dest);
        assert.ok(stat.size > 0, `sample/${SAMPLE_NAME}.${fmt} should not be empty`);
      }
    } finally {
      // Never leave exported files in the guide folder, even on failure.
      for (const fmt of FORMATS) {
        fs.rmSync(generatedPath(fmt), { force: true });
      }
    }
  });
});
