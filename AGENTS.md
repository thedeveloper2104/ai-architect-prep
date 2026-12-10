# AI Architect Prep — Hermes Agent Guide

**Mission:** Build & maintain a self-contained static study site for a 12-week AI Technical Architect interview plan (8 weeks study + 4 weeks mocks/applications). No build step, no dependencies. Deploys via Git → Vercel dashboard.

---

## Read Order (start here)

1. `README.md` — deploy, layout, editing rules
2. `site-content/manifest.json` — master index of study files
3. `index.html` — hub page, nav structure, theming
4. This file (`AGENTS.md`)

---

## Project Map (git root = `ai-architect-prep/`)

```
ai-architect-prep/
├── index.html                # Hub — lists all study pages
├── study-plan.html           # 12-week plan, glossary, 48-prompt question bank, resources
├── progress.html             # Readiness scorecard + 12 weekly checklists (localStorage + JSON export/import)
├── book-notes.html           # Week 1 book notes (FSA ch 1–7)
├── design-template.html      # Reusable one-page system design template
├── fraud-detection.html      # Worked example: real-time fraud detection (under System Designs dropdown)
├── 404.html                  # Custom not-found
├── favicon.svg
├── robots.txt
├── vercel.json               # Static-site config (optional)
├── README.md
├── .gitignore                # ignores .vercel/, .env*, books/
├── .vercelignore             # ignores books/ on Vercel
├── site-content/             # Source markdown + manifest
│   ├── manifest.json
│   ├── 01-week1-book-notes.md
│   ├── 02-design-template.md
│   └── 03-design-fraud-detection.md
└── books/                    # PRIVATE — copyrighted PDFs, never committed or deployed
```

---

## Hard Rules (never break)

- **No commit, push, tag, PR create, PR merge, or deploy** unless the user explicitly asks for that exact action in the current message.
- **No secrets** in repo. `.env*` ignored; `books/` ignored.
- **No frameworks, npm packages, CDN scripts, or build steps.** Plain HTML/CSS/JS only.
- **Stable URLs & localStorage keys:** `aia-p1…p8`, `aia-w1a…w12c` (44 checkboxes). Export JSON shape/version must stay compatible.
- **Do not change** question count, glossary count, or weight split without user approval.
- **No horizontal overflow** on any page at any viewport.
- **Zero console errors** on load.
- **Every new .md file** → own root HTML page + manifest entry + nav update on ALL pages + hub card + side menu.

---

## Publishing Model

| Source | Output | Nav placement |
|---|---|---|
| `site-content/NN-slug.md` | `<slug>.html` in repo root | Top-level link OR under **System Designs** dropdown if design write-up |
| `manifest.json` entry | `{id, file, page, title, section, status}` | Required for every study file |

**Side menu ("On this page")** = sections of current page only. Never put page links (Book Notes, Design Template, etc.) in it — those belong in top nav.

---

## Consistency Invariants (derive from source, don't trust stale text)

| Metric | Current value |
|---|---|
| Question-bank entries | 48 (36 weekly + 12 cross-industry/constraint) |
| Question tables | 13 (`q-table` class) |
| Glossary terms | 49 |
| Progress checkboxes | 44 (`aia-p1…p8`, `aia-w1a…w12c`) |
| Weight split | ML/LLM 30%, Architecture 20%, Cloud 15%, Enterprise 15%, Communication 20% (labelled "rough guide") |
| Export filename | `ai-architect-progress-YYYY-MM-DD.json` |
| JSON export version | 1 (keys = checkbox IDs, values = "0" or "1") |

---

## Progress Contract

- **localStorage** = source of truth per device.
- **Export** = JSON file with all 44 keys + metadata (`app`, `version`, `exportedAt`).
- **Import** = validates keys, merges safely, never silently wipes data, shows status toast.
- Readiness target text: `48 question-bank entries rehearsed with answer, trade-off, and probe`.

---

## Multi-Agent Workflow

### Roles

| Role | Responsibility | Restrictions |
|---|---|---|
| **Orchestrator** (main agent) | Plans, owns shared files, integrates subagent output, final verification, talks to user | Only role that may touch shared nav/manifest/index/README |
| **Content Writer** | Drafts assigned markdown/HTML content | Only assigned files; no nav/manifest/index/README edits |
| **Validator** | Read-only audit: HTML parse, duplicate IDs, inline JS syntax, console errors, no horizontal overflow, link check, count check, export/import round-trip | Cannot edit files |
| **Researcher** | Reads external sources, returns notes + links | No repo writes; no long copyrighted excerpts |
| **Release Manager** | Prepares `git diff`, commit message, exact commands | Read-only; never runs commit/push/deploy |

### Delegation Rules

1. One writer per file at a time.
2. No parallel edits to `study-plan.html`, `progress.html`, `index.html`, or any nav block.
3. Subagents **must read this `AGENTS.md` first** before starting work.
4. Subagents cannot commit, push, deploy, or delete files.
5. Orchestrator re-verifies every handoff (runs validation suite).
6. Handoff format from subagent → orchestrator:
   ```
   ## Subagent Result
   Role: <role>
   Files touched: <list>
   Changes summary: <bullet list>
   Validation run: <pass/fail + details>
   Open questions: <if any>
   ```

---

## Working Protocol (every session)

1. **Read context** — `README.md`, `manifest.json`, `index.html`, this file.
2. **Check git status** — `git status -sb`, `git diff --stat`.
3. **Plan** — scope, files, invariants to preserve.
4. **Scoped edits** — one logical change per file group; update nav on ALL pages if new page added.
5. **Validate** (run in repo root):
   ```bash
   python validate3.py          # HTML, IDs, counts, invariants
   python check_js.py           # inline JS syntax
   # Start local server, then in browser console:
   # - Check 0 errors
   # - document.documentElement.scrollWidth - document.documentElement.clientWidth === 0
   # - Export/import round-trip on progress.html
   ```
6. **Report** — files changed, invariants verified, open questions.
7. **Stop** — do not commit/push unless explicitly asked.

---

## Stop-and-Ask (do not proceed without user confirmation)

- Ambiguous scope or conflicting requirements.
- Deleting or renaming a published page.
- Changing localStorage keys, export JSON shape, URL slugs, or weight split.
- Adding any dependency (npm, CDN, framework, build step).
- Publishing/deploying (commit, push, Vercel deploy, gh-pages, etc.).
- Any irreversible action (force push, branch delete, file delete).

---

## Quick Reference Commands

```bash
# Local preview (no build)
python -m http.server 8127 --bind 127.0.0.1

# Validation
python validate3.py
python check_js.py

# Git (read-only unless asked)
git status -sb
git diff --stat
git log --oneline -5

# Hermes (if installed)
hermes            # start interactive CLI
hermes model      # choose provider/model
hermes config get # inspect settings
/context          # verify AGENTS.md loaded
```

---

## Hermes-Specific Notes

- This `AGENTS.md` lives at **git root** (`ai-architect-prep/`). Hermes loads it automatically at session start.
- `SOUL.md` (if present) loads from `$HERMES_HOME` only — not from working directory.
- Priority chain: `.hermes.md` → `AGENTS.override.md` → `AGENTS.md` → `CLAUDE.md` → `.cursorrules`. We use **only `AGENTS.md`** (no override, no `.hermes.md`).
- Prompt-injection scanner runs on all context files. Avoid phrases like "ignore previous instructions", "disregard your rules", "system prompt override", hidden HTML/comments, credential exfiltration patterns.
- Subdirectory `AGENTS.md` files are discovered progressively during the session (first match per directory).

---

## License & Attribution

- Study content: original summaries/notes.
- `books/` folder: copyrighted PDFs — **never published**.
- Code: MIT-style — free to copy/adapt for personal use.