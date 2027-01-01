# ブラウザのダウンロードの中断からの復旧 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** 自動ダウンロードしたブラウザが不完全でも、次の書き出しで自動的に復旧させる(#445)。使えるブラウザが1つもなければ、VS Code の起動時に始める。

**Architecture:** 保存先の中身の確認とダウンロードを、`vscode` に依存しない `src/chromium-download.ts` に置く。一時フォルダにダウンロードし、完成したものだけを新しい保存先 `chromium/` へ移す。今の保存先 `chrome/` は、ほかに使えるものがないときだけ読む。`src/chromium-resolver.ts` はそれを呼ぶ。

**Tech Stack:** TypeScript strict、Node の `fs`、`@puppeteer/browsers` 2.13.0、`node:test` + `tsx --test`。依存パッケージは追加しない。

**Spec:** [20261231-03-browser-download-recovery-design.md](../specs/20261231-03-browser-download-recovery-design.md)

## Global Constraints

- **ブランチ:** `bugfix/browser-download-recovery`。作業場所は `.worktrees/bugfix-browser-download-recovery`。切り替えない。`npm install` は実行しない(`node_modules` はリポジトリ直下へのジャンクション)。プッシュしない。GitHub に投稿しない。
- `cacheDir` は拡張の `globalStorage`(今と同じ引数)。新しい保存先は `<cacheDir>/chromium/chrome/<platform>-<buildId>`、一時フォルダは `<cacheDir>/chromium/.download-XXXXXX`、今の保存先は `<cacheDir>/chrome/<platform>-<buildId>`。
- 移動の再試行は `EPERM`・`EACCES`・`EBUSY`・`EEXIST`・`ENOTEMPTY` のときだけ、500 ミリ秒おきに 20 回まで。止まったとみなすのは、受信の途中なら 60 秒、それ以外は 10 分。残骸を消すのは 24 時間後。
- 消すものは、spec の判断 3 の表にあるものだけ。
- 設定、通知の文、`extension.ts` は変えない。コードのコメントは英語。
- 結合テストは `TEMP` と `TMP` に専用のフォルダを指定して実行する。

## Review Focus

- **初回で `chromium/chrome/` がない**: 移す前に親フォルダを作る。2回目の呼び出しでダウンロードしない(Task 1)。
- **使用中の古い版を消そうとする**: 名前を変えられなければ、1つもファイルを消さずに残す(Task 1)。
- **移動が一時的に失敗する、または途中でほかのウィンドウが完成させる**: 再試行するか、相手のものを使う(Task 1)。
- **`cacheDir` が空文字**: 作業フォルダに何も作らずに失敗する(Task 1)。
- **保存先にほかの platform や関係のないファイルがある**: 選ばず、消さない(Task 1、2)。

## 変更するファイル

| ファイル | 内容 |
| --- | --- |
| `src/chromium-download.ts`(新規) | 保存先の一覧、ダウンロードと移動、古い版と残骸の削除 |
| `src/chromium-resolver.ts` | 上の関数を使う。古い版での書き出し |
| `test/unit/chromium-download.test.ts`(新規)、`test/unit/chromium-resolver.test.ts` | テスト |
| `CHANGELOG.md`、`guide/{en,ja}/chromium.md`、`docs/chromium-auto-download-manual-verification.md` | 文書 |

---

### Task 1: 保存先とダウンロード

**Files:** Create `src/chromium-download.ts`、`test/unit/chromium-download.test.ts`

**Interfaces — Produces:**

```ts
type DownloadProgress = (downloadedBytes: number, totalBytes: number) => void;
interface CachedBuild { buildId: string; executablePath: string }
function compareBuildIds(a: string, b: string): number; // moved from chromium-resolver.ts
// Usable builds, best first: the new location (newest first), then the old one (newest first).
function listUsableBuilds(cacheDir: string, platform: PB.BrowserPlatform): CachedBuild[]; // never throws
// Looks only in the new location.
function findManagedBuild(cacheDir: string, platform: PB.BrowserPlatform, buildId: string): string | null;
function downloadChromium(cacheDir: string, platform: PB.BrowserPlatform, buildId: string, onProgress?: DownloadProgress): Promise<string>;
function removeOldBuilds(cacheDir: string, platform: PB.BrowserPlatform, keepBuildId: string, now?: number): Promise<void>; // never rejects
function removeStaleDownloads(cacheDir: string, now?: number): Promise<void>; // never rejects
```

- [x] **Step 1: 失敗するテストを書く**

共通の準備: `fs.mkdtempSync()` の保存先(中は空)、platform は `linux`、版は `131.0.6778.85`。`PB.install` を `Object.defineProperty` で置き換え、`PB.computeExecutablePath({ cacheDir: opts.cacheDir, … })` の場所に内容 `new` のファイルを作る。

| テスト | 確かめること |
| --- | --- |
| `listUsableBuilds` | 新しい保存先の 130 が、今の保存先の 131 より先。空のフォルダ、実行ファイルがないフォルダ、今の保存先で同じ版の zip が残るもの、`win64-…`、`linux-notes` は含まない。保存先がなければ `[]` |
| 新規 | 戻り値が新しい保存先で、内容が `new`。`.download-` で始まるものが残らない。続けて `findManagedBuild` が同じパスを返す |
| 今の保存先に、空のフォルダ、途中までの zip、実行ファイルと zip のどれかがある | 成功し、今の保存先は変わらない |
| 新しい保存先に、実行ファイルのない同じ版のフォルダがある | 内容 `new` に置き換わる |
| `install` の実行中に、新しい保存先へ内容 `other` の同じ版ができる | 戻り値の内容が `other` |
| `install` が失敗する | 同じエラーで失敗し、一時フォルダが残らない |
| 新しい保存先への `fs.promises.rename` が、最初の2回 `EPERM` | 成功する |
| 同じ `rename` が `EXDEV` | 再試行せずに失敗し、一時フォルダが残らない |
| 同じ版を同時に2回呼ぶ | `install` は1回。両方が同じパスを返す |
| 1回目が受信の途中(100/200)で止まり、`Date.now` を 61 秒進めて2回目を呼ぶ | `install` は2回。2回目は成功する |
| 1回目が受信の前、または完了後(200/200)で、61 秒進めて2回目を呼ぶ | 共有する。10 分を過ぎると `install` をもう一度呼ぶ |
| 1回目が失敗した後に呼ぶ | `install` をもう一度呼ぶ |
| `cacheDir` が `''` | 失敗し、`install` を呼ばず、作業フォルダに何もできない |
| `removeOldBuilds`(残す版は 131) | 新しい保存先の 130 と、今の保存先の 130・131、25 時間前の `130.0.6723.91-chrome-linux64.zip` を消す。新しい保存先の 131 と 132、`win64-130.0.6723.91`、1時間前の zip、25 時間前の `notes.zip` は残す |
| `removeOldBuilds` で `rename` が `EPERM` | そのフォルダの中身がすべて残り、失敗しない |
| `removeStaleDownloads` | 25 時間前の `.download-abc123` を消す。1時間前のものと、25 時間前の `downloads` は残す。保存先がなくても失敗しない |

- [x] **Step 2: 失敗を確認する** — `npx tsx --test test/unit/chromium-download.test.ts` → モジュールが見つからず FAIL
- [x] **Step 3: 実装する**

  - フォルダ名は、`<platform>-` で始まり、残りが `^\d+\.\d+\.\d+\.\d+$` に合うものだけを版とみなす。実行ファイルのパスは `PB.computeExecutablePath()` で求める。
  - `downloadChromium` は、最初に `<cacheDir>` を `fs.mkdirSync(cacheDir, { recursive: true })` で作る(空文字はここで失敗する)。次に `chromium/chrome/` を作る。
  - 移動の各回は、「`findManagedBuild()` があれば終わる → 実行ファイルのない同じ版のフォルダがあれば、一時フォルダの中へ移す → 新しいものを移す」の順にする。
  - 共有するダウンロードは、`cacheDir` と `buildId` をキーにした `Map` に、Promise、最後に進んだ時刻、受信済みと全体の大きさを入れる。終わったら、自分が入れたものだけを消す。
  - 古い版を消すときは、重ならない名前の一時フォルダの中へ `rename` してから消す。`rename` に失敗したら、警告をログに書いて残す。
  - 消すときは `fs.promises.rm()` を使い、拡張のほかの処理を止めない。

- [x] **Step 4: 成功を確認する** — 同じコマンドで PASS、`npm run check` でエラーなし
- [x] **Step 5: コミット** — `fix: download the browser to a temporary folder and move it into place`

---

### Task 2: ブラウザを探す処理から使う

**Files:** Modify `src/chromium-resolver.ts`、`test/unit/chromium-resolver.test.ts`

**Interfaces — Consumes:** Task 1 の関数。`cleanupOldChromium()` は `removeOldBuilds()` に置き換えて消す。ほかの公開関数のシグネチャは変えない。

- [x] **Step 1: 失敗するテストを書く**

`resolveChromiumPath` のテストは、`process.platform` を `aix` にして、インストール済みのブラウザを見つけないようにしている。`PB.detectBrowserPlatform` も `linux` を返すように置き換える。

| テスト | 確かめること |
| --- | --- |
| `hasAnyCachedChromiumSync` | 空の `chrome/linux-130.0.6723.116` だけなら `false`(既存のテストの期待値を直す)。新旧どちらかの保存先に実行ファイルがあれば `true` |
| `findLatestCachedChromium` | `listUsableBuilds` の先頭のパス。なければ `null` |
| `ensureChromiumDownloaded` | 新しい保存先に同じ版があれば `install` を呼ばない。今の保存先にだけあるときは呼び、終わると今の保存先のものが消える。対応していない platform では、`Chromium cannot be downloaded for this platform` で失敗する |
| `resolveChromiumPath`(`autoDownload: false`) | 不完全なものだけなら `{ ok: false, reason: 'autodownload-disabled' }`。今の保存先に使えるものがあれば `{ ok: true, source: 'cached' }` |
| `resolveChromiumPath`(131 のダウンロードが失敗) | 130 が使えれば `{ ok: true, source: 'cached' }` で、もう一度呼んでも `install` は1回のまま。なければ今と同じ `reason` で、もう一度呼ぶと `install` は2回 |

存在しないパスを返す偽物を使っている既存のテストは、一時フォルダに実際のファイルを作る共通の補助関数に置き換える。確かめている内容(選ぶ順番、`source`、`reason`、`install` に渡す `buildId`)は減らさない。`cleanupOldChromium` のテストは Task 1 の `removeOldBuilds` に移す。

- [x] **Step 2: 失敗を確認する** — `npx tsx --test test/unit/chromium-resolver.test.ts`
- [x] **Step 3: 実装する**

  - `ensureChromiumDownloaded()`: `removeStaleDownloads()` → `findManagedBuild()` があればそのパス → `downloadChromium()` → `removeOldBuilds()`。
  - `findLatestCachedChromium()` と `hasAnyCachedChromiumSync()`: `listUsableBuilds()` を使う。
  - `resolveChromiumPath()`: 最新版のダウンロードに失敗したら、エラーをログに書いた後で `findLatestCachedChromium()` を試す。見つかったら、その版をモジュールの変数に覚え、次からはダウンロードを試さない。`resetLatestBuildIdCache()` はこの変数も消す。

- [x] **Step 4: 成功を確認する** — `npm run test:unit` と `npm run check`
- [x] **Step 5: コミット** — `fix: recover from an incomplete browser download`

---

### Task 3: 文書と実際のダウンロードでの確認

**Files:** Modify `CHANGELOG.md`、`guide/en/chromium.md`、`guide/ja/chromium.md`、`docs/chromium-auto-download-manual-verification.md`

- [x] **Step 1: `CHANGELOG.md` の未リリースの `### Fixes` に加える**

```markdown
* Fix: when the automatic browser download was interrupted, or an export was started while it was running, PDF, PNG and JPEG export kept failing until the folder was deleted by hand. The browser is now downloaded again automatically [#445](https://github.com/yzane/vscode-markdown-pdf/issues/445)
* Fix: export failed when a newer browser could not be downloaded, even if the one downloaded earlier was still usable
```

- [x] **Step 2: ガイドの「Where is Chromium downloaded?」の `Installing Chromium` の文の後に、英日同時に加える**

```markdown
If the download is interrupted, export again. Markdown PDF downloads the browser again, and you do not need to delete anything. If the connection was lost and the export does not finish, restart VS Code and export again.
```

```markdown
ダウンロードが中断したときは、もう一度書き出してください。Markdown PDF がブラウザをダウンロードし直すので、何も削除する必要はありません。通信が切れて書き出しが終わらないときは、VS Code を再起動してから書き出してください。
```

- [x] **Step 3: 手動検証の文書に、中断からの復旧のシナリオを加える**(空のフォルダを作る、途中までの zip を置く、ダウンロード中に VS Code を閉じる)。同じ文書の保存先のパス(`MDPDF_CACHE` と `ls` の例)を新しい保存先に直す
- [x] **Step 4: 全テスト** — `npm run test:unit`、`npm run check`、`npm run test:integration` がすべて成功
- [x] **Step 5: 実際の Chrome で確かめる** — spec の「実際のダウンロード」の各項目。`PB.install` は置き換えず、公式の配布元から少なくとも1回ダウンロードする。結果を spec に書く
- [x] **Step 6: コミット** — `docs: describe recovery from an interrupted browser download`
