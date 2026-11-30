#!/usr/bin/env node
// PreToolUse guard for Bash. Second line of defence behind permissions.deny:
// permission patterns match command prefixes only, so `git push origin main
// --force` or `cat .env` slip through them. This script looks at the whole
// command line. It is still pattern matching, not a security boundary; the
// sandbox is (see docs/guardrails.md).
//
// Deliberately NOT covered — catching these would need a shell parser, and an
// ever-growing regex would mostly add false positives:
//   - indirection: `sh -c "…"`, aliases, variables (`P=push; git $P -f`), eval
//   - global git options with a separate argument other than -C/-c
//     (`git --git-dir .git push -f`; the `--git-dir=.git` form is caught)
//   - .env globs that do not spell `.env` (`cat .en?`) and indirect reads
//     (`grep -r TOKEN .`, `tar c .`)
// The sandbox and branch protection are the answer to those, not this file.
//
// Known false positives, accepted: text inside quotes is not parsed, so a commit message
// that mentions `.env.local` or "git push -d" is blocked. Rephrase the message.
import { denyToolUse, readHookInput } from './lib.mjs';

// `git push`, also with global options in between: `git -C dir push`, `git -c k=v push`,
// `git --no-pager push`. Anchored at `git` so `git commit -m "push …"` does not match.
// `--?\w` (not `--?[\w-]`) keeps each option unambiguous: no exponential backtracking.
const GIT_PUSH = /\bgit(?:\s+(?:-[Cc]\s+\S+|--?\w[\w-]*(?:=\S+)?))*\s+push\b/g;

/**
 * The arguments of every `git push` in the command, each up to the next `;`, `&`, `|` or
 * newline — so `git push && docker compose up -d` does not count `-d` as a push flag.
 * Still a heuristic: a quoted `;` ends the segment early, and a commit message that
 * contains "git push -d" is matched as a push.
 */
function pushArguments(command) {
  return [...command.matchAll(GIT_PUSH)].map(
    (match) => command.slice(match.index + match[0].length).split(/[;&|\n]/)[0],
  );
}

const pushHas = (command, flags) => pushArguments(command).some((args) => flags.test(args));

export const RULES = [
  {
    reason: 'Recursive delete of the root, home or a parent directory is blocked.',
    test: (c) =>
      /\brm\s+(-[a-z]*r[a-z]*f|-[a-z]*f[a-z]*r|--recursive\s+--force|--force\s+--recursive)[a-z]*\s+(\/|~|\$HOME|\.\.|\*)(\s|$|\/)/i.test(
        c,
      ),
  },
  {
    reason:
      'Force push rewrites shared history. Push normally; a human decides about force pushes.',
    test: (c) => pushHas(c, /(\s--force(-with-lease)?\b|\s-[a-z]*f\b|\s\+\S+)/),
  },
  {
    reason:
      'Deleting or mirroring remote branches is irreversible for everyone. A human does this on the server.',
    // --mirror and --prune delete remote refs missing locally; --delete, -d and an empty
    // source refspec (`origin :branch`) delete the named branch.
    test: (c) => pushHas(c, /(\s--(mirror|delete|prune)\b|\s-[a-z]*d\b|\s:\S)/),
  },
  {
    reason: 'Downloading and executing a script in one step is blocked. Download, read, then run.',
    test: (c) => /\b(curl|wget)\b[^|]*\|\s*(sudo\s+)?(ba|z|da)?sh\b/.test(c),
  },
  {
    reason:
      '.env files contain secrets and are off-limits. Use .env.example for the variable names.',
    test: (c) =>
      // A trailing glob (`.env*`, `.env.*`, `.env.?`) counts as a reference too.
      /(^|[\s'"=/<])\.env(\.(?!example\b)[\w.-]*)?(?=$|[\s'";|&)>*?[])/.test(c) &&
      // Creating .env from the template is fine, but only as the whole command.
      !/^\s*cp\s+\.env\.example\s+\.env\s*$/.test(c),
  },
  {
    reason: 'sudo is not available to Claude in this project.',
    test: (c) => /(^|[;&|]\s*)sudo\b/.test(c),
  },
  {
    reason: 'Deployments are triggered by CI after a human approves the PR, never from a session.',
    test: (c) =>
      /\b(npm\s+run\s+deploy|terraform\s+(apply|destroy)|kubectl\s+(apply|delete)|helm\s+(install|upgrade|uninstall))\b/.test(
        c,
      ),
  },
  {
    reason: 'Disabling git hooks (--no-verify) skips the team checks.',
    test: (c) => /\bgit\s+(commit|push)\b.*\s--no-verify\b/.test(c),
  },
];

export function checkCommand(command) {
  const rule = RULES.find((r) => r.test(command));
  return rule ? rule.reason : null;
}

if (import.meta.main) {
  const input = await readHookInput();
  const reason = checkCommand(String(input.tool_input?.command ?? ''));
  if (reason) denyToolUse(`Blocked by .claude/hooks/guard-bash.mjs: ${reason}`);
}
