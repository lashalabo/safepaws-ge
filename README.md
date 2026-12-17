# SafePaws GE (უსაფრთხო თათი)

Open-source (MIT), mobile-first, zero-cost Progressive Web App (PWA) for community dog documentation, legal witness mobilization, temporary foster matchmaking, and offline emergency guidance across Georgia.

- **Live PWA:** https://safepaws-ge.pages.dev/
- **License:** [MIT](LICENSE) · **Contributing:** [CONTRIBUTING.md](CONTRIBUTING.md)

Designed to run at **$0/month** on free tiers:
- **Frontend & PWA Hosting:** Cloudflare Pages or Vercel (Static)
- **Maps:** Leaflet + OpenStreetMap (no paid API keys)
- **Database, Auth, Realtime & Push Edge Function:** Supabase Free Tier
- **Photo Storage:** Client-side HTML5 Canvas EXIF-stripped `<150 KB` WebP uploaded via Cloudflare R2 presigned URLs (10 GB free, zero egress) or Supabase Storage fallback. **No video files are hosted** — only validated external links (Telegram, TikTok, Instagram Reels, YouTube).

---

## 1. Run Locally in Mock Data Mode (Immediate Demo)

The app includes realistic bilingual (`ka` / `en`) mock data for Tbilisi & Georgia (`Saburtalo`, `Vake`, `Gldani`, `Didube`, `Nadzaladevi`, `Batumi`) so all 5 screens work out of the box without credentials:

```bash
npm install
cp .env.example .env
npm run dev
```

Verify types, unit tests, and production PWA build:

```bash
npm run typecheck
npm test
npm run build
```

---

## 2. Free Deployment Guide ($0/month)

### Step A: Supabase Free Tier Setup
1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run [`supabase/schema.sql`](supabase/schema.sql).
   - Creates `profiles`, `dogs`, `alerts`, `alert_responders`, `watch_zones`, `foster_hosts`, `sponsorships`, `messages`, `vets`.
   - Creates `public_fosters_view` (~1 km jittered privacy coordinates).
   - Enables strict Row Level Security (RLS) and installs `create_capture_alert` (15-min rate limit) & `respond_to_alert` RPCs.
3. In **Authentication -> Providers**, enable Email/Magic Link (for foster hosts & verified coordinators; anonymous map & alert posting requires no account).
4. *(Optional Storage Fallback)* Create a public storage bucket named `dog-photos` if you prefer Supabase Storage over Cloudflare R2.

### Step B: Generate Free VAPID Keys for Web Push Watch Zones
Run locally with Node:

```bash
npx web-push generate-vapid-keys
```

Save the generated keys:
- Put `Public Key` into `.env` as `VITE_VAPID_PUBLIC_KEY`.
- Deploy the Edge Function and set its secrets:

```bash
supabase functions deploy notify-watch-zones
supabase secrets set \
  VAPID_SUBJECT="mailto:alerts@safepaws.ge" \
  VAPID_PUBLIC_KEY="<YOUR_PUBLIC_KEY>" \
  VAPID_PRIVATE_KEY="<YOUR_PRIVATE_KEY>"
```

### Step C: Cloudflare R2 Photo Storage (Zero Egress)
1. Create a Cloudflare R2 bucket (10 GB/month free, 0 egress fees).
2. Deploy a tiny Cloudflare Worker (or Supabase Edge Function) that validates `{ key, contentType: "image/webp", sizeBytes <= 160000 }` and returns `{ uploadUrl, publicUrl }` using an R2 S3-compatible presigned `PUT` URL.
3. Set `VITE_R2_PRESIGN_ENDPOINT` in your environment variables.

### Step D: Deploy Static PWA to Cloudflare Pages (or Vercel)
1. Push repository to GitHub.
2. Connect repo in **Cloudflare Pages**:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
3. Add environment variables in Cloudflare Pages:
   - `VITE_USE_MOCK=false`
   - `VITE_SUPABASE_URL=<your-project-url>`
   - `VITE_SUPABASE_ANON_KEY=<your-anon-key>`
   - `VITE_VAPID_PUBLIC_KEY=<your-vapid-public-key>`
   - `VITE_R2_PRESIGN_ENDPOINT=<optional-presign-worker-url>`

---

## 3. Installing as a Mobile App (iOS & Android)
- **Android Chrome:** Tap the in-app **Install** banner or Chrome menu -> *Install app*.
- **iPhone / iPad (iOS 16.4+):** Open in Safari -> tap **Share** -> **Add to Home Screen**, then launch from the Home Screen icon to unlock full offline caching and Web Push Watch Zone alerts.
