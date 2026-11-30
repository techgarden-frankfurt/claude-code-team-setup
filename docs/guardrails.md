# Guardrails

The guardrails are layered. Each layer catches what the one before misses; none of them is
sufficient alone.

**Hooks and Bash permission rules are not a security boundary.** They catch mistakes and
known-bad commands, but anyone — or any prompt — determined to get around them can. What
Bash commands and their subprocesses can actually reach is decided only by the sandbox
(layer 4), and only as long as its escape hatches stay closed (`excludedCommands`,
`allowUnsandboxedCommands`). The sandbox does not cover the built-in Read and Edit tools;
for those, the `Read(…)`/`Edit(…)` deny rules are the enforcement. The remote is protected
by CI and branch protection (layer 5), not by anything on a developer machine.

The principle: **make the safe path the default and the dangerous path
impossible or explicit** — without making Claude so restricted that people turn it off.

| Layer                     | Where                               | Catches                                  | Bypassable?                  |
| ------------------------- | ----------------------------------- | ---------------------------------------- | ---------------------------- |
| 1. Permissions            | `.claude/settings.json`             | known-bad tool calls by prefix/path      | yes, by rephrasing a command |
| 2. PreToolUse hooks       | `.claude/hooks/guard-*.mjs`         | dangerous patterns anywhere in a command | yes, by obfuscation          |
| 3. PostToolUse hook       | `.claude/hooks/format-and-test.mjs` | broken tests, unformatted code           | n/a (quality, not security)  |
| 4. Sandbox (optional)     | `sandbox` settings / devcontainer   | file and network access at OS level      | no — this is the boundary    |
| 5. CI + branch protection | `.github/`                          | everything that reaches a PR             | no, server-side              |
| 6. Human review           | PR approval                         | wrong direction, subtle bugs             | —                            |

## 1. Permissions

Evaluation order is **deny → ask → allow**; the first match wins, and an allow rule can
never carve an exception out of a deny rule.

**Deny** — things Claude must never do, even when asked:

- Read and Edit `.env` variants (`.env`, `.env.local`, `.env.*.local`, `.env.development`,
  `.env.dev`, `.env.test`, `.env.production`, `.env.prod`, `.env.staging`). Each variant is
  listed explicitly: a catch-all `.env.*` would also deny `.env.example`, and an allow rule
  cannot carve it back out. `.env.example` stays readable and editable: it holds names, not
  values. Unlisted names such as `.env.qa` are caught only by the hooks for Bash and Edit,
  not for Read — add them here when a project introduces one.
- Read `secrets/**`, `*.pem`, `*.key`, `~/.ssh`, `~/.aws`, `~/.config/gh`.
- Edit `.github/workflows/**` — CI is the referee; the player does not rewrite the rules.
  Workflow changes are made by a human.
- `git push --force`, `sudo`, `npm run deploy`.

**Ask** — legitimate, but with consequences outside the working tree: `git push`,
`git reset`, `git rebase`, `npm install`/`uninstall`/`publish`, `gh pr create/merge`,
`gh release`, `WebFetch`.

**Allow** — the inner loop, so Claude does not interrupt for it: `npm test`, `npm run
lint/typecheck/format/check`, read-only git, `git add`/`commit` (local and reversible),
read-only `gh`.

> **Important:** the docs are explicit that Bash permission patterns are _not_ a security
> boundary. `Bash(git push --force *)` does not match `git push origin main --force`, and
> nothing stops `sh -c '…'`. That is why layer 2 exists, and why layer 4 is the only real
> boundary.

`allow` rules in a project's `.claude/settings.json` take effect only after a developer has
trusted the folder; `deny` and `ask` apply immediately. `defaultMode: auto` and
`bypassPermissions` are deliberately not set — Claude Code ignores them in project settings
anyway; they belong in user or managed settings.

## 2. PreToolUse hooks

`guard-bash.mjs` (matcher `Bash`) inspects the whole command line and blocks:

- recursive deletes of `/`, `~`, `..`, `*`
- any force push (`--force`, `-f`, `--force-with-lease`, `+refspec`), anywhere in the
  command, also with global git options in between (`git -C dir push -f`)
- pushes that delete remote branches: `--delete`/`-d`, `origin :branch`, `--mirror`,
  `--prune`
- `curl … | sh` and `wget … | bash`
- any reference to `.env` files except `.env.example` (`cat`, `grep`, `source`, `.env*`, …)
- `sudo`, deploy commands (`npm run deploy`, `terraform apply`, `kubectl apply`, `helm …`)
- `--no-verify` on commit/push

What it deliberately does not catch — `sh -c`, variables, aliases, `cat .en?`,
`grep -r TOKEN .` — is listed at the top of `guard-bash.mjs`. Chasing those with ever more
complex regexes would mainly produce false positives; the sandbox covers them instead.

`guard-secrets.mjs` (matcher `Write|Edit`) blocks writes to `.env` files and content that
looks like a credential: AWS keys, GitHub tokens, Anthropic keys, Slack tokens, private key
blocks, and `password = "…"`-style assignments with long literal values.

Both answer with the current JSON protocol (`hookSpecificOutput.permissionDecision: "deny"`
plus a reason). Claude sees the reason and can explain or choose another approach.

**The hooks are tested** (`test/hooks.test.ts`) in both directions: what must be blocked and
what must keep working. A guardrail that blocks `rm -rf node_modules` gets disabled by
frustrated developers within a week — false positives are a real risk, not a cosmetic one.

## 3. PostToolUse: format and test

After every `Write`/`Edit`, `format-and-test.mjs` runs prettier on the file and, for files
in `src/` or `test/`, the whole test suite. On failure it returns `decision: "block"` with
the test output, so Claude sees the failure next to its own edit and fixes it immediately.

This works because the suite runs in well under a second. **When the suite gets slower than
a few seconds**, move the test run to a `Stop` hook (runs once when Claude finishes a turn)
or run only the affected test file in the hook and the full suite in the `Stop` hook.

## 4. Sandboxing options

Permissions and hooks decide what Claude _tries_. A sandbox decides what a process _can_
do, including every subprocess of every command. Three options, from light to strong:

**a) Built-in sandbox** (`/sandbox`, macOS and Linux/WSL2). Runs Bash commands with OS-level
filesystem and network isolation. A team default could look like this — add it to
`.claude/settings.json` once every developer machine supports it:

```json
{
  "sandbox": {
    "enabled": true,
    "network": {
      "allowedDomains": ["registry.npmjs.org", "github.com", "api.github.com"]
    }
  }
}
```

Commands that cannot run sandboxed (e.g. `docker compose *`) go into
`sandbox.excludedCommands`. With `sandbox.autoAllowBashIfSandboxed: true`, sandboxed
commands run without permission prompts — a big usability win once the sandbox is trusted.

**b) Dev container.** Anthropic publishes a reference dev container (`devcontainer.json`,
`Dockerfile`, `init-firewall.sh`) at
`github.com/anthropics/claude-code/tree/main/.devcontainer`, with a default-deny egress
firewall. Use it for unattended or long-running work. Do not mount host secrets such as
`~/.ssh` or cloud credentials into it; Claude can still modify everything in the mounted
workspace.

**c) Remote/cloud sessions** for work that should never touch a developer laptop at all.

**Recommendation for the pilot:** start with layers 1–3 + 5–6 (works everywhere, no setup),
enable (a) for developers on supported systems in month 2, and use (b) for anyone who wants
to run Claude with fewer prompts.

## Organisation-wide: managed settings

Everything in this repository can be overridden by a developer's local settings. Rules that
must hold for the whole organisation (e.g. "never read `~/.aws`", disabling
`bypassPermissions`) belong in **managed settings**, distributed by IT. Project settings are
the team's agreement; managed settings are policy.

## Changing a guardrail

Guardrail files are code-owned by the security owners (`.github/CODEOWNERS`) and are
reviewed by the `security-reviewer` subagent. Process: open a PR that explains the false
positive or the gap, add a test case to `test/hooks.test.ts`, get two approvals.
