import { randomUUID } from 'node:crypto';
import type { NewTask, Task, TaskPatch, TaskStatus } from './types.ts';

export interface Clock {
  now(): Date;
}

const systemClock: Clock = { now: () => new Date() };

/**
 * In-memory store. Deliberately simple: the example is about the workflow
 * around the code, not about persistence. A real service would put a
 * repository interface here so the store can be swapped without touching HTTP.
 */
export class TaskService {
  readonly #tasks = new Map<string, Task>();
  readonly #clock: Clock;

  constructor(clock: Clock = systemClock) {
    this.#clock = clock;
  }

  list(filter: { status?: TaskStatus } = {}): Task[] {
    const all = [...this.#tasks.values()];
    return filter.status ? all.filter((task) => task.status === filter.status) : all;
  }

  get(id: string): Task | undefined {
    return this.#tasks.get(id);
  }

  create(input: NewTask): Task {
    const timestamp = this.#clock.now().toISOString();
    const task: Task = {
      id: randomUUID(),
      title: input.title,
      status: input.status ?? 'open',
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    // Set only when given: a task without a due date has no dueDate key at all.
    if (input.dueDate !== undefined) task.dueDate = input.dueDate;
    this.#tasks.set(task.id, task);
    return task;
  }

  update(id: string, patch: TaskPatch): Task | undefined {
    const existing = this.#tasks.get(id);
    if (!existing) return undefined;
    const { dueDate, ...rest } = patch;
    const updated: Task = { ...existing, ...rest, updatedAt: this.#clock.now().toISOString() };
    // Spreading would store dueDate: null; a cleared due date drops the key instead.
    if (dueDate === null) delete updated.dueDate;
    else if (dueDate !== undefined) updated.dueDate = dueDate;
    this.#tasks.set(id, updated);
    return updated;
  }

  delete(id: string): boolean {
    return this.#tasks.delete(id);
  }
}
