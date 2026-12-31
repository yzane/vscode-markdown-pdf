# プレビューからの書き出し Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. `AGENTS.md` のとおり、各 Task の後に独立したレビューを受ける。

**Goal:** Markdown プレビューを表示したままでも、その文書を書き出す(#456)。保存時の自動変換は、保存された文書を書き出す。

**Architecture:** コマンドの対象を決める処理を `src/export-target.ts` に置く。`markdownPdf()` は、対象の文書を引数で受け取る形に変える。コマンドは今のタブから、自動変換は保存のイベントから文書を渡す。

**Tech Stack:** TypeScript strict、VS Code API(`tabGroups`、`TabInputCustom`)、`@vscode/test-cli`(mocha tdd)。依存パッケージは追加しない。

**Spec:** [20261231-05-export-from-preview-design.md](../specs/20261231-05-export-from-preview-design.md)

## Global Constraints

- **ブランチ:** `bugfix/export-from-preview`。作業場所は `.worktrees/bugfix-export-from-preview`。切り替えない。`npm install` は実行しない(`node_modules` はリポジトリ直下へのジャンクション)。プッシュしない。GitHub に投稿しない。
- 対象がないときの文: `No Markdown file is open in the active tab. Open the Markdown source, then export again.`
- 言語モード、未保存、ローカルのファイルの確認と、その文は変えない。設定は増やさない。
- コードのコメントは英語。ガイドは英日を同じコミットで変える。
- 結合テストは `TEMP` と `TMP` に専用のフォルダを指定して実行する。
- テストのプレビューは `vscode.openWith(uri, 'vscode.markdown.preview.editor')` で開く(`markdown.togglePreview` は VS Code 1.119 以降にしかない)。タブの情報は遅れて届くので、書き出しや保存の前に、表示中のタブの種類と URI が目的のものになるまで待つ(最長10秒。ならなければ失敗)。
- 書き出しの完了は、固有の本文と `</html>` の両方が入るまで待って確かめる。「できない」ことは、2秒待ってから確かめる。

## Review Focus

- **プレビューを開いた後に本文が変わり、まだ保存していない**: 変更後の内容を書き出す(Task 1)。
- **`#見出し` 付きのリンクから開いたプレビュー**: 保存前の変更を含めて書き出す(Task 1)。
- **一度も保存していない新規文書のプレビュー**: `Please save the file!` を出す(Task 1)。
- **画像のタブの隣に Markdown が見えている**: 隣の文書を書き出さない(Task 1)。
- **表示していない文書が保存される**: 保存された文書だけを書き出す(Task 2)。

## 変更するファイル

| ファイル | 内容 |
| --- | --- |
| `src/export-target.ts`(新規) | 今のタブから、書き出す文書を決める |
| `src/extension.ts` | コマンドと自動変換から、対象の文書を渡す |
| `test/integration/extension.test.ts` | コマンドのテスト |
| `test/integration-on-save/`(新規)、`.vscode-test.mjs`、`package.json` | 自動変換のテストのグループ |
| `CHANGELOG.md`、`guide/{en,ja}/usage.md`、`test/README.md`、棚卸し文書2つ | 文書 |

---

### Task 1: コマンドの対象

**Files:** Create `src/export-target.ts`。Modify `src/extension.ts`(`activate`、`markdownPdf`、`markdownPdfOnSave`)。Test `test/integration/extension.test.ts`

**Interfaces — Produces:**

```ts
// src/export-target.ts
/** Returns the document of the active tab, or undefined when the tab does not tell which document it shows. */
export function findDocumentToExport(): Promise<vscode.TextDocument | undefined>;

// src/extension.ts
async function exportActiveTab(option_type: string): Promise<void>; // the six export commands call this
async function markdownPdf(document: vscode.TextDocument, option_type: string, isOnSave = false): Promise<void>;
```

- [x] **Step 1: 失敗するテストを書く** — suite `Export Target Tests`。一時フォルダに `a.md`(`# Document A`)と `b.md`(`# Document B`)を作る。`showWarningMessage` と `showErrorMessage` を置き換えて文を集める(既存の `showErrorMessage` の置き換えと同じ方法)。終わったら、変更を戻し、すべてのタブを閉じて、置き換えを戻す。コマンドは `extension.markdown-pdf.html`。

| テスト | 確かめること |
| --- | --- |
| `should export the document of the active preview` | プレビューだけを開く(本文は開かない)。`a.html` に `Document A` があり、警告は0件 |
| `should export the previewed document when another editor is visible` | `a.md` のプレビューがグループ1、`b.md` のテキストエディタがグループ2。グループ1に戻って実行する。`a.html` ができ、`b.html` はできない |
| `should export unsaved changes from the preview` | `a.md` と、`a.md#x` の URI のそれぞれで、プレビューを開いた後、`WorkspaceEdit` で `a.md` に `# Unsaved heading` を加える。`a.html` に `Unsaved heading` がある |
| `should ask to save when an untitled document is previewed` | 新規の Markdown 文書を表示し、`reopenActiveEditorWith` でプレビューに切り替える。警告が `['Please save the file!']` |
| `should not export a visible document when an image is active` | `images/icon.png` の写しがグループ1、`b.md` がグループ2。`b.html` はできず、エラーが1件 |
| `should explain what to do when the active tab has no document` | 設定画面(`workbench.action.openSettings`)と、`markdown.showPreview` に `a.md` の URI を渡して開いたプレビュー(`TabInputWebview`)のそれぞれで(テキストエディタは開かない)、警告が上の文1件だけで、`a.html` はできない |

- [x] **Step 2: 失敗を確認する** — `npm run build && npx vscode-test --config .vscode-test.mjs --label integration --grep "Export Target"`。`should ask to save…` を含む6件とも FAIL する(今はどれも `No active Editor!` か、隣の文書の書き出しになる)
- [x] **Step 3: 実装する** — `findDocumentToExport` は、`vscode.window.tabGroups.activeTabGroup.activeTab?.input` が `TabInputCustom` なら `openTextDocument(input.uri.with({ fragment: '' }))`、それ以外は `activeTextEditor?.document`。`exportActiveTab` は、対象がなければログ(`Export aborted: the active tab does not show a document.`)と警告を出し、あれば `markdownPdf` を呼ぶ。`openTextDocument` の失敗は、`markdownPdf` の `catch` と同じ `reportError({ operation: EXPORT_FAILED_MSG, where: 'exportActiveTab()', error })` で伝える。この Task では、`markdownPdfOnSave` は `activeTextEditor!.document` を渡し、動作を変えない
- [x] **Step 4: 成功を確認する** — Step 2 のコマンドで PASS、`npm run check` でエラーなし
- [x] **Step 5: コミット** — `fix: export the document of the active preview tab`
- [x] **Step 6: PR #458 のテストを取り込む** — `should not export a remembered Markdown document when a non-Markdown editor is active`。`a.md` を開いた後に `note.txt` を開いて実行し、`a.html` も `note.html` もできないことを確かめる。変更前のコードでも通る、退行を防ぐテストである。別のコミットにし、末尾に `Co-authored-by: François Lecomte <…>` を付ける(名前とメールアドレスは PR のコミット `d596e1e` のもの)。`test: cover export from a non-Markdown editor`

---

### Task 2: 保存時の自動変換の対象

**Files:** Modify `src/extension.ts`、`.vscode-test.mjs`、`package.json`(`test:integration` に `--label integration-on-save` を加える)。Create `test/integration-on-save/on-save.test.ts`、`test/integration-on-save/workspace/.vscode/settings.json`

**Interfaces — Consumes:** Task 1 の `markdownPdf(document, option_type, isOnSave)`

**Produces:**

```ts
function markdownPdfOnSave(document: vscode.TextDocument): void; // called with the saved document
function isMarkdownPdfOnSaveExclude(document: vscode.TextDocument): boolean | undefined;
```

- [x] **Step 1: テストのグループを作る** — ラベル `integration-on-save` は `integration-workspace` と同じ形で、`workspaceFolder` は `test/integration-on-save/workspace`。ワークスペースの設定は次のとおり。Markdown はテストが作り、終わったら `.html` と一緒に消す

```json
{
  "markdown-pdf.convertOnSave": true,
  "markdown-pdf.convertOnSaveExclude": ["excluded.md"],
  "markdown-pdf.type": ["html"]
}
```

- [x] **Step 2: 失敗するテストを書く** — suite `Convert On Save Tests`。`suiteSetup` で拡張機能の `activate()` を待つ(保存の監視は起動時に始まるため)。文書は保存の直前に毎回 `WorkspaceEdit` で変え、`document.save()` で保存する。通知は Task 1 と同じ方法で集める

| テスト | 確かめること |
| --- | --- |
| `should export the document saved while its preview is active` | `a.md` のプレビューを表示して保存する。`a.html` ができ、エラーは0件 |
| `should export the saved document instead of the active one` | `b.md` を表示し、開いてある `a.md` を保存する。`a.html` ができ、`b.html` はできない |
| `should export a document saved while the settings are open` | 設定画面を表示して `a.md` を保存する。`a.html` ができる |
| `should ignore other files and excluded documents` | `b.md` を表示し、`note.txt` と `excluded.md` を保存する。その後、設定画面を表示して `note.txt` をもう一度保存する。最後に `a.md` を保存し、`a.html` ができるのを待つ。ほかの `.html` は1つもできず、通知は0件 |

- [x] **Step 3: 失敗を確認する** — `npm run build && npx vscode-test --config .vscode-test.mjs --label integration-on-save`。4件とも FAIL
- [x] **Step 4: 実装する** — `onDidSaveTextDocument(markdownPdfOnSave)`。言語モードが `markdown` でなければ何もしない。除外は `path.basename(document.fileName)` で判断する
- [x] **Step 5: 成功を確認する** — Step 3 のコマンドで PASS、`npm run check` でエラーなし
- [x] **Step 6: コミット** — `fix: convert the saved document on save instead of the active one`

---

### Task 3: 文書と実機での確認

**Files:** Modify `CHANGELOG.md`、`guide/en/usage.md`、`guide/ja/usage.md`、`test/README.md`、`docs/issue-triage-wave3.md`、`docs/pr-triage-wave2.md`、spec と plan

- [x] **Step 1: `CHANGELOG.md` の未リリースの `### Fixes` に加える**

```markdown
* Fix: export failed with `No active Editor!` while the Markdown preview was the active tab, or exported another document that was visible next to it. The document shown in the preview is now exported [#456](https://github.com/yzane/vscode-markdown-pdf/issues/456) [#458](https://github.com/yzane/vscode-markdown-pdf/pull/458)
* Fix: with `markdown-pdf.convertOnSave`, saving a file exported the document in the active editor even when another file was saved, and failed while the Markdown preview was the active tab. The saved document is now exported
```

- [x] **Step 2: ガイドの `usage.md` を英日同時に変える**

`usage-commands` の最初の段落の後に加える:

> You can also run them from the Command Palette while the tab shows the Markdown preview opened with `Ctrl+Shift+V` (macOS: `Cmd+Shift+V`) in VS Code 1.119 or later. The document in the preview is exported.

> VS Code 1.119 以降では、`Ctrl+Shift+V`(macOS: `Cmd+Shift+V`)で Markdown プレビューを表示しているタブでも、コマンド パレットから実行できます。プレビューの文書がエクスポートされます。

`The commands do not appear in the Command Palette` の本文を、次に変える:

> The export commands appear only while the active tab is a Markdown file. They do not appear while a preview opened to the side is active. Click in the Markdown editor, then open the Command Palette again.

> エクスポートのコマンドは、アクティブなタブが Markdown ファイルのときだけ表示されます。横に表示したプレビューがアクティブなときは表示されません。Markdown のエディタをクリックしてから、もう一度コマンド パレットを開いてください。

- [x] **Step 3: `test/README.md` に `test/integration-on-save/` の説明を1行加える**
- [x] **Step 4: 全テスト** — `npm run test:unit`、`npm run check`、`npm run test:integration` がすべて成功
- [x] **Step 5: 実際の VS Code で確かめる** — 専用のプロファイルで起動し、キー操作だけで #456 の手順を行う(`a.md` を開く → `Ctrl+Shift+V` → `F1` → `Markdown PDF: Export (pdf)`)。`a.pdf` ができること、隣に `b.md` が見えていても `a.pdf` ができることを確かめ、結果を spec に書く
- [x] **Step 6: 棚卸し文書** — `issue-triage-wave3.md` の #456 と `pr-triage-wave2.md` の B-1 に、結果(`develop` で修正・未リリース)と返信案(英語と和訳、版は `X.Y.Z`)を書く
- [x] **Step 7: コミット** — `docs: describe export from the Markdown preview`
