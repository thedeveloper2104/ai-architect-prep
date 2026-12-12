/* AI Architect Prep — Hub (study materials) */
import { Link } from 'react-router-dom';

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

export default function Hub() {
  return (
    <section>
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

      <ul className="study-list">
        {MATERIALS.map(m => (
          <li key={m.to}>
            <Link to={m.to} className="text-link" style={{ textDecoration: 'none', color: 'inherit' }}>
              {m.title}
            </Link>
            <p className="desc">{m.desc}</p>
            <div className="meta">{m.meta}</div>
          </li>
        ))}
      </ul>

      <div className="callout">
        <b>Rule:</b> Every new study markdown file goes into <code>{'site-content/NN-<slug>.md'}</code>, gets an entry in <code>{'site-content/manifest.json'}</code>, and is published as its own page. New system designs are added under the <b>System Designs</b> menu in the navigation bar on every page.
      </div>
    </section>
  );
}
