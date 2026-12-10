#!/bin/bash
# Uso: tools/prepara-web.sh <destinazione> [--keep-csp]
set -euo pipefail
cd "$(dirname "$0")/.."
D="$1"; rm -rf "$D"; mkdir -p "$D"
for f in web/*; do cp -R "$f" "$D/"; done
if [ "${2:-}" != "--keep-csp" ]; then
  grep -v 'http-equiv="Content-Security-Policy"' web/index.html > "$D/index.html"
fi
