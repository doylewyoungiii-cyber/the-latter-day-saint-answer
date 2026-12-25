THE LATTER-DAY SAINT ANSWER — VERSION 5.6

Fixes:
- Removes the embedded Church scripture iframe. The Church site blocks embedding; readings now open in a separate tab.
- Sends structured conversation history instead of flattening it into the latest question.
- Retains up to 40 messages in the current browser session and sends up to 20 prior messages with each follow-up.
- Makes Bishop replies shorter and more conversational, especially on follow-up turns.

Install:
1. Replace GitHub Pages index.html with this package's index.html. Leave passages.json and sources.json unchanged.
2. Replace the Cloudflare Worker code with worker.js and deploy.
3. Keep existing bindings and variables unchanged.
4. Check /health for version 5.6.
