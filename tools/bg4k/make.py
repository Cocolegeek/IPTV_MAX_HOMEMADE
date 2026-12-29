# Fond sombre sobre : dégradé doux, une lueur rouge très discrète en haut à gauche, une lueur bleu nuit en bas à droite, grain léger contre les bandes.
import numpy as np
from PIL import Image
W,H=3840,2160
rng=np.random.default_rng(29)
y,x=np.mgrid[0:H,0:W].astype(np.float32)
x/=W; y/=H
top=np.array([16,17,24],np.float32); bot=np.array([8,9,13],np.float32)
img=top+(bot-top)*y[...,None]
def glow(cx,cy,rx,ry,col,k):
    d=((x-cx)/rx)**2+((y-cy)/ry)**2
    return np.exp(-d*1.8)[...,None]*np.array(col,np.float32)*k
img+=glow(.08,.0,.62,.7,(238,28,37),.13)
img+=glow(.95,1.0,.7,.6,(45,60,110),.30)
img+=rng.normal(0,1.3,(H,W,1)).astype(np.float32)
im=Image.fromarray(np.clip(img,0,255).astype(np.uint8))
im.save('src/img/bg4k.webp','WEBP',quality=92,method=6)
im.resize((1280,720),Image.LANCZOS).save('src/img/bg4k-s.webp','WEBP',quality=92,method=6)
