/* AI Architect Prep — shared layout: top bar, navigation, footer */
import { useLocation } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { useDesigns } from '../context/DesignsContext';
import { notesApi, backendUnreachable } from '../api';
import { ThemeToggle } from './ThemeToggle';
import { useState, useEffect } from 'react';

const PAGES = [
  { to: '/', label: '🏠 Hub' },
  { to: '/study-plan', label: 'Study Plan' },
  { to: '/progress', label: 'Progress' },
  { to: '/book-notes', label: 'Book Notes' },
  { to: '/design-template', label: 'Design Template' },
  { to: '/system-design', label: 'System Design Topics' },
  { to: '/notes', label: 'Notes' }
];

const DESIGNS_LABEL = 'System Designs';

export function Layout({ children }) {
  const location = useLocation();
  const { designs, loading } = useDesigns();
  const [dropOpen, setDropOpen] = useState(false);

  const toggleDrop = (e) => {
    e.stopPropagation();
    setDropOpen((o) => !o);
  };

  const closeDrop = () => setDropOpen(false);

  // Close dropdown on outside click or Escape
  useEffect(() => {
    const onClick = () => closeDrop();
    const onKey = (e) => e.key === 'Escape' && closeDrop();
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
    };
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
            <div className={`nav-drop${dropOpen ? ' open' : ''}`}>
              <button className="nav-drop-btn" onClick={toggleDrop} aria-expanded={dropOpen} aria-haspopup="true">
                {DESIGNS_LABEL} <span className="caret">▾</span>
              </button>
              <div className="submenu" role="menu">
                <Link to="/fraud-detection" role="menuitem" className={active('/fraud-detection') ? 'active' : undefined}>
                  Fraud Detection
                </Link>
                {!loading && designs.map(note => (
                  <Link
                    key={note.id}
                    to={`/designs/${note.id}`}
                    role="menuitem"
                    className={active(`/designs/${note.id}`) ? 'active' : undefined}
                    style={{ overflowWrap: 'anywhere', display: 'block', padding: '0.5rem 0.6rem', borderRadius: '7px', color: 'var(--ink)', border: 'none', textDecoration: 'none' }}
                  >
                    {String(note.title || '').trim() || 'Untitled design'}
                  </Link>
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
