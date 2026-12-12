# AI Architect Prep

A self-contained static study site for the **12-week AI Technical Architect interview plan** — 8 weeks of study + 4 weeks of mocks and applications.

- **No build step, no dependencies.** Plain `index.html` + static assets; works offline on any phone/laptop/browser.
- Dark mode, glossary search, progress page with per-device checkboxes and JSON export/import, print-to-PDF.

## Pages

| File | Purpose |
|---|---|
| `index.html` | Study hub — links to all materials |
| `study-plan.html` | 12-week plan, 48-prompt question bank, glossary, estimation/ADR/cloud/threat/influence drills |
| `progress.html` | Readiness scorecard + 12 weekly checklists (saved per device) |
| `book-notes.html` | Week 1 — Fundamentals of Software Architecture (Ch 1–7) |
| `design-template.html` | Reusable one-page system design template |
| `fraud-detection.html` | Worked example: real-time fraud detection (under **System Designs**) |
| `notes.html` | Notes — create, edit, delete study notes (saved to the backend) |
| `site-content/` | Source markdown files + `manifest.json` |

## Adding study content

1. Create `site-content/NN-<slug>.md` (two-digit prefix + slug).
2. Add an entry to `site-content/manifest.json` with `id`, `file`, `page`, `title`, `section`, `status`.
3. Publish as its own `<slug>.html` page (copy an existing page and swap its `<section>` content).
4. Add the nav link on **every** page — top-level, or under **System Designs** for design write-ups.
5. Add a card/link to the hub (`index.html`).

## Local preview

Double-click `index.html`, or serve the folder:

```bash
npx serve .
```

## Deploy

Push to Git and import in Vercel (Framework Preset: `Other`, no build command). Every push to `main` deploys; pull requests get preview URLs. `vercel.json` is included (clean URLs, security headers) but optional.

Private book PDFs live in `books/` (gitignored, never deployed).

## Notes backend

The site includes an optional notes backend so study notes persist across devices instead of living only in `localStorage`.

### Run locally

```bash
npm install        # one-time
npm start          # starts http://localhost:4096
```

Set `PORT` or `NOTES_DB` (SQLite path) via environment variables if needed. Data lives in `data/notes.sqlite` (gitignored).

### API

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/notes` | List all notes (newest first) |
| `POST` | `/api/notes` | Create a note (`{title, content}`) |
| `GET` | `/api/notes/:id` | Get a single note |
| `PUT` | `/api/notes/:id` | Update a note (`{title, content}`) |
| `DELETE` | `/api/notes/:id` | Delete a note |

Open **Notes** from the top navigation on any page to create and edit notes. Changes auto-save after you stop typing, and you can save manually too.

### Design-note form fields

The Notes UI (`notes.html`) is a form built around the one-page **design template** (`design-template.html`). Every field maps to a section of that template and is saved as a structured JSON object in the note's `content`:

| Section | Fields |
|---|---|
| 1. Clarify | Goal, Scale, Latency, Data, Team & Budget, Constraints |
| 2. NFRs | Latency, Availability, Freshness, Cost, Privacy/compliance, Scalability, Accuracy |
| 3. Approach | Model type, Serving, Build vs buy, Data, Don't build in v1 |
| 4. Components & Data Flow | Ingestion, Feature/Retrieval, Model/Serving, Feedback loop |
| 5. Trade-offs | 3 rows: Decision, Chose, Rejected, Because |
| 6. Risks | At scale, Cold start, Silent failure, Compliance, Vendor/lock-in |
| 7. Decision | v1, Biggest accepted risk, First validation |

The note's `type` is stored as `design` (or `generic` for plain notes) and can be filtered via the API.

### Deploy

The backend is a plain Node/Express process — run it on your Raspberry Pi (see `RASPBERRY-PI.md`) or any host with Node 18+. The static HTML files are served by the same process, so `npm start` gives you the full site + API on one port. If deploying to Vercel, the static pages work as-is; the notes API would need a Vercel function equivalent.

