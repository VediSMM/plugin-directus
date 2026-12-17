#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DIST_DIR="$ROOT/dist"

required_files=(
  "package.json"
  "src/module/index.mjs"
  "src/module/TrackingSettings.mjs"
  "src/endpoint.js"
  "src/services/submission-service.js"
  "docs/en/guide.md"
  "docs/ru/guide.md"
  "marketplace/en/listing.md"
  "marketplace/ru/listing.md"
  "docker-compose.yml"
  "tests/fake-api/router.php"
  "tests/smoke.sh"
  ".github/workflows/ci.yml"
)

fail() {
  printf 'package check failed: %s\n' "$1" >&2
  exit 1
}

for file in "${required_files[@]}"; do
  [[ -f "$ROOT/$file" ]] || fail "missing $file"
done

grep -q '"name": "@vedismm/directus-extension-vedismm"' "$ROOT/package.json" || fail "npm package name missing"
grep -q 'Directus Marketplace' "$ROOT/docs/en/guide.md" || fail "English guide misses marketplace link"
grep -q 'VediSMM account' "$ROOT/marketplace/en/listing.md" || fail "listing misses external account disclosure"

mkdir -p "$DIST_DIR"
rm -f "$DIST_DIR"/*.tgz
(
  cd "$ROOT"
  npm run build >/dev/null
  NPM_CONFIG_CACHE="$ROOT/.npm-cache" npm pack --pack-destination "$DIST_DIR" >/dev/null
)

archive="$(find "$DIST_DIR" -maxdepth 1 -name '*.tgz' -print -quit)"
[[ -n "$archive" ]] || fail "npm pack did not produce a tarball"
entries="$(tar -tzf "$archive")"
[[ "$entries" == *"package/dist/api.js"* ]] || fail "archive misses bundled API endpoint"
[[ "$entries" == *"package/dist/app.js"* ]] || fail "archive misses bundled admin module"
for guide in ru en; do
  [[ "$entries" == *"package/docs/$guide/guide.md"* ]] || fail "archive misses $guide guide"
done
if grep -Eq '(^|/)(tests|node_modules|[.]env|[.]git|[.]npm-cache)(/|$)|[.]tgz$' <<<"$entries"; then
  fail "archive contains development or private files"
fi
tar -xOf "$archive" package/dist/api.js | grep -q 'vedismm_permission_denied' || fail "API bundle misses permission guard"
tar -xOf "$archive" package/dist/app.js | grep -q 'vedismm-add-source' || fail "app bundle misses tracking controls"
tar -xOf "$archive" package/dist/app.js | grep -q 'vedismm-settings' || fail "app bundle misses module registration"
if tar -xOf "$archive" package/dist/api.js package/dist/app.js | grep -Eq 'configured-token|/Users/|/home/'; then
  fail "bundle leaks a token fixture or local path"
fi

printf 'Built %s\n' "$archive"
