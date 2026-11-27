import type { IncomingMessage, ServerResponse } from 'node:http';
import type { TaskService } from '../tasks/service.ts';
import { TASK_STATUSES } from '../tasks/types.ts';
import type { TaskStatus } from '../tasks/types.ts';
import { parseNewTask, parseTaskPatch } from '../tasks/validation.ts';
import { HttpError, readJson, sendEmpty, sendJson } from './respond.ts';

const TASK_PATH = /^\/tasks\/([0-9a-f-]{36})$/;

function parseStatusFilter(url: URL): TaskStatus | undefined {
  const status = url.searchParams.get('status');
  if (status === null) return undefined;
  if ((TASK_STATUSES as readonly string[]).includes(status)) return status as TaskStatus;
  throw new HttpError(400, 'invalid query', [`status must be one of: ${TASK_STATUSES.join(', ')}`]);
}

export async function route(
  service: TaskService,
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  const url = new URL(req.url ?? '/', 'http://localhost');
  const method = req.method ?? 'GET';

  if (url.pathname === '/health' && method === 'GET') {
    return sendJson(res, 200, { status: 'ok' });
  }

  if (url.pathname === '/tasks') {
    if (method === 'GET') {
      return sendJson(res, 200, { items: service.list({ status: parseStatusFilter(url) }) });
    }
    if (method === 'POST') {
      const parsed = parseNewTask(await readJson(req));
      if (!parsed.ok) throw new HttpError(400, 'invalid task', parsed.errors);
      return sendJson(res, 201, service.create(parsed.value));
    }
    throw new HttpError(405, 'method not allowed');
  }

  const match = TASK_PATH.exec(url.pathname);
  if (match?.[1]) {
    const id = match[1];
    if (method === 'GET') {
      const task = service.get(id);
      if (!task) throw new HttpError(404, 'task not found');
      return sendJson(res, 200, task);
    }
    if (method === 'PATCH') {
      const parsed = parseTaskPatch(await readJson(req));
      if (!parsed.ok) throw new HttpError(400, 'invalid patch', parsed.errors);
      const task = service.update(id, parsed.value);
      if (!task) throw new HttpError(404, 'task not found');
      return sendJson(res, 200, task);
    }
    if (method === 'DELETE') {
      if (!service.delete(id)) throw new HttpError(404, 'task not found');
      return sendEmpty(res, 204);
    }
    throw new HttpError(405, 'method not allowed');
  }

  throw new HttpError(404, 'not found');
}
