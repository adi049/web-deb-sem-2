# Project structure

```
public/                  Static assets (logo, artwork, favicon, robots.txt, sitemap.xml, .htaccess)
src/
  assets/                (reserved for imported media — images live in public/)
  components/            UI: Navbar, Footer, cards, chatbot, player, floats, shared primitives
  context/               React contexts: Settings, Cart, Auth (admin), Player
  hooks/                 useSEO, useEsc
  lib/                   services: api client (apiFetch/apiUrl/uploads), supabase client, exporters, utils, types
  pages/                 storefront pages (Home, Catalogue, Product, Cart, Checkout, Account, Blog, Legal…)
  admin/                 admin panel (AdminLayout + one module per section)
  App.tsx / main.tsx / index.css
supabase/
  functions/             the ENTIRE backend — 22 Edge Functions + _shared/core.ts
  migrations/            001–005, idempotent, non-destructive (RLS + storage included)
docs/                    SUPABASE_SETUP, HOSTINGER_DEPLOYMENT, SECURITY_AUDIT, FINAL_TEST_REPORT, this file
tests/                   node:test live-API workflow tests (npm test)
.env.example             every variable with descriptions — no real secrets
```

Notes on intent vs. layout: admin lives in `src/admin/` (moved from `src/pages/admin/`); backend “services”
are `src/lib/` (api client, supabase client, exporters).

Preview plumbing: `api/` + `vercel.json` exist ONLY to keep this workspace's live preview functional
(the platform serves previews via Vercel serverless). They are not part of your production stack —
production uses Supabase Edge Functions exclusively (set `VITE_API_BASE` and these files are inert).
Both deployment ZIPs exclude them appropriately (the Hostinger ZIP is `dist/` only).
