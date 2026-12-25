THE LATTER-DAY SAINT ANSWER — VERSION 5 (READING ROOM + OFFICIAL SOURCE FINDER)

WHAT THIS UPDATE ADDS
- Scripture references returned by the Bishop now have a “Read together here” action. It opens the official Church scripture page in an in-app reading panel, with a direct official-page fallback. Some browsers or Church-site security headers may prevent embedding; if so, use “Open official scripture site.”
- Scripture index results also have the in-app reading action.
- An official Church website search launcher for public scriptures, conference talks, manuals, and other resources. This uses the Church's public search page; it is not an unofficial scrape or a claim of exhaustive access.
- General Conference source cards include a search link to the official General Conference YouTube channel. This finds candidates by speaker/title; it does not fabricate a video ID or guarantee a matching video exists.
- The source categories remain separate: scripture, General Conference, Brigham Young / Restoration History, Mitt Romney / Public Example, and Bishop's Analysis.

FILES
Publish these three files at the root of the existing GitHub Pages repository:
1. index.html (this version)
2. passages.json (your existing 1,584-entry scripture reference index; unchanged)
3. sources.json (curated source metadata; included)

CLOUDFLARE WORKER
Replace only the code in the existing Latter-day Saint Answer Worker with worker.js. Do not touch SISU or other Workers. Keep the existing AI binding named AI and rate-limit binding named RATE_LIMITER. Keep these variables:
ALLOWED_ORIGIN = https://doylewyoungiii-cyber.github.io
CATALOG_URL = https://doylewyoungiii-cyber.github.io/the-latter-day-saint-answer/passages.json
SOURCES_URL = https://doylewyoungiii-cyber.github.io/the-latter-day-saint-answer/sources.json
If SOURCES_URL is already present from v4, leave it as is. If not, add it as a plain-text variable. No API key is needed. Model remains @cf/meta/llama-3.1-8b-instruct-fast.

SAFE DEPLOYMENT ORDER
1. Download and unzip this package.
2. In GitHub, replace index.html and add/replace sources.json. Do not delete passages.json. Commit to main.
3. Wait for Pages to publish. Open the site's /passages.json and /sources.json URLs to confirm each returns JSON, not a 404.
4. Test the public site: ask the Bishop for a scripture; press “Read together here”; check the official page appears or use the fallback link. Search a topic in “Find more from the Church.” Test a conference source's YouTube link.
5. Only after the GitHub files work, update the Worker code. Confirm AI and RATE_LIMITER bindings remain attached and the three variables above are correct, then deploy.
6. Test Bishop's Office and Classroom end-to-end: normal counsel, lesson, assessment, crisis route, and invalid-origin rejection.

IMPORTANT LIMITATIONS
- The scripture index is references and metadata, not a full-text corpus. Scripture text is loaded from the official Church site in the reading panel; embedding may be blocked by the site/browser. The external official-page link is the fallback.
- The Church source finder opens the official public search page; it does not scrape or ingest the full Church website into the AI.
- Conference YouTube links search the official channel for a talk; the user should confirm the result. We do not invent video IDs.
- The curated non-scriptural source catalog contains 14 entries and is not exhaustive.
- Course progress and responses remain in local browser storage on that device.
- This is independent and unofficial, not affiliated with or endorsed by the Church, and not an actual bishop or ecclesiastical evaluation.
- Do not share publicly until the smoke tests pass and Cloudflare usage limits are set. Origin checks and rate limiting are abuse controls, not user authentication.


Version 5.1 repair: failed conversation requests now restore the user's message in the input box so it is not lost. The Worker and website must be deployed as a matching pair.
