#!/bin/bash
# Rendus pour la vidéo du potimarron (rotation continue) : corps + bouton lecture tous les quarts de degré de -12° à +12°, en 4 processus parallèles.
# Sortie : prod/v-body-<yaw>.png et prod/v-play-<yaw>.png (1800 x 1800). Ensuite : python3 build_video.py
cd "$(dirname "$0")" || exit 1
mkdir -p prod
PITCH=$(python3 -c "import droplets; print(droplets.PITCH)")
SIZE=${SIZE:-1800}
python3 - <<'PY' > prod/yaws.txt
for i in range(97):
    print(f"{-12 + i * 0.25:g}")
PY
split -n l/4 -d prod/yaws.txt prod/yaws.part.
for f in prod/yaws.part.*; do
  Y=$(paste -sd, "$f")
  ( node render.js prod/v body "$Y" $SIZE $SIZE "$PITCH" 6 && node render.js prod/v play "$Y" $SIZE $SIZE "$PITCH" 6 ) > "$f.log" 2>&1 &
done
wait
echo fini
