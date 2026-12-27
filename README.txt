# The Latter-day Saint Answer — v7.0

## GitHub Pages files
Upload/replace these files in the repository root:
- index.html (use index-v7.0.html renamed to index.html)
- passages.json
- keep sources.json unchanged

## Cloudflare Worker
Paste worker-v7.0.js into the existing Worker and Deploy. Keep existing bindings: AI, RATE_LIMITER, ALLOWED_ORIGIN, CATALOG_URL, SOURCES_URL. CATALOG_URL should point to the GitHub Pages passages.json URL. SOURCES_URL should continue to point to your existing sources.json.

The frontend preserves the Firebase project configuration and sign-in flow from v5.14. The new historical chatbot is clearly labeled as an AI historical interpretation, not Brigham Young himself.

Note: Scripture links open official Church pages. The index covers the four standard works and chapter/section navigation; it does not reproduce copyrighted scripture text.
