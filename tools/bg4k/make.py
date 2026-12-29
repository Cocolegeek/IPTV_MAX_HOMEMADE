import numpy as np
from PIL import Image, ImageFilter
W,H=3840,2160
rng=np.random.default_rng(29)
y,x=np.mgrid[0:H,0:W].astype(np.float32)
x/=W; y/=H
base=np.array([11,12,17],np.float32)
img=np.ones((H,W,3),np.float32)*base
def glow(cx,cy,rx,ry,col,k):
    d=((x-cx)/rx)**2+((y-cy)/ry)**2
    return np.exp(-d*1.6)[...,None]*np.array(col,np.float32)*k
# nappes de lumière : rouge potimarron, orange, braise, un peu de bleu nuit pour le contraste
img+=glow(.12,.05,.55,.45,(238,28,37),.52)
img+=glow(.88,.98,.60,.50,(255,120,40),.36)
img+=glow(.62,.30,.35,.30,(170,25,80),.26)
img+=glow(.30,.80,.45,.35,(40,70,170),.28)
# rubans doux
for i,(a,ph,col,k) in enumerate([(.10,0.0,(238,60,40),.10),(.07,2.1,(255,150,60),.07),(.09,4.0,(120,30,90),.08)]):
    c=.35+.14*i+a*np.sin(x*5.2+ph)+.05*np.sin(x*11+ph*2)
    band=np.exp(-((y-c)/(.045+.015*i))**2)
    img+=band[...,None]*np.array(col,np.float32)*k*1.8*(0.6+0.4*np.sin(x*3+ph))[...,None]
# vignette
v=1-0.55*(((x-.5)*1.1)**2+((y-.5)*1.1)**2)
img*=np.clip(v,.35,1)[...,None]
# grain léger contre les bandes de couleur
img+=rng.normal(0,1.6,(H,W,1)).astype(np.float32)
img=np.clip(img,0,255).astype(np.uint8)
im=Image.fromarray(img)
im.save('/tmp/gen/bg4k.webp','WEBP',quality=74,method=6)
im.resize((1280,720),Image.LANCZOS).save('/tmp/gen/bg4k-s.webp','WEBP',quality=76,method=6)
