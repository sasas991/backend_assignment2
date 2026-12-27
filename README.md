# Task Manager (Assignment 2)

A layered Express.js app for managing study tasks via a JSON REST API and EJS views. Tasks are stored in `data/tasks.json` with validation middleware and centralized error handling.

**Author:** Aldiyar Kairollin | **Group:** SE-2539

## Requirements & Commands

Requires Node.js 20.11+ and npm.

```bash
npm install
npm start
npm run dev
PORT=4000 npm start          # Linux / macOS
$env:PORT=4000; npm start    # PowerShell
```

## Project Structure

- `server.js` — Reads `PORT` and starts the HTTP server.
- `app.js` — Configures EJS, middleware, routers, and exports `app`.
- `routes/main.routes.js` — Routes `/`, `/health`, `/todo`, `/echo`, `/debug/fail`.
- `routes/pages.routes.js` — EJS page routes `GET /tasks` and `POST /tasks`.
- `routes/tasks.routes.js` — API routes under `/api/tasks`.
- `controllers/tasks.controller.js` — Handles API requests, service calls, and JSON responses.
- `controllers/pages.controller.js` — Renders `tasks.ejs` and handles form redirects.
- `services/tasks.service.js` — Business logic (filters, stats, next ID, CRUD).
- `models/tasks.model.js` — Reads and writes `data/tasks.json`.
- `middleware/logger.js` — Logs method, URL, status, and duration.
- `middleware/validateTask.js` — Validates task body and sets `req.taskData`.
- `middleware/validateId.js` — Validates positive integer `:id` and sets `req.taskId`.
- `middleware/notFound.js` — Forwards `404 HttpError` for unmatched routes.
- `middleware/errorHandler.js` — Sends JSON error responses for all errors.
- `utils/HttpError.js` — Custom error class with HTTP status code.
- `views/tasks.ejs` — HTML template with task table and creation form.
- `data/tasks.json` — Persistent JSON array of tasks.
- `package.json` / `package-lock.json` — Dependencies, ESM config, and npm scripts.
- `README.md` — Project guide and request traces.

## Routes

Format: `METHOD path` — `[middleware] → handler (file)` — status codes

- `GET /` — `inline` (`routes/main.routes.js`) — `200`
- `GET /health` — `inline` (`routes/main.routes.js`) — `200`
- `GET /todo` — `inline` (`routes/main.routes.js`) — `302`
- `GET /echo` — `inline` (`routes/main.routes.js`) — `200`
- `GET /debug/fail` — `inline` (`routes/main.routes.js`) — `500`
- `GET /tasks` — `showTasks` (`controllers/pages.controller.js`) — `200`, `500`
- `POST /tasks` — `validateTask` → `addTask` (`controllers/pages.controller.js`) — `302`, `400`, `500`
- `GET /api/tasks` — `getTasks` (`controllers/tasks.controller.js`) — `200`, `400`, `500`
- `GET /api/tasks/stats` — `getStats` (`controllers/tasks.controller.js`) — `200`, `500`
- `GET /api/tasks/:id` — `validateId` → `getTaskById` (`controllers/tasks.controller.js`) — `200`, `400`, `404`, `500`
- `POST /api/tasks` — `validateTask` → `createTask` (`controllers/tasks.controller.js`) — `201`, `400`, `500`
- `PATCH /api/tasks/:id` — `validateId` → `updateTaskDone` (`controllers/tasks.controller.js`) — `200`, `400`, `404`, `500`
- `DELETE /api/tasks/:id` — `validateId` → `deleteTask` (`controllers/tasks.controller.js`) — `204`, `400`, `404`, `500`

Unmatched routes return `404` via `notFound`.

## Middleware Order (`app.js`)

1. `logger` — Runs first to time and log every request, including failed ones.
2. `express.json()` — Parses JSON bodies into `req.body` before API routes run.
3. `express.urlencoded({ extended: false })` — Parses HTML form data into `req.body` before `POST /tasks` runs.
4. `mainRouter`, `pagesRouter`, `tasksRouter` — Match requests after body parsing and before error handlers.
5. `notFound` — Runs after all routers to catch unmatched routes and pass a `404` error.
6. `errorHandler` — Runs last to catch any error and return a JSON error response.

## Validation & Data Format

- `validateTask`: `title` string (3–60 chars trimmed), `course` string (2–40 chars trimmed), `priority` `1 | 2 | 3` (defaults to `2`, converted via `Number`, booleans rejected).
- `validateId`: `:id` must be a positive integer.
- `GET /api/tasks` query: `done` must be `'true'` or `'false'`; `priority` must be `1`, `2`, or `3`.
- `PATCH /api/tasks/:id`: `done` must be a boolean.

`data/tasks.json` format:
```json
[{ "id": 1, "title": "Learn JavaScript", "course": "Web Technologies 2", "priority": 1, "done": true }]
```

## Request Traces

### Valid `POST /api/tasks`
1. `logger` (`middleware/logger.js`) — starts timer, hooks `finish`, calls `next()`.
2. `express.json()` (`app.js`) — parses JSON into `req.body`.
3. `express.urlencoded()` (`app.js`) — skips non-form body.
4. `mainRouter` (`routes/main.routes.js`) & `pagesRouter` (`routes/pages.routes.js`) — no match.
5. `tasksRouter` (`routes/tasks.routes.js`) — matches `POST /` under `/api/tasks`.
6. `validateTask` (`middleware/validateTask.js`) — validates input, sets `req.taskData`, calls `next()`.
7. `createTask` (`controllers/tasks.controller.js`) — awaits `tasksService.createTask(req.taskData)`.
8. `createTask` (`services/tasks.service.js`) — reads tasks, computes next `id`, appends task, saves via model.
9. `readAll` & `writeAll` (`models/tasks.model.js`) — reads and writes `data/tasks.json`.
10. `createTask` (`controllers/tasks.controller.js`) — sends `201`, `Location: /api/tasks/<id>`, and JSON task.
11. `logger` `finish` callback (`middleware/logger.js`) — logs `POST /api/tasks 201 <ms>`.

### `GET /api/tasks/abc`
1. `logger` (`middleware/logger.js`) — starts timer, hooks `finish`, calls `next()`.
2. `express.json()` & `express.urlencoded()` (`app.js`) — no body to parse, call `next()`.
3. `mainRouter` (`routes/main.routes.js`) & `pagesRouter` (`routes/pages.routes.js`) — no match.
4. `tasksRouter` (`routes/tasks.routes.js`) — skips `/` and `/stats`, matches `GET /:id` (`id = 'abc'`).
5. `validateId` (`middleware/validateId.js`) — `Number('abc')` is `NaN`, throws `HttpError(400, 'Task id must be a positive integer')`.
6. `errorHandler` (`middleware/errorHandler.js`) — catches error and sends `400` with `{ "error": "Task id must be a positive integer" }`.
7. `logger` `finish` callback (`middleware/logger.js`) — logs `GET /api/tasks/abc 400 <ms>`.
