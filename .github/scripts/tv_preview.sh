#!/usr/bin/env bash
# Aperçu du lecteur Android TV (films / séries) sur un émulateur Android TV : lance PlayerActivity sur une vidéo de test
# (2 pistes audio, sous-titres français) et prend des captures d'écran. Utilisé par .github/workflows/tv-preview.yml.
set -u
OUT="${OUT:-shots}"
mkdir -p "$OUT" media
cat > media/s.srt <<'SRT'
1
00:00:00,000 --> 00:03:00,000
Sous-titre de test
SRT
ffmpeg -loglevel error -y -f lavfi -i "testsrc2=size=1280x720:rate=15:duration=240" -f lavfi -i "sine=frequency=440:duration=240" -f lavfi -i "sine=frequency=660:duration=240" -i media/s.srt \
  -map 0 -map 1 -map 2 -map 3 -c:v libx264 -preset ultrafast -b:v 1M -c:a aac -c:s srt \
  -metadata:s:a:0 language=fra -metadata:s:a:1 language=eng -metadata:s:s:0 language=fra media/t.mkv
python3 -m http.server 8000 --directory media >/dev/null 2>&1 </dev/null &
SRV=$!
trap 'kill $SRV 2>/dev/null' EXIT
sleep 2
adb install -r android/app/build/outputs/apk/debug/app-debug.apk || exit 1
adb logcat -c
shot() { adb exec-out screencap -p > "$OUT/$1.png"; echo "capture $1"; }
key() { adb shell input keyevent "$1"; sleep "${2:-1}"; }
URL=http://10.0.2.2:8000/t.mkv
adb shell am start -n com.cocolegeek.flux/.PlayerActivity \
  --esa urls "$URL,$URL" \
  --esa titles "'Trinity · S1E1,Trinity · S1E2'" \
  --esa heads "'Trinity,Trinity'" \
  --esa epis "'S1 : E1 « Début »,S1 : E2 « Le retour »'" \
  --ei index 0 --ez live false --ei position 20
sleep 7;  shot 01-demarrage
sleep 3;  shot 02-demarrage-suite
sleep 6                                  # commandes masquées
key KEYCODE_DPAD_DOWN 1.5; shot 03-bas-premier-bouton
key KEYCODE_DPAD_RIGHT 1;  shot 04-bas-bouton-suivant
key KEYCODE_DPAD_UP 1;     shot 05-vers-barre
key KEYCODE_DPAD_RIGHT 0.4; key KEYCODE_DPAD_RIGHT 0.6; shot 06-deplacement-barre
sleep 3;                   shot 07-apres-deplacement
key KEYCODE_DPAD_UP 1;     shot 08-haut
key KEYCODE_DPAD_RIGHT 1;  shot 09-haut-icone-suivante
key KEYCODE_DPAD_DOWN 1;   shot 10-retour-bas
key KEYCODE_MEDIA_PAUSE 1.5; shot 11-pause
key KEYCODE_DPAD_DOWN 1; key KEYCODE_DPAD_RIGHT 0.5; key KEYCODE_DPAD_RIGHT 0.5; key KEYCODE_DPAD_RIGHT 0.5; shot 12-icones-bas
key KEYCODE_DPAD_CENTER 1.5; shot 13-reglages
key KEYCODE_DPAD_RIGHT 0.6; key KEYCODE_DPAD_DOWN 0.6; shot 14-reglages-colonne
# Panneau des pistes (« Autres… ») : le focus doit entrer dans la liste, y descendre, puis revenir sur « Autres… » avec Retour.
pistes() { # $1 = préfixe des captures
  key KEYCODE_DPAD_DOWN 1.5; key KEYCODE_DPAD_DOWN 1.0; shot "$1-15-pistes-avant"
  key KEYCODE_DPAD_RIGHT 0.5; key KEYCODE_DPAD_RIGHT 0.5; key KEYCODE_DPAD_RIGHT 0.5; shot "$1-16-pistes-autres"
  key KEYCODE_DPAD_CENTER 1.5; shot "$1-17-pistes-ouvert"
  key KEYCODE_DPAD_DOWN 0.6; key KEYCODE_DPAD_DOWN 0.6; shot "$1-18-pistes-bas"
  key KEYCODE_DPAD_CENTER 1.0; key KEYCODE_DPAD_UP 0.6; shot "$1-19-pistes-apres-choix"
  key KEYCODE_BACK 1.5; shot "$1-20-pistes-ferme"
}
key KEYCODE_BACK 1.5   # referme les réglages
pistes exo
# Même parcours avec VLC (même interface, autre moteur).
adb shell am force-stop com.cocolegeek.flux; sleep 2
adb shell am start -n com.cocolegeek.flux/.VlcPlayerActivity \
  --esa urls "$URL,$URL" --esa titles "'Trinity · S1E1,Trinity · S1E2'" --esa heads "'Trinity,Trinity'" \
  --esa epis "'S1 : E1 « Début »,S1 : E2 « Le retour »'" --ei index 0 --ez live false --ei position 20
sleep 14; shot vlc-01-demarrage
pistes vlc
adb logcat -d > "$OUT/logcat.txt"
grep -E "AndroidRuntime|FATAL|PlayerActivity" "$OUT/logcat.txt" | head -40 || true
