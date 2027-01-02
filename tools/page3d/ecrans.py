# Convertit les captures (PNG) en WebP pour la page : grande et petite taille.
# usage : python3 ecrans.py <dossier des captures>
import sys, os
from PIL import Image
SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../site/telecharger/ecrans')
os.makedirs(OUT, exist_ok=True)
L = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lecteurs')
SIZE = {'tv': (2560, 1440), 'pc': (2560, 1600), 'phone': (1170, 2532)}
NAMES = {'accueil': 'home', 'profils': 'qui', 'films': 'movies', 'series': 'series', 'film': 'fiche', 'serie': 'serie',
         'foot': 'sport-football', 'basket': 'sport-basket', 'rugby': 'sport-rugby', 'chaines': 'chaines', 'guide': 'guide', 'gerer': 'gerer', 'modifier': 'modifier', 'image': 'image', 'tennis': 'sport-tennis',
         'nav1': 'nav1', 'nav2': 'nav2', 'nav3': 'nav3', 'nav4': 'nav4',
         'lecteur': 'lecteur-film', 'episode': 'lecteur-serie'}
PLAYER = {('tv', 'lecteur'): 'tv-lecteur-film', ('tv', 'episode'): 'tv-serie-commandes', ('phone', 'lecteur'): 'phone-lecteur-film', ('phone', 'episode'): 'phone-serie-commandes'}
for dev, (w, h) in SIZE.items():
    for name, src in NAMES.items():
        f = os.path.join(L, PLAYER[dev, name] + '.png') if (dev, name) in PLAYER else os.path.join(SRC, f'{dev}-{src}.png')
        if not os.path.exists(f):
            print('absent', f); continue
        im = Image.open(f).convert('RGB')
        if dev == 'phone' and im.width > im.height:  # lecteur : le téléphone est tenu en largeur, l'écran est tourné avec lui
            im = im.rotate(90, expand=True)
        r = max(w / im.width, h / im.height)  # remplit l'écran de la maquette
        bg = Image.new('RGB', (w, h))
        if dev == 'phone' and abs(im.width / im.height - w / h) > .02:
            r = min(w / im.width, h / im.height)
        im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
        bg.paste(im, ((w - im.width) // 2, (h - im.height) // 2))
        bg.save(f'{OUT}/{dev}-{name}.webp', 'WEBP', quality=84, method=6)
        bg.resize((w // 2, h // 2), Image.LANCZOS).save(f'{OUT}/{dev}-{name}-s.webp', 'WEBP', quality=82, method=6)
