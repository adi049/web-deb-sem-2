# DJ SHAGGY Music Library Admin Update

## Track upload modes

- **Single track:** upload one audio file with title, artist/DJ, genre, description, artwork, preview length, price, sale and publish state. Audio can be previewed locally before upload.
- **Bulk upload:** select multiple MP3, WAV, M4A, AAC, OGG or FLAC files at once. Titles are suggested from filenames; duration is read from audio metadata when the browser can decode it. Review and edit each queued title, artist, genre, price and original price before starting the upload.
- Shared bulk defaults include description, artwork, preview duration, sale state and publish state. Publish defaults to off to reduce accidental publication.
- Files upload sequentially, one at a time, so failures can be identified and retried without re-uploading successful tracks. Each file is limited to 100 MB by the existing API.

## Track management

- Search tracks by title, artist or genre.
- Preview published tracks through the existing signed preview endpoint.
- Edit supported track metadata and replace artwork.
- Publish/unpublish and delete tracks from the folder list.
- Track duration and file size are shown where available.

## Backend update

The deployed `music-library` Edge Function was updated to infer a supported audio MIME type from the file extension when the browser supplies an empty MIME type. This avoids rejecting valid audio uploads from browsers that do not report a MIME type. The storage object and database row use the inferred type.

## Important limits

This update uses the current `music_tracks` schema and current API fields. BPM, musical key, mood, language, ISRC, featured artists, scheduled releases, per-track separate preview files and bulk Google Drive import need additional schema/API work before they can be stored reliably. Do not add those fields only to the UI without a migration and backend validation.
