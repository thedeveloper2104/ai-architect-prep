/* System Design topic list — subject browsing with a sticky side menu. */
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { TOPIC_LEVELS, areaId, topicAreas, topicList } from '../lib/systemTopics';

const GUIDED_PATH = [
  { title: 'Learn', text: 'Read the overview, then name the pattern and its constraints.' },
  { title: 'Simulate', text: 'Walk one request through the flow out loud, end to end.' },
  { title: 'Experiment', text: 'Change scale, latency, or budget and re-derive the trade-off.' }
];

export default function SystemDesignTopicList() {
  const [level, setLevel] = useState('All');

  const visible = useMemo(
    () => (level === 'All' ? topicList : topicList.filter(topic => topic.level === level)),
    [level]
  );

  const areas = useMemo(() => {
    const byArea = new Map();
    for (const topic of visible) {
      if (!byArea.has(topic.area)) byArea.set(topic.area, []);
      byArea.get(topic.area).push(topic);
    }
    return [...byArea.entries()];
  }, [visible]);

  const levelCounts = useMemo(() => {
    const counts = { All: topicList.length };
    for (const name of TOPIC_LEVELS) counts[name] = topicList.filter(t => t.level === name).length;
    return counts;
  }, []);

  return (
    <div className="sd-page">
      <aside className="sd-side">
        <div className="side-block">
          <p className="side-label">Subjects</p>
          <nav className="side" aria-label="Subject areas">
            {topicAreas.map(([area, items]) => (
              <a key={area} href={`#${areaId(area)}`}>
                <span>{area}</span>
                <span className="side-count">{items.length}</span>
              </a>
            ))}
          </nav>
        </div>

        <div className="side-block">
          <p className="side-label">Guided path</p>
          <ol className="path-steps">
            {GUIDED_PATH.map((step, i) => (
              <li key={step.title}>
                <span className="path-num" aria-hidden="true">{i + 1}</span>
                <span>
                  <b>{step.title}</b>
                  {step.text}
                </span>
              </li>
            ))}
          </ol>
        </div>

        <Link to="/design-template" className="side-cta">
          Open the design template <span aria-hidden="true">→</span>
        </Link>
      </aside>

      <div className="sd-main">
        <header className="sd-hero">
          <div className="eyebrow">System design library</div>
          <h1>System Design Topics</h1>
          <p className="lede">Interactive breakdowns of how large-scale systems work — and how they fail.</p>
          <div className="chips">
            <span className="chip"><b>{topicList.length}</b> {topicList.length === 1 ? 'topic' : 'topics'}</span>
            <span className="chip"><b>{topicAreas.length}</b> {topicAreas.length === 1 ? 'subject' : 'subjects'}</span>
            <span className="chip"><b>Beginner</b> → <b>Advanced</b></span>
          </div>
        </header>

        <div className="filter-row" role="group" aria-label="Filter topics by level">
          <span className="filter-label">Level</span>
          {['All', ...TOPIC_LEVELS].map(name => (
            <button
              key={name}
              type="button"
              className={`filter-btn${level === name ? ' active' : ''}`}
              aria-pressed={level === name}
              onClick={() => setLevel(name)}
            >
              {name} <span className="filter-count">{levelCounts[name]}</span>
            </button>
          ))}
        </div>

        {areas.map(([area, items]) => (
          <section key={area} id={areaId(area)} className="sd-area">
            <div className="sd-area-head">
              <h2>{area}</h2>
              <span className="sd-count">{items.length} {items.length === 1 ? 'topic' : 'topics'}</span>
            </div>
            <div className="sd-cards">
              {items.map(topic => (
                <Link key={topic.slug} to={`/system-design/${topic.slug}`} className="sd-card">
                  <div className="sd-card-top">
                    <span className="sd-tag">{topic.area}</span>
                    <span className={`level-chip ${topic.level.toLowerCase()}`}>{topic.level}</span>
                  </div>
                  <h3>{topic.title}</h3>
                  {topic.excerpt && <p className="sd-desc">{topic.excerpt}</p>}
                  <div className="sd-card-foot">
                    <span className="sd-time">≈ {topic.minutes} min</span>
                    <span className="sd-open">Open <span className="arrow" aria-hidden="true">→</span></span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}

        {visible.length === 0 && (
          <div className="empty">
            <p>No {level.toLowerCase()} topics published yet.</p>
            <button type="button" className="btn" onClick={() => setLevel('All')}>Show all topics</button>
          </div>
        )}
      </div>
    </div>
  );
}
