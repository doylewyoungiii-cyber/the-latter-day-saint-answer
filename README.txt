# The Latter-day Saint Answer — Version 7.1

## GitHub Pages update
Replace the repository-root `index.html` with this package's `index.html`. Keep your existing `sources.json` in place. Replace `passages.json` with the included file if it is not already the four-standard-works catalog.

## Cloudflare Worker update
Copy the complete `worker-v7.1.js` file into the existing Worker and Deploy. Keep the existing bindings: `AI`, `RATE_LIMITER`, `ALLOWED_ORIGIN`, `CATALOG_URL`, and `SOURCES_URL`. The Worker health endpoint should report version `7.1`.

## What changed
- Fixed the navigation/chat JavaScript that had been placed outside a script element in 7.0.
- Made the Classroom and Bishop Young chats independently persistent in this browser.
- Added display of returned historical sources beneath Bishop Young's answers.
- Ensured Bishop Young receives the Brigham Young source category from the source catalog when available.
- Corrected the Level 1 default sent by the classroom frontend.

## Important
This is a static GitHub Pages frontend plus a Cloudflare Worker. It has been syntax-checked and statically audited, but it has not been deployed or tested against your live Firebase, Worker, or source catalog. A Brigham Young source card only appears when the existing `sources.json` contains valid `brigham_young` entries.
