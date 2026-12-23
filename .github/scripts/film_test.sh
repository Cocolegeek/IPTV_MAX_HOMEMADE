#!/usr/bin/env bash
# Essai réel d'un film avec le compte de l'utilisateur (secrets IPTV_URL / IPTV_USER / IPTV_PASS) : lit le film
# dans ExoPlayer puis dans VLC sur l'émulateur, un moteur après l'autre. Rien de secret n'est écrit : les sorties sont filtrées
# et aucune capture n'est conservée (seulement la luminosité moyenne de l'image).
set -u
TITLE="${FILM:-rebelle}"
red() { sed -e "s#${IPTV_USER}#***#g" -e "s#${IPTV_PASS}#***#g" -e "s#${IPTV_URL}#https://serveur#g" -e 's#https\?://[^ "/]*#https://hote#g'; }
BASE="${IPTV_URL%/}"
echo "::add-mask::$IPTV_USER"; echo "::add-mask::$IPTV_PASS"; echo "::add-mask::$BASE"
API="$BASE/player_api.php?username=$IPTV_USER&password=$IPTV_PASS"
code=$(curl -s -m 60 -A "VLC/3.0.20 LibVLC/3.0.20" -o vod.json -w '%{http_code}' "$API&action=get_vod_streams")
echo "Liste des films : HTTP $code, $(wc -c < vod.json) octets (depuis GitHub)"
python3 - "$TITLE" <<'P' > pick.txt
import json,sys,re
t=sys.argv[1].lower()
try: d=json.load(open('vod.json'))
except Exception as e:
    print('ERR'); sys.exit()
m=[x for x in d if t in str(x.get('name','')).lower()]
for x in m[:10]: sys.stderr.write('trouvé : %s (%s)\n' % (x.get('name'), x.get('container_extension')))
if m: x=m[0]; print('%s %s' % (x['stream_id'], x.get('container_extension') or 'mp4'))
else: print('NONE')
P
cat pick.txt | grep -q '^[0-9]' || { echo "Film introuvable ou liste illisible : $(cat pick.txt)"; exit 1; }
read ID EXT < pick.txt
URL="$BASE/movie/$IPTV_USER/$IPTV_PASS/$ID.$EXT"
echo "::add-mask::$URL"
hc=$(curl -s -m 30 -A "VLC/3.0.20 LibVLC/3.0.20" -o /dev/null -r 0-1000 -w '%{http_code} %{content_type} %{size_download}' "$URL")
echo "Flux du film depuis GitHub : $hc"
adb install -r android/app/build/outputs/apk/debug/app-debug.apk >/dev/null || exit 1
adb shell pm grant com.cocolegeek.flux android.permission.POST_NOTIFICATIONS 2>/dev/null
for ENG in PlayerActivity VlcPlayerActivity; do
  adb logcat -c
  adb shell am force-stop com.cocolegeek.flux
  adb shell am start -n com.cocolegeek.flux/.$ENG --esa urls "$URL" --esa titles "Film" --ei index 0 --ez live false --ei position 0 --ez fallback true >/dev/null
  for t in 8 20 35; do
    sleep $([ $t = 8 ] && echo 8 || echo $((t==20?12:15)))
    cur=$(adb shell dumpsys activity activities | grep -m1 -E 'ResumedActivity' | sed 's/.*com.cocolegeek.flux\///; s/ .*//')
    adb exec-out screencap -p > f.png
    lum=$(ffmpeg -loglevel error -i f.png -vf "scale=64:36,format=gray,signalstats,metadata=print:key=lum_avg:file=-" -frames:v 1 -f null - 2>/dev/null | grep -o 'lum_avg=[0-9.]*' | head -1)
    echo "[$ENG] +${t}s : activité=${cur:-aucune} ${lum:-luminosité=?}"
  done
  adb logcat -d | grep -iE "ExoPlayer|vlc|libvlc|PlayerActivity|AndroidRuntime|FATAL|codec|decoder|error" | red | head -40
  rm -f f.png
done
