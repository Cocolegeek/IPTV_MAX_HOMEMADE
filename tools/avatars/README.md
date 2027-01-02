# Images de profil

Fabrique `src/avatars.js` (cadrage, lumière, fonds, logos) et `public/av/*.webp` (silhouettes) à partir des visuels TMDB. Les visuels eux-mêmes ne sont jamais copiés dans le dépôt.

Depuis un dossier de travail vide, hors du dépôt : `pip install pillow numpy opencv-python-headless onnxruntime`, puis télécharger `BiRefNet-portrait-epoch_150.onnx` (versions GitHub de `danielgatis/rembg`, 970 Mo) et donner son chemin dans `BIREFNET`.

1. `choix.json` : par licence, `[identifiant, visuel TMDB, visage]` (x, y, largeur, hauteur du visage, en parts de l'image).
2. `python3 …/cut.py [licence…]` : détourage, environ 15 s par image.
3. `python3 …/grid.py <id…>` : grille pour repérer un reste à effacer ; réglages à la main dans `tune.py`, puis `after.py <id…>` pour voir le résultat et le cadre retenu.
4. `python3 …/comp.py` : planche `sheet.png` ; puis `python3 …/gen.py`.

Augmenter `V` dans `avhead.js` dès qu'une image déjà publiée change, sinon les appareils gardent l'ancienne. Logos et noms : `gen.py`.
