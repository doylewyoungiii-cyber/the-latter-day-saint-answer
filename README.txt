THE LAMP AND THE RECORD — RELEASE 8.1

FILES
1. index.html — replace the existing GitHub Pages index.html.
2. sources.json — replace the existing sources.json.
3. worker.js — replace the code in the existing Cloudflare Worker.
4. passages.json — KEEP the existing file unchanged. This release continues to use its 1,584-entry chapter/section reference index.

GITHUB PAGES
- In the repository root, replace index.html and sources.json with these files.
- Do not delete or replace passages.json.
- Commit the changes to the main branch and wait for GitHub Pages to publish.
- Confirm the public site title says The Lamp and the Record.
- Confirm /sources.json returns JSON and has version 8.1 with 30 entries.

CLOUDFLARE WORKER
- Open the existing Worker named latter-day-saint-answer.
- Replace all code with worker.js and deploy.
- Keep the existing AI binding named AI.
- Keep the existing RATE_LIMITER binding.
- Keep these variables exactly:
  ALLOWED_ORIGIN = https://doylewyoungiii-cyber.github.io
  CATALOG_URL = https://doylewyoungiii-cyber.github.io/the-latter-day-saint-answer/passages.json
  SOURCES_URL = https://doylewyoungiii-cyber.github.io/the-latter-day-saint-answer/sources.json
- If OPENAI_MODEL exists, remove it or set it to @cf/google/gemma-4-26b-a4b-it.

VERIFY
Open https://latter-day-saint-answer.doylewyoungiii.workers.dev/health
Expected: version 8.1, model @cf/google/gemma-4-26b-a4b-it, and the eight task routes.

NOTES
- Firebase configuration and auth flow are preserved from the supplied v8.0 frontend.
- Scripture catalog is metadata/reference index only, not full-text scripture retrieval.
- The historical catalog distinguishes primary documents, reported discourses, and secondary scholarship. Brigham Young's reported discourses must not be described as autograph writings.
- This package has local syntax and mocked Worker route/catalog tests. It has not been deployed to GitHub Pages or Cloudflare, and live end-to-end inference has not been tested.
