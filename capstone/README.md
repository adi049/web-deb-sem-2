# DJ SHAGGY — Premium Music Marketplace

Full-stack marketplace for DJ playlists & remix packs. **Architecture: React + TypeScript + Vite (static frontend) + Supabase (PostgreSQL, Auth, Storage, Edge Functions)** — no other backend. Host the frontend anywhere static (Hostinger, Netlify, Vercel, S3); all logic runs in Supabase Edge Functions.

```
src/                      React SPA (storefront + admin panel)
supabase/functions/       22 Edge Functions (Deno) — the entire backend
  _shared/core.ts         clients, auth, CORS, rate limits, email, Drive helpers
supabase/migrations/      versioned, idempotent SQL (001 → 010)
docs/                     SUPABASE_SETUP, HOSTINGER_DEPLOYMENT, SECURITY_AUDIT, FINAL_TEST_REPORT
public/                   static assets + .htaccess (Apache SPA fallback)
```

## Quick start

```bash
npm ci
npm run build        # type-check + production build (dist/)
npm run dev          # local dev
```

## Supabase setup (exact steps)

1. Create a Supabase project → note Project URL + anon + service-role keys.
2. **SQL:** SQL Editor → run `supabase/migrations/001` through `010` in order. Migration 008 creates/repairs the nested music library schema; 010 adds hierarchy query indexes and keeps direct client access denied. Full guide: `docs/SUPABASE_SETUP.md`.
3. **Storage:** Dashboard → Storage → create buckets: `artwork` (public), `media` (public), `payments` (private), `content` (private). Private buckets are service-role/signed-URL only by default.
4. **Admin user:** Authentication → Users → Add user with YOUR email. Then allowlist it in SQL Editor:
   `update settings set value = '{"emails": ["you@yourdomain.com"]}' where key = 'admin';`
   No admin email is hardcoded anywhere — afterwards manage the list in Admin → Settings → General.
5. **Secrets:** `supabase secrets set RESEND_API_KEY=… RESEND_FROM=… GOOGLE_DRIVE_API_KEY=… AI_API_KEY=… ALLOWED_ORIGINS=https://djshaggymusic.com,https://www.djshaggymusic.com` (set only what you use).
6. **Deploy functions:**
   ```bash
   npm i -g supabase
   supabase login
   supabase link --project-ref <your-ref>
   supabase functions deploy   # deploys every function in supabase/functions/
   ```
7. **Frontend env (.env / build env):**
   ```
   VITE_SUPABASE_URL=https://<your-ref>.supabase.co
   VITE_SUPABASE_ANON_KEY=<publishable anon key>
   VITE_API_BASE=https://<your-ref>.supabase.co/functions/v1
   ```
   With `VITE_API_BASE` set, every `/api/<name>` call is served by the Edge Functions. Without it, calls stay same-origin (used by the live Vercel preview).

## Hostinger (djshaggymusic.com)

Frontend-only: `npm run build` → upload `dist/` contents to `public_html/` (the `.htaccess` SPA fallback is included). Full guide: `docs/HOSTINGER_DEPLOYMENT.md`.

## Security model

- All data access flows through Edge Functions with the service role; tables have RLS enabled + deny-all policies (no direct anon table access).
- Admin routes verify the Supabase session AND an email allowlist (settings.admin.emails) server-side.
- Payment screenshots: private `payments` bucket, random paths, admin views via 10-min signed URLs.
- Purchased content: private `content` bucket; customers get 120-second signed URLs only after verified payment + delivered status, validated per order/email/product.
- Rate limiting: per-isolate memory + persistent Postgres (`rate_limits`) on sensitive endpoints.
- Secrets live only in Edge Function secrets — the frontend carries only the publishable anon key.

## Music Library structure

The catalogue is a nested tree: **Library → Album → Track Folder → Tracks**. Create Punjabi/Bollywood/Bhojpuri as separate root libraries, add as many albums and folders as needed, and upload audio only into a final track folder. Every library, album, folder and track has its own optional artwork. Bulk upload accepts per-track artwork; a shared default is optional. The Edge Function rejects audio uploads to a library/album or any folder that still contains subfolders.

## Payments (manual UPI — no gateway)

Order → UPI QR / mobile deep link (exact amount) → customer submits UTR and/or screenshot → admin manually verifies in their bank app → Approve & Deliver sends the delivery email with the purchased items' Drive links + secure download page. Email failure never marks an order delivered; resend / manual-deliver / hold / reject / refund-record all available.


Production domain: https://djshaggymusic.com. See `docs/SEO_DEPLOYMENT.md` for the complete SEO, Supabase function deployment, Hostinger and Google Search Console runbook.
