DJ SHAGGY Music Library homepage update

Changes:
- Homepage now shows top-level published Music Library folders as playlist cards.
- Homepage no longer requests or renders the legacy bestseller/featured product grids; individual track/product cards with Add to Cart are not shown in those homepage slots.
- Music Library folder navigation loads child folders first and defers track queries until the deepest folder level (library -> album -> folder -> tracks).
- Public preview audio is hidden behind the custom preview button, uses preload=none, blocks the browser context menu, and disables native download/playback-rate controls.
- Admin audio preview controls also request no-download/no-playback-rate controls and suppress the media context menu.

Notes:
- This only removes the browser's normal media download affordance. It cannot prevent a technically capable visitor from capturing audio that their browser is allowed to play.
- Build verification was attempted with npm ci but dependency installation timed out in this environment. Run `npm ci` and `npm run build` locally before publishing the `dist` folder.
