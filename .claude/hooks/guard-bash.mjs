#!/usr/bin/env node
// PreToolUse guard for Bash. Second line of defence behind permissions.deny:
// permission patterns match command prefixes only, so `git push origin main
// --force` or `cat .env` slip through them. This script looks at the whole
// command line. It is still pattern matching, not a security boundary; the
// sandbox is (see docs/guardrails.md).
import { denyToolUse, readHookInput } from './lib.mjs';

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
    test: (c) =>
      /\bgit\s+push\b/.test(c) && /(\s--force(-with-lease)?\b|\s-[a-z]*f\b|\s\+\S+)/.test(c),
  },
  {
    reason: 'Downloading and executing a script in one step is blocked. Download, read, then run.',
    test: (c) => /\b(curl|wget)\b[^|]*\|\s*(sudo\s+)?(ba|z|da)?sh\b/.test(c),
  },
  {
    reason:
      '.env files contain secrets and are off-limits. Use .env.example for the variable names.',
    test: (c) =>
      /(^|[\s'"=/<])\.env(\.(?!example\b)[\w.-]+)?(?=$|[\s'";|&)>])/.test(c) &&
      !/^\s*(cp|ls)\s+\.env\.example\b/.test(c),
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
