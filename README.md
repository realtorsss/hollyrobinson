# hollyrobinson

Holly Robinson's real estate site. Plain HTML, CSS and JavaScript with no build step. Pushing to `main` deploys it to GitHub Pages.

- `index.html`, `homes.html`: the two pages
- `assets/listings.js`: every home shown on the site. Edit this to add a home or mark one sold.
- `assets/site.css`, `assets/site.js`: styles and behavior. The closed-sales totals are worked out from `listings.js`.

To preview, run `python3 -m http.server` in this folder and open http://localhost:8000.
