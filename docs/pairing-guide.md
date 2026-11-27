# Pairing guide

How I pair with developers who are adopting Claude Code. The goal of a pairing session is
not to show what the tool can do — it is that the developer leaves able to do it alone,
on their own code, the next morning.

## Format

- **60–90 minutes**, on the developer's machine, on a real ticket from their backlog. Demo
  repositories (including this one) are for the first 15 minutes at most.
- **The developer drives**, I navigate. I type only to show a command once.
- **Three sessions per developer** in the pilot: week 1 (basics), week 3 (their own
  workflow), week 6 (review and edge cases). Then on request.

## Session structure

1. **5 min — pick the task.** Small enough to finish: one endpoint, one bug, one refactor.
2. **10 min — plan together.** The developer writes the prompt; we read Claude's plan and
   correct it _before_ code is written. This is where most of the learning happens.
3. **40 min — implement.** I interrupt for: unread diffs, drifting scope, long sessions
   without `/compact`, and "accept all" reflexes.
4. **10 min — review.** `/pr-review`, then the developer explains the diff to me as if I
   were the PR reviewer. If they cannot, it is not done.
5. **5 min — retro.** One thing that worked, one that did not, one change to `CLAUDE.md`
   or a skill that would have helped. That change becomes a PR the same day.

## Typical hurdles and what helps

| Hurdle                                             | What I do                                                                             |
| -------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Prompts too vague ("fix the tests")                | Ask: what is done when it works? Put that sentence in the prompt.                     |
| Prompts too detailed (writing the code in English) | Give the goal and the constraints, let Claude propose; correct the plan.              |
| Accepting edits without reading                    | Switch back to asking per edit for a while; read diffs out loud together.             |
| One endless session, quality drops                 | Show `/context`; `/clear` per task; delegate searches to subagents.                   |
| Fighting the guardrails                            | Read the block reason together. Real false positive → PR with a test.                 |
| "It's faster if I do it myself"                    | Often true for 5-line changes — say so. Focus on tasks where it is not.               |
| Distrust after one bad result                      | Look at _why_: missing context in CLAUDE.md? No plan? Fix the cause.                  |
| Over-trust ("tests are green, ship it")            | Ask what the tests do not cover. Tests written by Claude test Claude's understanding. |
| Senior developers feel deskilled                   | Give them the hard parts: planning, review, CLAUDE.md and guardrail ownership.        |
| Juniors learn less                                 | Ask them to explain the plan and diff; use Claude to explain unknown code.            |

## What I watch for (and write down for the rollout metrics)

- Time from "task picked" to "first useful plan"
- How often the plan had to be corrected, and why
- Interventions per session (and which kind)
- Missing context that a `CLAUDE.md` line or a skill would have provided

## Handover

From week 6 on, a developer from the pilot team pairs with the next person and I sit in.
The pairing guide itself is a living document — the team edits it, not me.
