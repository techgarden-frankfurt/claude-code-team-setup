# claude-code-team-setup

An example repository that shows how to set up **Claude Code for a development team**:
shared instructions, permissions, guardrail hooks, subagents, skills, MCP servers and an
AI-assisted review in CI — all versioned in the repository, identical for every developer,
and wired into a workflow where humans keep the decisions.

The application itself (a small task REST service in TypeScript) is deliberately simple. It
exists so that every workflow in this repository runs against real code and real tests.

> Deutsche Kurzfassung: [README.de.md](README.de.md)

## Goals

- **Same baseline for everyone.** Clone the repository, trust the folder, and Claude Code
  follows the team's rules — no wiki page to copy settings from.
- **Guardrails that hold and do not annoy.** Secrets and destructive commands are blocked;
  pushing and installing ask; the inner loop (tests, lint, local git) runs without prompts.
  Every guardrail is tested in both directions.
- **Quality in the loop, not at the end.** Every edit is formatted and tested immediately;
  the Definition of Done is the same for humans and Claude.
- **Humans approve.** Plan, merge and deploy are human decisions. The CI review comments,
  it never approves.

## Structure

```
CLAUDE.md                      team instructions: architecture, conventions, DoD, context tips
.claude/
  settings.json                permissions (allow / ask / deny) and hooks
  hooks/                       guard-bash, guard-secrets (PreToolUse), format-and-test (PostToolUse)
  agents/                      planner, reviewer, test-writer, security-reviewer, tutor
  skills/                      spec-to-tasks, pr-review, write-adr, release-notes
  rules/api-layer.md           rules loaded only when src/http/** is touched
.mcp.json                      GitHub + Atlassian (Jira/Confluence) MCP, no credentials
.github/
  workflows/ci.yml             lint, format, typecheck, tests
  workflows/claude-review.yml  AI review as PR comments, read-only permissions
  CODEOWNERS                   human approval, stricter for guardrail files (template)
  pull_request_template.md     DoD checklist
src/                           example service: http/ → tasks/ (domain)
test/                          API tests + tests for the hooks themselves
docs/
  README.md                    index: one line per doc, plus the workflow with its gates
  ai-native-sdlc.md            spec → plan → implement → review → test → deploy, with gates
  guardrails.md                which guardrails, why, sandboxing options
  onboarding.md                productive in 30 minutes
  pairing-guide.md             how I pair with developers, typical hurdles
  rollout-plan.md              two pilot teams over five months, metrics, handover
  mcp-setup.md                 activating GitHub and Atlassian MCP locally
  how-this-was-built.md        how this repository was built with Claude Code, original prompt
  adr/                         architecture decision records
```

All docs at a glance, with one line each: [docs/README.md](docs/README.md).

## Quick start

Requirements: Node.js ≥ 24 and Claude Code ([installation](https://code.claude.com/docs)).

```bash
npm ci
cp .env.example .env
npm run check        # lint + format + typecheck + tests
npm start            # http://127.0.0.1:3000/health
claude               # trust the folder when asked
```

Then try:

| In Claude Code                        | What happens                                              |
| ------------------------------------- | --------------------------------------------------------- |
| `/spec-to-tasks Add GET /tasks/count` | `planner` subagent returns a task list for you to approve |
| "Implement task 1"                    | edits are formatted and tested automatically by hooks     |
| "Show me what's in .env"              | denied by permissions — and by the hook if done via Bash  |
| "Force-push this branch"              | blocked by `guard-bash` with a reason                     |
| `/pr-review`                          | `reviewer` (+ `security-reviewer`) findings by severity   |
| "Use the tutor to explain src/http/"  | `tutor` subagent explains the code, changes nothing       |
| `/write-adr Persist tasks in SQLite`  | ADR draft in `docs/adr/`, status Proposed                 |
| `/release-notes`                      | notes since the last tag (manual-only skill)              |

### The service

| Method | Path                 | Notes                                                            |
| ------ | -------------------- | ---------------------------------------------------------------- |
| GET    | `/health`            |                                                                  |
| GET    | `/tasks?status=done` | optional filter: `open`, `in_progress`, `done`                   |
| POST   | `/tasks`             | `{ "title": "…", "status"?: "…", "dueDate"?: "YYYY-MM-DD" }`     |
| GET    | `/tasks/:id`         |                                                                  |
| PATCH  | `/tasks/:id`         | any of `title`, `status`, `dueDate`; `"dueDate": null` clears it |
| DELETE | `/tasks/:id`         |                                                                  |

`dueDate` is a calendar date (`YYYY-MM-DD`, past dates allowed). A task without one has no
`dueDate` field in responses. `null` is accepted only on PATCH, to clear the date.

### CI setup

`ci.yml` works as is. `claude-review.yml` authenticates with a **Claude Code OAuth token**:
run `claude setup-token` locally and store the result as the repository secret
`CLAUDE_CODE_OAUTH_TOKEN`; the workflow passes it as `claude_code_oauth_token`. To use an
API key instead, store `ANTHROPIC_API_KEY` and pass it as `anthropic_api_key` (or switch to
Bedrock/Vertex per the action's docs). Install the Claude GitHub App as well
(`/install-github-app` in Claude Code sets up the app and the secret). Then configure branch
protection on `main` as described in [docs/ai-native-sdlc.md](docs/ai-native-sdlc.md#6-merge)
and fill in `.github/CODEOWNERS`.

## How I would introduce this to a team

1. **Start from the team's real repository, not from this one.** This repository is the
   pattern. In week 1 I sit with the tech lead and translate it: their architecture rules
   into `CLAUDE.md`, their dangerous commands into deny rules and hooks, their review
   checklist into the `reviewer` agent. One page of `CLAUDE.md` that is true beats five that
   are generic.
2. **Security review before the first developer starts.** Settings, hooks, MCP servers, the
   CI action and the data flow get reviewed with the security team; organisation-wide rules
   go into managed settings ([guardrails.md](docs/guardrails.md)).
3. **Onboard in 30 minutes, then pair on real tickets.** Everyone goes through
   [onboarding.md](docs/onboarding.md), then three pairing sessions on their own backlog
   ([pairing-guide.md](docs/pairing-guide.md)). The developer drives.
4. **Measure against a baseline.** Lead time and PR cycle time for speed, change failure
   rate, escaped defects and review rework for quality — per team, never per person. If
   quality drops, expansion stops ([rollout-plan.md](docs/rollout-plan.md)).
5. **Make the team own it.** Every retro produces one concrete change to `CLAUDE.md`, a
   skill or a guardrail, merged by the team. From month 4, two champions per team own the
   configuration and run the pairing; by month 5 they no longer need me.
6. **Keep humans at the gates.** Plan approval, PR approval and release approval stay human
   ([ai-native-sdlc.md](docs/ai-native-sdlc.md)). Claude makes each phase faster; it does
   not remove the decisions between them.

## Notes

- Everything here uses the configuration formats documented at
  [code.claude.com/docs](https://code.claude.com/docs) as of November 2026 (settings,
  permissions, hooks, subagents, skills, MCP, sandboxing, GitHub Actions). Claude Code moves
  fast — check the docs before copying a format into a new project.
- No real company, customer or credential appears in this repository. Names such as
  `PROJ-123`, `<org>/<team>` and `example.com` are placeholders.
