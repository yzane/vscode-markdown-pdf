# 書き出しで、ほかのファイルを消したり上書きしたりしない Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 書き出しが、利用者のファイルを消したり、元の Markdown を上書きしたりしないようにし、#226 の書き出しの失敗を直す。

**Architecture:** 出力名、同じファイルの判定、一時 HTML の作成と削除を、`vscode` に依存しない `src/export-files.ts` に置く。`src/extension.ts` はそれを呼ぶだけにする。

**Tech Stack:** TypeScript strict、Node の `fs`、`node:test` + `tsx --test`、`@vscode/test-cli`。依存パッケージは追加しない。

**Spec:** [20261230-06-output-files-design.md](../specs/20261230-06-output-files-design.md)

## Global Constraints

- **ブランチ:** `bugfix/output-files`。作業場所は `.worktrees/bugfix-output-files`。サブエージェントにはこのブランチ名を渡し、切り替えないよう指示する。`npm install` は実行しない(`node_modules` はリポジトリ直下へのジャンクション)。プッシュしない。GitHub に投稿しない。
- 一時 HTML の名前は `<name>_tmp.html`、2個目からは `<name>-<n>_tmp.html`。上限は 1,000 個。
- 作成は `wx`。消すのは自分が作成したパスだけで、`unlink` を使う。`rmSync` と `recursive` は使わない。
- エラー文は次の2つ。`The output file is the same as the source file. The file was not generated.`、`Could not create a temporary HTML file next to the Markdown file. Check that the folder is writable and has free space.`
- 既存のテストは変更しない。コードのコメントは英語。
- 結合テストは `TEMP` と `TMP` に専用のフォルダを指定して実行する。

## Review Focus

- **読み取り専用のフォルダ**: エラーは1回だけ出て、ブラウザは起動しない(Task 2)。
- **Chromium が見つからないとき**: 一時ファイルが残らない(Task 2。既存の `finally` を通ることを確認する)。
- **`a.b.md`、`A.MD`、`.md`**: `a.b.pdf`、`A.pdf`、`.md.pdf` になる(Task 1)。
- **大文字と小文字だけが違う出力先**: 同じファイルとみなす。区別するファイルシステムでは別のファイルになる(Task 1)。
- **`outputDirectory` を指定した書き出し**: 一時ファイルは Markdown のフォルダに作られる(Task 2)。

## 変更するファイル

| ファイル | 内容 |
| --- | --- |
| `src/export-files.ts`(新規) | `buildExportFilename()`、`isSameFile()`、`createTmpHtml()`、`removeTmpHtml()` |
| `src/utils.ts` | `generateTmpHtmlFilename()` に番号の引数を足す |
| `src/extension.ts` | 上の関数を使う。`deleteFile()` を削除する |
| `test/unit/export-files.test.ts`(新規)、`test/unit/utils.test.ts`、`test/integration/extension.test.ts` | テスト |
| `CHANGELOG.md`、`docs/issue-triage-wave2.md` | 文書 |

---

### Task 1: 出力名と、元のファイルの保護

**Files:** Create `src/export-files.ts`、`test/unit/export-files.test.ts`、Modify `src/extension.ts`(`markdownPdf()` の `ext` と `filename`、`exportPdf()`)、`test/integration/extension.test.ts`

**Interfaces — Produces:**

- `buildExportFilename(sourcePath: string, type: string): string`
- `isSameFile(a: string, b: string): boolean`

- [x] **Step 1: 失敗するテストを書く**

```ts
describe('buildExportFilename', function () {
  const cases: Array<[string, string]> = [
    ['doc.md', 'doc.pdf'],
    ['a.b.md', 'a.b.pdf'],
    ['A.MD', 'A.pdf'],
    ['README', 'README.pdf'],
    ['.md', '.md.pdf'],
  ];
  for (const [source, expected] of cases) {
    it(`turns ${source} into ${expected}, whatever the folder is called`, function () {
      for (const folder of ['notes', 'notes.md', 'v1.MD']) {
        const dir = path.join(path.sep, 'work', folder);
        assert.strictEqual(buildExportFilename(path.join(dir, source), 'pdf'), path.join(dir, expected));
      }
    });
  }
});
```

`isSameFile` は、`fs.mkdtempSync()` で作ったフォルダで確かめる。

- 同じパスと、`dir + '/sub/../page.html'`(`sub` は作っておく) → `true`
- `fs.linkSync()` で作ったハードリンク → `true`
- 別のファイル、存在しない出力 → `false`
- 大文字と小文字だけを変えたパス → `fs.existsSync(変えたパス)` と同じ値(ファイルシステムによって変わるため)

- [x] **Step 2: 失敗を確認する** — `npx tsx --test test/unit/export-files.test.ts` → モジュールが見つからず FAIL
- [x] **Step 3: `src/export-files.ts` に実装する**

  `isSameFile` は `fs.statSync(…, { bigint: true })` の `dev` と `ino` を比べる。どちらかが `ENOENT` なら `false`。`ino` が `0n` なら `fs.realpathSync.native()` の結果を比べる。ほかのエラーは投げる(`exportPdf()` の呼び出し元の `catch` が報告する)。

- [x] **Step 4: `src/extension.ts` で使う**

  - `markdownPdf()`: `ext` を削除し、`filename = buildExportFilename(mdfilename, type)` にする。
  - `exportPdf()`: `exportFilename` が決まった直後に `isSameFile(uri.fsPath, exportFilename)` を調べ、`true` なら `reportError({ operation: 'The output file is the same as the source file. The file was not generated.', where: 'exportPdf()' })` を呼んで `Promise.resolve()` を返す。

- [x] **Step 5: 結合テストを追加する**

  `FIXTURES_DIR` に `_output-name.md` というフォルダを作り、テストの後に `fs.rmSync(…, { recursive: true, force: true })` で消す。言語モードを変えて書き出す補助関数 `exportAsMarkdown(filePath, command)` を加える。`vscode.languages.setTextDocumentLanguage(doc, 'markdown')` が返す文書を `showTextDocument()` で開き直してから、コマンドを実行して2秒待つ(既存の `executeMarkdownPdfCommand()` と同じ)。`outputDirectory` は既存のテストと同じく、終わったら元の値に戻す。

  - `doc.md` と `README` を HTML に書き出す → `doc.html` と `README.html` ができる。
  - `outputDirectory` をこのフォルダにして同じことをする → 同じ結果になり、`doc.md` と `README` の中身が変わらない。
  - `doc.md` を PDF に書き出す → `doc.pdf` ができる。
  - `page.html` を HTML に書き出す → 中身が変わらない。

- [x] **Step 6: 確認する** — `npx tsx --test test/unit/export-files.test.ts`、`npm run check`、`npm run test:integration` → すべて成功
- [x] **Step 7: コミットする** — `fix: build output names from the last extension and never overwrite the source file`

### Task 2: 一時 HTML

**Files:** Modify `src/export-files.ts`、`src/utils.ts`(`generateTmpHtmlFilename()`)、`src/extension.ts`(`exportPdf()`、`deleteFile()`)、`test/unit/export-files.test.ts`、`test/unit/utils.test.ts`、`test/integration/extension.test.ts`

**Interfaces — Produces:**

- `generateTmpHtmlFilename(filename: string, attempt = 1): string` — `attempt` が 2 以上なら `<name>-<attempt>_tmp.html`
- `createTmpHtml(sourcePath: string, html: string): Promise<string>` — 作成したパスを返す
- `removeTmpHtml(tmpPath: string): Promise<void>` — `ENOENT` は無視し、ほかのエラーは投げる

- [x] **Step 1: 失敗するテストを書く**

`utils.test.ts`: `generateTmpHtmlFilename('/path/to/file.md', 2)` → `path.join('/path/to', 'file-2_tmp.html')`

`export-files.test.ts`(`fs.mkdtempSync()` で作ったフォルダを使う):

- 何もなければ `doc_tmp.html` ができ、中身が UTF-8 の `html` と一致する。
- `doc_tmp.html` というファイルがあれば、中身は変わらず、`doc-2_tmp.html` が返る。
- `doc_tmp.html` というフォルダ(中にファイルを1つ置く)があっても同じ。
- `await Promise.all()` で同時に5回呼ぶと、返るパスが5つとも違い、それぞれの中身が渡した `html` と一致する。
- `mock.method(fs.promises, 'open', …)` が常に `EEXIST` を投げると、1,000 回呼んだ後にエラーになり、文に `doc_tmp.html` を含む。
- 作成した後に書き込みが失敗したとき(`mock.method()` で、`writeFile` が失敗するハンドルを返す。実際のハンドルを包む)、元のエラーが投げられ、ファイルは残らない。
- フォルダが存在しなければ、`code` が `ENOENT` のエラーになる。
- `removeTmpHtml()` は、作ったファイルだけを消す。既にないときはエラーにならない。フォルダを渡すとエラーになり、中身は残る。

- [x] **Step 2: 失敗を確認する** — `npx tsx --test test/unit/export-files.test.ts test/unit/utils.test.ts` → 追加した分が FAIL
- [x] **Step 3: 実装する**

  `createTmpHtml()` は `fs.promises.open(candidate, 'wx')` を使い、`EEXIST` のときだけ次に進む。開いた後の書き込みか `close()` で失敗したら、そのファイルを消してから元のエラーを投げる。消すのに失敗したら `logWarn()` で記録し、元のエラーを投げる。

- [x] **Step 4: `src/extension.ts` で使う**

  - 一時 HTML を作る2行を `tmpfilename = await createTmpHtml(uri.fsPath, data)` にする。この行だけを `try` で囲み、失敗したら `reportError()` に上のエラー文と `where`、`error`、`context` を渡して `return` する(`classify` は渡さない)。
  - `finally` では、`tmpfilename` があり `debug` でなければ `await removeTmpHtml(tmpfilename)` を呼ぶ。`isExistsPath()` の確認はやめる。失敗時の `logWarn` は変えない。
  - `debug` のときは `logger.logInfo('Temporary HTML kept: ' + diagnostics.maskHomePath(tmpfilename, homeDir))` を呼ぶ。
  - `deleteFile()` を削除する。

- [x] **Step 5: 結合テストを追加する**

  テストの中で `_tmp-html.md` を作り、終わったら、作ったものを `fs.rmSync(…, { recursive: true, force: true })` で消す。`_tmp-html.md` の隣に、`_tmp-html_tmp.html` という名前のファイルを置いた場合と、同じ名前のフォルダ(中にファイルを1つ置く)を置いた場合について、PDF に書き出す。PDF ができ、置いたものの中身が変わらず、`_tmp-html-2_tmp.html` が残っていないことを確かめる。

- [x] **Step 6: 確認する** — `npm run test:unit`、`npm run check`、`npm run build`、`npm run test:integration` → すべて成功。`npx tsx --test --experimental-test-coverage test/unit/export-files.test.ts` → `src/export-files.ts` の行・分岐が 80% 以上
- [x] **Step 7: コミットする** — `fix: never overwrite or delete existing files with the temporary HTML file`

### Task 3: 文書

**Files:** Modify `CHANGELOG.md`、`docs/issue-triage-wave2.md`、spec と plan の進捗

- [x] **Step 1: `CHANGELOG.md` の未リリースの節の `### Fixes` に追加する**

```markdown
* Fix: PDF, PNG and JPEG export deleted a file or folder named `<document>_tmp.html` next to the Markdown file. The temporary file now gets another name when that one is taken, and only the file created by the export is deleted
* Fix: export failed when the name of a parent folder contained the extension of the document (e.g. `notes.md/test.md`) or when the document had no extension. In these cases, HTML export to the folder of the document set in `markdown-pdf.outputDirectory` overwrote the document itself [#226](https://github.com/yzane/vscode-markdown-pdf/issues/226)
* Fix: a document that has the same name as its output file (e.g. an `.html` file opened in the Markdown language mode and exported to HTML) was overwritten. The export now stops with an error
```

- [x] **Step 2: `docs/issue-triage-wave2.md` を更新する**

  不具合の一覧の #226 の行と、#226 の節に「2026-12-30: `bugfix/output-files` で修正」と書く。フェーズ5の #226 の行と、#226 の節の「返信なし・open 維持」は、「修正の前の判断。リリース後に返信してクローズする」と書き足す。節の見出しを「返信案(リリース後)」に変え、次の返信案と和訳を加える。投稿者に確認や再テストは頼まない。

````markdown
Sorry for the long wait. Two cases of this error are fixed in vX.Y.Z:

- the Markdown file has no extension
- the name of a parent folder contains the extension of the file, as in `notes.md/test.md`

In both cases the extension built a wrong path for the output and temporary files. The export now also waits until the temporary HTML file is written before the browser opens it. The temporary file stays next to the Markdown file, because relative links and images are resolved from there.
````

  和訳(確認用): 「長くお待たせしてすみません。このエラーのうち、次の2つの場合を vX.Y.Z で修正しました。(1) Markdown ファイルに拡張子がない場合、(2) `notes.md/test.md` のように、親フォルダの名前にファイルの拡張子が含まれる場合。どちらも、出力ファイルと一時ファイルのパスを誤って作っていました。また、一時 HTML の書き込みが終わるのを待ってから、ブラウザで開くようにしました。相対リンクと画像はそこから解決されるため、一時ファイルは引き続き Markdown の隣に作ります。」

- [x] **Step 3: コミットする** — `docs: describe the output file fixes`

## 最後の確認

- [ ] spec の「原因」の表の各行を、ビルドした拡張で確かめる。同時の書き出しは、同じ文書の PDF と PNG を続けて実行する。
- [ ] `git diff develop --stat` に、上の表にないファイルがない。
