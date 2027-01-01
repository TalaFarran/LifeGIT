# Life Git (*Get It Together*) — Zero-Credit-Card Setup Guide

Welcome! This guide walks you step-by-step from zero experience to running **Life Git** as an installed app on your **Android phone** — completely free, **no credit card required**.

---

## Step 1 — Put This Folder on Your GitHub Account
If you already connected GitHub in Antigravity, this can be pushed directly. Otherwise:
1. Create a new empty repository on [github.com](https://github.com/new) (for example, `life-git`).
2. Push this `life-git` folder to your new repository.

---

## Step 2 — Deploy a Free HTTPS URL (Vercel or Cloudflare Pages)
Android Chrome requires a secure `https://` URL before it lets you install a PWA to your Home Screen.

### Option A: Vercel (Fastest, Free, No Credit Card)
1. Go to [vercel.com](https://vercel.com) and click **Sign Up -> Continue with GitHub**.
2. Click **Add New... -> Project** and select your `life-git` repository.
3. Keep all defaults (Framework Preset: **Vite**, Build Command: `npm run build`, Output Directory: `dist`).
4. Click **Deploy**.
5. In ~30 seconds, you'll get a live URL like `https://life-git.vercel.app`.

*(Cloudflare Pages works the same way: sign in with GitHub at `dash.cloudflare.com` -> Workers & Pages -> Create -> Pages -> Connect to Git -> Build command `npm run build`, Output `dist`.)*

> **Try it right now!** Open that `https://...` URL in **Chrome on your Android phone**, tap **Try Demo Mode (Local)**, and tap **"Install Life Git on Android"** (or Chrome's `⋮` menu -> **Install app**).

---

## Step 3 — Turn On Live Multi-User Sync (Supabase Free, No Credit Card)
When you're ready for real accounts, live calendars across phones, and group comments:

1. Go to [supabase.com](https://supabase.com) and click **Start your project -> Continue with GitHub** (no credit card needed).
2. Click **New Project**:
   - Name: `life-git`
   - Set a database password (save it somewhere safe)
   - Region: pick the closest region to you
   - Click **Create new project** (takes ~1–2 minutes).
3. **Run the 1-click database setup**:
   - In the left sidebar, click **SQL Editor**.
   - Click **New query**.
   - Open [`supabase/schema.sql`](./supabase/schema.sql) from this repo, copy the entire file, paste it into the SQL Editor, and click **Run** (you should see `Success. No rows returned`).
4. **Make test sign-ups instant (recommended for POC testing)**:
   - In the left sidebar, go to **Authentication -> Providers -> Email**.
   - Turn **OFF** *"Confirm email"* and click **Save** (so you and your friends can sign up and log in immediately without waiting for confirmation emails).
5. **Copy your 2 keys**:
   - Go to **Project Settings (gear icon) -> API** (or **Data API / API Keys**).
   - Copy:
     - **Project URL** (looks like `https://xxxx.supabase.co`)
     - **Anon / Publishable Key** (long string starting with `eyJ...` or `sb_publishable_...`)
6. **Add those 2 keys to Vercel (or Cloudflare Pages)**:
   - In Vercel: open your `life-git` project -> **Settings -> Environment Variables**.
   - Add two variables:
     - `VITE_SUPABASE_URL` = your Project URL
     - `VITE_SUPABASE_ANON_KEY` = your Anon / Publishable Key
   - Go to **Deployments** -> click `...` on the latest deployment -> **Redeploy**.

---

## Step 4 — Test Live on Your Android Phone
1. Open your installed **Life Git** icon on Android (if you were in Demo Mode, go to **Profile -> Exit Demo Mode**).
2. Tap **Create Account**, pick your Display Name & fun calendar emoji icon, and sign up!
3. Create a **Public** or **Private** challenge and tap **Share** to send the invite link to a friend (or open the link in an incognito browser tab with a second test account).
4. Mark Today (or any past day!) as **Completed** and post a comment — watch it appear live on the other screen!

---

## How to Rename the App Later
1. Edit `src/config/app.ts` to change `APP_CONFIG.name` or `APP_CONFIG.tagline`.
2. Update `manifest.name` and `manifest.short_name` in `vite.config.ts` (and `<title>` in `index.html`).
3. Push to GitHub — Vercel/Cloudflare auto-redeploys in ~30 seconds!
