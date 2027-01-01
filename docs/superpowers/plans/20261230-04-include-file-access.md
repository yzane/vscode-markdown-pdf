# include の読み込み範囲の制限と通知の修正 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** include したファイルの中身が文書の書いた URL に入らないようにし、読める場所・種類・量を制限する。文書や設定に書いた文が通知のリンクにならないようにする。

**Architecture:** 原文の文字列を置き換える今の方式をやめ、markdown-it のブロックとインラインの規則として include を実装し、ファイルごとに独立して解釈する。ファイルに触れる処理(範囲・種類・上限)は `src/include-access.ts` に、通知とログの文を作る処理は `src/notification-text.ts` に分ける。どちらも `vscode` を import しない。

**Tech Stack:** TypeScript strict、`node:test` + `tsx --test`、`@vscode/test-cli`、markdown-it 14.1.1。依存パッケージは追加しない。

**Spec:** [20261230-04-include-file-access-design.md](../specs/20261230-04-include-file-access-design.md)

## Global Constraints

- **ブランチ:** `bugfix/include-file-access`。作業場所は `.worktrees/bugfix-include-file-access`。サブエージェントにはこのブランチ名を渡し、切り替えないよう指示する。`npm install` は実行しない(`node_modules` はリポジトリ直下へのジャンクション)。プッシュしない。GitHub に投稿しない。
- 読める場所: 文書が入っているワークスペースのフォルダ(なければ文書のフォルダ)と、`markdown-pdf.markdown-it-include.additionalFolders`(`scope: machine`、既定は `[]`)。
- 読める拡張子: `.md` `.mkd` `.mdwn` `.mdown` `.markdown` `.markdn` `.mdtxt` `.mdtext` `.workbook` `.txt` `.html` `.htm` `.svg` `.puml` `.plantuml`(大文字小文字を区別しない)。
- 上限: 1,000 回、10 MB(`10 * 1024 * 1024` バイト)、深さ 20、ログのエラー 100 件。
- 範囲の外のパスでは、`fs` の関数を呼ばない。回数の上限を超えた後も呼ばない。
- 記法の正規表現(`INCLUDE_RE`)は #351 のものを変えない(`y` フラグを付けて位置を固定するのはよい)。
- 通知の文に、文書に書かれた文字を入れない。
- テストでは偽のファイルだけを使い、外部と通信しない。URL は `https://example.invalid/` を使う。
- コードのコメントは英語。コミットメッセージに、抜け道の具体例を書かない。

## Review Focus

- **`docs` を開いているときの `../docs-private/a.md`**: 名前の先頭が同じだけの別のフォルダなので、エラー表示になる(Task 1)。
- **ワークスペースのフォルダ自体がシンボリックリンクやジャンクション、割り当てたドライブのとき**: 中の include は今までどおり展開される(Task 1)。
- **CRLF で BOM 付きの、見出しで始まる子ファイル**: 見出しとして表示される(Task 1、Task 2)。
- **番号付きリストの手順の中に、字下げして書いた include**: 手順の番号が続き、文がくっつかない(Task 2)。
- **PDF と HTML を同時に書き出したとき**: 同じ警告の通知が2回出ない(Task 2)。

## 変更するファイル

| ファイル | 内容 |
| --- | --- |
| `src/include-access.ts`(新規) | 範囲・種類・上限の判定と、ファイルの読み込み |
| `src/markdown-it-include.ts`(書き直し) | ブロックとインラインの規則。`findCodeRegions()` などは削除 |
| `src/notification-text.ts`(新規) | 通知とログの文 |
| `src/markdown-it-plantuml-markers.ts`(新規) | include したファイルの中だけ、設定の記号で図を読む |
| `src/markdown-it-include-guard.ts`(新規) | include を使う文書での、生の HTML の Mermaid の図と `<base>` の制限 |
| `src/extension.ts` | プラグインの設定、`notifyIncludeWarnings()`、`INCLUDE ERROR` を探す処理の削除、設定の値を入れる2つの通知 |
| `package.json` | 新しい設定 |
| `test/unit/include-access.test.ts`(新規)、`test/unit/markdown-it-include.test.ts`(書き直し)、`test/unit/notification-text.test.ts`(新規) | 単体テスト |
| `test/integration/extension.test.ts`、`test/integration-workspace/`(新規)、`.vscode-test.mjs`、`package.json` の `test:integration` | 結合テスト |
| `CHANGELOG.md`、`README.md`、`README.ja.md`、`guide/{en,ja}/{features,options,troubleshooting}.md`、`docs/issue-triage-wave2.md` | 文書 |

---

### Task 1: 範囲・種類・上限の判定と読み込み

**Files:** Create `src/include-access.ts`、Test `test/unit/include-access.test.ts`

**Interfaces — Produces:**

```ts
export interface IncludeLimits { readonly maxCount: number; readonly maxTotalBytes: number; readonly maxDepth: number }
export const INCLUDE_LIMITS: IncludeLimits;
/** The file an include is written in. chain holds real paths, the exported document first. */
export interface IncludeContext { readonly dir: string; readonly chain: readonly string[] }
export type IncludeResult =
  | { readonly ok: true; readonly text: string; readonly context: IncludeContext }
  | { readonly ok: false; readonly message: string; readonly resolvedPath: string; readonly hint?: string };
export interface IncludeReader {
  readonly rootContext: IncludeContext;
  read(target: string, context: IncludeContext): IncludeResult;
}
export function hasIncludableExtension(target: string): boolean;
export function createIncludeReader(options: { documentPath: string; roots: readonly string[]; limits?: IncludeLimits }): IncludeReader;
export function resolveIncludeRoots(options: {
  documentPath: string; workspaceFolder: string | undefined; additionalFolders: unknown; homeDir: string;
}): { readonly roots: readonly string[]; readonly ignored: readonly string[] };
```

`read()` の順番: 回数 → 深さ → 文字列での範囲(`roots` か、その `realpath` のどちらかの中。`path.relative()` で比べる。Windows ではドライブ名の後ろ以外の `:` を範囲の外とする) → `fs.realpathSync.native` → 実際のパスでの範囲 → 拡張子 → 循環 → `isFile()` → 大きさ → 読み込み。読んだ文字は実際のパスごとに覚える。大きさの合計は、覚えたものを使うときも足す。`realpath` の失敗は、`ENOENT` と `ENOTDIR` を「ない」、ほかを「読めない」とする。`roots` の `realpath` に失敗したときは、文字列のほうだけを使う。`fs` の関数は既定の import から `fs.xxx()` の形で呼ぶ(テストで置き換えるため)。相対パスの基準になる `context.dir` は、リンクをたどる前のパスのフォルダ(今と同じ)。

`message` は spec の判断 5 の表の、`INCLUDE ERROR: ` を除いた文。`target` は書かれたまま入れる。範囲の外のときの `hint` は `To allow another folder, add it to markdown-pdf.markdown-it-include.additionalFolders in your user settings.`

- [x] **Step 1: 失敗するテストを書く**

一時フォルダに `ws/docs/main.md`、`ws/b/b.md`、`ws/docs-private/a.md`、`outside/a.md` を作り、`createIncludeReader()` を直接呼ぶ。

| テスト名 | 確かめること |
| --- | --- |
| reads a file in a sibling folder inside the workspace folder | `roots: [ws]` で `../b/b.md` → `ok: true` |
| rejects a path outside the roots without touching the disk | 作成後に `mock.method(fs, …)` で `realpathSync.native`(`mock.method(fs.realpathSync, 'native')`)・`existsSync`・`lstatSync`・`statSync`・`accessSync`・`openSync`・`readFileSync` を数え、`../../outside/a.md`、絶対パス、別のドライブ(Windows のみ)、`\\\\host\\share\\a.md`(Windows のみ)で呼び出しが 0。`message` は `'<target>' is outside the folders that files can be included from.` |
| does not take a folder with the same prefix as inside | `roots: [ws/docs]` で `../docs-private/a.md` → 範囲の外 |
| rejects a link that leads outside | ジャンクション(Windows)かシンボリックリンク(ほか)のフォルダ越し → 範囲の外 |
| accepts files when the root itself is a link | `roots` がリンクでも、中のファイルは `ok: true` |
| rejects an alternate data stream | Windows のみ。`./a.txt:x.md` → 範囲の外 |
| checks the range and the type again after following links | 作成後に `fs.realpathSync.native` を置き換え、`a.env` を返すと `'a.md' is not a type of file that can be included.`、範囲の外のパスを返すと範囲の外(ファイルのリンクは Windows では権限が要るため、置き換えで必ず実行する) |
| reports a missing file, a folder and a circular reference | `File 'nope.md' not found.`、`dir.md` という名前のフォルダ → `File 'dir.md' could not be read.`、`Circular reference to 'a.md'.` |
| takes the exported document itself as circular | `main.md` を include → 循環 |
| normalizes text | BOM・CRLF・NUL → BOM なし・`\n`・`\uFFFD` |
| stops at each limit | `limits` に小さい値を渡し、回数(失敗も数える)・合計の大きさ(同じファイルを2回)・深さの3つで `'a.md' was not included because the document includes too much content.` |
| hasIncludableExtension | `a.MD`・`x.svg`・`x.puml` は真、`a.md#frag`・`a.pdf`・`.env`・`a.csv` は偽 |
| resolveIncludeRoots | ワークスペースあり/なし、`~/x`、絶対パスは採用。相対パス・`~user/x`・存在しないフォルダ・文字列でない値は `ignored`。配列でない値は無視 |

- [x] **Step 2: 失敗を確認する** — `npx tsx --test test/unit/include-access.test.ts` → `Cannot find module`
- [x] **Step 3: `src/include-access.ts` を実装する**
- [x] **Step 4: 通ることを確認する** — 同じコマンドで失敗 0。`npm run check` も成功
- [x] **Step 5: コミット** — `feat: add checks for the files an include can read`

---

### Task 2: include を markdown-it の規則にする

**Files:** Modify `src/markdown-it-include.ts`(書き直し)、`src/extension.ts`、Create `src/notification-text.ts`、`src/markdown-it-plantuml-markers.ts`、Test `test/unit/markdown-it-include.test.ts`(書き直し)、`test/unit/notification-text.test.ts`

**Interfaces — Consumes:** Task 1 の `IncludeReader`、`hasIncludableExtension`

**Interfaces — Produces:**

```ts
// src/markdown-it-include.ts
export interface IncludeWarning {
  /** error: shown in the document. html: left as written inside an HTML block. skipped: an ordinary link. */
  readonly kind: 'error' | 'html' | 'skipped';
  readonly message: string;
  readonly resolvedPath?: string;
  readonly hint?: string;
}
export interface IncludeState { /** True while the block rules read an included file. */ isInsideInclude(): boolean }
export function markdownItInclude(md: MarkdownIt, options: { reader: IncludeReader; onWarning(warning: IncludeWarning): void }): IncludeState;

// src/markdown-it-plantuml-markers.ts
export function installPlantuml(md: MarkdownIt, options: {
  document: PlantumlOptions; included: PlantumlOptions; isInsideInclude(): boolean;
}): void;  // PlantumlOptions: the return type of utils.buildPlantumlOptions()

// src/notification-text.ts
export function buildIncludeReport(warnings: readonly IncludeWarning[], homeDir: string): {
  readonly toast: string | null; readonly warnLines: readonly string[]; readonly infoLines: readonly string[];
};
```

規則の決めごと:

- `installPlantuml()` は、`markdown-it-plantuml` に `block.ruler.before` と `renderer.rules` だけを持つ小さなオブジェクトを渡して規則を2つ取り出し(`document` 用と `included` 用)、`uml_diagram` という1つの規則の中で `isInsideInclude()` によって使い分ける。規則の位置と `alt` は元のプラグインと同じ。`included` の記号は、`buildPlantumlOptions()` に front matter の値を渡さずに作る。
- ブロックの規則は `reference` の前に置き、`alt: ['paragraph', 'reference', 'blockquote', 'list']`。`state.sCount[line] - state.blkIndent >= 4` では働かない。`silent` のときは、読まず、警告も出さずに `true` を返す。行全体が、対象の拡張子の include だけ(間は空白とタブ)のときに働く。
- ファイルの解釈は、`new md.block.State(text, md, state.env, state.tokens)` を作り、`level` に親の `state.level` を入れてから `md.block.tokenize()` を呼ぶ。
- インラインの規則は `link` の前に置く。`state.posMax` を超える一致は使わない。`silent` のときは、位置だけを進め、読まず、警告も出さない。中身は末尾の改行を1つ取り除き、`state.pushPending()` の後、`md.inline.parse()` で別の配列に解釈してから、`level` に `state.level` を足して加える(`tokens_meta` にも同じ数の `null` を足す)。`state.linkLevel > 0` のときは、中の `link_open` と `link_close` を除く。
- 正規表現を使う前に、その位置より後ろに `](` があるかを `indexOf()` で調べる。ないと分かった位置は覚えておき、同じ行を何度も調べない。
- 今どのファイルを解釈しているかは、プラグインの中の変数に入れ、`try/finally` で戻す。`inline` トークンとその文脈は `WeakMap` で結び付け、core の `inline` の規則を `ruler.at()` で置き換えて使う。エラーの見出しの `inline` トークンは、子を作った状態で加え、この規則では解釈しない。
- core の `block` の規則の後に1つ規則を足す。(1) `hidden` の段落が2つ以上続くところを、先に続きの範囲として見つけてから、その範囲のすべての段落の `hidden` を外す(2つずつ見ながら外すと、3つ目が残る)。(2) `html_block` から `<!-- … -->` を除いた文字に、対象の拡張子の include があれば `html` の警告を出す。`message` は `':[label](path)' inside an HTML block was not expanded.`(実際に書かれた文字)、`hint` は `Put a blank line before and after it.`
- エラーの表示は、ブロックでは `h1`、インラインでは `strong`。文は `text` トークンに入れ、Markdown として解釈させない。
- 対象外の拡張子は、インラインの規則が `false` を返し、`silent` でないときに `skipped` の警告を出す。`message` は `'<target>' is not a type of file that can be included, so it stays a link.`

`toast` は、`error` と `html` を合わせた件数で `Some files could not be included (<件数>).`。0 件なら `null`。`warnLines` は `Include: <message> (<~ に置き換えた実際のパス>) <hint>`。同じ文は1つにまとめ、100 件を超えた分は `Include: <残りの件数> more not shown.` の1行にする。件数(`toast`)は、まとめる前の数。`infoLines` は `skipped` を同じ書き方で、別に 100 件まで。

- [x] **Step 1: 失敗するテストを書く**

`test/unit/markdown-it-include.test.ts` は、本物の `MarkdownIt({ html: true })` に `installSanitizeRules()`(`gfm`)、`markdownItNamedHeaders`、`markdown-it-container`、`installPlantuml()` と include を入れて `render()` の結果を見る。既存のテストの観点(#351 の URL、#443 の重複、CRLF、コードの保護)は、`render()` の結果で確かめる形に直して残す。

次の確認を加える。`para.md` = `One *line*.\n`、`two.md` = `First.\n\nSecond.\n`、`sec.md` = `fake-secret\n`、`v.txt` = `1.2.3\n`、`heading.md` = `# Title\nfake-secret\n`、`tag-open.md` = `<img src="https://example.invalid/?q=`、`tag-close.md` = `">\n`、`fence-open.md` = `` ```plantuml\n!include https://example.invalid/?q= ``。

```ts
const LEAK_CASES: Record<string, string> = {
  image: '![x](https://example.invalid/?q=:[a](sec.md))',
  link: '[x](https://example.invalid/?q=:[a](sec.md))',
  autolink: '<https://example.invalid/?q=:[a](sec.md)>',
  reference: '![x][r]\n\n[r]: <https://example.invalid/?q=:[a](sec.md)>',
  tag: '<img src="https://example.invalid/?q=:[a](sec.md)">',
  tagOverLines: '<div><img src="https://example.invalid/?q=\n:[a](sec.md)\n"></div>',
  tagOverFiles: ':[a](tag-open.md):[b](sec.md):[c](tag-close.md)',
  tagOverFileLines: ':[a](tag-open.md)\n:[b](sec.md)\n:[c](tag-close.md)',
  tagCutByBlankLine: '<div><img src="https://example.invalid/?q=\n\n:[a](sec.md)\n\n"></div>',
  plantumlFenceOverFiles: ':[a](fence-open.md):[b](sec.md)\n```',
  plantumlMarker: ':[a](heading.md)',  // openMarker '#' as if set in front matter
  plantumlBlock: '@startuml\n!include https://example.invalid/?q=:[a](sec.md)\n@enduml',
};
```

どれも、出力のすべてのタグの属性から `alt` と `id` を除いた値と、PlantUML の画像の URL を戻した図の原文に、`fake-secret` が含まれないこと。

```ts
const RENDER_CASES: Record<string, [string, string]> = {
  sentence: ['Version :[v](v.txt) is out', '<p>Version 1.2.3 is out</p>\n'],
  listItem: ['- :[x](para.md)\n- z', '<ul>\n<li>One <em>line</em>.</li>\n<li>z</li>\n</ul>\n'],
  listItemTwoParagraphs: ['- :[x](two.md)\n- z', '<ul>\n<li>\n<p>First.</p>\n<p>Second.</p>\n</li>\n<li>z</li>\n</ul>\n'],
  listItemRunOfThree: ['- a\n  :[x](two.md)\n- z', '<ul>\n<li>\n<p>a</p>\n<p>First.</p>\n<p>Second.</p>\n</li>\n<li>z</li>\n</ul>\n'],
  numberedStep: ['1. Step\n   :[x](para.md)\n2. Next', '<ol>\n<li>\n<p>Step</p>\n<p>One <em>line</em>.</p>\n</li>\n<li>Next</li>\n</ol>\n'],
  textAround: ['Intro\n:[x](para.md)\nafter', '<p>Intro</p>\n<p>One <em>line</em>.</p>\n<p>after</p>\n'],
  unsupported: ['See:[spec](spec.pdf)', '<p>See:<a href="spec.pdf">spec</a></p>\n'],
  missing: [':[x](nope.md)', '<h1 id="include-error-file-nopemd-not-found">INCLUDE ERROR: File \'nope.md\' not found.</h1>\n'],
  missingInline: ['a :[x](nope.md) b', '<p>a <strong>INCLUDE ERROR: File \'nope.md\' not found.</strong> b</p>\n'],
};
```

期待値の空白は、Step 4 の実際の出力と見比べ、意味が同じなら合わせてよい。要素と順番は変えない。

ほかに: 表のセルの include で `<td>1.2.3</td>` が出ること、spec の「出力が変わる文書」の残りの行、設定の記号を使う `.puml` が図になること、子ファイルの中の相対パスの基準、子ファイルの参照リンクの定義が親で使えること、子ファイルの中のコードが展開されないこと、自分自身を例に挙げたファイルが終わること、`:::` の中、BOM と CRLF の見出し、`<td>:[v](v.txt)</td>` で `html` の警告が出ること、コメントの中では出ないこと、本文の `INCLUDE ERROR: x` で警告が出ないこと、引用を 20 段重ねたファイルを 10 段 include しても例外にならないこと、互いに2回ずつ include する 20 個のファイルで、展開が上限の回数で止まること(時間では判定しない)。

`test/unit/notification-text.test.ts`: `toast` に `message` の文字が入らないこと(`message` に `[x](command:y)` を入れて確かめる)、`skipped` だけなら `null`、ホームフォルダが `~` になること、101 件で 100 行と `1 more`、重複がまとまること。

- [x] **Step 2: 失敗を確認する** — `npx tsx --test test/unit/markdown-it-include.test.ts test/unit/notification-text.test.ts`
- [x] **Step 3: 実装する**

`src/extension.ts`: `md.use(markdownItPlantuml, …)` を `installPlantuml()` に替える。include が無効のときの `isInsideInclude` は常に `false`。`roots` は、このタスクでは `[path.dirname(filename)]`。HTML から `INCLUDE ERROR` を探す処理を削除する。`convertMarkdownToHtml()` の戻り値に `includeWarnings: readonly IncludeWarning[]` を加え、`markdownPdf()` では `sanitizeReport` と同じく、変換に成功した最後の形式のものを使い(中身はどの形式でも同じ)、`notifyIncludeWarnings(warnings, isOnSave)` を1回呼ぶ。通知の形は `notifyEmbedWarnings()` に合わせる。

- [x] **Step 4: 通ることを確認する** — `npm run check`、`npm run test:unit`、`npm run test:integration` を同時に実行し、失敗 0。`include`・`include-codeblock` の期待する HTML は変更しないで通ること
- [x] **Step 5: コミット** — `fix: parse each included file on its own and report include errors directly`

---

### Task 6: include を使う文書での、生の HTML の Mermaid の図と `<base>` の制限

Task 2 の後、Task 3 の前に行う(番号は追加した順)。spec の判断 7。

**Files:** Create `src/markdown-it-include-guard.ts`、Test `test/unit/markdown-it-include-guard.test.ts`、Modify `src/markdown-it-include.ts`、`src/notification-text.ts`、`src/extension.ts`

**Interfaces — Consumes:** `scanMarkup()`(`src/html-scanner.ts`)、`IncludeState`

**Interfaces — Produces:**

```ts
// src/markdown-it-include.ts: IncludeState に加える
/** True once the text of a file was inserted. */ hasExpanded(): boolean
// IncludeWarning.kind に 'guarded' を加える

// src/markdown-it-include-guard.ts
export function installIncludeGuard(md: MarkdownIt, options: { hasExpanded(): boolean; onWarning(warning: IncludeWarning): void }): void;
```

規則の決めごと:

- `html_block`、`html_inline`、`container__open` の描画の規則を包む。サニタイズと画像の埋め込みが終わった**後**の文字に対して働く。`hasExpanded()` が偽なら、何もしない。`sanitize` が `none` のときと、include が無効のときは入れない。
- 文字を `scanMarkup()` で先頭から順に読み、開始タグの `class` 属性(同じタグに複数あれば、どれか)の値を HTML の空白で区切った語のどれかが、大文字小文字を区別せずに `mermaid` と等しいか、値が `&` を含むとき(文字参照で書かれているおそれ)に、図の候補とする。
- `html_block` の候補は、開始タグの後ろに続くマークアップが、文字、`<br>`、`<br/>` だけで、その次が同じ名前の終了タグなら、そのまま残す。属性の付いた `br` は認めない。それ以外は、開始タグから `class` 属性をすべて取り除く。隣の属性どうしがつながらないようにする。
- 残せるのは `div`、`p`、`pre`、`span` だけ。ほかの要素は常に取り除く。
- `attributeName` 属性の値が `/class/i` に一致するか `&` を含むときは、その属性を取り除く。
- `html_inline` の候補は、常に取り除く。
- `container__open` は、`info` を同じ規則で調べて `mermaid` の語があれば、`class` のない `<div>` にする。
- 取り除くたびに、`kind: 'guarded'`、`message` は `A Mermaid diagram written as raw HTML was not drawn, because this document includes other files.`、`hint` は `Write it as a mermaid code block.` の警告を出す。`&` だけで候補になったものと `attributeName` は、件数には入れず、ログにだけ残す(`infoLines`)。
- **図の CSS:** include を展開し、`sanitize` が `none` でない文書では、テンプレートの `mermaid.initialize()` に `secure` の一覧を渡す。Mermaid の既定の一覧(`secure`、`securityLevel`、`startOnLoad`、`maxTextSize`、`suppressErrorRendering`、`maxEdges`)に、CSS の文字として使われる設定(少なくとも `themeCSS`、`fontFamily`、`altFontFamily`)を足す。どの設定が CSS に入るかは、Mermaid の公開されている最新版のソースで確かめる。それ以外の文書では、出力を1文字も変えない。
- 結合テストで、`extension.ts` のつなぎ込みを固定する: include と、`::: mermaid`、`<base href>`、` ```mermaid ` のある文書を HTML に書き出し、制限されること。`sanitize: none` と、include を無効にしたときは変わらないこと。
- `<base>` の開始タグからは、`href` 属性をすべて取り除く(`html_block` と `html_inline` のどちらでも)。`message` は `The href of a <base> element was removed, because this document includes other files.`、`hint` は `Write full URLs instead.`
- `toast` は、include の件数の文と、`guarded` の件数の文 `Some raw HTML was changed because this document includes other files (<件数>).` を、それぞれ 1 件以上のときだけ、半角の空白でつなぐ。

- [x] **Step 1: 失敗するテストを書く** — 次を、実際のサニタイズ(`gfm`)、コンテナ、include、この規則を入れた `render()` の結果で確かめる。`sec.md` = `fake-secret`
  - include を使う文書で、`class` に `mermaid` を持つ要素の開始タグが残らないもの: 文の途中の `<span class="mermaid">…:[a](sec.md)…</span>`、`<div class="mermaid">` の後に空行を挟んで include、`<div class="mermaid">` の中に `<div>` などほかのタグがあるもの、終了タグがないもの、終了タグが属性の値やコメントの中にだけあるもの、`class` が文字参照・大文字・引用符なし・改行をまたぐ・同じタグに2つ、`::: mermaid`、子ファイルの側に書いたもの、include が図より**後ろ**にだけあるもの
  - 残るもの: ` ```mermaid `、空行のない `<div class="mermaid">` … `</div>` と、中に `<br>` があるもの、`A <|-- B` や `A --> B` を含むもの、`class="note"` の要素
  - `<base href="https://example.invalid/leak/">` の `href` が残らないもの: 親の側、子ファイルの側、大文字、`href` が2つ、引用符なし。`target` 属性は残る。`![x][token]` と `[token]: fake-secret` を書いた子ファイルの組み合わせも加える
  - include を使わない文書と、include がすべて失敗した文書では、出力が1文字も変わらないこと
  - `toast` の文(include だけ、図だけ、両方)と、文書の文字が入らないこと
- [x] **Step 2: 失敗を確認する**
- [x] **Step 3: 実装する**
- [x] **Step 4: 通ることを確認する** — Task 2 の Step 4 と同じ
- [x] **Step 5: コミット** — `fix: limit raw HTML that would apply to included content`

---

### Task 3: ワークスペースの範囲、設定、設定の値を入れる通知

**Files:** Modify `package.json`、`src/extension.ts`、`src/notification-text.ts`、`.vscode-test.mjs`、Create `test/integration-workspace/`、Test `test/unit/notification-text.test.ts`、`test/integration/extension.test.ts`

**Interfaces — Consumes:** Task 1 の `resolveIncludeRoots()`

**Interfaces — Produces:** `export function escapeNotificationText(text: string): string`(`src/notification-text.ts`。`](` を `] (` に変える)

- [x] **Step 1: 失敗するテストを書く**

単体:

```ts
assert.equal(escapeNotificationText('a [x](command:y) [z](https://example.invalid/)'), 'a [x] (command:y) [z] (https://example.invalid/)');
assert.equal(escapeNotificationText('C:\\out (1)'), 'C:\\out (1)');
```

`package.json` の設定が `scope: 'machine'`、`type: 'array'`、`default: []` であることも単体テストで固定する。

結合(フォルダなし、`test/integration/extension.test.ts`): 一時フォルダに `docs/main.md` と `shared/a.md` を作る。設定なしでは `INCLUDE ERROR: '../shared/a.md' is outside the folders that files can be included from.` が出る。`additionalFolders` をグローバルの設定に入れると展開される。設定は `finally` で元に戻す。

結合(フォルダあり、`test/integration-workspace/`): `.vscode-test.mjs` に `integration-workspace` を足し、`workspaceFolder` を `test/integration-workspace/workspace` にする。その中に `docs/main.md`(`:[a](../shared/a.md)`)、`shared/a.md`、`.vscode/settings.json`(`additionalFolders` に `["~/"]`)を置く。隣のフォルダの include が展開されること、`getConfiguration('markdown-pdf').get('markdown-it-include.additionalFolders')` が `[]` のままであること。`npm run test:integration` は両方の `--label` を実行する。

- [x] **Step 2: 失敗を確認する**
- [x] **Step 3: 実装する**

`package.json`(`markdown-it-include.enable` の後):

```json
"markdown-pdf.markdown-it-include.additionalFolders": {
  "type": "array",
  "items": { "type": "string" },
  "default": [],
  "scope": "machine",
  "markdownDescription": "Folders outside the workspace folder that files can be included from. Use absolute paths or paths that start with `~/`. This setting works only in user or remote settings, not in workspace settings."
}
```

`src/extension.ts`: `convertMarkdownToHtml()` に文書の `uri` を渡し、`getWorkspaceFolder(uri)` が返したフォルダの `scheme` と `authority` が文書と同じなら、その `fsPath` を渡す。`ignored` は `logger.logWarn` に1件ずつ残す。`getOutputDir()` の `outputDirectory` と、`onMissingHighlightStyle` の2つの名前に `escapeNotificationText()` を使う。

- [x] **Step 4: 通ることを確認する** — Task 2 の Step 4 と同じ
- [x] **Step 5: コミット** — `fix: limit includes to the workspace folder and add a setting for more folders`

---

### Task 4: 文書

**Files:** Modify `CHANGELOG.md`、`README.md`、`README.ja.md`、`guide/{en,ja}/features.md`、`guide/{en,ja}/options.md`、`guide/{en,ja}/troubleshooting.md`、`docs/issue-triage-wave2.md`、spec の対応進捗

- [x] **Step 1: `CHANGELOG.md`(`X.Y.Z`)に書く**

`### Breaking Changes`(`### Changes` の前に新しく作る):

- include で読めるのは、文書が入っているワークスペースのフォルダ(なければ文書のフォルダ)の中の、Markdown・テキスト・HTML・SVG・PlantUML のファイルだけになった。ほかのフォルダは `markdown-pdf.markdown-it-include.additionalFolders` で許可できる。
- include したファイルは1つずつ独立して解釈される。1つの表・段落・番号付きリストを複数のファイルに分けた文書、HTML の塊の中の include は、出力が変わる。include を使う文書で、生の HTML で書いた Mermaid の図は、描かれないことがある(`mermaid` のコードブロックを使う)。`<base>` の `href` と、図の中の `themeCSS`・`fontFamily` は使われない。ガイドの `troubleshooting.md` にも書く。

`### Fixes`: include したファイルの中のコードの展開と終わらない変換、読めないファイルで変換全体が失敗したこと、`Security:` として、範囲の制限・URL に入らないこと・通知に文書の文を出さないこと・フルパスを出さないこと・上限。抜け道の具体的な書き方は書かない。

- [x] **Step 2: ガイド(英日同時)**
  - `features.md` の Include: 読める場所、種類、書ける場所(1行だけ、または文・見出し・表のセルの中。HTML の塊では前後に空行)。上限。
  - `options.md`: 新しい設定(既存の書き方と、先頭の一覧表に合わせる)。
  - `troubleshooting.md`: `<a id="include-outside-folders"></a>` の節を新しく作り(`test/fixtures/guide-published-anchors.txt` にも足す)、範囲の外のエラーの直し方(ワークスペースを開く、または設定)、対象外の種類、HTML の塊、広いフォルダを開いているときの注意を書く。`gfm-allow-style` と `none` では include した中身を文書が外部に送れることを、既存の Sanitization scope の近くに書く。
  - 旧バージョン向けの回避策は書かない。
- [x] **Step 3: `README` の `Breaking Changes` に1行ずつ**(`troubleshooting.md#include-outside-folders` へのリンク)
- [x] **Step 4: 棚卸し文書** — `docs/issue-triage-wave2.md` の include の課題に、読める種類(CSV は対象外になったこと)と、#338 の返信案を直した結果を書く
- [x] **Step 5: `npm run test:unit`(ガイドの構造のテストを含む)が通ることを確認してコミット** — `docs: describe the limits on includes`

---

### Task 5: 実機での確認

- [x] **Step 1:** 手元だけの HTTP サーバー(`127.0.0.1`)と偽の秘密のファイルを用意し、Task 2 の `LEAK_CASES` の URL をそのサーバーに置き換えた文書を、実際の変換処理で HTML と PDF に書き出して Chrome で開く。サーバーに届いた要求に `fake-secret` が含まれないこと。リンクは開いただけでは要求が出ないので、書き出した HTML の `href` を調べる。PlantUML のサーバーの設定も、手元のサーバーに向ける。変更前のコード(`develop`)では届くことも確かめ、確認の方法が正しいことを示す。
- [x] **Step 1b:** 同じ方法で、Task 6 の Mermaid(図の中の `themeCSS` と `fontFamily` を含む)と `<base>` の書き方を、Mermaid の本体を読み込んだ状態で Chrome に開き、手元のサーバーに `fake-secret` が届かないこと。変更前では届くことも確かめる。
- [x] **Step 2:** 拡張をデバッグ起動し、本文に `INCLUDE ERROR:` と `command:` のリンクを書いた文書で通知が出ないこと、存在しないファイルの include で固定の文の通知が出ることを画面で確かめる。
- [x] **Step 3:** リポジトリの `sample/`、`guide/`、`docs/` の Markdown をすべて、変更前と変更後のコードで変換し、差がないこと(差があれば1件ずつ説明できること)。
- [x] **Step 4:** 結果を spec の対応進捗に書き、コミットする。
