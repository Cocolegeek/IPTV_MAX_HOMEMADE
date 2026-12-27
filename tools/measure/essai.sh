#!/bin/bash
# Mesures sur émulateur : installation neuve de A puis de B, mise à jour A -> B, sans les lecteurs (déjà vérifiés : 16/16).
P=com.cocolegeek.flux
mkdir -p shots
adb root; sleep 3; adb wait-for-device
{
ls -l /tmp/A.apk /tmp/B.apk
adb install /tmp/A.apk; adb shell am start -W -n $P/.MainActivity >/dev/null; sleep 8
tools/measure/taille.sh "A neuf (non compressé, actuel)"
adb uninstall $P
adb install /tmp/B.apk; adb shell am start -W -n $P/.MainActivity >/dev/null; sleep 8
tools/measure/taille.sh "B neuf (compressé)"
adb uninstall $P
adb install /tmp/A.apk; adb shell am start -W -n $P/.MainActivity >/dev/null; sleep 5
adb install -r /tmp/B.apk; adb shell am start -W -n $P/.MainActivity >/dev/null; sleep 8
tools/measure/taille.sh "A puis B par-dessus"
adb shell "pidof $P" && echo "démarre après mise à jour : oui"
adb shell dumpsys package $P | grep -E "versionName|nativeLibraryDir|primaryCpuAbi"
} 2>&1 | tee shots/mesures.txt
