# DJ SHAGGY — SEO and deployment runbook

Canonical domain: `https://djshaggymusic.com` (apex domain; `www` redirects to apex).

## Build environment

Keep these in a local `.env.production` file (never commit or upload it):
- `VITE_SUPABASE_URL=https://mvoitbxqwpemvcqakhcs.supabase.co`
- `VITE_SUPABASE_ANON_KEY=<Supabase publishable key>`
- `VITE_API_BASE=https://mvoitbxqwpemvcqakhcs.supabase.co/functions/v1`
- `SITE_URL=https://djshaggymusic.com`
- `REQUIRE_SEO_DATA=true`

The publishable key is designed for browser use. Never put the Supabase service-role key in Vite variables, source files, or the ZIP.

## What the build generates

`npm run build` runs TypeScript, Vite, and `scripts/generate-seo.mjs`. The SEO generator:
- Creates route-specific HTML files for public static routes and published products, blogs, genres and collections.
- Writes unique title, description, canonical, Open Graph and Twitter metadata.
- Writes Organization, WebSite, Product, BlogPosting, FAQPage (when FAQs exist) and BreadcrumbList JSON-LD.
- Writes a dynamic `sitemap.xml` with `lastmod` where available.
- Paginates public API requests in 500-row batches.
- Fails the production build if `REQUIRE_SEO_DATA=true` and dynamic Supabase content cannot be fetched. This prevents silently shipping an incomplete sitemap.

The generated pages include a small crawlable HTML fallback containing their title and summary before React loads. This is not full SSR: React still renders the complete interactive page in the browser. For maximum crawlability and performance, a future full SSR/SSG migration remains an option.

## Database changes

The connected Supabase project `mvoitbxqwpemvcqakhcs` has already received:
- `product_meta.seo_title` and `product_meta.seo_desc`.
- Supporting indexes on `collection_products.product_id`, `drive_import_log.product_id`, `drive_sync_log.mapping_id`, and `products.collection_id`.

The matching SQL files are in `supabase/migrations/006_product_seo.sql` and `007_foreign_key_performance_indexes.sql`. Do not rerun the older schema migrations against an existing production database.

## Supabase Edge Functions

The Supabase project currently has only the `settings` Edge Function deployed. The other project functions in `supabase/functions/` must be deployed before the complete website backend works.

After installing the Supabase CLI and running `supabase login`, run this from PowerShell in the project folder:

```powershell
.\\scripts\\deploy-supabase.ps1
```

This links the confirmed project and deploys all 22 functions. The expanded command list is maintained in `scripts/deploy-supabase.ps1`. Keep `verify_jwt=false` as configured: the frontend uses a publishable key and each function must enforce its own authentication/authorization. Do not weaken the `verifyAdmin` checks in `_shared/core.ts`.

Set the required Edge Function secrets from the secure Supabase Dashboard. Never place Drive service-account JSON, Resend API keys, WhatsApp tokens, or service-role keys in `.env` or frontend code. Test each integration after deployment. The connected project currently has only the `settings` function deployed, so the remaining functions are still a required deployment step.

## Hostinger deployment

1. Run `npm ci`.
2. Run `npm run build` with the production environment variables above.
3. Confirm the build output includes `dist/sitemap.xml`, `dist/robots.txt`, `dist/404.html`, and route directories for published products and posts.
4. Upload the **contents** of `dist/` to Hostinger `public_html/`, including `.htaccess`.
5. Enable SSL. Check `https://djshaggymusic.com` and confirm `https://www.djshaggymusic.com` redirects to it.
6. Test a known product/blog deep link, an unknown URL (must return HTTP 404), robots.txt and sitemap.xml.

## Google Search Console — after DNS and deployment

1. Open Google Search Console and add a **Domain property** for `djshaggymusic.com`.
2. Verify ownership by adding the TXT record Google gives you in Hostinger DNS. Do not remove existing DNS records.
3. Once DNS verification succeeds, open the property and submit `https://djshaggymusic.com/sitemap.xml`.
4. Use URL Inspection for the homepage, one product, one blog post and one genre page; request indexing for the important public URLs.
5. Review Pages/Indexing, Sitemaps, Core Web Vitals and HTTPS reports over the following days and fix reported issues.
6. Add GA4 only after the correct measurement ID is supplied; do not use a guessed ID.

Search indexing and ranking are controlled by Google. Technical SEO helps crawling and understanding but cannot guarantee ranking or traffic.

## High-traffic readiness

Hostinger serves static files; Supabase serves API/database operations. Neither is unlimited. Use CDN/cache, optimized WebP/AVIF images, sensible image sizes, monitor Supabase quotas/logs and load-test before a major campaign. Upgrade capacity based on measured usage, not assumptions.
