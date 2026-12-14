/* AI Architect Prep — Hub (study materials) */
import { memo } from 'react';
import { Link } from 'react-router-dom';
import { topicAreas, topicList } from '../lib/systemTopics';

const MATERIALS = [
  {
    to: '/study-plan',
    title: '12-Week Plan — Study, Mocks & Applications',
    desc: 'The full plan: weeks 1–8 of study (RAG, agents & MCP, evaluation, platform) and weeks 9–12 of mocks and applications. Exact book chapters, Week 1 starter kit, 49-term glossary, delivery drills for estimation, ADRs, cloud depth, threat modeling and influence, plus a 48-prompt question bank with answer, trade-off and probe, and per-week resources.',
    meta: 'Study Plan · roadmap + Week 1 kit'
  },
  {
    to: '/progress',
    title: 'Progress — Readiness Scorecard & Weekly Checklists',
    desc: 'Eight outcomes to hit by Jan 31, plus a three-item checklist for each of the 12 weeks. Ticks save in your browser on this device, with JSON export/import for other devices.',
    meta: 'Progress · scorecard + per-week checklists'
  },
  {
    to: '/book-notes',
    title: 'Week 1 — Fundamentals of Software Architecture (Ch 1–7)',
    desc: 'Original interview-ready summaries of Richards & Ford chapters 1–7. Gist, key concepts, memory hooks, and exact interview lines for each chapter.',
    meta: 'Section: book-notes · Source: local PDF (private)'
  },
  {
    to: '/design-template',
    title: 'AI System Design Template — One Pager',
    desc: 'Reusable template for ML, GenAI, LLM, recommendation, fraud, and platform design questions. 45-min drill format with clarify → NFRs → approach → flow → trade-offs → risks → decision.',
    meta: 'Section: design-template · Use for all practice designs'
  },
  {
    to: '/notes',
    title: 'Design Notes — one-page template editor',
    desc: 'Create and edit design notes using the 7-section template. Changes auto-save to the notes backend (or localStorage when the backend is unreachable).',
    meta: 'Section: notes · backed by /api/notes'
  },
  {
    to: '/fraud-detection',
    title: 'Design — Real-Time Fraud Detection System',
    desc: 'Worked example of the template applied to a real-time fraud detection system. Includes clarifying questions, NFRs, build vs buy trade-offs, data flow, risks, and final decision paragraph.',
    meta: 'System Designs → Fraud Detection · Template in practice'
  }
];

const QUICK_PLAY = [
  {
    to: '/system-design/notification-system',
    label: 'Notification System',
    topic: 'Distributed patterns',
    minutes: 12
  },
  {
    to: '/design-template',
    label: 'System Design Template',
    topic: 'Reusable tool',
    minutes: 45
  },
  {
    to: '/fraud-detection',
    label: 'Fraud Detection',
    topic: 'Worked example',
    minutes: 15
  }
];

const STEPS = [
  {
    title: 'Learn',
    text: 'Read the plan and the notes. Name the pattern, the constraints, and the trade-off before you design.'
  },
  {
    title: 'Simulate',
    text: 'Walk a request through the system end to end, out loud, the way you would in the interview.'
  },
  {
    title: 'Experiment',
    text: 'Change scale, latency, or budget and re-derive. The answer should move when the constraints move.'
  }
];

function Hub() {
  return (
    <section className="hub">
      <header className="hub-hero">
        <div className="eyebrow">Study Materials</div>
        <h1>AI Technical Architect — Study Hub</h1>
        <p className="lede">
          From ML engineer / data scientist to architect who makes decisions under constraints. Eight weeks of study, four weeks of mocks and applications. Interviews begin end of February 2027.
        </p>
        <div className="chips">
          <span className="chip"><b>Profile:</b> ML Engineer / Data Scientist</span>
          <span className="chip"><b>Window:</b> Dec 7, 2026 → Feb 28, 2027</span>
          <span className="chip"><b>Time:</b> 5–10 hrs / week</span>
          <span className="chip"><b>Docs:</b> 7 pages</span>
        </div>
        <div className="hero-actions">
          <Link to="/study-plan" className="btn primary">Open the 12-week plan</Link>
          <Link to="/system-design" className="btn">Browse system design topics</Link>
        </div>

        <div className="hub-quick-play">
          <p className="section-note">Try a few topics</p>
          <div className="quick-grid">
            {QUICK_PLAY.map(q => (
              <Link key={q.to} to={q.to} className="quick-card">
                <span className="quick-tag">{q.topic}</span>
                <h3>{q.label}</h3>
                <span className="quick-time">≈ {q.minutes} min</span>
              </Link>
            ))}
          </div>
        </div>
      </header>

      <section className="path-grid" aria-label="How to use this site">
        {STEPS.map((step, i) => (
          <div key={step.title} className="path-card">
            <span className="path-num" aria-hidden="true">{i + 1}</span>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </div>
        ))}
      </section>

      <Link to="/system-design" className="hub-spotlight">
        <div>
          <div className="hub-kicker">System design library</div>
          <div className="hub-spotlight-title">
            {topicList.length} {topicList.length === 1 ? 'topic' : 'topics'} across {topicAreas.length} {topicAreas.length === 1 ? 'subject' : 'subjects'}
          </div>
          <div className="hub-spotlight-desc">Interactive breakdowns of how large-scale systems work — and how they fail.</div>
        </div>
        <span className="hub-open">Browse subjects <span className="arrow" aria-hidden="true">→</span></span>
      </Link>

      <section className="hub-materials">
        <div className="section-head">
          <h2>Study materials</h2>
          <span className="section-note">{MATERIALS.length} pages</span>
        </div>
        <div className="hub-grid">
          {MATERIALS.map(m => (
            <Link key={m.to} to={m.to} className="hub-card">
              <span className="hub-kicker">{m.meta}</span>
              <h3>{m.title}</h3>
              <p className="desc">{m.desc}</p>
              <span className="hub-open">Open <span className="arrow" aria-hidden="true">→</span></span>
            </Link>
          ))}
        </div>
      </section>

      <div className="callout">
        <b>Rule:</b> Every new study markdown file goes into <code>{'site-content/NN-<slug>.md'}</code>, gets an entry in <code>{'site-content/manifest.json'}</code>, and is published as its own page. New system designs are added under the <b>System Designs</b> menu in the navigation bar on every page.
      </div>
    </section>
  );
}

export default memo(Hub);
