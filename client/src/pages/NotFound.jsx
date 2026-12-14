/* AI Architect Prep — 404 */
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="not-found">
      <div className="not-found-code" aria-hidden="true">404</div>
      <div className="eyebrow">Page not found</div>
      <h1>Yeh page nahi mila</h1>
      <p>The page you're looking for doesn't exist. Let's get you back to studying.</p>
      <Link to="/" className="btn primary">← Back to the hub</Link>
    </section>
  );
}
