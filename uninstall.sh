#!/usr/bin/env sh
set -eu

DST="${HOME}/.gemini/config/plugins/dino-runner"

if [ -d "${DST}" ]; then
  echo "Removing ${DST} ..."
  rm -rf "${DST}"
  echo "Uninstalled Antigravity Dino Runner."
else
  echo "Plugin directory not found: ${DST}"
fi
