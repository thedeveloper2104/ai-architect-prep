# AI Architect Prep — Study Site

A single-file, self-contained study site for the 8-week AI Technical Architect interview plan.

- **No build step, no dependencies.** The site is plain `index.html` + a few static assets.
- Works offline, on any phone/laptop/browser.
- Dark mode, glossary search, progress checkboxes (per device), print-to-PDF.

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
| `index.html` | The whole study site |
| `404.html` | Custom not-found page (used automatically by Vercel) |
| `favicon.svg` | Site icon |
| `robots.txt` | Allow indexing |
| `vercel.json` | Static-site config (optional) |
| `README.md` | This guide |
| `.gitignore` | Ignores `.vercel/` and env files |

---

## Other hosting options

- **GitHub Pages:** repo → Settings → Pages → Deploy from branch → `main` / root.
  URL: `https://<username>.github.io/<repo>/`
- **Netlify Drop:** drag the folder onto <https://app.netlify.com/drop>.
- **Cloudflare Pages:** Upload assets via the dashboard.
- **No hosting:** the single HTML file also opens from Google Drive, OneDrive, Dropbox, or your phone's Files app.

> Progress checkboxes use `localStorage`, so they are **per device/browser**.
> Reading works everywhere; checkmarks won't sync across devices.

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

Everything lives in `index.html`. Search for the section you want (e.g. `id="glossary"`)
and edit the HTML text directly. Refresh to see changes.

Press the **⤓** button (or `Ctrl/Cmd + P`) to print or save as PDF; print styles hide the nav.
