---
name: pr-review
description: Review a pull request or the current branch against the team checklist and the security focus areas. Use when asked to review a PR, a branch or "my changes".
argument-hint: '[PR number, or empty for the current branch]'
allowed-tools: Bash(git diff *) Bash(git log *) Bash(gh pr view *) Bash(gh pr diff *)
---

Review: $ARGUMENTS

1. Get the change:
   - With a PR number: `gh pr view <n>` for intent, `gh pr diff <n>` for the diff.
   - Without: `git log --oneline main..HEAD` and `git diff main...HEAD`, plus `git diff` for
     uncommitted work.
2. Delegate to the `reviewer` subagent with the diff and the stated intent.
3. If the change touches request handling, dependencies, `.claude/`, `.mcp.json` or
   `.github/`, also delegate to the `security-reviewer` subagent.
4. Merge both results into one list, most severe first, deduplicated.

Output the combined review. Do not post it, approve or merge anything — the human owner of
the PR decides what to do with it.
