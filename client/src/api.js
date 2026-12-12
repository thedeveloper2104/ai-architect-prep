/* AI Architect Prep — API client with localStorage fallback
 *
 * Talks to the Express backend at VITE_API_BASE_URL (default same-origin /api).
 * If the backend is unreachable (offline / Vercel frontend without a backend),
 * every notes operation falls back to localStorage so the editor keeps working.
 * Shape of stored notes: { id, title, content, type, created_at, updated_at }
 */

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');
const STORAGE_KEY = 'aia-notes';
const BACKEND_DOWN_KEY = 'aia-backend-down';

function nowISO() { return new Date().toISOString(); }

function localNotes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const arr = raw ? JSON.parse(raw) : null;
    return Array.isArray(arr) ? arr : [];
  } catch (_e) {
    return [];
  }
}
function saveLocalNotes(notes) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(notes)); } catch (_e) { /* ignore */ }
}
function nextId(notes) {
  const max = notes.reduce((m, n) => Math.max(m, Number(n.id) || 0), 0);
  return String(max + 1);
}

async function okJson(res) {
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

function fetchWithTimeout(input, init, ms = 6000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  return fetch(input, { ...init, signal: controller.signal })
    .finally(() => clearTimeout(timer));
}

export const notesApi = {
  async health() {
    const res = await fetchWithTimeout(`${API_BASE}/health`);
    return okJson(res);
  },

  async list() {
    try {
      const res = await fetchWithTimeout(`${API_BASE}/notes`, { headers: { Accept: 'application/json' } });
      const data = await okJson(res);
      if (!Array.isArray(data)) throw new Error('bad notes payload');
      localStorage.removeItem(BACKEND_DOWN_KEY);
      return data;
    } catch (err) {
      localStorage.setItem(BACKEND_DOWN_KEY, '1');
      return localNotes();
    }
  },

  async get(id) {
    const res = await fetchWithTimeout(`${API_BASE}/notes/${id}`);
    return okJson(res);
  },

  async create(note) {
    try {
      const res = await fetchWithTimeout(`${API_BASE}/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(note)
      });
      const created = await okJson(res);
      localStorage.removeItem(BACKEND_DOWN_KEY);
      return created;
    } catch (err) {
      localStorage.setItem(BACKEND_DOWN_KEY, '1');
      const notes = localNotes();
      const item = { ...note, id: nextId(notes), created_at: nowISO(), updated_at: nowISO() };
      notes.unshift(item);
      saveLocalNotes(notes);
      return item;
    }
  },

  async update(id, note) {
    try {
      const res = await fetchWithTimeout(`${API_BASE}/notes/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(note)
      });
      const updated = await okJson(res);
      localStorage.removeItem(BACKEND_DOWN_KEY);
      return updated;
    } catch (err) {
      localStorage.setItem(BACKEND_DOWN_KEY, '1');
      const notes = localNotes();
      const idx = notes.findIndex(n => String(n.id) === String(id));
      if (idx !== -1) {
        notes[idx] = { ...notes[idx], ...note, updated_at: nowISO() };
        saveLocalNotes(notes);
        return notes[idx];
      }
      throw err;
    }
  },

  async remove(id) {
    try {
      const res = await fetchWithTimeout(`${API_BASE}/notes/${id}`, { method: 'DELETE' });
      await okJson(res);
      localStorage.removeItem(BACKEND_DOWN_KEY);
      return true;
    } catch (err) {
      localStorage.setItem(BACKEND_DOWN_KEY, '1');
      const notes = localNotes().filter(n => String(n.id) !== String(id));
      saveLocalNotes(notes);
      return true;
    }
  }
};

export function backendUnreachable() {
  return localStorage.getItem(BACKEND_DOWN_KEY) === '1';
}

export { API_BASE };
