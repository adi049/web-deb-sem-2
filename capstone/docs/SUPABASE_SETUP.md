# DJ SHAGGY — Supabase Setup (your own project)

Everything the backend needs lives in YOUR Supabase project. Nothing is hosted elsewhere.

## 1. What you need from Supabase

Dashboard → Project Settings → API:

| Value | Where it goes |
|---|---|
| **Project URL** (`https://<ref>.supabase.co`) | frontend build env `VITE_SUPABASE_URL` |
| **Publishable / anon key** (`sb_publishable_…` or legacy `eyJ…`) | frontend build env `VITE_SUPABASE_ANON_KEY` — safe to ship in the browser |
| **Project ref / ID** (the `<ref>` in your URL) | `supabase link --project-ref <ref>` |
| **Service-role key** | NEVER in the frontend — Edge Functions get it automatically (`SUPABASE_SERVICE_ROLE_KEY` secret is built-in) |

Frontend API base: `VITE_API_BASE=https://<ref>.supabase.co/functions/v1` (all three are in `.env.example`).

## 2. Edge Function gateway authentication

The browser sends the Supabase publishable key (`sb_publishable_...`) as its `apikey` and anonymous Bearer header. That key is not a user JWT, so the function gateway must not attempt JWT verification. `supabase/config.toml` explicitly sets `verify_jwt = false` for all 23 functions, including `music-library`. Authorization is enforced inside the handlers: admin operations use `verifyAdmin()`, and `my-orders` validates the signed-in user's access token with `auth.getUser()`. Keep those in-function checks intact.

Deploy using the checked-in config (for example `supabase functions deploy settings --project-ref <project-ref>`). Do not deploy with gateway JWT verification re-enabled unless the frontend auth header architecture is changed too.

## 3. Database migrations

**Brand-new project — exact sequence (no duplicates, no conflicts):**
```
003_supabase_full_setup.sql   → complete schema + indexes + RLS-enable + deny-all policies + seeds + 17 Drive mappings
004_storage.sql               → core storage buckets + storage RLS policies
005_customers.sql             → client records + notes
006_product_seo.sql           → optional SEO title + description for each product
007_foreign_key_performance_indexes.sql → supporting indexes
008_music_track_metadata.sql  → nested Music Library tables, artwork and metadata
009_storage_upload_limits.sql → storage caps + private music-audio bucket
010_music_library_hierarchy.sql → nested library indexes + deny-all RLS
```
Run migrations 001 → 010 in numeric order. The music migrations are idempotent and preserve existing rows.

**Upgrading an existing project:** apply any pending migrations in numeric order. Do not reset or drop existing tables. RLS remains enabled with direct anon/authenticated access denied.

## 4. Storage buckets (created by migrations 004 and 009)

| Bucket | Public? | Contents |
|---|---|---|
| `artwork` | yes (read) | product art, QR, banners |
| `media` | yes (read) | gallery, preview audio |
| `payments` | **no** | payment screenshots — admin sees 10-minute signed URLs |
| `content` | **no** | purchased files — customers get 120-second signed URLs after verification |
| `music-audio` | **no** | private full music tracks — 100 MB cap; previews use short-lived signed URLs |

Writes happen only through Edge Functions (service role). No write policies exist for anon.

## 4. Edge Functions (the entire backend — 23 functions)

```bash
npm i -g supabase
supabase login
supabase link --project-ref <your-ref>
supabase functions deploy        # deploys everything in supabase/functions/
```

Functions: `products, orders, genres, collections, bundles, faqs, discounts, messages, settings, upload, homepage, gallery, posts, drive-mappings, customers, stats, my-orders, analytics, audit, stream, backup, chat, music-library`

## 5. Secrets (only what you use)

```bash
supabase secrets set \
  ALLOWED_ORIGINS=https://djshaggymusic.com,https://www.djshaggymusic.com \
  RESEND_API_KEY=... RESEND_FROM="DJ SHAGGY <orders@yourdomain.com>" \
  GOOGLE_DRIVE_API_KEY=... \
  WHATSAPP_TOKEN=... WHATSAPP_PHONE_NUMBER_ID=... WHATSAPP_NOTIFY_TO=919067162771 \
  AI_API_KEY=...
```

- **Email (Resend):** order confirmation, payment-received, delivery, rejection. Without it, emails skip honestly (admin sees "not sent" + reason).
- **Google Drive:** either `GOOGLE_DRIVE_API_KEY` (folders shared "Anyone with link can view") **or** `GOOGLE_SERVICE_ACCOUNT_JSON` (folders shared with the service-account email as Viewer). The 17 folder mappings ship in migration 003.
- **WhatsApp Business:** Meta app → WhatsApp product → phone number ID + permanent token. New orders + payment proofs notify `WHATSAPP_NOTIFY_TO`.
- **AI chat (optional):** OpenAI-compatible; the built-in catalogue assistant works without it.

## 6. Admin configuration

1. Authentication → Users → Add user with YOUR email + password.
2. Allowlist it: `update settings set value = '{"emails": ["you@yourdomain.com"]}' where key = 'admin';`
3. Storefront: footer logo → **3 quick clicks** → admin login.
4. Set payment UPI ID + QR, WhatsApp number, site content in Admin → Settings.

## 7. If something looks broken

The admin login page shows a live **backend status** chip. Storefront pages show explicit error/empty states rather than failing silently. 401s from the frontend = functions not deployed or wrong `VITE_API_BASE`; CORS errors = `ALLOWED_ORIGINS` missing your domain.
