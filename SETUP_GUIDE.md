# Life Git (*Get It Together*) — Zero-Credit-Card Setup Guide

Welcome! This guide walks you step-by-step from zero experience to running **Life Git** live at **`https://talafarran.github.io/LifeGIT/`** (both as a website and installable on Android Chrome) — completely free, **no credit card required**, and **no extra hosting account needed**.

---

## Step 1 — Turn On GitHub Actions for GitHub Pages (1 Click)
Because React + Vite needs a build step (`npm run build`), switch GitHub Pages from serving raw files to **GitHub Actions**:

1. Open your repo on GitHub: **Settings -> Pages** (in the left sidebar).
2. Under **Build and deployment -> Source**, change **Deploy from a branch** to **GitHub Actions**.
3. Go to the **Actions** tab -> click **Deploy Life Git to GitHub Pages** -> click **Run workflow** (or push any commit to `main`).
4. In ~45 seconds, open **[https://talafarran.github.io/LifeGIT/](https://talafarran.github.io/LifeGIT/)**!
   - Click **Try Demo Mode (Local)** to test the full app immediately in your browser or on Android Chrome (where you can also tap **Install App**).

---

## Step 2 — Turn On Live Multi-User Sync (Supabase Free, No Credit Card)
When you're ready for real accounts, live calendars across devices, and group comments:

1. Go to [supabase.com](https://supabase.com) and click **Start your project -> Continue with GitHub** (no credit card needed).
2. Click **New Project**, name it `life-git`, pick a database password and region, and wait ~1–2 minutes.
3. **Run the 1-click database setup**:
   - Click **SQL Editor -> New query**.
   - Open [`supabase/schema.sql`](./supabase/schema.sql) right here on GitHub, click **Copy**, paste into Supabase's SQL Editor, and click **Run** (`Success. No rows returned`).
4. **Make test sign-ups instant (recommended for POC testing)**:
   - Go to **Authentication -> Providers -> Email**.
   - Turn **OFF** *"Confirm email"* and click **Save**.
5. **Copy your 2 keys**:
   - Go to **Project Settings -> API** (or **Data API / API Keys**).
   - Copy **Project URL** and **Anon / Publishable Key**.
6. **Add those 2 keys to GitHub**:
   - Open your **`LifeGIT`** repo -> **Settings -> Secrets and variables -> Actions**.
   - Click the **Variables** tab -> **New repository variable** and add:
     - `VITE_SUPABASE_URL` = your Project URL
     - `VITE_SUPABASE_ANON_KEY` = your Anon / Publishable Key
   - Go to the **Actions** tab -> **Deploy Life Git to GitHub Pages** -> **Run workflow** so your live site rebuilds with Supabase connected!

---

## Step 3 — Test Live in Browser or on Android
1. Open **[https://talafarran.github.io/LifeGIT/](https://talafarran.github.io/LifeGIT/)** (if you were in Demo Mode, go to **Profile -> Exit Demo Mode**).
2. Tap **Create Account**, pick your Display Name & fun calendar emoji icon, and sign up!
3. Create a **Public** or **Private** challenge and share the link (`.../LifeGIT/#/join/CODE`) with a friend (or open it in an incognito tab with a second account).
4. Mark Today (or any past day!) as **Completed** and post a comment — watch it sync live!

---

## How to Rename the App Later
1. Edit `src/config/app.ts` to change `APP_CONFIG.name` or `APP_CONFIG.tagline`.
2. Update `manifest.name` and `manifest.short_name` in `vite.config.ts` (and `<title>` in `index.html`).
3. Push to `main` — GitHub Actions automatically rebuilds and updates your live site!
