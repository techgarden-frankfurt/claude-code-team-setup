# Rollout plan: two pilot teams, five months

Template for introducing Claude Code in an engineering organisation. Team names, sizes and
numbers are placeholders — the baseline is measured, not assumed.

**Pilot teams:** Team A (product feature team, ~6 developers) and Team B (platform/backend
team, ~5 developers). Two different kinds of work so the result generalises.

**Success means:** at the end of month 5, both teams use the setup without outside help,
own their configuration, and the data shows faster delivery **without** a drop in quality.

## Metrics

Measured per team, monthly, compared with a **baseline from the 4–8 weeks before the pilot**.
Collected from tools the teams already use (Git/GitHub, Jira, CI, incident tracker) — no
new tracking of individuals. Metrics are reported per team, never per person.

| Area       | Metric                                    | Source                | Direction |
| ---------- | ----------------------------------------- | --------------------- | --------- |
| Throughput | Lead time: ticket "in progress" → merged  | Jira + GitHub         | ↓         |
| Throughput | PR cycle time: opened → merged            | GitHub                | ↓         |
| Throughput | Time to first review                      | GitHub                | ↓         |
| Quality    | Change failure rate (rollback/hotfix)     | Deploys + incidents   | = or ↓    |
| Quality    | Escaped defects per release               | Jira bugs             | = or ↓    |
| Quality    | Review rework: commits after first review | GitHub                | = or ↓    |
| Quality    | Test coverage of changed lines            | CI                    | = or ↑    |
| Adoption   | Active users per week / team size         | Claude Code analytics | ↑         |
| Adoption   | Share of PRs that used Claude Code        | PR template checkbox  | ↑         |
| Experience | Developer survey (5 questions, monthly)   | Survey                | ↑         |

**Guardrail metric:** if change failure rate or escaped defects rise noticeably for two
months in a row, we stop expanding and fix the process first. Speed bought with quality
is not a result.

## Timeline

### Month 1 — Foundation

- Week 1: kickoff with both teams and their leads; agree on goals and metrics; capture
  baseline. Security/IT review of the setup (settings, hooks, MCP, CI action, data flow).
- Week 1–2: adapt this repository's configuration to each team's real repository:
  `CLAUDE.md`, permissions, hooks, CI review workflow. Managed settings with IT.
- Week 2–4: onboarding ([onboarding.md](onboarding.md)) and first pairing session per
  developer ([pairing-guide.md](pairing-guide.md)).
- **Exit criterion:** every developer has merged at least one PR made with Claude Code.

### Month 2 — Daily use

- Second pairing session per developer, on their own workflow.
- Weekly 30-minute clinic: questions, blocked commands, CLAUDE.md improvements.
- Introduce skills (`/spec-to-tasks`, `/pr-review`) and the CI review workflow.
- Enable the sandbox for developers on supported systems.
- **Exit criterion:** ≥ 70 % weekly active; first team-authored change to CLAUDE.md/skills.

### Month 3 — Mid-pilot review

- Compare metrics with the baseline; survey; retro with each team.
- Decide: what to standardise, what to drop, which team-specific skills to add.
- Third pairing session focused on review and hard cases.
- Steering meeting with engineering leadership: continue / adjust / stop.

### Month 4 — Ownership moves to the team

- Each team names **two Claude Code champions**. They run the clinic; I attend.
- Champions own `CLAUDE.md`, `.claude/` and the CI review workflow (CODEOWNERS).
- Champions pair with the next colleagues; I sit in and give feedback.
- Write the internal playbook from what actually worked (based on these docs).

### Month 5 — Handover and recommendation

- Final metrics and survey against the baseline.
- Handover checklist (below) completed with the champions.
- Recommendation for the wider rollout: which teams next, which setup, what support.
- I step back to on-call support; the champions run the program.

## Handover checklist

- [ ] Champions named, CODEOWNERS updated, they have merged guardrail changes themselves
- [ ] Champions have run at least two pairing sessions without me
- [ ] Clinic runs without me
- [ ] Metrics dashboard owned by the team lead, refreshed monthly
- [ ] Playbook and onboarding docs live in the team's own repository
- [ ] Escalation path for security questions agreed with the security team
- [ ] Open issues documented with owners

## Risks

| Risk                                   | Mitigation                                                          |
| -------------------------------------- | ------------------------------------------------------------------- |
| Pilot coincides with a deadline crunch | Agree a start date with team leads; pause clinics, not pairing      |
| Quality drops while speed rises        | Guardrail metric above; review stays human; DoD unchanged           |
| Low adoption by sceptics               | No mandate in the pilot; pairing on their own tasks; honest results |
| Data protection / IP concerns          | Security review in week 1; managed settings; no secrets in context  |
| Metrics gamed or misread               | Team-level only; several metrics together; trends, not targets      |
| Dependency on the external coach       | Champions from month 4; handover checklist                          |
