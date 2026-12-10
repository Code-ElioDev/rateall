#!/bin/bash
# Prepara il progetto Android (Capacitor) a partire da web/. Uso: android-app/prepara.sh [versione] [codice-versione]
# Poi:  cd android-app/android && ./gradlew assembleDebug     (APK in app/build/outputs/apk/debug/)
# Servono Node 20+, Java 21 e Android SDK (Android Studio o riga di comando).
set -euo pipefail
cd "$(dirname "$0")"
VER="${1:-1.0.0}"; CODE="${2:-1}"
../tools/prepara-web.sh www --keep-csp
npm install --no-audit --no-fund
[ -d android ] || npx cap add android
npx cap sync android

M=android/app/src/main/AndroidManifest.xml
# permessi: microfono (dettatura) e notifiche
grep -q RECORD_AUDIO "$M" || sed -i 's#<application#<uses-permission android:name="android.permission.RECORD_AUDIO" />\n    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />\n    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />\n    <application#' "$M"
# la chiave Gemini non deve finire nei backup cloud di Google
sed -i 's/android:allowBackup="true"/android:allowBackup="false"/' "$M"
sed -i "s/versionName \".*\"/versionName \"$VER\"/; s/versionCode [0-9]*/versionCode $CODE/" android/app/build.gradle

# icona dell'app (al posto di quella predefinita di Capacitor)
R=android/app/src/main/res
rm -rf "$R"/mipmap-anydpi-v26 "$R"/drawable-v24 "$R"/drawable/ic_launcher_background.xml
for d in mdpi:48 hdpi:72 xhdpi:96 xxhdpi:144 xxxhdpi:192; do
  n=${d%%:*}; s=${d##*:}; mkdir -p "$R/mipmap-$n"
  for f in ic_launcher ic_launcher_round ic_launcher_foreground; do
    if command -v magick >/dev/null; then magick ../web/icon-512.png -resize ${s}x${s} "$R/mipmap-$n/$f.png"
    else convert ../web/icon-512.png -resize ${s}x${s} "$R/mipmap-$n/$f.png"; fi
  done
done
echo "Progetto Android pronto in android-app/android"
