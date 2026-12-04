import { TASK_STATUSES } from './types.ts';
import type { NewTask, Result, TaskPatch, TaskStatus } from './types.ts';

export const MAX_TITLE_LENGTH = 200;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStatus(value: unknown): value is TaskStatus {
  return typeof value === 'string' && (TASK_STATUSES as readonly string[]).includes(value);
}

function checkTitle(value: unknown, errors: string[]): string | undefined {
  if (typeof value !== 'string') {
    errors.push('title must be a string');
    return undefined;
  }
  const title = value.trim();
  if (title.length === 0) errors.push('title must not be empty');
  if (title.length > MAX_TITLE_LENGTH) {
    errors.push(`title must be at most ${MAX_TITLE_LENGTH} characters`);
  }
  return title;
}

const DUE_DATE_ERROR = 'dueDate must be a date in YYYY-MM-DD format';

/** A real calendar date in strict `YYYY-MM-DD` form, so `2026-02-30` is rejected too. */
function isDueDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number) as [number, number, number];
  // setUTCFullYear, not Date.UTC: Date.UTC maps years 0–99 to 1900–1999.
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  // Out-of-range months and days roll over into the next month; a round trip exposes it.
  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  );
}

// Each parser lists its own keys, so a field one endpoint does not support yet is
// rejected there instead of being accepted and silently dropped.
const NEW_TASK_KEYS = ['title', 'status', 'dueDate'];
const PATCH_KEYS = ['title', 'status', 'dueDate'];

function rejectUnknownKeys(
  input: Record<string, unknown>,
  allowed: readonly string[],
  errors: string[],
): void {
  for (const key of Object.keys(input)) {
    if (!allowed.includes(key)) errors.push(`unknown field: ${key}`);
  }
}

export function parseNewTask(input: unknown): Result<NewTask> {
  if (!isRecord(input)) return { ok: false, errors: ['body must be a JSON object'] };
  const errors: string[] = [];
  rejectUnknownKeys(input, NEW_TASK_KEYS, errors);
  const title = checkTitle(input.title, errors);
  if (input.status !== undefined && !isStatus(input.status)) {
    errors.push(`status must be one of: ${TASK_STATUSES.join(', ')}`);
  }
  if ('dueDate' in input && !isDueDate(input.dueDate)) errors.push(DUE_DATE_ERROR);
  if (errors.length > 0 || title === undefined) return { ok: false, errors };
  const task: NewTask = { title };
  if (isStatus(input.status)) task.status = input.status;
  if (isDueDate(input.dueDate)) task.dueDate = input.dueDate;
  return { ok: true, value: task };
}

export function parseTaskPatch(input: unknown): Result<TaskPatch> {
  if (!isRecord(input)) return { ok: false, errors: ['body must be a JSON object'] };
  const errors: string[] = [];
  rejectUnknownKeys(input, PATCH_KEYS, errors);
  const patch: TaskPatch = {};
  if (input.title !== undefined) {
    const title = checkTitle(input.title, errors);
    if (title !== undefined) patch.title = title;
  }
  if (input.status !== undefined) {
    if (isStatus(input.status)) patch.status = input.status;
    else errors.push(`status must be one of: ${TASK_STATUSES.join(', ')}`);
  }
  if ('dueDate' in input) {
    // null is the only way to clear a due date; POST has nothing to clear and rejects it.
    if (input.dueDate === null || isDueDate(input.dueDate)) patch.dueDate = input.dueDate;
    else errors.push(DUE_DATE_ERROR);
  }
  if (errors.length === 0 && Object.keys(patch).length === 0) {
    errors.push('patch must contain title, status or dueDate');
  }
  return errors.length > 0 ? { ok: false, errors } : { ok: true, value: patch };
}
