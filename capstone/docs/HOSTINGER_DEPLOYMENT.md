# Hostinger deployment

1. Configure `.env.production` with the exact production Supabase URL, publishable key, Edge Functions base URL, `SITE_URL=https://djshaggymusic.com`, and optionally `REQUIRE_SEO_DATA=true` (strict; otherwise a failed SEO fetch only warns and the build still passes. Use `npm run build:strict` locally to enforce it).
2. Run `npm ci` and `npm run build`. The build must complete without SEO data-fetch warnings.
3. Verify `dist/sitemap.xml`, `dist/robots.txt`, `dist/404.html`, and dynamic route folders exist.
4. Upload the contents of `dist/` (not the `dist` folder itself) into `public_html/`, including hidden `.htaccess`.
5. Enable SSL in Hostinger. Canonical host is `https://djshaggymusic.com`; `www` should redirect to apex.
6. Test homepage, catalogue, product, blog, checkout, admin, and an unknown URL. Unknown URLs should return HTTP 404; private routes should send `X-Robots-Tag: noindex, nofollow`.
7. Submit sitemap in Google Search Console after DNS verification.

Do not upload `.env`, `node_modules`, source maps containing secrets, or service-role credentials.
