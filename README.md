# AI Architect Prep — Study Site

A self-contained static study site for the 12-week AI Technical Architect interview plan (8 weeks of study + 4 weeks of mocks and applications).

- **No build step, no dependencies.** The site is plain `index.html` + a few static assets.
- Works offline, on any phone/laptop/browser.
- Dark mode, glossary search, progress page with per-device checkboxes and JSON export/import, print-to-PDF.

---

## Rule for new study content

Every `.md` file created as part of this study must follow this structure:

```
site-content/
├── manifest.json          # master index of all study files
├── 01-week1-book-notes.md
├── 02-design-template.md
├── 03-design-fraud-detection.md
└── NN-<slug>.md           # future files go here
```

**Naming:** `NN-<slug>.md` (two-digit prefix + descriptive slug).  
**Manifest:** Add an entry to `site-content/manifest.json` with `id`, `file`, `page`, `title`, `section`, and `status`.  
**Publishing:** Each markdown file becomes its **own HTML page** in the site root (e.g. `site-content/04-design-rag.md` → `rag-design.html`), linked from the hub and from the navigation bar.

**Navigation rule:** Every page carries the same sticky nav bar:

```
🏠 Hub · Study Plan · Progress · Book Notes · Design Template · System Designs ▾ · [theme] [print]
```

- Non-design study pages (book notes, templates, cheatsheets) get a **top-level** nav link.
- **Progress** is its own top-level page (`progress.html`) on every page; the readiness scorecard and weekly checklists live there, separate from the Study Plan.
- System design write-ups (fraud detection, recommendation engine, RAG, etc.) go under the **System Designs** dropdown on *every* page.
- The **side menu ("On this page")** lists only sections of the current page. Never put page links (Book Notes, Design Template, etc.) in it — those belong in the top nav. Every content page (Study Plan, Progress, Book Notes, Design Template, Fraud Detection) has one; add it to any new page the same way.
- When adding a page, update the nav block in all existing HTML pages so they stay in sync.

This keeps source content version-controlled in Markdown while each topic stays a standalone, linkable page.

---

## Local preview

Double-click `index.html`, or serve the folder:

```bash
npx serve .
```

---

## Deploy: Git → Vercel dashboard (recommended)

### 1. Push this folder to a Git repo

If this folder is the **repo root**, Vercel needs no extra config.

```bash
git init
git add .
git commit -m "Add AI architect prep site"
git branch -M main
git remote add origin https://github.com/<your-username>/ai-architect-prep.git
git push -u origin main
```

> If the repo contains this folder as a **subdirectory**, that's fine — in step 3
> set Vercel's **Root Directory** to `ai-architect-prep`.

### 2. Import the repo in Vercel

1. Go to <https://vercel.com/new>.
2. **Import Git Repository** → select your repo.
3. Configure the project:
   - **Framework Preset:** `Other`
   - **Root Directory:** `.` (or `ai-architect-prep` if it's a subfolder)
   - **Build Command:** leave empty
   - **Output Directory:** leave empty (default)
   - **Install Command:** leave empty
4. Click **Deploy**.

That's it. Vercel serves `index.html` at the root and uses `404.html` for unknown routes.

### 3. After import

- Every push to `main` → **production** deployment.
- Every pull request → automatic **preview** URL.
- Add a custom domain under **Project → Settings → Domains**.

`vercel.json` is already included (clean URLs, no trailing slash, basic security headers). It is optional — the site deploys fine without it.

---

## Deploy via CLI (optional)

```bash
cd ai-architect-prep
npx vercel login          # one-time
npx vercel                # preview
npx vercel --prod         # production
```

Fully non-interactive:

```bash
npx --yes vercel link --yes
npx --yes vercel deploy --yes
npx --yes vercel deploy --prod --yes
```

---

## Repo layout

| File | Purpose |
|---|---|
| `index.html` | Hub page — lists all study pages |
| `study-plan.html` | 12-week plan, chapter map, Week 1 kit, glossary, estimation sheet, ADR/cloud/threat/influence drills, 48-prompt question bank and resources |
| `progress.html` | Readiness scorecard + 12 weekly checklists (saved per device) |
| `book-notes.html` | Week 1 book notes (FSA ch 1–7) |
| `design-template.html` | Reusable one-page system design template |
| `fraud-detection.html` | Worked example: real-time fraud detection (under System Designs) |
| `404.html` | Custom not-found page (used automatically by Vercel) |
| `favicon.svg` | Site icon |
| `robots.txt` | Allow indexing |
| `vercel.json` | Static-site config (optional) |
| `README.md` | This guide |
| `.gitignore` | Ignores `.vercel/`, env files, and `books/` |
| `.vercelignore` | Ignores `books/` on Vercel deploy |
| `site-content/` | Source markdown files + manifest |

---

## Other hosting options

- **GitHub Pages:** repo → Settings → Pages → Deploy from branch → `main` / root.
  URL: `https://<username>.github.io/<repo>/`
- **Netlify Drop:** drag the folder onto <https://app.netlify.com/drop>.
- **Cloudflare Pages:** Upload assets via the dashboard.
- **No hosting:** the single HTML file also opens from Google Drive, OneDrive, Dropbox, or your phone's Files app.

> Progress checkboxes use `localStorage`, so they are **per device/browser** by default.
> Use **Export / Import** on `progress.html` to move the ticks as a small JSON file.

---

## Local reference books (private)

`books/` holds local PDF copies for study, e.g.:

- `books/fundamentals-of-software-architecture-an-engineering-approach-...pdf`
  (422 pages, *Fundamentals of Software Architecture* — Richards & Ford, verified TOC)

These files are **copyrighted**, so they are excluded from both Git (`.gitignore`) and
Vercel deployments (`.vercelignore`). Keep them local or in **private** storage.

If you want to read them from other devices via Git, keep `books/` in a **private** repo:
remove `books/` from `.gitignore` but keep it in `.vercelignore` so it never appears on
the public site.

## Editing content

Source content lives in `site-content/*.md`. To add a new study item:

1. Create `site-content/NN-<slug>.md`.
2. Add an entry to `site-content/manifest.json`.
3. Create a new `<slug>.html` page (copy an existing page, e.g. `fraud-detection.html`, and replace its `<section>` content).
4. Add the nav link on **every** page — top-level, or under **System Designs** if it is a design write-up.
5. Add a card/link to the hub (`index.html`).
6. Commit and push; Vercel redeploys automatically.

Press the **⤓** button (or `Ctrl/Cmd + P`) to print or save as PDF; print styles hide the nav.
