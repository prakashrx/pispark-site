#!/bin/sh
# Assemble the site from the current Stable releases: PiSpark's install scripts
# and version, and the Android app's download.
set -eu
cd "$(dirname "$0")"

if [ -n "${GITHUB_TOKEN:-}" ]; then
  set -- --header "Authorization: Bearer $GITHUB_TOKEN"
else
  set --
fi
latest() { curl -fsS --retry 2 "$@" "https://api.github.com/repos/prakashrx/$repo/releases/latest"; }
stable='.tag_name | select(test("^v[0-9]+\\.[0-9]+\\.[0-9]+$"))'

repo=pispark
pispark_tag=$(latest "$@" | jq -er "$stable")
repo=pispark-mobile
android=$(latest "$@")
android_tag=$(printf '%s\n' "$android" | jq -er "$stable")
android_apk=$(printf '%s\n' "$android" | jq -er '[.assets[] | select(.name | endswith(".apk"))] | if length == 1 then .[0].browser_download_url else error("expected one APK") end')

rm -rf _site
mkdir _site
cp -R site.css install.js assets _site/
sed -e "s|{{pispark_tag}}|$pispark_tag|g" \
    -e "s|{{android_tag}}|$android_tag|g" \
    -e "s|{{android_apk}}|$android_apk|g" index.html > _site/index.html
touch _site/.nojekyll
scripts="https://raw.githubusercontent.com/prakashrx/pispark/$pispark_tag/install"
curl -fsSL --retry 2 "$scripts/install.sh" -o _site/install
curl -fsSL --retry 2 "$scripts/install.ps1" -o _site/install.ps1
