# pispark.dev

The landing page for [PiSpark](https://github.com/prakashrx/pispark). Plain HTML, CSS and a little JavaScript; no build tools.

- `index.html`, `site.css`, `install.js`: the page.
- `assets/`: the mark, the Inter font (OFL, see `assets/fonts/LICENSE-inter.txt`), the closing photo and the product pictures in `assets/shots/`.
- `build.sh`: puts the site in `_site/`, with both install scripts from the current Stable release at `/install` and `/install.ps1`.
- `.github/workflows/pages.yml`: publishes on pushes to `main`, every six hours to pick up new Stable releases, or on demand from the Pages workflow.

Preview (requires `curl` and `jq`): `./build.sh && python3 -m http.server -d _site 8080`.

The design was approved in the design repo (`mockups/landing`).
