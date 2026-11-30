// The deny rules in .claude/settings.json are the first guardrail layer. These
// tests check them the way Claude Code applies them: a path is blocked when any
// Read(...) or Edit(...) glob matches it, and deny always beats allow. The glob
// matching below is our own approximation, not Claude Code's matcher: it catches
// gaps in the rule list, it does not prove how Claude Code evaluates them.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

interface Settings {
  permissions: { deny: string[] };
}

const settings = JSON.parse(
  readFileSync(new URL('../.claude/settings.json', import.meta.url), 'utf8'),
) as Settings;

/** Minimal gitignore-style glob: `**\/` spans directories, `*` and `?` do not. */
function globToRegExp(glob: string): RegExp {
  const source = glob
    .split('**/')
    .map((part) =>
      part
        .replace(/[.+^${}()|[\]\\]/g, '\\$&')
        .replace(/\*/g, '[^/]*')
        .replace(/\?/g, '[^/]'),
    )
    .join('(?:.*/)?');
  return new RegExp(`^${source}$`);
}

function isDenied(tool: 'Read' | 'Edit', path: string): boolean {
  return settings.permissions.deny.some((rule) => {
    const glob = new RegExp(`^${tool}\\((.*)\\)$`).exec(rule)?.[1];
    return glob === undefined ? false : globToRegExp(glob).test(path);
  });
}

describe('settings.json deny rules for .env files', () => {
  const envFiles = [
    '.env',
    '.env.local',
    '.env.development',
    '.env.development.local',
    '.env.dev',
    '.env.test',
    '.env.production',
    '.env.prod',
    '.env.staging',
    'config/.env.test',
  ];

  for (const tool of ['Read', 'Edit'] as const) {
    for (const path of envFiles) {
      it(`denies ${tool} of ${path}`, () => assert.ok(isDenied(tool, path)));
    }
    it(`keeps ${tool} of .env.example allowed`, () => {
      assert.equal(isDenied(tool, '.env.example'), false);
    });
  }
});
