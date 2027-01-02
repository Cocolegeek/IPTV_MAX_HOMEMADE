# Comme grid.py, après les retouches de tune.py : python3 after.py <id…> → after.png
from comp import *
ids=sys.argv[1:]; S=640; W=Image.new('RGB',(3*S,S*(-(-len(ids)//3)))); dr=ImageDraw.Draw(W)
for q,i in enumerate(ids):
    k,c=next((k,c) for k in C for c in C[k] if c[0]==i); d=load(k,c); m=d['m'][...,None]
    a=Image.fromarray(((d['im']*m+np.array([0,.6,.2])*(1-m))*255).astype('u1')).resize((S,S)); x0,y0=q%3*S,q//3*S; W.paste(a,(x0,y0))
    for g in range(1,20):
        f='white' if g%2==0 else (110,110,110); dr.line((x0+g*32,y0,x0+g*32,y0+6 if g%2 else y0+S),fill=f); dr.line((x0,y0+g*32,x0+6 if g%2 else x0+S,y0+g*32),fill=f)
        if g%2==0: dr.text((x0+g*32+1,y0),f'.{g*5:02d}',fill='yellow'); dr.text((x0,y0+g*32),f'.{g*5:02d}',fill='yellow')
    x,y,r=frame(k,c,d); dr.rectangle((x0+x*S,y0+y*S,x0+(x+r)*S,y0+(y+r)*S),outline='red')
W.save('after.png')
