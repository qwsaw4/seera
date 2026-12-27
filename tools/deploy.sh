#!/usr/bin/env bash
# One command: gate, assemble the site folder, deploy to Vercel, then prove the paths.
# A commit is not a deployment on this project - this script is the deployment.
#
#   VERCEL_TOKEN=... tools/deploy.sh                # all default paths
#   VERCEL_TOKEN=... tools/deploy.sh /gym/ /film/   # only the paths this change touched
#
# The token is the Vercel access token for the account that owns the seera-deploy
# project (vault entry "Vercel token (Seera)"). It is never written to the repo.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SITE="${SITE_DIR:-/workspace/seera-deploy}"
BASE="https://seera-deploy.vercel.app"
SITE_PARTS="index.html portfolio buy gym clinic store gym-en clinic-en store-en gym-sell demos sites assets img previews gig-img film business"

: "${VERCEL_TOKEN:?set VERCEL_TOKEN (vault entry: Vercel token (Seera))}"

echo "== gate"
node "$ROOT/tools/gate-static.js"
echo "== rendered-string gate per vertical (real rendered text, headless Chrome)"
for v in clinic store gym; do for l in ar en; do node "$ROOT/tools/probe-vertical.mjs" "$v" "$l" || exit 1; done; done

echo "== buy images (the pictures a buyer sees, not the ones we remember)"
python3 "$ROOT/tools/buy-images.py" --site "$ROOT" --allow-orphans | tail -8

echo "== assemble $SITE"
rm -rf "$SITE"; mkdir -p "$SITE"
for part in $SITE_PARTS; do
  [ -e "$ROOT/$part" ] && cp -r "$ROOT/$part" "$SITE/"
done

echo "== stamp (one token for every asset on every page)"
STAMP=$(node "$ROOT/tools/stamp.js" "$SITE")
echo "   stamp $STAMP"

echo "== deploy"
cd "$SITE"
npx --yes vercel@latest deploy --prod --yes --token "$VERCEL_TOKEN" 2>&1 | grep -E "Production|Aliased|Ready|Error" | tail -3

if [ "$#" -gt 0 ]; then PATHS=("$@"); else
  PATHS=(/ /buy/clinic/ /buy/gym/ /buy/store/ /gym/ /clinic/ /store/ /gym-en/ /clinic-en/ /store-en/ /portfolio/ /film/ /demos/demo-dev/)
fi

echo "== verify"
rc=0
for p in "${PATHS[@]}"; do
  out=$(curl -s -o /dev/null -w '%{http_code} %{content_type} %{size_download}' "$BASE$p" || echo "000 - 0")
  echo "  $p -> $out"
  case "$out" in 200*) ;; *) rc=1 ;; esac
done
echo "== assets reachable on the new stamp"
for a in engine.css i18n.js engine.js ui.js; do
  code=$(curl -s -o /dev/null -w '%{http_code}' "$BASE/assets/$a?v=$STAMP")
  echo "  $a -> $code"
  [ "$code" = "200" ] || { echo "ASSET MISSING on $STAMP - a page would render its keys"; exit 1; }
done

echo "== stamp check"
bad=0
for p in "${PATHS[@]}"; do
  toks=$(curl -s "$BASE$p" | grep -o '?v=[0-9a-f]*' | sort -u | tr '\n' ' ')
  case "$toks" in *"$STAMP"*) ;; *) echo "  $p serves $toks, not $STAMP"; bad=1;; esac
  n=$(curl -s "$BASE$p" | grep -o '?v=[0-9a-f]*' | sort -u | wc -l)
  [ "$n" -le 1 ] || { echo "  $p has $n different tokens: $toks"; bad=1; }
done
[ "$bad" -eq 0 ] && echo "STAMP OK $STAMP on every path" || { echo "STAMP MISMATCH - a page carries more than one token"; exit 1; }
[ "$rc" -eq 0 ] && echo "LIVE OK $BASE" || { echo "LIVE FAILED - a path above did not return 200"; exit 1; }
