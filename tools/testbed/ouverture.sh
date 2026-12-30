#!/bin/bash
# Provisoire : trois ouvertures de l'app (installation neuve, puis deux relances) et ce que l'écran principal a subi.
P=com.cocolegeek.flux
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
for n in 1 2 3; do
  adb logcat -c; adb logcat -b events -c
  echo "== ouverture $n"
  adb shell am start -W -n $P/.MainActivity | grep -E "Status|TotalTime"
  sleep 12
  adb logcat -d -b events | grep -E "configuration_changed|cocolegeek" | grep -E "configuration_changed|on_create|on_destroy|relaunch|wm_create|wm_destroy" | cut -c1-200
  adb logcat -d -s fluxdiag | cut -c1-330 | head -90
  adb shell am force-stop $P; sleep 2
done
exit 0
