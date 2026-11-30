import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { createQueueServer } from '../server/server.mjs';

async function serve(databasePath) {
  const server = createQueueServer({ databasePath });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  return {
    url: `http://127.0.0.1:${server.address().port}`,
    close: () => new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    }),
  };
}

function update(base, id, values) {
  return fetch(`${base}/api/tickets/${id}`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(values),
  });
}

test('assignment and status updates survive reopening the SQLite database', async (t) => {
  const directory = await mkdtemp(join(tmpdir(), 'desk-queue-test-'));
  const databasePath = join(directory, 'queue.sqlite');
  let app;
  t.after(async () => {
    await app?.close();
    await rm(directory, { recursive: true, force: true });
  });

  app = await serve(databasePath);
  const seeded = await (await fetch(`${app.url}/api/tickets`)).json();
  assert.equal(seeded.tickets.find(({ id }) => id === 'DQ-1084').assigneeId, null);

  const saved = await update(app.url, 'DQ-1084', { status: 'in-progress', assigneeId: 'alex' });
  assert.equal(saved.status, 200);
  assert.equal((await saved.json()).ticket.status, 'in-progress');
  await app.close();
  app = await serve(databasePath);

  const reopened = await (await fetch(`${app.url}/api/tickets`)).json();
  const ticket = reopened.tickets.find(({ id }) => id === 'DQ-1084');
  assert.equal(ticket.status, 'in-progress');
  assert.equal(ticket.assigneeId, 'alex');
});

test('invalid statuses, assignees and additional fields leave the ticket unchanged', async (t) => {
  const app = await serve(':memory:');
  t.after(app.close);
  const attempts = [
    { status: 'deleted', assigneeId: 'alex' },
    { status: 'resolved', assigneeId: 'missing' },
    { status: 'resolved', assigneeId: null, title: 'Replacement' },
  ];
  for (const attempt of attempts) {
    assert.equal((await update(app.url, 'DQ-1084', attempt)).status, 400);
  }
  assert.equal((await update(app.url, 'DQ-9999', {
    status: 'resolved', assigneeId: null,
  })).status, 404);

  const data = await (await fetch(`${app.url}/api/tickets`)).json();
  const ticket = data.tickets.find(({ id }) => id === 'DQ-1084');
  assert.equal(ticket.title, 'Scheduled reports stopped arriving');
  assert.equal(ticket.status, 'open');
  assert.equal(ticket.assigneeId, null);
});
