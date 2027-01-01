#!/usr/bin/env bash
# Captures du vrai lecteur Android (télé ou téléphone) pour la page Télécharger. Lancé par .github/workflows/captures-lecteur.yml.
set -u
OUT="${OUT:-shots}"; KIND="${KIND:-tv}"
mkdir -p "$OUT" media
clip() { # $1 = image, $2 = fichier
  curl -sfL -o media/bg.jpg "$1" && ffmpeg -loglevel error -y -loop 1 -framerate 24 -i media/bg.jpg -f lavfi -i anullsrc=r=48000:cl=stereo -f lavfi -i anullsrc=r=48000:cl=stereo \
    -vf "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,format=yuv420p" -map 0 -map 1 -map 2 -t 600 -c:v libx264 -preset ultrafast -tune stillimage -crf 16 -c:a aac -b:a 32k \
    -metadata:s:a:0 language=fra -metadata:s:a:1 language=eng "media/$2"
}
clip "https://image.tmdb.org/t/p/original/24Ov8wnusgnzXwjV1eDm0Lzo5da.jpg" film.mkv
clip "https://image.tmdb.org/t/p/original/3VeY1k8wFyhcrMyQ8jpGegh9beU.jpg" serie.mkv
python3 -m http.server 8000 --directory media >/dev/null 2>&1 </dev/null &
SRV=$!; trap 'kill $SRV 2>/dev/null' EXIT; sleep 2
adb install -r android/app/build/outputs/apk/debug/app-debug.apk || exit 1
shot() { adb exec-out screencap -p > "$OUT/$KIND-$1.png"; echo "capture $1"; }
key() { adb shell input keyevent "$1"; sleep "${2:-1}"; }
show() { if [ "$KIND" = tv ]; then key KEYCODE_DPAD_DOWN 1.5; else adb shell input tap 700 300; sleep 1.5; fi; }
stop() { adb shell am force-stop com.cocolegeek.flux; sleep 2; }
F=http://10.0.2.2:8000/film.mkv; S=http://10.0.2.2:8000/serie.mkv
start() { adb shell am start -n com.cocolegeek.flux/.PlayerActivity "$@" >/dev/null; }
adb shell settings put secure immersive_mode_confirmations confirmed
start --esa urls $F --esa titles "'Dune : Deuxième partie'" --esa heads "'Dune : Deuxième partie'" --ei index 0 --ez live false --ei position 243
sleep 20; show; shot lecteur-film; stop
start --esa urls "$S,$S,$S,$S,$S,$S" \
  --esa titles "'The Last of Us · S1E1,The Last of Us · S1E2,The Last of Us · S1E3,The Last of Us · S1E4,The Last of Us · S1E5,The Last of Us · S1E6'" --esa heads "'The Last of Us,The Last of Us,The Last of Us,The Last of Us,The Last of Us,The Last of Us'" \
  --esa epis "'S1 : E1 « Quand tu es perdu dans les ténèbres »,S1 : E2 « Infecté »,S1 : E3 « Longtemps… »,S1 : E4 « S’il te plaît · tiens-moi la main »,S1 : E5 « La survie à tout prix »,S1 : E6 « Proches »'" \
  --esa stills "'https://image.tmdb.org/t/p/w300/3VeY1k8wFyhcrMyQ8jpGegh9beU.jpg,https://image.tmdb.org/t/p/w300/vGf7chl6XL7o3yYc8A5m3kjz8px.jpg,https://image.tmdb.org/t/p/w300/fmaiMjbLXaeRyq2so0EXf3hrpyc.jpg,https://image.tmdb.org/t/p/w300/nYPkaj0a5m4Y9xHdDADtnzh6zOL.jpg,https://image.tmdb.org/t/p/w300/ztzxqW4IAVQRVimxhIfryP4CuI9.jpg,https://image.tmdb.org/t/p/w300/zW9AIy0PVhYfmukqBcUvlvi4mKc.jpg'" \
  --esa plots "'Alors qu’une pandémie a détruit la civilisation · un survivant aguerri vient en aide à une jeune fille de 14 ans · qui pourrait bien être le d,En 2003 · un scientifique indonésien fait une terrible découverte. En 2023 · Joel et Tess s’échappent de la zone de quarantaine tandis qu’ils ,Lorsqu’un étranger s’approche du camp · Bill conclut une alliance inattendue qui change la vie des deux personnages impliqués. Plus tard · Joe,Après avoir abandonné leur camion à Kansas City · Joel et Ellie tentent de s’échapper sans attirer l’attention d’une cheffe rebelle revanchar,Kansas City à présent libre · Henry lutte pour protéger son frère Sam des soldats rebelles prêts à tout pour satisfaire leur cruel chef. La c,Après des mois de voyage · Joel et Ellie reçoivent un sinistre avertissement sur ce qui les attend. Plus tard · Ellie en apprend plus sur le p'" \
  --ei index 0 --ez live false --ei position 62 --ei skipIs 50 --ei skipIl 90
sleep 16; shot serie-intro
show; shot serie-commandes
stop
logcat=$(adb logcat -d | grep -E "AndroidRuntime|FATAL" | head -20); echo "$logcat"
