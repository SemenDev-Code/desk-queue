# Desk Queue

A local support queue demo for finding, assigning, and resolving cases. It comes with ten fictional cases and three fictional assignees.

## Run the demo

Requires Node.js 24 and npm.

```sh
npm ci
npm run build
npm start
```

Open [Desk Queue](http://127.0.0.1:4175). One Node server serves the React app and its JSON API.

1. Search by title, case ID, or organization. The status and assignee filters can be combined with the search.
2. Select **Copy view link** to copy the current search and filters. A link such as [open, unassigned cases](http://127.0.0.1:4175/?status=open&assignee=unassigned) works while the local server is running.
3. Open a case, change its status or assignee, and select **Save changes**. Reload to see the update persisted in `data/queue.sqlite`.

To restore the seed data, stop the server and delete `data/queue.sqlite`. The server recreates it at the next start.

## Implementation

- React, TypeScript, and Vite render the queue and case editor. Case filters live in the URL.
- The Node HTTP server exposes `GET /api/tickets` and `PATCH /api/tickets/:id`. Updates accept only the demo's predefined statuses and assignees.
- SQLite stores and enforces the allowed case fields. The demo binds to loopback and is intended for one local workspace.
- `npm test` checks update validation, SQLite persistence across server restarts, and URL filter behavior.
