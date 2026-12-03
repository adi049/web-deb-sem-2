# DJ SHAGGY - Upload and artwork fixes

## Admin artwork

- Playlist/product artwork, bundle artwork, music-folder/pack covers, track covers, blog covers, banners and gallery images use signed Storage uploads.
- Music Library covers and track artwork use the admin-authenticated `create-artwork-upload` action on the `music-library` Edge Function, avoiding the generic `/upload` endpoint that was returning 401 in the Music Library workflow.
- Artwork larger than 6 MB is resized and converted to WebP in the browser before upload. Original images up to 40 MB can be selected; optimized output must fit the 10 MB `artwork` bucket limit.
- Bulk track upload supports a separate cover image on every queued track. An optional shared image is used only as a fallback when a track has no individual image.

## File limits

| Upload type | Limit | Storage bucket |
| --- | ---: | --- |
| Optimized artwork | 10 MB | `artwork` |
| Preview audio | 100 MB | `media` |
| Full music track | 100 MB | `music-audio` |
| Protected customer delivery files | 500 MB | `content` |
| Payment screenshot | 10 MB | `payments` |

Large files are uploaded directly to Storage using short-lived signed upload URLs instead of being converted to base64 and sent through an Edge Function request.

## Supabase

- Shared CORS logic supports local Vite development ports such as `localhost:5176`, while production origins remain governed by `ALLOWED_ORIGINS`.
- The `upload` Edge Function enforces the matching size limits and admin authorization for protected uploads.
- Migration `009_storage_upload_limits.sql` records the bucket limits for future environments. The connected project already has the `media` bucket set to 100 MB and the `content` bucket set to 500 MB.

## Deploy

1. Install Node.js 22+ and Supabase CLI.
2. Run `npm ci` in this folder.
3. Run `DEPLOY-SUPABASE.bat` to deploy the configured Edge Functions.
4. Run `npm run build` and upload the contents of `dist/` to the website host.

Do not run `supabase db reset` on the production project.
