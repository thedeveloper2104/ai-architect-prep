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

function noteId(req) {
  if (req.params && req.params.id != null) return req.params.id;
  const raw = (req.url || '').split('?')[0].replace(/\/+$/, '');
  const segment = raw.split('/').pop() || '';
  try { return decodeURIComponent(segment); } catch (_e) { return segment; }
}

export default async function handler(req, res) {
  const id = noteId(req);
  if (!id) return res.status(404).json({ error: 'note not found' });

  const method = (req.method || 'GET').toUpperCase();

  try {
    await init();
  } catch (err) {
    return res.status(500).json({ error: String(err && err.message ? err.message : err) });
  }

  const db = getClient();

  if (method === 'GET') {
    try {
      const result = await db.execute({ sql: 'SELECT * FROM notes WHERE id = ?', args: [id] });
      if (!result.rows.length) return res.status(404).json({ error: 'note not found' });
      return res.status(200).json(result.rows[0]);
    } catch (err) {
      return res.status(500).json({ error: String(err && err.message ? err.message : err) });
    }
  }

  if (method === 'PUT') {
    const body = parseBody(req.body);
    const title = text(body.title).trim();
    const content = text(body.content);
    const type = text(body.type).trim() || 'generic';

    try {
      await db.execute({
        sql: 'UPDATE notes SET title = ?, content = ?, type = ?, updated_at = datetime(\'now\') WHERE id = ?',
        args: [title, content, type, id]
      });
      const result = await db.execute({ sql: 'SELECT * FROM notes WHERE id = ?', args: [id] });
      if (!result.rows.length) return res.status(404).json({ error: 'note not found' });
      return res.status(200).json(result.rows[0]);
    } catch (err) {
      return res.status(500).json({ error: String(err && err.message ? err.message : err) });
    }
  }

  if (method === 'DELETE') {
    try {
      const result = await db.execute({ sql: 'DELETE FROM notes WHERE id = ?', args: [id] });
      if (result.rowsAffected === 0) return res.status(404).json({ error: 'note not found' });
      return res.status(200).json({ ok: true });
    } catch (err) {
      return res.status(500).json({ error: String(err && err.message ? err.message : err) });
    }
  }

  res.setHeader('Allow', 'GET, PUT, DELETE');
  return res.status(405).json({ error: 'method not allowed' });
}
