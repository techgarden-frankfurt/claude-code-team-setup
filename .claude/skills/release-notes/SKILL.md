---
name: release-notes
description: Draft release notes from the commits and merged PRs since the last tag.
argument-hint: '[from-ref] [to-ref]'
disable-model-invocation: true
allowed-tools: Bash(git describe *) Bash(git log *) Bash(git tag *) Bash(gh pr view *)
---

Draft release notes.

Range: `$ARGUMENTS`. If empty, use the latest tag (`git describe --tags --abbrev=0`) to `HEAD`.
If there is no tag yet, use the full history.

1. `git log --no-merges --pretty='%h %s' <from>..<to>`. For squash-merged PRs, the PR number
   is usually in the subject; use `gh pr view` for detail only where the subject is unclear.
2. Group into: **Features**, **Fixes**, **Security**, **Internal** (tooling, CI, docs, refactors).
3. Write each entry for users of the service, not for its developers: what changed for them.
   One line each, with the PR or commit reference.
4. Call out breaking changes and required actions (new env vars, migrations) at the top.
5. Leave out anything you cannot attribute to a commit. Do not invent version numbers.

Return the notes as Markdown. Do not create tags or releases — that is a human step.
