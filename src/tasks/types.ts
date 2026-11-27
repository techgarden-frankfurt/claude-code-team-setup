export const TASK_STATUSES = ['open', 'in_progress', 'done'] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number];

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}

export interface NewTask {
  title: string;
  status?: TaskStatus;
}

export interface TaskPatch {
  title?: string;
  status?: TaskStatus;
}

export type Result<T> = { ok: true; value: T } | { ok: false; errors: string[] };
