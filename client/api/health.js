import { init } from './_db.js';

export default async function handler(req, res) {
  if (req.method && req.method.toUpperCase() !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'method not allowed' });
  }

  try {
    await init();
    res.status(200).json({ ok: true, db: 'turso' });
  } catch (err) {
    res.status(500).json({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}
