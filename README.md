# hollyrobinson

Holly Robinson's real estate site. Plain HTML, CSS and JavaScript with no build step. Pushing to `main` deploys it to GitHub Pages.

- `index.html`, `buy.html`, `sell.html`, `homes.html`: the pages. `404.html` shows for dead links.
- `assets/listings.js`: every home on the site. Add a home here and the counts, totals, areas and cards update everywhere.
- `assets/site.css`, `assets/site.js`: styles and behavior.

Things to keep current by hand:

- Reviews are in the `#reviews` section of `index.html`. Quote them word for word and link to where they were posted.
- State down payment help on `buy.html` comes from heretohome.org (checked December 2026).
- Excise tax brackets on `sell.html` are in `site.js` (from dor.wa.gov, for sales from January 1, 2027). The state adjusts them every four years.

To preview, run `python3 -m http.server` in this folder and open http://localhost:8000.
