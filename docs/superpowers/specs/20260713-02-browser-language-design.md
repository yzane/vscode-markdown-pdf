# ブラウザ言語設定 `markdown-pdf.preferredLanguage` 設計

## 背景・目的

オープンPR棚卸し([pr-triage-wave1.md](../../pr-triage-wave1.md) B-3)で、[#267](https://github.com/yzane/vscode-markdown-pdf/pull/267) と [#418](https://github.com/yzane/vscode-markdown-pdf/pull/418) を「1 機能に統合して現行 TS で再実装」と決定した。

背景の issue [#210](https://github.com/yzane/vscode-markdown-pdf/issues/210) は、Linux で Chromium の `--lang` 引数だけでは描画言語(CJK フォント選択や `lang` 依存レンダリング)が期待どおりにならず、環境変数 `LANG` を渡す必要があるという報告である。また出力言語を VS Code の表示言語と切り離して指定したいという要望が #418 にある。

両 PR とも旧 JS 実装対象でありパッチは当たらない。さらに #267 は `process.env` を破壊的に変更し(グローバル副作用)、#418 は `'--lang=' + config.language || vscode.env.language` の形の演算子優先順位バグ(`+` が `||` より先に評価され、設定が空でもフォールバックしない)を含む。これらを避けた形で TS 再実装する。

## 現状

- `exportPdf()`([extension.ts](../../../src/extension.ts) の launchOptions)は以下をハードコードしている:

```ts
const launchOptions = {
  executablePath: resolution.path,
  args: ['--lang=' + vscode.env.language, '--no-sandbox', '--disable-setuid-sandbox']
};
```

- `env` オプションは未指定。puppeteer は `env` 未指定時に `process.env` を継承するため、Chromium の言語は VS Code を起動したシェルのロケールに左右される。
- 言語を明示指定するユーザー設定は存在しない。

## スコープ

### やること

- 新設定 `markdown-pdf.preferredLanguage`(string、既定 `""`)を追加する。空のときは `vscode.env.language` にフォールバックする。
- 解決した言語値を launchOptions の 2 箇所へ反映する:
  - `args` の `--lang=<lang>`(現行のハードコード置き換え)。
  - `env: { ...process.env, LANG: <lang>, LANGUAGE: <lang> }`(**`process.env` は変更せず、スプレッドで不変コピーを作る**)。`LANGUAGE` の付与は #267 にはない本実装での追加(GNU gettext 系の優先言語リストで、Linux では `LANG` より優先されるため両方を揃える)。
- 言語解決と env 構築を `src/utils.ts` の純粋関数に切り出し、unit test を書く。
- 設定値の境界バリデーション: コマンドライン引数と環境変数に渡る値のため、許可文字を限定し、不正時は警告ログの上でフォールバックする。

### やらないこと

- 出力タイプ別の言語指定(需要が確認されていない)。
- front-matter からの上書き(`--lang` は文書内容でなくブラウザ起動条件のため、まず設定のみとする。要望が出たら follow-up)。
- `vscode.env.language` の値(例 `ja`)から POSIX ロケール形式(例 `ja_JP.UTF-8`)への変換。POSIX ロケール解析は `lang[_territory][.codeset]` の言語部のみでも有効であり、Chromium の l10n は `LANG=ja` / `LANGUAGE=ja` を受理するため、値は無変換で渡す。ユーザーが `ja_JP.UTF-8` のような完全形式を設定した場合もそのまま渡す。
- プラットフォーム別の出し分け。`LANG`/`LANGUAGE` は Windows/macOS の Chromium では言語決定に使われないが、設定しても無害なため、分岐を増やさず全プラットフォームで同一の launchOptions を組む。
- GitHub への返信・PR クローズ操作(実装完了後に #267 / #418 へまとめて返信クローズする運用。本 spec の範囲外)。
- README / CHANGELOG の更新は次期リリース作業で一括反映する(必要な記載内容は本 spec に列挙する)。

## アーキテクチャ

### 設定スキーマ(`package.json`)

```jsonc
"markdown-pdf.preferredLanguage": {
  "type": "string",
  "default": "",
  "markdownDescription": "Language passed to the browser during export (`--lang` argument and `LANG`/`LANGUAGE` environment variables). Examples: `ja`, `en-US`, `de`. When empty, the VS Code display language (`vscode.env.language`) is used."
}
```

### 言語解決ヘルパー(`src/utils.ts`)

VS Code / puppeteer 非依存の純粋関数として追加する。

```ts
/** Resolves the browser locale: a valid preferred value wins, otherwise the fallback. */
export function resolveBrowserLocale(preferred: string | undefined | null, fallback: string): string
```

契約:

- `preferred` を trim した値が空なら `fallback` を返す。
- trim 後の値が許可パターン `/^[A-Za-z0-9_.@-]+$/` に一致すればその値を返す。
- 一致しなければ `fallback` を返す(呼び出し側で warning ログを出せるよう、戻り値だけでなく採用可否が分かる形にする。例: `{ locale: string; usedFallback: boolean; reason?: 'empty' | 'invalid' }` を返す設計とし、単純 string 戻りにはしない)。
- `fallback` はそのまま信頼する(`vscode.env.language` 由来のため)。

許可パターンの意図: BCP-47(`ja`、`en-US`)と POSIX ロケール(`ja_JP.UTF-8`、`de_DE@euro`)の双方を通し、空白・引用符・`=` などコマンドライン/環境変数として危険または無意味な文字を弾く。

### env 構築ヘルパー(`src/utils.ts`)

```ts
/** Returns a new environment map with LANG/LANGUAGE overridden; never mutates the input. */
export function buildBrowserEnv(processEnv: NodeJS.ProcessEnv, locale: string): NodeJS.ProcessEnv
```

契約:

- `{ ...processEnv, LANG: locale, LANGUAGE: locale }` を新しいオブジェクトとして返す。
- 入力 `processEnv` を変更しない(immutability 規約。#267 の破壊的変更バグの再発防止をテストで固定する)。

### `exportPdf()` の変更(`src/extension.ts`)

```ts
const preferred = vscode.workspace.getConfiguration('markdown-pdf')['preferredLanguage'] || '';
const resolved = utils.resolveBrowserLocale(preferred, vscode.env.language);
if (resolved.usedFallback && resolved.reason === 'invalid') {
  logger.logWarn('Ignored invalid markdown-pdf.preferredLanguage "' + preferred + '"; falling back to "' + resolved.locale + '".');
}
const launchOptions = {
  executablePath: resolution.path,
  args: ['--lang=' + resolved.locale, '--no-sandbox', '--disable-setuid-sandbox'],
  env: utils.buildBrowserEnv(process.env, resolved.locale),
};
```

- 不正値は export を失敗させず、warning ログ + フォールバックで続行する(言語はレンダリングの補助条件であり、変換自体を止める理由にならない)。
- toast は出さない(on-save 連続 export で毎回出ると煩雑。OutputChannel の warning に留める)。

## エラーハンドリング

- 設定値が不正: `logger.logWarn` に元の値とフォールバック先を記録し、`vscode.env.language` で続行する。
- `vscode.env.language` は VS Code API が常に非空文字列を返すため、追加の防御は行わない。
- ヘルパーは throw しない(全入力で値を返す)。

## テスト戦略

### 自動テスト(`test/unit/browser-locale.test.ts` 新規)

- `resolveBrowserLocale`
  - 空文字 / 空白のみ / `undefined` / `null` → fallback、`reason: 'empty'`。
  - `ja`、`en-US`、`ja_JP.UTF-8`、`de_DE@euro` → そのまま採用、`usedFallback: false`。
  - 前後空白付き `" ja "` → trim され採用。
  - `ja jp`(空白)、`ja;rm`、`ja="x"` など不正文字 → fallback、`reason: 'invalid'`。
- `buildBrowserEnv`
  - 戻り値に `LANG` / `LANGUAGE` が locale で設定される。
  - 入力の他のキー(例 `PATH`)が保持される。
  - 入力オブジェクトが変更されない(呼び出し前後の deep equal で固定)。
  - 入力に既存の `LANG` があっても戻り値では上書きされる。
- 既存回帰: `npm run test:unit` / `npm run check` / `npm run build`。

### 手動確認(開発用 Extension Host)

- `preferredLanguage` 未設定で PDF export し、従来と同じ結果になる(回帰確認)。
- `preferredLanguage: "ja"` を設定し、日付など言語依存レンダリングを含む文書で言語が反映される(Linux 環境があれば #210 のケースを優先確認)。
- 不正値(例 `"ja jp"`)で export が成功し、OutputChannel に warning が出る。

## README / CHANGELOG 記載要件(次期リリース時)

- Options に `markdown-pdf.preferredLanguage` を追加: 用途、既定(空 = VS Code 表示言語)、指定例(`ja` / `en-US` / `ja_JP.UTF-8`)、`--lang` と `LANG`/`LANGUAGE` の両方に渡ること。
- CHANGELOG の `### Changes` に追加し、#210 / #267 / #418 を参照する。

## 受け入れ条件

- `markdown-pdf.preferredLanguage` 設定で export 時のブラウザ言語を指定でき、空のときは `vscode.env.language` が使われる。
- 解決値が `--lang` 引数と `env` の `LANG` / `LANGUAGE` の両方に反映される。
- `process.env` がグローバルに変更されない(unit test で固定)。
- 不正値は warning ログの上でフォールバックし、export は失敗しない。
- 上記 unit test がすべて存在して通り、`npm run test:unit` / `npm run check` / `npm run build` が成功する。

## Spec self-review

- プレースホルダーはない。
- #267 の `process.env` 破壊、#418 の演算子優先順位バグという再実装理由を明記し、それぞれ不変コピー(テストで固定)と明示的 trim/フォールバック関数で潰している。
- `LANGUAGE` 追加が #267 にない本実装の判断であることを明記した。
- POSIX ロケール形式への変換を行わない理由(言語部のみで有効)を記載した。
- バリデーションの許可パターンが BCP-47 と POSIX ロケールの双方を通すことを確認した(`-` `_` `.` `@` を含む)。
- 不正値で export を止めない(warning + fallback)という UX 判断を記載した。
