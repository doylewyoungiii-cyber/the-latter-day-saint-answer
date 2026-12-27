The Latter-day Saint Answer — Version 7.1.1 hotfix

Replace the repository-root index.html with this package's index.html. Keep sources.json and existing Firebase configuration. This hotfix fixes the Version 7.1 frontend defect where the navigation and chatbot JavaScript was outside a script element and displayed as visible text instead of executing.

The Cloudflare Worker does not need to be changed for this specific frontend hotfix. After GitHub Pages publishes, hard-refresh the site. Then test each navigation destination and chat. This is a local code correction; live GitHub Pages deployment has not been performed or verified.
