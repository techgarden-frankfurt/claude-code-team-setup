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

function rejectUnknownKeys(input: Record<string, unknown>, errors: string[]): void {
  for (const key of Object.keys(input)) {
    if (key !== 'title' && key !== 'status') errors.push(`unknown field: ${key}`);
  }
}

export function parseNewTask(input: unknown): Result<NewTask> {
  if (!isRecord(input)) return { ok: false, errors: ['body must be a JSON object'] };
  const errors: string[] = [];
  rejectUnknownKeys(input, errors);
  const title = checkTitle(input.title, errors);
  if (input.status !== undefined && !isStatus(input.status)) {
    errors.push(`status must be one of: ${TASK_STATUSES.join(', ')}`);
  }
  if (errors.length > 0 || title === undefined) return { ok: false, errors };
  const status = isStatus(input.status) ? input.status : undefined;
  return { ok: true, value: status ? { title, status } : { title } };
}

export function parseTaskPatch(input: unknown): Result<TaskPatch> {
  if (!isRecord(input)) return { ok: false, errors: ['body must be a JSON object'] };
  const errors: string[] = [];
  rejectUnknownKeys(input, errors);
  const patch: TaskPatch = {};
  if (input.title !== undefined) {
    const title = checkTitle(input.title, errors);
    if (title !== undefined) patch.title = title;
  }
  if (input.status !== undefined) {
    if (isStatus(input.status)) patch.status = input.status;
    else errors.push(`status must be one of: ${TASK_STATUSES.join(', ')}`);
  }
  if (errors.length === 0 && Object.keys(patch).length === 0) {
    errors.push('patch must contain title or status');
  }
  return errors.length > 0 ? { ok: false, errors } : { ok: true, value: patch };
}
