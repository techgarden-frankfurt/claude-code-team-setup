#!/usr/bin/env node
// PostToolUse after Write/Edit: format the changed file, then run the test
// suite and hand failures straight back to Claude. That keeps the "lint and
// tests green" part of the Definition of Done in the loop instead of at the
// end. With a slow suite, move the test step to a Stop hook (docs/guardrails.md).
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { extname, join, relative } from 'node:path';
import { readHookInput, reportAfterToolUse } from './lib.mjs';

const FORMATTABLE = new Set(['.ts', '.js', '.mjs', '.json', '.md', '.yml', '.yaml']);
const MAX_OUTPUT = 4000;

export function planActions(projectDir, filePath) {
  const rel = relative(projectDir, filePath);
  const insideProject = rel !== '' && !rel.startsWith('..') && !rel.startsWith('/');
  if (!insideProject || rel.startsWith('node_modules')) return { format: false, test: false };
  return {
    format: FORMATTABLE.has(extname(filePath)),
    test: /^(src|test)[\\/].+\.ts$/.test(rel),
  };
}

function run(cmd, args, cwd) {
  return spawnSync(cmd, args, { cwd, encoding: 'utf8', timeout: 110_000 });
}

if (import.meta.main) {
  const input = await readHookInput();
  const projectDir = process.env.CLAUDE_PROJECT_DIR ?? input.cwd ?? process.cwd();
  const filePath = input.tool_input?.file_path;
  if (!filePath) process.exit(0);

  const actions = planActions(projectDir, filePath);
  const prettier = join(projectDir, 'node_modules', '.bin', 'prettier');
  if (actions.format && existsSync(prettier) && existsSync(filePath)) {
    run(prettier, ['--write', '--log-level', 'warn', filePath], projectDir);
  }

  if (actions.test) {
    const result = run('npm', ['test', '--silent'], projectDir);
    if (result.status !== 0) {
      const output = `${result.stdout}\n${result.stderr}`.trim().slice(-MAX_OUTPUT);
      reportAfterToolUse(`Tests fail after this change. Fix them before moving on:\n${output}`);
    }
  }
}
