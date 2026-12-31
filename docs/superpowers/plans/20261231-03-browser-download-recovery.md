# ブラウザのダウンロードの中断からの復旧 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 自動ダウンロードしたブラウザが不完全でも、次の書き出しか VS Code の起動で自動的に復旧させる(#445)。

**Architecture:** ダウンロードと「使えるか」の判断を、`vscode` に依存しない `src/chromium-download.ts` に置く。一時フォルダにダウンロードし、名前の変更で正式な場所へ移す。`src/chromium-resolver.ts` はそれを呼ぶ。

**Tech Stack:** TypeScript strict、Node の `fs`、`@puppeteer/browsers` 2.13.0、`node:test` + `tsx --test`。依存パッケージは追加しない。

**Spec:** [20261231-03-browser-download-recovery-design.md](../specs/20261231-03-browser-download-recovery-design.md)

## Global Constraints

- **ブランチ:** `bugfix/browser-download-recovery`。作業場所は `.worktrees/bugfix-browser-download-recovery`。切り替えない。`npm install` は実行しない(`node_modules` はリポジトリ直下へのジャンクション)。プッシュしない。GitHub に投稿しない。
- 一時フォルダは `<cacheDir>/.download-XXXXXX`。移動の再試行は 500 ミリ秒おきに 20 回まで。止まったとみなすのは 60 秒。残骸を消すのは最終更新から 24 時間後。
- 消すものは、spec の判断 3 の表にあるものだけ。
- 設定、通知の文、`extension.ts` は変えない。コードのコメントは英語。
- 結合テストは `TEMP` と `TMP` に専用のフォルダを指定して実行する。

## Review Focus

- **実行ファイルはあるが zip が残っているフォルダ**: 使えると判断せず、置き換えた後は zip も残らない。残ると毎回ダウンロードし直すことになる(Task 1)。
- **ダウンロード中に、ほかのウィンドウが先に完成させた**: 相手のものを使い、消さない(Task 1)。
- **移動が一時的に失敗する**: 再試行して成功する(Task 1)。
- **`cacheDir` が空文字**: 作業フォルダに何も作らずに失敗する(Task 1)。
- **`chrome/` にある利用者のファイルや、名前の似たフォルダ**: 消さない(Task 1)。

## 変更するファイル

| ファイル | 内容 |
| --- | --- |
| `src/chromium-download.ts`(新規) | 使えるかの判断、ダウンロード、置き換え、残骸の削除 |
| `src/chromium-resolver.ts` | 上の関数を使う。古い版での書き出し |
| `test/unit/chromium-download.test.ts`(新規)、`test/unit/chromium-resolver.test.ts` | テスト |
| `CHANGELOG.md`、`guide/{en,ja}/chromium.md`、`docs/chromium-auto-download-manual-verification.md` | 文書 |

---

### Task 1: ダウンロードと置き換え

**Files:** Create `src/chromium-download.ts`、`test/unit/chromium-download.test.ts`

**Interfaces — Produces:**

```ts
type DownloadProgress = (downloadedBytes: number, totalBytes: number) => void;
function isUsableBuild(cacheDir: string, platform: PB.BrowserPlatform, buildId: string): boolean;
function downloadChromium(cacheDir: string, platform: PB.BrowserPlatform, buildId: string, onProgress?: DownloadProgress): Promise<string>;
function removeStaleDownloads(cacheDir: string, now?: number): Promise<void>; // never rejects
```

`downloadChromium` は、正式な場所の実行ファイルのパスを返す。

- [ ] **Step 1: 失敗するテストを書く**

共通の準備: `fs.mkdtempSync()` の保存先、platform は `linux`、buildId は `131.0.6778.85`。`PB.install` を `Object.defineProperty` で置き換え、`PB.computeExecutablePath({ cacheDir: opts.cacheDir, … })` の場所に内容 `new` のファイルを作る。

| テスト | 確かめること |
| --- | --- |
| `isUsableBuild` | フォルダなし、空のフォルダ、実行ファイルと `131.0.6778.85-chrome-linux64.zip` → `false`。実行ファイルだけ、ほかの版の zip がある → `true` |
| 新規 | 戻り値が正式な場所で、内容が `new`。保存先に `.download-` で始まるものが残らない。`install` に渡した `cacheDir` が保存先そのものではない |
| 空のフォルダ、途中までの zip、実行ファイル(内容 `old`)と zip | どれも `new` に置き換わり、zip が消え、`isUsableBuild` が `true` |
| `install` の実行中に、正式な場所へ内容 `other` の使えるものができる | 戻り値の内容が `other` |
| `install` が失敗する | 同じエラーで失敗し、一時フォルダが残らず、元からあった不完全なフォルダはそのまま |
| `fs.promises.rename` が最初の2回 `EPERM` | 成功する |
| 同じ版を同時に2回呼ぶ | `install` は1回。両方が同じパスを返す |
| 1回目の `install` が終わらず、`Date.now` を 61 秒進めて2回目を呼ぶ | `install` は2回。2回目は成功する |
| 1回目が失敗した後に呼ぶ | `install` をもう一度呼ぶ |
| `cacheDir` が `''` | 失敗し、`install` を呼ばず、作業フォルダに `.download-` ができない |
| `removeStaleDownloads` | 25 時間前の `.download-abc123` と `chrome/130.0.6723.91-chrome-linux64.zip` を消す。1時間前の同じ形のもの、25 時間前の `chrome/notes.zip`、`chrome/linux-130.0.6723.91`、`downloads` は残す。保存先がなくても失敗しない |

- [ ] **Step 2: 失敗を確認する** — `npx tsx --test test/unit/chromium-download.test.ts` → モジュールが見つからず FAIL
- [ ] **Step 3: 実装する**

置き換えは次の手順にする。ほかはシグネチャとテストで決まる。

```ts
for (let attempt = 1; ; attempt++) {
  // Another window may have finished the same build first: use it, and leave it alone.
  if (isUsableBuild(cacheDir, platform, buildId)) { return; }
  try {
    await moveAside(leftoverArchives and finalDir, into stagingDir);  // ENOENT is fine
    await fs.promises.rename(stagedDir, finalDir);
    return;
  } catch (error) {
    if (attempt >= PUBLISH_ATTEMPTS) { throw error; }
    await delay(PUBLISH_RETRY_MS);
  }
}
```

- 移した古いものは、一時フォルダの中で重ならない名前(連番)にする。
- 先に `fs.mkdirSync(cacheDir, { recursive: true })` を呼ぶ。空文字はここで失敗する。
- 共有するダウンロードは、`cacheDir` と `buildId` をキーにした `Map` に、Promise と最後に進んだ時刻を入れる。終わったら、自分が入れたものだけを消す。
- 消すときは `fs.promises.rm()` を使い、拡張のほかの処理を止めない。

- [ ] **Step 4: 成功を確認する** — 同じコマンドで PASS、`npm run check` でエラーなし
- [ ] **Step 5: コミット** — `fix: download the browser to a temporary folder and move it into place`

---

### Task 2: ブラウザを探す処理から使う

**Files:** Modify `src/chromium-resolver.ts`、`test/unit/chromium-resolver.test.ts`

**Interfaces — Consumes:** Task 1 の3つの関数。`chromium-resolver.ts` の公開関数のシグネチャは変えない。

- [ ] **Step 1: 失敗するテストを書く**

| テスト | 確かめること |
| --- | --- |
| `hasAnyCachedChromiumSync` | 空の `linux-130.0.6723.116` だけなら `false`(既存のテストの期待値を直す)。実行ファイルがあれば `true` |
| `findLatestCachedChromium` | 131 が不完全で 130 が使えるとき、130 を返す。不完全なものしかなければ `null` |
| `ensureChromiumDownloaded` | 使えるものがあれば `install` を呼ばない。不完全なら呼び、正式な場所のパスを返す。支援外の platform では、分かるエラーで失敗する |
| `resolveChromiumPath`(`autoDownload: false`) | 不完全なものだけなら `{ ok: false, reason: 'autodownload-disabled' }` |
| `resolveChromiumPath`(131 のダウンロードが失敗) | 130 が使えれば `{ ok: true, source: 'cached' }`。なければ今と同じ `reason` |

存在しないパスを返す偽物を使っている既存のテストは、一時フォルダに実際のファイルを作る共通の補助関数に置き換える。確かめている内容(選ぶ順番、`source`、`reason`、`install` に渡す `buildId`)は減らさない。

- [ ] **Step 2: 失敗を確認する** — `npx tsx --test test/unit/chromium-resolver.test.ts`
- [ ] **Step 3: 実装する**

  - `ensureChromiumDownloaded()`: `removeStaleDownloads()` → 使えればそのパス → `downloadChromium()` → `cleanupOldChromium()`。
  - `findLatestCachedChromium()` と `hasAnyCachedChromiumSync()`: `isUsableBuild()` で絞る。後者は、`chrome/` のフォルダ名を最初の `-` で platform と buildId に分ける。
  - `resolveChromiumPath()`: 最新版のダウンロードに失敗したら、エラーをログに書いた後で `findLatestCachedChromium()` を試す。

- [ ] **Step 4: 成功を確認する** — `npm run test:unit` と `npm run check`
- [ ] **Step 5: コミット** — `fix: recover from an incomplete browser download`

---

### Task 3: 文書と実際のダウンロードでの確認

**Files:** Modify `CHANGELOG.md`、`guide/en/chromium.md`、`guide/ja/chromium.md`、`docs/chromium-auto-download-manual-verification.md`

- [ ] **Step 1: `CHANGELOG.md` の未リリースの `### Fixes` に加える**

```markdown
* Fix: when the automatic browser download was interrupted, or an export was started while it was running, PDF, PNG and JPEG export kept failing until the folder was deleted by hand. The browser is now downloaded again automatically [#445](https://github.com/yzane/vscode-markdown-pdf/issues/445)
* Fix: export failed when a newer browser could not be downloaded, even if the one downloaded earlier was still usable
```

- [ ] **Step 2: ガイドの「Where is Chromium downloaded?」の `Installing Chromium` の文の後に、英日同時に加える**

```markdown
If the download is interrupted, export again: Markdown PDF downloads the browser again, and you do not need to delete anything. If the export does not finish because the connection was lost, restart VS Code first.
```

- [ ] **Step 3: 手動検証の文書に、中断からの復旧のシナリオを加える**(空のフォルダを作る、途中までの zip を置く、ダウンロード中に VS Code を閉じる)
- [ ] **Step 4: 全テスト** — `npm run test:unit`、`npm run check`、`npm run test:integration` がすべて成功
- [ ] **Step 5: 実際の Chrome で確かめる** — spec の「実際のダウンロード」の各項目。`PB.install` は置き換えず、公式の配布元から少なくとも1回ダウンロードする。結果を spec に書く
- [ ] **Step 6: コミット** — `docs: describe recovery from an interrupted browser download`
