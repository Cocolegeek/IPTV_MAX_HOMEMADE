import sys; from PIL import Image,ImageDraw; import numpy as np
ids=sys.argv[1:]; W=Image.new('RGB',(4*480,480*(-(-len(ids)//4)))); d=ImageDraw.Draw(W)
import glob
for q,i in enumerate(ids):
    f=glob.glob(f'm/*_{i}.png')[0]; a=Image.open(f).convert('RGB'); m=Image.open(f[:-4]+'_m.png'); t=Image.composite(a,Image.new('RGB',a.size,(0,90,0)),m).resize((480,480)); x0,y0=q%4*480,q//4*480; W.paste(t,(x0,y0))
    for g in range(1,20): d.line((x0+g*24,y0,x0+g*24,y0+480),fill=(255,255,255) if g%2==0 else (90,90,90)); d.line((x0,y0+g*24,x0+480,y0+g*24),fill=(255,255,255) if g%2==0 else (90,90,90))
    for g in range(2,20,2): d.text((x0+g*24+1,y0),f'.{g*5:02d}',fill='yellow'); d.text((x0,y0+g*24),f'.{g*5:02d}',fill='yellow')
    d.text((x0+4,y0+466),i,fill='red')
W.save('grid.png')
