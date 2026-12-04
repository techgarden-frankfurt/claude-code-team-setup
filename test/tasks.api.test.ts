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

async function getTask(id: string): Promise<Task> {
  const res = await fetch(`${base}/tasks/${id}`);
  assert.equal(res.status, 200);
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

  it('creates a task with a due date', async () => {
    const res = await send('/tasks', 'POST', { title: 'File taxes', dueDate: '2027-04-30' });
    assert.equal(res.status, 201);
    const task = (await res.json()) as Task;
    assert.equal(task.dueDate, '2027-04-30');
    const read = (await (await fetch(`${base}/tasks/${task.id}`)).json()) as Task;
    assert.equal(read.dueDate, '2027-04-30');
  });

  it('omits dueDate when none is given', async () => {
    const task = await createTask('No deadline');
    assert.ok(!('dueDate' in task));
  });

  it('accepts a due date in the past', async () => {
    const res = await send('/tasks', 'POST', { title: 'Overdue', dueDate: '2020-01-15' });
    assert.equal(res.status, 201);
    assert.equal(((await res.json()) as Task).dueDate, '2020-01-15');
  });

  it('accepts a leap day and years before 100', async () => {
    for (const dueDate of ['2024-02-29', '0050-01-01']) {
      const res = await send('/tasks', 'POST', { title: 'Edge date', dueDate });
      assert.equal(res.status, 201, `expected 201 for ${dueDate}`);
      assert.equal(((await res.json()) as Task).dueDate, dueDate);
    }
  });

  it('rejects a malformed or impossible due date', async () => {
    const invalid = [
      '2026-2-3',
      '2026-02-30',
      '2026-02-29',
      '2026-04-31',
      '2026-00-10',
      '2026-13-01',
      '2026-02-03T10:00:00Z',
      '20260203',
      ' 2026-02-03',
      null,
      20260203,
      true,
      {},
    ];
    for (const dueDate of invalid) {
      const res = await send('/tasks', 'POST', { title: 'Bad date', dueDate });
      assert.equal(res.status, 400, `expected 400 for ${JSON.stringify(dueDate)}`);
      const body = (await res.json()) as { details: string[] };
      assert.deepEqual(body.details, ['dueDate must be a date in YYYY-MM-DD format']);
    }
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
    assert.deepEqual(((await res.json()) as { details: string[] }).details, [
      'patch must contain title, status or dueDate',
    ]);
  });

  it('sets a due date via PATCH', async () => {
    const task = await createTask('Plan sprint');
    const res = await send(`/tasks/${task.id}`, 'PATCH', { dueDate: '2027-01-01' });
    assert.equal(res.status, 200);
    assert.equal(((await res.json()) as Task).dueDate, '2027-01-01');
    assert.equal((await getTask(task.id)).dueDate, '2027-01-01');
  });

  it('clears the due date with null', async () => {
    const created = await send('/tasks', 'POST', { title: 'Maybe later', dueDate: '2027-01-01' });
    const task = (await created.json()) as Task;
    const res = await send(`/tasks/${task.id}`, 'PATCH', { dueDate: null });
    assert.equal(res.status, 200);
    assert.ok(!('dueDate' in ((await res.json()) as Task)));
    assert.ok(!('dueDate' in (await getTask(task.id))));
  });

  it('clears the due date and updates other fields in one patch', async () => {
    const created = await send('/tasks', 'POST', {
      title: 'Old title',
      status: 'in_progress',
      dueDate: '2027-01-01',
    });
    const task = (await created.json()) as Task;
    const res = await send(`/tasks/${task.id}`, 'PATCH', { title: 'New title', dueDate: null });
    assert.equal(res.status, 200);
    const read = await getTask(task.id);
    assert.equal(read.title, 'New title');
    assert.equal(read.status, 'in_progress');
    assert.ok(!('dueDate' in read));
  });

  it('clearing a due date that was never set succeeds', async () => {
    const task = await createTask('Never dated');
    const res = await send(`/tasks/${task.id}`, 'PATCH', { dueDate: null });
    assert.equal(res.status, 200);
    assert.ok(!('dueDate' in ((await res.json()) as Task)));
  });

  it('rejects an invalid due date in a patch', async () => {
    const created = await send('/tasks', 'POST', { title: 'Keep date', dueDate: '2027-01-01' });
    const task = (await created.json()) as Task;
    for (const dueDate of ['2027-02-30', '2027-1-1', '', 0, false]) {
      const res = await send(`/tasks/${task.id}`, 'PATCH', { dueDate });
      assert.equal(res.status, 400, `expected 400 for ${JSON.stringify(dueDate)}`);
      assert.deepEqual(((await res.json()) as { details: string[] }).details, [
        'dueDate must be a date in YYYY-MM-DD format',
      ]);
    }
    assert.equal((await getTask(task.id)).dueDate, '2027-01-01');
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
