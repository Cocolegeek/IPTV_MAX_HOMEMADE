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
# Les titres qui commencent par le mot cherché d'abord.
m.sort(key=lambda x: (0 if re.match(r'^'+re.escape(t)+r's?\b', str(x.get('name','')).lower()) else 1))
for x in m[:30]: sys.stderr.write('trouvé : %s (%s)\n' % (x.get('name'), x.get('container_extension')))
for x in m[:30]: print('%s %s' % (x['stream_id'], x.get('container_extension') or 'mp4'))
P
grep -q '^[0-9]' pick.txt || { echo "Film introuvable ou liste illisible : $(head -c 80 pick.txt)"; exit 1; }
# Témoin : cinq autres films du compte (si aucun ne répond, c'est le serveur qui refuse GitHub, pas le film).
python3 - <<'P' > temoins.txt
import json,random
d=json.load(open('vod.json')); random.seed(3)
for x in random.sample(d,8): print(x['stream_id'], x.get('container_extension') or 'mp4')
P
while read ID EXT; do
  hc=$(curl -s -m 20 -A "VLC/3.0.20 LibVLC/3.0.20" -o /dev/null -r 0-1000 -w '%{http_code}' "$BASE/movie/$IPTV_USER/$IPTV_PASS/$ID.$EXT")
  echo "témoin $ID : HTTP $hc"
done < temoins.txt
# Premiers titres dont le flux répond (le serveur renvoie 404 pour certains).
N=0
while read ID EXT; do
  U="$BASE/movie/$IPTV_USER/$IPTV_PASS/$ID.$EXT"
  hc=$(curl -s -m 30 -A "VLC/3.0.20 LibVLC/3.0.20" -o /dev/null -r 0-1000 -w '%{http_code}' "$U")
  echo "flux $ID : HTTP $hc"
  if [ "$hc" = 200 ] || [ "$hc" = 206 ]; then echo "$U" >> ok.txt; N=$((N+1)); fi
  [ $N -ge 2 ] && break
  [ $((++T)) -ge 6 ] && break
done < pick.txt
[ -s ok.txt ] || { echo "Aucun flux ne répond"; exit 1; }
adb install -r android/app/build/outputs/apk/debug/app-debug.apk >/dev/null || exit 1
adb shell pm grant com.cocolegeek.flux android.permission.POST_NOTIFICATIONS 2>/dev/null
while read URL; do echo "::add-mask::$URL"
for ENG in PlayerActivity VlcPlayerActivity; do
  adb logcat -c
  adb shell am force-stop com.cocolegeek.flux
  adb shell am start -n com.cocolegeek.flux/.$ENG --esa urls "$URL" --esa titles "Film" --ei index 0 --ez live false --ei position 0 --ez fallback true >/dev/null
  for t in 8 20 35; do
    sleep $([ $t = 8 ] && echo 8 || echo $((t==20?12:15)))
    cur=$(adb shell dumpsys activity activities | grep -m1 -E 'ResumedActivity' | sed 's/.*com.cocolegeek.flux\///; s/ .*//')
    adb exec-out screencap -p > f.png
    lum=$(ffmpeg -loglevel error -i f.png -vf "scale=64:36,format=gray,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-" -frames:v 1 -f null - 2>/dev/null | grep -o 'YAVG=[0-9.]*' | head -1)
    echo "[$ENG] +${t}s : activité=${cur:-aucune} ${lum:-luminosité=?}"
  done
  adb logcat -d | grep -iE "ExoPlayer|vlc|libvlc|PlayerActivity|AndroidRuntime|FATAL|codec|decoder|error" | red | head -40
  rm -f f.png
done
done < ok.txt
