#!/bin/bash
# Espace occupé par l'appli sur l'émulateur : APK + bibliothèques extraites (+ données). Usage : taille.sh étiquette
P=com.cocolegeek.flux
echo "== $1"
adb shell "du -sk /data/app/*/$P-* 2>/dev/null || du -sk /data/app/$P-* 2>/dev/null"
adb shell "du -ak /data/app/*/$P-* 2>/dev/null | sort -n -r | head -6"
adb shell "du -sk /data/data/$P 2>/dev/null"
# relance
