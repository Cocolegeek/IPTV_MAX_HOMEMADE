#!/bin/bash
# Mesures sur émulateur : installation neuve de A puis de B, mise à jour A -> B, puis banc d'essai des lecteurs avec B.
P=com.cocolegeek.flux
mkdir -p shots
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
mkdir -p android/app/build/outputs/apk/debug && cp /tmp/B.apk android/app/build/outputs/apk/debug/app-debug.apk
node tools/testbed/android.mjs phone
