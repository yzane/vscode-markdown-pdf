# オープン Pull Request 棚卸し — Wave 2(2026-12-31)

[Wave 1](pr-triage-wave1.md)(36件)の後に届いた GitHub PR の、検証付き棚卸し。姉妹文書は [issue-triage-wave3.md](issue-triage-wave3.md)(同じ時期の issue)。

**締め日:** Wave 1 の作成日 **2026-06-27**(最大 [#432](https://github.com/yzane/vscode-markdown-pdf/pull/432))。それより後の PR 16件を対象にした。棚卸し済みの PR に、判定を変える新しいコメントはない([#365](https://github.com/yzane/vscode-markdown-pdf/pull/365) の 6/26 のコメントには、8/8 のクローズ時に返信済み)。取得日は 2026-12-31。

**基準:** リリース版 v2.2.0(`37bee5a`)と、ローカルの `develop`(`c469f21`)。差分をすべて読み、`develop` に取り込んだときに衝突するかを `git merge-tree` で調べた。PR のコードは実行していない。

**未クローズの13件の内訳:** クローズ **5**(どれも条件付き) / 採用候補 **3** / 保留 **5**。クローズ・マージ済みの3件([#444](https://github.com/yzane/vscode-markdown-pdf/pull/444) [#449](https://github.com/yzane/vscode-markdown-pdf/pull/449) [#462](https://github.com/yzane/vscode-markdown-pdf/pull/462))は対応不要。**今すぐ返信が必要な PR はない**ため、返信案は付けていない。採用したものは、取り込むブランチで返信案を書く([#458](https://github.com/yzane/vscode-markdown-pdf/pull/458) は、別に実装したうえで [B-1](#b-1) に書いた)。

| 区分 | 件数 | PR |
|---|---|---|
| **A. クローズ(条件付き)** | 5 | [#452](https://github.com/yzane/vscode-markdown-pdf/pull/452) [#457](https://github.com/yzane/vscode-markdown-pdf/pull/457) [#466](https://github.com/yzane/vscode-markdown-pdf/pull/466) [#470](https://github.com/yzane/vscode-markdown-pdf/pull/470) [#453](https://github.com/yzane/vscode-markdown-pdf/pull/453) |
| **B. 採用候補** | 3 | [#458](https://github.com/yzane/vscode-markdown-pdf/pull/458) [#454](https://github.com/yzane/vscode-markdown-pdf/pull/454) [#459](https://github.com/yzane/vscode-markdown-pdf/pull/459) |
| **C. 保留** | 5 | [#450](https://github.com/yzane/vscode-markdown-pdf/pull/450) [#463](https://github.com/yzane/vscode-markdown-pdf/pull/463) [#464](https://github.com/yzane/vscode-markdown-pdf/pull/464) [#465](https://github.com/yzane/vscode-markdown-pdf/pull/465) [#469](https://github.com/yzane/vscode-markdown-pdf/pull/469) |

open の PR 23件は、これで Wave 1 と Wave 2 のどちらかにすべて載った(記録漏れなし)。

## 対応進捗

> 対応を実行したらチェックを入れ、末尾に完了日を追記する。返信の投稿とクローズはユーザーが行う。分類は提案であり、採否はまだ決まっていない。

- [x] [#457](https://github.com/yzane/vscode-markdown-pdf/pull/457) [#466](https://github.com/yzane/vscode-markdown-pdf/pull/466) [#470](https://github.com/yzane/vscode-markdown-pdf/pull/470) — 依存パッケージを `develop` でまとめて更新(A-1)。2.3.0 のリリース後も自動では閉じなかったため、手動で閉じた(2027-01-01 クローズ確認済み)
- [ ] [#452](https://github.com/yzane/vscode-markdown-pdf/pull/452) — 開発用の依存のみで、2.3.0 では更新していない。次に依存パッケージを更新するときに対応する(それまで open)
- [x] [#458](https://github.com/yzane/vscode-markdown-pdf/pull/458) — 別に実装した。リリース後に返信してクローズ(B-1。投稿したのは短くした文面) (2027-01-01 返信・クローズ確認済み)
- [ ] [#454](https://github.com/yzane/vscode-markdown-pdf/pull/454) — 取り込み(B-2)。[#453](https://github.com/yzane/vscode-markdown-pdf/pull/453) は、その後に返信してクローズ
- [ ] [#459](https://github.com/yzane/vscode-markdown-pdf/pull/459) — 修正して取り込み(B-3)

保留の5件は、方針が決まるまで open のまま残す。

---

## A. クローズ(条件付き・5件)

### A-1. dependabot(4件)

| PR | 内容 | 今の版 | 使う場所 | 注意 |
|---|---|---|---|---|
| [#457](https://github.com/yzane/vscode-markdown-pdf/pull/457) | js-yaml → 4.3.2 | 4.1.1 | 本体(front matter) | **4.3.2 では足りない。** `npm audit` は 4.3.2 以下を対象にしている。4.3.3 以上にする |
| [#466](https://github.com/yzane/vscode-markdown-pdf/pull/466) | markdown-it → 14.3.3 | 14.1.1 | 本体(変換) | 変換の中心なので、更新後に出力の比較が必要 |
| [#470](https://github.com/yzane/vscode-markdown-pdf/pull/470) | ip-address → 10.7.5 | 10.1.0 | puppeteer-core の間接依存 | そのまま上げてよい |
| [#452](https://github.com/yzane/vscode-markdown-pdf/pull/452) | brace-expansion → 2.1.4 / 5.0.9 | 2.0.3 / 5.0.5 | 開発用のみ | この版も `npm audit` の対象に残る。配布物には入らない |

- どれも `master` 宛てで、`develop` との衝突はない。ただし、このリポジトリは `master` へ直接マージしないため、PR は使わず `develop` で更新する。`master` に入れば dependabot が自動で閉じる見込みだが、リリース後に閉じたかを確かめる。
- 本体の依存だけを調べると、`npm audit` は 14件(high 11、moderate 1、low 2)を挙げる。このうち js-yaml、markdown-it、linkify-it、ip-address、ws、basic-ftp、semver は、互換性のある範囲の更新で直る。ロックファイルの写しで `npm audit fix` を試し、`package.json` を変えずに14件が7件に減ることを確認した(basic-ftp は get-uri 6.0.6 への更新で 6.2.8 になる)。このとき puppeteer-core も 24.43.1 に上がるため、書き出しの確認が要る。更新後の `npm audit` を完了の条件にする。
- 残り7件のうち5件は、puppeteer-core の更新(24 → 26)が必要。大きな版の更新なので分けて検討する。katex と @vscode/markdown-it-katex の2件(low)は、更新だけで直る版が示されていない。
- 内容の多くは、細工した文書で処理が遅くなるもの。自分の文書を変換する使い方では、影響は小さい。

### A-2. [#453](https://github.com/yzane/vscode-markdown-pdf/pull/453) — PDF のしおり(見出しの範囲を指定できる版)

- **内容:** [#454](https://github.com/yzane/vscode-markdown-pdf/pull/454) と同じしおりに、見出しの範囲(`outlineDepthFrom` / `outlineDepthTo`)と、開始位置の目印の設定を加えたもの。
- **採用しない理由:** 対象外の見出しを `<h1>` から `<div class="h1">` に書き換えて除く方式のため、利用者が `h1` などに付けたスタイルが効かなくなる。書き換えは、しおりを無効(`outline: false`)にしても、範囲か目印を指定していれば行われる。書き換え用の CSS は、しおりを使わない出力にも入る。既定で有効なのも、既存の利用者の出力を変える。
- **クローズの時期:** [#454](https://github.com/yzane/vscode-markdown-pdf/pull/454) の取り込み後。[#454](https://github.com/yzane/vscode-markdown-pdf/pull/454) が置き換えるのは基本のしおりだけで、見出しの範囲と開始位置の指定は含まれない。要望があれば別に検討する。

---

## B. 採用候補(3件)

どれも `develop` と衝突する。[#427](https://github.com/yzane/vscode-markdown-pdf/pull/427) と同じく、投稿者のコミットを残して手元で取り込み、直す方法を勧める。説明は README ではなくガイド(英日)に書く。[#458](https://github.com/yzane/vscode-markdown-pdf/pull/458) だけは取り込まず、別に実装した(2026-12-31、[B-1](#b-1))。

<a id="b-1"></a>

### B-1. [#458](https://github.com/yzane/vscode-markdown-pdf/pull/458) — プレビューを開いたままでも書き出せるようにする([#456](https://github.com/yzane/vscode-markdown-pdf/issues/456))

- **内容:** 最後に開いていた Markdown 文書を覚えておき、エディタがないときはそれを書き出す。単体テストと結合テスト付き。
- **衝突:** `src/extension.ts` のみ。
- **結果(2026-12-31):** PR は取り込まず、別に実装した(`develop` へ 2027-01-01 にマージ済み・未リリース、[設計](superpowers/specs/20261231-05-export-from-preview-design.md))。理由は次のとおり。
  1. **別の文書を書き出すことがある。** A のプレビューの隣に B が見えていると、PR でも B が書き出される。設定画面など、プレビューと関係のないタブからも最後の文書が書き出される。
  2. `Ctrl+Shift+V` のプレビューのタブ(VS Code 1.119 以降)からは、元のファイルの場所が正確に分かる。棚卸しのときの「タブから分かるのは名前だけ」は、横に表示したプレビューだけに当てはまる。最後の文書を覚えておく必要はない。
- **投稿者の貢献:** 「Markdown でないエディタを表示しているときは、前に開いた Markdown を書き出さない」というテストを、`Co-authored-by` を付けて取り込んだ。`CHANGELOG.md` に PR のリンクを載せた。
- **返信案**(2.3.0 のリリース後に投稿してクローズ):

````markdown
Thank you for working on this. The problem is fixed in 2.3.0, with a different approach from this pull request, so I am closing it.

The tab of the Markdown preview opened with `Ctrl+Shift+V` tells the extension which file it shows. The export commands now use that file instead of the last active document. With the last active document, another file could still be exported when it was visible next to the preview, and so could a file from an unrelated tab such as the settings.

Your test for a non-Markdown editor is included in the fix with you as a co-author, and the change log links to this pull request.
````

和訳(確認用): 「対応いただきありがとうございます。この問題は 2.3.0 で修正しました。この PR とは違う方法にしたため、PR はクローズします。`Ctrl+Shift+V` で開いた Markdown プレビューのタブからは、どのファイルを表示しているかが分かります。書き出しのコマンドは、最後にアクティブだった文書ではなく、そのファイルを使うようにしました。最後の文書を使う方法では、プレビューの隣に別のファイルが見えているときや、設定画面のような関係のないタブから、別のファイルが書き出されることがあります。Markdown でないエディタについてのテストは、共同作者としてお名前を付けて修正に取り込み、変更履歴からこの PR にリンクしました。」

### B-2. [#454](https://github.com/yzane/vscode-markdown-pdf/pull/454) — PDF のしおり([#109](https://github.com/yzane/vscode-markdown-pdf/issues/109) [#378](https://github.com/yzane/vscode-markdown-pdf/issues/378) [#460](https://github.com/yzane/vscode-markdown-pdf/issues/460))

- **内容:** `markdown-pdf.outline`(既定は `false`)を追加し、Puppeteer に渡す。
- **確認:** `develop` の `buildPdfOptions` が作る設定に `outline: true` を足し、見出しを含む短い HTML を Chrome 159 で PDF にすると、しおりができた。書き出しコマンドを通した確認はしていない。
- **衝突:** README の2つのみ(ガイドへ移したため)。
- **直す点:** 設定の説明の誤字(`pupeteer`)。しおりが実際にできることを確かめるテストがない。
- **判断が要る点:** 既定を `false` のままにするか。Puppeteer では実験的な機能なので、`false` を勧める。

### B-3. [#459](https://github.com/yzane/vscode-markdown-pdf/pull/459) — GitHub のアラート記法([#406](https://github.com/yzane/vscode-markdown-pdf/issues/406))

- **内容:** `> [!NOTE]` など5種類に対応する。[markdown-it-github-alerts](https://github.com/antfu/markdown-it-github-alerts)(MIT、1.0.1)と専用の CSS を追加し、アラートがある文書だけに CSS を入れる(出力に `class="markdown-alert` があるかで判断するため、同じクラスを HTML で直接書いた文書にも入る)。設定 `markdown-pdf.alerts.enabled`(既定 `true`)と front matter に対応。単体テスト11件付き。
- **衝突:** `package.json`、`package-lock.json`、`src/extension.ts`、README、結合テスト。
- **確認が要る点:** include したファイルの中のアラート(取り込み方が変わったため)、脚注との併用、サニタイズの各モード、設定や front matter で無効にしたとき。front matter の書き方は `feature/front-matter-settings` の決定に合わせる。
- **判断が要る点:** 既定で有効にすると、今は引用として出ている `[!NOTE]` の見た目が変わる。GitHub と VS Code のプレビューに合わせる変更なので、有効のままを勧める。

---

## C. 保留(5件)

| PR | 内容 | 保留の理由と、採用する場合の注意 |
|---|---|---|
| [#450](https://github.com/yzane/vscode-markdown-pdf/pull/450) | 出力ファイル名のテンプレート([#448](https://github.com/yzane/vscode-markdown-pdf/issues/448)) | 要望は1件。`%%ISO-DATETIME%%` と `%%ISO-TIME%%` は `:` を含むため、Windows ではファイル名に使えない。元のファイル名に `%%BASENAME%%` という文字列があると、処理が終わらない。`develop` の日付の実装(`%%LOCAL-DATE%%`)とも重なり、ヘッダーとフッターの日付の処理も書き換えるため、`src/utils.ts` が衝突する。採用するなら、`develop` の出力名と日付の処理を使い、[#110](https://github.com/yzane/vscode-markdown-pdf/pull/110) と合わせて設計し直す |
| [#463](https://github.com/yzane/vscode-markdown-pdf/pull/463) | PDF 内のローカルリンクを相対パスにする | PDF 内のリンクが絶対パスになる [#142](https://github.com/yzane/vscode-markdown-pdf/issues/142)(👍4)の一部に効く。Wave 2 では「拡張側での直接修正は不能」としたが、**できた PDF を後から書き換えられる**と分かった。ただし対象は `.pdf` へのリンクだけで、[#142](https://github.com/yzane/vscode-markdown-pdf/issues/142) の例(`./another.md`)は解決せず、拡張子を変える [#219](https://github.com/yzane/vscode-markdown-pdf/issues/219) も残る。書き換えたリンクが開けるかは、PDF を見るソフトによる。追加するライブラリ pdf-lib は、PDF のプロパティ([#261](https://github.com/yzane/vscode-markdown-pdf/issues/261))にも使えるため、合わせて判断する |
| [#464](https://github.com/yzane/vscode-markdown-pdf/pull/464) | PlantUML を手元の JAR で描く | 外部のサーバーに図を送らずに済む利点がある。これだけなら、`markdown-pdf.plantumlServer` に手元のサーバーを指定すれば今もできる(ガイドに Docker の例あり)。一方、相対パスの `!include` は手元のサーバーでも使えず([#241](https://github.com/yzane/vscode-markdown-pdf/issues/241))、この PR なら使えるため、**[#241](https://github.com/yzane/vscode-markdown-pdf/issues/241) の対応候補**になる。図ごとに Java を起動し、終わるまで拡張機能が止まる。待ち時間の上限もない。設定で指定したプログラムを動かすため、安全面の検討も必要 |
| [#465](https://github.com/yzane/vscode-markdown-pdf/pull/465) | draw.io の図を描く | 新しい記法の追加で、issue の要望はない。draw.io Desktop のインストールが必要で、図ごとに起動する(同じ図は使い回す)。設定が空のままだと、今はコードとして表示される `drawio` のブロックがエラーになり、文書全体を書き出せなくなる。採用するなら、設定したときだけ描く形にする。**不採用寄り** |
| [#469](https://github.com/yzane/vscode-markdown-pdf/pull/469) | 用紙や余白を調整するプレビュー画面([#468](https://github.com/yzane/vscode-markdown-pdf/issues/468)) | 約1,750行で、PDF 表示ライブラリ(pdfjs-dist)を同梱する。採用すると画面の保守が続く。結合テストは実行していないと書かれている。`develop` では `convertMarkdownToHtml` の引数が増えたため、そのままではビルドできない。また、一時 HTML を決まった名前で書き、閉じるときに消すため、**同じ名前のファイルがあると上書きして消す**。採用するなら、`develop` の書き出しと同じ処理(`createTmpHtml` と `removeTmpHtml`)を使う。[#468](https://github.com/yzane/vscode-markdown-pdf/issues/468) の判断とセット |

---

## クローズ・マージ済み(3件・対応不要)

- [#444](https://github.com/yzane/vscode-markdown-pdf/pull/444) — include の重複の修正。v2.2.0 で出荷済み。
- [#449](https://github.com/yzane/vscode-markdown-pdf/pull/449) / [#462](https://github.com/yzane/vscode-markdown-pdf/pull/462) — dependabot。それぞれ [#457](https://github.com/yzane/vscode-markdown-pdf/pull/457) と [#470](https://github.com/yzane/vscode-markdown-pdf/pull/470) に置き換わり、自動でクローズ。

---

## 次に着手する候補

issue と合わせた推奨順は、[issue-triage-wave3.md の「次に着手する候補」](issue-triage-wave3.md#sec-next)にまとめた。
