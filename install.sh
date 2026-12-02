#!/usr/bin/env sh
set -eu

SRC="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
DST="${HOME}/.gemini/config/plugins/dino-runner"

echo "Installing Antigravity Dino Runner to ${DST} ..."
mkdir -p "${DST}/assets" "${DST}/sidecars/dino_runner"

cp "${SRC}/plugin.json" "${DST}/plugin.json"
cp "${SRC}/README.md" "${DST}/README.md"
cp "${SRC}/assets/logo.svg" "${DST}/assets/logo.svg"
cp "${SRC}/sidecars/dino_runner/"*.json "${DST}/sidecars/dino_runner/"
cp "${SRC}/sidecars/dino_runner/"*.mjs "${DST}/sidecars/dino_runner/"

echo "Done! Antigravity will automatically discover and load dino-runner."
