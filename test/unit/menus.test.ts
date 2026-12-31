import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';

interface MenuItem {
  command?: string;
  submenu?: string;
  when?: string;
  group?: string;
}

interface Contributes {
  commands: { command: string; category?: string; title: string }[];
  submenus?: { id: string; label: string }[];
  menus: Record<string, MenuItem[] | undefined>;
}

const SUBMENU = 'markdown-pdf.export';

const contributes = (
  JSON.parse(readFileSync(path.join(__dirname, '../../package.json'), 'utf-8')) as { contributes: Contributes }
).contributes;

describe('right-click menus', () => {
  it('shows the export commands in one submenu', () => {
    assert.deepEqual(contributes.submenus, [{ id: SUBMENU, label: 'Markdown PDF' }]);

    const items = [...(contributes.menus[SUBMENU] ?? [])].sort((a, b) =>
      (a.group ?? '').localeCompare(b.group ?? ''),
    );
    assert.deepEqual(
      items.map((item) => item.command),
      ['settings', 'pdf', 'html', 'png', 'jpeg', 'all'].map((type) => `extension.markdown-pdf.${type}`),
    );
  });

  it('offers the submenu in the editor, the Explorer and the Markdown preview', () => {
    const places: Record<string, string> = {
      'editor/context': 'resourceLangId == markdown',
      'explorer/context': 'resourceLangId == markdown && !explorerResourceIsFolder',
      'webview/context': "webviewId == 'vscode.markdown.preview.editor' && resourceLangId == markdown",
    };
    for (const [place, when] of Object.entries(places)) {
      assert.deepEqual(contributes.menus[place], [{ when, submenu: SUBMENU, group: 'markdown-pdf' }], place);
    }
  });

  it('keeps the names shown in the Command Palette', () => {
    assert.deepEqual(
      contributes.commands.map((command) => `${command.category}: ${command.title}`),
      [
        'Markdown PDF: Export (settings.json)',
        'Markdown PDF: Export (pdf)',
        'Markdown PDF: Export (html)',
        'Markdown PDF: Export (png)',
        'Markdown PDF: Export (jpeg)',
        'Markdown PDF: Export (all: pdf, html, png, jpeg)',
        'Markdown PDF: Output Diagnostics',
      ],
    );
  });
});
