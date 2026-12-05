#!/usr/bin/env python3
"""Rendus three.js (prod/p-*.png, 2000x2000, voir runall.sh) -> sprites WebP du potimarron + mesures pour le CSS.

Usage : python3 build_sprites.py [dossier de sortie, par défaut ../../src/img/cn]
Sorties : v0..v8.webp (corps, 9 angles de -12 a +12 deg), stem.webp, play.webp, mir.webp dans le dossier de sortie ;
sprites.json (a cote du script) : boites en % de la scene, decalages du bouton, decoupage des fondus (voir gencss.py).
Variables : PUMPKIN_RENDERS (dossier des rendus), Q (qualite WebP, 82 par defaut).
"""
import json, math, os, sys
from PIL import Image, ImageFilter, ImageChops
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import droplets  # noqa: E402
SRC = os.environ.get('PUMPKIN_RENDERS') or os.path.join(HERE, 'prod')
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'src', 'img', 'cn')
Q = int(os.environ.get('Q', '82'))
os.makedirs(OUT, exist_ok=True)
YAWS = [-12, -9, -6, -3, 0, 3, 6, 9, 12]
K = len(YAWS)
MID = YAWS.index(0)


def load(name, yaw=None):
    im = Image.open(os.path.join(SRC, name)).convert('RGBA')
    if yaw is not None:  # gouttelettes sur le corps, peintes en pleine résolution (voir droplets.py)
        im = droplets.paint(im, yaw, droplets.PITCH)
    return im.resize((im.width // 2, im.height // 2), Image.LANCZOS)  # suréchantillonnage 2x : bords lisses


def bbox(im, thr=10):
    a = np.array(im.split()[3])
    ys, xs = np.where(a > thr)
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def union(bbs, pad=0):
    return (min(b[0] for b in bbs) - pad, min(b[1] for b in bbs) - pad, max(b[2] for b in bbs) + pad, max(b[3] for b in bbs) + pad)


def save(im, name, quality=Q):
    p = os.path.join(OUT, name)
    im.save(p, 'WEBP', quality=quality, method=6, alpha_quality=92)
    return os.path.getsize(p)


body = [load(f'p-body-{y}.png', y) for y in YAWS]
allv = load('p-all-0.png', 0)
stem = load('p-stem-0.png')
play = [load(f'p-play-{y}.png') for y in YAWS]

# --- corps : même cadre pour toutes les vues (elles se recouvrent exactement) ---
bb = [bbox(b) for b in body]
CB = union(bb, 4)
bw, bh = CB[2] - CB[0], CB[3] - CB[1]
sizes = {}
for i, b in enumerate(body):
    sizes[f'v{i}'] = save(b.crop(CB), f'v{i}.webp')
body_b = bbox(body[MID])  # silhouette du corps vue de face
print('cadre corps', CB, 'taille', bw, bh, 'silhouette face', body_b)

# --- tige ---
sb = bbox(stem)
SB = (sb[0] - 6, sb[1] - 6, sb[2] + 6, sb[3] + 6)
sizes['stem'] = save(stem.crop(SB), 'stem.webp')
print('tige', SB)

# --- bouton : biseau + ombre portée douce (la lumière vient d'en haut à gauche) ---
pb = [bbox(p) for p in play]
cx = [(b[0] + b[2]) / 2 for b in pb]
dx = [float(c - cx[MID]) for c in cx]
pm = play[MID]
pbb = bbox(pm)
PAD = 26
PB = (pbb[0] - PAD, pbb[1] - PAD, pbb[2] + PAD, pbb[3] + PAD)
pc = pm.crop(PB)
al = pc.split()[3]
sh = al.filter(ImageFilter.GaussianBlur(7)).point(lambda v: int(v * 0.62))
shadow = Image.new('RGBA', pc.size, (26, 0, 3, 0))
shadow.putalpha(sh)
shadow = ImageChops.offset(shadow, 7, 11)
canvas = Image.new('RGBA', pc.size, (0, 0, 0, 0))
canvas.alpha_composite(shadow)
canvas.alpha_composite(pc)
sizes['play'] = save(canvas, 'play.webp', 88)
print('bouton', PB, 'décalages x (px de rendu)', [round(d, 1) for d in dx])

# --- reflet sur le sol : copie inversée de l'ensemble, floue et fondue ---
contact = body_b[3] + 7                    # ligne du sol, un peu sous le corps
RH = int(bh * 0.46)                        # hauteur visible du reflet
src = allv.crop((CB[0], contact - RH, CB[2], contact))
refl = src.transpose(Image.FLIP_TOP_BOTTOM)
sharp = refl.filter(ImageFilter.GaussianBlur(1.6))
soft = refl.filter(ImageFilter.GaussianBlur(9))
# plus on s'éloigne du sol, plus c'est flou et plus c'est transparent
H, W = refl.height, refl.width
t = np.linspace(0, 1, H)[:, None]
mix = np.clip(t * 1.4, 0, 1)
fa = 0.62 * (1 - t) ** 1.7
a_s = np.array(sharp).astype(np.float32)
a_f = np.array(soft).astype(np.float32)
m = (a_s * (1 - mix[:, :, None]) + a_f * mix[:, :, None])
m[:, :, 3] = m[:, :, 3] * fa
refl_out = Image.fromarray(np.clip(m, 0, 255).astype(np.uint8), 'RGBA')
mb = bbox(refl_out, 3)
MB = (0, 0, W, min(H, mb[3] + 4))
sizes['mir'] = save(refl_out.crop(MB), 'mir.webp', 80)
print('reflet', (CB[0], contact, CB[2], contact + MB[3]))

# --- géométrie en % de la scène : largeur du corps = 86 % de la scène, bas du corps à 91,5 % ---
k = 0.86 / (body_b[2] - body_b[0])                    # fraction de scène par pixel de rendu
cxb = (body_b[0] + body_b[2]) / 2
yb = body_b[3]
BOT = 0.915


def box(x0, y0, x1, y1):
    f = lambda px, py: (50 + (px - cxb) * k * 100, (BOT - (yb - py) * k) * 100)
    ax, ay = f(x0, y0)
    bx, by = f(x1, y1)
    return [round(ax, 2), round(ay, 2), round(bx - ax, 2), round(by - ay, 2)]


boxes = {
    'body': box(*CB),
    'stem': box(*SB),
    'play': box(*PB),
    'mir': box(CB[0], contact, CB[2], contact + MB[3]),
}
# décalage du bouton en % de sa propre largeur (translateX en %)
pw = PB[2] - PB[0]
px_pct = [round(d / pw * 100, 2) for d in dx]

# --- fondus : angle(t) = ease-in-out symétrique (aller 0-50 %, retour 50-100 %) ; vue i au sommet quand angle = YAWS[i] ---
X1, Y1, X2, Y2 = .45, 0, .55, 1


def bez(t, a, b):
    return 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t ** 2 * b + t ** 3


def time_for_angle_fraction(a):
    lo, hi = 0.0, 1.0
    for _ in range(60):
        mid = (lo + hi) / 2
        if bez(mid, Y1, Y2) < a:
            lo = mid
        else:
            hi = mid
    return bez((lo + hi) / 2, X1, X2) * 50  # en % de la période (aller = 50 %)


U = [round(time_for_angle_fraction(i / (K - 1)), 2) for i in range(K)]
print('sommets des vues (% de la période, aller)', U)

meta = {
    'yaws': YAWS, 'boxes': boxes, 'playShift': px_pct, 'peaks': U, 'sizesBytes': sizes, 'totalBytes': sum(sizes.values()),
    'ease': [X1, Y1, X2, Y2], 'bodyW': bw, 'bodyH': bh, 'k': k,
}
json.dump(meta, open(os.path.join(HERE, 'sprites.json'), 'w'), indent=1)
print(json.dumps(meta, indent=1))
