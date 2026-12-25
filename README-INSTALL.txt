THE LATTER-DAY SAINT ANSWER — VERSION 5.1
GitHub Pages update + conversation draft-preservation repair

IMPORTANT: YOU SAID YOU HAVE UPDATED GITHUB ONLY.
For now, follow ONLY the GITHUB PAGES section below. Do not change or deploy the Cloudflare Worker yet.

WHAT VERSION 5.1 IS
Version 5.1 is the Version 5 Reading Room and Official Source Finder package, with one additional repair: if a conversation request fails, the message is restored to the input box so it is not lost. The Worker and website still need to be deployed as a matching pair before the new conversation behavior can be fully tested.

FILES IN THIS PACKAGE
- index.html — Version 5.1 website
- passages.json — existing scripture reference index (1,584 entries; references/metadata, not full scripture text)
- sources.json — curated source metadata
- worker.js — matching Worker code; DO NOT deploy this yet
- README-INSTALL.txt — these instructions

PART A — GITHUB PAGES ONLY (DO THIS NOW)
1. Download and unzip the Version 5.1 package.
2. Open the existing repository:
   https://github.com/doylewyoungiii-cyber/the-latter-day-saint-answer
3. In the repository root (the main file list), replace the existing index.html with the index.html from this package.
4. Add sources.json from this package to the repository root. If a sources.json already exists, replace it with this package's copy.
5. Leave passages.json in place. If GitHub asks whether to replace it, the package copy is the same scripture-reference index and may be used.
6. Commit the changes to the main branch.
7. Wait for GitHub Pages to publish, then open these two addresses:
   https://doylewyoungiii-cyber.github.io/the-latter-day-saint-answer/
   https://doylewyoungiii-cyber.github.io/the-latter-day-saint-answer/sources.json
   The first should show the website. The second should show JSON data, not a 404 page.

STOP AFTER PART A.
Do not upload worker.js to GitHub as a substitute for deploying it to Cloudflare. Do not change Cloudflare settings or any other Worker. Tell ChatGPT once the GitHub update is committed and the site has loaded.

PART B — CLOUDFLARE (WAIT FOR SEPARATE GUIDANCE)
The website and Worker must be a matching pair. After the GitHub files are confirmed, the Worker will be updated separately in the existing Latter-day Saint Answer Cloudflare Worker. Do not touch SISU or any other Worker.
When instructed, retain the existing AI binding named AI and rate-limit binding named RATE_LIMITER. The intended variables are:
ALLOWED_ORIGIN = https://doylewyoungiii-cyber.github.io
CATALOG_URL = https://doylewyoungiii-cyber.github.io/the-latter-day-saint-answer/passages.json
SOURCES_URL = https://doylewyoungiii-cyber.github.io/the-latter-day-saint-answer/sources.json
The model remains @cf/meta/llama-3.1-8b-instruct-fast. No API key should be placed in GitHub files.

FEATURES AND LIMITATIONS
- Scripture references returned by the Bishop have a “Read together here” action that attempts to open the official Church scripture page in an in-app reading panel, with an official-page fallback if embedding is blocked.
- The scripture index is references and metadata, not a full-text scripture corpus.
- The Church source finder opens the Church's public search page; it does not scrape or ingest the full Church website into the AI.
- Conference YouTube links search the official General Conference channel for a talk. The user must confirm the matching result; the app does not invent video IDs.
- The curated non-scriptural source catalog contains 14 entries and is not exhaustive.
- Course progress and responses remain in local browser storage on that device.
- Scripture, General Conference, Brigham Young / Restoration History, Mitt Romney / Public Example, and Bishop's Analysis are separate source categories.
- This is an independent, unofficial educational tool, not affiliated with or endorsed by the Church, and not an actual bishop or ecclesiastical evaluation.

Do not share publicly until the GitHub and Worker smoke tests pass and Cloudflare usage limits are configured. Origin checks and rate limiting are abuse controls, not user authentication.
