---
paths:
  - 'src/http/**/*.ts'
---

# Rules for the HTTP layer

- Routes translate HTTP to service calls and back. No business rules here.
- Validate every request body with the parsers in `src/tasks/validation.ts`; never trust `req` data.
- Errors leave the route as `HttpError`. Unknown errors become a generic 500 in `src/app.ts`;
  never put stack traces or internal messages into a response.
- Every new route gets a test in `test/tasks.api.test.ts` covering the success case and at least
  one rejection (400/404/405/415).
