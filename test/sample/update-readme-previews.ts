import assert from 'assert';
import fs from 'fs';
import path from 'path';
import * as vscode from 'vscode';

import { extractReadmePreviewSources, resolveReadmePreviewExportPath } from '../../src/readme-previews';
import { trimPngWhitespace } from './trim-png';

const WORKSPACE_ROOT = path.resolve(__dirname, '..', '..');
const PREVIEW_SOURCE_MD = path.resolve(WORKSPACE_ROOT, 'guide', 'en', 'features.md');
const IMAGES_DIR = path.resolve(WORKSPACE_ROOT, 'guide', 'images');
// Write intermediate files inside the workspace (not /tmp) so snap-confined
// Chromium can read them via file:// URLs.
const TEMP_ROOT = path.resolve(WORKSPACE_ROOT, '.tmp-readme-previews');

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

async function exportDiagramPng(
  markdownSource: string,
  outputName: string,
  extraStylesheets?: string[]
): Promise<void> {
  fs.mkdirSync(TEMP_ROOT, { recursive: true });
  const tempDir = fs.mkdtempSync(path.join(TEMP_ROOT, 'preview-'));
  const markdownPath = path.join(tempDir, outputName + '.md');
  const workspace = vscode.workspace.getWorkspaceFolder(vscode.Uri.file(markdownPath));
  const generatedPng = resolveReadmePreviewExportPath(
    path.join(tempDir, outputName + '.png'),
    markdownPath,
    vscode.workspace.getConfiguration('markdown-pdf').get<string>('outputDirectory'),
    vscode.workspace.getConfiguration('markdown-pdf').get<boolean>('outputDirectoryRelativePathFile'),
    workspace ? workspace.uri.fsPath : undefined
  );
  const finalPng = path.join(IMAGES_DIR, outputName + '.png');

  fs.writeFileSync(markdownPath, markdownSource, 'utf-8');

  const mdpdfConfig = vscode.workspace.getConfiguration('markdown-pdf');
  const originalStyles = mdpdfConfig.get<string[]>('styles');
  const stylesChanged = extraStylesheets !== undefined;
  if (stylesChanged) {
    await mdpdfConfig.update('styles', extraStylesheets, vscode.ConfigurationTarget.Global);
  }

  try {
    const doc = await vscode.workspace.openTextDocument(markdownPath);
    await vscode.window.showTextDocument(doc);
    await vscode.commands.executeCommand('extension.markdown-pdf.png');
    await waitForFile(generatedPng, 60000);
    fs.mkdirSync(IMAGES_DIR, { recursive: true });
    // The export is a full-page screenshot; keep only the rendered snippet.
    fs.writeFileSync(finalPng, trimPngWhitespace(fs.readFileSync(generatedPng)));

    assert.ok(fs.existsSync(finalPng), `${outputName}.png should exist in guide/images/`);
    assert.ok(fs.statSync(finalPng).size > 0, `${outputName}.png should not be empty`);
  } finally {
    if (stylesChanged) {
      await mdpdfConfig.update('styles', originalStyles, vscode.ConfigurationTarget.Global);
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

function writePreviewStylesheet(fileName: string, lines: string[]): string {
  const cssPath = path.join(TEMP_ROOT, fileName);
  fs.mkdirSync(TEMP_ROOT, { recursive: true });
  fs.writeFileSync(cssPath, lines.join('\n'), 'utf-8');
  return cssPath;
}

function writeContainerStylesheet(): string {
  return writePreviewStylesheet('container-preview.css', [
    '.warning {',
    '  border-left: 4px solid #f0ad4e;',
    '  background: #fff8e1;',
    '  padding: 12px 16px;',
    '  margin: 8px 0;',
    '}',
  ]);
}

// Shrinks the full-width block around the diagram to the diagram itself, so
// that trimming leaves no empty area beside it.
function writeMermaidStylesheet(): string {
  return writePreviewStylesheet('mermaid-preview.css', [
    'pre {',
    '  display: inline-block;',
    '  border: 0 !important;',
    '}',
  ]);
}

suite('Update Guide Preview Images', () => {
  test('export guide preview snippets to guide/images/', async function () {
    this.timeout(300000);

    const markdown = fs.readFileSync(PREVIEW_SOURCE_MD, 'utf-8');
    const { plantuml, mermaid, checkbox, container, math } = extractReadmePreviewSources(markdown);

    await exportDiagramPng(plantuml, 'PlantUML');
    await exportDiagramPng('```mermaid\n' + mermaid + '\n```', 'mermaid', [writeMermaidStylesheet()]);
    await exportDiagramPng(checkbox, 'checkbox');
    await exportDiagramPng(container, 'container', [writeContainerStylesheet()]);
    await exportDiagramPng(math, 'math');
  });
});
