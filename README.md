# pispark.dev

The landing page for [PiSpark](https://github.com/prakashrx/pispark). Plain HTML, CSS and a little JavaScript; no build tools.

- `index.html`, `site.css`, `install.js`: the page.
- `assets/`: the mark, the Inter font (OFL, see `assets/fonts/LICENSE-inter.txt`), the closing photo and the product pictures in `assets/shots/`.
- `build.sh`: puts the site in `_site/`, with PiSpark's install scripts from its main branch at `/install` and `/install.ps1`.
- `.github/workflows/pages.yml`: runs `build.sh` and publishes to GitHub Pages on every push to `main`, and every six hours to pick up install script changes.

Preview: `./build.sh && python3 -m http.server -d _site 8080`.

The design was approved in the design repo (`mockups/landing`).
