import json,sys
from PIL import Image
import numpy as np
name=sys.argv[1]; tw_scale=float(sys.argv[2]) # facteur final px image / px rendu
base=json.load(open(f'/tmp/bl/{name}.json')); W0,H0=[float(x) for x in sys.argv[3:5]]
im=Image.open(f'/tmp/bl/{name}.png').convert('RGBA')
a=np.array(im)[:,:,3]; ys,xs=np.where(a>6); m=8
x0,x1,y0,y1=max(xs.min()-m,0),min(xs.max()+m,im.width),max(ys.min()-m,0),min(ys.max()+m,im.height)
im=im.crop((x0,y0,x1,y1)); cw,ch=im.size
fw,fh=round(cw*tw_scale),round(ch*tw_scale)
im=im.resize((fw,fh),Image.LANCZOS)
im.save(f'/home/user/IPTV_MAX_HOMEMADE/public/telecharger/dev-{name}.webp','WEBP',quality=86,method=6,alpha_quality=100)
cor=[((x-x0)*tw_scale,(y-y0)*tw_scale) for x,y in base['corners']]
# css px = image px / 2 (image affichée à demi-taille pour la netteté 2x)
cor=[(x/3,y/3) for x,y in cor]
# homographie (0,0),(W0,0),(W0,H0),(0,H0) -> cor
src=[(0,0),(W0,0),(W0,H0),(0,H0)]
A=[];B=[]
for (x,y),(u,v) in zip(src,cor):
    A.append([x,y,1,0,0,0,-u*x,-u*y]);B.append(u)
    A.append([0,0,0,x,y,1,-v*x,-v*y]);B.append(v)
h=np.linalg.solve(np.array(A,float),np.array(B,float)); h=list(h)+[1.0]
m=[h[0],h[3],0,h[6], h[1],h[4],0,h[7], 0,0,1,0, h[2],h[5],0,h[8]]
css=f".d3-{name}{{width:{fw/3:.1f}px;height:{fh/3:.1f}px}}\n.d3-{name} .scrh{{width:{W0}px;height:{H0}px;transform:matrix3d({','.join('%.6f'%v for v in m)})}}\n"
open(f'/tmp/bl/{name}.css','w').write(css)
import os
print(name,fw,fh,os.path.getsize(f'/home/user/IPTV_MAX_HOMEMADE/public/telecharger/dev-{name}.webp')//1024,'KB'); print(css)
