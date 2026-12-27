THE LATTER-DAY SAINT ANSWER — VERSION 7.2.1 SCRIPTURE LINK FIX

This is a focused correction to the scripture URL catalog. The earlier catalog used incorrect route patterns for the Bible and Book of Mormon.

FILES TO UPLOAD TO THE ROOT OF YOUR EXISTING GITHUB PAGES REPOSITORY:
- index.html (replace existing)
- passages.json (replace existing with passages-v7.2.1.json; rename it to passages.json)

Do not delete sources.json. Do not replace your Cloudflare Worker for this correction.

The catalog contains 1,582 chapter/section entries across the Old Testament, New Testament, Book of Mormon, Doctrine and Covenants, and Pearl of Great Price. URLs now use the Church's official route abbreviations (for example, Genesis 1: /ot/gen/1; Matthew 1: /nt/matt/1; 1 Nephi 1: /bofm/1-ne/1).

This update has been checked for URL construction and frontend JavaScript syntax. It has not been deployed to or end-to-end tested against your live GitHub Pages site.
