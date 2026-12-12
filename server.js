const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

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

// Built React app lives in client/dist (produced by `npm run build` / `vite build`).
const distDir = path.join(__dirname, 'client', 'dist');

// Serve built frontend assets (only if the build exists; harmless when missing).
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
}

// Catch-all: SPA fallback — serve the React app's index.html for any non-API route.
app.use((_req, res) => {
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
