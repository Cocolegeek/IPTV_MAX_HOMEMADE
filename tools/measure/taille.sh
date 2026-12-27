#!/bin/bash
# Espace occupé par l'appli sur l'émulateur (root) : dossier d'installation (APK, bibliothèques extraites, oat) et données. Usage : taille.sh étiquette
P=com.cocolegeek.flux
D=$(adb shell pm path $P | tr -d '\r' | sed 's/^package://;s#/base.apk$##')
echo "== $1 : $D"
[ -n "$D" ] || { echo "ERREUR : dossier introuvable"; exit 1; }
adb shell du -sk "$D"
adb shell find "$D" -type f -exec du -k {} +
adb shell du -sk /data/data/$P
