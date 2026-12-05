# Potimarron : rendu 3D, animation et logos

Un seul potimarron sert partout : les 12 images de `src/img/cn/` (animation de démarrage, écran de chargement : corps sous 9 angles, tige, bouton lecture,
reflet), la marque de l'application (`src/img/cn/mark.webp`) et les icônes de tous les supports (Android, bannière Android TV, Windows, site, télés).
Ce sont des rendus 3D calculés une fois pour toutes ; l'application ne fait aucun calcul 3D (voir `src/pumpkin.js`, `src/screens.js`, bloc « Potimarron en
volume » de `src/style.css`).

Style « fruit brillant » façon FL Studio : corps en dégradé rouge sombre → orange → doré, vernis, trois feuilles vertes drapées sur le dessus, tige verte
courbe, bouton lecture blanc, gouttelettes d'eau, éclairage doux (dôme lumineux, `softEnv()` dans `scene.html`), ombre portée et reflet sur le sol.
La caméra est relevée de 14° (`PITCH` dans `droplets.py`, lu par `runall.sh`) pour que les feuilles se lisent comme un chapeau.

| Fichier | Rôle |
| --- | --- |
| `scene.html`, `render.js` | scène three.js 0.170 rendue dans Chromium sans carte graphique (SwiftShader) ; `part` = `body` (corps + feuilles), `bodyonly`, `leaves`, `stem`, `play`, `all` |
| `droplets.py` | gouttelettes peintes en 2D avec la projection exacte de la caméra : elles suivent la rotation du corps et disparaissent quand la surface tourne le dos |
| `runvideo.sh`, `build_video.py` | **rotation continue** : 97 rendus (de -12° à +12°, tous les quarts de degré) assemblés en `spin.webm` (VP8 + transparence, 12 s, 30 i/s, 736 px, ≈1,4 Mo, bouton lecture inclus) ; `spin.json` donne la boîte en % de la scène pour `.cn-vid` dans `src/style.css`. Les neuf vues restent le repli si le navigateur ne lit pas la vidéo (`probeVideo` dans `src/pumpkin.js`) |
| `runall.sh` | tous les rendus 2000 × 2000 dans `prod/` (ignoré par git) |
| `build_sprites.py`, `gencss.py` | animation : réduit, recadre, ajoute ombres et reflet → WebP dans `src/img/cn` + `sprites.json` ; imprime les `@keyframes` et les boîtes CSS |
| `build_brand.py`, `wordmark.js` | logos : icônes de tous les supports, écrites directement dans le dépôt ; `wordmark.js` rend le nom (mêmes styles que `.cn-title`) pour la bannière |

## Refaire les images après un changement (couleur, forme, éclairage dans `scene.html`)

```bash
cd tools/pumpkin
npm i --no-save --prefix . three@0.170.0       # three.js ne sert qu'ici (licence MIT) : il n'est pas livré avec l'application
./runall.sh                                     # ≈ 40 s ; Playwright doit être disponible (require('playwright'))
python3 build_sprites.py                        # animation : WebP dans src/img/cn + sprites.json
python3 gencss.py                               # @keyframes cnV0..cnV8 et cnPx à recopier dans src/style.css
python3 build_brand.py                          # logos : tous les supports (voir ci-dessous) ; `python3 build_brand.py <dossier>` pour un essai ailleurs
```

Si les proportions changent, reporter les boîtes imprimées par `gencss.py` dans `src/style.css` (`.cn-v`, `.cn-st2`, `.cn-pl2`, `.cn-stage.sp .cn-gl`,
`.cn-stage.sp .cn-mir`). `package.json` (`"type":"commonjs"`) est nécessaire : le `package.json` racine déclare des modules ES et `render.js` utilise `require`.

## Ce que fabrique `build_brand.py`

Le potimarron est placé par le **cercle englobant minimal** de sa silhouette (algorithme de Welzl), mis au plus grand diamètre que la zone sûre du support
permet : rien n'est rogné, rien n'est gaspillé.

| Support | Fichiers | Placement |
| --- | --- | --- |
| Android (icône adaptative) | `mipmap-*dpi/ic_launcher_foreground.png`, `ic_launcher_background.png` (lueur rouge sombre de l'animation), `ic_launcher_monochrome.png` (icônes à thème d'Android 13 : corps plein, feuilles plus claires, bouton lecture en creux) | calque de 108 dp, cercle de 66 dp (zone sûre) |
| Android (anciennes versions) | `mipmap-*dpi/ic_launcher.png`, `ic_launcher_round.png` | 84 % (carré arrondi), 74 % (rond) |
| Android TV | `drawable-{m,h,xh,xxh}dpi/tv_banner.png` : 320×180, 480×270, 640×360, 960×540 px (= 320 × 180 dp) | fruit au plus grand au-dessus du nom (80 % de la largeur) |
| Windows | `desktop/icon.ico` (16, 20, 24, 32, 40, 48, 64, 96, 128, 256 px), `desktop/icon.png` 512 | fond transparent, plein cadre, ombre douce |
| Site, PWA, iOS | `public/icon-{192,512}.png`, `icon-maskable-{192,512}.png`, `icon-180.png`, `favicon.ico` (16 / 32 / 48) | 86 %, 76 % (zone sûre 80 %), 82 % |
| Télés | `platforms/tizen/icon.png` 117, `platforms/webos/icon.png` 80 et `largeIcon.png` 130 | 84 % |
| Application | `src/img/cn/mark.webp` 192 × 192 (`logoMark()` dans `src/screens.js`) | plein cadre |

La bannière Android TV doit être fournie à chaque densité : un fichier de 320 × 180 pixels rangé en `xhdpi` serait agrandi (flou) par le lanceur.
