#!/bin/sh
# Downloads Loom's recorder (@loomhq/record-sdk) and packs it into cozeeclaw/loom/ for Cozeeclaw's Loom button.
# Loom's recorder is Loom's own software under Loom's SDK agreement, so it is not shipped with Cozeeclaw: this fetches it for you
# from npm. You need Node.js (node and npx). Run once:   sh tools/get-loom.sh
set -e
cd "$(dirname "$0")/.."
OUT="$PWD/cozeeclaw/loom"
TMP="$(mktemp -d)"
cd "$TMP"
echo "Getting Loom's recorder…"
npm init -y >/dev/null 2>&1
npm install --silent --no-audit --no-fund @loomhq/record-sdk@4.14.5 esbuild@0.24.0 >/dev/null
printf "export { createInstance } from '@loomhq/record-sdk';\nexport { isSupported } from '@loomhq/record-sdk/is-supported';\n" > entry.js
npx --no-install esbuild entry.js --bundle --format=esm --minify --log-level=error --outfile="$OUT/loom-sdk.js"
rm -rf "$TMP"
echo "Done: Cozeeclaw's Loom button can record now."
