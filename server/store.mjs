import { DatabaseSync } from 'node:sqlite';
import { cases } from './seed.mjs';

const fields = 'id, title, company, category, description, status, priority, assignee_id AS assigneeId, updated_at AS updatedAt';

export function openStore(databasePath) {
  const db = new DatabaseSync(databasePath);
  try {
    db.exec(`
      PRAGMA busy_timeout = 5000;
      CREATE TABLE IF NOT EXISTS tickets (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        company TEXT NOT NULL,
        category TEXT NOT NULL,
        description TEXT NOT NULL,
        status TEXT NOT NULL CHECK (status IN ('open', 'in-progress', 'resolved')),
        priority TEXT NOT NULL CHECK (priority IN ('high', 'normal', 'low')),
        assignee_id TEXT CHECK (assignee_id IN ('alex', 'mina', 'jules')),
        updated_at TEXT NOT NULL
      ) STRICT;
      BEGIN IMMEDIATE;
    `);
    const seed = db.prepare('INSERT OR IGNORE INTO tickets VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
    for (const ticket of cases) seed.run(...ticket);
    db.exec('COMMIT');
  } catch (error) {
    db.close();
    throw error;
  }

  const list = db.prepare(`SELECT ${fields} FROM tickets ORDER BY updated_at DESC, id DESC`);
  const save = db.prepare(`
    UPDATE tickets
    SET status = ?, assignee_id = ?, updated_at = ?
    WHERE id = ?
    RETURNING ${fields}
  `);

  return {
    list: () => list.all(),
    update: (id, { status, assigneeId }) => save.get(status, assigneeId, new Date().toISOString(), id),
    close: () => db.close(),
  };
}
