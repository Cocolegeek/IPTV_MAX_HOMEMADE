# Images de profil

Fabrique `src/avatars.js` (cadrage, lumière, fonds, logos) et `public/av/*.webp` (silhouettes) à partir des visuels TMDB. Les visuels eux-mêmes ne sont jamais copiés dans le dépôt.

Depuis un dossier de travail vide, hors du dépôt : `pip install pillow numpy opencv-python-headless onnxruntime`, puis télécharger (versions GitHub de `danielgatis/rembg`) `BiRefNet-portrait-epoch_150.onnx` (970 Mo, photos) et `isnet-anime.onnx` (dessins), et `face_detection_yunet_2023mar.onnx` (OpenCV Zoo). Chemins dans `BIREFNET`, `ISANIME` et `YUNET`.

1. `choix.json` : par licence, `[identifiant, visuel TMDB, visage]` (x, y, largeur, hauteur du visage, en parts de l'image). L'ordre est celui de l'écran. Dessins : les vignettes d'épisodes de TMDB (souvent 1080p ou 4K, un seul personnage) valent bien mieux que les affiches de groupe.
2. `python3 …/cut.py [licence…]` : détourage en 1024 depuis le visuel d'origine, 15 à 30 s par photo, 1 s par dessin. Rien n'est refait si le choix n'a pas changé ; `REFAIRE="id id"` force.
3. `python3 …/marks.py` : yeux et bouche, d'où la taille du visage, la même partout (`EM`, `EYE` dans `comp.py`). Casques et dessins ne sont pas reconnus : cadrage à la main (`A`).
4. `python3 …/after.py <id…>` : grille, ou planche `python3 …/comp.py` ; réglages dans `tune.py` (`z` taille, `dx`/`dy`, `F` à effacer en 384e de la case, `E`/`P` à effacer ou remplir en parts de la découpe).
5. `python3 …/gen.py`.

Le bord du détourage reprend les couleurs du personnage et non celles de l'ancien décor : même recette dans `comp()` (Python) et `make()` (`avhead.js`), à changer ensemble.

Augmenter `V` dans `avhead.js` dès qu'une image déjà publiée change, sinon les appareils gardent l'ancienne. Logos et noms : `gen.py`.

## Images génériques
`generic.py` compose les animaux et les planètes, livrés dans `public/avg` et listés dans `src/generic.js`, rangés avant les franchises.
- Animaux : photos Unsplash (licence Unsplash : usage, modification et redistribution libres, sans attribution obligatoire), identifiants dans `generic.py`.
- Planètes : photos de la NASA, domaine public, prises sur Wikimedia Commons : `The_Earth_seen_from_Apollo_17.jpg`, `Mars_Valles_Marineris.jpeg`, `Jupiter_and_its_shrunken_Great_Red_Spot.jpg`, `Saturn_during_Equinox.jpg`.
