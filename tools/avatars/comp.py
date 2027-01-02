# Cadrage, lumière et fond ; lancé seul : planche sheet.png
import sys,glob; from cut import *; from PIL import ImageDraw
BG=dict(starwars=(38,70,140),marvel=(138,20,32),dc=(28,92,170),potter=(24,92,84),got=(70,92,120),strange=(150,26,60),papel=(150,20,26),squid=(232,70,128),
 friends=(112,76,176),maze=(58,104,72),pirates=(18,104,122),bb=(28,110,62),boys=(36,64,118),vikings=(58,92,126),hunger=(186,92,24),wednesday=(92,70,158),bridgerton=(92,136,196),sexed=(222,96,70),twilight=(88,34,64),dune=(190,118,56),hotd=(132,22,26),op=(36,128,196),nar=(222,112,30),dbz=(226,140,22),avatar=(14,110,126))
# réglages à la main : z = taille du visage (1 = comme les autres), dx/dy = décalage (parts de la case), m = repères (yeux x y, bouche x y)
from tune import T,NOSKIN
def lum(a): return a@np.array([.3,.59,.11])
MK=json.load(open('marks.json')) if os.path.exists('marks.json') else {}
def soft(P,z=1): # zones à bord doux, données pour un visage de 0,40 de la découpe (z : autre taille)
    P=[[((x-.5)*z+.5 if 0<x<1 else (x-.5)*9+.5,(y-.5)*z+.5 if 0<y<1 else (y-.5)*9+.5) for x,y in q] for q in P]
    M=Image.new('L',(N*2,N*2)); dd=ImageDraw.Draw(M); [dd.polygon([(x*N*2,y*N*2) for x,y in q],fill=255) for q in P]
    return cv2.GaussianBlur(np.asarray(M.resize((N,N),Image.BOX)).astype('f4')/255,(5,5),0)
def load(k,c):
    f=f'm/{k}_{c[0]}'
    if not os.path.exists(f+'.json'): return
    j=json.load(open(f+'.json')); im=np.asarray(Image.open(f+'.png').convert('RGB')).astype('f4')/255; m=np.asarray(Image.open(f+'_m.png')).astype('f4')/255; t=T.get(c[0],{}); z0=j['fh']/.40
    if 'w' in t: m=m*(1-soft(t['w'],z0))
    if 'e' in t: m=m*(1-soft(t['e'],z0))
    if 'E' in t: m=m*(1-soft(t['E']))
    if 'P' in t: m=np.maximum(m,soft(t['P']))
    for q,lo,hi in t.get('d',[]): z=soft([q],z0); m=m*(1-z*np.clip((cv2.GaussianBlur(lum(im).astype('f4'),(3,3),0)-lo)/(hi-lo),0,1))
    n_,lb,st,_=cv2.connectedComponentsWithStats((m>.3).astype('u1')); q=lb[N//2,N//2]; m=m*cv2.dilate((lb==q).astype('u1'),np.ones((9,9))) if q else m
    d=dict(j=j,im=im,m=np.clip((m-.12)/(.45 if k in ANIME else .8),0,1),mk=[(v-.5)*z0+.5 for v in t['m']] if 'm' in t else MK.get(c[0]),z0=z0)
    if 'F' in t: # à effacer, en 384e de la case finie (plus simple à lire sur la planche)
        x,y,r=d['fr']=frame(k,c,d); M=Image.new('L',(N*2,N*2)); dd=ImageDraw.Draw(M)
        for q in t['F']: dd.polygon([((x+(a*9 if a<0 else a*1.3 if a>383 else a)/384*r)*N*2,(y+(b*1.3 if b>383 else b)/384*r)*N*2) for a,b in q],fill=255)
        d['m']=d['m']*(1-cv2.GaussianBlur(np.asarray(M.resize((N,N),Image.BOX)).astype('f4')/255,(5,5),0))
    return d
# Partout la même taille de visage (distance entre les yeux et la bouche) et la même hauteur des yeux.
EM,EYE=.166,.46
def face(d):
    x,y,a,b=d['mk']; e=np.hypot(x-a,y-b); cx,cy=(x+a)/2,(y+b)/2
    return d['im'][int((cy-.75*e)*N):int((cy+.75*e)*N),int((cx-.7*e)*N):int((cx+.7*e)*N)].reshape(-1,3)
def frame(k,c,d):
    if 'fr' in d: return d['fr']
    t=T.get(c[0],{}); m=d['m']; o=d['j']['over']; z0=d['z0']
    if 'a' in t or 'A' in t: # dessins et casques : milieu du visage, hauteur des yeux, côté de la case, place des yeux dans la case
        z0=z0 if 'a' in t else 1; x,y,r,*p=t.get('a') or t['A']; x=(x-.5)*z0+.5; y=(y-.5)*z0+.5; r*=z0; Y=y-(p[0] if p else EYE)*r
        return x-r/2, max(Y,o[1]) if o[1]>0 else Y, r
    if not d['mk']: return 0,0,1
    x,y,a,b=d['mk']; e=float(np.hypot(x-a,y-b)); r=e/(EM*t.get('z',1))
    L=[];R=[];cx0=int((x+a)/2*N)
    for yy in range(int((y-1.1*e)*N),int((b+.1*e)*N),8): # contour de la tête autour du visage
        if yy<0 or yy>=N or m[yy,cx0]<.5: continue
        l=rr=cx0; row=m[yy]
        while l>0 and row[l]>.5: l-=1
        while rr<N-1 and row[rr]>.5: rr+=1
        L.append(max(l,cx0-2.2*e*N)); R.append(min(rr,cx0+2.2*e*N))
    fx=(x+a)/2; hx=(np.median(L)+np.median(R))/2/N if L else fx
    X=.45*fx+.55*hx-r/2-t.get('dx',0)*r; Y=y-EYE*r-t.get('dy',0)*r
    top=o[1]; bot=1-o[3]
    if Y+r>bot: Y=bot-r
    # Haut du crâne coupé par l'affiche : la coupe tombe sur le bord de la case.
    if Y<top and m[min(N-1,int(top*N)+6)].max()>.5 and top>0: Y=top
    return X,Y,r
def comp(im,m,b,S): # même recette que make() dans avhead.js : le bord prend la couleur du personnage, pas celle de l'ancien fond
    a=m[...,None]; k=a**4; lo=lambda z,n: np.asarray(cv2.resize(z.astype('f4'),(n,n),interpolation=cv2.INTER_AREA))
    u=np.zeros((S,S,3),'f4'); w=np.zeros((S,S,1),'f4')
    for n in (16,64):
        p=cv2.resize(lo(im*k,S//(512//n) if S>=512 else n),(S,S),interpolation=cv2.INTER_LINEAR); q=cv2.resize(lo(k[...,0],S//(512//n) if S>=512 else n),(S,S),interpolation=cv2.INTER_LINEAR)[...,None]
        h=1-(1-q)**4; u=u*(1-h)+p/np.maximum(q,1e-4)*h; w=w*(1-h)+h
    f=im*a+u*(1-a)*1.0+(1-a)*(1-w)*im
    yy,xx=np.mgrid[0:S,0:S]/S; q=np.clip(np.hypot(xx-.5,yy-.38)/.8,0,1)[...,None]; b=np.array(b)/255
    return f*a+(np.clip(b*1.25+.10,0,1)*(1-q)+b*.55*q)*(1-a)
def tile(k,c,d,ref,S=512):
    x,y,r=frame(k,c,d); box=(x*N,y*N,(x+r)*N,(y+r)*N); med=np.median(face(d),0) if d['mk'] else np.full(3,.5)
    if c[0] in NOSKIN or k in ANIME: v=NOSKIN.get(c[0],1); g=np.ones(3)*(np.clip(np.log(.42)/np.log(lum(med)),.65,1.25) if v is None else v)
    else: g=np.clip(1+.8*(np.log(np.array(ref))/np.log(np.clip(med,.02,.98))-1),.42,1.5)
    g=g*T.get(c[0],{}).get('g',1)
    W=lambda z: np.asarray(Image.fromarray((np.clip(z,0,1)*255).astype('u1')).transform((S,S),Image.EXTENT,box,Image.BICUBIC)).astype('f4')/255
    return Image.fromarray((np.clip(comp(W(d['im'])**g,W(d['m']),BG[k],S),0,1)*255).astype('u1')),[x,y,r,*g]
if __name__=='__main__':
    ks=sys.argv[1:] or [k for k in C if all(os.path.exists(f'm/{k}_{c[0]}.json') for c in C[k])]
    W=Image.new('RGB',(5*210*(2 if len(ks)>2 else 1),210*((len(ks)+1)//2 if len(ks)>2 else len(ks))),(20,18,22)); dr=ImageDraw.Draw(W)
    out={}
    for n,k in enumerate(ks):
        ref=(.70,.50,.40)
        for i,c in enumerate(C[k]):
            d=load(k,c)
            if not d: continue
            t,p=tile(k,c,d,ref); out[c[0]]=p
            mk=Image.new('L',(400,400)); ImageDraw.Draw(mk).rounded_rectangle((0,0,399,399),40,fill=255)
            two=len(ks)>2; xy=((n%2 if two else 0)*1050+i*210+5,(n//2 if two else n)*210+5)
            W.paste(t.resize((200,200),Image.LANCZOS),xy,mk.resize((200,200),Image.LANCZOS))
    W.save('sheet.png'); json.dump(out,open('params.json','w'))
