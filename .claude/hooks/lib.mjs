// Shared helpers for the hook scripts. Plain JavaScript on purpose: hooks run
// on every developer machine and must not depend on a build step or on jq.

export async function readHookInput() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw.trim() === '' ? {} : JSON.parse(raw);
}

/** PreToolUse: deny the tool call and tell Claude why (current JSON format). */
export function denyToolUse(reason) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: 'deny',
        permissionDecisionReason: reason,
      },
    }),
  );
}

/** PostToolUse: the tool already ran; "block" puts the reason next to its result. */
export function reportAfterToolUse(reason) {
  process.stdout.write(JSON.stringify({ decision: 'block', reason }));
}

/** A .env file holds real secrets; the committed template does not. */
export function isEnvFile(path) {
  const name = String(path).split(/[\\/]/).pop() ?? '';
  return /^\.env(\..+)?$/.test(name) && name !== '.env.example';
}
