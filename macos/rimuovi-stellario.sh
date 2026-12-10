#!/bin/bash
# Rimuove la vecchia app Stellario (Scrivania + controllo in background). I dati non vengono toccati: esporta prima il backup da Stellario.
launchctl bootout "gui/$(id -u)/it.stellario.check" >/dev/null 2>&1 || true
rm -f "$HOME/Library/LaunchAgents/it.stellario.check.plist"
rm -rf "$HOME/Desktop/Stellario.app" /Applications/Stellario.app
echo "Stellario rimosso."
