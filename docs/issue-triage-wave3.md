# オープンIssue棚卸し — Wave 3(2026-12-31)

[Wave 1](issue-triage-wave1.md)(58件)と [Wave 2](issue-triage-wave2.md)(208件)の後に届いた GitHub issue の、検証付き棚卸し。姉妹文書は [pr-triage-wave2.md](pr-triage-wave2.md)(同じ時期の PR)。

- 英語の返信ブロックは GitHub に投稿するための本文。
- 「和訳(確認用)」は投稿前に意味を確認するための参考訳(投稿はしない)。
- 返信本文はコードフェンスで囲み、生 Markdown としてコピーできるようにしている。
- 返信案は、今クローズを提案するものにだけ付けた。open のまま残す issue には返信しない。

**締め日:** Wave 2 が open issue を取得した **2026-07-13**(最大 [#441](https://github.com/yzane/vscode-markdown-pdf/issues/441))。それより後の [#442](https://github.com/yzane/vscode-markdown-pdf/issues/442)〜[#473](https://github.com/yzane/vscode-markdown-pdf/issues/473) のうち issue 16件を対象にした。棚卸し済みの issue は、2026-06-24(Wave 1 の作成日)以降のコメントをすべて読み直した。取得日は 2026-12-31。

**基準:** リリース版 **v2.2.0**(`master` = `37bee5a`)と、ローカルの `develop`(`c469f21`)。以下の「実測」は、両方のソースを Windows 11 / Chrome 159 で動かした結果である。

**未クローズの14件の内訳:** 返信付きでクローズ **2** / 要判断 **1** / 残すバックログ **7** / 修正済み・リリース待ち **4**。即クローズ(A)と解消見込み(D)に当たるものはない。クローズ済みの2件([#443](https://github.com/yzane/vscode-markdown-pdf/issues/443) [#467](https://github.com/yzane/vscode-markdown-pdf/issues/467))は対応不要。

| 区分 | 件数 | issue |
|---|---|---|
| **B. 返信付きでクローズ** | 2 | [#447](https://github.com/yzane/vscode-markdown-pdf/issues/447) [#460](https://github.com/yzane/vscode-markdown-pdf/issues/460) |
| **C. 要判断** | 1 | [#468](https://github.com/yzane/vscode-markdown-pdf/issues/468) |
| **E. 残すバックログ** | 7 | [#442](https://github.com/yzane/vscode-markdown-pdf/issues/442) [#471](https://github.com/yzane/vscode-markdown-pdf/issues/471) [#455](https://github.com/yzane/vscode-markdown-pdf/issues/455) [#446](https://github.com/yzane/vscode-markdown-pdf/issues/446) [#472](https://github.com/yzane/vscode-markdown-pdf/issues/472) [#448](https://github.com/yzane/vscode-markdown-pdf/issues/448) [#461](https://github.com/yzane/vscode-markdown-pdf/issues/461) |
| **F. 修正済み・リリース待ち** | 4 | [#456](https://github.com/yzane/vscode-markdown-pdf/issues/456) [#473](https://github.com/yzane/vscode-markdown-pdf/issues/473) [#451](https://github.com/yzane/vscode-markdown-pdf/issues/451) [#445](https://github.com/yzane/vscode-markdown-pdf/issues/445) |

open issue 134件は、これで Wave 1〜3 のどれかにすべて載った(記録漏れなし)。

## 対応進捗

> 対応を実行したらチェックを入れ、末尾に完了日を追記する。返信の投稿とクローズはユーザーが行う。分類は提案であり、実行前に1件ずつ確認する。

### フェーズ1: 返信付きクローズ(B・2件)

- [x] [#447](https://github.com/yzane/vscode-markdown-pdf/issues/447) — [#90](https://github.com/yzane/vscode-markdown-pdf/issues/90) の重複として返信投稿・クローズ済み(2026-12-31)
- [x] [#460](https://github.com/yzane/vscode-markdown-pdf/issues/460) — [#109](https://github.com/yzane/vscode-markdown-pdf/issues/109) の重複として返信投稿・クローズ済み(2026-12-31)
- [x] [#378](https://github.com/yzane/vscode-markdown-pdf/issues/378)(Wave 2 の issue。2026-12-31 に追加) — [#109](https://github.com/yzane/vscode-markdown-pdf/issues/109) の重複として返信投稿・クローズ済み(2026-12-31)

### フェーズ2: 要判断(C・1件)

- [ ] [#468](https://github.com/yzane/vscode-markdown-pdf/issues/468) — プレビュー画面を採用するかは保留のまま、open で残す(2026-12-31 決定。[#469](pr-triage-wave2.md) も同じ)

### フェーズ3: リリース後(F・4件)

- [x] [#473](https://github.com/yzane/vscode-markdown-pdf/issues/473) — クローズ(返信は 2026-12-30 投稿済み) (2027-01-01 クローズ確認済み)
- [x] [#451](https://github.com/yzane/vscode-markdown-pdf/issues/451) — 返信してクローズ(文面は Wave 2 の [F-1](issue-triage-wave2.md#sec-f)) (2027-01-01 返信・クローズ確認済み)
- [x] [#445](https://github.com/yzane/vscode-markdown-pdf/issues/445) — 返信してクローズ(文面は下の [F](#sec-445)) (2027-01-01 返信・クローズ確認済み)
- [x] [#456](https://github.com/yzane/vscode-markdown-pdf/issues/456) — 返信してクローズ(文面は下の [F](#sec-456)) (2027-01-01 返信・クローズ確認済み)
- [x] [#90](https://github.com/yzane/vscode-markdown-pdf/issues/90)(以前からの issue) — 返信してクローズ(文面は下の[メモ](#sec-90)) (2027-01-01 返信・クローズ確認済み)

### 対応不要(E・7件)

バックログとして open のまま残す。実装の順番は末尾の「次に着手する候補」を参照。

---

## B. 返信付きでクローズ(2件・重複統合)

#### [#447](https://github.com/yzane/vscode-markdown-pdf/issues/447) — 添付フォルダの場所を設定したい(Azure DevOps Wiki)→ [#90](https://github.com/yzane/vscode-markdown-pdf/issues/90)

> 検証: Azure DevOps Wiki は画像を `/.attachments/...` と、ルートからのパスで書く。今は `/` で始まるパスをファイルシステムのルートから探すため、画像が見つからない(実測: `C:/repo/docs/x.md` の `/.attachments/a.png` は `file:///C:/.attachments/a.png` になる)。ワークスペースのルートから探すようにする [#90](https://github.com/yzane/vscode-markdown-pdf/issues/90)(👍4)で、Wiki のルートを VS Code で開いている場合は解決する。Wiki がワークスペースの下のフォルダにある場合は解決しない。フォルダの場所を指定する設定は、要望が1件のため提案しない。
>
> [#90](https://github.com/yzane/vscode-markdown-pdf/issues/90) を実装するときの注意: macOS と Linux では `/home/...` のような絶対パスの画像が今は表示できるため、それを壊さない順番で探す。

````markdown
Thank you for the request. The paths in your files start with `/` (`/.attachments/...`), and #90 already asks for such paths to be resolved from the workspace folder. I am closing this issue as a duplicate of #90. Please follow #90 for updates.
````

和訳(確認用): 「ご要望ありがとうございます。お使いのファイルのパスは `/` で始まっています(`/.attachments/...`)。このようなパスをワークスペースのフォルダから解決してほしいという要望は、すでに #90 にあります。#90 の重複としてクローズします。今後の状況は #90 をご覧ください。」

#### [#460](https://github.com/yzane/vscode-markdown-pdf/issues/460) — PDF にしおり(アウトライン)を付けたい → [#109](https://github.com/yzane/vscode-markdown-pdf/issues/109)

> 検証: [#109](https://github.com/yzane/vscode-markdown-pdf/issues/109)(👍13)、[#378](https://github.com/yzane/vscode-markdown-pdf/issues/378)(👍3)と同じ要望。Wave 2 では同じ内容の [#391](https://github.com/yzane/vscode-markdown-pdf/issues/391) を [#109](https://github.com/yzane/vscode-markdown-pdf/issues/109) の重複としてクローズした。報告者の変更(`outline: true` を足す)は正しく、実測でも、足す前の PDF に `/Outlines` はなく、足すと見出し3つのしおりができた。PR は [#453](https://github.com/yzane/vscode-markdown-pdf/pull/453) と [#454](https://github.com/yzane/vscode-markdown-pdf/pull/454) の2つがある([PR の棚卸し](pr-triage-wave2.md))。

````markdown
Thank you for the suggestion and for finding the change that is needed. This is the same request as #109, so I am closing this issue as a duplicate. Please follow #109 for updates.
````

和訳(確認用): 「ご提案と、必要な変更を見つけてくださったことに感謝します。#109 と同じ要望のため、重複としてクローズします。今後の状況は #109 をご覧ください。」

#### [#378](https://github.com/yzane/vscode-markdown-pdf/issues/378) — 見出しから PDF のアウトラインを作りたい → [#109](https://github.com/yzane/vscode-markdown-pdf/issues/109)(Wave 2 の分類を変更)

> 検証: [#109](https://github.com/yzane/vscode-markdown-pdf/issues/109) と同じ要望。Wave 2 では「[#109](https://github.com/yzane/vscode-markdown-pdf/issues/109) と同件」と記録しながらバックログに残していたが、[#391](https://github.com/yzane/vscode-markdown-pdf/issues/391) と [#460](https://github.com/yzane/vscode-markdown-pdf/issues/460) を重複としてクローズするなら、こちらも同じ扱いにする。[#109](https://github.com/yzane/vscode-markdown-pdf/issues/109) は最も古く、👍も最も多い(13)ため、集約先として open のまま残す。コメントの質問(設定で有効にできるか)には、今はその設定がないと答える。

````markdown
Thank you for the suggestion. This is the same request as #109, so I am closing this issue as a duplicate. Please follow #109 for updates.

To answer the question above: there is currently no setting that adds an outline to the PDF.
````

和訳(確認用): 「ご提案ありがとうございます。#109 と同じ要望のため、重複としてクローズします。今後の状況は #109 をご覧ください。上のご質問への回答ですが、PDF にアウトラインを付ける設定は、今のところありません。」

---

## C. 要判断(1件)

#### [#468](https://github.com/yzane/vscode-markdown-pdf/issues/468) — 用紙・余白・ヘッダーを、プレビューを見ながら調整したい

> 検証: 新しいコマンドで設定パネルを開き、実際の PDF を横に表示する提案。起票者の PR [#469](https://github.com/yzane/vscode-markdown-pdf/pull/469) がある。今は設定を変えて書き出すたびに PDF を開き直す必要があり、困りごとは理解できる。ただし、変更は約1,750行で、PDF を表示するライブラリの同梱と、画面の保守が加わる。要望は1件([#467](https://github.com/yzane/vscode-markdown-pdf/issues/467) は同じ人が別アカウントで出したもの)。
>
> 提案: **保留**。front matter で用紙や余白を文書ごとに変えられるようになった後に、まだ必要かを見て決める。

---

## E. 残すバックログ(7件)

### E-1. 現存バグ(0件)

[#456](https://github.com/yzane/vscode-markdown-pdf/issues/456) は、2026-12-31 に [F](#sec-456) へ移動した。

### E-2. 実装候補(5件)

| # | 内容 | 実装メモ |
|---|---|---|
| [#442](https://github.com/yzane/vscode-markdown-pdf/issues/442) | 用紙サイズの選択肢に B5 を追加してほしい | **2026-12-31 ユーザーの指摘で、クローズから変更。** 求められているのは選択肢の追加で、幅と高さで指定する方法を案内してクローズするのは、要望への答えにならない。Puppeteer に B5 はないため、拡張側で幅と高さに置き換える。JIS(182 × 257 mm)と ISO(176 × 250 mm)で大きさが違うので、選択肢を分ける。どちらの寸法も `markdown-pdf.width` と `markdown-pdf.height` で出力できることは実測した。B4 なども一緒に足すかは、採用するときに決める |
| [#471](https://github.com/yzane/vscode-markdown-pdf/issues/471) | インラインコードの色を設定で変えたい | [#442](https://github.com/yzane/vscode-markdown-pdf/issues/442) と同じ理由で、クローズから変更。求められているのは色の設定の追加。11/18 のコメントは、背景色、枠線、プリセットも希望している。今も `markdown-pdf.styles` に CSS を `data:` URL で書けば、ファイルを配らずに色・背景色・枠線を変えられるが(v2.2.0 のコードで実測)、書き方が難しく、プリセットもない。既定の色のコントラスト([#103](https://github.com/yzane/vscode-markdown-pdf/issues/103)、👍15)と一緒に考える |
| [#455](https://github.com/yzane/vscode-markdown-pdf/issues/455) | `markdown-pdf.styles` と `markdown-pdf.stylesRelativePathFile` を、フォルダごとに設定したい | もっともな要望。複数フォルダのワークスペースでは、フォルダの設定に書いても使われない。報告では `package.json` に1行足すだけとしているが、設定を読む側も文書の場所を渡していないため、**コードの変更も必要**([extension.ts](../src/extension.ts) の `readStyles` と `fixHref`)。`feature/front-matter-settings` が同じ場所を変えるため、その後に行う |
| [#446](https://github.com/yzane/vscode-markdown-pdf/issues/446) | Brave を自動で見つけてほしい | 候補のパスを足すだけ。このPCの Brave で PDF を作れることを確認した。今も `markdown-pdf.executablePath` で指定すれば使える。起票者から PR の申し出あり |
| [#472](https://github.com/yzane/vscode-markdown-pdf/issues/472) | KaTeX のマクロを、文書全体で使えるようにしたい | 再現した。`\def` と `\newcommand` は次の数式で使えない。`\gdef` と `\global\def` なら v2.2.0 でも使える。KaTeX の `globalGroup` を有効にすると `\newcommand` も使えるが、同じ `\newcommand` を2回書いた文書はエラーになる。起票者の希望は、既定が `false` の設定と、マクロをほかの文書や別の書き出しに持ち越さないこと。既存の文書への影響を避けられるため、この形を勧める |

### E-3. その他の要望(1件)

| # | 内容 | メモ |
|---|---|---|
| [#448](https://github.com/yzane/vscode-markdown-pdf/issues/448) | 出力ファイル名をテンプレートで決めたい(日付など) | 起票者の PR [#450](https://github.com/yzane/vscode-markdown-pdf/pull/450) がある。出力先のフォルダ構成を保つ PR [#110](https://github.com/yzane/vscode-markdown-pdf/pull/110) と一緒に、出力先の決め方として設計するのがよい |

### E-4. 原因不明・要調査(1件)

| # | 内容 | メモ |
|---|---|---|
| [#461](https://github.com/yzane/vscode-markdown-pdf/issues/461) | macOS 27 で PDF を作れず、HTML だけができる(v2.2.0)。Linux でも同じという報告が1件 | 確認できる Mac がなく、**未再現**。どちらの報告にもエラーの本文がなく、**使われたブラウザも、どこで失敗したかも分からない**。回避策は `executablePath` に標準の場所の Chrome を指定することだが、v2.2.0 はその場所の Chrome を自動で見つけるはずなので、報告の内容とは合わない。残った HTML が一時ファイルかどうかも不明。[#445](https://github.com/yzane/vscode-markdown-pdf/issues/445) と関係があるという裏付けはない。数か月前の報告のため、追加の情報は求めず、同じ報告が続くかを見る |

---

## F. 修正済み・リリース待ち(4件)

- [#473](https://github.com/yzane/vscode-markdown-pdf/issues/473) — Windows の Edge が `Code: 0` で起動しない。`develop` で修正済み。返信は 2026-12-30 に投稿済みで、リリース後にクローズする。起票者が予告した PR は出ていない。
- [#451](https://github.com/yzane/vscode-markdown-pdf/issues/451) — [#473](https://github.com/yzane/vscode-markdown-pdf/issues/473) と症状が一致し、同じ原因の可能性が高いが、環境変数の情報がなく確定はできない。リリース後に返信してクローズする。どちらも経緯と返信案は Wave 2 の [F-1](issue-triage-wave2.md#sec-f) にある。

<a id="sec-445"></a>

#### [#445](https://github.com/yzane/vscode-markdown-pdf/issues/445) — ブラウザのダウンロードが途中で止まると、その後も失敗が続く(2026-12-31 に E-1 から移動)

> 検証: v2.2.0 と修正前の `develop` で再現した。フォルダだけあって実行ファイルがないと、報告と同じ `The browser folder ... exists but the executable ... is missing` で失敗する。実行ファイルがあるかを確かめるだけでは直りきらない。展開の途中で止まっても `chrome.exe` は先にできていることと、最初のダウンロード中に書き出すだけでも壊れることを、実物の Chrome で確かめた。
>
> 対応: `develop` で修正済み・未リリース。一時フォルダにダウンロードし、完成したものだけを新しい保存先に移す([設計](superpowers/specs/20261231-03-browser-download-recovery-design.md))。9/23 のコメント(Linux で `/usr/bin/chromium-browser` が見つからない)は、自動ダウンロードを切った環境で指定のパスにブラウザがないという別の話なので、返信の最後で触れる。
>
> 2.3.0 のリリース後に投稿する。

````markdown
Thank you for the detailed report. This is fixed in 2.3.0.

The browser is now downloaded to a temporary folder and used only after the download has finished. If the download is interrupted, Markdown PDF downloads the browser again at the next export, so you no longer need to delete anything by hand. An incomplete browser left by an earlier version is replaced in the same way.

The log in the comment of September 23 shows a different case: automatic download is turned off, and there is no browser at the path set in `markdown-pdf.executablePath`. In that case, set the path of an installed browser, or set `markdown-pdf.chromium.autoDownload` to `true`.
````

和訳(確認用): 「詳しいご報告ありがとうございます。2.3.0 で修正しました。ブラウザを一時フォルダにダウンロードし、完了してから使うようにしました。ダウンロードが中断しても、次の書き出しでダウンロードし直すので、手で消す必要はありません。以前の版が残した不完全なブラウザも、同じように置き換わります。9月23日のコメントのログは別のケースで、自動ダウンロードが無効になっていて、`markdown-pdf.executablePath` で指定した場所にブラウザがありません。その場合は、インストール済みのブラウザのパスを指定するか、`markdown-pdf.chromium.autoDownload` を `true` にしてください。」

<a id="sec-456"></a>

#### [#456](https://github.com/yzane/vscode-markdown-pdf/issues/456) — プレビューを表示したまま書き出すと失敗する(2026-12-31 に E-1 から移動)

> 検証: VS Code 1.151.1 を起動して再現した。`Ctrl+Shift+V` のプレビュー(VS Code 1.119 以降)では `No active Editor!` で止まる。隣に別の Markdown が見えていると、その別の文書が書き出される。保存時の自動変換も、プレビューの表示中は失敗し、ほかの文書を表示していると違う文書を書き出していた。
>
> 対応: `develop` へマージ済み(2027-01-01)・未リリース。コマンドは表示中のタブの文書を、自動変換は保存された文書を書き出す([設計](superpowers/specs/20261231-05-export-from-preview-design.md))。PR [#458](https://github.com/yzane/vscode-markdown-pdf/pull/458) とは方式が違うため、別に実装した([PR の棚卸し](pr-triage-wave2.md)の B-1)。
>
> 2.3.0 のリリース後に投稿する。

````markdown
Thank you for the clear report. This is fixed in 2.3.0.

The export commands now work while the Markdown preview opened with `Ctrl+Shift+V` is the active tab, and they export the document shown in the preview. Before the fix, they could also export another Markdown file that was visible next to the preview.

The commands are still not listed while a preview opened to the side is active. In that case, click in the Markdown source first.
````

和訳(確認用): 「分かりやすいご報告ありがとうございます。2.3.0 で修正しました。`Ctrl+Shift+V` で開いた Markdown プレビューを表示しているタブでも、プレビューの文書を書き出せるようになりました。修正前は、プレビューの隣に見えている別の Markdown ファイルが書き出されることもありました。横に表示したプレビューがアクティブなときは、今もコマンドが一覧に出ません。その場合は、先に Markdown の本文をクリックしてください。」

## クローズ済み(2件・対応不要)

- [#443](https://github.com/yzane/vscode-markdown-pdf/issues/443) — include で本文が重複する不具合。v2.2.0 で修正済み。8/4 に報告者が解消を確認した。
- [#467](https://github.com/yzane/vscode-markdown-pdf/issues/467) — [#468](https://github.com/yzane/vscode-markdown-pdf/issues/468) と同じ内容。起票者が、アカウントを間違えたとして自分でクローズした。

---

## 棚卸し済みの issue に付いた新しいコメント

2026-06-24 以降の、メンテナと bot 以外のコメントを確認した。**判定が変わるものはない。**

| # | コメント | 扱い |
|---|---|---|
| [#422](https://github.com/yzane/vscode-markdown-pdf/issues/422)(クローズ済み) | 10/25: v2.2.0 で直ったことを報告者が確認(インストール済みの Chrome を使う場合。自動ダウンロードは試していない) | ソフトクローズの判断が裏付けられた |
| [#342](https://github.com/yzane/vscode-markdown-pdf/issues/342)(クローズ済み) | 11/9: 本題と関係のない画像だけ | 対応不要 |
| [#436](https://github.com/yzane/vscode-markdown-pdf/issues/436)(クローズ済み) | 8/19: [#451](https://github.com/yzane/vscode-markdown-pdf/issues/451) の報告者による原因の説明と回避策 | F の [#451](https://github.com/yzane/vscode-markdown-pdf/issues/451) で扱う |
| [#166](https://github.com/yzane/vscode-markdown-pdf/issues/166)(クローズ済み) | 8/10: Remote 接続でも、PDF の作成は手元の PC で行ってほしいという意見 | 要望として記録のみ。専用の issue はない |
| [#406](https://github.com/yzane/vscode-markdown-pdf/issues/406) | 11/30〜12/15: PR [#459](https://github.com/yzane/vscode-markdown-pdf/pull/459) の紹介と、open のまま残すことの確認 | open 維持。採用候補は [PR の棚卸し](pr-triage-wave2.md)の B-3 |
| [#414](https://github.com/yzane/vscode-markdown-pdf/issues/414) | 7/13: `&lt;` に書き換える回避策は、ほかのエディタで図が崩れる | `develop` で修正済み。リリース後に返信(Wave 1) |
| [#226](https://github.com/yzane/vscode-markdown-pdf/issues/226) | 9/21: `.md` でも続いているという報告 | `develop` で直したのは、拡張子がない場合、親フォルダの名前に拡張子が入る場合と、一時 HTML の書き込みを待つ処理。このコメントにはパスもログもなく、**原因が同じかは未確認**。返信はリリース後(Wave 2) |
| [#113](https://github.com/yzane/vscode-markdown-pdf/issues/113) | 7/20: コマンドが一覧に出ないという継続報告 | Wave 2 の E-7 で扱い済み |
| [#135](https://github.com/yzane/vscode-markdown-pdf/issues/135) [#439](https://github.com/yzane/vscode-markdown-pdf/issues/439)(どちらもクローズ済み) | クローズ前のコメント | 返信済み |

---

## 重複統合マップ(Wave 3 で追加)

- PDF しおり: **[#109](https://github.com/yzane/vscode-markdown-pdf/issues/109)** ← [#460](https://github.com/yzane/vscode-markdown-pdf/issues/460) [#378](https://github.com/yzane/vscode-markdown-pdf/issues/378)(関連: PR [#453](https://github.com/yzane/vscode-markdown-pdf/pull/453) [#454](https://github.com/yzane/vscode-markdown-pdf/pull/454))
- `/` で始まるパス: **[#90](https://github.com/yzane/vscode-markdown-pdf/issues/90)** ← [#447](https://github.com/yzane/vscode-markdown-pdf/issues/447)
- インラインコードの色: [#471](https://github.com/yzane/vscode-markdown-pdf/issues/471) と [#103](https://github.com/yzane/vscode-markdown-pdf/issues/103)(既定の色)は関連。別の要望なので、どちらも残す
- Edge の `Code: 0`: [#473](https://github.com/yzane/vscode-markdown-pdf/issues/473) と [#451](https://github.com/yzane/vscode-markdown-pdf/issues/451) は関連(同じ原因の可能性が高いが未確定)

---

<a id="sec-next"></a>

## 次に着手する候補(issue と PR の合計・推奨順)

[#90](https://github.com/yzane/vscode-markdown-pdf/issues/90) は 2026-12-31 に対応を決めた。ほかの項目は、採否と順番は未決定。1〜3 は次のリリースに入れることを、4 以降はその後を勧める。

| 順 | 内容 | 理由 | 大きさ |
|---|---|---|---|
| 1 | [#445](https://github.com/yzane/vscode-markdown-pdf/issues/445) 途中で止まったダウンロードからの復旧 | **`develop` で修正済み・未リリース(2026-12-31、[F](#sec-445))。** 再現済みのバグ。インストール済みのブラウザがない環境では、PDF を作れない状態が続く | 小 |
| 2 | 本体の依存パッケージの更新([#457](https://github.com/yzane/vscode-markdown-pdf/pull/457) [#466](https://github.com/yzane/vscode-markdown-pdf/pull/466) [#470](https://github.com/yzane/vscode-markdown-pdf/pull/470) の3つと、linkify-it、ws、basic-ftp、semver) | 公開済みの脆弱性情報があり、リリース前に済ませたい。`npm audit` の指摘が14件から7件に減ることを、ロックファイルの写しで確認した。残る7件は別に検討する。開発用の [#452](https://github.com/yzane/vscode-markdown-pdf/pull/452) は配布物に影響しないため、急がない | 小(出力の確認が必要) |
| 3 | [#456](https://github.com/yzane/vscode-markdown-pdf/issues/456) プレビューからの書き出し(PR [#458](https://github.com/yzane/vscode-markdown-pdf/pull/458)) | **修正済み・`develop` へマージ済み(2027-01-01、未リリース、[F](#sec-456))。** v2.2.0 のバグ。保存時の自動変換が違う文書を書き出す問題も、同じ原因なので一緒に直した | 小 |
| 4 | [#109](https://github.com/yzane/vscode-markdown-pdf/issues/109) PDF のしおり(PR [#454](https://github.com/yzane/vscode-markdown-pdf/pull/454)) | 👍13。同じ要望が5件、PR が2件ある。ブラウザがしおりを作れることは確認済みで、書き出しコマンドを通した確認はこれから | 小 |
| 5 | [#406](https://github.com/yzane/vscode-markdown-pdf/issues/406) GitHub のアラート記法(PR [#459](https://github.com/yzane/vscode-markdown-pdf/pull/459)) | 需要が多く、PR にテストもある | 中 |
| 6 | [#455](https://github.com/yzane/vscode-markdown-pdf/issues/455) スタイルをフォルダごとに設定 | front matter の対応が終わってから | 小 |
| 7 | [#90](https://github.com/yzane/vscode-markdown-pdf/issues/90) `/` で始まる画像パス([#447](https://github.com/yzane/vscode-markdown-pdf/issues/447) も同じ原因) | **対応済み・`develop` にマージ済み・未リリース(2027-01-01)。** 👍4。VS Code のプレビューでは表示されるのに、出力では表示されない。詳細と返信案は[下のメモ](#sec-90) | 小 |
| 8 | [#442](https://github.com/yzane/vscode-markdown-pdf/issues/442) B5 の追加、[#446](https://github.com/yzane/vscode-markdown-pdf/issues/446) Brave、[#472](https://github.com/yzane/vscode-markdown-pdf/issues/472) マクロ | どれも小さく、空いたときにできる | 小 |

<a id="sec-90"></a>

### [#90](https://github.com/yzane/vscode-markdown-pdf/issues/90) `/` で始まる画像パス

**対応(2027-01-01、`develop` にマージ済み・未リリース):** `/` で始まる画像を、文書が入っているワークスペースのフォルダから探し、なければ今までどおり絶対パスとして扱う。HTML には文書からの相対パスで書く。設計は [20261231-04](superpowers/specs/20261231-04-workspace-root-images-design.md)。

リリース後の返信案([#447](https://github.com/yzane/vscode-markdown-pdf/issues/447) はクローズ済みのため、返信は #90 だけ):

````markdown
This is available in version 2.3.0. An image path that starts with `/`, such as `![](/img/test.png)`, is now found in the workspace folder that contains the Markdown file, as in the VS Code preview. It works for PDF, HTML, PNG and JPEG, and also for `<img src="/img/test.png">`.

Open the folder that contains `img` in VS Code (File > Open Folder), then export. See [Paths of images](https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/en/usage.md#image-paths) for details.

I am closing this issue as completed.
````

和訳(確認用): 「バージョン 2.3.0 で対応しました。`![](/img/test.png)` のように `/` で始まる画像のパスを、VS Code のプレビューと同じく、Markdown ファイルが入っているワークスペースのフォルダから探します。PDF・HTML・PNG・JPEG のすべてと、`<img src="/img/test.png">` で使えます。VS Code で `img` の入っているフォルダを開いて(「ファイル」>「フォルダーを開く」)から、エクスポートしてください。詳細は「画像のパス」を参照してください。対応済みとして、この issue をクローズします。」

以下は、対応する前の検討用のメモ。

**今の動き**(`develop` = `f2f01f5`、Windows 11 で実測)。フォルダをワークスペースとして開き、`docs/x.md` から `img/test.png` を2通りの書き方で参照した。

| 書き方 | VS Code のプレビュー | Markdown PDF の出力 |
|---|---|---|
| `/img/test.png` | ワークスペースの `img/test.png` を参照 | 表示されない |
| `../img/test.png` | 同じ画像を参照 | 表示される |

- PDF、PNG、JPEG: `/` で始まるパスを OS の絶対パスとして扱う(`src/utils.ts` の `convertImgPath`)。Windows では、Markdown ファイルと同じドライブの直下を探す。ワークスペースの場所は使っていない。
- HTML: `/img/test.png` がそのまま書かれるため、ファイルをブラウザで開くとドライブの直下を探す。
- `markdown-pdf.embedImages`: 別の処理(`src/embed-images.ts`)でパスを決めているが、結果は同じになる(コードで確認)。

**対応する場合の目標:** VS Code のプレビューと同じように、`/` をワークスペースのフォルダとして扱う。

**対応する場合に、設計で決めること:**

- 探す順番。macOS と Linux では `/home/user/pic.png` のような絶対パスの画像が今は表示できるため、それを壊さない。見た目だけではどちらの意味か区別できないので、両方の場所を順番に探す。
- マルチルートワークスペースでは、Markdown ファイルが入っているフォルダを使う。`outputDirectory` と `styles` は、すでにこの方法(`getWorkspaceFolder`)で対応している。
- ファイルだけを開いていて、ワークスペースがない場合の動き。
- HTML 出力で、埋め込まないときにどのようなパスを書くか。
- `<img src="/...">` と、include で読み込んだファイルの中の画像も対象にする。

---

## 付録: 各 issue の依頼内容(日本語要約)

| # | 起票日 | 依頼内容(報告/要望) |
|---|---|---|
| [#442](https://github.com/yzane/vscode-markdown-pdf/issues/442) | 2026-07-21 | 用紙サイズに B5 を追加してほしい。 |
| [#443](https://github.com/yzane/vscode-markdown-pdf/issues/443) | 2026-07-21 | インラインコードが多い文書で、本文の一部が重複して出力される。 |
| [#445](https://github.com/yzane/vscode-markdown-pdf/issues/445) | 2026-07-22 | Chrome のダウンロードが不完全だと、復旧せず失敗し続ける。 |
| [#446](https://github.com/yzane/vscode-markdown-pdf/issues/446) | 2026-07-22 | Brave を自動検出の対象にしてほしい。 |
| [#447](https://github.com/yzane/vscode-markdown-pdf/issues/447) | 2026-08-10 | Azure DevOps Wiki の `.attachments` フォルダの場所を設定したい。 |
| [#448](https://github.com/yzane/vscode-markdown-pdf/issues/448) | 2026-08-11 | 出力ファイル名を、日付などを含むテンプレートで決めたい。 |
| [#451](https://github.com/yzane/vscode-markdown-pdf/issues/451) | 2026-08-19 | Edge しかない Windows で `Code: 0` になる。原因の推測と回避策。 |
| [#455](https://github.com/yzane/vscode-markdown-pdf/issues/455) | 2026-09-05 | `styles` をフォルダごとの設定に書けるようにしてほしい。 |
| [#456](https://github.com/yzane/vscode-markdown-pdf/issues/456) | 2026-09-05 | Markdown プレビューを開いた状態で書き出すと失敗する。 |
| [#460](https://github.com/yzane/vscode-markdown-pdf/issues/460) | 2026-09-24 | PDF にアウトラインを付けてほしい。 |
| [#461](https://github.com/yzane/vscode-markdown-pdf/issues/461) | 2026-09-27 | macOS 27 で PDF を書き出せない。 |
| [#467](https://github.com/yzane/vscode-markdown-pdf/issues/467) | 2026-10-22 | [#468](https://github.com/yzane/vscode-markdown-pdf/issues/468) と同じ(アカウント違い)。 |
| [#468](https://github.com/yzane/vscode-markdown-pdf/issues/468) | 2026-10-22 | 用紙や余白を、PDF のプレビューを見ながら調整したい。 |
| [#471](https://github.com/yzane/vscode-markdown-pdf/issues/471) | 2026-11-06 | インラインコードの色を設定で変えたい。 |
| [#472](https://github.com/yzane/vscode-markdown-pdf/issues/472) | 2026-11-20 | KaTeX のマクロ定義を文書全体で有効にする設定がほしい。 |
| [#473](https://github.com/yzane/vscode-markdown-pdf/issues/473) | 2026-12-16 | Edge が `__COMPAT_LAYER` を引き継ぐと起動に失敗する。 |
