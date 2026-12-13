import { getClient, init } from '../_db.js';

function parseBody(body) {
  if (!body) return {};
  if (typeof body === 'string') {
    try { return JSON.parse(body); } catch (_e) { return {}; }
  }
  return body;
}

function text(value, fallback = '') {
  return typeof value === 'string' ? value : fallback;
}

export default async function handler(req, res) {
  const method = (req.method || 'GET').toUpperCase();

  try {
    await init();
  } catch (err) {
    return res.status(500).json({ error: String(err && err.message ? err.message : err) });
  }

  const db = getClient();

  if (method === 'GET') {
    try {
      const result = await db.execute('SELECT * FROM notes ORDER BY updated_at DESC');
      return res.status(200).json(result.rows);
    } catch (err) {
      return res.status(500).json({ error: String(err && err.message ? err.message : err) });
    }
  }

  if (method === 'POST') {
    const body = parseBody(req.body);
    const title = text(body.title).trim();
    const content = text(body.content);
    const type = text(body.type).trim() || 'generic';

    if (!title && !content.trim()) {
      return res.status(400).json({ error: 'title or content is required' });
    }

    try {
      const now = new Date().toISOString();
      const info = await db.execute({
        sql: 'INSERT INTO notes (title, content, type, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
        args: [title, content, type, now, now]
      });
      const id = Number(info.lastInsertRowid);
      const created = await db.execute({ sql: 'SELECT * FROM notes WHERE id = ?', args: [id] });
      if (!created.rows.length) {
        return res.status(500).json({ error: 'note insert failed' });
      }
      return res.status(201).json(created.rows[0]);
    } catch (err) {
      return res.status(500).json({ error: String(err && err.message ? err.message : err) });
    }
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'method not allowed' });
}
