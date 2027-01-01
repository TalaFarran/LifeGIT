# Life Git (*Get It Together*)

A mobile-first Android Progressive Web App (PWA) for **Communal Life-Area Challenges** (*Health, Growth, Social, Chores*) with shared monthly calendars, anti-clutter per-person completion icons, Instagram-style group comments, and Month-End Podium standings — built with **React + Vite + Tailwind CSS + Supabase Free Tier** (\$0, no credit card).

## Quick Start (100% Free, Zero Local Downloads Required)
See [`SETUP_GUIDE.md`](./SETUP_GUIDE.md) for the step-by-step walkthrough:
1. **Deploy free on Vercel or Cloudflare Pages** (connect this GitHub repo -> instant `https://...` URL with **Demo Mode** working right away on Android Chrome).
2. **Connect Supabase Free**: paste [`supabase/schema.sql`](./supabase/schema.sql) into Supabase SQL Editor and add `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` in Vercel/Cloudflare Environment Variables.
3. **Install on Android**: open your live URL in Android Chrome and tap **Install App**.

## Local Development (Optional)
```bash
npm install
npm run dev
```

Run tests & production build:
```bash
npm test
npm run build
```
