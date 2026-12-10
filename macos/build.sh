#!/bin/bash
# Costruisce Rateall.app (universale: Intel + Apple Silicon) e lo comprime in dist/Rateall-macOS.zip
# Uso:  macos/build.sh [versione]        es.  macos/build.sh 1.0.0
set -euo pipefail
cd "$(dirname "$0")/.."
VERSION="${1:-1.0.0}"
OUT="$PWD/dist"; APP="$OUT/Rateall.app"
rm -rf "$OUT"; mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources/web"

echo "1/5 Pagine web"
for f in web/*; do cp -R "$f" "$APP/Contents/Resources/web/"; done
# l'app carica solo i propri file locali: tolgo la CSP pensata per il sito
grep -v 'http-equiv="Content-Security-Policy"' web/index.html > "$APP/Contents/Resources/web/index.html"

echo "2/5 Compilazione (Apple Silicon + Intel)"
swiftc -O -target arm64-apple-macos12.0 -o "$OUT/Rateall-arm64" macos/main.swift
if swiftc -O -target x86_64-apple-macos12.0 -o "$OUT/Rateall-x86_64" macos/main.swift 2>/dev/null; then
  lipo -create -output "$APP/Contents/MacOS/Rateall" "$OUT/Rateall-arm64" "$OUT/Rateall-x86_64"
else
  echo "   (la parte Intel non si compila con i soli Strumenti da riga di comando: costruisco solo per Apple Silicon.)"
  echo "   (Con Xcode installato, o su GitHub Actions, l'app diventa universale.)"
  cp "$OUT/Rateall-arm64" "$APP/Contents/MacOS/Rateall"
fi
rm -f "$OUT/Rateall-arm64" "$OUT/Rateall-x86_64"

echo "3/5 Icona"
IS="$OUT/AppIcon.iconset"; mkdir "$IS"
for s in 16 32 128 256 512; do
  sips -z $s $s macos/AppIcon-1024.png --out "$IS/icon_${s}x${s}.png" >/dev/null
  sips -z $((s*2)) $((s*2)) macos/AppIcon-1024.png --out "$IS/icon_${s}x${s}@2x.png" >/dev/null
done
iconutil -c icns "$IS" -o "$APP/Contents/Resources/AppIcon.icns"; rm -rf "$IS"

echo "4/5 Info e firma"
sed "s/__VERSION__/$VERSION/g" macos/Info.plist > "$APP/Contents/Info.plist"
xattr -cr "$APP"
codesign --force --deep --sign - "$APP"        # firma "ad hoc": non è la notarizzazione Apple

echo "5/5 Archivio"
(cd "$OUT" && ditto -c -k --keepParent Rateall.app Rateall-macOS.zip)
echo "Fatto: $OUT/Rateall-macOS.zip"
