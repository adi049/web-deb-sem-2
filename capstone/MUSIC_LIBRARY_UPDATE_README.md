# DJ SHAGGY Music Library hierarchy update

## Catalogue structure
- Root level: independent Libraries (Punjabi, Bollywood, Bhojpuri, etc.).
- Inside a library: Albums.
- Inside an album: Track folders.
- Inside a final track folder: individual track records.
- Audio files are uploaded only to track records and stored privately in `music-audio`.
- Libraries, albums, folders and tracks each have their own optional artwork.
- Music-library artwork uses its own admin-verified signed upload action on the `music-library` Edge Function; it no longer depends on the generic `/upload` route that was returning 401 in the admin workflow.
- The admin only shows `Create library` at root, `Add album` inside a library, `Add folder` inside an album, and `Add track` inside a final folder. No extra nested folders can be created below the track-folder level. Pack pricing is shown only at album level.
- Bulk upload supports an individual image per track; a shared default image is optional.
- Admin breadcrumbs support navigating back to any previous level.
- The public Music Library reads the same published hierarchy from Supabase.

## Backend safeguards
- `music-library` Edge Function validates track destination depth and rejects uploads into libraries, albums or non-leaf folders.
- Folder moves are checked to prevent hierarchy cycles.
- Audio remains private and previews use short-lived signed URLs.
- Folder/track data remains behind service-role Edge Functions and deny-all client RLS policies.
- Storage caps: artwork 10 MB after optimization, music audio 100 MB.

## Database
- `008_music_track_metadata.sql` now creates the music tables on fresh projects and safely adds artwork/description columns on existing projects.
- `010_music_library_hierarchy.sql` adds indexes for nested folder navigation and per-folder track lists.
- The live DJ Supabase project already received the 010 indexes and the `music-library` Edge Function hierarchy checks. The live `music-library` function is version 13 and includes the signed artwork-upload action.
- The live `analytics` Edge Function is version 5; it fixes a `URL` variable shadowing the global URL constructor that caused the Admin Analytics 500 error.

## Build and deployment
1. Run `npm ci`.
2. Run `npm run build`.
3. Deploy all Supabase functions using `DEPLOY-SUPABASE.bat` or `supabase functions deploy --project-ref mvoitbxqwpemvcqakhcs --use-api`.
4. Ensure migrations 001–010 have been applied in order on the target Supabase project.
5. Upload the generated `dist/` output using the hosting mode documented in `docs/HOSTINGER_DEPLOYMENT.md`.

Do not claim production readiness until dependencies install, the production build succeeds, and the admin-to-storefront upload/publish flow has been tested on the target domain. Dependency installation could not be completed in the current build environment, so rerun `npm ci` and `npm run build` before publishing.
\n\n## Production diagnosis (1 Dec 2026)\n- The latest database check found one root library, `Bollywood Originals Samples`, and no child album or track-folder rows yet. This explains why the album list is currently empty; create an album inside the library, then a track folder inside that album before adding tracks. Existing rows are preserved.\n- Edge Function query parsing now uses the shared safe query reader instead of constructing URL objects in the affected functions.\n- Admin Authorization parsing is case-insensitive in the shared helper. Upload remains admin-protected; this release does not weaken authentication.\n