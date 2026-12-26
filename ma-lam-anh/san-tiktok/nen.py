# Tách nền sân bằng SAM theo từng cửa sổ: nen.py <ảnh> <ra> <cấu hình>
import cv2,numpy as np,sys,importlib; from sam import Sam
a=cv2.imread(sys.argv[1]); CF=importlib.import_module(sys.argv[3]); PH,PW=a.shape[:2]; S=PW/360; M=np.full((PH,PW),-20,np.float32)
def ws(c,rong=44,tren=4):
    n=int(rong*S); x=(np.arange(n)+int((c-rong/2+180)*S))%PW; y0=int(PH/2-tren*S); y1=y0+int(n*.66); return x,y0,y1
for c,pos,neg in CF.CUASO:
    x,y0,y1=ws(c); im=a[y0:y1][:,x]; k=1024/im.shape[1]; f=lambda p:(((p[0]-(c-22)))*S,(4-p[1])*S); s=Sam(im); s([f(p) for p in pos],[f(p) for p in neg]); L=s.L.astype(np.float32)
    n=len(x); w=np.minimum(np.arange(n),np.arange(n)[::-1])/n; W=w[None]*2>.12   # bỏ mép cửa sổ
    t=M[y0:y1][:,x]; t=np.where(W,np.maximum(t,L),t); M[y0:y1,x]=t
np.save(sys.argv[2]+'.npy',M); m=M>0; o=cv2.resize(np.where(m[...,None],a//2+np.uint8([110,0,110]),a),(4096,2048),interpolation=cv2.INTER_AREA)[960:1420]
v=[o[:,i*1365:(i+1)*1365+1] for i in range(3)]; w=max(z.shape[1] for z in v); cv2.imwrite('t.jpg',np.vstack([np.pad(z,((0,4),(0,w-z.shape[1]),(0,0))) for z in v]))
