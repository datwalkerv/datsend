#!/bin/sh
# Builds the site into dist/. SIGNAL_URL is the signaling server's public address.
set -eu
cd "$(dirname "$0")"
: "${SIGNAL_URL:=http://localhost:8080}"
if [ -d /opt/homebrew/opt/llvm ]; then
  : "${BLOOD_CC:=/opt/homebrew/opt/llvm/bin/clang}" "${BLOOD_WASM_LD:=/opt/homebrew/opt/lld/bin/wasm-ld}"
  export BLOOD_CC BLOOD_WASM_LD
fi
mkdir -p dist
cp web/static/* dist/
for f in index.html vercel.json; do sed "s|__SIGNAL_URL__|$SIGNAL_URL|g" "web/static/$f" > "dist/$f"; done
blood build datsend --emit cdylib --target wasm32-unknown-unknown --opt z -o dist/app.wasm
