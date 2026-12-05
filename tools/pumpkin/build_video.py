#!/usr/bin/env python3
"""Rendus three.js (prod/v-*.png, voir runvideo.sh) -> vidéo WebM transparente du potimarron qui tourne en continu.

Usage : python3 build_video.py [dossier de sortie, par défaut ../../src/img/cn]
Sortie : spin.webm (VP8 + canal alpha) et spin.json (a cote du script : boite en % de la scene, pour le CSS).

Pourquoi une vidéo : le potimarron « tourne » de -12 a +12 degres. Avec neuf images qui se fondent l'une dans l'autre, les bords des feuilles et
les nervures se dedoublent a mi-fondu et le mouvement parait fait « image par image ». Ici chaque image de la vidéo est un vrai rendu 3D a l'angle
exact (interpolé entre deux rendus voisins, 0,25 degre d'ecart : invisible), 30 images par seconde, sans aucun fondu. Le décodage est fait par
le lecteur multimédia de l'appareil, hors du fil principal de la page : la rotation reste fluide même quand l'application travaille derrière.
Le bouton lecture est dans la vidéo (il glisse avec la surface du corps) ; la tige reste une image fixe posée par-dessus.
Variables : W (largeur de la vidéo, 736), FPS (30), PERIOD (12 s), CRF (qualité VP8).
"""
import json, math, os, subprocess, sys, tempfile
import numpy as np
from PIL import Image, ImageFilter, ImageChops

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import droplets  # noqa: E402

SRC = os.environ.get('PUMPKIN_RENDERS') or os.path.join(HERE, 'prod')
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'src', 'img', 'cn')
W = int(os.environ.get('W', '736'))
FPS = int(os.environ.get('FPS', '30'))
PERIOD = float(os.environ.get('PERIOD', '12'))
CRF = os.environ.get('CRF', '9')
AMP = 12.0
STEP = 0.25
N = int(round(2 * AMP / STEP)) + 1
YAWS = [-AMP + i * STEP for i in range(N)]
fmt = lambda y: f'{y:g}'


def bbox(im, thr=10):
    a = np.array(im.split()[3])
    ys, xs = np.where(a > thr)
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def compose(yaw):
    body = Image.open(os.path.join(SRC, f'v-body-{fmt(yaw)}.png')).convert('RGBA')
    body = droplets.paint(body, yaw, droplets.PITCH)  # gouttelettes : même projection que la caméra
    play = Image.open(os.path.join(SRC, f'v-play-{fmt(yaw)}.png')).convert('RGBA')
    s = body.width / 1000.0  # les réglages de build_sprites sont donnés pour un rendu réduit à 1000 px
    al = play.split()[3]
    sh = al.filter(ImageFilter.GaussianBlur(7 * s)).point(lambda v: int(v * 0.62))
    shadow = Image.new('RGBA', play.size, (26, 0, 3, 0))
    shadow.putalpha(sh)
    shadow = ImageChops.offset(shadow, int(7 * s), int(11 * s))
    out = body.copy()
    out.alpha_composite(shadow)
    out.alpha_composite(play)
    return out


print('composition de', N, 'angles…', flush=True)
full = [compose(y) for y in YAWS]
mid = YAWS.index(0.0)
# Cadre commun : réunion des silhouettes (extrémités et face), marge de 4 px ; boîte du corps de face pour l'échelle de la scène.
bbs = [bbox(full[i]) for i in (0, mid, N - 1)]
CB = (min(b[0] for b in bbs) - 4, min(b[1] for b in bbs) - 4, max(b[2] for b in bbs) + 4, max(b[3] for b in bbs) + 4)
cw, ch = CB[2] - CB[0], CB[3] - CB[1]
H = int(round(W * ch / cw / 2)) * 2
print('cadre', CB, '->', W, 'x', H, flush=True)
frames = []
for im in full:
    c = im.crop(CB).resize((W, H), Image.LANCZOS)
    a = np.array(c).astype(np.float32)
    a[:, :, :3] *= a[:, :, 3:4] / 255.0  # alpha prémultiplié : l'interpolation ne crée pas de liseré
    frames.append(a)
del full

# Géométrie en % de la scène (même règle que build_sprites.py : corps de face = 86 % de la largeur, bas du corps à 91,5 %).
face = bbox(Image.open(os.path.join(SRC, 'v-body-0.png')).convert('RGBA'))
k = 0.86 / (face[2] - face[0])
cxb, yb, BOT = (face[0] + face[2]) / 2, face[3], 0.915
f = lambda px, py: (50 + (px - cxb) * k * 100, (BOT - (yb - py) * k) * 100)
ax, ay = f(CB[0], CB[1])
bx, by = f(CB[2], CB[3])
box = [round(ax, 2), round(ay, 2), round(bx - ax, 2), round(by - ay, 2)]
print('boîte en % de la scène', box)

tmp = tempfile.mkdtemp(prefix='spin-')
total = int(round(PERIOD * FPS))
for n in range(total):
    t = n / total
    yaw = -AMP * math.cos(2 * math.pi * t)  # départ à -12°, +12° à mi-période, retour : boucle sans à-coup (vitesse nulle aux extrémités)
    x = (yaw + AMP) / STEP
    i = min(N - 2, int(x))
    fr = x - i
    a = frames[i] * (1 - fr) + frames[i + 1] * fr
    al = a[:, :, 3:4]
    rgb = np.where(al > 0.5, a[:, :, :3] / np.maximum(al, 1e-3) * 255.0, 0.0)
    out = np.dstack([np.clip(rgb, 0, 255), np.clip(al, 0, 255)]).astype(np.uint8)
    Image.fromarray(out, 'RGBA').save(os.path.join(tmp, f'f{n:04d}.png'))
print('images écrites :', total, flush=True)

os.makedirs(OUT, exist_ok=True)
dest = os.path.join(OUT, 'spin.webm')
cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', os.path.join(tmp, 'f%04d.png'),
       '-c:v', 'libvpx', '-pix_fmt', 'yuva420p', '-auto-alt-ref', '0', '-b:v', '0', '-crf', CRF, '-qmin', '0', '-qmax', '30', '-g', str(FPS * 4),
       '-an', '-metadata:s:v:0', 'alpha_mode=1', dest]
subprocess.run(cmd, check=True)
size = os.path.getsize(dest)
print('vidéo', dest, size // 1024, 'Ko')
json.dump({'box': box, 'width': W, 'height': H, 'fps': FPS, 'period': PERIOD, 'amp': AMP, 'bytes': size}, open(os.path.join(HERE, 'spin.json'), 'w'), indent=1)
