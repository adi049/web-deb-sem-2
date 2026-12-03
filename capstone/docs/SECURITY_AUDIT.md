# Security audit — DJ SHAGGY (final)

Scope: storefront, admin panel, 22 Edge Functions, database, storage, payments, delivery.

## Verified controls (executed, not assumed)

| Control | Evidence |
|---|---|
| Admin APIs require a valid Supabase session + email allowlist | 401/403 responses tested on every privileged function |
| RLS deny-all policies on all tables; RLS enabled via migrations | policies `service_only` on every table; enable lines in 003–005 |
| Service-role key server-side only | repo scan: no key values committed; frontend carries only the publishable anon key |
| Public product payloads exclude delivery links / Drive IDs | field-column allowlist in `products` function; tested |
| Payment screenshots private | `payments` bucket private; random paths; admin 10-min signed URLs; tested in-browser |
| Purchased content protected | `content` bucket private; `stream` function validates order + email + product + verified + delivered; 120-second signed URLs; 404/403 tested for wrong email / unpurchased / undelivered |
| Server-side pricing only | order test asserted DB price (client-sent prices ignored) |
| Duplicate orders | idempotency window test — second identical order returns the existing ID |
| Coupon limits | atomic conditional increment; cap/expiry/limit tested |
| Double approval | blocked (400) — tested |
| Payment-detail changes after approval | blocked (400) — tested |
| Rate limiting | per-isolate + Postgres `rate_limits`; 429s observed in live tests |
| CSRF / origin | write guard (Sec-Fetch-Site + Origin allowlist) — cross-site POST rejected in test |
| XSS | no `dangerouslySetInnerHTML`; all user content escaped in email HTML |
| SQL injection | Supabase query builder only; search inputs quote-wrapped and wildcard-stripped (tested with special-character titles) |
| Uploads | MIME allowlist, 3 MB cap (request-body limits), path traversal blocked, admin-only for media, private for screenshots |
| Logging | structured, no PII/bodies/tokens; admin audit trail table |
| Sessions | Supabase Auth JWTs; admin session re-verified server-side per request |

## Honest limitations (never hidden)

- Once a customer downloads a file, it can be copied — **no website can fully block screenshots or re-sharing**. This store eliminates permanent public links and pre-verification access; it does not claim DRM.
- Google Drive links in delivery emails (the classic flow) are shareable by the customer; the protected `stream` path exists for storage-hosted files. Choose per product.
- RLS must be enabled by running the migrations (003 contains the `enable` lines) — verify once in your project.
- Secrets require your configuration: Resend, Google Drive, WhatsApp Business, optional AI.
