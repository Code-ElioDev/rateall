#!/bin/bash
# Controllo delle uscite (anime e serie "In corso" o con 🔔) all'accensione del Mac e ogni ora, anche con l'app chiusa.
# Uso:  macos/background-check.sh on [percorso/Rateall.app]     (predefinito: /Applications/Rateall.app)
#       macos/background-check.sh off
set -e
LABEL=it.rateall.check
AG="$HOME/Library/LaunchAgents/$LABEL.plist"
DOM="gui/$(id -u)"
case "${1:-}" in
  on)
    APP="${2:-/Applications/Rateall.app}"; BIN="$APP/Contents/MacOS/Rateall"
    [ -x "$BIN" ] || { echo "Non trovo $BIN: indica il percorso di Rateall.app"; exit 1; }
    mkdir -p "$HOME/Library/LaunchAgents"
    cat > "$AG" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>Label</key><string>$LABEL</string>
<key>ProgramArguments</key><array><string>$BIN</string><string>--check</string></array>
<key>RunAtLoad</key><true/>
<key>StartInterval</key><integer>3600</integer>
</dict></plist>
EOF
    launchctl bootout "$DOM/$LABEL" >/dev/null 2>&1 || true
    launchctl bootstrap "$DOM" "$AG"
    echo "Attivato: controllo all'accensione e ogni ora. Non spostare Rateall.app." ;;
  off)
    launchctl bootout "$DOM/$LABEL" >/dev/null 2>&1 || true
    rm -f "$AG"; echo "Disattivato." ;;
  *) echo "Uso: $0 on [percorso/Rateall.app] | off"; exit 1 ;;
esac
