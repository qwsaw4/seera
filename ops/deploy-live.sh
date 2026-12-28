#!/usr/bin/env bash
# NOT THE DEPLOYMENT. Use tools/deploy.sh - that is the deployment, and it assembles the
# site from SITE_PARTS, which includes designs, buy and vercel.json (not menu: the QR
# page stays canonical on github.io and vercel.json sends /menu/mazaj there).
#
# This script was the one-shot deploy used on the night of 27-28 Dec. It is kept because
# people look for it by name, and it is kept with its defects on show rather than deleted:
#   1. it starts with `git reset --hard origin/main`, so it discards any local commits
#      that have not been pushed yet - a deploy script that can delete the work it is
#      deploying;
#   2. its part list omits designs, menu and vercel.json, so /designs/ and the QR
#      redirect were 404 on the Vercel host for as long as this script was the deploy.
# Do not run it. If you need what it did (pull, merge demo-seed, regenerate the demos,
# stamp, push, assemble, deploy), run tools/deploy.sh and let it do the last four.
# One shot: main fast-forwards to demo-seed, deploy, then prove the stamp on the host.
set -euo pipefail
cd /workspace/seera-clean
git checkout -q main
git fetch -q origin
git reset --hard -q origin/main
git merge --no-edit demo-seed
python3 tools/gen_apps.py >/dev/null
STAMP=$(node tools/stamp.js .)
node tools/gate-static.js | tail -1
git add -A
git commit -q -m "merge demo-seed: the demo repairs itself, opens its drawer before the day's first sale, and carries a year in both trades" || true
TOKEN=$(cat /home/sandbox/.vault/github-token-qwsaw4-647482/password)
git push "https://qwsaw4:${TOKEN}@github.com/qwsaw4/seera.git" HEAD:main
SITE=/workspace/seera-deploy
rm -rf "$SITE"; mkdir -p "$SITE"
for part in index.html portfolio buy gym clinic store gym-en clinic-en store-en gym-sell demos sites assets img previews gig-img film business; do
  [ -e "$part" ] && cp -r "$part" "$SITE/"
done
node tools/stamp.js "$SITE" >/dev/null
cd "$SITE"
VERCEL_TOKEN=$(cat /home/sandbox/.vault/vercel-token-seera-890ca1/password)
npx --yes vercel@latest deploy --prod --yes --token "$VERCEL_TOKEN" 2>&1 | grep -E "Aliased|Ready|Error" | tail -2
echo "STAMP $STAMP"
