# DJ SHAGGY Supabase deployment notes

The connected Supabase project has received live hierarchy validation for `music-library` (version 14), CORS/storage upload fixes for `upload` (version 3), and earlier bundles/admin fixes. The project currently reports 15 active functions; eight source functions were absent at the last inventory (`backup`, `chat`, `customers`, `discounts`, `drive-mappings`, `messages`, `my-orders`, and `stream`). The included `DEPLOY-SUPABASE.bat` and `DEPLOY-MISSING-SUPABASE.bat` both deploy the complete 23-function source set so the deployed backend matches this package.

## Deployment status and safety

The connected Supabase project has already been updated directly. The live `music-library` Edge Function is version 14, `analytics` is version 5, and `upload` is version 3. Do not run a bulk deployment from this source snapshot: the other function snapshots in the archive may not match the latest live deployments and could roll back unrelated backend fixes. No database reset or destructive migration is needed for this admin-interface update.

For this ZIP update, replace the frontend source and run `npm ci` followed by `npm run build`. Supabase hierarchy enforcement is already deployed to the connected project.

## Live Music Library backend

- `music-library` is active at version 14. It validates minimum hierarchy depth, prevents uploads into non-leaf folders, prevents mixing child folders with tracks, and rejects folder moves that create cycles.
- `upload` is active at version 3 and supports artwork signed uploads plus 100 MB audio and 500 MB private content size limits.
- `music-audio` is private with a 100 MB cap. `artwork` is public-read with a 10 MB cap after browser optimization.
- The three nested-navigation indexes have been applied to the connected database. RLS remains enabled with deny-all policies for direct anon/authenticated access.
- The connected music tables currently contain zero folders and zero tracks. No demo songs or invented artwork have been inserted. Add the real catalogue through Admin → Music Library.

## Upload changes included

- Shared CORS handling supports localhost Vite ports dynamically and includes Supabase client preflight headers.
- Music track audio uses signed Storage uploads directly to the private `music-audio` bucket.
- Artwork/gallery/banner/payment/content uploads use signed Storage uploads. Artwork larger than 6 MB is resized/compressed in the browser.
- Bulk music uploads allow separate artwork for every track, with optional shared artwork fallback.
- The Music Library structure is Library → Album → Track Folder → Tracks. Admin breadcrumbs navigate each level; the public storefront reads the same published hierarchy.
- Music folders can be sold as complete packs with a price and original price.
- Bundle artwork upload has progress/error handling and remove support.

## Existing Storage limits verified

- `artwork`: 10 MB
- `media`: 100 MB
- `music-audio`: 100 MB
- `content`: 500 MB
- `payments`: 10 MB

The client compresses artwork larger than 6 MB and accepts original images up to 40 MB. Music Library tracks are capped at 100 MB and stored only in the private `music-audio` bucket. Protected content uploads use the private 500 MB bucket.


## Admin workflow clarity update

- Music Admin now displays the fixed four-step path: Library → Album → Folder → Tracks.
- At library level, use **Add album**; inside an album, use **Add folder**; inside a final folder, use **Add track**.
- The create/edit form explains that **Publish this ... on website** controls public visibility.
- Folder cards and the current-level header have explicit Publish/Unpublish actions and visible status.
- After creating a level, the success notice tells the admin exactly what to open next.
