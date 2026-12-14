/* AI Architect Prep — shared layout: top bar, navigation, footer */
import { useLocation } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { useDesigns } from '../context/DesignsContext';
import { backendUnreachable } from '../api';
import { ThemeToggle } from './ThemeToggle';
import { useState, useEffect, useRef } from 'react';

const PAGES = [
  { to: '/', label: 'Hub' },
  { to: '/study-plan', label: 'Study Plan' },
  { to: '/progress', label: 'Progress' },
  { to: '/book-notes', label: 'Book Notes' },
  { to: '/design-template', label: 'Design Template' },
  { to: '/system-design', label: 'System Design' },
  { to: '/notes', label: 'Notes' }
];

const DESIGNS_LABEL = 'System Designs';

export function Layout({ children }) {
  const location = useLocation();
  const { designs, loading } = useDesigns();
  const [dropOpen, setDropOpen] = useState(false);
  const headerRef = useRef(null);

  // Publish the real header height as --header-h so sticky offsets and anchor
  // scroll-margins stay in sync when the nav wraps on narrow screens or the
  // backend-unreachable notice appears/disappears.
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const apply = () => {
      const h = Math.ceil(el.getBoundingClientRect().height);
      document.documentElement.style.setProperty('--header-h', `${h}px`);
    };
    apply();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', apply);
      return () => window.removeEventListener('resize', apply);
    }
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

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
  const designsActive = location.pathname === '/fraud-detection' || location.pathname.startsWith('/designs/');

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>

      <header className="top" ref={headerRef}>
        <div className="top-inner">
          <Link to="/" className="brand" aria-label="AI Architect Prep — home">
            <span className="brand-mark" aria-hidden="true">AI</span>
            <span className="brand-text">
              <span className="brand-name">AI Architect Prep</span>
              <small>12-week interview plan</small>
            </span>
          </Link>

          <nav className="top-nav" aria-label="Primary">
            {PAGES.map(p => (
              <Link
                key={p.to}
                to={p.to}
                className={active(p.to) ? 'active' : undefined}
                aria-current={active(p.to) ? 'page' : undefined}
              >
                {p.label}
              </Link>
            ))}
            <div className={`nav-drop${dropOpen ? ' open' : ''}`}>
              <button
                className={`nav-drop-btn${designsActive ? ' active' : ''}`}
                onClick={toggleDrop}
                aria-expanded={dropOpen}
                aria-haspopup="true"
              >
                {DESIGNS_LABEL} <span className="caret" aria-hidden="true">▾</span>
              </button>
              <div className="submenu" role="menu">
                <p className="submenu-label">Worked designs</p>
                <Link to="/fraud-detection" role="menuitem" className={active('/fraud-detection') ? 'active' : undefined}>
                  Fraud Detection
                </Link>
                {!loading && designs.map(note => (
                  <Link
                    key={note.id}
                    to={`/designs/${note.id}`}
                    role="menuitem"
                    className={active(`/designs/${note.id}`) ? 'active' : undefined}
                    style={{ overflowWrap: 'anywhere' }}
                  >
                    {String(note.title || '').trim() || 'Untitled design'}
                  </Link>
                ))}
              </div>
            </div>
          </nav>

          <div className="top-actions">
            <ThemeToggle />
            <button
              className="icon-btn"
              onClick={() => window.print()}
              title="Print / Save as PDF"
              aria-label="Print or save as PDF"
            >
              ⤓
            </button>
          </div>
        </div>

        {backendUnreachable() && (
          <p className="top-notice" role="status">
            Backend unreachable — notes saved locally in this browser
          </p>
        )}
      </header>

      <div className="layout" id="main">{children}</div>

      <footer>
        <div className="footer-inner">
          <span>AI Technical Architect — 12-Week Prep · Dec 2026 – Feb 2027</span>
          <span className="footer-note">Learn · Simulate · Experiment</span>
        </div>
      </footer>
    </>
  );
}
