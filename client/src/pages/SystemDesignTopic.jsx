/* Single system design topic page: side menu + description + solution */
import { Link, useParams } from 'react-router-dom';
import { addHeadingIds, getTopic, topicList } from '../lib/systemTopics';

export default function SystemDesignTopic() {
  const { slug } = useParams();
  const topic = getTopic(slug);

  if (!topic) return <div className="sd-not-found">Topic not found.</div>;

  const { html, headings } = addHeadingIds(topic.html);
  const related = topicList.filter(t => t.slug !== topic.slug && t.area === topic.area).slice(0, 3);
  const next = topicList.find(t => t.slug !== topic.slug);

  return (
    <div className="topic-page">
      <aside className="topic-side">
        {headings.length > 0 && (
          <nav className="side" aria-label="On this topic">
            <p className="side-label">On this topic</p>
            {headings.map(heading => (
              <a key={heading.id} href={`#${heading.id}`} className={heading.level === 3 ? 'sub' : undefined}>
                {heading.label}
              </a>
            ))}
          </nav>
        )}

        <div className="side-card">
          <p className="side-label">Topic</p>
          <dl className="side-meta">
            <div><dt>Subject</dt><dd>{topic.area}</dd></div>
            <div><dt>Level</dt><dd><span className={`level-chip ${topic.level.toLowerCase()}`}>{topic.level}</span></dd></div>
            <div><dt>Read time</dt><dd>≈ {topic.minutes} min</dd></div>
          </dl>
          <Link to="/system-design" className="side-cta">← All topics</Link>
        </div>

        {related.length > 0 && (
          <div className="side-card">
            <p className="side-label">More in {topic.area}</p>
            <nav className="side" aria-label={`More topics in ${topic.area}`}>
              {related.map(item => (
                <Link key={item.slug} to={`/system-design/${item.slug}`}>{item.title}</Link>
              ))}
            </nav>
          </div>
        )}
      </aside>

      <article className="sd-topic">
        <header className="sd-header">
          <div className="eyebrow">{topic.area}</div>
          <h1>{topic.title}</h1>
          <div className="chips">
            <span className={`level-chip ${topic.level.toLowerCase()}`}>{topic.level}</span>
            <span className="chip">≈ {topic.minutes} min read</span>
          </div>
        </header>

        <div className="sd-body" dangerouslySetInnerHTML={{ __html: html }} />

        <footer className="sd-topic-foot">
          <Link to="/system-design" className="btn">← All topics</Link>
          {next && (
            <Link to={`/system-design/${next.slug}`} className="btn primary">
              Next: {next.title} <span aria-hidden="true">→</span>
            </Link>
          )}
        </footer>
      </article>
    </div>
  );
}
