# Docs index

| File                                                                                                                                   | What it covers                                                                                                                         | Key line                                                                                                                                                                 |
| -------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [ai-native-sdlc.md](ai-native-sdlc.md)                                                                                                 | The workflow from spec to deployment, which tool Claude uses in each phase and who owns what.                                          | Claude does a large share of the work in every phase; humans own the decisions between phases.                                                                           |
| [guardrails.md](guardrails.md)                                                                                                         | The six guardrail layers (permissions, hooks, sandbox, CI, human review), what each catches and the sandboxing options.                | The sandbox is the real boundary for Bash commands and their subprocesses; it does not cover the built-in Read and Edit tools, where the deny rules are the enforcement. |
| [onboarding.md](onboarding.md)                                                                                                         | A 30-minute path for a new developer: install, clone, first session, one real task end to end, and a cheat sheet.                      | Blocked is information: read the reason, and fix a false positive with a PR and a test, not a workaround.                                                                |
| [pairing-guide.md](pairing-guide.md)                                                                                                   | How pairing sessions with developers are run, typical hurdles and what helps, and the handover to the team.                            | The goal is that the developer leaves able to do it alone, on their own code, the next morning.                                                                          |
| [rollout-plan.md](rollout-plan.md)                                                                                                     | A five-month template for two pilot teams, with metrics against a baseline, a month-by-month timeline, risks and a handover checklist. | If change failure rate or escaped defects rise for two months in a row, expansion stops; speed bought with quality is not a result.                                      |
| [mcp-setup.md](mcp-setup.md)                                                                                                           | How to activate the GitHub and Atlassian MCP servers from `.mcp.json` locally, plus troubleshooting.                                   | `.mcp.json` contains no credentials: the GitHub token comes from each developer's environment, Atlassian uses browser OAuth.                                             |
| [how-this-was-built.md](how-this-was-built.md)                                                                                         | How this repository was built with Claude Code, including the original prompt that set the rules.                                      | Commits made with Claude carry a `Co-Authored-By` trailer, so the Git history shows which changes were AI-assisted.                                                      |
| [adr/0001-team-wide-claude-code-configuration-in-the-repository.md](adr/0001-team-wide-claude-code-configuration-in-the-repository.md) | Why the team's Claude Code configuration lives in the repository rather than only in managed settings or a wiki.                       | Repository configuration is the team's working agreement; managed settings are used only for organisation-wide policy.                                                   |

## The workflow at a glance

From [ai-native-sdlc.md](ai-native-sdlc.md). Each 🔒 is a human gate; nothing crosses it
automatically.

```
 Spec ──🔒──▶ Plan ──🔒──▶ Implement ──▶ Review ──▶ Test ──🔒──▶ Merge ──🔒──▶ Deploy
```

1. **Spec is ready:** acceptance criteria are testable, and a human says so.
2. **Plan approved:** the developer (and for larger changes the tech lead) reads the plan
   before any code is written.
3. **Human approval to merge:** CI passes and a code owner approves; changes to `.claude/`,
   `.mcp.json` or `.github/` also need the security owners.
4. **Release approval:** deployments run from CI after merge, never from a Claude session,
   with required reviewers for production.
