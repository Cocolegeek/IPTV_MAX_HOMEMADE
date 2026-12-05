#!/bin/bash
# Rendus du potimarron (three.js, calculés une fois pour toutes) : corps (9 angles), tige, bouton lecture (9 angles : mesure du glissement), ensemble (reflet).
# Prérequis, dans ce dossier : npm i --no-save three@0.170.0 playwright (le rendu se fait dans Chromium, sans carte graphique : SwiftShader).
cd "$(dirname "$0")" || exit 1
mkdir -p prod
YAWS="-12,-9,-6,-3,0,3,6,9,12"
node render.js prod/p body "$YAWS" 2000 2000 6 6
node render.js prod/p all 0 2000 2000 6 6
node render.js prod/p stem 0 2000 2000 6 6
node render.js prod/p play "$YAWS" 2000 2000 6 6
