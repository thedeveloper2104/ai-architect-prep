import express from 'express';
import cors from 'cors';
import { createClient } from '@libsql/client';
import path from 'path';
import fs from 'fs';
import { fileURLToPath, pathToFileURL } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 4096;
const DB_PATH = path.resolve(process.env.NOTES_DB || path.join(__dirname, 'data', 'notes.sqlite'));

// Database: Turso when both env vars are set, otherwise the local SQLite file
// (same file the Vercel functions fall back to). The client interface is
// identical, so handlers do not care which one is in use.
const hasTurso = Boolean(process.env.TURSO_DATABASE_URL && process.env.TURSO_AUTH_TOKEN);
let db;
let dbLabel;
let localDbPath = null;

if (hasTurso) {
  db = createClient({
    url: process.env.TURSO_DATABASE_URL,
    authToken: process.env.TURSO_AUTH_TOKEN
  });
  dbLabel = 'turso';
} else {
  const dataDir = path.dirname(DB_PATH);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  localDbPath = DB_PATH;
  db = createClient({ url: pathToFileURL(DB_PATH).href });
  dbLabel = DB_PATH;
}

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

async function init() {
  await db.execute(SCHEMA);
  // Backwards-compatible: add type column to existing databases.
  try {
    await db.execute("ALTER TABLE notes ADD COLUMN type TEXT NOT NULL DEFAULT 'generic'");
  } catch (_e) {
    // column already exists
  }
}

try {
  await init();
} catch (err) {
  console.error('Database init failed:', err && err.message ? err.message : err);
}

// Middleware
app.use(cors());
app.use(express.json({ limit: '1mb' }));

const fail = (res) => (err) =>
  res.status(500).json({ error: String(err && err.message ? err.message : err) });

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, db: hasTurso ? 'turso' : 'local' });
});

// List all notes (newest first)
app.get('/api/notes', async (_req, res) => {
  try {
    const result = await db.execute('SELECT * FROM notes ORDER BY updated_at DESC');
    res.json(result.rows);
  } catch (err) {
    fail(res)(err);
  }
});

// Create a note
app.post('/api/notes', async (req, res) => {
  const { title = '', content = '', type = 'generic' } = req.body || {};
  const now = new Date().toISOString();
  try {
    const info = await db.execute({
      sql: 'INSERT INTO notes (title, content, type, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
      args: [title, content, type, now, now]
    });
    const id = Number(info.lastInsertRowid);
    const result = await db.execute({ sql: 'SELECT * FROM notes WHERE id = ?', args: [id] });
    res.status(201).json(result.rows[0]);
  } catch (err) {
    fail(res)(err);
  }
});

// Get a single note
app.get('/api/notes/:id', async (req, res) => {
  try {
    const result = await db.execute({ sql: 'SELECT * FROM notes WHERE id = ?', args: [req.params.id] });
    const note = result.rows[0];
    if (!note) return res.status(404).json({ error: 'note not found' });
    res.json(note);
  } catch (err) {
    fail(res)(err);
  }
});

// Update a note
app.put('/api/notes/:id', async (req, res) => {
  const { title = '', content = '', type = 'generic' } = req.body || {};
  const now = new Date().toISOString();
  try {
    const info = await db.execute({
      sql: 'UPDATE notes SET title = ?, content = ?, type = ?, updated_at = ? WHERE id = ?',
      args: [title, content, type, now, req.params.id]
    });
    if (info.rowsAffected === 0) return res.status(404).json({ error: 'note not found' });
    const result = await db.execute({ sql: 'SELECT * FROM notes WHERE id = ?', args: [req.params.id] });
    res.json(result.rows[0]);
  } catch (err) {
    fail(res)(err);
  }
});

// Delete a note
app.delete('/api/notes/:id', async (req, res) => {
  try {
    const result = await db.execute({ sql: 'DELETE FROM notes WHERE id = ?', args: [req.params.id] });
    if (result.rowsAffected === 0) return res.status(404).json({ error: 'note not found' });
    res.json({ ok: true });
  } catch (err) {
    fail(res)(err);
  }
});

// Redirect legacy design-detail.html?id=X to the unified React route /designs/:id
app.get('/design-detail.html', (req, res) => {
  const id = req.query.id;
  if (!id) return res.status(400).json({ error: 'missing id' });
  res.redirect(301, `/designs/${encodeURIComponent(id)}`);
});

// Redirect legacy relative link /designs/notes.html?id=X -> /notes?id=X (React editor route)
app.get('/designs/notes.html', (req, res) => {
  const id = req.query.id;
  if (!id) return res.redirect(301, '/notes');
  res.redirect(301, `/notes?id=${encodeURIComponent(id)}`);
});

// Built React app lives in client/dist (produced by `npm run build` / `vite build`).
const distDir = path.join(__dirname, 'client', 'dist');

// Serve built frontend assets (only if the build exists; harmless when missing).
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
}

// Catch-all: serve a root HTML page directly if one exists (study-plan.html, progress.html, ...),
// otherwise fall back to the React SPA's index.html for client-side routes.
app.use((req, res) => {
  if (req.path.endsWith('.html')) {
    const resolved = path.resolve(path.join(__dirname, req.path));
    if (
      resolved.startsWith(__dirname + path.sep) &&
      fs.existsSync(resolved) &&
      fs.statSync(resolved).isFile()
    ) {
      return res.sendFile(resolved);
    }
  }
  const index = path.join(distDir, 'index.html');
  if (fs.existsSync(index)) {
    res.sendFile(index);
  } else {
    res.status(404).json({ error: 'frontend not built; run `npm run build` first' });
  }
});

app.listen(PORT, () => {
  console.log(`AI Architect Prep notes backend listening on http://localhost:${PORT}`);
  console.log(`Database: ${dbLabel}`);
  if (localDbPath) {
    console.log('Turso env vars not set — using local SQLite file.');
  }
  console.log(`Frontend: ${distDir}${fs.existsSync(distDir) ? '' : ' (not built yet)'}`);
});
