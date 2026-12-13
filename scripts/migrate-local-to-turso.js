#!/usr/bin/env node
/* Migrate local data/notes.sqlite rows into the Turso database.
 *
 * Prerequisites:
 *   vercel link
 *   vercel env pull .env.local
 *
 * Usage (Node 20.6+):
 *   node --env-file=.env.local scripts/migrate-local-to-turso.js
 *
 * Rows are upserted by id, so running it repeatedly is safe.
 */

import { createClient } from '@libsql/client';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, '..');

const SCHEMA = `
CREATE TABLE IF NOT EXISTS notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL DEFAULT '',
  content TEXT NOT NULL DEFAULT '',
  type TEXT NOT NULL DEFAULT 'generic',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
`;

const url = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;

if (!url || !authToken) {
  console.log('Missing TURSO_DATABASE_URL and/or TURSO_AUTH_TOKEN.');
  console.log('Run `vercel link` then `vercel env pull .env.local`, then:');
  console.log('  node --env-file=.env.local scripts/migrate-local-to-turso.js');
  process.exit(1);
}

const localPath = path.resolve(process.env.NOTES_DB || path.join(root, 'data', 'notes.sqlite'));

if (!fs.existsSync(localPath)) {
  console.error(`Local database not found: ${localPath}`);
  process.exit(1);
}

const local = createClient({ url: pathToFileURL(localPath).href });
const remote = createClient({ url, authToken });

try {
  await remote.execute(SCHEMA);

  const result = await local.execute('SELECT * FROM notes ORDER BY id');

  if (!result.rows.length) {
    console.log(`No notes found in ${localPath}. Nothing to migrate.`);
  } else {
    for (const row of result.rows) {
      await remote.execute({
        sql: `INSERT INTO notes (id, title, content, type, created_at, updated_at)
              VALUES (?, ?, ?, ?, ?, ?)
              ON CONFLICT(id) DO UPDATE SET
                title = excluded.title,
                content = excluded.content,
                type = excluded.type,
                updated_at = excluded.updated_at`,
        args: [row.id, row.title, row.content, row.type, row.created_at, row.updated_at]
      });
      console.log(`migrated note id=${row.id} (${row.title || 'untitled'})`);
    }
    console.log(`\nDone. Migrated ${result.rows.length} note(s) from ${localPath} to Turso.`);
  }
} catch (err) {
  console.error('Migration failed:', err && err.message ? err.message : err);
  process.exitCode = 1;
} finally {
  local.close();
  remote.close();
}
