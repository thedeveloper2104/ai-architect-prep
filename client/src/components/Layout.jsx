/* AI Architect Prep — shared layout: top bar, navigation, footer */
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { notesApi, backendUnreachable } from '../api';
import { ThemeToggle } from './ThemeToggle';

const PAGES = [
  { to: '/', label: '🏠 Hub' },
  { to: '/study-plan', label: 'Study Plan' },
  { to: '/progress', label: 'Progress' },
  { to: '/book-notes', label: 'Book Notes' },
  { to: '/design-template', label: 'Design Template' },
  { to: '/notes', label: 'Notes' }
];

const DESIGNS_LABEL = 'System Designs';

export function Layout({ children }) {
  const location = useLocation();
  const [designs, setDesigns] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    notesApi.list()
      .then(list => {
        setDesigns((list || []).filter(n => n && n.type === 'design'));
      })
      .catch(() => { /* keep static entry only */ })
      .finally(() => setLoaded(true));
  }, []);

  const active = (to) => location.pathname === to || (to !== '/' && location.pathname.startsWith(to + '/'));

  return (
    <>
      <header className="top">
        <div className="top-inner">
          <div className="brand">
            <span className="dot" aria-hidden="true"></span>
            <span>
              AI Architect Prep
              <small>12-week interview plan</small>
            </span>
          </div>
          <div className="spacer" />
          <Link to="/" className="icon-btn" title="Back to hub" aria-label="Back to hub">↩</Link>
          <ThemeToggle />
          <button className="icon-btn" onClick={() => window.print()} title="Print / Save as PDF" aria-label="Print">⤓</button>
        </div>
      </header>

      <nav className="site-nav">
        <div className="nav-inner">
          <Link to="/" className="nav-brand">AI Architect Prep</Link>
          <div className="nav-links">
            {PAGES.map(p => (
              <Link key={p.to} to={p.to} className={active(p.to) ? 'active' : undefined} aria-current={active(p.to) ? 'page' : undefined}>
                {p.label}
              </Link>
            ))}
            <div className="nav-drop">
              <button className="nav-drop-btn" aria-expanded={false} aria-haspopup="true">
                {DESIGNS_LABEL} <span className="caret">▾</span>
              </button>
              <div className="submenu" role="menu">
                <Link to="/fraud-detection" role="menuitem" className={active('/fraud-detection') ? 'active' : undefined}>
                  Fraud Detection
                </Link>
                {loaded && designs.map(note => (
                  <a
                    key={note.id}
                    href={`/notes?id=${encodeURIComponent(note.id)}`}
                    role="menuitem"
                    className={active(`/notes?id=${note.id}`) ? 'active' : undefined}
                    style={{ overflowWrap: 'anywhere' }}
                  >
                    {String(note.title || '').trim() || 'Untitled design'}
                  </a>
                ))}
              </div>
            </div>
          </div>
          {backendUnreachable() && (
            <span className="chip" style={{ fontSize: '0.7rem', marginLeft: '0.4rem', borderColor: 'var(--accent-2)', color: 'var(--accent-2)' }}>
              Backend unreachable — notes saved locally
            </span>
          )}
        </div>
      </nav>

      <div className="layout">{children}</div>

      <footer>
        AI Technical Architect — 12-Week Prep · Dec 2026 – Feb 2027
      </footer>
    </>
  );
}
