#!/bin/bash
# Rendus du potimarron (three.js, calculés une fois pour toutes) : corps + feuilles sous 9 angles, bouton lecture sous 9 angles
# (mesure du glissement), tige, ensemble de face (reflet et icônes), corps seul et feuilles seules (calque monochrome des icônes).
# Prérequis, dans ce dossier : npm i --no-save --prefix . three@0.170.0 (le rendu se fait dans Chromium, sans carte graphique : SwiftShader).
cd "$(dirname "$0")" || exit 1
mkdir -p prod
PITCH=$(python3 -c "import droplets; print(droplets.PITCH)")
YAWS="-12,-9,-6,-3,0,3,6,9,12"
node render.js prod/p body "$YAWS" 2000 2000 "$PITCH" 6
node render.js prod/p all 0 2000 2000 "$PITCH" 6
node render.js prod/p stem 0 2000 2000 "$PITCH" 6
node render.js prod/p play "$YAWS" 2000 2000 "$PITCH" 6
node render.js prod/p bodyonly 0 2000 2000 "$PITCH" 6
node render.js prod/p leaves 0 2000 2000 "$PITCH" 6
