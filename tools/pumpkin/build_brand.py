#!/usr/bin/env python3
"""Logo : le potimarron 3D de l'animation (style fruit brillant, prod/p-all-0.png, voir runall.sh) -> icônes et visuels de tous les supports.

Usage : python3 build_brand.py [dossier racine de sortie, par défaut la racine du dépôt [android web windows mark]]
Sorties (chemins relatifs à la racine) :
  Android      android/app/src/main/res/mipmap-*/ic_launcher{,_round,_foreground,_background,_monochrome}.png
               android/app/src/main/res/drawable-*dpi/tv_banner.png (bannière Android TV 320 x 180 dp, mdpi à xxhdpi)
  Windows      desktop/icon.ico (16 à 256 px), desktop/icon.png
  Web          public/icon-{180,192,512}.png, public/icon-maskable-{192,512}.png, public/favicon.ico
  Télés        platforms/tizen/icon.png, platforms/webos/{icon,largeIcon}.png
  Application  src/img/cn/mark.webp (marque des barres, de la connexion et de la mise à jour)
Le potimarron est toujours placé par son cercle englobant minimal : on lui donne le plus grand diamètre que la zone sûre du
support permet (Android : 66 dp sur 108, icônes adaptatives masquables : 80 % de la largeur), il ne peut donc jamais être rogné.
Les gouttelettes d'eau sont peintes par droplets.py (comme sur l'animation) ; le nom de la bannière est rendu par wordmark.js (Chromium).
Variables : PUMPKIN_RENDERS (dossier des rendus 3D).
"""
import io, math, os, random, struct, subprocess, sys
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import droplets  # noqa: E402
REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
SRC = os.environ.get('PUMPKIN_RENDERS') or os.path.join(HERE, 'prod')
ROOT = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else REPO
RES = 'android/app/src/main/res/'
DENS = {'mdpi': 1, 'hdpi': 1.5, 'xhdpi': 2, 'xxhdpi': 3, 'xxxhdpi': 4}  # facteurs Android


def path(rel):
    p = os.path.join(ROOT, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    return p


def save_png(im, rel):
    p = path(rel)
    im.save(p, 'PNG', optimize=True)
    print(f'{rel:70s} {im.width:4d}x{im.height:<4d} {os.path.getsize(p) / 1024:7.1f} Ko')


# ---------- géométrie : cercle englobant minimal (algorithme de Welzl, sur l'enveloppe convexe) ----------
def hull(points):
    pts = sorted(set(points))
    if len(pts) <= 2:
        return pts
    cross = lambda o, p, q: (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0])
    lo, up = [], []
    for p in pts:
        while len(lo) >= 2 and cross(lo[-2], lo[-1], p) <= 0:
            lo.pop()
        lo.append(p)
    for p in reversed(pts):
        while len(up) >= 2 and cross(up[-2], up[-1], p) <= 0:
            up.pop()
        up.append(p)
    return lo[:-1] + up[:-1]


def min_circle(points):
    def two(a, b):
        cx, cy = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
        return cx, cy, math.hypot(a[0] - cx, a[1] - cy)

    def three(a, b, c):
        d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]))
        if abs(d) < 1e-12:
            return None
        sa, sb, sc = a[0] ** 2 + a[1] ** 2, b[0] ** 2 + b[1] ** 2, c[0] ** 2 + c[1] ** 2
        ux = (sa * (b[1] - c[1]) + sb * (c[1] - a[1]) + sc * (a[1] - b[1])) / d
        uy = (sa * (c[0] - b[0]) + sb * (a[0] - c[0]) + sc * (b[0] - a[0])) / d
        return ux, uy, math.hypot(a[0] - ux, a[1] - uy)

    inside = lambda c, p: c is not None and math.hypot(p[0] - c[0], p[1] - c[1]) <= c[2] + 1e-7
    P = list(points)
    random.Random(1).shuffle(P)
    c = None
    for i, p in enumerate(P):
        if c is None or not inside(c, p):
            c = (p[0], p[1], 0.0)
            for j in range(i):
                if not inside(c, P[j]):
                    c = two(p, P[j])
                    for k in range(j):
                        if not inside(c, P[k]):
                            c = three(p, P[j], P[k]) or c
    return c


def alpha_bbox(im, thr=24):
    a = np.array(im.split()[3])
    ys, xs = np.nonzero(a > thr)
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def alpha_points(im, step=4, thr=24):
    a = np.array(im.split()[3])
    ys, xs = np.nonzero(a[::step, ::step] > thr)
    return [(float(x * step), float(y * step)) for x, y in zip(xs, ys)]


# ---------- composition ----------
def over(base, top, x, y):
    """Pose `top` (RGBA) sur `base` (RGBA float 0-1, droit) en (x, y), avec recadrage."""
    h, w = base.shape[:2]
    th, tw = top.shape[:2]
    x0, y0, x1, y1 = max(x, 0), max(y, 0), min(x + tw, w), min(y + th, h)
    if x1 <= x0 or y1 <= y0:
        return
    t = top[y0 - y:y1 - y, x0 - x:x1 - x]
    b = base[y0:y1, x0:x1]
    ta, ba = t[..., 3:4], b[..., 3:4]
    oa = ta + ba * (1 - ta)
    rgb = (t[..., :3] * ta + b[..., :3] * ba * (1 - ta)) / np.maximum(oa, 1e-6)
    base[y0:y1, x0:x1, :3] = rgb
    base[y0:y1, x0:x1, 3:4] = oa


def to_f(im):
    return np.asarray(im.convert('RGBA'), dtype=np.float32) / 255.0


def to_img(a):
    return Image.fromarray(np.clip(a * 255 + 0.5, 0, 255).astype(np.uint8), 'RGBA')


def canvas(w, h, rgba=(0, 0, 0, 0)):
    c = np.zeros((h, w, 4), np.float32)
    c[...] = np.array(rgba, np.float32)
    return c


class Hero:
    """Le potimarron de face, avec son cercle englobant."""

    def __init__(self):
        full = Image.open(os.path.join(SRC, 'p-all-0.png')).convert('RGBA')
        full = droplets.paint(full, 0, droplets.PITCH)
        bb = alpha_bbox(full)
        pad = 24
        self.box = (bb[0] - pad, bb[1] - pad, bb[2] + pad, bb[3] + pad)
        self.im = full.crop(self.box)
        cx, cy, r = min_circle(hull(alpha_points(self.im)))
        self.cx, self.cy, self.r = cx, cy, r
        self.bw, self.bh = bb[2] - bb[0], bb[3] - bb[1]

    def scaled(self, k):
        return self.im.resize((max(1, round(self.im.width * k)), max(1, round(self.im.height * k))), Image.LANCZOS)

    def place(self, size, diam, center=(0.5, 0.5), shadow=None):
        """Calque `size` x `size` (RGBA float) : le cercle englobant a pour diamètre `diam` (fraction de `size`) et pour centre `center`."""
        k = diam * size / (2 * self.r)
        im = self.scaled(k)
        cv = canvas(size, size)
        ox = center[0] * size - self.cx * k
        oy = center[1] * size - self.cy * k
        if shadow:
            cv_s = canvas(size, size)
            over(cv_s, to_f(im), round(ox), round(oy))
            over(cv, shadow_layer(cv_s, size, *shadow), 0, 0)
        over(cv, to_f(im), round(ox), round(oy))
        return cv


def shadow_layer(layer, size, dy, blur, opacity, color=(0.10, 0.0, 0.01)):
    """Ombre portée douce d'un calque RGBA float."""
    a = (layer[..., 3] * 255).astype(np.uint8)
    img = Image.fromarray(a, 'L').filter(ImageFilter.GaussianBlur(max(0.4, blur * size)))
    img = ImageChops.offset(img, 0, round(dy * size))
    s = np.zeros(layer.shape, np.float32)
    s[..., :3] = np.array(color, np.float32)
    s[..., 3] = np.asarray(img, np.float32) / 255.0 * opacity
    return s


def radial(w, h, cx, cy, rx, ry, stops):
    """Dégradé radial elliptique : stops = [(t, (r, g, b)), ...] en 0-255, t de 0 (centre) à 1 (bord)."""
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    t = np.clip(np.hypot((xx + 0.5 - cx) / rx, (yy + 0.5 - cy) / ry), 0, 1)
    ts = [s[0] for s in stops]
    out = np.zeros((h, w, 4), np.float32)
    for c in range(3):
        out[..., c] = np.interp(t, ts, [s[1][c] for s in stops]) / 255.0
    out[..., 3] = 1.0
    return out


# Fond des tuiles : la lueur rouge sombre de l'animation (le centre se situe derrière le potimarron)
TILE_STOPS = [(0.0, (88, 15, 24)), (0.55, (32, 8, 14)), (1.0, (9, 9, 14))]


def tile(size, glow_cy=0.46):
    return radial(size, size, size * 0.5, size * glow_cy, size * 0.78, size * 0.78, TILE_STOPS)


def rounded_mask(size, radius, ss=4):
    m = Image.new('L', (size * ss, size * ss), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, size * ss - 1, size * ss - 1), radius=radius * size * ss, fill=255)
    return np.asarray(m.resize((size, size), Image.LANCZOS), np.float32) / 255.0


def circle_mask(size, ss=4):
    m = Image.new('L', (size * ss, size * ss), 0)
    ImageDraw.Draw(m).ellipse((0, 0, size * ss - 1, size * ss - 1), fill=255)
    return np.asarray(m.resize((size, size), Image.LANCZOS), np.float32) / 255.0


def with_mask(layer, mask):
    out = layer.copy()
    out[..., 3] = out[..., 3] * mask
    return out


HERO = Hero()
print(f'potimarron : silhouette {HERO.bw} x {HERO.bh}, cercle englobant de diamètre {2 * HERO.r:.0f} px')


# ---------- Android : icône adaptative (108 dp, zone sûre de 66 dp), icône héritée, icône ronde, monochrome ----------
SAFE = 70 / 108  # diamètre de la zone utilisée, fraction du calque de 108 dp (le disque visible d'un masque rond fait 72 dp ; fond transparent : le fruit seul)


def tile_with_pumpkin(size, diam, glow_cy=0.46):
    cv = tile(size, glow_cy)
    over(cv, HERO.place(size, diam, (0.5, 0.5)), 0, 0)
    return cv


def mono_layer(size):
    """Calque des icônes à thème (Android 13, une seule teinte : seule la transparence compte) : corps plein, feuilles plus claires,
    bouton lecture en creux, tige pleine avec un fin liseré qui la détache des feuilles. Même échelle que l'icône normale."""
    k = SAFE * size / (2 * HERO.r)
    ox, oy = round(size / 2 - HERO.cx * k), round(size / 2 - HERO.cy * k)

    def part(name, grow=0):
        im = Image.open(os.path.join(SRC, name)).convert('RGBA').crop(HERO.box)
        a = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS).split()[3]
        if grow:
            a = a.filter(ImageFilter.MaxFilter(grow * 2 + 1))
        arr = np.zeros((size, size), np.float32)
        x0, y0 = max(ox, 0), max(oy, 0)
        x1, y1 = min(ox + a.width, size), min(oy + a.height, size)
        arr[y0:y1, x0:x1] = np.asarray(a, np.float32)[y0 - oy:y1 - oy, x0 - ox:x1 - ox] / 255.0
        return arr
    body, leaves, stem, play = part('p-bodyonly-0.png'), part('p-leaves-0.png'), part('p-stem-0.png'), part('p-play-0.png')
    stem_gap = part('p-stem-0.png', max(1, round(size * 0.012)))
    tone = body * (1 - leaves) + leaves * 0.58          # les feuilles ressortent en teinte plus claire
    tone = tone * (1 - np.clip(play * 1.6, 0, 1))       # bouton lecture : creux
    solid = np.maximum(tone * (1 - stem_gap), stem)
    out = np.zeros((size, size, 4), np.float32)
    out[..., :3] = 1.0
    out[..., 3] = solid
    return out


# ---------- Android TV : bannière 320 x 180 dp (le lanceur n'ajoute aucun texte : le nom fait partie de l'image) ----------
_WM = None


def wordmark():
    """Nom « POTIMARRON TV » : PNG transparent rendu par Chromium (wordmark.js, police de 200 px) et boîte de ses parties opaques."""
    global _WM
    if _WM is None:
        os.makedirs(SRC, exist_ok=True)
        p = os.path.join(SRC, 'wordmark.png')
        r = subprocess.run(['node', os.path.join(HERE, 'wordmark.js'), p, '200'], capture_output=True, text=True, cwd=HERE, check=True)
        im = Image.open(p).convert('RGBA')
        _WM = (im, alpha_bbox(im, 200))
    return _WM


def banner(f):
    """Bannière à la densité `f` (1 = mdpi) : le potimarron au plus grand au-dessus du nom, sur la lueur rouge de l'animation."""
    W, H = round(320 * f), round(180 * f)
    ss = 4 if f <= 1.5 else 2
    w, h = W * ss, H * ss
    cv = radial(w, h, w * 0.5, h * 0.42, w * 0.60, h * 0.92, TILE_STOPS)
    # nom : 80 % de la largeur, marge basse de 7,5 %
    wm, sb = wordmark()
    kt = 0.80 * w / (sb[2] - sb[0])
    wmk = wm.resize((round(wm.width * kt), round(wm.height * kt)), Image.LANCZOS)
    sx0, sy0, sx1, sy1 = (round(v * kt) for v in sb)
    text_bottom = round(h * (1 - 0.075))
    text_left = round(w / 2 - (sx0 + sx1) / 2)
    text_top = text_bottom - (sy1 - sy0)
    # potimarron : toute la hauteur restante entre la marge haute (5 %) et le nom
    bb = alpha_bbox(HERO.im)
    top, gap = round(h * 0.05), round(h * 0.035)
    k = (text_top - gap - top) / (bb[3] - bb[1])
    pumpkin = HERO.scaled(k)
    px = round(w / 2 - (bb[0] + bb[2]) / 2 * k)
    py = top - round(bb[1] * k)
    # ombre de contact sous le fruit, puis le fruit, puis le nom
    pw, ph = (bb[2] - bb[0]) * k, (bb[3] - bb[1]) * k
    sh = Image.new('L', (w, h), 0)
    cy = top + ph - ph * 0.01
    ImageDraw.Draw(sh).ellipse((w / 2 - pw * 0.42, cy - ph * 0.045, w / 2 + pw * 0.42, cy + ph * 0.045), fill=255)
    sh = sh.filter(ImageFilter.GaussianBlur(ph * 0.035))
    shadow = np.zeros((h, w, 4), np.float32)
    shadow[..., :3] = (0.05, 0.0, 0.0)
    shadow[..., 3] = np.asarray(sh, np.float32) / 255.0 * 0.6
    over(cv, shadow, 0, 0)
    over(cv, to_f(pumpkin), px, py)
    over(cv, to_f(wmk), text_left - sx0, text_bottom - sy1)
    return to_img(cv).resize((W, H), Image.LANCZOS).convert('RGB')


def android():
    for d, f in DENS.items():
        if d != 'xxxhdpi':  # une bannière 1280 x 720 ne sert à aucune télé : xxhdpi (4K) suffit
            save_png(banner(f), f'{RES}drawable-{d}/tv_banner.png')
    for d, f in DENS.items():
        fg = round(108 * f)
        # calque avant : potimarron seul, au plus grand dans la zone sûre
        save_png(to_img(HERO.place(fg, SAFE, (0.5, 0.5))), f'{RES}mipmap-{d}/ic_launcher_foreground.png')
        # calque arrière : lueur rouge sombre
        bg = tile(fg)
        save_png(to_img(bg), f'{RES}mipmap-{d}/ic_launcher_background.png')
        save_png(to_img(mono_layer(fg)), f'{RES}mipmap-{d}/ic_launcher_monochrome.png')
        # icônes héritées (Android < 8) : carré arrondi / rond, 48 dp
        ic = round(48 * f)
        sq = tile_with_pumpkin(ic * 4, 0.84)
        sq = with_mask(sq, rounded_mask(ic * 4, 0.20))
        save_png(to_img(sq).resize((ic, ic), Image.LANCZOS), f'{RES}mipmap-{d}/ic_launcher.png')
        rd = tile_with_pumpkin(ic * 4, 0.74)
        rd = with_mask(rd, circle_mask(ic * 4))
        save_png(to_img(rd).resize((ic, ic), Image.LANCZOS), f'{RES}mipmap-{d}/ic_launcher_round.png')


# ---------- Web, télés ----------
def web():
    for size in (512, 192):
        big = tile_with_pumpkin(size * 4, 0.86)
        big = with_mask(big, rounded_mask(size * 4, 0.2))
        save_png(to_img(big).resize((size, size), Image.LANCZOS), f'public/icon-{size}.png')
    for size in (512, 192):  # « masquable » : le système découpe lui-même, tout reste dans le cercle de 80 %
        save_png(to_img(tile_with_pumpkin(size * 2, 0.76)).resize((size, size), Image.LANCZOS).convert('RGB'), f'public/icon-maskable-{size}.png')
    # iOS : plein cadre, le système arrondit
    save_png(to_img(tile_with_pumpkin(180 * 4, 0.82)).resize((180, 180), Image.LANCZOS).convert('RGB'), 'public/icon-180.png')
    for rel, size in (('platforms/tizen/icon.png', 117), ('platforms/webos/icon.png', 80), ('platforms/webos/largeIcon.png', 130)):
        save_png(to_img(tile_with_pumpkin(size * 4, 0.84)).resize((size, size), Image.LANCZOS).convert('RGB'), rel)


# ---------- Windows : icône multi-tailles, potimarron seul sur fond transparent, au plus serré ----------
def free_icon(size):
    """Potimarron plein cadre avec une ombre douce, pour fond transparent (clair ou sombre)."""
    ss = 4 if size < 128 else 2
    s = size * ss
    k = (s * 0.965) / max(HERO.bw, HERO.bh)
    im = HERO.scaled(k)
    cv = canvas(s, s)
    bb = alpha_bbox(HERO.im)
    ox = round(s / 2 - (bb[0] + bb[2]) / 2 * k)
    oy = round(s / 2 - (bb[1] + bb[3]) / 2 * k) - round(s * 0.004)
    layer = canvas(s, s)
    over(layer, to_f(im), ox, oy)
    over(cv, shadow_layer(layer, s, 0.012, 0.016, 0.5), 0, 0)
    over(cv, layer, 0, 0)
    out = to_img(cv).resize((size, size), Image.LANCZOS)
    if size <= 48:
        out = out.filter(ImageFilter.UnsharpMask(radius=0.7, percent=70 if size > 24 else 90, threshold=0))
    return out


def write_ico(rel, images):
    """Fichier ICO classique : bitmap 32 bits (DIB) pour les petites tailles, PNG pour 256 px. Lu par tous les outils (Explorateur,
    rcedit, NSIS d'electron-builder) ; Pillow écrirait du PNG partout, ce que les plus anciens outils ne lisent pas."""
    entries = []
    for im in sorted(images, key=lambda i: i.width):
        w = im.width
        if w >= 256:
            b = io.BytesIO()
            im.save(b, 'PNG', optimize=True)
            data = b.getvalue()
        else:
            px = np.asarray(im.convert('RGBA'))[::-1]            # les lignes d'un DIB vont du bas vers le haut
            bgra = px[..., [2, 1, 0, 3]].tobytes()
            and_mask = bytes(((w + 31) // 32) * 4 * w)             # masque 1 bit tout à zéro : la transparence est dans le canal alpha
            data = struct.pack('<IiiHHIIiiII', 40, w, 2 * w, 1, 32, 0, len(bgra) + len(and_mask), 0, 0, 0, 0) + bgra + and_mask
        entries.append((w, data))
    head = struct.pack('<HHH', 0, 1, len(entries))
    offset = 6 + 16 * len(entries)
    table, body = b'', b''
    for w, data in entries:
        table += struct.pack('<BBBBHHII', w % 256, w % 256, 0, 0, 1, 32, len(data), offset + len(body))
        body += data
    p = path(rel)
    with open(p, 'wb') as f:
        f.write(head + table + body)
    print(f'{rel:70s} {len(entries)} tailles {os.path.getsize(p) / 1024:7.1f} Ko')


def windows_and_favicon():
    sizes = [16, 20, 24, 32, 40, 48, 64, 96, 128, 256]
    ims = {s: free_icon(s) for s in sizes}
    write_ico('desktop/icon.ico', [ims[s] for s in sizes])
    save_png(free_icon(512), 'desktop/icon.png')
    write_ico('public/favicon.ico', [ims[s] for s in (16, 32, 48)])


# ---------- Application : marque des barres (carrée, potimarron plein cadre) ----------
def app_mark():
    size = 192
    ss = 3
    s = size * ss
    k = (s * 0.97) / max(HERO.bw, HERO.bh)
    im = HERO.scaled(k)
    bb = alpha_bbox(HERO.im)
    cv = canvas(s, s)
    over(cv, to_f(im), round(s / 2 - (bb[0] + bb[2]) / 2 * k), round(s / 2 - (bb[1] + bb[3]) / 2 * k))
    out = to_img(cv).resize((size, size), Image.LANCZOS)
    p = path('src/img/cn/mark.webp')
    out.save(p, 'WEBP', quality=90, method=6, alpha_quality=100)
    print(f'{"src/img/cn/mark.webp":70s} {size}x{size} {os.path.getsize(p) / 1024:7.1f} Ko')


if __name__ == '__main__':
    what = sys.argv[2:] or ['android', 'web', 'windows', 'mark']
    if 'android' in what:
        android()
    if 'web' in what:
        web()
    if 'windows' in what:
        windows_and_favicon()
    if 'mark' in what:
        app_mark()
