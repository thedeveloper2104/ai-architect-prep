# Plan: Add system design topics with detailed description + solution to ai-architect-prep

**Path:** `.hermes/plans/2026-12-13_110000-system-design-topics.md`  
**Scope:** Add a curated set of system design topics as original content pages in the React frontend, each with detailed description + solution, navigable from the site.  
**Mode:** PLAN ONLY — no code edits, no commits, no terminal mutations in this turn.

---

## Goal

Add system design topics (starting with 8 original topics scraped from sysdesign.simuveda.in) as browsable, readable pages inside `ai-architect-prep`, each with a detailed description and a worked solution, integrated into the existing React/Vite frontend and nav.

---

## Current context / assumptions

- Repo root: `/home/homebot/ProjectCode/ai-architect-prep`
- Frontend: React 18 + Vite 5, `client/package.json` `"type": "module"`, build output `client/dist/`
- Existing pages live in `client/src/pages/` (Hub.jsx, Notes.jsx, StudyPlan.jsx, DesignTemplate.jsx, FraudDetection.jsx, BookNotes.jsx, DesignNoteView.jsx, Progress.jsx, NotFound.jsx)
- Routing in `client/src/App.jsx` (React Router v6); `client/src/components/Layout.jsx` provides top nav + System Designs dropdown
- Styling in `client/src/index.css` (CSS variables: `--ink`, `--muted`, `--accent`, `--line`, `--bg-secondary`)
- Notes backend: Express + `@libsql/client` + Turso at root `server.js:4096`; `client/src/api.js` talks to relative `/api/*`
- Vercel Root Directory is NOT yet `client` (deployment pending dashboard change); local dev runs `node server.js` on `192.168.0.206:4096`
- Source topic list scraped from sysdesign.simuveda.in (95 sims / 15 areas). We will author ORIGINAL descriptions + solutions — do NOT copy SimuVeda text/code/UI.
- Initial topic batch (8), adjustable: Load Balancing, Caching (cache-aside), API Gateway, Rate Limiting (token bucket), SQL vs NoSQL, CAP Theorem, Webhooks, Consistent Hashing.

---

## Architecture / proposed approach

1. Store each system design topic as an individual Markdown file under `client/src/content/system-design/` with frontmatter (`title`, `area`, `level`, `minutes`, `slug`, `description`, `solution`). This keeps content editable without touching components.
2. Create `client/src/components/SystemDesignTopicList.jsx` — a card grid listing all topics (imported via `import.meta.glob`).
3. Create `client/src/pages/SystemDesignTopic.jsx` — reads the matched markdown by slug, renders description + solution.
4. Add route `<Route path="/system-design/:slug" element={<SystemDesignTopic />} />` in `client/src/App.jsx`, plus a `/system-design` index route to the list.
5. Add "System Design Topics" link to `Layout.jsx` nav.
6. Add `.sd-topic` / `.sd-card` CSS in `client/src/index.css`.
7. Run `npm run build` in `client/` and verify no errors; smoke-test by serving the built app locally.

Content is markdown-driven so adding topic #9 later is just a new `.md` file — no component changes.

---

## Step-by-step tasks

### Task 1: Create content directory + first topic markdown
**Time:** 3 min

Create `client/src/content/system-design/` and write the first topic as a template markdown file with frontmatter + body sections: `Overview`, `Detailed Description`, `Solution`, `Key Takeaways`.

Create file:
```md
---
title: "Load Balancing"
area: "Scaling data"
level: "Beginner"
minutes: 7
slug: "load-balancing"
---

# Load Balancing

## Overview
Distribute incoming client traffic across a pool of backend servers so no single server becomes a bottleneck or single point of failure.

## Detailed Description
When a service grows beyond one server, clients need a single entry point. A load balancer sits in front of N backend servers and forwards each request to one of them using a strategy such as round robin (rotate through servers in order) or least connections (send to the server with the fewest active requests). Health checks continuously probe each backend; failed servers are removed from the pool until they recover. During a traffic spike, if all backends are saturated, new requests queue or are dropped unless auto-scaling adds capacity.

## Solution
1. Place a load balancer (e.g., NGINX, HAProxy, or a cloud ALB) at `example.com`.
2. Configure a backend pool: `10.0.0.1:8080`, `10.0.0.2:8080`, `10.0.0.3:8080`.
3. Choose strategy: round robin for uniform workloads; least connections for variable request cost.
4. Enable active health checks (e.g., `GET /health` every 5s, mark down after 2 failures, up after 2 successes).
5. Set connection timeouts and retries idempotently only (never retry POSTs blindly).
6. Add TLS termination at the load balancer; forward to backends over HTTP or TLS per policy.

## Key Takeaways
- Single entry point, multiple backends.
- Health checks keep dead servers out of rotation.
- Round robin = simple; least connections = better for uneven load.
- Never auto-retry non-idempotent writes.
```
Expected: file exists at `client/src/content/system-design/load-balancing.md`.

### Task 2: Create remaining 7 topic markdown files
**Time:** 5 min

Create one markdown file per topic using the same frontmatter schema:
- `client/src/content/system-design/caching.md` — title: "Caching (cache-aside)", area: "Scaling data", level: "Beginner", minutes: 6
- `client/src/content/system-design/api-gateway.md` — title: "API Gateway", area: "Edge & reliability", level: "Intermediate", minutes: 9
- `client/src/content/system-design/rate-limiting.md` — title: "Rate Limiting (token bucket)", area: "Edge & reliability", level: "Intermediate", minutes: 5
- `client/src/content/system-design/sql-vs-nosql.md` — title: "SQL vs NoSQL", area: "Scaling data", level: "Beginner", minutes: 5
- `client/src/content/system-design/cap-theorem.md` — title: "CAP Theorem", area: "Scaling data", level: "Intermediate", minutes: 6
- `client/src/content/system-design/webhooks.md` — title: "Webhooks", area: "Networking & APIs", level: "Intermediate", minutes: 5
- `client/src/content/system-design/consistent-hashing.md` — title: "Consistent Hashing", area: "Distributed patterns", level: "Intermediate", minutes: 5

Each file: frontmatter (`title`, `area`, `level`, `minutes`, `slug`) + `# <Title>` + `## Overview` / `## Detailed Description` / `## Solution` / `## Key Takeaways`. Original wording only — do not copy SimuVeda prose.

Expected: `ls client/src/content/system-design/` shows 8 `.md` files.

### Task 3: Create `client/src/components/SystemDesignTopicList.jsx`
**Time:** 5 min

A card grid that imports all markdown topics via `import.meta.glob` and renders cards linking to `/system-design/:slug`.

Copy-pasteable code:
```jsx
/* System Design topic list — card grid linking to per-topic pages */
import { useMemo } from 'react';
import { Link } from 'react-router-dom';

const topics = import.meta.glob('../content/system-design/*.md', { eager: true });

const topicEntries = useMemo(() => {
  return Object.entries(topics).map(([path, mod]) => {
    const slug = path.split('/').pop().replace(/\.md$/, '');
    const front = mod.frontmatter || {};
    return { slug, ...front };
  });
}, [topics]);

export default function SystemDesignTopicList() {
  const byArea = useMemo(() => {
    const map = new Map();
    for (const t of topicEntries) {
      if (!map.has(t.area)) map.set(t.area, []);
      map.get(t.area).push(t);
    }
    return map;
  }, [topicEntries]);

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
Expected: component file exists; no build errors yet (built in later task).

### Task 4: Create `client/src/pages/SystemDesignTopic.jsx`
**Time:** 5 min

Reads a single topic markdown by slug via `import.meta.glob` and renders frontmatter meta + body as HTML. Falls back to NotFound for unknown slugs.

Copy-pasteable code:
```jsx
/* Single system design topic page: description + solution */
import { useParams } from 'react-router-dom';
import { useState } from 'react';

const topics = import.meta.glob('../content/system-design/*.md', { eager: true });

function slugForPath(path) {
  return path.split('/').pop().replace(/\.md$/, '');
}

function findTopic(slug) {
  for (const [path, mod] of Object.entries(topics)) {
    if (slugForPath(path) === slug) return { ...(mod.frontmatter || {}), body: mod.default, path };
  }
  return null;
}

export default function SystemDesignTopic() {
  const { slug } = useParams();
  const [topic, setTopic] = useState(null);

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
Expected: file exists; `dangerouslySetInnerHTML` used only on locally-authored markdown (safe).

### Task 5: Wire routes in `client/src/App.jsx`
**Time:** 3 min

Add two routes to the existing Router:
```jsx
<Route path="/system-design" element={<SystemDesignTopicList />} />
<Route path="/system-design/:slug" element={<SystemDesignTopic />} />
```
Imports:
```jsx
import SystemDesignTopicList from './components/SystemDesignTopicList';
import SystemDesignTopic from './pages/SystemDesignTopic';
```
Expected: `npm run build` in `client/` succeeds (task 9 verifies).

### Task 6: Add nav link in `client/src/components/Layout.jsx`
**Time:** 3 min

Add to `PAGES` array:
```jsx
{ to: '/system-design', label: 'System Design Topics' },
```
Or add to the System Designs dropdown submenu if preferred. Expected: link appears in nav after rebuild.

### Task 7: Add CSS styling in `client/src/index.css`
**Time:** 5 min

Append topic-page styles (no existing classes overwritten):
```css
/* System Design topic pages */
.sd-section { max-width: 900px; margin: 0 auto; padding: 1.5rem 1rem; }
.sd-lead { color: var(--muted); font-size: 0.95rem; margin-bottom: 1.5rem; }
.sd-area { margin-bottom: 2rem; }
.sd-area h2 { font-size: 1.1rem; color: var(--accent); margin-bottom: 0.75rem; border-bottom: 1px solid var(--line); padding-bottom: 0.25rem; }
.sd-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 0.75rem; }
.sd-card { display: block; padding: 0.9rem; border: 1px solid var(--line); border-radius: 8px; background: var(--bg-secondary, #fff); color: var(--ink); text-decoration: none; transition: transform 0.1s, box-shadow 0.1s; }
.sd-card:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.08); border-color: var(--accent); }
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
Expected: CSS appends cleanly; no syntax errors.

### Task 8: Verify markdown frontmatter parses (dry run in node)
**Time:** 3 min

Run a one-off node check that all 8 markdown files parse with frontmatter and required fields:
```bash
cd /home/homebot/ProjectCode/ai-architect-prep/client && node --input-type=module -e "
import { readFileSync } from 'fs';
import { readdirSync } from 'fs';
const files = readdirSync('src/content/system-design').filter(f => f.endsWith('.md'));
const fmRe = /^---\n([\s\S]*?)\n---\n/;
let ok = true;
for (const f of files) {
  const raw = readFileSync('src/content/system-design/' + f, 'utf8');
  const m = raw.match(fmRe);
  if (!m) { console.log('FAIL no frontmatter:', f); ok = false; continue; }
  const fields = {};
  for (const line of m[1].split('\n')) {
    const [k, ...v] = line.split(':');
    fields[k.trim()] = v.join(':').trim();
  }
  for (const req of ['title','area','level','minutes','slug']) {
    if (!fields[req]) { console.log('FAIL missing', req, 'in', f); ok = false; }
  }
  console.log('OK', f, '->', fields.title);
}
process.exit(ok ? 0 : 1);
"
```
Expected: prints `OK` for all 8 files, exit code 0.

### Task 9: Build and verify
**Time:** 5 min

```bash
cd /home/homebot/ProjectCode/ai-architect-prep/client && npm run build
```
Expected: Vite builds with no errors, output includes `dist/assets/index-*.js` and `dist/index.html`.

Then smoke-test locally (optional but recommended):
```bash
cd /home/homebot/ProjectCode/ai-architect-prep/client && npx vite preview --port 5173
```
Open `http://localhost:5173/system-design` and `http://localhost:5173/system-design/load-balancing`; verify the list and the topic page render with description + solution. Stop preview with `Ctrl-C`.

---

## Tests / validation (TDD per task)

This is content-driven frontend work; there is no existing test runner. Validation per task:
- Tasks 1–2: `ls client/src/content/system-design/*.md` → 8 files.
- Task 8: node dry run → all 8 OK, exit 0.
- Task 9: `npm run build` → exit 0, `dist/index.html` exists.
- Smoke test: `curl -s http://localhost:5173/system-design/load-balancing | grep -c "Load Balancing"` → ≥1.

No jest/vitest is configured; do not add a test framework in this scope (YAGNI). If the team later adds tests, add `vitest` + component tests for `SystemDesignTopicList`.

---

## Risks, tradeoffs, and open questions

- **Content originality:** All descriptions/solutions must be originally authored. Do NOT copy SimuVeda text, simulator code, or quiz questions — that is their IP. The topic *names* (load balancing, CAP theorem) are generic concepts and fine to use.
- **`import.meta.glob` with `eager: true`:** bundles all 8 markdown files into the client bundle. Fine for 8 topics; if we grow to 100+, switch to a build-time static generation step or lazy import per route.
- **`dangerouslySetInnerHTML`:** only renders locally-authored markdown (Vite compiles it at build time), so no XSS vector from user input.
- **Vercel deployment:** Root Directory must be set to `client` in the Vercel dashboard for `/api/*` routes and client routing to work; otherwise `/system-design/*` may hit the wrong rewrite. This is a deployment ops task outside this plan's scope but blocks production visibility.
- **Underspecified:** exact topic list is an initial suggestion of 8. Confirm or adjust the batch before implementing; each additional topic is one markdown file (~3 min).
- **No test framework:** if the repo later adopts vitest, retro-fit tests for `SystemDesignTopicList` and `findTopic`.

---

## Definition of done

- 8 markdown topic files exist under `client/src/content/system-design/` with valid frontmatter.
- `SystemDesignTopicList.jsx` and `SystemDesignTopic.jsx` exist and are imported in `App.jsx`.
- Routes `/system-design` and `/system-design/:slug` render correctly in local preview.
- Nav link visible in `Layout.jsx`.
- `npm run build` in `client/` exits 0 with no errors.
- Plan saved; implementer can start at Task 1 with zero additional context.
