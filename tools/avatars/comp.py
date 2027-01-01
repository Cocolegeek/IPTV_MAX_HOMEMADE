# Cadrage, lumière et fond ; lancé seul : planche sheet.png
import sys,glob; from cut import *; from PIL import ImageDraw
BG=dict(starwars=(38,70,140),marvel=(138,20,32),dc=(28,92,170),potter=(24,92,84),got=(70,92,120),strange=(150,26,60),papel=(150,20,26),squid=(232,70,128))
# réglages à la main : z = taille du visage, dx/dy = décalage (parts de la case), k=licence
from tune import T,Z,NOSKIN
FHF=.47
def lum(a): return a@np.array([.3,.59,.11])
def load(k,c):
    f=f'm/{k}_{c[0]}'; 
    if not os.path.exists(f+'.json'): return
    j=json.load(open(f+'.json')); im=np.asarray(Image.open(f+'.png').convert('RGB')).astype('f4')/255; M=Image.open(f+'_m.png'); dd=ImageDraw.Draw(M); [dd.polygon([(x*512,y*512) for x,y in q],fill=0) for q in T.get(c[0],{}).get('w',[])]; m=np.asarray(M).astype('f4')/255
    n_,lb,st,_=cv2.connectedComponentsWithStats((m>.3).astype('u1')); q=lb[256,256]; m=m*cv2.dilate((lb==q).astype('u1'),np.ones((7,7))) if q else m
    p,b=src(k,c); fw=b[2]/b[3]*FH*img(p,'w1280').size[0]/img(p,'w1280').size[1]
    return dict(j=j,im=im,m=np.clip((m-.35)/.6,0,1),fw=fw)
def face(d):
    h=int(512*FH/2*.7); w=int(512*d['fw']/2*.7); return d['im'][256-h+10:256+h,256-w:256+w].reshape(-1,3)
def frame(k,c,d):
    t=T.get(c[0],{}); z=t.get('z',Z.get(k,FHF)); m=d['m']; 
    top=np.argmax((m[:, 150:362]>.5).sum(1)>12)/512; chin=.5+.55*FH
    r=FH/z; bot=1-d['j']['over'][3]
    cy=(top+chin)/2+.03*r
    if cy+r/2>bot: cy=bot-r/2
    if cy-r/2>top-.05*r: cy=max(top-.05*r+r/2, 0) if top-.05*r+r/2+r/2<=bot else cy
    L=[];R=[]
    for yy in range(int(max(top,0)*512)+6,int((.5+.2*FH)*512),4): # contour de la tête, ligne par ligne, autour du visage
        l=rr=256
        if m[yy,256]<.5: continue
        while l>0 and m[yy,l]>.5: l-=1
        while rr<511 and m[yy,rr]>.5: rr+=1
        L.append(l);R.append(rr)
    hx=((np.median(L)+np.median(R))/2/512+.5)/2 if L else .5
    return hx-r/2-t.get('dx',0)*r, cy-r/2-t.get('dy',0)*r, r
def tile(k,c,d,ref,N=256):
    x,y,r=frame(k,c,d); box=(x*512,y*512,(x+r)*512,(y+r)*512)
    med=np.median(face(d),0); 
    if c[0] in NOSKIN: L=lum(med); g=np.ones(3)*np.clip(np.log(.42)/np.log(L),.65,1.25) if NOSKIN[c[0]] is None else np.ones(3)*NOSKIN[c[0]]
    else:
        tgt=np.array(ref); g=np.clip(1+.8*(np.log(tgt)/np.log(np.clip(med,.02,.98))-1),.42,1.5)
    g=g*T.get(c[0],{}).get('g',1)
    im=Image.fromarray((np.clip(d['im'],0,1)**g*255).astype('u1')).transform((N,N),Image.EXTENT,box,Image.BICUBIC)
    m=Image.fromarray((d['m']*255).astype('u1')).transform((N,N),Image.EXTENT,box,Image.BICUBIC)
    yy,xx=np.mgrid[0:N,0:N]/N; q=np.clip(np.hypot(xx-.5,yy-.38)/.8,0,1)[...,None]; b=np.array(BG[k])/255
    hi=np.clip(b*1.25+.10,0,1); lo=b*.55; bg=hi*(1-q)+lo*q
    a=np.asarray(m)[...,None]/255.; o=np.asarray(im)/255.*a+bg*(1-a)
    return Image.fromarray((o*255).astype('u1')),[x,y,r,*g]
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
