# Ghép đồ vật dựng lại (canh17.py) vào ảnh vòng m17: xoá bộ bàn ghế và chậu cũ, dán đồ mới, làm lại mặt nạ sân, bóng đổ
# python ghep17.py <ảnh vòng> <nền.npy> <thư mục dựng> <ảnh ra> <nền ra.npy>
import sys,os; os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'
import cv2,numpy as np
vao,nv,dr,ra,nr=sys.argv[1:]; a=cv2.imread(vao); H,W=a.shape[:2]; S=W/360; n=(np.load(nv)>0).astype(np.uint8)
X=lambda l:(l+180)*S; Y=lambda e:H/2-e*S
def da(P,mo=0):
    m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.int32([(X(x)*16,Y(y)*16) for x,y in P])],255,cv2.LINE_AA,4); m=m.astype(np.float32)/255; return cv2.GaussianBlur(m,(0,0),mo*S) if mo else m
def dan(P,nguon,mo=.12):   # nguon(lon,lat)->(lon,lat) nơi lấy hình
    global a; m=da(P,mo); ys,xs=np.where(m>.002); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1; x,y=np.meshgrid(np.arange(x0,x1)/S-180,(H/2-np.arange(y0,y1))/S); u,v=nguon(x,y)
    b=cv2.remap(a,((u+180)*S).astype(np.float32),(H/2-v*S).astype(np.float32),cv2.INTER_CUBIC); k=m[y0:y1,x0:x1,None]; a[y0:y1,x0:x1]=np.clip(a[y0:y1,x0:x1]*(1-k)+b*k,0,255)
def guong(l,a0=25.7,a1=33.3): r=a1-a0; t=(a0-l)%(2*r); return a0+np.where(t<r,t,2*r-t)
# tán cây lớn bên trái: phần trên bị kéo giãn, trả lại trời (ảnh trước khi dán cây), sau đó dán tán lá dựng mới
if os.path.exists(f'{dr}/troi.png'):
    t0=cv2.imread(f'{dr}/troi.png'); m=da([(-50,46),(3,46),(3,19.6),(-17.6,19.6),(-22,16.8),(-24,14.8),(-46,14.8),(-50,18)],.25)[...,None]; y0,y1,x0,x1=int(Y(48)),int(Y(12)),int(X(-52)),int(X(5)); s=(slice(y0,y1),slice(x0,x1)); a[s]=np.clip(a[s]*(1-m[s])+t0[s]*m[s],0,255)
# tường đá phía sau ghế: lấy đoạn tường sạch bên phải
dan([(9.4,-4.78),(14.0,-4.78),(14.0,-6.3),(19.4,-6.3),(19.4,-5.6),(25.7,-5.6),(25.7,-8.6),(9.4,-8.6)],lambda x,y:(guong(x),y),.05)
dan([(6.42,-4.85),(9.9,-4.72),(9.9,-8.6),(6.35,-8.6)],lambda x,y:(x+.12,-4.7+(-4.7-y)*.36),.05)   # hông bậc thềm, trước đây túi đen che
dan([(-5.2,-5.0),(2.2,-4.9),(2.2,-8.5),(-5.2,-8.5)],lambda x,y:(x-5.6,y+.35),.12)
def nen(P):
    m=da(P)>.5; n[m]=1; a[m]=(176,186,190)
nen([(-7,-7.85),(3.5,-8.15),(8,-8.45),(26.5,-8.45),(26.5,-23.5),(-7,-23.5)])
nen([(40.2,-17),(66.5,-17),(67,-20),(67.2,-28),(66,-43),(40.2,-43)])
nen([(140.6,-9.2),(144.7,-9.2),(144.7,-14.6),(136,-14.6),(136,-13.2),(140.6,-13.2)])
# chậu nhỏ bên phải: xoá phần đỏ hồng của chậu cũ dưới vành, giữ lá che trước chậu
y0,y1,x0,x1=[int(v) for v in(Y(-13),Y(-31),X(65),X(101.5))]; o_=a[y0:y1,x0:x1]; f=cv2.GaussianBlur(o_,(0,0),1.5).astype(int); do=((f[...,2]-f[...,1])>14)&((H/2-np.arange(y0,y1))/S<-17.6)[:,None]; do=cv2.dilate(do.astype(np.uint8),np.ones((13,13),np.uint8))>0
XANH=np.zeros((H,W),np.float32); XANH[y0:y1,x0:x1]=cv2.GaussianBlur((((f[...,1]-f[...,2])>4)&((f[...,1]-f[...,0])>45)&(f[...,1]>105)).astype(np.float32),(0,0),1.2); XANH[int(Y(-20.7)):]=0; do&=XANH[y0:y1,x0:x1]<.4; E_=((H/2-np.arange(y0,y1))/S)[:,None]+np.where((np.arange(x0,x1)/S-180)<83,-1.6,0)[None]; tr=do&(E_>-21.3); o_[:]=cv2.inpaint(o_,tr.astype(np.uint8),5,cv2.INPAINT_TELEA); do&=E_<=-21.3; o_[do]=(176,186,190); n[y0:y1,x0:x1][do]=1
def lop(t):
    x=cv2.imread(f'{dr}/{t}.png',-1); x=cv2.resize(x,(W,H),interpolation=cv2.INTER_AREA) if x.shape[1]!=W else x; return x
for t in(*(['tan'] if os.path.exists(f'{dr}/tan.png') else []),'nho','chau2','tue','ban','cay'):
    x=lop(t); ys,xs=np.where(x[...,3]>0); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1; s=(slice(y0,y1),slice(x0,x1)); al=x[s][...,3:].astype(np.float32)/255
    c=x[s][...,:3].astype(np.float32)
    if t=='chau2': e=(H/2-np.arange(y0,y1)-.5)/S; al=al*np.clip((-7.35-e)/.35,0,1)[:,None,None]   # tán cây chụp thật che phần trên
    if t=='nho': al=al*(1-np.clip(XANH[s]*1.4,0,1))[...,None]
    a[s]=np.clip(a[s]*(1-al)+c*al,0,255); q=n[s]; q[al[...,0]>.5]=0; n[s]=q
cv2.imwrite(ra,a,[cv2.IMWRITE_PNG_COMPRESSION,1]); np.save(nr,n.astype(np.float32))
if os.path.exists(f'{dr}/bong.npy'):
    r=np.load(f'{dr}/bong.npy'); R=cv2.resize(r,(W,H))[...,None]; b=np.where(n[...,None]>0,(a/255.)**2.2*R,0)**(1/2.2)*255; b=np.where(n[...,None]>0,b,a).clip(0,255).astype(np.uint8); cv2.imwrite(ra.replace('.png','-bong.png'),b,[cv2.IMWRITE_PNG_COMPRESSION,1])
