# Grille pour placer les zones de tune.py, après détourage et retouches : python3 after.py <id…> → after.png (cadre rouge : la case)
from comp import *
ids=sys.argv[1:]; S=960; n=2; W=Image.new('RGB',(n*S,S*(-(-len(ids)//n)))); dr=ImageDraw.Draw(W)
for q,i in enumerate(ids):
    k,c=next((k,c) for k in C for c in C[k] if c[0]==i); d=load(k,c); m=d['m'][...,None]; z=1 if k in ANIME else d['z0']; x,y,r=frame(k,c,d); p=.03*r; X,Y,RR=x-p,y-p,r+2*p
    a=Image.fromarray(((d['im']*m+np.array([0,.6,.2])*(1-m))*255).astype('u1')).transform((S,S),Image.EXTENT,(X*N,Y*N,(X+RR)*N,(Y+RR)*N),Image.BICUBIC); x0,y0=q%n*S,q//n*S; W.paste(a,(x0,y0))
    for g in range(-20,60):
        v=g/40; u=(v-.5)*z+.5; gx=(u-X)/RR*S; gy=(u-Y)/RR*S; f=(255,255,255) if g%4==0 else (120,120,120); L=S if g%4==0 else 10
        if 0<=gx<S: dr.line((x0+gx,y0,x0+gx,y0+L),fill=f); g%2 or dr.text((x0+gx+1,y0+2),f'{v:.2f}',fill='yellow',stroke_width=1,stroke_fill='black')
        if 0<=gy<S: dr.line((x0,y0+gy,x0+L,y0+gy),fill=f); g%2 or dr.text((x0+1,y0+gy),f'{v:.2f}',fill='yellow',stroke_width=1,stroke_fill='black')
    dr.rectangle((x0+(x-X)/RR*S,y0+(y-Y)/RR*S,x0+(x+r-X)/RR*S,y0+(y+r-Y)/RR*S),outline='red'); dr.text((x0+40,y0+20),i,fill='red',stroke_width=1,stroke_fill='white')
W.save('after.png')
