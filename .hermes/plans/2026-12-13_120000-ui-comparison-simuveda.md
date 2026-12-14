# Plan: UI comparison — ai-architect-prep vs simuveda.in (points of improvement)

**Path:** `.hermes/plans/2026-12-13_120000-ui-comparison-simuveda.md`  
**Scope:** Audit ai-architect-prep's current UI against simuveda.in's design patterns (scraped earlier) and document concrete, copy-pasteable improvements across top bar, side menu, body content, cards, typography, hero sections, and dark-mode parity.  
**Mode:** PLAN ONLY — no code edits, no commits, no terminal mutations in this turn.

---

## Goal

Produce a prioritized, implementer-ready list of UI gaps between ai-architect-prep and simuveda.in, with exact file paths, copy-pasteable CSS/JSX, and verification commands so a zero-context implementer can close each gap without guessing.

---

## Current context / assumptions

- Repo root: `/home/homebot/ProjectCode/ai-architect-prep`
- Frontend: React 18 + Vite 5, `client/package.json` `"type": "module"`, build output `client/dist/`
- Most recent UI work: commit `61055dd` applied a simuveda-inspired redesign (sticky top bar, pill nav, brand mark, System Design topic cards, Learn/Simulate/Experiment framing, footer "Learn · Simulate · Experiment")
- Key UI files:
  - `client/src/components/Layout.jsx` — top bar, primary nav, System Designs dropdown, footer
  - `client/src/index.css` — design tokens (`--bg`, `--surface`, `--surface-2`, `--ink`, `--muted`, `--line`, `--accent`, `--accent-soft`, `--accent-2`, `--radius`, `--shadow`) + component styles
  - `client/src/pages/Hub.jsx` — study hub hero, path cards, materials grid, system design spotlight
  - `client/src/components/SystemDesignTopicList.jsx` — subject browsing with side menu, level filter, topic cards
  - `client/src/pages/SystemDesignTopic.jsx` — topic page with side menu, heading anchors, related topics
  - `client/src/lib/systemTopics.js` — markdown topic index, excerpts, area grouping, heading IDs
  - `client/src/pages/NotFound.jsx` — 404 page
- simuveda.in patterns (scraped earlier):
  - Header: brand name + tagline ("Interactive simulation learning…"), sticky, actions on right
  - Hero: big value proposition + quick-play entry points (Load Balancer Flow, System Design, Sorting, Atom Structure, RLC Circuit, Payment Flow)
  - Subject organization: named subjects with simulator counts (Computer Science 19, Physics 30, Chemistry 18, Biology 12, Mathematics 20, Engineering 22, Payments & Finance 1, Operations & Economics 11, Earth & Environment 7)
  - Card-based topic layout: title, category tag, level chip (Beginner/Intermediate/Advanced), time estimate (~6 min), description, "Open" arrow
  - Sections: "Try a Few Simulators", "Quick play labs" (4 goals each), "Popular simulators", "Explore by subject"
  - Three-step framing: Learn / Simulate / Experiment
  - Clean typography, ample whitespace, subtle borders, category chips, hover lift
  - Dark mode support

---

## Architecture / proposed approach

1. Run a side-by-side audit: open each ai-architect-prep page and note where it diverges from simuveda.in patterns (hero quick-play, subject description cards, popular topics, breadcrumbs, empty states, section heading consistency).
2. Implement improvements using existing CSS tokens only — no new dependencies, no hardcoded colors, dark mode respected via `data-theme`.
3. Each change is verified with `npm run build` in `client/` and, where possible, a headless DOM check. Commit after each logical group.

---

## Step-by-step tasks

### Task 1: Document current UI state (read-only audit)
**Time:** 3 min

Read the four key UI files and note current structure:

```
read_file client/src/components/Layout.jsx
read_file client/src/index.css
read_file client/src/pages/Hub.jsx
read_file client/src/components/SystemDesignTopicList.jsx
read_file client/src/pages/SystemDesignTopic.jsx
read_file client/src/pages/NotFound.jsx
```

Expected output: You can recite the current structure of top bar, hero, cards, and typography from memory. No file changes.

### Task 2: Add subject/area description cards to topic list
**Time:** 5 min

simuveda.in describes each subject (e.g., "Physics 30 simulators — Pendulum, Spring and Mass, Collisions…"). ai-architect-prep's topic list shows area names + counts but no descriptions.

Extend `client/src/lib/systemTopics.js` — add an `AREA_DESCRIPTIONS` map and export it:

```js
export const AREA_DESCRIPTIONS = {
  'Distributed patterns': 'How systems coordinate across nodes: consensus, replication, gossip, CRDTs, and event sourcing.',
  'Scaling data': 'Load balancing, caching, sharding, replication, SQL vs NoSQL, and query planning.',
  'Edge & reliability': 'API gateways, rate limiting, circuit breakers, region failover, idempotency, service discovery.',
  'Networking & APIs': 'Pagination, HTTP caching, webhooks, GeoDNS vs anycast.',
  'Testing & reliability': 'Test pyramid, load testing, chaos engineering, contract testing.',
  'DevOps & cloud': 'Deployment strategies, CI/CD, Docker, Kubernetes, autoscaling, SLOs, IaC.',
  'Observability': 'Metrics, logs, traces, distributed tracing, trace sampling.',
  'Database internals': 'B-tree vs LSM, write-ahead log, MVCC, row vs column store.',
  'Security & auth': 'OAuth/OIDC, JWT vs sessions, TLS, password hashing, secrets rotation, DDoS & WAF.',
  'Payments': 'Payment gateways, digital wallets, UPI, reconciliation, saga, fraud detection.',
  'Design interviews': 'URL shortener, job scheduler, notifications, WhatsApp, Instagram, YouTube, Netflix.',
};
```

Then in `client/src/components/SystemDesignTopicList.jsx`, render each area with its description under the `sd-area-head`:

```jsx
<div className="sd-area-head">
  <h2>{area}</h2>
  <span className="sd-count">{items.length} {items.length === 1 ? 'topic' : 'topics'}</span>
  <p className="sd-area-desc">{AREA_DESCRIPTIONS[area] || ''}</p>
</div>
```

Expected: `grep -rn "AREA_DESCRIPTIONS" client/src/lib/systemTopics.js client/src/components/SystemDesignTopicList.jsx` returns matches; `npm run build` passes.

### Task 3: Add "Popular topics" section to topic list
**Time:** 4 min

simuveda.in has a "Popular simulators" section. Add a lightweight popular list to `client/src/components/SystemDesignTopicList.jsx` — hardcode the first 3 published topics as popular (or use a `popular: true` frontmatter flag; simpler: first 3 by title):

```jsx
const popular = visible.slice(0, 3);
```

Render before the area sections:

```jsx
{popular.length > 0 && (
  <section className="sd-area sd-popular">
    <div className="sd-area-head">
      <h2>Popular topics</h2>
      <span className="sd-count">Start here</span>
    </div>
    <div className="sd-cards sd-cards-row">
      {popular.map(topic => (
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
)}
```

Add CSS in `client/src/index.css`:

```css
.sd-cards-row { display: flex; gap: 0.75rem; overflow-x: auto; scrollbar-width: none; }
.sd-cards-row .sd-card { flex: 0 0 auto; min-width: 260px; }
```

Expected: `grep -c "Popular topics" client/src/components/SystemDesignTopicList.jsx` → 1; build passes.

### Task 4: Add hero quick-play entry points to Hub
**Time:** 5 min

simuveda.in's hero has "Try a Few Simulators" quick links. Add a `HUB_QUICK_PLAY` array to `client/src/pages/Hub.jsx` and render it after `hero-actions`:

```js
const QUICK_PLAY = [
  { to: '/system-design/notification-system', label: 'Notification System', topic: 'Distributed patterns', minutes: 12 },
  { to: '/design-template', label: 'System Design Template', topic: 'Design Template', minutes: 45 },
  { to: '/fraud-detection', label: 'Fraud Detection (worked)', topic: 'System Designs', minutes: 15 },
];
```

Render:

```jsx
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
```

CSS:

```css
.hub-quick-play { margin-top: 2.5rem; }
.quick-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 0.75rem; }
.quick-card { display: block; padding: 0.9rem; border: 1px solid var(--line); border-radius: 10px; background: var(--surface); color: var(--ink); text-decoration: none; }
.quick-card:hover { border-color: var(--accent); background: var(--surface-2); transform: translateY(-2px); }
.quick-tag { font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--accent); font-weight: 700; display: block; margin-bottom: 0.4rem; }
.quick-card h3 { margin: 0 0 0.4rem; font-size: 1rem; }
.quick-time { font-size: 0.78rem; color: var(--muted); }
```

Expected: `grep -c "Quick play\|Quick_play\|hub-quick-play" client/src/pages/Hub.jsx` → ≥1; build passes.

### Task 5: Standardize section heading pattern (eyebrow + h1 + lede) on all pages
**Time:** 5 min

simuveda.in uses a consistent eyebrow (small uppercase tag) → h1 → lede paragraph pattern. ai-architect-prep pages are inconsistent.

Check each page and standardize:
- `client/src/pages/Hub.jsx` — already has eyebrow/h1/lede ✓ (verify)
- `client/src/pages/StudyPlan.jsx` — has `eyebrow` + h1 + `lede` on some sections ✓ (verify all sections)
- `client/src/pages/Progress.jsx`, `client/src/pages/BookNotes.jsx`, `client/src/pages/DesignTemplate.jsx`, `client/src/pages/FraudDetection.jsx`, `client/src/pages/Notes.jsx` — add `eyebrow` div + `lede` paragraph where missing

Example for a page missing it:

```jsx
<header className="section-head">
  <div className="eyebrow">Section tag</div>
  <h1>Page Title</h1>
  <p className="lede">One-sentence description of what this page is for.</p>
</header>
```

Expected: `grep -rn "className=\"eyebrow\"" client/src/pages | wc -l` → ≥5 pages; `grep -rn "className=\"lede\"" client/src/pages | wc -l` → ≥5 pages.

### Task 6: Add breadcrumbs to topic page
**Time:** 3 min

simuveda.in shows context/path. Add breadcrumbs above the topic page header in `client/src/pages/SystemDesignTopic.jsx`:

```jsx
<nav className="breadcrumbs" aria-label="Breadcrumb">
  <Link to="/system-design">System Design</Link>
  <span aria-hidden="true">›</span>
  <span>{topic.title}</span>
</nav>
```

CSS:

```css
.breadcrumbs { display: flex; align-items: center; gap: 0.4rem; font-size: 0.75rem; color: var(--muted); margin-bottom: 0.75rem; }
.breadcrumbs a { color: var(--accent); text-decoration: none; }
.breadcrumbs a:hover { text-decoration: underline; }
```

Expected: `grep -c "breadcrumbs" client/src/pages/SystemDesignTopic.jsx` → 2 (nav + CSS reference in index.css); build passes.

### Task 7: Improve empty / not-found states
**Time:** 3 min

simuveda.in has graceful empty states. `client/src/pages/NotFound.jsx` and the topic-list empty state are minimal.

`client/src/pages/NotFound.jsx`:

```jsx
export default function NotFound() {
  return (
    <section className="sd-not-found">
      <h1>Page not found</h1>
      <p>The page you're looking for doesn't exist.</p>
      <Link to="/" className="btn primary">Back to hub</Link>
    </section>
  );
}
```

`client/src/components/SystemDesignTopicList.jsx` empty state already exists (Task in previous commit) — verify it uses `.btn` and `.empty` classes. Add to `client/src/index.css` if missing:

```css
.sd-not-found { text-align: center; padding: 4rem 1rem; color: var(--muted); }
.sd-not-found h1 { font-size: 1.5rem; color: var(--ink); margin-bottom: 0.5rem; }
.empty { text-align: center; padding: 3rem 1rem; color: var(--muted); }
```

Expected: `grep -c "Page not found" client/src/pages/NotFound.jsx` → 1; build passes.

### Task 8: Add reading progress + back-to-top on topic pages
**Time:** 5 min

simuveda.in long pages benefit from navigation aids. Add to `client/src/pages/SystemDesignTopic.jsx`:

```jsx
import { useState, useEffect, useRef } from 'react';
// ... inside component:
const [scrolled, setScrolled] = useState(false);
useEffect(() => {
  const onScroll = () => setScrolled(window.scrollY > 200);
  window.addEventListener('scroll', onScroll, { passive: true });
  return () => window.removeEventListener('scroll', onScroll);
}, []);
```

Render fixed back-to-top button:

```jsx
{scrolled && (
  <button className="btn back-to-top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top">
    ↑
  </button>
)}
```

CSS:

```css
.btn.back-to-top { position: fixed; bottom: 1.25rem; right: 1.25rem; width: 36px; height: 36px; padding: 0; font-size: 1rem; z-index: 40; }
```

Expected: `grep -c "back-to-top" client/src/pages/SystemDesignTopic.jsx client/src/index.css` → ≥2; build passes.

### Task 9: Lift card hover + shadow consistency
**Time:** 3 min

simuveda.in cards lift on hover with a soft shadow. Ensure all card types use `--shadow`:

`client/src/index.css` — verify/update `.sd-card`, `.quick-card`, `.hub-card`, `.chapter`, `.card`:

```css
.sd-card { box-shadow: 0 1px 3px rgba(0,0,0,0.06); transition: transform 0.15s, box-shadow 0.15s, border-color 0.15s; }
.sd-card:hover { box-shadow: 0 8px 24px rgba(0,0,0,0.10); }
```

Expected: `grep -c "box-shadow" client/src/index.css` → ≥3; build passes.

### Task 10: Build and verify
**Time:** 5 min

```bash
cd /home/homebot/ProjectCode/ai-architect-prep/client && npm run build
```

Expected: exit 0, no errors, output shows module count and bundle sizes.

Then smoke test (optional, requires a preview server — terminal constraints may block long-lived processes; if blocked, note it):
```bash
cd /home/homebot/ProjectCode/ai-architect-prep/client && npx vite preview --port 5173
```
Then in another terminal:
```bash
curl -sS -o /dev/null -w "Hub: %{http_code}\n" http://localhost:5173/
curl -sS -o /dev/null -w "Topic list: %{http_code}\n" http://localhost:5173/system-design
curl -sS -o /dev/null -w "Topic page: %{http_code}\n" http://localhost:5173/system-design/notification-system
```

Expected: all return HTTP 200.

### Task 11: Commit and push
**Time:** 3 min

```bash
cd /home/homebot/ProjectCode/ai-architect-prep && git add -A && git commit -m "chore: UI improvements from simuveda comparison" && git push origin main
```

Expected: clean tree, pushed to `origin/main`.

---

## Tests / validation

This is UI/CSS work; no test runner is configured (YAGNI — do not add jest/vitest). Validation per task:

- Tasks 2–9: `npm run build` in `client/` exits 0.
- Task 10: exact command above, expected output listed.
- Visual verification: open `http://localhost:5173/` and `http://localhost:5173/system-design` in a browser; confirm top bar is sticky, cards lift on hover, subject descriptions appear, popular section renders, breadcrumbs show on topic pages, empty states look intentional.
- Dark mode: toggle theme; confirm no hardcoded `#fff`/`#000` remain in new CSS (grep for `:#fff` or `:#000` in `client/src/index.css` new blocks — should be 0 for added rules).

Commit check: `git status -sb` → clean; `git log --oneline -1` → new commit on `origin/main`.

---

## Risks, tradeoffs, and open questions

- **No new dependencies:** All styling uses existing CSS tokens and `marked` (already installed). Risk: if a new component needs a feature not covered by tokens, the implementer must add tokens to `:root` and `html[data-theme="dark"]` in `client/src/index.css` rather than hardcoding colors.
- **Hardcoded popular list:** Task 3 uses `slice(0, 3)` rather than a frontmatter flag. This is YAGNI-compliant but not data-driven. If the user wants true "popular" tracking, add view counts later — out of scope.
- **Dark mode:** New CSS must use `var(--*)` only. The implementer should grep new rules for hex colors and reject any that aren't CSS variables.
- **Mobile:** The topic list uses a sticky side menu; on mobile it stacks (grid columns already responsive). Verify on a narrow viewport if possible.
- **Previous commit `61055dd` already applied many simuveda patterns** (top bar, pill nav, cards, Learn/Simulate/Experiment). This plan targets remaining gaps only — do not re-implement what's already there.
- **Open question:** Does the user want illustrations or icons on cards? simuveda.in uses small iconography. Plan says no — keep it text-only with CSS chips to avoid adding image assets.

---

## Definition of done

- Comparison audit completed (Task 1) and gaps documented in this plan.
- All 9 improvement tasks implemented, committed, and pushed.
- `npm run build` in `client/` exits 0 with no errors.
- New CSS contains no hardcoded hex colors (only `var(--*)`).
- Topic list shows area descriptions + popular section.
- Hub shows quick-play entry points.
- Breadcrumb renders on topic pages.
- Empty/not-found states use `.btn` and `.empty` styling.
- Working tree clean, pushed to `origin/main`.
- Ready for the next system design topic (research → review → publish cycle) when the user supplies one.
