# Plan: Per-topic research → review → publish workflow for system design topics

**Path:** `.hermes/plans/2026-12-13_111500-system-design-topic-workflow.md`  
**Scope:** Define the end-to-end workflow for adding one system design topic at a time to `ai-architect-prep`, where the user supplies each topic, research is done and finalized, content is sent for review, and publication happens only after user approval.  
**Mode:** PLAN ONLY — no code edits, no commits, no research, no external actions in this turn.

---

## Goal

Establish a repeatable, gated workflow where each system design topic supplied by the user is researched, finalized to interview-ready quality, reviewed by the user, and published to `ai-architect-prep` only upon explicit approval — one topic at a time, never using the simuveda topic list.

---

## Current context / assumptions

- Repo root: `/home/homebot/ProjectCode/ai-architect-prep`
- Frontend: React 18 + Vite 5, `client/package.json` `"type": "module"`, build output `client/dist/`
- Existing pages live in `client/src/pages/` (Hub.jsx, Notes.jsx, StudyPlan.jsx, DesignTemplate.jsx, FraudDetection.jsx, BookNotes.jsx, DesignNoteView.jsx, Progress.jsx, NotFound.jsx)
- Routing in `client/src/App.jsx` (React Router v6); `client/src/components/Layout.jsx` provides top nav + System Designs dropdown
- Styling in `client/src/index.css` (CSS variables: `--ink`, `--muted`, `--accent`, `--line`, `--bg-secondary`)
- Notes backend: Express + `@libsql/client` + Turso at root `server.js:4096`; `client/src/api.js` talks to relative `/api/*`
- No existing system design topic content infrastructure (no `client/src/content/system-design/`)
- User will supply topics one at a time; no batch topic list will be used
- Publication requires user approval of final content before any file is written or committed

---

## Architecture / proposed approach

1. **Content as markdown:** Each topic becomes one markdown file under `client/src/content/system-design/<slug>.md` with frontmatter (`title`, `area`, `level`, `minutes`, `slug`, `status`) and body sections (`Overview`, `Detailed Description`, `Solution`, `Key Takeaways`, `Interview Prep Notes`). `status` tracks pipeline: `draft` → `review` → `published`.
2. **Research artifact:** Before writing to the project, research output is delivered to the user as plain text in chat for review — nothing touches the repo until approval.
3. **Publish step:** On user approval, create the markdown file, add the route + nav link, run `npm run build`, verify, commit, and push.
4. **One topic at a time:** The implementer (or subagent) works on exactly one topic from research through publication before starting the next.

---

## Step-by-step tasks

### Phase A: Per-topic cycle (repeat for each topic the user supplies)

#### Task A.1: Receive topic from user
**Time:** 1 min

The user sends one system design topic name (e.g., "Load Balancing"). No action by implementer except acknowledgment.

Expected output: User provides topic name + optional context (level, area preference).

#### Task A.2: Research the topic
**Time:** 10–20 min (varies by topic)

Research using web tools: official docs, authoritative blogs, engineering blog posts, textbooks. Gather:
- Definition and problem it solves
- How it works (mechanics, protocols, algorithms)
- Tradeoffs and when to use / avoid
- Real-world examples (NGINX, Kafka, Redis, etc.)
- Common interview follow-ups
- A concrete worked solution/scenario

No repo files are touched. Research notes are kept in scratch or delivered directly to user.

Expected output: Research summary ready for user (delivered in chat, not in repo).

#### Task A.3: Finalize content (interview-ready)
**Time:** 10–15 min

Draft the final markdown content:
- Frontmatter: `title`, `area`, `level`, `minutes`, `slug`, `status: "review"`
- Body: `## Overview`, `## Detailed Description`, `## Solution` (step-by-step), `## Key Takeaways`, `## Interview Prep Notes` (Q&A format)
- Original wording only — do not copy simuveda or any other source's prose

Deliver the full draft content to the user in chat for review.

Expected output: Complete markdown draft presented to user; user replies with approval, revision requests, or rejection.

#### Task A.4: Rework on research (if requested)
**Time:** 5–15 min

If user requests changes, revise the draft content and re-deliver for review. Repeat until user explicitly approves.

Expected output: User states approval (e.g., "publish this", "looks good", "approve").

#### Task A.5: Create content file (publish)
**Time:** 3 min

Create `client/src/content/system-design/<slug>.md` with the approved content and `status: "published"`.

Copy-pasteable template (content replaced with approved draft):
```md
---
title: "<Approved Title>"
area: "<Area>"
level: "<Beginner/Intermediate/Advanced>"
minutes: <N>
slug: "<slug>"
status: "published"
---

# <Approved Title>

## Overview
<approved overview>

## Detailed Description
<approved detailed description>

## Solution
<approved step-by-step solution>

## Key Takeaways
- <approved takeaway 1>
- <approved takeaway 2>

## Interview Prep Notes
**Q:** <approved question 1>
**A:** <approved answer 1>
```
Expected: `ls client/src/content/system-design/<slug>.md` exists with approved content.

#### Task A.6: Create/extend topic list component `client/src/components/SystemDesignTopicList.jsx`
**Time:** 5 min

If file doesn't exist, create it using `import.meta.glob` to load all markdown topics and render cards grouped by area, linking to `/system-design/:slug`. Filter to `status: "published"` only.

Copy-pasteable code:
```jsx
/* System Design topic list — card grid linking to per-topic pages */
import { useMemo } from 'react';
import { Link } from 'react-router-dom';

const topics = import.meta.glob('../content/system-design/*.md', { eager: true });

const topicEntries = useMemo(() => {
  return Object.entries(topics)
    .map(([path, mod]) => {
      const slug = path.split('/').pop().replace(/\.md$/, '');
      const front = mod.frontmatter || {};
      return { slug, ...front };
    })
    .filter(t => t.status === 'published');
}, [topics]);

const byArea = useMemo(() => {
  const map = new Map();
  for (const t of topicEntries) {
    if (!map.has(t.area)) map.set(t.area, []);
    map.get(t.area).push(t);
  }
  return map;
}, [topicEntries]);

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
```
Expected: component exists; unpublished topics (`status !== "published"`) are excluded.

#### Task A.7: Create/extend topic page `client/src/pages/SystemDesignTopic.jsx`
**Time:** 5 min

If file doesn't exist, create it reading a single topic markdown by slug via `import.meta.glob`. Renders frontmatter meta + body HTML. Falls back to not-found for unknown/unpublished slugs.

Copy-pasteable code:
```jsx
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
```
Expected: file exists; only `status: "published"` topics are renderable.

#### Task A.8: Wire routes in `client/src/App.jsx`
**Time:** 3 min

Add routes (if not already present):
```jsx
import SystemDesignTopicList from './components/SystemDesignTopicList';
import SystemDesignTopic from './pages/SystemDesignTopic';
// inside <Routes>:
<Route path="/system-design" element={<SystemDesignTopicList />} />
<Route path="/system-design/:slug" element={<SystemDesignTopic />} />
```
Expected: routes present in `App.jsx`.

#### Task A.9: Add nav link in `client/src/components/Layout.jsx`
**Time:** 3 min

Add to `PAGES` array or System Designs dropdown:
```jsx
{ to: '/system-design', label: 'System Design Topics' },
```
Expected: nav link present in `Layout.jsx`.

#### Task A.10: Add CSS styling in `client/src/index.css`
**Time:** 5 min

Append topic-page styles (no existing classes overwritten):
```css
.sd-section { max-width: 900px; margin: 0 auto; padding: 1.5rem 1rem; }
.sd-lead { color: var(--muted); font-size: 0.95rem; margin-bottom: 1.5rem; }
.sd-area { margin-bottom: 2rem; }
.sd-area h2 { font-size: 1.1rem; color: var(--accent); margin-bottom: 0.75rem; border-bottom: 1px solid var(--line); padding-bottom: 0.25rem; }
.sd-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 0.75rem; }
.sd-card { display: block; padding: 0.9rem; border: 1px solid var(--line); border-radius: 8px; background: var(--bg-secondary, #fff); color: var(--ink); text-decoration: none; }
.sd-card:hover { border-color: var(--accent); transform: translateY(-2px); }
.sd-card h3 { margin: 0 0 0.4rem; font-size: 0.95rem; }
.sd-meta { font-size: 0.75rem; color: var(--muted); margin: 0; }
.sd-topic { max-width: 720px; margin: 0 auto; padding: 1.5rem 1rem; line-height: 1.6; }
.sd-topic h1 { font-size: 1.6rem; margin-bottom: 0.25rem; }
.sd-topic h2 { font-size: 1.25rem; margin-top: 1.5rem; color: var(--accent); }
.sd-topic h3 { font-size: 1.1rem; margin-top: 1rem; }
.sd-topic p { margin: 0.6rem 0; }
.sd-topic ul, .sd-topic ol { margin: 0.5rem 0 0.5rem 1.2rem; }
.sd-topic code { background: rgba(0,0,0,0.06); padding: 0 0.2rem; border-radius: 3px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.9em; }
.sd-topic pre { background: rgba(0,0,0,0.06); padding: 0.75rem; border-radius: 6px; overflow-x: auto; }
.sd-not-found { text-align: center; padding: 3rem; color: var(--muted); }
.sd-header { margin-bottom: 1.5rem; padding-bottom: 0.75rem; border-bottom: 1px solid var(--line); }
```
Expected: CSS appends cleanly.

#### Task A.11: Verify frontmatter + build
**Time:** 5 min

Run node dry-run to validate all markdown files have valid frontmatter and required fields:
```bash
cd /home/homebot/ProjectCode/ai-architect-prep/client && node --input-type=module -e "
import { readFileSync } from 'fs';
import { readdirSync } from 'fs';
const dir = 'src/content/system-design';
try { readdirSync(dir); } catch { console.log('NO CONTENT DIR YET'); process.exit(0); }
const files = readdirSync(dir).filter(f => f.endsWith('.md'));
const fmRe = /^---\n([\s\S]*?)\n---\n/;
let ok = true;
for (const f of files) {
  const raw = readFileSync(dir + '/' + f, 'utf8');
  const m = raw.match(fmRe);
  if (!m) { console.log('FAIL no frontmatter:', f); ok = false; continue; }
  const fields = {};
  for (const line of m[1].split('\n')) {
    const [k, ...v] = line.split(':');
    fields[k.trim()] = v.join(':').trim();
  }
  for (const req of ['title','area','level','minutes','slug','status']) {
    if (!fields[req]) { console.log('FAIL missing', req, 'in', f); ok = false; }
  }
  console.log('OK', f, '->', fields.title, 'status=', fields.status);
}
process.exit(ok ? 0 : 1);
"
```
Expected: prints `OK` for all files, exit code 0.

Then build:
```bash
cd /home/homebot/ProjectCode/ai-architect-prep/client && npm run build
```
Expected: Vite builds with exit code 0, no errors.

#### Task A.12: Commit and push
**Time:** 3 min

```bash
cd /home/homebot/ProjectCode/ai-architect-prep && git add -A && git commit -m "feat: add system design topic: <slug>" && git push origin main
```
Expected: commit created, `git status -sb` clean, pushed to `origin/main`.

---

### Phase B: After publication (user may ask for next topic)
**Time:** 1 min

Return to Task A.1 with the next user-supplied topic. Never pre-select topics; never use simuveda's list.

---

## Tests / validation

This is content-driven frontend work; no test runner is configured. Validation per topic:
- Task A.5: `ls client/src/content/system-design/<slug>.md` → file exists.
- Task A.11 node dry-run: all markdown files valid frontmatter, exit 0.
- Task A.11 build: `npm run build` exit 0.
- Smoke test (optional): `npx vite preview` then `curl -s http://localhost:5173/system-design/<slug> | grep -c "<Title>"` → ≥1.

No jest/vitest is added (YAGNI). TDD cycle does not apply to markdown content; the node dry-run serves as the failing-test-then-pass gate.

---

## Risks, tradeoffs, and open questions

- **Content originality:** All descriptions/solutions must be originally authored. Do NOT copy simuveda or any other source's prose. Topic names (load balancing, CAP theorem) are generic concepts and fine to use.
- **One topic at a time:** The implementer must wait for user approval before publishing. Do not batch or pre-research future topics.
- **`import.meta.glob` eager:** bundles all markdown into the client bundle. Fine for a small number of topics; if it grows large, consider lazy imports.
- **`dangerouslySetInnerHTML`:** only renders locally-authored markdown compiled at build time — no user input, no XSS vector.
- **Vercel deployment:** Root Directory must be `client` in Vercel dashboard for `/system-design/*` and `/api/*` to work correctly. This is a deployment ops task, not part of this plan.
- **Open question:** Does the user want `status: "review"` drafts to be visible anywhere before approval? Plan says no — drafts live only in chat until approved, then `status: "published"` in repo.

---

## Definition of done (per topic)

- User supplied one topic name.
- Research delivered to user in chat.
- Finalized draft delivered to user for review.
- User explicitly approved.
- Markdown file created at `client/src/content/system-design/<slug>.md` with `status: "published"`.
- Topic list + topic page components exist; routes and nav wired.
- CSS appended.
- `npm run build` passes.
- Commit pushed to `origin/main`.
- Ready for next topic (return to Task A.1).
