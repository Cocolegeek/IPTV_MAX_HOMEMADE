# Potimarron en volume : fabrication des images

Les 12 images de `src/img/cn/` (corps sous 9 angles, tige, bouton lecture, reflet) sont des rendus 3D calculés une fois pour toutes ;
l'application ne fait aucun calcul 3D (voir `src/pumpkin.js`, `src/screens.js`, bloc « Potimarron en volume » de `src/style.css`).

Pour les refaire après un changement (couleur, forme, éclairage dans `scene.html`) :

```bash
cd tools/pumpkin
npm i --no-save three@0.170.0 playwright       # rendu dans Chromium, sans carte graphique (≈ 40 s)
./runall.sh                                     # rendus 2000 × 2000 dans prod/ (ignoré par git)
python3 build_sprites.py                        # réduit, recadre, ajoute ombres et reflet : WebP dans src/img/cn + sprites.json
python3 gencss.py                               # @keyframes cnV0..cnV8 et cnPx à recopier dans src/style.css
```

Si les proportions changent, reporter les boîtes imprimées par `gencss.py` dans `src/style.css` (`.cn-v`, `.cn-st2`, `.cn-pl2`, `.cn-stage.sp .cn-gl`, `.cn-stage.sp .cn-mir`).
three.js (licence MIT) ne sert qu'ici : il n'est pas livré avec l'application.
