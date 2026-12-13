#!/bin/sh
# Assembles the site in _site: the page, and PiSpark's install scripts from its main branch,
# so `curl -fsSL pispark.dev/install | sh` and `irm pispark.dev/install.ps1 | iex` stay current.
set -eu
cd "$(dirname "$0")"
rm -rf _site
mkdir _site
cp -R index.html site.css install.js assets CNAME _site/
touch _site/.nojekyll
scripts=https://raw.githubusercontent.com/prakashrx/pispark/main/install
curl -fsSL "$scripts/install.sh" -o _site/install
curl -fsSL "$scripts/install.ps1" -o _site/install.ps1
