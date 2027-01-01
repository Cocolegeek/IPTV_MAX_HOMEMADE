# Découpe autour du visage et détourage (BiRefNet-portrait) : m/<licence>_<id>.png et _m.png
import sys; from tmdb import *; import onnxruntime as ort, time
so=ort.SessionOptions(); so.intra_op_num_threads=os.cpu_count(); so.enable_cpu_mem_arena=False; so.enable_mem_pattern=False; S=None
FH,EY=.40,.5
def src(k,c): return c[1],c[2]
def seg(im):
    global S
    if S is None: S=ort.InferenceSession(os.environ.get('BIREFNET','biref.onnx'),so,providers=['CPUExecutionProvider'])
    a=np.asarray(im.resize((1024,1024),Image.LANCZOS)).astype('f4')/255; a=((a-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype('f4')
    o=S.run(None,{S.get_inputs()[0].name:a})[-1][0,0]; return 1/(1+np.exp(-o))
os.makedirs('m',exist_ok=True)
if __name__=='__main__':
    for k in (sys.argv[1:] or C):
        for c in C[k]:
            f=f'm/{k}_{c[0]}'; key=json.dumps([c,FH,EY])
            if os.path.exists(f+'.json') and json.load(open(f+'.json'))['key']==key: continue
            p,b=src(k,c); im=img(p,'w1280'); W,H=im.size
            side=b[3]*H/FH; cx=(b[0]+b[2]/2)*W; cy=(b[1]+b[3]*.45)*H; l=cx-side/2; u=cy-side*EY
            t=im.crop((int(l),int(u),int(l+side),int(u+side))); m=seg(t)
            a=Image.fromarray((m*255).astype('u1')).resize((512,512),Image.LANCZOS)
            A=np.array(a); n,lab,st,_=cv2.connectedComponentsWithStats((A>90).astype('u1')); q=lab[int(512*EY),256]
            if q:
                keep=cv2.dilate((lab==q).astype('u1'),np.ones((9,9))); A=A*keep
            Image.fromarray(A).save(f+'_m.png'); t.resize((512,512),Image.LANCZOS).save(f+'.png')
            json.dump(dict(key=key,p=p,l=l/W,u=u/H,s=side/W,px=side,over=[max(0,-l)/side,max(0,-u)/side,max(0,l+side-W)/side,max(0,u+side-H)/side]),open(f+'.json','w'))
            print(k,c[0],int(side),flush=True)
