# 画像 base64 埋め込みによる自己完結 HTML 出力 `markdown-pdf.embedImages` 設計

> 改訂 (2026-07-13): Codex レビュー(1巡目)を反映。パストラバーサル防御を「opt-in + アローリストのみ」から「許可 root への realpath 包含 + 通常ファイル判定 + サイズ上限」へ強化(Critical 指摘)。decode 例外・Windows パス・query/fragment の正規化順序を契約に明文化。raw HTML 経路のフォールバックを「原文スライス保持」が成立する `string | null` 契約へ変更。スコープ文言を `img[src]` に限定。
>
> 改訂 2 (2026-07-13): Codex レビュー(2巡目)を反映。`file:` URL は decode を挟まず直接 `fileURLToPath()` へ(二重 decode の切り詰めを実測確認)。`uri` 受け渡しと `resolveEmbedRoot()` 契約(realpath 失敗 = 埋め込み無効)を明文化。包含判定を親成分単位に修正。サイズ上限を options 引数で注入可能に。
>
> 改訂 3 (2026-07-13): Codex レビュー(3巡目)を反映。(1) **Critical**: 現行 `installSanitizeRules()` は変換関数を `html_block` にしか適用せず、`html_inline`(行内の `<img>`)は変換されない — 前提の誤りを訂正し、inline へも変換関数を配線できる契約拡張(`transformInline` 追加)をスコープに含めた。(2) embed 失敗後の html フォールバックが `decodeURIComponent` を再実行して throw する問題 — html 経路の decode を安全化(失敗時は元 href 保持)。(3) 包含確認後の stat/read は `realTarget` に対して行うと明記(check-then-use の窓を縮小)。(4) `resolveEmbedRoot` を純粋部分 `resolveEmbedRootPath()` と VS Code 薄ラッパーに分離し、root 解決を TDD 対象に変更。(5) 埋め込みロジックを専用モジュール `src/embed-images.ts` に分離(カバレッジ計測対象の限定 + 小ファイル規約)。(6) 設定説明の対象範囲文言を修正(ワークスペース外文書は文書ディレクトリ)。
>
> 改訂 4 (2026-07-13): Codex レビュー(4巡目)を反映。`EmbedImagesContext` 型の所有モジュールを `src/utils.ts` に統一(判断 6 の配置一覧と API 節の不整合を解消)。「純粋関数」の表現を「VS Code 非依存・状態を保持しない関数」に訂正(fs/ログに依存するため)。
>
> 改訂 5 (2026-07-13): Codex レビュー(5巡目)を反映。(1) **判断 8 を新設** — raw HTML 経路の `src` 属性値は HTML 文字参照でエンコードされ得るため、専用 decoder で**ちょうど 1 回** decode してから helper へ渡す(`a&amp;b.png` / `file&#58;` / `&#35;` を decode 後に path / scheme / fragment 判定する)。不成立時は従来どおり元の属性スライスを保持する。(2) 判断 5 のスキーム判定に **network-path reference(`//host/...`)= リモート扱いで `null`・無変換・警告なし**、**Windows UNC(`\\server\share\...`)= ローカルパス**の区別と判定順序を明記。(3) 判断 4 の `realTarget` 運用について、realpath → stat → read は **TOCTOU の完全回避ではない**(`statSync` / `readFileSync` がパスを再解決するため残余レースが残る)ことを明記し、保証表現を「窓の最小化」に弱めた。併せて**読み込み後に `Buffer.length` で単体上限・残 budget を再確認**する契約とテストを追加。
>
> 改訂 6 (2026-07-13): レビュー(6巡目)を反映。(1) **判断 8 の独自 decoder subset を撤回** — 5 種の名前付き参照 + 数値参照だけの自前実装はブラウザの HTML 文字参照解決と等価でなく(`&nbsp;` / `&copy;` / `&colon;` 等の 2000 超の名前付き参照を取りこぼす)、raw HTML の `src` 属性値の解釈を誤る。既に transitive dependency として入っている **`entities` パッケージの `decodeHTMLAttribute()`** を直接 import して使う設計に変更し、`package.json` への **direct dependency 追加**をスコープに含めた。(2) 読み込み後サイズ再確認のテスト記述を修正 — 「`maxFileBytes` / `remainingBytes` を stat 済みサイズより小さく注入」では**読み込み前 precheck で落ちるため post-read 判定に到達できない**。`fs.readFileSync` をスタブして「precheck 通過 → 実 Buffer だけが上限超」を再現する手順に差し替えた(production 側の test seam は追加しない)。

## 対応進捗

> 完了した項目にチェックを入れ、末尾に完了日を追記する。次の対象 = 最初の未チェック項目。

- [x] spec 作成+レビュー反映(6巡。`feature/pr-wave1-b-specs`、最終 9df81a7)
- [x] 実装 plan 作成([20260713-03-embed-images.md](../plans/20260713-03-embed-images.md))
- [ ] 実装(plan の手順に従う。`src/embed-images.ts` 分離+`transformInline` 契約拡張)
- [ ] テスト・検証(plan の検証手順。セキュリティ境界の unit test 含む)
- [ ] CHANGELOG 追記+README Options 追記
- [ ] develop マージ(**要ユーザー承認**)
- [ ] [#358](https://github.com/yzane/vscode-markdown-pdf/pull/358) へ返信+クローズ — **md エクスポート不採用の読み替えを明示**([pr-triage-wave1.md](../../pr-triage-wave1.md) フェーズ4)

## 背景・目的

オープンPR棚卸し([pr-triage-wave1.md](../../pr-triage-wave1.md) B-7)で、[#358](https://github.com/yzane/vscode-markdown-pdf/pull/358) を再実装で採用すると決定した。

#358 が実際に追加するのは「Markdown ファイル自体を画像 base64 埋め込み付きでエクスポートする新コマンド」(md 出力)だが、その根底の目的は "one markdown, one file" — **依存ファイルなしの 1 ファイルで共有したい**という要望である。本採用はこれを「HTML 出力への画像インライン化」という形で満たす再解釈であり、md エクスポート自体はスコープ外とする(実装完了時の #358 クローズ返信でこの読み替えを明示する。なお PR 実装には MIME を `image/png` 固定にするバグもあり patch 流用は不可)。

現行の HTML 出力は画像を相対パス(または `file://`)のまま参照するためポータブルではない。base64 インライン化の前例は KaTeX フォント(`buildKatexStyleTag()`)と絵文字(`buildEmojiTag()`)のみで、ドキュメント画像は対象外である。

## 現状

画像参照の書き換えは 2 経路ある([extension.ts](../../../src/extension.ts) / [utils.ts](../../../src/utils.ts) / [markdown-it-sanitize.ts](../../../src/markdown-it-sanitize.ts)):

1. **Markdown image トークン経路**: `convertMarkdownToHtml()` 内で `md.renderer.rules.image` を差し替え、`utils.transformImageHref(href, type, filename)` を適用する。
   - `type === 'html'`: `decodeURIComponent(href)` + 引用符除去(相対パスのまま)。**この decode は無条件であり、不正な `%` シーケンスでは `URIError` を throw する**(現行の潜在バグ。本件で安全化する)。
   - それ以外: `convertImgPath()` で `file://` 絶対 URL 化。
2. **raw HTML 経路**: `installSanitizeRules(md, mode, report, transformBlock?)` の第 4 引数に渡す変換関数で処理する。現行は `type !== 'html' ? (h) => utils.transformHtmlBlock(h, filename) : undefined` であり、**html 出力時は raw HTML 変換自体が注入されない**。さらに重要な制約として、**`transformBlock` は `html_block` レンダラにしか適用されず、`html_inline`(行内の `text <img src="...">` など)は sanitize 結果を直接返す** — つまり現行の非 html 出力でも行内 `<img>` の `src` は `convertImgPath()` されていない(段落単独の `<img>` は `html_block`、行内に文が混在すると `html_inline` になる)。本設計の raw HTML 対応はこの契約拡張(inline への配線)を含む。
   - `transformHtmlBlock()` は `<img>` の `src` を書き換え、非 void 要素の自己終了タグを開閉ペアに正規化する。**`transformImgTag()` は `src` 属性を常に二重引用符付きで再構築する**ため、「src 値を変えなければ原文のまま」は現行実装では成立しない。

補足(呼び出し形): `convertMarkdownToHtml(filename, type, text, ctx, homeDir)` はソース文書の `vscode.Uri` を受け取っていない。呼び出し元 `markdownPdf()` のループには `uri` が在る(本設計で受け渡しを追加する)。

補足(非 html 出力の既存ギャップ): 上記のとおり非 html 出力の行内 `<img>` は現行も未変換であり、一時 HTML が md と同じディレクトリに生成されるため相対参照が偶然解決しているに過ぎない。この既存ギャップの解消(非 html 出力への inline 変換適用)は**挙動変更を伴うため本 spec のスコープ外**とし、別課題として記録する(「関連するが別途扱う課題」参照)。

`buildKatexStyleTag()` には「url スキャン → 拡張子 MIME マップ → 基準ディレクトリ包含ガード → base64 data URI 化」の確立したイディオムがあり、設計を流用する。

## 設計判断

### 判断 1: 設定は `markdown-pdf.embedImages`(boolean、既定 `false`)とする

- 候補: (a) `embedImages` boolean、(b) `imageMode` enum(`"default"` / `"embed"` など)。
- **決定: (a) boolean。** 現時点で必要な状態は「埋め込む / 埋め込まない」の 2 値のみで、第 3 のモードの具体的な需要は確認されていない(YAGNI)。boolean は Settings UI 上のチェックボックスになり最も分かりやすい。
- **必ず opt-in(既定 false)。** 埋め込みは出力を肥大化させ、エンコードコストもかかるため。設定読み取りは `=== true` で境界検証する。

### 判断 2: 埋め込みは HTML 出力時のみ行う

- pdf / png / jpeg では Chromium がローカル画像を `file://` で直接読めるため埋め込みの利用者価値がなく、一時 HTML の肥大化とエンコード時間だけが増える。
- したがって `embedImages: true` でも pdf / png / jpeg 出力の画像処理は現行どおりとし、設定は無視する。README にこの適用範囲を明記する。

### 判断 3: 2 経路の両方を埋め込み対象にする(対象は `img[src]` のみ。raw HTML は block と inline の両方)

Markdown image トークン経路だけを変換すると、raw HTML の `<img src="...">` が相対参照のまま残る。html 出力かつ `embedImages: true` のときに限り、raw HTML 変換パスを有効化する。**raw HTML は `html_block`(段落単独の `<img>`)と `html_inline`(行内の `<img>`)の両トークンに現れるため、`installSanitizeRules()` を inline にも変換関数を適用できる契約に拡張し、embed 時は両方へ配線する**(現行は block のみ — 現状節参照。block だけでは行内 `<img>` が残り「`img[src]` の自己完結」という受け入れ条件を満たせない)。

- `installSanitizeRules()` の拡張は**後方互換**とする: 第 5 引数 `transformInline?` を optional で追加し、既存呼び出し(第 4 引数まで)の挙動は不変。非 html 出力の配線は変更しない(既存ギャップの解消は別課題)。
- inline トークンは開きタグ単体などの断片だが、`transformHtmlBlock()` のスキャナはタグ単位で動作するため断片にもそのまま適用できる。自己終了タグ正規化が inline 断片(embed 有効時のみ)にも及ぶが、非 void 要素の行内自己終了はレンダリング上いずれにせよ不正であり、意図的に受け入れる。
- 対象は Markdown image トークンと raw HTML の **`img` 要素の `src` 属性のみ**。`srcset` 属性、`<picture><source srcset>`、CSS `url(...)` は対象外(やらないこと参照)。本機能の主張は「`img[src]` について自己完結」であり、「あらゆる画像参照の自己完結」ではない。README・受け入れ条件もこの粒度で書く。

### 判断 4: パストラバーサル防御 — 許可 root への realpath 包含 + 通常ファイル判定 + サイズ上限(opt-in・アローリストは補助線)

脅威モデル: 埋め込みは「ブラウザが画像を表示する」を「参照先ファイルのバイト列を共有可能な出力へ複製する」に変える。悪意ある Markdown / raw HTML が `<img src="../../秘密ファイル.png">`、絶対パス、あるいは**画像拡張子を持つシンボリックリンク**で文書外のファイルを出力へ吸い出すリスクがある。また `fs.readFileSync` は上限なしだと巨大ファイル・特殊ファイルで Extension Host をブロックし得る。

防御(1〜2 巡目レビューで確定):

1. **許可 root への包含チェック(主防御)**: 参照を解決した後、`fs.realpathSync()` で実体パス `realTarget` を求め(シンボリックリンク脱出の防止)、許可 root の realpath 配下にあることを**親ディレクトリ成分単位**で検証する(`relative.startsWith('..')` は root 直下の `..cache/image.png` のような正当名まで誤拒否するため使わない):

   ```ts
   const relative = path.relative(realRoot, realTarget);
   const escaped = relative === '..'
     || relative.startsWith('..' + path.sep)
     || path.isAbsolute(relative);
   ```

   許可 root は**文書が属するワークスペースフォルダ**(`vscode.workspace.getWorkspaceFolder(uri)`。マルチルート対応)、文書がワークスペース外の場合は**文書のディレクトリ**とする。root 外の参照は埋め込まず warning ログの上でフォールバックする。
   - トレードオフ: ワークスペース外の共有アセット(例 `~/pictures/logo.png`)は埋め込めなくなる。正当な `../assets/` はワークスペース内なら従来どおり通る。外部参照の解禁は、必要になった時点で明示的な追加設定として別途検討する(今回は実装しない)。
2. **包含確認後のアクセスはすべて `realTarget` に対して行う**: `fs.statSync(realTarget)` / `fs.readFileSync(realTarget)`。解決前パスを確認後に再利用すると、確認と読み取りの間のシンボリックリンク差し替えで検証先と読取先がずれる(check-then-use)。契約として明記し、実装レビューの確認点とする。
   - **保証の範囲(重要)**: これは TOCTOU の**完全回避ではない**。`fs.realpathSync()` が返すのはあくまで**パス文字列**であり、後続の `statSync` / `readFileSync` はそのパスを OS 側で**再解決**する。したがって realpath 後・stat 後・read 前の各時点で `realTarget` 上の構成要素(親ディレクトリを含む)が差し替えられれば、検証済みでない実体を読み得る**残余レースが残る**。ファイルハンドルを開いて `fstat` + fd read を行う(`fs.openSync` → `fs.fstatSync(fd)` → `fs.readSync`)方式ならこの窓をほぼ閉じられるが、本件の脅威モデル(ローカル文書の変換。攻撃者はローカル FS への書き込み権を既に持つ前提が必要)ではコストに見合わないため採らない。**`realTarget` 運用の効果は「窓の最小化」であり、その旨を保証表現として用いる**(「TOCTOU を回避する」とは書かない)。
   - 残余レースの実害は「サイズ上限を超えるファイル / root 外のファイルが読まれ得る」ことであり、後段の**読み込み後再確認**(項 4)がサイズ側の実害を塞ぐ。
3. **通常ファイル判定**: `fs.statSync(realTarget).isFile()` を確認する。ディレクトリ・FIFO 等はフォールバック。
4. **サイズ上限(読み込み前 + 読み込み後の二重確認)**: stat のサイズが**ファイル単体上限**(既定 `EMBED_IMAGE_MAX_BYTES = 10 * 1024 * 1024`。options で注入可能)を超える場合、および変換 1 回あたりの**合計上限**(`EMBED_IMAGES_TOTAL_MAX_BYTES = 100 * 1024 * 1024`)を超過する場合は埋め込まず warning ログの上でフォールバックする。上限は読み込み**前**に stat で判定し、巨大ファイルを読まない。
   - **読み込み後の再確認(必須)**: 項 2 の残余レースにより、stat 時点のサイズと実際に読めたバイト数は一致しない可能性がある。`fs.readFileSync()` の戻り Buffer に対し **`buffer.length` で単体上限(`options.maxFileBytes ?? EMBED_IMAGE_MAX_BYTES`)と残 budget(`options.remainingBytes`)を再確認**し、超過していれば **base64 化せずに `null` + warning** を返す(読んだバイト列は出力に載せない)。budget の消費も行わない。これにより「stat では小さいと見えたファイルが読み取り時に巨大化していた」場合でも、上限超過のデータが出力へ複製されない。
   - data URI 化と `EmbedImageResult.bytes` の報告は、**再確認を通過した `buffer.length`**(stat のサイズではなく実測値)に基づいて行う。
   - 役割分担として記録する: 読み込み**前**の stat 判定は「巨大ファイルを読まない」ための最適化、読み込み**後**の `buffer.length` 判定は「上限を実際に守る」ための保証。
5. **拡張子 → MIME アローリスト**(補助線): 一致しない参照は埋め込まない。
6. **opt-in 既定 off**(補助線): 信頼できない文書を embed 有効で変換しない選択が利用者に残る。README のセキュリティ注記に「embed 有効時、文書が参照する許可 root 内の画像ファイルの内容が出力 HTML に複製される。信頼できない文書では有効にしないこと」を記載する。

補足(SVG): SVG を data URI で `<img src>` に埋めた場合、ブラウザは SVG 2 の secure static/animated モードで処理し、スクリプト・外部参照を無効化するため、**`<img>` コンテキストに限れば**新たなスクリプト実行経路は増えない。ただし出力 HTML から data URI を取り出して単独文書として開けば別であり、この限定を spec 上の前提として明記しておく。

### 判断 5: `file:` URL と非 file ローカルパスで正規化経路を分ける(decode の適用は 1 回だけ、フォールバックも安全に)

`fileURLToPath()` は **URL の percent decoding を自身で行う**。したがって `decodeURIComponent` を先に通すと二重 decode になり、`file:///C:/tmp/a%23.png` のようなエンコード済み `#` を含む URL が「decode で `#` 化 → URL 解釈で fragment 扱い → パス切り詰め(実測で `C:\tmp\a`)」という壊れ方をする。正規化は次の 2 経路に分ける:

- **`file:` URL**: 生の src 文字列をそのまま `new URL()` / `fileURLToPath()` に渡す(`decodeURIComponent` を挟まない)。fragment(`url.hash` 非空)は埋め込み対象外として null。query は `pathname` に含まれないため自然に無視される。`fileURLToPath()` の例外は catch して null + warning。
- **非 file のローカルパス(スキームなし)**: 生文字列の段階で `?` / `#` を分離(fragment 付きは null)→ `decodeURIComponent` を **1 回だけ**適用(URIError は catch して null + warning)→ 引用符除去 → `path.resolve(path.dirname(filename), href)` で解決。

スキーム判定は次の**順序**で行う(先に一致したものを採用する):

1. **Windows のバックスラッシュ UNC(`\\server\share\image.png`)→ ローカルパス**として扱う(埋め込み候補。root 包含チェックの対象になり、通常は root 外として `null` になるが、判定としては local 側)。先頭 2 文字が `\\` の場合を最初に確定させ、次項のネットワークパス判定に食われないようにする。
2. **ネットワークパス参照(protocol-relative / network-path reference。`//cdn.example/image.png`)→ リモート扱い**。HTML 上ではページのスキームを継承する外部参照であり、ローカルファイルではない。**`null` を返して無変換で残し、warning も出さない**(`http:` / `https:` と同じ「意図的な対象外」の扱い。ログを出すと通常運用でノイズになる)。**スラッシュのみを対象とし、前項のバックスラッシュ UNC は含めない。**
3. **明示スキーム**(`http:` / `https:` / `data:` / その他 `scheme:` 形式)→ `null`(無変換で残す)。ここで **Windows のドライブレター(`C:\...` / `C:/...`)を 1 文字スキームと誤判定しない**こと(単一英字 + `:` はドライブレターとして local 側に倒す)。
4. **`file:` URL** → 下記の `file:` 経路。
5. それ以外 → スキームなしのローカルパス経路。

補足: `//cdn.example/image.png` は RFC 3986 の network-path reference であり、ブラウザは**ページのスキームを継承したリモート URL**(`https://cdn.example/image.png`)として解決する。一方 Windows の UNC `\\server\share\image.png` はローカルパスであり、通常のローカル経路(解決 → realpath → 包含判定)に載せる。

- 順序が重要である理由: 手順 1 を手順 2 より先に置かないと、`\\server\share\image.png` を `path.sep` 正規化してから判定する実装で `//server/share/...` に見え、UNC がリモートと誤判定される。逆に手順 2 を落とすと `//cdn.example/image.png` が「スキームなしのローカルパス」として `path.resolve()` され、**プラットフォーム依存でローカルファイルへ解決されうる**(POSIX では `/cdn.example/image.png`)。どちらも本 spec では明示的に禁じる。
- `//cdn.example/image.png` はリモートとして無変換で残るため、生成される自己完結 HTML はこの参照についてはオフラインで表示できない。これは「リモート画像は埋め込まない」既定方針(やらないこと)と一貫した挙動である。

**フォールバック側の安全化(必須)**: embed 不成立時に落ちる先の「現行 html 挙動」は `decodeURIComponent(href)` を**無条件**に呼ぶため、ヘルパーが URIError を catch して null を返しても、**フォールバックが同じ入力で再び throw する**。`transformImageHref()` の html 分岐の decode を安全化し(`try { decodeURIComponent } catch { 元の href を保持 }`)、`img%zz.png` のような入力でも throw せず元参照のまま出力する。これは embed 無効時の現行 html 経路にも効く意図的な堅牢化である(現行は URIError で変換全体が失敗する)。

### 判断 6: 埋め込みロジックは専用モジュール `src/embed-images.ts` に分離する

- 理由 1(カバレッジ計測): `src/utils.ts` は巨大であり、`--include='src/utils.ts'` の 80% では**新規セキュリティ分岐のカバレッジが既存コードに希釈されて検証にならない**。専用モジュールなら `--include='src/embed-images.ts'` で計測対象を新規コードに限定できる。
- 理由 2(規約): 「多数の小さいファイル > 少数の大きいファイル」「関数 50 行未満」のコーディング規約に適合する。前例として `markdown-it-sanitize.ts` / `diagnostics.ts` の分離がある。
- 配置: `IMAGE_MIME`、サイズ定数、`EmbedImageOptions` / `EmbedImageResult` 型、`embedImageAsDataUri()`、`resolveEmbedRootPath()`(判断 7)、`decodeHtmlAttributeValue()`(判断 8)を `src/embed-images.ts` に置く。`vscode` を import しない(unit test 可能性の維持)。`utils.ts` の `transformImageHref()` / `transformHtmlBlock()` は既存の場所のまま、embed-images を import する(utils → embed-images → logger の一方向依存。循環なし)。**`EmbedImagesContext` 型は `transformImageHref()` の引数型であり、その所有モジュールに合わせて `src/utils.ts` に置く**(embed-images 側は `EmbedImageOptions` だけを知り、Context には依存しない)。

### 判断 7: root 解決は VS Code 非依存関数 `resolveEmbedRootPath()` + VS Code 薄ラッパーに分離し、TDD 対象にする

root 解決はセキュリティ境界であり、手動確認任せにしない。VS Code 依存は `getWorkspaceFolder()` の 1 呼び出しだけなので、候補選択と realpath 化を **VS Code 非依存・状態を保持しない関数**に分離する(`fs.realpathSync` とログ出力に依存するため厳密な純粋関数ではない — unit test 可能性の確保が目的):

```ts
// src/embed-images.ts — vscode 非依存
/**
 * Picks the containment root candidate (workspace folder if given, else the
 * document's directory) and resolves it to a real path. Returns undefined
 * when realpath fails — callers must disable embedding for the conversion.
 */
export function resolveEmbedRootPath(
  workspaceFsPath: string | undefined,
  documentFsPath: string,
): string | undefined
```

契約: 候補 = `workspaceFsPath ?? path.dirname(documentFsPath)`。`fs.realpathSync(候補)` を返す。realpath 失敗(不存在等)は `undefined`(throw しない)。

```ts
// src/extension.ts — 薄ラッパー(unit test 対象外)
function resolveEmbedRoot(uri: vscode.Uri): string | undefined {
  return embedImages.resolveEmbedRootPath(
    vscode.workspace.getWorkspaceFolder(uri)?.uri.fsPath,
    uri.fsPath,
  );
}
```

`undefined` の場合はその変換で埋め込みを無効化し、warning ログを 1 回出す。包含チェックの基準が実体化できない状態で埋め込みを続行しない — フォールバックは「埋め込まない」側に倒す。

### 判断 8: raw HTML の `src` 属性値は HTML 文字参照を**ちょうど 1 回** decode してから helper に渡す

`transformHtmlBlock()` / `transformImgTag()` が原文から切り出す `src` 属性値は **HTML のソーステキスト**であり、HTML 文字参照でエンコードされ得る。現行は切り出したスライスをそのまま `convertImgPath()` に渡しており、Markdown image トークン経路(markdown-it が既に文字参照を解決済みの値を渡す)とは**入力の水準が違う**。埋め込みでは値がそのままファイルパス・スキーム・fragment の判定に使われるため、この差を放置すると次のように壊れる:

| 属性のソーステキスト | 実際に意図されている値 | decode しない場合の誤り |
| --- | --- | --- |
| `a&amp;b.png` | ファイル名 `a&b.png` | `a&amp;b.png` を探して不存在 → 埋め込み失敗 |
| `file&#58;///c:/tmp/a.png` | `file:///c:/tmp/a.png` | スキームなしのローカルパスと誤判定 |
| `img&#35;1.png` | ファイル名 `img#1.png` | fragment 付きと誤判定 → 対象外で `null` |

したがって raw HTML 経路では、**スキーム判定・fragment 分離・percent decode のいずれよりも前に**、HTML 文字参照を解決する。

**decoder は自前実装しない(改訂 6)。** 当初は「数値参照 + 事前定義済み名前付き参照 5 種」の最小 subset を自前実装する設計だったが、これは**ブラウザの解釈と等価ではない**。HTML の名前付き文字参照は 2000 種超あり、`&nbsp;`(U+00A0)・`&copy;`(©)・`&colon;`(`:`)・`&sol;`(`/`)などはファイル名やスキーム表記に現れうる。subset では `file&colon;///...` をスキームなしパスと誤判定し、`a&nbsp;b.png` を実ファイル名と一致させられない。「ブラウザが解決する値をそのままパスとして解釈する」という判断 8 の目的に対して、subset は仕様的に不足である。

代わりに、**既に transitive dependency として存在する [`entities`](https://www.npmjs.com/package/entities) パッケージの `decodeHTMLAttribute()` を直接 import する**(`markdown-it` → `entities@4.5.0`。`node_modules/entities/lib/index.d.ts` で export を確認済み)。直接 import する以上、**transitive に頼らず `package.json` の `dependencies` に `entities` を明示的に追加する**(direct dependency 化。バージョンは markdown-it が要求するものと同系列の `^4.5.0`)。

```ts
// src/embed-images.ts — vscode 非依存
import { decodeHTMLAttribute } from 'entities';

/**
 * Decodes HTML character references in a raw attribute value exactly once, so
 * the result can be treated as a path/URL. Delegates to entities'
 * decodeHTMLAttribute, which implements the HTML spec's attribute-context
 * rules for the full named and numeric reference set. Never throws.
 */
export function decodeHtmlAttributeValue(raw: string): string {
  return decodeHTMLAttribute(raw);
}
```

薄いラッパー関数を残す理由: 呼び出し側(`transformImgTag()`)の依存先を `src/embed-images.ts` に一本化し、テストで契約(1 回 decode・throw しない)をこのモジュールの API として固定するため。

契約(`entities` の attribute-context の挙動をそのまま採用する):

- **全ての HTML named / numeric character reference** を、**attribute context のルール**で解決する。すなわち `&amp;` / `&lt;` / `&nbsp;` / `&copy;` / `&colon;` / `&#35;` / `&#x23;` などをブラウザと同じ結果に decode する。
- **属性値特有のセミコロン挙動**: `;` を欠いた**名前付き**参照(legacy 形式)は、直後の文字が英数字または `=` の場合は decode**しない**(HTML 仕様の属性値ルール。`?foo&ampcd=1` のようなクエリ文字列を壊さないため)。それ以外では legacy named 参照も decode される。**数値**参照は `;` を欠いても decode される。この差はこちらで補正せず、`entities` の挙動をそのまま契約とする。
- **解決は 1 パスのみ**。decode 結果を再走査しない(`&amp;amp;` は `&amp;` になり `&` にはならない。`&amp;#35;` は `&#35;` になり `#` にはならない)。二重 decode は `&amp;amp;` を含む正当なファイル名を壊し、`&amp;#35;` を fragment に化けさせるため明示的に禁じる。`decodeHTMLAttribute()` は単一パスなのでこの要件を満たす。
- 未知の名前付き参照(`&unknown;` 等)・不正な数値・範囲外のコードポイントは、`entities` の規定どおり**そのまま残るか置換文字になる**。少なくとも throw はせず、ファイル名として解決できない場合は後段が `null` を返して原文保持に倒れる。
- throw しない。

適用範囲と順序:

- **適用するのは raw HTML 経路(`transformImgTag()` が渡す `src` スライス)だけ**。Markdown image トークン経路(`transformImageHref()`)には適用しない — markdown-it が既に文字参照を解決しているため、再適用すると二重 decode になる。
- 適用位置は embed 用 `srcTransform` の入口、すなわち `embedImageAsDataUri()` を呼ぶ**直前**。`embedImageAsDataUri()` 自身は HTML decode を行わない(**入力は decode 済み**という前提を契約に明記する)。
- 既定(embed 無効)の `convertImgPath` 経路には適用しない。既存の非 html 出力の挙動を変えないため。
- **不成立時は原文保持**: decode 後の値で埋め込みが成立しなかった場合(リモート・root 外・上限超・不存在など)、`srcTransform` は従来どおり `null` を返し、`transformImgTag()` は **decode 前の元の属性スライス(引用符・空白そのまま)を出力に残す**(判断 3 / `string | null` 契約)。decode 結果を出力に書き戻さない — 書き戻すと `&amp;` が `&` になり、HTML として意味の異なる出力になる。埋め込みの成否に関わらず、**埋め込まない `src` は原文と 1 バイトも変わらない**ことを保証する。
- **HTML 文字参照 decode(本判断)と percent decoding(判断 5)は別の層**であり、それぞれの層で 1 回ずつ適用される(文字参照 decode → helper 内で `file:` 経路または percent decode 経路)。層をまたいだ多重解釈をしない。
- 汎用 HTML パーサは導入しない。必要なのは属性値 1 個の文字参照解決だけであり、`entities` の関数 1 本で足りる(既に依存ツリーに存在するため実質的な追加コストはない)。

## スコープ

### やること

- 設定 `markdown-pdf.embedImages`(boolean、既定 `false`)を追加する。
- **`package.json`**: `dependencies` に `entities`(`^4.5.0`)を追加する(判断 8 で直接 import するため、transitive 依存のままにしない)。
- **新規モジュール `src/embed-images.ts`**: MIME マップ・サイズ定数・型・`embedImageAsDataUri()`・`resolveEmbedRootPath()`(判断 6・7)・`decodeHtmlAttributeValue()`(判断 8)。
- **`src/markdown-it-sanitize.ts`**: `installSanitizeRules()` に optional 第 5 引数 `transformInline?` を追加し、`html_inline` レンダラにも変換関数を適用できるようにする(既存呼び出しは無変更で従来挙動)。
- `src/utils.ts`: `transformImageHref()` の embed 対応 + **html 分岐 decode の安全化**、`transformHtmlBlock()` / `transformImgTag()` の `string | null` srcTransform 対応。
- `src/extension.ts`: `convertMarkdownToHtml()` への `uri` 受け渡し、`resolveEmbedRoot()` 薄ラッパー、block/inline 両方への注入分岐、変換単位の合計サイズ追跡。
- unit test + MarkdownIt 統合テスト(下記テスト戦略)。

### やらないこと

- Markdown(.md)形式でのエクスポート(#358 本来のコマンド。クローズ返信で読み替えを明示する)。
- pdf / png / jpeg 出力への埋め込み適用(判断 2)。
- **非 html 出力の `html_inline` への `transformHtmlBlock` 適用**(現行の既存ギャップ。挙動変更を伴うため別課題 — 「関連するが別途扱う課題」参照)。
- リモート画像(http/https)のダウンロード埋め込み(SSRF 等の考慮が別次元。リモート URL は無変換で残す)。
- **`srcset` / `<picture><source>` / CSS `url(...)` の埋め込み**(対象は `img[src]` のみ。README にも明記)。
- ワークスペース外ファイルの埋め込み許可設定(判断 4 のトレードオフ参照)。
- fragment(`#...`)付き参照の埋め込み(SVG スプライトの `#symbol` は data URI 化で意味が失われるため、フォールバックする)。
- front-matter からの `embedImages` 上書き。
- README / CHANGELOG 更新は次期リリース作業で一括反映(記載要件は本 spec に列挙)。
- GitHub への返信・PR クローズ操作(実装完了後に別途実施)。

## アーキテクチャ

### 設定スキーマ(`package.json`)

```jsonc
"markdown-pdf.embedImages": {
  "type": "boolean",
  "default": false,
  "markdownDescription": "Embed local images referenced by Markdown image syntax and raw HTML img[src] as base64 data URIs in HTML output, producing a single self-contained file. Applies to HTML export only. Only files inside the containing workspace folder (or the document's directory when the document is opened outside a workspace) are embedded; other references fall back to the original path. Note: enabling this copies the bytes of referenced image files into the output — do not enable for untrusted documents."
}
```

### `src/embed-images.ts`(新規モジュール。`vscode` 非依存)

```ts
import { decodeHTMLAttribute } from 'entities';   // direct dependency (package.json に追加)

const IMAGE_MIME: Record<string, string> = {
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.gif': 'image/gif', '.svg': 'image/svg+xml', '.webp': 'image/webp',
  '.bmp': 'image/bmp', '.avif': 'image/avif', '.ico': 'image/x-icon',
};

export const EMBED_IMAGE_MAX_BYTES = 10 * 1024 * 1024;
export const EMBED_IMAGES_TOTAL_MAX_BYTES = 100 * 1024 * 1024;

export interface EmbedImageOptions {
  /** Realpath of the containment root (from resolveEmbedRootPath). */
  allowedRoot: string;
  /** Remaining conversion-wide byte budget. */
  remainingBytes: number;
  /** Per-file byte cap; defaults to EMBED_IMAGE_MAX_BYTES. Injectable for tests. */
  maxFileBytes?: number;
}

export interface EmbedImageResult {
  dataUri: string;
  bytes: number;
}

export function embedImageAsDataUri(
  src: string,
  filename: string,
  options: EmbedImageOptions,
): EmbedImageResult | null

export function resolveEmbedRootPath(
  workspaceFsPath: string | undefined,
  documentFsPath: string,
): string | undefined

/**
 * Decodes HTML character references in a raw HTML attribute slice exactly once,
 * delegating to entities' decodeHTMLAttribute (full named + numeric reference
 * set, attribute-context semicolon rules). Never throws. Used only for the raw
 * HTML img[src] path.
 */
export function decodeHtmlAttributeValue(raw: string): string
```

`embedImageAsDataUri` の契約(順序も含めて規定。判断 5 の 2 経路):

1. スキーム判定(**呼び出し側で判断 8 の decode を済ませた src** に対して。判断 5 の順序に従う): バックスラッシュ UNC → local;`//host/...` のネットワークパス参照 → **`null`(無変換・warning なし)**;`http:` / `https:` / `data:` 等の明示スキーム → `null`(Windows ドライブレターは除外);`file:` → 次項;それ以外 → 項 3。
2. **`file:` URL の場合**: 生文字列を `new URL()` で解釈し、`hash` 非空なら `null`(fragment)。`fileURLToPath()` に**そのまま**渡す(**`decodeURIComponent` を挟まない**)。例外は catch して `null` + warning。
3. **スキームなしのローカルパスの場合**: 生文字列で `?` / `#` を分離(fragment 付きは `null`、query は除去)→ `decodeURIComponent` を 1 回適用(**URIError は catch して `null`** + warning)→ 引用符除去 → `path.resolve(path.dirname(filename), href)` で解決。
4. 拡張子(小文字化)が `IMAGE_MIME` にない → `null`(意図的な仕様のためログしない)。
5. `const realTarget = fs.realpathSync(解決パス)`(失敗は `null` + warning)。判断 4 の**親成分単位の判定式**で `options.allowedRoot` への包含を検証。脱出は `null` + warning。
6. **以降のファイルアクセスはすべて `realTarget` に対して行う**: `fs.statSync(realTarget).isFile()` でなければ `null` + warning。サイズが `options.maxFileBytes ?? EMBED_IMAGE_MAX_BYTES` 超、または `options.remainingBytes` 超なら `null` + warning(読み込み前に判定)。
7. `fs.readFileSync(realTarget)` で読む。**読み込み後に `buffer.length` で単体上限と `options.remainingBytes` を再確認**し(判断 4 項 4)、超過していれば base64 化せず `null` + warning。問題なければ `{ dataUri: 'data:<mime>;base64,<...>', bytes: buffer.length }` を返す(`bytes` は **stat のサイズではなく実読み込みバイト数**)。読み込み失敗は warning + `null`。
8. **全経路で throw しない。**

`decodeHtmlAttributeValue` の契約: 判断 8 のとおり。`entities` の `decodeHTMLAttribute()` に委譲し、**全ての HTML named / numeric character reference** を **attribute context のルール**で**ちょうど 1 回** decode する(`&amp;` / `&nbsp;` / `&copy;` / `&colon;` / `&#35;` / `&#x23;` 等)。`;` を欠いた legacy named 参照は直後が英数字または `=` のとき decode されない(属性値ルール)。数値参照は `;` 欠落でも decode される。decode 結果を再走査しない(`&amp;amp;` → `&amp;`)。未知参照(`&unknown;`)は据え置き。throw しない。空文字は空文字。

`resolveEmbedRootPath` の契約: 判断 7 のとおり(候補選択 → realpath、失敗は `undefined`、throw しない)。

### `installSanitizeRules()` の契約拡張(`src/markdown-it-sanitize.ts`)

```ts
export function installSanitizeRules(
  md: MarkdownIt,
  mode: SanitizeMode,
  report: SanitizeReport,
  transformBlock?: (html: string) => string,
  transformInline?: (html: string) => string,
): void
```

- `html_block` は従来どおり `transformBlock` を適用。`html_inline` は sanitize 後に **`transformInline` があれば適用**する(なければ従来どおり素通し)。
- 第 5 引数は optional のため、既存呼び出し(extension.ts の非 html 分岐・既存テスト)は無変更で従来挙動。

### `transformImageHref()` の拡張と decode 安全化(`src/utils.ts`)

```ts
export interface EmbedImagesContext {
  allowedRoot: string;                    // realpath 済み(resolveEmbedRootPath の戻り値)
  consumeBudget(bytes: number): boolean;  // 実装は extension.ts 側クロージャ
  remainingBytes(): number;
}

export function transformImageHref(
  href: string,
  type: string,
  filename: string,
  embed?: EmbedImagesContext,
): string
```

- `type === 'html'` の decode を安全化する(判断 5): `try { decodeURIComponent(href) } catch { href をそのまま使う }` + 引用符除去。**embed の有無に関わらず適用**(現行の URIError throw の堅牢化)。
- `embed` 指定時: `embedImageAsDataUri(href, filename, { allowedRoot, remainingBytes: embed.remainingBytes() })` を試み、成功したら `embed.consumeBudget(result.bytes)` を呼んで `dataUri` を返す。`null` なら上記の安全な decode 結果へフォールバック。
- 第 4 引数省略時は(decode 安全化を除き)現行挙動。

### `transformHtmlBlock()` の src 変換注入(`src/utils.ts`)

```ts
export function transformHtmlBlock(
  html: string,
  filename: string,
  srcTransform?: (src: string, filename: string) => string | null,
): string
```

- `srcTransform` 省略時は現行どおり `convertImgPath`(常に string のため既存挙動不変)。
- **`srcTransform` に渡す `src` は、判断 8 の `decodeHtmlAttributeValue()` を 1 回適用した値**とする(属性スライスの生テキストではない)。decode は `transformImgTag()` 側で行い、`srcTransform` の実装(= embed 経路)は decode 済み文字列だけを扱う。
  - 既存挙動との関係: `srcTransform` 省略時の `convertImgPath` 経路は**従来どおり生スライスを渡す**(decode を挟まない)。decode の導入は `srcTransform` 指定時(embed 経路)に限定し、既存の非 html 出力の変換結果を変えない。
- `srcTransform` が **`null` を返した場合、`transformImgTag()` は `src` 属性の元スライス(decode 前の原文・引用符・空白そのまま)を出力に残す**(値の再構築をしない)。decode 済み文字列を書き戻さない。

### `uri` の受け渡しと注入分岐(`src/extension.ts`)

- `convertMarkdownToHtml(mdfilename, type, text, uri, ctx, homeDir)` — 呼び出し元 `markdownPdf()` のループに在る `uri` を引数追加で渡す。
- 注入分岐と合計サイズ追跡:

```ts
const embedEnabled = type === 'html'
  && (vscode.workspace.getConfiguration('markdown-pdf')['embedImages'] === true);
const embedRoot = embedEnabled ? resolveEmbedRoot(uri) : undefined;
// embedRoot === undefined -> embedding disabled (warned once)
let embedRemaining = embedImages.EMBED_IMAGES_TOTAL_MAX_BYTES;  // conversion-scoped budget
const embedSrcTransform = /* (src, fn) => embedImageAsDataUri(...) 成功時 budget 消費 + dataUri / 不成立時 null */;

installSanitizeRules(
  md, sanitizeMode, sanitizeReport,
  type !== 'html'
    ? (h) => utils.transformHtmlBlock(h, filename)                       // 現行(block のみ)
    : embedRoot !== undefined
      ? (h) => utils.transformHtmlBlock(h, filename, embedSrcTransform)  // block
      : undefined,
  type === 'html' && embedRoot !== undefined
    ? (h) => utils.transformHtmlBlock(h, filename, embedSrcTransform)    // inline(新設)
    : undefined,
);
```

- 合計サイズの追跡は**変換 1 回のスコープのクロージャ変数**で行う(embed-images モジュールは per-file の、変換をまたぐ状態を保持しない関数のまま保つ)。image トークン経路・raw HTML(block/inline)経路が同じ budget クロージャを共有する。

## エラーハンドリング

- 個々の画像の埋め込み不成立(root 外・サイズ超過・非通常ファイル・decode/URL 解釈失敗・読み込み失敗)は該当画像のみフォールバックし、export 全体は継続する。`logWarn` に対象(可能ならパス)付きで記録する。未知拡張子・リモート URL・fragment 付きは意図的な対象外のためログしない。
- **フォールバック自体が throw しない**(判断 5 の decode 安全化。`transformImageHref()` まで通したテストで固定する)。
- `resolveEmbedRoot()` の失敗はその変換全体の埋め込み無効化(warning 1 回)。export は継続する。
- ヘルパーは throw しない。予期しない例外は既存の `convertMarkdownToHtml()` の catch(`reportError`)が最終防衛線となる。

## テスト戦略

### 自動テスト

- `test/unit/embed-image.test.ts`(新規): `embedImageAsDataUri` / `resolveEmbedRootPath`
  - **MIME マップ全件の table-driven test**(png / jpg / jpeg / gif / svg / webp / bmp / avif / ico)。
  - `http://` / `https://` / `data:` URL → null。未知拡張子・拡張子なし → null。不存在 → null(throw しない)。
  - **不正 `%` シーケンス(`img%zz.png`)→ null(URIError を漏らさない)**。
  - **Windows ドライブパス・UNC パスがスキーム誤判定されない**(Windows 実行時)。
  - **`file:` URL は decode を挟まず変換される**(`file:///...%23...png` → `#` 入りファイル名。回帰テスト)。fragment 付き `file:` URL → null。
  - **非 file パスの `%23` ファイル名が壊れない**(fragment 分離は decode 前)。query 付きは除去して解決。**fragment 付き(`sprite.svg#icon`)→ null**。
  - 相対パスの `filename` 基準解決、大文字拡張子 `.PNG`。
  - **root 外参照 → null**。**root 直下の `..cache/image.png` は通る**(親成分単位テスト。実ファイルを作って成功側を確認)。
  - **root 外実体を指すシンボリックリンク → null**(symlink 作成不可の環境では skip 可)。
  - **ディレクトリ参照 → null**。**サイズ上限**(`maxFileBytes` 注入で単体上限超 → null、`remainingBytes` 不足 → null)。
  - **ネットワークパス参照 `//cdn.example/image.png` → null**(リモート扱い。`logWarn` スタブが**呼ばれない**ことまで確認する — 「無変換 + 警告なし」を固定する)。**Windows のバックスラッシュ UNC `\\server\share\image.png` は local 経路に入る**(ネットワークパス判定に食われない。Windows 実行時は root 外として null になる経路で、スキーム判定ではなく包含チェックで落ちることを確認)。
  - **読み込み後の再確認**(判断 4 項 4)。**注意: 上限を stat 済みサイズより小さく注入するだけでは読み込み前 precheck で落ちるため、post-read 判定には到達しない**。「precheck は通るが実 Buffer だけが上限超」を作るには、`node:test` の `mock.method()` 等で **`fs.readFileSync` をスタブ**し、stat 済みサイズより大きい Buffer を返させる(= stat 後・read 時にファイルが増大した状況の再現)。production 側に test seam は追加しない — スタブ対象はあくまで `node:fs` の関数である。次の 2 ケースを**別々に**固定する:
    1. **単体上限**: `remainingBytes` は十分大きく、`options.maxFileBytes` だけを超える Buffer を返させる → `null` + warning、`consumeBudget` 相当の budget 消費なし。
    2. **残 budget**: `maxFileBytes` は十分大きく、`options.remainingBytes` だけを超える Buffer を返させる → `null` + warning、budget 消費なし。
    いずれも読み込み前 stat 判定だけの実装では通らない(precheck を通過してしまうため)ことが RED の根拠になる。`mock.restoreAll()` でスタブを確実に戻す。
  - 成功ケースで返る `bytes` が **stat のサイズではなく実読み込みバイト数**であることも、同じスタブ手法(stat サイズと異なる長さの Buffer を返す)で確認する。
  - **`resolveEmbedRootPath`**: workspace パス指定 → その realpath;未指定 → 文書ディレクトリの realpath;**候補が不存在(realpath 失敗)→ undefined、throw しない**。
- 既存 transform 系テストに追加(`src/utils.ts` 側):
  - `transformImageHref`: embed 指定 + html でローカル画像 → data URI + `consumeBudget(bytes)` 呼び出し;リモート URL / 埋め込み不能 → decoded フォールバック;**`img%zz.png` + embed 指定で throw せず元 href が返る(フォールバック再 throw の回帰テスト)**;embed なしでも `img%zz.png` が throw しない(decode 安全化);第 4 引数省略で現行挙動(既存テスト無修正)。
  - `transformHtmlBlock`: `srcTransform` が string → 置換 / **null → `src` 属性の元スライス保持**(引用符・空白保存);省略時は現行挙動;comment / `<script>` / `<style>` / `<textarea>` 内は不変。
  - **判断 8(HTML 文字参照 decode)**: `srcTransform` に記録スタブを渡し、**受け取る `src` が decode 済みであること**を固定する — `<img src="a&amp;b.png">` → `a&b.png`、`<img src="file&#58;///C:/x.png">` → `file:///C:/x.png`(スキーム判定へ回る)、`<img src="sprite.svg&#35;icon">` → `sprite.svg#icon`(fragment 判定へ回る)。**decode は 1 回だけ**: `<img src="a&amp;amp;b.png">` → `a&amp;b.png`(`a&b.png` にならない)。未知の参照(`&unknown;`)はそのまま渡る。
  - **原文保持(失敗側)**: 上記いずれのケースでも `srcTransform` が `null` を返したとき、出力の `src` 属性が**入力の生スライスと完全一致**する(`a&amp;b.png` が `a&b.png` に書き換わらない)。
  - `decodeHtmlAttributeValue` 単体(`entities` 委譲の契約確認):
    - 数値参照 10 進 / 16 進(`&#35;` / `&#x23;` → `#`、16 進は大文字小文字を問わない)。
    - 事前定義済み名前付き参照(`&amp;` / `&lt;` / `&gt;` / `&quot;` / `&apos;`)。
    - **subset では取りこぼしていた名前付き参照**が decode されること: `&nbsp;` → U+00A0、`&copy;` → `©`、`&colon;` → `:`(`file&colon;///c:/x.png` → `file:///c:/x.png`)。**これが独自 subset 撤回の回帰テストになる**。
    - **attribute context のセミコロン挙動**: `;` を欠いた legacy named 参照は直後が英数字 / `=` のとき decode されない(例 `a?x=1&ampcd=2` が壊れない)。数値参照は `;` 欠落でも decode される。
    - **1 回だけ decode**: `&amp;amp;` → `&amp;`(`&` にならない)、`&amp;#35;` → `&#35;`(`#` にならない)。
    - 未知参照(`&unknown;`)は据え置き。空文字は空文字。throw しない。
- **MarkdownIt 統合テスト**(`installSanitizeRules` の block/inline 配線。既存 sanitize テストのファイルに追加):
  - 段落単独の `<img src="a.png">`(= `html_block`)と行内の `text <img src="b.png"> text`(= `html_inline`)を含む Markdown をレンダリングし、**両方の `src` が変換される**ことを固定する(transform 関数に置換スタブを注入)。
  - `transformInline` 未指定時は inline が従来どおり素通し(既存呼び出しの後方互換)。
- 既存回帰: `npm run test:unit` / `npm run check` / `npm run build`。

### 手動確認(開発用 Extension Host)

- **段落単独の `<img>` と行内の `<img>` の両方**+ Markdown 画像(相対・絶対・`file://`・リモート混在)を含む文書を `embedImages: true` で HTML export し、許可 root 内のローカル画像がすべて `data:` URI になり、単一ファイルを移動しても表示されること。
- ワークスペース外の画像参照がフォールバックされ warning が出ること。**マルチルート**で文書の属するフォルダが root になること。**ワークスペース外文書**で文書ディレクトリが root になること。
- `embedImages: false` / 未設定で現行と同一出力(回帰)。`embedImages: true` のまま PDF export が成功する(設定無視)。
- 不存在画像・不正 `%` 参照を含めても export が完了し、warning が出ること。
- **raw HTML で `<img src="a&amp;b.png">` と実ファイル `a&b.png` を用意し、埋め込みが成功すること**(文字参照 decode の実地確認)。埋め込めないケースでは属性が原文のまま残ること。
- **`<img src="//cdn.example/logo.png">` が無変換で残り、警告が出ないこと**(リモート扱い)。
- **HTML 文字参照入りの raw `<img>`**: 実ファイル `a&b.png` を `<img src="a&amp;b.png">` で参照した文書が **data URI 化される**こと(decode されず取りこぼされない)。埋め込めないケース(root 外など)では出力の `src` が `a&amp;b.png` の**まま**であること。
- **ネットワークパス参照**: `<img src="//cdn.example/image.png">` が無変換で残り、**warning が出ない**こと(export は成功)。

## 関連するが別途扱う課題

### 非 html 出力の `html_inline` 未変換(既存ギャップ)

現行の pdf/png/jpeg 出力は行内 raw `<img>` の `src` を `convertImgPath()` していない(現状節)。一時 HTML が md と同ディレクトリに生成されるため通常は偶然動作するが、`outputDirectory` 設定によっては壊れるケースがあり得る。`installSanitizeRules()` の inline 拡張(本件)によりインフラは整うが、非 html 出力への適用は既存挙動の変更となるため、必要性を確認した上で別 spec とする。

## README / CHANGELOG 記載要件(次期リリース時)

- Options に `markdown-pdf.embedImages`: 目的(`img[src]` の自己完結 HTML)、適用範囲(HTML 出力のみ / `srcset`・CSS `url()` は対象外)、**埋め込み対象は「文書が属するワークスペースフォルダ内(ワークスペース外で開いた文書は文書ディレクトリ内)」のファイルのみ**、サイズ上限(単体 10MB・合計 100MB)、リモート URL は対象外、セキュリティ注記。
- CHANGELOG の `### Changes` に追加し、#358 を参照する。
- #358 クローズ返信には「md エクスポートではなく自己完結 HTML で要望の目的を満たした」旨の読み替え説明を含める(棚卸し B-7 の要件)。

## 受け入れ条件

- `embedImages: true` + HTML export で、Markdown image トークン・raw HTML `img[src]`(**`html_block` と `html_inline` の両方**)の許可 root 内ローカル画像が data URI 化される(`srcset`・CSS `url()` は対象外であることが文書化されている)。
- block/inline 両トークンの変換が MarkdownIt 統合テストで固定されている。`transformInline` 未指定時の後方互換もテストされている。
- 許可 root 外・シンボリックリンク脱出・非通常ファイル・サイズ超過・decode/URL 解釈失敗・リモート URL・未知拡張子・fragment 付きは埋め込まれず、export は継続する。**フォールバックを含めて throw しない**(`transformImageHref()` まで通した回帰テストで固定)。
- 包含確認後の stat/read が `realTarget` に対して行われる(契約 + 実装レビュー確認点)。**これは TOCTOU の完全回避ではなく窓の最小化である**ことが spec 上で明示され、残余レースが記録されている。サイズ側の実害は**読み込み後の `buffer.length` 再確認**で塞がれ、unit test で固定されている(`bytes` は実読み込みバイト数)。
- **raw HTML の `src` 属性値が `decodeHtmlAttributeValue()`(= `entities` の `decodeHTMLAttribute()`)でちょうど 1 回 decode されてから helper に渡る**(`a&amp;b.png` → `a&b.png`、`file&#58;` → スキーム判定、`&#35;` → fragment 判定)。**全 named / numeric 参照が attribute context ルールで解決される**(`&nbsp;` / `&copy;` / `&colon;` を含む)ことと、`&amp;amp;` が 1 回だけ decode されること・未知参照が据え置かれることが unit test で固定されている。埋め込み不成立時は **decode 前の元スライスが原文のまま**出力される。
- `package.json` の `dependencies` に `entities` が直接依存として追加されている(transitive 依存への暗黙依存がない)。
- **ネットワークパス参照 `//cdn.example/image.png` はリモート扱いで `null`・無変換・warning なし**、**Windows のバックスラッシュ UNC はローカル経路**として判定される(判定順序込みで unit test で固定)。
- `resolveEmbedRootPath()` の候補選択と realpath 失敗(→ undefined)が unit test で固定されている。
- raw HTML 経路で埋め込み不能な `<img>` の `src` 属性が原文のまま保持される。
- `embedImages` 無効時と pdf/png/jpeg 出力では出力が現行と一致する(既存テスト無修正で通過。ただし html 経路の decode 安全化による「URIError で失敗しなくなる」変更は意図的)。
- `npm run test:unit` / `npm run check` / `npm run build` が成功し、**`src/embed-images.ts` 単独の c8 計測(`--include='src/embed-images.ts'`)で branch/line 80% 以上**を満たす。

## Spec self-review

- プレースホルダーはない。
- 3 巡目 Critical を反映: `installSanitizeRules()` が `html_inline` に変換関数を適用しない現行事実(markdown-it-sanitize.ts で確認)を現状節に訂正し、optional `transformInline` の後方互換拡張・block/inline 両方の統合テスト・受け入れ条件を追加した。非 html 出力の既存ギャップは挙動変更を伴うため意図的にスコープ外とし、別課題として記録した。
- フォールバック再 throw(High)を反映: html 分岐の decode 安全化を embed の有無に関わらず適用し、`transformImageHref()` まで通した `img%zz.png` の回帰テストを必須にした。現行の URIError throw を直す挙動変更であることを明記した。
- check-then-use(High)を反映: `realTarget` を保持して stat/read に使うことを契約 6・7 と受け入れ条件に明記した。
- root 解決の TDD 化(High)を反映: `resolveEmbedRootPath()`(VS Code 非依存)+ `resolveEmbedRoot()`(薄ラッパー)に分離し、workspace 選択・文書ディレクトリ選択・realpath 失敗の unit test を必須にした。
- 専用モジュール分離(Medium)を反映: `src/embed-images.ts` に新規ロジックを集約し、c8 の `--include` を新規コードに限定した(小ファイル規約にも適合)。
- 設定説明の対象範囲文言(Medium)を「workspace folder 内、ワークスペース外文書は文書ディレクトリ内」に修正した。
- (改訂 5)raw HTML 属性値の HTML 文字参照(判断 8)を新設: 1 回 decode してから helper に渡す契約(当時は独自 subset decoder。**改訂 6 で `entities` 委譲に差し替え済み**)、decode 後に path / scheme / fragment を判定する例(`a&amp;b.png` / `file&#58;` / `&#35;`)、失敗時の元スライス保持、二重 decode 禁止を明記し、成功・原文保持の両側をテストに落とした。Markdown image トークン経路には適用しない(二重 decode 回避)ことも記録した。
- (改訂 5)スキーム判定の順序を明文化し、network-path reference(`//host/...`)をリモート扱い(`null`・無変換・警告なし)として追加、Windows バックスラッシュ UNC を local 側に留めた。判定順序をテストで固定する。
- (改訂 6)判断 8 の独自 decoder subset を撤回し、transitive dependency として既に存在する `entities` の `decodeHTMLAttribute()` へ委譲する設計に変更した。直接 import するため `package.json` の direct dependency 追加をスコープに含め、`&nbsp;` / `&copy;` / `&colon;` の decode・attribute context のセミコロン挙動・`&amp;amp;` の 1 回 decode・未知参照据え置きをテストに落とした。既存の `a&amp;b.png` / `file&#58;` / `&#35;` の例と、埋め込み不成立時の raw スライス保持は変更していない。
- (改訂 6)読み込み後サイズ再確認のテスト記述を修正した。「上限を stat 済みサイズより小さく注入」では読み込み前 precheck で落ちて post-read 判定に到達しないため、`node:test` の `mock.method()` で `fs.readFileSync` をスタブして「precheck 通過 + 実 Buffer だけ上限超」を作る手順に置き換え、単体上限と残 budget を別ケースに分離した(production 側の test seam は追加しない)。
- (改訂 5)`realTarget` 運用の保証を「TOCTOU 回避」から「窓の最小化」に弱め、残余レース(パス文字列の再解決)と、fd ベース(`openSync`/`fstatSync`/`readSync`)を採らない理由を記録した。サイズ側の実害は読み込み後の `buffer.length` 再確認で塞ぐ契約とテストを追加した。
