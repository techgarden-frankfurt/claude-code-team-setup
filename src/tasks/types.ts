export const TASK_STATUSES = ['open', 'in_progress', 'done'] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number];

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  /** Calendar date `YYYY-MM-DD`; the key is absent when the task has no due date. */
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NewTask {
  title: string;
  status?: TaskStatus;
  dueDate?: string;
}

export interface TaskPatch {
  title?: string;
  status?: TaskStatus;
  /** `null` clears the due date. */
  dueDate?: string | null;
}

export type Result<T> = { ok: true; value: T } | { ok: false; errors: string[] };
