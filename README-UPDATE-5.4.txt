THE LATTER-DAY SAINT ANSWER — UPDATE 5.4

This update improves the Bishop's Office conversation and reading workflow.

WHAT CHANGED
- The Bishop is instructed to answer the newest point directly, engage the strongest version of the user's argument, distinguish scripture wording from historical practice and current policy, and avoid repeating generic reassurance.
- Follow-up turns are sent to the Worker as structured conversation history, not flattened into one long question.
- The current conversation is restored after a page refresh in the same browser tab using sessionStorage. Up to 40 messages are retained in that tab; the most recent 16 messages are supplied to the AI on the next turn.
- Scripture cards identify a primary reading and provide a specific question to consider while reading.
- Word of Wisdom questions prioritize Doctrine and Covenants 89 in the scripture shortlist.
- The existing official Church reading panel and external-page fallback are retained.

INSTALLATION — TWO FILES, TWO PLACES

1. GITHUB PAGES
- Open the existing GitHub repository for The Latter-day Saint Answer.
- Replace only the root file named index.html with the index.html from this package.
- Commit the change to the main branch and wait for GitHub Pages to publish.
- Do not replace or delete passages.json or sources.json; they remain unchanged.

2. CLOUDFLARE WORKER
- Open the existing latter-day-saint-answer Worker.
- Replace all Worker code with worker.js from this package.
- Deploy.
- Keep the existing AI and RATE_LIMITER bindings and the existing ALLOWED_ORIGIN, CATALOG_URL, and SOURCES_URL variables unchanged.
- The model remains @cf/meta/llama-3.1-8b-instruct-fast.

TEST
- Open the GitHub Pages app and start a new Bishop's Office conversation.
- Ask about the Word of Wisdom, then follow up with a textual or historical objection.
- The second answer should address the objection directly, preserve the earlier context, and assign a primary reading such as Doctrine and Covenants 89 with a reading question.
- Use “Read this passage together” to open the official Church page in the reading panel. If embedding is blocked, use “Open official page.”

LIMITATIONS / TRANSPARENCY
- Conversation memory is local to the current browser tab. It is not account-synced and is cleared when the user starts a new conversation or clears the tab session.
- The AI receives a scripture reference/topic index, not the full scripture text. It must not claim to quote or have read full passages. The user reads the actual text through the official Church page in the reading panel or external link.
- The non-scriptural source catalog remains metadata and links, not full source text.
- This is an independent educational simulation, not an actual bishop or Church authority.
