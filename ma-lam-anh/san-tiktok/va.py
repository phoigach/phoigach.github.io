# va.py <ảnh ghép> <cấu hình> <ra>: vá các lỗi nhỏ còn lại trên vòng ghép (tọa độ độ)
import cv2,numpy as np,sys,importlib
a=cv2.imread(sys.argv[1]); CF=importlib.import_module(sys.argv[2]); PH,PW=a.shape[:2]; S=PW/360
def pts(p): return np.float32([((x+180)*S,PH/2-y*S) for x,y in p])
def khung(p,q): z=pts(p); d=int(q*S*3)+2; x0,y0=np.floor(z.min(0)).astype(int)-d; x1,y1=np.ceil(z.max(0)).astype(int)+d; k=np.zeros((y1-y0,x1-x0),np.uint8); cv2.fillPoly(k,[np.int32(z-[x0,y0])],255); return x0,y0,x1,y1,cv2.GaussianBlur(k.astype(np.float32)/255,(0,0),max(q*S,.5))[...,None]
def dat(x0,y0,x1,y1,k,b): a[y0:y1,x0:x1]=np.clip(a[y0:y1,x0:x1]*(1-k)+b*k,0,255).astype(np.uint8)
for v in CF.VA:
    if v[0]=='troi':   # ('troi', trục, bề rộng (dấu = phía nhận), vĩ thấp nhất): nối trời hai bên trục bằng bầu trời soi gương mờ dần
        _,tr,rg,em=v; m=int((tr+180)*S); n=int(abs(rg)*S); y1=int(PH/2-em*S); A=a[:y1,m:m+n][:,::(1 if rg>0 else -1)] if rg>0 else a[:y1,m-n:m][:,::-1]; B0=(a[:y1,m-n:m][:,::-1] if rg>0 else a[:y1,m:m+n]).copy()
        c=lambda z:cv2.GaussianBlur(cv2.erode(((z[...,0].astype(int)>=z[...,2].astype(int)-12)&(z.min(2)>70)&(z[...,1].astype(int)-z[...,0]<14)).astype(np.uint8),np.ones((5,5))).astype(np.float32),(0,0),3)
        r=lambda z:cv2.resize(cv2.GaussianBlur(cv2.erode(cv2.resize(z,(n//8,y1//8)),np.ones((int(S*3/8)|1,)*2)),(0,0),S*1.3/8),(n,y1))
        t=np.linspace(1,0,n)[None]; w=(t*t*(3-2*t)*np.minimum(c(A),r(c(B0))))[...,None]; A[:]=np.clip(A*(1-w)+B0*w,0,255).astype(np.uint8); continue
    t,p=v[0],v[1]; q=v[3] if len(v)>3 else .3; x0,y0,x1,y1,k=khung(p,q)
    if t=='guong': m=int((v[2]+180)*S); b=a[y0:y1,2*m-x1:2*m-x0][:,::-1].copy()
    elif t=='chep': dx,dy=int(v[2][0]*S),int(-v[2][1]*S); b=a[y0+dy:y1+dy,x0+dx:x1+dx].copy()
    elif t=='xoachu': n=int(v[2]*S)|1; b=cv2.GaussianBlur(cv2.morphologyEx(a[y0:y1,x0:x1],cv2.MORPH_CLOSE,np.ones((n,n),np.uint8)),(0,0),n*.35)
    dat(x0,y0,x1,y1,k,b)
cv2.imwrite(sys.argv[3],a)
