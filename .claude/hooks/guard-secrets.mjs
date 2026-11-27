#!/usr/bin/env node
// PreToolUse guard for Write/Edit. Stops credentials from landing in the
// working tree, where the next commit would publish them. Patterns cover the
// common token formats; the CI secret scanner is the backstop for the rest.
import { denyToolUse, isEnvFile, readHookInput } from './lib.mjs';

export const SECRET_PATTERNS = [
  { name: 'AWS access key', pattern: /\bAKIA[0-9A-Z]{16}\b/ },
  {
    name: 'GitHub token',
    pattern: /\b(gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{60,})\b/,
  },
  { name: 'Anthropic API key', pattern: /\bsk-ant-[A-Za-z0-9_-]{20,}/ },
  { name: 'Slack token', pattern: /\bxox[abprs]-[A-Za-z0-9-]{10,}/ },
  { name: 'private key', pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  {
    name: 'hard-coded credential',
    pattern:
      /\b(api[_-]?key|secret|password|passwd|token)\b["']?\s*[:=]\s*["'](?!replace-me|changeme|example|\$\{)[^"'\s]{16,}["']/i,
  },
];

export function findSecret(text) {
  const hit = SECRET_PATTERNS.find(({ pattern }) => pattern.test(text));
  return hit ? hit.name : null;
}

export function checkWrite(toolInput = {}) {
  const path = toolInput.file_path ?? '';
  if (isEnvFile(path)) {
    return '.env files are maintained by humans only. Document new variables in .env.example.';
  }
  const text = [toolInput.content, toolInput.new_string].filter(Boolean).join('\n');
  const secret = findSecret(text);
  return secret
    ? `The content looks like it contains a ${secret}. Read it from an environment variable instead.`
    : null;
}

if (import.meta.main) {
  const input = await readHookInput();
  const reason = checkWrite(input.tool_input);
  if (reason) denyToolUse(`Blocked by .claude/hooks/guard-secrets.mjs: ${reason}`);
}
