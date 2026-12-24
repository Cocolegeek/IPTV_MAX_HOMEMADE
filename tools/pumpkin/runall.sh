#!/bin/bash
# Rendus de face du potimarron (three.js, calculés une fois pour toutes) pour les logos (build_brand.py) : ensemble (icônes),
# corps seul, feuilles, tige et bouton lecture (calque monochrome des icônes). La vidéo a ses propres rendus : runvideo.sh.
# Prérequis, dans ce dossier : npm i --no-save --prefix . three@0.170.0 (le rendu se fait dans Chromium, sans carte graphique : SwiftShader).
cd "$(dirname "$0")" || exit 1
mkdir -p prod
PITCH=$(python3 -c "import droplets; print(droplets.PITCH)")
node render.js prod/p all 0 2000 2000 "$PITCH" 6
node render.js prod/p stem 0 2000 2000 "$PITCH" 6
node render.js prod/p play 0 2000 2000 "$PITCH" 6
node render.js prod/p bodyonly 0 2000 2000 "$PITCH" 6
node render.js prod/p leaves 0 2000 2000 "$PITCH" 6
