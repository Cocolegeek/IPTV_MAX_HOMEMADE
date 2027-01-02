# Repères du visage (yeux, bouche) dans chaque découpe : marks.json. Modèle : face_detection_yunet_2023mar.onnx (opencv_zoo), chemin dans YUNET.
from cut import *; import glob
if __name__=='__main__':
    det=cv2.FaceDetectorYN.create(os.environ.get('YUNET','yunet.onnx'),'',(512,512),.5); M={}
    for k in C:
        if k in ANIME: continue
        for c in C[k]:
            f=f'm/{k}_{c[0]}.png'
            if not os.path.exists(f): continue
            _,F=det.detect(cv2.cvtColor(np.array(Image.open(f).convert('RGB').resize((512,512),Image.LANCZOS)),cv2.COLOR_RGB2BGR))
            F=[q for q in (F if F is not None else []) if abs(q[0]+q[2]/2-256)<70 and abs(q[1]+q[3]/2-256)<80]
            if not F: print('sans repères',c[0]); continue
            q=max(F,key=lambda q:q[2]*q[3])/512; M[c[0]]=[round(float(v),4) for v in ((q[4]+q[6])/2,(q[5]+q[7])/2,(q[10]+q[12])/2,(q[11]+q[13])/2)]
    json.dump(M,open('marks.json','w'))
