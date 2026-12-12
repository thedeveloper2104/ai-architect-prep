/* AI Architect Prep — theme toggle (shared widget) */
import { useEffect, useState } from 'react';

export function ThemeToggle() {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('aia-theme');
    if (saved) return saved;
    if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
    return 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('aia-theme', theme);
  }, [theme]);

  return (
    <button
      className="icon-btn"
      onClick={() => setTheme(prev => (prev === 'dark' ? 'light' : 'dark'))}
      title="Toggle dark mode"
      aria-label="Toggle dark mode"
    >
      {theme === 'dark' ? '☀' : '◐'}
    </button>
  );
}
