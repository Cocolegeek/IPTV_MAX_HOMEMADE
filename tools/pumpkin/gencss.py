#!/usr/bin/env python3
"""Imprime le CSS du potimarron en volume (@keyframes cnV0..cnV8 : fondus des 9 vues calés sur l'orbite, cnPx : glissement du bouton lecture)
d'après sprites.json, ainsi que les boîtes des calques. À coller dans src/style.css (bloc « Potimarron en volume »)."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
d = json.load(open(os.path.join(HERE, 'sprites.json')))
U = d['peaks']; S = d['playShift']; K = len(U); B = d['boxes']
EPS = 1.2  # la vue du dessous s'éteint (et se rallume au retour) en EPS % de la période, cachée par la vue pleine : le liseré de la silhouette change en douceur

def n(x):
    s = ('%.2f' % x).rstrip('0').rstrip('.')
    return s if s else '0'

def pts_view(i):
    if i == 0:
        p = [(0, 1), (U[1], 1), (U[1] + EPS, 0), (100 - U[1] - EPS, 0), (100 - U[1], 1), (100, 1)]
    elif i == K - 1:
        p = [(0, 0), (U[K - 2], 0), (50, 1), (100 - U[K - 2], 0), (100, 0)]
    elif i == K - 2:
        p = [(0, 0), (U[K - 3], 0), (U[K - 2], 1), (100 - U[K - 2], 1), (100 - U[K - 3], 0), (100, 0)]
    else:
        p = [(0, 0), (U[i - 1], 0), (U[i], 1), (U[i + 1], 1), (U[i + 1] + EPS, 0), (100 - U[i + 1] - EPS, 0), (100 - U[i + 1], 1), (100 - U[i], 1), (100 - U[i - 1], 0), (100, 0)]
    out = []
    for a, b in p:
        if out and abs(out[-1][0] - a) < 1e-9:
            assert out[-1][1] == b, (i, a, b, out[-1])
            continue
        out.append((a, b))
    for x, y in zip(out, out[1:]):
        assert x[0] < y[0], (i, x, y)
    return out

lines = []
for i in range(K):
    lines.append('@keyframes cnV%d{%s}' % (i, ''.join('%s%%{opacity:%d}' % (n(a), b) for a, b in pts_view(i))))
# décalage du bouton : même découpage du temps, valeurs mesurées sur les rendus
fw = [(U[i], S[i]) for i in range(K)] + [(100 - U[i], S[i]) for i in range(K - 2, -1, -1)]
tx = lambda v: '-webkit-transform:translateX(%s%%);transform:translateX(%s%%)' % (n(v), n(v))
lines.append('@keyframes cnPx{%s}' % ''.join('%s%%{%s}' % (n(a), tx(b)) for a, b in fw))
print('\n'.join(lines))
print()
for k in ('body', 'stem', 'play', 'mir'):
    b = B[k]
    print(k, 'left:%s%%;top:%s%%;width:%s%%;height:%s%%' % tuple(n(v) for v in b))
