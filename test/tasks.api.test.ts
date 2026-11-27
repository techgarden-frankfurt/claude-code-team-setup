import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { after, before, describe, it } from 'node:test';
import { createApp } from '../src/app.ts';
import { MAX_BODY_BYTES } from '../src/http/respond.ts';
import type { Task } from '../src/tasks/types.ts';

const server = createApp();
let base = '';

before(async () => {
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

after(() => {
  server.close();
});

function send(path: string, method: string, body?: unknown): Promise<Response> {
  return fetch(base + path, {
    method,
    headers: { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

async function createTask(title: string, status?: string): Promise<Task> {
  const res = await send('/tasks', 'POST', status ? { title, status } : { title });
  assert.equal(res.status, 201);
  return (await res.json()) as Task;
}

describe('GET /health', () => {
  it('reports ok', async () => {
    const res = await fetch(`${base}/health`);
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { status: 'ok' });
  });
});

describe('POST /tasks', () => {
  it('creates an open task with a trimmed title', async () => {
    const task = await createTask('  Write the ADR  ');
    assert.equal(task.title, 'Write the ADR');
    assert.equal(task.status, 'open');
    assert.match(task.id, /^[0-9a-f-]{36}$/);
    assert.equal(task.createdAt, task.updatedAt);
  });

  it('rejects an empty title, a bad status and unknown fields at once', async () => {
    const res = await send('/tasks', 'POST', { title: ' ', status: 'later', owner: 'x' });
    assert.equal(res.status, 400);
    const body = (await res.json()) as { details: string[] };
    assert.equal(body.details.length, 3);
  });

  it('rejects a non-JSON content type', async () => {
    const res = await fetch(`${base}/tasks`, { method: 'POST', body: 'title=x' });
    assert.equal(res.status, 415);
  });

  it('rejects malformed JSON', async () => {
    const res = await fetch(`${base}/tasks`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{"title":',
    });
    assert.equal(res.status, 400);
  });

  it('rejects oversized bodies', async () => {
    const res = await send('/tasks', 'POST', { title: 'x'.repeat(MAX_BODY_BYTES) });
    assert.equal(res.status, 413);
  });
});

describe('GET /tasks', () => {
  it('filters by status', async () => {
    const done = await createTask('Ship it', 'done');
    const res = await fetch(`${base}/tasks?status=done`);
    const { items } = (await res.json()) as { items: Task[] };
    assert.ok(items.some((t) => t.id === done.id));
    assert.ok(items.every((t) => t.status === 'done'));
  });

  it('rejects an unknown status filter', async () => {
    const res = await fetch(`${base}/tasks?status=someday`);
    assert.equal(res.status, 400);
  });
});

describe('/tasks/:id', () => {
  it('reads, updates and deletes a task', async () => {
    const task = await createTask('Review PR');

    const read = await fetch(`${base}/tasks/${task.id}`);
    assert.equal(read.status, 200);

    const patched = await send(`/tasks/${task.id}`, 'PATCH', { status: 'in_progress' });
    assert.equal(patched.status, 200);
    assert.equal(((await patched.json()) as Task).status, 'in_progress');

    const removed = await send(`/tasks/${task.id}`, 'DELETE');
    assert.equal(removed.status, 204);

    const gone = await fetch(`${base}/tasks/${task.id}`);
    assert.equal(gone.status, 404);
  });

  it('rejects an empty patch', async () => {
    const task = await createTask('Patch me');
    const res = await send(`/tasks/${task.id}`, 'PATCH', {});
    assert.equal(res.status, 400);
  });

  it('returns 404 for an unknown id and 405 for an unsupported method', async () => {
    const id = '00000000-0000-0000-0000-000000000000';
    assert.equal((await fetch(`${base}/tasks/${id}`)).status, 404);
    assert.equal((await send(`/tasks/${id}`, 'PUT', {})).status, 405);
  });

  it('returns 404 for unknown paths', async () => {
    assert.equal((await fetch(`${base}/nope`)).status, 404);
  });
});
