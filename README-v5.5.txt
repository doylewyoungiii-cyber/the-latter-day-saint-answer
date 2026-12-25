THE LATTER-DAY SAINT ANSWER — VERSION 5.5

This update contains two files:
- index-v5.5.html: replace index.html in the root of the existing GitHub Pages repository with this file, renamed index.html.
- worker-v5.5.js: replace the entire code in the existing Cloudflare Worker with this file, then Deploy.

Do not change Cloudflare bindings or variables. Keep the existing AI model and these names:
AI, RATE_LIMITER, ALLOWED_ORIGIN, CATALOG_URL, SOURCES_URL.
Do not replace passages.json or sources.json.

What changed:
- Sends follow-up turns as structured conversation history instead of flattening them into the current question.
- Keeps up to 40 turns in the active browser conversation and sends the latest 20 to the Worker.
- Worker accepts a substantive plain-text model answer if the fast model fails to return valid JSON, rather than rejecting the whole turn.
- Invalid or missing model citations no longer discard the answer; the Worker attaches a clearly labelled primary reading selected from the approved reference index.
- Adds a diagnostic code to Worker errors and displays it in the app.
- Health endpoint reports version 5.5.

The scripture and source catalogs remain metadata/reference indexes, not full-text corpora. The reading panel opens the official Church page.

Local checks: JavaScript syntax checks passed for the Worker and extracted frontend script. These checks do not prove live Cloudflare AI output; deploy and test the actual site after replacing both files.
