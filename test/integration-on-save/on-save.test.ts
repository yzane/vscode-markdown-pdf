// Runs with test/integration-on-save/workspace open as the workspace folder.
// Its settings turn on markdown-pdf.convertOnSave, which is read when the extension starts.
import assert from 'assert';
import fs from 'fs';
import path from 'path';
import * as vscode from 'vscode';

const WORKSPACE_DIR = path.resolve(__dirname, 'workspace');
const SOURCES = ['a.md', 'b.md', 'excluded.md', 'note.txt'];

// A new folder for each test, so that nothing else in the workspace is touched.
let dir = '';

const uriOf = (name: string) => vscode.Uri.file(path.join(dir, name));
const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function listExported(): string[] {
  return fs.readdirSync(dir).filter((name) => name.endsWith('.html')).sort();
}

// The export writes asynchronously, so the file can appear before it is complete.
async function waitForExport(name: string, marker: string): Promise<void> {
  const interval = 200;
  for (let waited = 0; ; waited += interval) {
    const file = uriOf(name).fsPath;
    const content = fs.existsSync(file) ? fs.readFileSync(file, 'utf-8') : '';
    if (content.includes(marker) && content.includes('</html>')) {
      return;
    }
    assert.ok(waited < 10000, `${name} with "${marker}" was not written. Exported: ${listExported().join(', ')}`);
    await delay(interval);
  }
}

// The extension host learns about tab changes with a delay.
async function waitForActiveTab(description: string, matches: (input: unknown) => boolean): Promise<void> {
  const interval = 50;
  for (let waited = 0; ; waited += interval) {
    const tab = vscode.window.tabGroups.activeTabGroup.activeTab;
    if (tab && matches(tab.input)) {
      return;
    }
    assert.ok(waited < 10000, `${description} did not become the active tab`);
    await delay(interval);
  }
}

async function showSource(name: string): Promise<void> {
  await vscode.window.showTextDocument(uriOf(name), { preview: false });
  await waitForActiveTab(name, (input) =>
    input instanceof vscode.TabInputText && input.uri.toString() === uriOf(name).toString());
}

async function showSettings(): Promise<void> {
  await vscode.commands.executeCommand('workbench.action.openSettings');
  await waitForActiveTab('the settings', (input) => input === undefined);
}

/** Adds a line to a document that is already open and saves it. */
async function changeAndSave(name: string, line: string): Promise<void> {
  const document = await vscode.workspace.openTextDocument(uriOf(name));
  const edit = new vscode.WorkspaceEdit();
  edit.insert(document.uri, new vscode.Position(0, 0), line + '\n\n');
  assert.ok(await vscode.workspace.applyEdit(edit));
  assert.ok(await document.save(), `${name} should be saved`);
  assert.ok(fs.readFileSync(document.uri.fsPath, 'utf-8').includes(line), `${name} should contain the change`);
}

suite('Convert On Save Tests', () => {
  const originalShowWarning = vscode.window.showWarningMessage;
  const originalShowError = vscode.window.showErrorMessage;
  let messages: string[] = [];

  suiteSetup(async () => {
    const extension = vscode.extensions.getExtension('yzane.markdown-pdf');
    assert.ok(extension);
    await extension.activate();
  });

  setup(() => {
    dir = fs.mkdtempSync(path.join(WORKSPACE_DIR, 'on-save-'));
    SOURCES.forEach((name) => fs.writeFileSync(uriOf(name).fsPath, `Text of ${name}\n`, 'utf-8'));
    messages = [];
    const record = async (message: string) => {
      messages.push(message);
      return undefined;
    };
    (vscode.window as { showWarningMessage: unknown }).showWarningMessage = record;
    (vscode.window as { showErrorMessage: unknown }).showErrorMessage = record;
  });

  teardown(async () => {
    (vscode.window as { showWarningMessage: unknown }).showWarningMessage = originalShowWarning;
    (vscode.window as { showErrorMessage: unknown }).showErrorMessage = originalShowError;
    await vscode.commands.executeCommand('workbench.action.closeAllEditors');
    // VS Code can hold the folder for a moment after the tabs are closed.
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  });

  test('should export the document saved while its preview is active', async function () {
    this.timeout(30000);
    await vscode.commands.executeCommand('vscode.openWith', uriOf('a.md'), 'vscode.markdown.preview.editor');
    await waitForActiveTab('the preview', (input) => input instanceof vscode.TabInputCustom);

    await changeAndSave('a.md', 'Saved from the preview');

    await waitForExport('a.html', 'Saved from the preview');
    assert.deepStrictEqual(messages, []);
  });

  test('should export the saved document instead of the active one', async function () {
    this.timeout(30000);
    await showSource('a.md');
    await showSource('b.md');

    await changeAndSave('a.md', 'Saved in the background');

    await waitForExport('a.html', 'Saved in the background');
    await delay(2000);
    assert.deepStrictEqual(listExported(), ['a.html']);
  });

  test('should export a document saved while the settings are open', async function () {
    this.timeout(30000);
    await showSource('a.md');
    await showSettings();

    await changeAndSave('a.md', 'Saved behind the settings');

    await waitForExport('a.html', 'Saved behind the settings');
    assert.deepStrictEqual(messages, []);
  });

  test('should ignore other files and excluded documents', async function () {
    this.timeout(30000);
    await showSource('note.txt');
    await showSource('excluded.md');
    await showSource('a.md');
    await showSource('b.md');
    await changeAndSave('note.txt', 'First change');
    await changeAndSave('excluded.md', 'Excluded change');
    await showSettings();
    await changeAndSave('note.txt', 'Second change');

    // Shows that the extension was listening all the time.
    await changeAndSave('a.md', 'Exported change');

    await waitForExport('a.html', 'Exported change');
    await delay(2000);
    assert.deepStrictEqual(listExported(), ['a.html']);
    assert.deepStrictEqual(messages, []);
  });
});
