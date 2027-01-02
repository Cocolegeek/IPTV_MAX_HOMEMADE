# Images génériques (animaux, planètes) : images finies out/<nom>.png, 512 x 512, à convertir en public/avg/g-<id>.webp (qualité 88).
# Dans un dossier de travail : a/<nom>.jpg (photo Unsplash, 3000 de large), a/<nom>_m.png (détourage BiRefNet, comme cut.py), p_<planète>.img (photo NASA).
# Photos : https://images.unsplash.com/photo-<identifiant>
PHOTOS={'lion2': '1614027164847-1b28cfe1df60', 'tiger': '1561731216-c3a4d99437d5', 'fox2': '1516934024742-b461fba47600', 'panda': '1564349683136-77e08dba1ef7', 'dog5': '1543466835-00a7907e9de1', 'husky': '1605568427561-40dd23c2acea', 'cat3': '1518791841217-8f162f1e1131', 'cat4': '1533738363-b7f9aef128ce', 'pug': '1517849845537-4d257902454a', 'raccoon': '1497752531616-c3afd9760a11', 'monkey': '1540573133985-87b6da6d54a9', 'giraffe': '1547721064-da6cfb341d50'}
import sys,os,numpy as np,cv2
from PIL import Image
S=512
# nom: (centre x, haut de tête y, côté en part de la largeur, fond, gamma)
A=dict(
lion2=(.52,.0,1.02,(150,84,30),.8),tiger=(.5,.02,.9,(30,104,96),1),fox2=(.5,.11,1.0,(44,96,150),.8),panda=(.64,.0,.66,(60,132,84),1),
dog5=(.47,.07,.72,(48,110,176),1),husky=(.455,.03,.64,(96,82,176),1),pug=(.52,.34,.92,(206,150,30),.85),cat3=(.36,.0,.5,(168,70,96),1),
cat4=(.56,.1,1.0,(70,84,120),1),monkey=(.5,.03,.54,(110,140,60),1),gorilla=(.515,.13,.5,(56,96,86),.9),
raccoon=(.66,.1,.46,(80,90,160),1),owl=(.33,.05,.7,(118,70,40),1),giraffe=(.52,.03,.95,(36,120,160),1),leopard=(.64,.1,.55,(150,110,40),1),llama=(.56,.0,.45,(190,90,120),1),koala=(.5,.1,.45,(70,130,120),1))
def fond(b):
    yy,xx=np.mgrid[0:S,0:S]/S; q=np.clip(np.hypot(xx-.5,yy-.38)/.8,0,1)[...,None]; b=np.array(b)/255
    return np.clip(b*1.25+.10,0,1)*(1-q)+b*.55*q
def comp(n,t=None):
    cx,y,s,b,g=t or A[n]; im=Image.open(f'a/{n}.jpg').convert('RGB'); W,H=im.size; M=Image.open(f'a/{n}_m.png').resize((W,H),Image.BICUBIC)
    a=s*W; box=(cx*W-a/2,y*H-.06*a,cx*W+a/2,y*H+.94*a); N=1024
    i=np.asarray(im.transform((N,N),Image.EXTENT,box,Image.BICUBIC) if a<N*1.2 else im.crop([int(v) for v in box]).resize((N,N),Image.LANCZOS)).astype('f4')/255
    m=np.asarray(M.transform((N,N),Image.EXTENT,box,Image.BICUBIC)).astype('f4')/255
    m=np.clip((m-.1)/.82,0,1)[...,None]; k=(m>.97).astype('f4')
    # bord : couleur du coeur de l'animal étalée vers l'extérieur, pour effacer l'ancien décor
    u=np.zeros_like(i); w=np.zeros_like(m)
    for sg in (60,20,7):
        p=cv2.GaussianBlur(i*k,(0,0),sg); q=cv2.GaussianBlur(k,(0,0),sg)[...,None]; h=np.clip(q*8,0,1); u=u*(1-h)+p/np.maximum(q,1e-4)*h
    e=np.clip((m-.55)/.45,0,1)**1.5; f=(i*e+u*(1-e))**g
    o=Image.fromarray((np.clip(f*m,0,1)*255).astype('u1')).resize((S,S),Image.LANCZOS); z=np.asarray(Image.fromarray((m[...,0]*255).astype('u1')).resize((S,S),Image.LANCZOS)).astype('f4')[...,None]/255
    return Image.fromarray((np.clip(np.asarray(o).astype('f4')/255+fond(b)*(1-z),0,1)*255).astype('u1'))
N=1024; yy,xx=(np.mgrid[0:N,0:N]+.5)/N
def etoiles(k):
    r=np.random.RandomState(k); a=np.zeros((N,N),'f4')
    for _ in range(46): cv2.circle(a,(r.randint(N),r.randint(N)),int(r.choice([1,1,2,2,3])),float(r.uniform(.25,.8)),-1,cv2.LINE_AA)
    return cv2.GaussianBlur(a,(0,0),.9)[...,None]
def fin(rgb,a,b,k):
    f=cv2.resize(fond(b).astype('f4'),(N,N)); f=f+(1-f)*etoiles(k)
    o=np.clip(rgb*a+f*(1-a),0,1); return Image.fromarray((o*255).astype('u1')).resize((S,S),Image.LANCZOS)
def globe(n,c,r,b,k,R=.385,rot=0,g=1.):
    im=Image.open(f'p_{n}.img').convert('RGB'); W=im.size[0]; im=im.rotate(rot,Image.BICUBIC,center=(c[0]*W,c[1]*W)); q=r*W*.5/R
    i=np.asarray(im.transform((N,N),Image.EXTENT,(c[0]*W-q,c[1]*W-q,c[0]*W+q,c[1]*W+q),Image.BICUBIC)).astype('f4')/255
    d=np.hypot(xx-.5,yy-.5)/R; a=np.clip((1-d)*R*N+.5,0,1)[...,None]
    z=np.sqrt(np.clip(1-d**2,0,1)); l=np.clip(((xx-.5)/R*-.38+(yy-.5)/R*-.38+z*.8)*.95+.24,.09,1)**.8 # lumière venue d'en haut à gauche
    return fin(np.clip(i**g*1.18*l[...,None],0,1),a,b,k)
def saturne(b,k):
    im=Image.open('p_saturne.img').convert('RGB'); W,H=im.size; cx,cy=.5055*W,.507*H; q=.43*W; im=im.rotate(20,Image.BICUBIC,center=(cx,cy)).crop([int(v) for v in (cx-q,cy-q,cx+q,cy+q)]).resize((N,N),Image.LANCZOS)
    i=np.asarray(im).astype('f4')/255; L=i.max(2); a=np.clip((L-.05)/.12,0,1); d=np.hypot(xx-.5,yy-.5)
    m=(L>.06).astype('u1'); n,lb,st,_=cv2.connectedComponentsWithStats(m); a=a*(lb==(1+st[1:,4].argmax()))
    a=np.maximum(a,np.clip((.186-d)*N/3,0,1)); a=cv2.GaussianBlur(a.astype('f4'),(0,0),.8)[...,None]
    return fin(np.clip(i**.85*1.25,0,1),a,b,k)
if __name__=='__main__':
    os.makedirs('out',exist_ok=True)
    for n in PHOTOS: comp(n).save(f'out/{n}.png')
    O=dict(terre=globe('terre',(.5,.497),.443,(40,60,150),1,g=.9),mars=globe('mars',(.5,.5),.497,(120,40,40),2,g=.95),jupiter=globe('jupiter',(.4965,.4975),.458,(110,62,140),3),saturne=saturne((24,104,120),4))
    for n,o in O.items(): o.save(f'out/{n}.png')
