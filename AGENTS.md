# Superpowers Plugin Conventions

These rules apply only to plan/spec files managed by the `superpowers` plugin under `docs/superpowers/`.

- Plan and spec files must be written in Japanese.
- Filename format: `YYYYMMDD-NN-<topic>-design.md` (specs), `YYYYMMDD-NN-<topic>.md` (plans). `NN` is the sequential number within the same date — check existing files before creating a new one. This overrides the superpowers skill default of `YYYY-MM-DD-`.

# Coding Rules

- Code comments must be written in English.

# Release Notes

- `CHANGELOG.md` is the single source of truth for release history. Each version groups entries under `### Breaking Changes` / `### Changes` / `### Fixes` subheadings. VS Code Marketplace renders this file directly.
- GitHub Release body: paste the `CHANGELOG.md` entry for the released version verbatim.
- `README.md` / `README.ja.md` upper sections surface a short excerpt:
  - `## What's New`: one-line bullets scoped to **v2 and later**, each ending with a link to the matching section of the user guide (`guide/<lang>/`) for detail. No prose blocks.
  - `## Breaking Changes`: entries scoped to **v2 and later**, each linking to the guide section that explains the change (`guide/<lang>/migration.md`, `troubleshooting.md` or `chromium.md`).
- README bottom section is `## [Change Log](CHANGELOG.md)` with only a pointer sentence — no CHANGELOG excerpts.
- Do not introduce a separate `RELEASE_NOTES.md` layer (a 2026-04-20 design attempt was rejected; see `docs/superpowers/specs/20260420-03-release-notes-file-design.md`).

# User Guide

- `guide/` holds user-facing documentation; `docs/` is for development only.
- Write details in the guide and link to them from the README. Keep the README an overview; do not add detailed explanations to it.
- `guide/en/` and `guide/ja/` use the same file names and the same explicit anchors (`<a id="..."></a>` right before the heading). Update both in the same commit.
- File names and explicit anchors that have reached `master` are never renamed or deleted. When moving a section, leave the anchor in its original place with a link to the new location. When adding a section that issue replies will link to, append its anchor to `test/fixtures/guide-published-anchors.txt`.
- URL form for issue replies: `https://github.com/yzane/vscode-markdown-pdf/blob/master/guide/<en|ja>/<file>.md#<anchor>`. A `blob/master` link resolves only after the change has been released to `master`.
- Do not remove the `<a id>` anchors under the README `## Getting Started` and `## Documentation` sections (`## はじめかた` and `## ドキュメント` in `README.ja.md`); they catch the old README anchors.

# Development Workflow

This repository follows the GitFlow branching model without `hotfix/*`. All bug fixes go through `develop` via `bugfix/*`. `master` is updated only when publishing to the VS Code Marketplace, so it always reflects the latest published release.

Branches (all working branches are created from `develop` and merged back into `develop`):

- `master`: production — matches the latest Marketplace release
- `develop`: integration
- `feature/<name>`, `release/<version>`, `bugfix/<name>`: working branches

Rules:

- Do not change this branching model. Do not use `hotfix/*`, and do not assume `main` exists.
- Never delete `develop`. Never commit directly to `master` or `develop` — all changes arrive via merges. When changes need to be committed while on `develop`, ask the user which branch type (`feature/*`, `release/*`, or `bugfix/*`) to create first.
- Working branches (`feature/*`, `release/*`, `bugfix/*`) are created as isolated `git worktree` under `.worktrees/`, not via `git checkout` on the main tree.
- Update `master` only by merging from `develop` at Marketplace publish time. Never merge `release/*` or any other branch directly into `master`.
- Before any merge operation (integration into another branch, including `git merge` and PR merges), show a confirmation message and wait for user approval — even in auto-accept mode.
- Claude never pushes to `origin` (branches or tags), even in auto-accept mode. When a push is needed, give the user the exact command and what it will push; the user runs it.
- Claude never posts replies or comments on GitHub issues and PRs. Prepare the full text in a fenced code block with a Japanese translation, for one issue or PR at a time; the user posts it.
- Never make any other change to an issue or PR on GitHub (edit, close, reopen, labels) without approval, asked for one issue or PR at a time.
- When delegating to subagents, always pass the current branch name and require them to stay on it.

# Review

- Use the Superpowers skills from design through final verification, including their standard independent review after each task during implementation.
- Run full reviews with two models, Fable 5.2 and Codex (GPT-6.2 Sol):
  - Normal feature: once on the spec and plan together, before asking the user to approve them and before implementation; once on the whole diff against `develop`, before asking to merge.
  - High-impact design (many design options, security, or a large effect on existing behavior): additionally once on the spec alone, before writing the plan.
  - Small fix without a spec: only the review before asking to merge.
  - Documentation-only change: none.
- The model that did the implementation checks each finding against the actual code and fixes it. Report findings that are not adopted, with the reason.
- Every code fix made after a full review is re-reviewed by Codex alone. Make all the fixes first, then re-review once, covering only the fix diff and the places it affects: is each finding resolved, and did anything new break? Documentation-only fixes are exempt.
- If a re-review finds problems, fix them and re-review again without asking the user, up to four re-reviews. Stop earlier when only minor problems remain (unlikely in normal use, with no security risk, data loss, or broken output), and list them when asking to merge.
- When the models disagree, the model that did the implementation decides by checking the actual code, and reports the decision with the reason.
- Ask the user to decide only when a serious problem remains after the fourth re-review, or when a fix would change the approved spec.

# Release Process

The full step-by-step procedure for cutting a Marketplace release (release branch → master merge → tag → GitHub Release → `vsce publish`) lives in [`docs/release-process.md`](docs/release-process.md). Reference it whenever a `release/x.x.x` branch is being prepared.

Naming conventions encoded in past releases (immutable):

- Release tags use the unprefixed `x.x.x` form (annotated). The series `1.0.0` … `2.1.0` is unbroken.
- The `master` merge commit message at publish time follows `Merge branch 'develop' into master for x.x.x release`.

# Branch Completion

- On branch completion, default to a local merge into `develop` (still subject to the merge-confirmation rule above).
- Do not present the default completion-options menu unless the user explicitly asks for alternatives.

# Precedence

1. Explicit user instruction
2. These project instructions (`AGENTS.md` / `CLAUDE.md`)
3. Existing repository conventions
4. Tool or skill defaults
