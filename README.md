# Foodie Passport

A map-based food journal. Free stack: Next.js + Leaflet (OpenStreetMap) + Supabase + Vercel.

## 1. Supabase setup (free)

1. Create a project at supabase.com
2. Go to SQL Editor, paste and run `supabase/schema.sql`
3. Go to Storage, create a new bucket named `photos`, toggle it **Public**
4. Go to Project Settings > API, copy your Project URL and anon public key

## 2. Local setup

```
npm install
cp .env.local.example .env.local
# paste your Supabase URL and anon key into .env.local
npm run dev
```

Open http://localhost:3000

## 3. Deploy (free)

1. Push this folder to a new GitHub repo
2. Go to vercel.com, import the repo
3. Add the two env vars (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`) in Vercel project settings
4. Deploy — you get a free `.vercel.app` URL, auto-updates on every push

## Using it

- Tap "+ Add place", then tap the map to drop a pin, fill in the form, save
- Tap a pin to see photos, rating, notes, and toggle favorite
- Filter by category or favorites, or search by name
- Add to your phone's home screen from the browser share menu for an app-like feel

## Notes / next steps

- Currently open to anyone with the link (no login). Add Supabase Auth if you want it private.
- Photo uploads go straight to Supabase Storage's free 1GB bucket.
- To swap in your own branding, edit colors in `app/globals.css` and category colors/emoji in `lib/categories.ts`.
