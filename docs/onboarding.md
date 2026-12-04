# Onboarding: productive in 30 minutes

For a developer who has never used Claude Code in this repository. The team configuration
comes with the clone — there is nothing to copy by hand.

## 0–5 min: install and log in

```bash
# Node.js ≥ 24 for the project itself (node --version)
# Claude Code: use the installer from the official docs (code.claude.com/docs)
claude --version
```

Start `claude` once anywhere and log in with the company account (SSO / Console / Bedrock /
Vertex, whatever your organisation uses). Ask your lead if unsure — do not create a private
account for work code.

## 5–10 min: clone and check

```bash
git clone <repo-url> && cd claude-code-team-setup
npm ci
cp .env.example .env        # fill in locally; Claude cannot read this file
npm run check               # must be green before you start
```

## 10–15 min: first session

```bash
claude
```

1. **Trust the folder** when asked. Only then do the team's `allow` rules apply.
2. **MCP servers:** Claude asks whether to enable the servers from `.mcp.json`. Say yes to
   the ones you have access to; details in [mcp-setup.md](mcp-setup.md). You can skip this
   on day one.
3. Run `/permissions` and `/hooks` and look at what the team configured. Two minutes here
   saves a lot of "why did it ask me that?".
4. Ask Claude: "Which subagents, skills and hooks are available in this project?" — the
   subagents should be `planner`, `reviewer`, `test-writer`, `security-reviewer` and `tutor`.
5. Ask: "Use the tutor to explain how a request reaches `src/tasks/`." It reads the code,
   explains it with file references and ends with three questions to check yourself.

## 15–25 min: a real task, end to end

Ask Claude:

> Add a `GET /tasks/count` endpoint that returns `{ "open": n, "in_progress": n, "done": n }`.
> Plan first.

Watch for:

- Claude proposes a plan before editing (CLAUDE.md asks for it). Correct it if you disagree.
- After edits, the hook formats and runs tests. If a test fails, Claude sees it and fixes it.
- Ask for `/pr-review` at the end and read the findings.

Then throw the change away (`git restore . && git clean -fd src test`) — or keep it and
open your first PR.

## 25–30 min: the five things to remember

1. **One task per session.** `/clear` between tasks; `/compact` when a task gets long.
2. **Plan before code** for anything bigger than one file: `/spec-to-tasks`.
3. **Read every diff.** You are the author of what you merge.
4. **Blocked is information.** If a hook or permission blocks something, read the reason.
   If it is a false positive, open a PR with a test case — do not work around it.
5. **Personal preferences** go into `CLAUDE.local.md` or `.claude/settings.local.json`
   (both gitignored), team agreements into `CLAUDE.md` / `.claude/settings.json` via PR.

## Cheat sheet

| Command                  | Use it for                              |
| ------------------------ | --------------------------------------- |
| Shift+Tab                | cycle permission modes, incl. plan mode |
| `/spec-to-tasks <spec>`  | plan from a ticket or spec              |
| `/pr-review [PR]`        | checklist + security review             |
| `/write-adr <title>`     | document a decision                     |
| `/release-notes`         | draft notes since the last tag          |
| `/context`, `/compact`   | see and reduce context use              |
| `/clear`                 | new task, fresh context                 |
| `/permissions`, `/hooks` | see what is allowed and enforced        |
| `/mcp`                   | connect and authenticate MCP servers    |
