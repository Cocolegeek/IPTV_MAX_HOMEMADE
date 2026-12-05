"""Gouttelettes d'eau peintes sur les rendus du potimarron (effet « fruit frais »).

Les perles sont posées en 3D sur le corps (angle `theta` autour de l'axe, `polar` depuis le haut), puis projetées dans l'image avec
exactement la caméra de scene.html : elles suivent donc la rotation du corps, se resserrent près de la silhouette et disparaissent
quand la surface tourne le dos à la caméra. Chaque perle : ombre douce, reflet clair en bas à droite (caustique), liseré sombre en haut
à gauche, grand reflet blanc en haut à gauche et petit éclat opposé.
"""
import math
import numpy as np
from PIL import Image, ImageFilter

# --- géométrie de scene.html (corps : mêmes formules que bodyPoint) ---
N, SY, GV = 6, 0.84, 0.24
PITCH = 14.0  # inclinaison de la caméra (degrés) : lue par runall.sh pour les rendus
FOV, CAM, TARGET = 23.0, np.array([0, 0.08, 7.2]), np.array([0, 0.12, 0])

# (theta, polar, rayon en unités de scène, étirement vertical) : trois perles sur les lobes de gauche et de droite
DROPS = [(-1.02, 1.30, 0.066, 1.25), (-0.93, 1.52, 0.040, 1.15), (1.00, 1.60, 0.036, 1.2)]


def surface(theta, polar):
    d = np.array([math.sin(polar) * math.sin(theta), math.cos(polar), math.sin(polar) * math.cos(theta)])
    groove = ((1 - math.cos(N * theta)) / 2) ** 2.4
    r = 1 - GV * groove * math.sin(polar) ** 0.7
    r *= 1 - 0.20 * math.exp(-((polar / 0.36) ** 2)) - 0.14 * math.exp(-(((math.pi - polar) / 0.34) ** 2))
    v = d * r
    v[0] *= 1.16
    v[1] *= SY
    v[2] *= 1.16
    return v


def rot(v, pitch_deg, yaw_deg):
    p, y = math.radians(pitch_deg), math.radians(yaw_deg)
    ry = np.array([[math.cos(y), 0, math.sin(y)], [0, 1, 0], [-math.sin(y), 0, math.cos(y)]])
    rx = np.array([[1, 0, 0], [0, math.cos(p), -math.sin(p)], [0, math.sin(p), math.cos(p)]])
    return ry @ rx @ v  # Euler 'YXZ' de three.js


def _camera():
    zc = CAM - TARGET
    zc = zc / np.linalg.norm(zc)
    xc = np.cross([0, 1, 0], zc)
    xc = xc / np.linalg.norm(xc)
    yc = np.cross(zc, xc)
    return xc, yc, zc


def project(p, size):
    xc, yc, zc = _camera()
    q = p - CAM
    cx, cy, cz = q @ xc, q @ yc, q @ zc
    t = math.tan(math.radians(FOV) / 2)
    return (cx / -cz / t + 1) / 2 * size, (1 - cy / -cz / t) / 2 * size, -cz


def _smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def _patch(r, stretch, facing):
    """Une perle (RGBA float 0-1, centrée) de rayon r px ; `facing` = cosinus de l'angle avec la caméra."""
    S = 3
    r, stretch, facing = float(r), float(stretch), float(facing)
    rx, ry = r * max(0.40, facing ** 0.7), r * stretch
    side = int(math.ceil(2 * max(rx, ry) * 2.2)) | 1
    Ns = side * S
    yy, xx = np.mgrid[0:Ns, 0:Ns].astype(np.float32)
    c = (Ns - 1) / 2
    x, y = (xx - c) / (S * rx), (yy - c) / (S * ry)
    rho = np.hypot(x, y)
    edge = 1.0 / (S * min(rx, ry))
    inside = np.clip((1.0 - rho) / (2 * edge) + 0.5, 0, 1)
    ux, uy = x / np.maximum(rho, 1e-6), y / np.maximum(rho, 1e-6)
    dl = ux * -0.70 + uy * -0.71  # > 0 vers le haut à gauche (côté de la lumière)
    out = np.zeros((Ns, Ns, 4), np.float32)

    def over(rgb, a):
        a = np.clip(a, 0, 1)[..., None]
        oa = a + out[..., 3:4] * (1 - a)
        out[..., :3] = (np.array(rgb, np.float32) / 255 * a + out[..., :3] * out[..., 3:4] * (1 - a)) / np.maximum(oa, 1e-6)
        out[..., 3:4] = oa

    # ombre douce vers le bas à droite, hors de l'empreinte de la perle
    sh = np.zeros((Ns, Ns), np.float32)
    off_x, off_y = int(0.30 * rx * S), int(0.42 * ry * S)
    sh[off_y:, off_x:] = inside[:Ns - off_y, :Ns - off_x]
    sh = np.asarray(Image.fromarray((sh * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.30 * max(rx, ry) * S)), np.float32) / 255
    over((48, 6, 4), sh * 0.42 * (1 - inside * 0.92))
    # corps de la perle : éclaircit, plus lumineux vers le bas à droite
    t = np.clip(0.5 + 0.35 * (x + y), 0, 1)
    over((255, 226, 158), (0.10 + 0.30 * t) * inside)
    ring = _smooth(0.76, 0.97, rho) * inside
    over((112, 28, 6), 0.55 * ring * np.clip(dl * 1.4, 0, 1))                      # liseré sombre côté lumière
    over((255, 240, 192), 0.78 * ring * np.clip(-dl * 1.3, 0, 1) ** 1.2)           # caustique côté opposé
    # grand reflet (ellipse inclinée) et petit éclat
    a = math.radians(-30)
    u = (x + 0.36) * math.cos(a) + (y + 0.42) * math.sin(a)
    v = -(x + 0.36) * math.sin(a) + (y + 0.42) * math.cos(a)
    over((255, 255, 255), 0.96 * np.exp(-((u / 0.36) ** 2 + (v / 0.20) ** 2) * 1.6) * inside)
    over((255, 255, 255), 0.62 * np.exp(-(((x - 0.42) ** 2 + (y - 0.48) ** 2) / 0.13 ** 2) * 2) * inside)
    img = Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA').resize((side, side), Image.LANCZOS)
    return img


def paint(im, yaw_deg, pitch_deg, drops=DROPS):
    """Peint les gouttelettes sur un rendu carré (RGBA) fait à ce lacet et cette inclinaison ; renvoie une nouvelle image."""
    im = im.convert('RGBA').copy()
    size = im.width
    unit = size / 2 / math.tan(math.radians(FOV) / 2) / CAM[2]  # pixels par unité de scène à la distance du fruit
    e = 0.002
    for theta, polar, r, stretch in drops:
        P = surface(theta, polar)
        du = surface(theta + e, polar) - surface(theta - e, polar)
        dv = surface(theta, polar + e) - surface(theta, polar - e)
        n = np.cross(du, dv)
        n = n / np.linalg.norm(n)
        if n @ P < 0:
            n = -n
        Pw = rot(P, pitch_deg, yaw_deg)
        nw = rot(n, pitch_deg, yaw_deg)
        to_cam = CAM - Pw
        facing = float(nw @ (to_cam / np.linalg.norm(to_cam)))
        if facing < 0.10:
            continue
        x, y, depth = project(Pw + nw * r * 0.2, size)
        patch = _patch(r * unit * (CAM[2] / depth), stretch, facing)
        a = np.asarray(patch, np.float32)
        a[..., 3] *= float(_smooth(0.10, 0.34, facing))
        patch = Image.fromarray(a.astype(np.uint8), 'RGBA')
        px, py = round(float(x) - patch.width / 2), round(float(y) - patch.height / 2)
        if px >= 0 and py >= 0 and px + patch.width <= size and py + patch.height <= size:
            im.alpha_composite(patch, (px, py))
    return im
