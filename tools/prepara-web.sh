#!/bin/bash
# Uso: tools/prepara-web.sh <destinazione> [--keep-csp]
set -euo pipefail
case "$1" in /*) D="$1";; *) D="$PWD/$1";; esac   # percorso assoluto, calcolato PRIMA di cambiare cartella
cd "$(dirname "$0")/.."
case "$(basename "$D")" in .|..|"") echo "Destinazione non valida"; exit 1;; esac
[ "$D" != "$PWD" ] && [ "$D" != "/" ] || { echo "Destinazione non valida"; exit 1; }
rm -rf "$D"; mkdir -p "$D"
for f in web/*; do cp -R "$f" "$D/"; done
if [ "${2:-}" != "--keep-csp" ]; then
  grep -v 'http-equiv="Content-Security-Policy"' web/index.html > "$D/index.html"
fi
