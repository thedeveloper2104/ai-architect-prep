/* AI Architect Prep — API client with localStorage fallback
 *
 * Talks to the Express backend at VITE_API_BASE_URL (default same-origin /api).
 * If the backend is unreachable (offline / Vercel frontend without a backend),
 * every notes operation falls back to localStorage so the editor keeps working.
 * Shape of stored notes: { id, title, content, type, created_at, updated_at }
 *
 * Once the backend becomes reachable again, list() pushes local-only notes to
 * the server (id not present in the server response) so nothing is stranded on
 * one device.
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
function findLocal(id) {
  return localNotes().find(n => n && String(n.id) === String(id)) || null;
}
function markUp() { localStorage.removeItem(BACKEND_DOWN_KEY); }
function markDown() { localStorage.setItem(BACKEND_DOWN_KEY, '1'); }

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

/* --- local -> Turso sync -------------------------------------------------
 * Notes created while the backend was unreachable only exist in localStorage.
 * On every successful list() we POST them to /api/notes and replace the local
 * copy with the server's canonical note (new id/timestamps), so subsequent
 * lists match by id and do not upload them again.
 * ---------------------------------------------------------------------- */

const syncedIds = new Set();
const syncedNotes = new Map();
let syncChain = Promise.resolve();

async function syncLocalNotes(serverNotes) {
  const serverIds = new Set(serverNotes.map(n => String(n.id)));
  serverIds.forEach(id => syncedIds.add(id));

  const pending = localNotes().filter(n => {
    if (!n || n.id == null) return false;
    const id = String(n.id);
    return !serverIds.has(id) && !syncedIds.has(id);
  });

  for (const note of pending) {
    try {
      const res = await fetchWithTimeout(`${API_BASE}/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: note.title || '',
          content: note.content || '',
          type: note.type || 'generic'
        })
      });
      const saved = await okJson(res);
      if (!saved || saved.id == null) continue;

      // Replace the local-only entry with the server version.
      const current = localNotes();
      const idx = current.findIndex(n => String(n.id) === String(note.id));
      if (idx !== -1) current[idx] = saved;
      else current.unshift(saved);
      saveLocalNotes(current);

      syncedIds.add(String(saved.id));
      syncedNotes.set(String(saved.id), saved);
    } catch (_e) {
      // Leave it local; the next successful list() retries.
    }
  }

  if (!syncedNotes.size) return serverNotes;

  const merged = serverNotes.slice();
  const seen = new Set(merged.map(n => String(n.id)));
  syncedNotes.forEach((note, id) => {
    if (!seen.has(id)) {
      merged.push(note);
      seen.add(id);
    }
  });
  return merged;
}

function queueSync(serverNotes) {
  syncChain = syncChain
    .then(() => syncLocalNotes(serverNotes))
    .catch(() => serverNotes);
  return syncChain;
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
      markUp();
      return await queueSync(data);
    } catch (err) {
      markDown();
      return localNotes();
    }
  },

  async get(id) {
    const fallback = () => findLocal(id);
    try {
      const res = await fetchWithTimeout(`${API_BASE}/notes/${id}`);
      // Backend is reachable but the note is not in Turso yet: use the local copy.
      if (res.status === 404) {
        markUp();
        return fallback();
      }
      const data = await okJson(res);
      markUp();
      return data;
    } catch (err) {
      markDown();
      return fallback();
    }
  },

  async create(note) {
    try {
      const res = await fetchWithTimeout(`${API_BASE}/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(note)
      });
      const created = await okJson(res);
      markUp();
      return created;
    } catch (err) {
      markDown();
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
      markUp();
      return updated;
    } catch (err) {
      markDown();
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
      markUp();
      return true;
    } catch (err) {
      markDown();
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
