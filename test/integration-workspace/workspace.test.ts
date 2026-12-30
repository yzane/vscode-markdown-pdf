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
