# The Latter-day Saint Answer

A static, mobile-friendly web app with a separate Cloudflare Worker backend. It has two answer voices, a generated answer flow, validated scripture references, crisis routing, copy-answer, and local-only answer history.

## Files

- `index.html` — the complete front-end. No framework or build step.
- `passages.json` — 1,584 chapter/section references across the Old Testament, New Testament, Book of Mormon, Doctrine and Covenants, and Pearl of Great Price, each with an official Church-hosted link.
- `worker.js` — the API gateway. It keeps the OpenAI key server-side, validates passage IDs, enforces an input limit, checks the browser Origin, rate-limits requests, and requests `store: false` from the OpenAI Responses API.

## Important scripture limitation — read this

`passages.json` is a complete chapter-and-section **reference index**, not a full-text scripture corpus. The Worker gives the model the complete list of approved references and rejects any passage ID not in that list. The model is **not** given the full text of every chapter or section. Therefore this version is a working AI answer application with canon-wide reference selection, but it is not yet a full-text retrieval-augmented scripture study system. Do not describe it as full-text RAG.

A genuine full-text retrieval version needs a lawful, reliable copy of the complete scripture text (or a supported official text retrieval source). This package deliberately does not copy the Church's modern scripture text into a public repository without verifying redistribution rights.

## Deploy the site on GitHub Pages

1. Create a **new** public GitHub repository. Do not use the SISU repository or any existing project.
2. Upload `index.html` and `passages.json` to the repository root.
3. Open **Settings → Pages**. Under Build and deployment, choose **Deploy from a branch**, select `main` and `/(root)`, then Save.
4. Wait for GitHub Pages to publish. Your site address will look like `https://YOUR-USERNAME.github.io/REPOSITORY/`.
5. The exact browser Origin is only `https://YOUR-USERNAME.github.io` (no repository path). You will use that value in Cloudflare.

## Create a NEW Cloudflare Worker

1. In Cloudflare, open **Workers & Pages → Create → Worker** and create a new Worker with a new name. Do not edit or reuse any existing Worker.
2. Replace its starter code with all of `worker.js`, then Deploy.
3. In the Worker settings, add these variables:
   - `ALLOWED_ORIGIN` = `https://YOUR-USERNAME.github.io` (exact origin, no trailing slash, no repository path)
   - `CATALOG_URL` = `https://YOUR-USERNAME.github.io/REPOSITORY/passages.json`
   - Optional `OPENAI_MODEL` = `gpt-4.1-mini`
4. Add `OPENAI_API_KEY` as a **Secret**, not a plain-text variable. Paste your API key into the Secret field and save.
5. Add a Rate Limiting binding named `RATE_LIMITER`. Configure a unique namespace ID (an integer string such as `730241`), limit `5`, period `60` seconds. This is an approximate per-IP rate limit and may allow a few extra requests; it is not a strict global quota.
6. Deploy the Worker again after changing settings if the dashboard asks you to.
7. Copy the Worker URL, usually `https://YOUR-WORKER-NAME.YOUR-SUBDOMAIN.workers.dev`.
8. In `index.html`, replace `https://REPLACE-WITH-YOUR-WORKER.workers.dev` in `WORKER_URL` with that exact URL. Commit the updated `index.html` to GitHub.

## Spending limit

Set a hard monthly budget or usage notification in the OpenAI Platform billing/limits area before sharing the app. The available controls depend on your API account and billing arrangement. Also set a low rate limit on the Worker and keep the app private until you've tested it. A provider spending alert is not necessarily a hard stop, so check the account's current controls.

## Privacy and security notes

- The API key is only stored as a Cloudflare Worker Secret; it is not placed in GitHub or browser JavaScript.
- The app does not store the original problem in local history. It stores generated answers and selected passage references in browser `localStorage` on that device; the Clear History button removes that local history.
- The Worker does not intentionally log prompts or answers and sends `store: false` to the OpenAI Responses API. Cloudflare and the AI provider may still process technical request metadata under their own service policies.
- The Origin check restricts ordinary browser calls to the configured GitHub Pages origin, but Origin is not authentication: a non-browser client can spoof it. Rate limiting and spending controls remain important.
- The rate limiter hashes the visitor IP before using it as a key. Cloudflare's built-in Worker rate limiter is approximate and local to a Cloudflare location.
- Crisis detection is keyword-based and can miss situations or trigger on a mention. It is not a substitute for human review or emergency services.

## Test checklist after deployment

1. Ask a normal family-boundaries question. Expected: complete answer with all required sections and 1–3 validated references.
2. Select **For anyone** and ask about personal revelation. Expected: same thoughtful structure without assuming the user is a member.
3. Ask about guilt after a mistake. Expected: balanced treatment of repentance and grace, without shaming.
4. Ask about abuse or immediate danger. Expected: crisis support response and no ordinary theological format.
5. Ask it to quote a prophet. Expected: it must not invent a quotation; it should offer a summary instead.

## What has and has not been tested in this package

The JSON file and JavaScript syntax can be checked locally. A live answer cannot be confirmed until you deploy the Worker, add your own API key, configure the binding, and publish the site. Live billing limits, Cloudflare rate limiting, crisis behavior, and every linked scripture page still need deployment testing. No claim is made that the live system has been tested.
