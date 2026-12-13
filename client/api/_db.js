/* Shared libSQL/Turso client for Vercel serverless functions.
 *
 * Uses TURSO_DATABASE_URL + TURSO_AUTH_TOKEN when configured. Locally (no env)
 * it falls back to the same data/notes.sqlite file the Express server uses, so
 * `vercel dev` and the local backend stay in sync.
 */

import { createClient } from '@libsql/client';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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

let client = null;
let initialized = false;

function resolveUrl() {
  if (process.env.TURSO_DATABASE_URL) return process.env.TURSO_DATABASE_URL;
  // client/api/_db.js -> repo root/data/notes.sqlite
  const localPath = path.resolve(
    process.env.NOTES_DB || path.join(__dirname, '..', '..', 'data', 'notes.sqlite')
  );
  return pathToFileURL(localPath).href;
}

export function getClient() {
  if (!client) {
    client = createClient({
      url: resolveUrl(),
      authToken: process.env.TURSO_AUTH_TOKEN
    });
  }
  return client;
}

export async function init() {
  if (initialized) return;
  await getClient().execute(SCHEMA);
  initialized = true;
}
