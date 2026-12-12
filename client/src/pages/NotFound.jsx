/* AI Architect Prep — 404 */
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section style={{ textAlign: 'center', padding: '4rem 1rem' }}>
      <div style={{ fontSize: clamp('5rem', '18vw', '9rem'), fontWeight: 800, lineHeight: 1, letterSpacing: '-0.04em', color: 'var(--accent)', opacity: 0.9 }}>404</div>
      <h1 style={{ fontSize: '1.5rem', margin: '0.5rem 0 0.75rem' }}>Yeh page nahi mila</h1>
      <p style={{ color: 'var(--muted)', margin: '0 0 1.75rem' }}>The page you're looking for doesn't exist. Let's get you back to studying.</p>
      <Link to="/" className="btn primary">← Back to the study plan</Link>
    </section>
  );
}
