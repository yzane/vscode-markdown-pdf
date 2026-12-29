# 棚卸しで見つかったドキュメントの修正 設計書

- 作成日: 2026-12-29
- ブランチ: `feature/triage-documentation`（`develop` から作成）
- 関連: `docs/issue-triage-wave1.md`、`docs/issue-triage-wave2.md`（README 追記候補 R1〜R15）

## 1. 目的

Wave 1・Wave 2 の棚卸しで挙がったドキュメントの不足のうち、ガイドに未記載のものを追記し、作り手のレビュー（2026-12-29）で分かりにくいと指摘された箇所を書き直す。製品コードは変更しない。

## 2. 変更内容

| # | 対象 | 内容 |
|---|---|---|
| 1 | `features.md` | R15（#263）: 見出しの直前に `<a id>` を置いて好きな ID でリンクする方法。アンカー `custom-heading-id` |
| 2 | `chromium.md` | リモート環境（WSL、SSH、Dev Container）では接続先にブラウザと共有ライブラリが必要なこと。アンカー `remote-environments` |
| 3 | README、`CHANGELOG.md` | 2.2.0 の記載の訂正: `"gfm-allow-style"` では `<style>` は除去されない |
| 4 | `options.md` | `%%ISO-DATETIME%%` / `%%ISO-DATE%%` / `%%ISO-TIME%%` は UTC で出力すること |
| 5 | `features.md` | `plantuml` フェンスでガント図・マインドマップを書く方法 |
| R2 | `usage.md`、`options.md` | 対応キーを数で書かず、オプション一覧に「Front matter」の列を設ける。対応する設定が増えたら ✓ を足す |
| R3 | `options.md`、`styling.md` | `styles` のパスの詳細は `styling.md` にまとめ、`options.md` は要点とリンクだけにする |
| R5 | `headers-footers.md` | 画像を Base64 に変換するコマンドと、サンプル4つの出力画像。クラスのサンプルは左端に張り付いていたため `margin-left: 1cm` を追加 |
| R9・R10 | 日本語版 | 「地の文」を「文章の中で」に、「版」を「バージョン」に直す |
| R11 | `chromium.md` | プロキシの節を、いつ必要になる設定かの説明から始める。証明書が差し替えられる環境の説明と見分け方を追加 |

## 3. 対象外

- R1（#405）: 空文字のテンプレートで Chromium の既定のヘッダーが出る件は、コードの修正で扱う。修正時に `headers-footers.md` と `options.md` の説明も直す。
- R4: README の改ページの紹介は残す。
- 公開済みの GitHub Release 2.2.0 の本文は変更しない。

## 4. 確認方法と結果

拡張機能を VS Code 上で動かし、実際にエクスポートして確認した（2026-12-29、Windows 11）。

- `<a id="install"></a>` へのリンクは、PDF でも見出しのあるページを指す。`{#custom}` は文字として出力される。
- `plantuml` フェンスのガント図とマインドマップは描画される。フェンスを使わない `@startmindmap` は描画されない（#190 の残課題）。
- ヘッダーの4つのサンプルは、ガイドに書いたテンプレートをそのまま読み込んで出力した。画像（`guide/images/header-*.png`）は、PDF の1ページ目の上端を画像にしたもの。
- Base64 の変換は、PowerShell と `base64 -w 0` の結果が一致する。macOS のコマンドは未確認。
- リモート環境とプロキシの節は、コードと Wave 1 の調査結果を基に書いた。プロキシ環境での動作は未確認。
