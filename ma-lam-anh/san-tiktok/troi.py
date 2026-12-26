# Thay trời: giữ trời thật sát ngọn cây, phần trên nối dần sang vòm trời, màu khớp dần (màng Laplace)
import cv2,numpy as np
def xoaDay(r,sky,q):   # xoá dây điện mảnh trên nền trời
    g=cv2.cvtColor(r,cv2.COLOR_BGR2GRAY); k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(9*q)|1,)*2); c=cv2.morphologyEx(g,cv2.MORPH_CLOSE,k); d=(c.astype(int)-g>4)&(cv2.erode(sky.astype(np.uint8),np.ones((3,3)))>0); d=cv2.dilate(d.astype(np.uint8),np.ones((int(3*q)|1,)*2))>0; d&=sky
    m=np.dstack([cv2.morphologyEx(r[...,i],cv2.MORPH_CLOSE,k) for i in range(3)]); m=cv2.GaussianBlur(m,(0,0),1.5*q); r=r.copy(); r[d]=m[d]; return r
def matNaTroi(r,ho,q,xam=None):
    f=r.astype(np.int16); B,G,R=f[...,0],f[...,1],f[...,2]; H=r.shape[0]
    xanh=(B>95)&(B>=G-2)&(B>=R+4); trang=(np.minimum(np.minimum(B,G),R)>185)&(abs(B-R)<30)&(B>=R-6)
    if xam is not None: trang|=xam&(np.minimum(np.minimum(B,G),R)>135)&(abs(B-R)<45)&(abs(G-R)<30)&(np.arange(H)[:,None]<H*(.5-11.5/180))
    g=cv2.cvtColor(r,cv2.COLOR_BGR2GRAY).astype(np.float32); s=2.2*q; v=np.sqrt(np.maximum(cv2.GaussianBlur(g*g,(0,0),s)-cv2.GaussianBlur(g,(0,0),s)**2,0))
    m=(xanh|(trang&(v<7))|ho); m[int(H*.497):]=False; m=m.astype(np.uint8)
    # chỉ lấy vùng nối liền với phía trên
    t=np.concatenate([m,m],1); n,lab,st,_=cv2.connectedComponentsWithStats(t,connectivity=4); W=m.shape[1]; tren=np.unique(lab[:8]); a=np.isin(lab,tren[tren>0]); a=a[:,:W]|a[:,W:]
    # mảnh rời phía trên ngọn cây (cột điện, mép khung) cũng coi là trời
    n,lab,st,_=cv2.connectedComponentsWithStats((~a).astype(np.uint8)); be=np.where((st[:,1]+st[:,3]<H*.47)&(st[:,4]<9000*q*q))[0]; a|=np.isin(lab,be)
    # lỗ hở giữa lá cũng là trời
    lo=(xanh&(np.arange(H)[:,None]<H*.485)&(B>120)); return a, a|lo
def vom(hdr,W,xoay,phoi=1.0):
    h=cv2.imread(hdr,cv2.IMREAD_UNCHANGED).astype(np.float32); h=cv2.resize(h,(W,W//2),interpolation=cv2.INTER_CUBIC if W>h.shape[1] else cv2.INTER_AREA); h=np.roll(h,int(xoay/360*W),1); h=np.maximum(h,0)*phoi
    x=np.where(h>.55,.55+.45*(1-np.exp(-(h-.55)/.45/1.3)),h); y=np.where(x<=.0031308,x*12.92,1.055*np.maximum(x,1e-6)**(1/2.4)-.055)*255; g=y@np.float32([.114,.587,.299]); y=g[...,None]+(y-g[...,None])*1.75; return np.clip(y*np.float32([1.05,.97,.92]),0,255)
def thay(r,ho,sky,xau,D,q,S,xa=5.,gan=(1.,5.)):
    """xau: vùng trời gốc bị sọc, chỉ giữ sát ngọn cây"""
    H,W=r.shape[:2]; P=W//8; wr=lambda x:np.concatenate([x[:,-P:],x,x[:,:P]],1); un=lambda x:x[:,P:-P]
    dist=lambda m:un(cv2.distanceTransform(wr(m.astype(np.uint8)),cv2.DIST_L2,5))/S
    vat=cv2.morphologyEx((~sky&~ho).astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); dv=dist(vat==0); dh=dist(~ho)
    w=np.clip(1-dh/xa,0,1); w=np.where(xau,np.maximum(w,np.clip((dv-gan[0])/(gan[1]-gan[0]),0,1)),w); w=w*w*(3-2*w); w=np.where(sky|ho,w,0); w=cv2.GaussianBlur(w.astype(np.float32),(0,0),1.2*q); w=np.where(sky|ho,np.where(ho,1,w),0)
    # màng: chênh màu ở vùng trời thật lan vào vòm rồi tắt dần lên đỉnh
    k=max(1,W//512); biet=(sky&~ho&(dv>.35)&(dv<9)&(w<.75)); d=(r.astype(np.float32)-D); b=cv2.resize(biet.astype(np.float32),(W//k,H//k),interpolation=cv2.INTER_AREA); v=cv2.resize(d*biet[...,None],(W//k,H//k),interpolation=cv2.INTER_AREA)/np.maximum(b,1e-3)[...,None]; b=b>.15
    v[~b]=0; X=v.copy(); hh=H//k; cb=np.zeros_like(b); 
    for sc in range(1500):
        Y=(np.roll(X,1,1)+np.roll(X,-1,1)+np.vstack([X[:1]*0,X[:-1]])+np.vstack([X[1:],X[-1:]]))/4; Y=Y*.9985; Y[b]=v[b]; X=Y
    X=cv2.GaussianBlur(X,(0,0),3); X=cv2.resize(X,(W,H),interpolation=cv2.INTER_CUBIC); D2=np.clip(D+X,0,255); return np.clip(r*(1-w[...,None])+D2*w[...,None],0,255).astype(np.uint8),w
