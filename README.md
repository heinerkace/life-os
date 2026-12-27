# Life OS

Personal command center for health, family, work, income, and discipline.

Built with React, TypeScript, Vite, Tailwind CSS, and Supabase. Designed to deploy free on GitHub Pages with cloud sync via Supabase.

## What it does

- **Dashboard** — daily priorities, habit checklist, quick metrics (weight, calories, protein, water), intention, and quick capture
- **Habits** — custom habits with daily check-off and 14-day consistency view
- **Health & Fitness** — weight chart, nutrition, water, running mileage, strength logging (bench goal context)
- **Focus** — simple timer, session history, phone-discipline check-ins
- **Family** — daily intention, phone-free time, activities, notes
- **Goals** — seeded with fitness, career, family, and discipline goals; editable
- **Projects** — lightweight tracker with emphasis on *next action*
- **Finances** — manual monthly snapshot, emergency fund & income goal progress
- **Settings** — targets, profile, sign out

Data is private per user via Supabase Row Level Security.

## Requirements

- A free [Supabase](https://supabase.com) account
- A free [GitHub](https://github.com) account
- Node.js 20+ (for local development)

## 1. Create the Supabase project

1. Go to [supabase.com](https://supabase.com) and sign in.
2. Click **New project**.
3. Choose an organization, name the project (e.g. `life-os`), set a database password, and pick a region close to you.
4. Wait until the project is ready.

### Run the database schema

1. In the left sidebar, open **SQL Editor**.
2. Click **New query**.
3. Open the file `supabase/schema.sql` from this repository, copy its entire contents, paste into the editor, and click **Run**.
4. Confirm there are no errors.

### Configure authentication

1. Go to **Authentication → Providers → Email**.
2. Ensure **Email** is enabled.
3. (Optional, after you create your account) Turn off **Enable sign ups** so only your account can sign in.
4. Under **URL Configuration**, set **Site URL** to your future GitHub Pages URL, e.g.  
   `https://YOUR_GITHUB_USERNAME.github.io/life-os/`  
   and add the same URL under **Redirect URLs**.

### Get API keys

1. Go to **Project Settings → API**.
2. Copy:
   - **Project URL** → this is `VITE_SUPABASE_URL`
   - **anon public** key → this is `VITE_SUPABASE_ANON_KEY`  
   Never use the `service_role` key in the frontend.

## 2. Local development (optional)

```bash
git clone https://github.com/YOUR_USERNAME/life-os.git
cd life-os
cp .env.example .env
# Edit .env and paste your Supabase URL and anon key
npm install
npm run dev
```

Open the URL shown in the terminal (usually http://localhost:5173).

## 3. Deploy to GitHub Pages

### Create the repository

1. On GitHub, create a new repository named `life-os` (public is fine for free Pages).
2. Push this project to it:

```bash
git init
git add .
git commit -m "Initial Life OS"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/life-os.git
git push -u origin main
```

### Add secrets

1. In the GitHub repo, go to **Settings → Secrets and variables → Actions**.
2. Click **New repository secret** twice:
   - Name: `VITE_SUPABASE_URL` — value: your Supabase Project URL
   - Name: `VITE_SUPABASE_ANON_KEY` — value: your Supabase anon public key

### Enable GitHub Pages

1. Go to **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. The workflow in `.github/workflows/deploy.yml` will run on every push to `main`.
4. After the first successful run, your app will be at:  
   `https://YOUR_GITHUB_USERNAME.github.io/life-os/`

### Important: repository name and base path

The Vite config uses `base: '/life-os/'` when `GITHUB_PAGES=true` (set in the workflow).  
If you name the repository something other than `life-os`, change the base path in `vite.config.ts` to match:

```ts
base: process.env.GITHUB_PAGES === 'true' ? '/YOUR-REPO-NAME/' : '/',
```

Also update the Supabase Site URL and Redirect URLs to match.

## 4. First use

1. Open the deployed URL.
2. Create an account (email + password).
3. Confirm email if Supabase requires it, then sign in.
4. On first Dashboard load, default habits and goals are seeded for you. Edit or delete them anytime.
5. On iPhone: open in Safari → Share → **Add to Home Screen** to install as a PWA.

## 5. PWA icons

Replace these files in `public/` with real images before treating the install as production-ready:

- `pwa-192x192.png` (192×192)
- `pwa-512x512.png` (512×512)
- `apple-touch-icon.png` (180×180 recommended)

Until then, the app still works; the home-screen icon may be generic.

## Architecture notes

- Static frontend only — suitable for GitHub Pages.
- All personal data lives in Supabase PostgreSQL with RLS: every policy is `auth.uid() = user_id`.
- Only the **anon** key is used in the browser. No service-role key is ever shipped.
- Offline: the service worker caches the app shell. Edits require a network connection in this version; you will not get a false “saved” confirmation while offline for cloud writes.
- Future integrations (Apple Health, Watch, Shortcuts) are intentionally deferred; the data model is ready for later manual or API-based imports.

## Scripts

| Command           | Description              |
|-------------------|--------------------------|
| `npm run dev`     | Local development server |
| `npm run build`   | Production build         |
| `npm run preview` | Preview production build |

## Privacy

This is a personal app. After you create your account, disable public registration in Supabase if you do not want others signing up against your project.

---

Built to be used every day: open it, see what matters, record progress, and move on.
