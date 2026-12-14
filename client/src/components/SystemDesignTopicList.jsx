/* System Design topic list — card grid linking to per-topic pages */
import { Link } from 'react-router-dom';

const topics = import.meta.glob('../content/system-design/*.md', { eager: true });

const topicEntries = Object.entries(topics)
  .map(([path, mod]) => {
    const slug = path.split('/').pop().replace(/\.md$/, '');
    const front = mod.frontmatter || {};
    return { slug, ...front };
  })
  .filter(t => t.status === 'published');

const byArea = new Map();
for (const t of topicEntries) {
  if (!byArea.has(t.area)) byArea.set(t.area, []);
  byArea.get(t.area).push(t);
}

export default function SystemDesignTopicList() {
  return (
    <section className="sd-section">
      <h1>System Design Topics</h1>
      <p className="sd-lead">Interactive breakdowns of how large-scale systems work — and how they fail.</p>
      {[...byArea.entries()].map(([area, items]) => (
        <div key={area} className="sd-area">
          <h2>{area}</h2>
          <div className="sd-cards">
            {items.map(t => (
              <Link key={t.slug} to={`/system-design/${t.slug}`} className="sd-card">
                <h3>{t.title}</h3>
                <p className="sd-meta">{t.level} · ≈ {t.minutes} min</p>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
