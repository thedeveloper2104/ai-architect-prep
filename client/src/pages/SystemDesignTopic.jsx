/* Single system design topic page: description + solution */
import { useParams } from 'react-router-dom';

const topics = import.meta.glob('../content/system-design/*.md', { eager: true });

function slugForPath(path) {
  return path.split('/').pop().replace(/\.md$/, '');
}

function findTopic(slug) {
  for (const [path, mod] of Object.entries(topics)) {
    if (slugForPath(path) === slug) {
      const front = mod.frontmatter || {};
      if (front.status !== 'published') return null;
      return { ...front, body: mod.default, path };
    }
  }
  return null;
}

export default function SystemDesignTopic() {
  const { slug } = useParams();
  const topic = findTopic(slug);
  if (!topic) return <div className="sd-not-found">Topic not found.</div>;

  return (
    <article className="sd-topic">
      <header className="sd-header">
        <h1>{topic.title}</h1>
        <div className="sd-meta">{topic.area} · {topic.level} · ≈ {topic.minutes} min</div>
      </header>
      <section className="sd-body" dangerouslySetInnerHTML={{ __html: topic.body }} />
    </article>
  );
}
