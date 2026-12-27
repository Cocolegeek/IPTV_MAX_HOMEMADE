# Appareils 3D de la page Télécharger

Rendus Blender (`pip install bpy`, Cycles, CPU) des trois appareils, en WebP transparent.
L'écran est un « trou » (matériau Holdout) : l'écran vivant (HTML) est posé dessous et aligné par une matrice CSS `matrix3d` calculée par `post.py`.

    python3 phone.py 1300 2300 96     # largeur, hauteur, échantillons -> /tmp/bl/phone.png + .json
    python3 tv.py 2100 1500 96
    python3 laptop.py 2100 1700 96
    python3 post.py phone 1 94 200.3  # rogne, exporte public/telecharger/dev-phone.webp, imprime le CSS
    python3 post.py tv 1 242 137.2
    python3 post.py laptop 1 227.5 138

Les scripts attendent `/tmp/bl/` (déplacer les fichiers là ou adapter les chemins).
