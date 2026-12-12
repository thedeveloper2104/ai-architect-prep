/* AI Architect Prep — shared design-notes state
 *
 * Lifts the list of saved design notes (type === 'design') up so the
 * System Designs dropdown (Layout) and the Notes editor stay in sync:
 * saving or deleting a note immediately updates the dropdown menu.
 */
import { createContext, useContext, useEffect, useState } from 'react';
import { notesApi } from '../api';

const DesignsContext = createContext(null);

export function DesignsProvider({ children }) {
  const [designs, setDesigns] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDesigns = () =>
    notesApi.list()
      .then(list => {
        const d = (list || []).filter(n => n && n.type === 'design');
        setDesigns(d);
        return d;
      })
      .catch(() => { /* keep stale designs if backend is down */ })
      .finally(() => setLoading(false));

  useEffect(() => {
    fetchDesigns();
  }, []);

  // Add a newly created note, or replace an existing one (e.g. title changed).
  const upsertDesign = (note) =>
    setDesigns(prev => {
      const id = String(note.id);
      const exists = prev.find(n => String(n.id) === id);
      if (exists) {
        return prev.map(n => (String(n.id) === id ? note : n));
      }
      return [note, ...prev];
    });

  const removeDesign = (id) =>
    setDesigns(prev => prev.filter(n => String(n.id) !== String(id)));

  const value = { designs, loading, fetchDesigns, upsertDesign, removeDesign, setDesigns };
  return <DesignsContext.Provider value={value}>{children}</DesignsContext.Provider>;
}

export const useDesigns = () => {
  const ctx = useContext(DesignsContext);
  if (!ctx) throw new Error('useDesigns must be used within DesignsProvider');
  return ctx;
};
