# pispark.dev

The landing page for [PiSpark](https://github.com/prakashrx/pispark). Plain HTML, CSS and a little JavaScript, and the guide rendered from PiSpark's Markdown.

- `index.html`, `site.css`, `site.js`: the page. `parts/`: the header and footer every page shares, and the guide's page template; `docs.css`: the guide's layout.
- `assets/`: the mark, the Inter font (OFL, see `assets/fonts/LICENSE-inter.txt`), the closing photo and the product pictures in `assets/shots/`.
- `build.mjs` (`npm run build`): puts the site in `_site/` from the current Stable release: its version on the page, both install scripts at `/install` and `/install.ps1`, and the guide in PiSpark's `docs/guide` at `/docs/`. `PISPARK_SOURCE=<a pispark checkout> npm run build` previews a guide that isn't released yet.
- `.github/workflows/pages.yml`: publishes on pushes to `main`, every six hours to pick up new Stable releases, or on demand from the Pages workflow.

Preview: `npm ci && npm run build && python3 -m http.server -d _site 8080`.

The designs were approved in the design repo (`mockups/landing`, `mockups/docs`).
