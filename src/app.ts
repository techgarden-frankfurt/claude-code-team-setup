import { createServer } from 'node:http';
import type { Server } from 'node:http';
import { route } from './http/routes.ts';
import { HttpError, sendJson } from './http/respond.ts';
import { TaskService } from './tasks/service.ts';

export function createApp(service: TaskService = new TaskService()): Server {
  return createServer((req, res) => {
    route(service, req, res).catch((error: unknown) => {
      if (error instanceof HttpError) {
        sendJson(res, error.status, { error: error.message, details: error.details });
        return;
      }
      // Never leak internals to the client; the log is where details belong.
      console.error(error);
      sendJson(res, 500, { error: 'internal error', details: [] });
    });
  });
}
