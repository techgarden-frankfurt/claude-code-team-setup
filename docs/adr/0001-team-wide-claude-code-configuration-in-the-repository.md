# 0001. Team-wide Claude Code configuration lives in the repository

- Status: Accepted
- Date: 2026-11-27
- Deciders: tech lead, security owner (roles)

## Context

Developers configure Claude Code individually. Without a shared setup, permissions,
instructions and guardrails differ per laptop: one developer's Claude may read `.env`,
another's force-pushes, and nobody knows which instructions the reviewer's Claude followed.
We want the same baseline for everyone, reviewed like code.

## Options

### Option A — Configuration in the repository (`CLAUDE.md`, `.claude/`, `.mcp.json`)

- Pro: versioned, reviewed via PR, identical for everyone after `git pull`.
- Pro: changes are visible and attributable; guardrails are tested in CI.
- Con: developers can override locally; not a hard policy.

### Option B — Managed settings only (distributed by IT)

- Pro: enforced, cannot be overridden.
- Con: slow to change, not team-specific, invisible to developers.

### Option C — Do nothing, document recommendations in the wiki

- Pro: no effort.
- Con: drifts immediately; no enforcement, no tests.

## Decision

Option A for the team's working agreement, combined with a small set of managed settings for
rules that must hold organisation-wide (Option B for policy only).

## Consequences

- `.claude/`, `.mcp.json` and `CLAUDE.md` are code-owned and reviewed by security owners.
- Hook behaviour is covered by `test/hooks.test.ts`.
- Personal preferences go to `CLAUDE.local.md` and `.claude/settings.local.json` (gitignored).
