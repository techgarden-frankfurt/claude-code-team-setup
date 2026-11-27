# AI-native SDLC: specification to deployment

This is the workflow the repository is set up for. Claude Code does a large share of the
work in every phase; humans own the decisions between phases. Every arrow marked 🔒 is a
human approval point — nothing crosses it automatically.

```
 Spec ──🔒──▶ Plan ──🔒──▶ Implement ──▶ Review ──▶ Test ──🔒──▶ Merge ──🔒──▶ Deploy
  │           │             │            │          │            │             │
 ticket    /spec-to-     one task     reviewer +  CI: lint,   human PR      CI/CD after
 or doc    tasks         at a time,   security-   types,      approval      merge, with
           (planner)     hooks run    reviewer,   tests,      (CODEOWNERS)  environment
                         tests        /pr-review  Claude PR                 approval
                                                  review
```

## 1. Specification

**Input:** a ticket (e.g. `PROJ-123`) or a short spec doc. **Owner:** product/tech lead.

- Claude can help sharpen a spec: ask it for missing edge cases, unclear acceptance criteria
  and conflicting requirements. It does not decide scope.
- With the Atlassian MCP server connected, Claude reads the ticket directly
  ([mcp-setup.md](mcp-setup.md)).

🔒 **Gate 1 — spec is ready:** acceptance criteria are testable. A human says so.

## 2. Plan

**Tool:** `/spec-to-tasks <ticket or file>` (runs the `planner` subagent in its own context)
or plan mode (Shift+Tab) for small changes.

- Output: ordered tasks, each with files, acceptance criteria and size S/M.
- Open questions come first. If there are any, they go back to the spec owner.
- Architecture-relevant choices get an ADR: `/write-adr <title>`.

🔒 **Gate 2 — plan approved:** the developer (and for larger changes the tech lead) reads
the plan before any code is written. This is the cheapest place to catch a wrong direction.

## 3. Implementation

**Tool:** the main Claude Code session, one task at a time.

- Claude edits; the `PostToolUse` hook formats each file and runs the tests. Failures go
  straight back to Claude ([guardrails.md](guardrails.md)).
- `PreToolUse` hooks and permissions block secrets, force-pushes and deployments, and ask
  before pushing or installing packages.
- After each task: `npm run check`, commit, `/clear` or `/compact` before the next task.
- The developer stays in the loop: reads diffs as they come, redirects early
  (see [pairing-guide.md](pairing-guide.md)).

## 4. Review (local)

**Tools:** `/pr-review` → `reviewer` subagent, plus `security-reviewer` for sensitive areas.

- Findings by severity; blocker/major are fixed before the PR opens.
- The developer reads the full diff. "Claude wrote it" is not a reason to skip this —
  the PR template asks for it explicitly.

## 5. Test (CI)

**Tools:** `.github/workflows/ci.yml` and `.github/workflows/claude-review.yml`.

- CI runs lint, format check, typecheck and tests on every PR. Required status check.
- The Claude review workflow leaves inline comments on the PR. It runs with **read-only**
  repository permissions and may only use the inline-comment tool: it cannot approve,
  push or merge. Its comments are input for the human reviewer, not a verdict.

## 6. Merge

🔒 **Gate 3 — human approval:** branch protection on `main` requires

- the `CI / check` status to pass,
- at least one approving review from a code owner (`.github/CODEOWNERS`),
- for changes to `.claude/`, `.mcp.json` or `.github/`: approval from the security owners
  as well, because those files change what the AI may do for everyone.

Recommended branch protection settings: require PR before merging, require approvals (1),
require review from code owners, dismiss stale approvals on new commits, require status
checks, block force pushes.

## 7. Deployment

🔒 **Gate 4 — release approval:** deployments run from CI after merge, never from a
developer's Claude session (the `guard-bash` hook blocks deploy commands locally). Use a
GitHub environment with required reviewers for production. Release notes are drafted with
`/release-notes` and edited by a human.

## Who owns what

| Phase     | Claude does                        | Human decides              |
| --------- | ---------------------------------- | -------------------------- |
| Spec      | finds gaps, asks questions         | scope, acceptance criteria |
| Plan      | proposes tasks, risks, ADR draft   | approves plan and ADR      |
| Implement | writes code and tests, runs checks | direction, reads diffs     |
| Review    | checklist review, security pass    | which findings matter      |
| Test      | CI review comments                 | —                          |
| Merge     | —                                  | approval (CODEOWNERS)      |
| Deploy    | drafts release notes               | release approval           |
