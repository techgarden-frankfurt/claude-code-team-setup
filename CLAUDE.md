# Task service — team instructions for Claude Code

A small REST service for tasks (`src/`), used as the reference project for our Claude Code
setup. TypeScript runs directly on Node ≥ 24 (type stripping) — there is no build step.

## Commands

```bash
npm run check      # lint + format check + typecheck + tests — the Definition of Done
npm test           # tests only (node:test)
npm run format     # prettier --write
npm start          # http://127.0.0.1:3000
```

## Architecture rules

- **Layers:** `src/http/` (routing, request/response) → `src/tasks/` (domain: types,
  validation, service). The domain never imports from `src/http/` or `node:http`; eslint
  enforces this.
- **Validation** lives in `src/tasks/validation.ts` and returns `Result<T>`. Routes do not
  validate inline.
- **Errors:** routes throw `HttpError`; `src/app.ts` turns everything else into a generic 500.
  Never send stack traces or internal messages to clients.
- **No new runtime dependencies** without an ADR (`/write-adr`). Dev dependencies need a
  sentence in the PR description.
- Only erasable TypeScript (no `enum`, no parameter properties, no namespaces) — Node strips
  types, it does not compile them. Relative imports carry the `.ts` extension.

## Conventions

- Names say what, comments say why. English in code, comments and commits.
- Commits: imperative subject ≤ 72 characters (`Add status filter to GET /tasks`).
- One task per branch: `feature/<short-name>` or `fix/<short-name>`.
- Tests next to behaviour: every change in `src/` comes with a test in `test/` that fails
  without it. HTTP tests use `createApp()` on port 0.

## Definition of Done

A task is done when **all** of these hold — say which ones you verified:

1. `npm run check` is green (lint, format, typecheck, tests).
2. New behaviour has tests, including at least one rejection path.
3. The `reviewer` subagent found no blocker/major issue, or they are fixed.
4. Docs updated where behaviour or setup changed (`README.md`, `docs/`, `.env.example`).
5. A human has read the diff. You never push, merge or deploy on your own.

## Working with Claude in this repo

- **Plan first** for anything touching more than one file: `/spec-to-tasks` or plan mode
  (Shift+Tab). Implement one task at a time, run `npm run check`, then move on.
- Hooks format every file you edit and run the tests after changes in `src/` or `test/`.
  When a hook reports failing tests, fix them before doing anything else.
- `.env`, `secrets/` and key files are off-limits — not even to "check a value". Variable
  names are in `.env.example`.
- Pushing, opening PRs, installing packages and resets ask for confirmation. Force-push,
  `sudo` and deployments are blocked. Do not try to work around a block; explain what you
  wanted to do and let the human decide.

## Context management

- Keep sessions to one task. Start a new task with `/clear`; project instructions reload.
- Before a long task, check `/context`. Around half full: `/compact` with a focus, e.g.
  `/compact keep the task list and failing test names`.
- Delegate wide searches and reviews to subagents (`reviewer`, `security-reviewer`) so the
  main conversation keeps the conclusions, not the file dumps.
- Reference files with `@path` instead of pasting their content.
- Path-specific rules live in `.claude/rules/` and load only when matching files are touched.
- Personal notes go into `CLAUDE.local.md` (gitignored), not into this file.
