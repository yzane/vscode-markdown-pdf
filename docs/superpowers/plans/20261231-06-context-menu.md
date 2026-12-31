# 右クリックメニューの整理 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. `AGENTS.md` のとおり、各 Task の後に独立したレビューを受ける。

**Goal:** 本文、プレビュー、エクスプローラーの右クリックメニューに、同じ「Markdown PDF」のサブメニューを出し、エクスプローラーからは選んだファイルを書き出す。

**Architecture:** メニューは `package.json` の `submenus` と `menus` で定義する。コマンドは、エクスプローラーが渡す選択の一覧があればそれを1つずつ、なければ表示中のタブの文書を `markdownPdf()` に渡す。

**Tech Stack:** TypeScript strict、VS Code の contribution points、`node:test` + `tsx --test`、`@vscode/test-cli`。依存パッケージは追加しない。

**Spec:** [20261231-06-context-menu-design.md](../specs/20261231-06-context-menu-design.md)

## Global Constraints

- **ブランチ:** `feature/context-menu`。作業場所は `.worktrees/feature-context-menu`。切り替えない。`bugfix/export-from-preview` が `develop` に入った後、`develop` を取り込んでから始める。`npm install` は実行しない。プッシュしない。GitHub に投稿しない。
- サブメニューの ID は `markdown-pdf.export`、表示名は `Markdown PDF`。コマンドの ID は変えない。
- 警告の文: `Skipped 1 selected item that is not a Markdown file or could not be opened: <name>` / `Skipped <n> selected items that are not Markdown files or could not be opened: <names>`。名前は5つまで、`, ` でつなぎ、残りがあれば `, …`。
- コードのコメントは英語。ガイドと README は英日を同じコミットで変える。
- 結合テストは `TEMP` と `TMP` に専用のフォルダを指定して実行する。書き出しの完了は、固有の本文と `</html>` を待って確かめる。

## Review Focus

- **Markdown と画像とフォルダを一緒に選ぶ**: Markdown は書き出し、警告は1件(Task 2)。
- **選んだ1つの front matter が不正**: 残りを書き出す(Task 2)。
- **開いていて保存前の変更があるファイルを選ぶ**: 変更後の内容を書き出す(Task 2)。
- **ファイル名が `[x](command:…)` のような形**: 警告の中でリンクにならない(Task 2)。
- **キー割り当てやコマンド パレットから、引数なしで実行する**: 今までどおり表示中のタブの文書を書き出す(既存の `Export Target Tests`)。

## 変更するファイル

| ファイル | 内容 |
| --- | --- |
| `package.json` | サブメニュー、3か所のメニュー、コマンドの `category` と `title` |
| `src/export-target.ts` | 選択した項目を Markdown の文書として開く |
| `src/extension.ts` | コマンドの引数を受け取り、選択したファイルを順に書き出す |
| `src/notification-text.ts` | 飛ばした項目の警告の文 |
| `test/unit/menus.test.ts`(新規)、`test/unit/notification-text.test.ts`、`test/integration/extension.test.ts` | テスト |
| `CHANGELOG.md`、`README*.md`、`guide/{en,ja}/usage.md`、`guide/images/usage2.gif`、`docs/issue-triage-wave2.md` | 文書 |

---

### Task 1: メニュー

**Files:** Modify `package.json`。Create `test/unit/menus.test.ts`

- [ ] **Step 1: 失敗するテストを書く** — `package.json` を読んで確かめる

| テスト | 確かめること |
| --- | --- |
| `shows the export commands in one submenu` | `submenus` が `[{ id: 'markdown-pdf.export', label: 'Markdown PDF' }]`。`menus['markdown-pdf.export']` を `group` の順に並べると、コマンドが settings、pdf、html、png、jpeg、all |
| `offers the submenu in the editor, the Explorer and the Markdown preview` | `editor/context`、`explorer/context`、`webview/context` がそれぞれ1項目で、`submenu` が上の ID。`when` は `resourceLangId == markdown`、プレビューだけ `webviewId == 'vscode.markdown.preview.editor' && resourceLangId == markdown` |
| `keeps the names shown in the Command Palette` | 7つのコマンドの `category + ': ' + title` が、今の `title` と同じ7つの文字列(テストに直接書く) |

- [ ] **Step 2: 失敗を確認する** — `npx tsx --test test/unit/menus.test.ts` → 3件 FAIL
- [ ] **Step 3: `package.json` を変える** — `group` は、3か所とも `markdown-pdf`、サブメニューの中は `1_export@1` から `1_export@6`
- [ ] **Step 4: 成功を確認する** — 同じコマンドで PASS、`npm run test:unit` も成功
- [ ] **Step 5: コミット** — `feat: group the export commands in a submenu`

---

### Task 2: 選択したファイルの書き出し

**Files:** Modify `src/export-target.ts`、`src/extension.ts`、`src/notification-text.ts`。Test `test/unit/notification-text.test.ts`、`test/integration/extension.test.ts`

**Interfaces — Consumes:** `exportActiveTab(option_type)` と `markdownPdf(document, option_type, isOnSave?)`(`src/extension.ts`)、`escapeNotificationText(text)`

**Produces:**

```ts
// src/export-target.ts
/** Opens a file without showing it. Returns undefined, after logging why, when it is not a Markdown document. */
export function openMarkdownDocument(uri: vscode.Uri): Promise<vscode.TextDocument | undefined>;

// src/notification-text.ts
export function buildSkippedItemsMessage(names: readonly string[]): string;

// src/extension.ts
/** The Explorer passes the clicked item and the whole selection. Other callers pass neither. */
async function runExportCommand(option_type: string, _clicked?: unknown, selection?: unknown): Promise<void>;
async function exportSelectedFiles(option_type: string, uris: readonly vscode.Uri[]): Promise<void>;
```

- [ ] **Step 1: 失敗する単体テストを書く** — `buildSkippedItemsMessage`: 1項目、2項目、6項目(5つと `, …`)の文がそれぞれ Global Constraints のとおり。`[x](command:foo)` という名前では、結果に `](` が含まれない
- [ ] **Step 2: 失敗する結合テストを書く** — suite `Explorer Selection Tests`。`Export Target Tests` と同じ準備と後始末を使う(共通の関数は suite の外に出す)。コマンドは `executeCommand('extension.markdown-pdf.html', clicked, selection)`

| テスト | 確かめること |
| --- | --- |
| `should export every selected file without opening it` | `b.md` を表示し、開いていない `c.md` と `d.md` を選ぶ。`c.html` と `d.html` ができ、`b.html` はできない。タブは `b.md` の1つのまま |
| `should skip other items with one warning` | `c.md`、`note.txt`、`images/icon.png` の写し、フォルダ `sub` を選ぶ。`c.html` ができ、警告は `Skipped 3 selected items … : note.txt, image.png, sub` の1件、エラーは0件 |
| `should continue after a file that fails` | front matter が不正な `bad.md` と `c.md` を、この順に選ぶ。`c.html` ができ、エラーは1件 |
| `should export unsaved changes of a selected file` | 開いてある `c.md` を保存せずに変え、`b.md` を表示して `c.md` を選ぶ。`c.html` に変更後の本文がある |

- [ ] **Step 3: 失敗を確認する** — `npx tsx --test test/unit/notification-text.test.ts` と `npm run build && npx vscode-test --config .vscode-test.mjs --label integration --grep "Explorer Selection"`
- [ ] **Step 4: 実装する** — `runExportCommand` は、`selection` が1つ以上の `vscode.Uri` だけの配列なら `exportSelectedFiles`、それ以外は `exportActiveTab`。`exportSelectedFiles` は、`openMarkdownDocument` と `markdownPdf` を1つずつ `await` し、最後に飛ばした項目があれば警告を1回出す。名前は `path.posix.basename(uri.path)`。`openMarkdownDocument` は `openTextDocument` を呼び、失敗したときと言語モードが `markdown` でないときに、`logger.logWarn` に理由を書いて `undefined` を返す
- [ ] **Step 5: 成功を確認する** — Step 3 のコマンドと `Export Target`、`npm run check`
- [ ] **Step 6: コミット** — `feat: export the files selected in the Explorer`

---

### Task 3: 文書と実機での確認

- [ ] **Step 1: `CHANGELOG.md` の未リリースの `### Changes` に加える**

```markdown
* Add the export commands to the right-click menu of Markdown files in the Explorer and of the Markdown preview. Select several files in the Explorer to export them all. In the editor, the commands are now grouped in a "Markdown PDF" submenu. See [Menu](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/usage.md#usage-menu)
```

- [ ] **Step 2: ガイドの `usage-menu` の手順を、英日同時に置き換える**

> 1. Right-click in one of these places:
>    - the editor of a Markdown file
>    - a Markdown file in the Explorer. The file does not have to be open. To export several files, select them first
>    - the Markdown preview opened with `Ctrl+Shift+V` (macOS: `Cmd+Shift+V`) in VS Code 1.119 or later. The menu is not available in a preview opened to the side
> 1. Open **Markdown PDF** and select one of the [commands](#usage-commands)

> 1. 次のどこかで右クリックします
>    - Markdown ファイルのエディタ
>    - エクスプローラーの Markdown ファイル。ファイルを開いておく必要はありません。複数のファイルを変換するには、先に選択しておきます
>    - VS Code 1.119 以降で、`Ctrl+Shift+V`(macOS: `Cmd+Shift+V`)で開いた Markdown プレビュー。横に表示したプレビューでは使えません
> 1. **Markdown PDF** を開き、[コマンド](#usage-commands) のいずれかを選択します

- [ ] **Step 3: README の1行を英日同時に変える**

> - **Right-click menu**: The same export commands are in the right-click menu of the editor, the Explorer and the Markdown preview. See [Menu](guide/en/usage.md#usage-menu).

> - **右クリックメニュー**: エディタ、エクスプローラー、Markdown プレビューの右クリックメニューにも同じ変換コマンドがあります。詳しくは [メニュー](guide/ja/usage.md#usage-menu) を参照してください。

- [ ] **Step 4: 全テスト** — `npm run test:unit`、`npm run check`、`npm run test:integration`
- [ ] **Step 5: 実際の VS Code で確かめる** — 専用のプロファイルで起動し、3か所の右クリックから `Export (pdf)` を選んで PDF ができること、エクスプローラーで2つ選んで2つできることを確かめ、結果を spec に書く。同じ操作(本文の右クリックから書き出しまで)を撮り、`guide/images/usage2.gif` を同じ大きさ(697×419)で置き換える。個人のフォルダ名が映らないことを確かめる
- [ ] **Step 6: `docs/issue-triage-wave2.md` の #99 の項に、複数選択で一部に応えられることを書く**
- [ ] **Step 7: コミット** — `docs: describe the right-click menus`
