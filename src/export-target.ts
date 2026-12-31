// Decides which document an export command applies to.
import os from 'os';
import * as vscode from 'vscode';
import { maskHomePath } from './diagnostics';
import * as logger from './logger';

/** Returns the document of the active tab, or undefined when the tab does not tell which document it shows. */
export async function findDocumentToExport(): Promise<vscode.TextDocument | undefined> {
  const input = vscode.window.tabGroups.activeTabGroup.activeTab?.input;
  // The Markdown preview is a custom editor. While it is active, activeTextEditor
  // is undefined or another document that is visible next to the preview.
  if (input instanceof vscode.TabInputCustom) {
    // A link to a heading leaves a fragment in the URI. VS Code would open such a
    // URI as a separate document, without the unsaved changes.
    return vscode.workspace.openTextDocument(input.uri.with({ fragment: '' }));
  }
  return vscode.window.activeTextEditor?.document;
}

/** Opens a file without showing it. Returns undefined, after logging why, when it is not a Markdown document. */
export async function openMarkdownDocument(uri: vscode.Uri): Promise<vscode.TextDocument | undefined> {
  const file = maskHomePath(uri.fsPath, os.homedir());
  try {
    const document = await vscode.workspace.openTextDocument(uri);
    if (document.languageId === 'markdown') {
      return document;
    }
    logger.logWarn('Skipped ' + file + ': the document is not Markdown (languageId=' + document.languageId + ').');
  } catch (error) {
    // Folders and binary files end up here.
    logger.logWarn('Skipped ' + file + ': ' + (error instanceof Error ? error.message : String(error)));
  }
  return undefined;
}
