# sam18.py: tách vật (giàn gỗ, đèn, cây chậu, gốc cây, xe) trên nửa sân của đoạn quay, độ theo vòng mới (0 = trục giàn)
import cv2,numpy as np; from sam import Sam; import va18
PW=8192; PH=PW//2; S=PW/360; G=43.2; V=va18.sua(cv2.imread('V-8192.png',-1).astype(np.float32),S,PH)[...,:3].clip(0,255).astype(np.uint8)
# ô nhìn theo độ của đoạn quay: kinh từ x0 rộng w, vĩ trên t
def o(yc,w,t):
    x0=int((yc-w/2+G+180)*S); n=int(w*S); y0=int(PH/2-t*S); im=V[y0:y0+int(n*.66),x0:x0+n]; s=Sam(im); f=lambda p:((p[0]-yc+w/2)*S,(t-p[1])*S)
    return im,s,f,(slice(y0,y0+im.shape[0]),slice(x0,x0+n))
vat=np.full((PH,PW),-20,np.float32)
def them(yc,w,t,pos,neg,box=None):
    im,s,f,sl=o(yc,w,t); b=None
    if box: p,q=f((box[0],box[3])),f((box[1],box[2])); b=(*p,*q)
    s([f(p) for p in pos],[f(p) for p in neg],b); vat[sl]=np.maximum(vat[sl],np.pad(s.L,((0,im.shape[0]-s.L.shape[0]),(0,0)))); return
import sys; exec(open('m18vat.py').read())
np.save('vat18.npy',vat); m=vat>0; x=lambda d:int((d+G+180)*S); z=V.copy(); z[m]=z[m]//2+np.uint8([110,0,110]); a=z[int(PH/2+2*S):int(PH/2+42*S),x(-92):x(0)]; cv2.imwrite('/tmp/v.jpg',cv2.resize(a,(1900,int(1900*a.shape[0]/a.shape[1])),interpolation=cv2.INTER_AREA))
