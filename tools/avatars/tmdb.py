# Visuels TMDB, gardés dans ./c (dossier de travail, hors du dépôt).
import json,os,urllib.request,concurrent.futures as cf
from io import BytesIO
from PIL import Image,ImageDraw
import cv2,numpy as np
ICI=os.path.dirname(os.path.abspath(__file__))
def raw(u):
    for _ in range(3):
        try: return urllib.request.urlopen(u,timeout=20).read()
        except Exception as e: err=e
    return b''
def img(p,s='w780'):
    f='c/'+s+p.replace('/','_')
    if not os.path.exists(f):
        b=raw(f'https://image.tmdb.org/t/p/{s}{p}')
        if not b: return None
        open(f,'wb').write(b)
    return Image.open(f).convert('RGB')
os.makedirs('c',exist_ok=True)
C=json.load(open(ICI+'/choix.json'))  # licence : [identifiant, visuel, visage (x, y, largeur, hauteur en parts)]
