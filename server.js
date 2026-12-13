import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 4096;
const DB_PATH = process.env.NOTES_DB || path.join(__dirname, 'data', 'notes.sqlite');

// Ensure data directory exists
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Open SQLite database
const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Create notes table
db.exec(`
  CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL DEFAULT '',
    content TEXT NOT NULL DEFAULT '',
    type TEXT NOT NULL DEFAULT 'generic',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

// Backwards-compatible: add type column to existing databases
try {
  db.prepare("ALTER TABLE notes ADD COLUMN type TEXT NOT NULL DEFAULT 'generic'").run();
} catch (_e) {
  // column already exists
}

// Middleware
app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, app: 'ai-architect-prep' });
});

// List all notes (newest first)
app.get('/api/notes', (_req, res) => {
  const rows = db.prepare('SELECT * FROM notes ORDER BY updated_at DESC').all();
  res.json(rows);
});

// Create a note
app.post('/api/notes', (req, res) => {
  const { title = '', content = '', type = 'generic' } = req.body || {};
  const now = new Date().toISOString();
  const info = db.prepare(
    'INSERT INTO notes (title, content, type, created_at, updated_at) VALUES (?, ?, ?, ?, ?)'
  ).run(title, content, type, now, now);
  const note = db.prepare('SELECT * FROM notes WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json(note);
});

// Get a single note
app.get('/api/notes/:id', (req, res) => {
  const note = db.prepare('SELECT * FROM notes WHERE id = ?').get(req.params.id);
  if (!note) return res.status(404).json({ error: 'note not found' });
  res.json(note);
});

// Update a note
app.put('/api/notes/:id', (req, res) => {
  const { title = '', content = '', type = 'generic' } = req.body || {};
  const now = new Date().toISOString();
  const result = db.prepare(
    'UPDATE notes SET title = ?, content = ?, type = ?, updated_at = ? WHERE id = ?'
  ).run(title, content, type, now, req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'note not found' });
  const note = db.prepare('SELECT * FROM notes WHERE id = ?').get(req.params.id);
  res.json(note);
});

// Delete a note
app.delete('/api/notes/:id', (req, res) => {
  const result = db.prepare('DELETE FROM notes WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'note not found' });
  res.json({ ok: true });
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
  console.log(`Database: ${DB_PATH}`);
  console.log(`Frontend: ${distDir}${fs.existsSync(distDir) ? '' : ' (not built yet)'}`);
});
