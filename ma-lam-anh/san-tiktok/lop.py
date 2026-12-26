# lop.py <ảnh ghép> <nền .npy> <cấu hình> <mã> <thư mục ra>
import cv2,numpy as np,sys,os,importlib; from PIL import Image
a=cv2.imread(sys.argv[1]); M=np.load(sys.argv[2]); CF=importlib.import_module(sys.argv[3]); ma,ra=sys.argv[4:6]; PH,PW=a.shape[:2]; S=PW/360; q=PW/4096
yaw=(np.arange(PW)+.5)/S-180; el=(PH/2-(np.arange(PH)+.5))/S; line=np.interp(yaw,*zip(*CF.CHAN)).astype(np.float32); duoi=el[:,None]<line[None]
f=a.astype(np.int16); B,G,R=f[...,0],f[...,1],f[...,2]; n=lambda k:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(k*q)|1,)*2)
floor=(M>0)|((el[:,None]<-24.5)&(not getattr(CF,'DU',0)))
if getattr(CF,'MAUNEN',None):
    c=(yaw>CF.MAUNEN[0])&(yaw<CF.MAUNEN[1]); t=((abs(R-G)<24)&(abs(G-B)<26)&(R+G+B>300)&duoi).astype(np.uint8); t=cv2.morphologyEx(cv2.morphologyEx(t,cv2.MORPH_CLOSE,n(9)),cv2.MORPH_OPEN,n(6))>0; floor[:,c]=t[:,c]|(el[:,None]<-42)
floor&=duoi
for x0,x1,e0,e1 in getattr(CF,'XOANEN',[]): floor[(el>e0)&(el<e1)][:, :]=0; floor[np.ix_((el>e0)&(el<e1),(yaw>x0)&(yaw<x1))]=True
for p in getattr(CF,'VATNEN',[]): k=np.zeros(floor.shape,np.uint8); cv2.fillPoly(k,[np.int32([((x+180)*S,PH/2-y*S) for x,y in p])],1); floor&=k==0
for p in getattr(CF,'NENTHEM',[]): k=np.zeros(floor.shape,np.uint8); cv2.fillPoly(k,[np.int32([((x+180)*S,PH/2-y*S) for x,y in p])],1); floor|=k>0
floor=cv2.morphologyEx(floor.astype(np.uint8),cv2.MORPH_CLOSE,n(4)); floor=cv2.morphologyEx(floor,cv2.MORPH_OPEN,n(3))
# bỏ đốm nhỏ hai phía
for v in (0,1):
    c,lab,st,_=cv2.connectedComponentsWithStats((floor==v).astype(np.uint8)); be=np.where(st[:,4]<(500 if v==0 else 260)*q*q)[0]; floor[np.isin(lab,be)]=1-v
# mép chậu: làm trơn đường viền trong ô TRON (độ): (kinh 0, kinh 1, vĩ 0, vĩ 1, độ mượt)
for x0,x1,e0,e1,g in getattr(CF,'TRON',[]):
    k=cv2.GaussianBlur(floor.astype(np.float32),(0,0),g*S)>.46; o=np.ix_((el>e0)&(el<e1),(yaw>x0)&(yaw<x1)); floor[o]=k[o]
if os.environ.get('GHINEN'): np.save(os.environ['GHINEN'],floor.astype(np.float32)); sys.exit()   # chỉ lấy mặt nạ sân đã làm sạch
if getattr(CF,'NENXONG',0): floor=(M>0).astype(np.uint8)   # mặt nạ đưa vào đã xong (ghep17.py), không tách lại theo màu
fm=cv2.dilate(floor,n(2.4)); al=1-cv2.GaussianBlur(fm.astype(np.float32),(0,0),.8*q)   # ăn vào vật 1 điểm, mép mềm
def dien(im,w):
    x=im.astype(np.float32)*w[...,None]; L=[]
    while min(x.shape[:2])>8: L.append((x,w)); x=cv2.pyrDown(x); w=cv2.pyrDown(w)
    r=x/np.maximum(w,1e-4)[...,None]
    for x,w in L[::-1]: r=cv2.pyrUp(r,dstsize=(x.shape[1],x.shape[0])); k=np.clip(w*2,0,1)[...,None]; r=np.where(w[...,None]>1e-3,x/np.maximum(w,1e-3)[...,None],0)*k+r*(1-k)
    return r
vat=1-cv2.dilate(floor,n(5.5)).astype(np.float32); C=dien(a,vat); t=np.clip((1-cv2.GaussianBlur(cv2.dilate(floor,n(3.5)).astype(np.float32),(0,0),1.2*q)),0,1)[...,None]; C=np.clip(a*t+C*(1-t),0,255); A8=(al*255+.5).clip(0,255).astype(np.uint8); A8[A8<5]=0
o=np.dstack([C[...,::-1].astype(np.uint8),A8]); del C
import os
def ghi(k,x,ql,**z): p=f'{ra}/{ma}-{k}.webp'; Image.fromarray(x).save(p,quality=ql,method=5,**z); print(k,x.shape,os.path.getsize(p)//1024,'KB')
W1=getattr(CF,'RONG',7168); g=cv2.resize(np.dstack([o[...,:3].astype(np.float32)*(o[...,3:]/255.),o[...,3].astype(np.float32)]),(W1,W1//2),interpolation=cv2.INTER_AREA); 
def goc(g,nen): s=g[...,3:]/255; return np.dstack([np.where(s>.004,g[...,:3]/np.maximum(s,.004),nen),g[...,3:]]).clip(0,255).astype(np.uint8)
ghi('do',goc(g,cv2.resize(o[...,:3],(W1,W1//2)).astype(np.float32)),88,alpha_quality=100); g=cv2.resize(g,(2560,1280),interpolation=cv2.INTER_AREA); ghi('do-nho',goc(g,cv2.resize(o[...,:3],(2560,1280)).astype(np.float32)),82,alpha_quality=95)
# ánh sáng thật trên nền: bóng cây, vệt nắng, bóng chân ghế; bỏ hoa văn gạch cũ
W,H=2048,1024; Y=(a@np.array([.0722,.7152,.2126]))/255; Y=Y**2.2; w=(cv2.erode(floor,n(7))).astype(np.float32)
for x0,x1,e0,e1 in getattr(CF,'BOSANG',[]): w[np.ix_((el>e0)&(el<e1),(yaw>x0)&(yaw<x1))]=0
Ys=cv2.resize((Y*w).astype(np.float32),(W,H),interpolation=cv2.INTER_AREA); ws=cv2.resize(w,(W,H),interpolation=cv2.INTER_AREA); e=(.5-(np.arange(H)+.5)/H)*180
def mo(sx,sy): p=200; k=lambda z:cv2.GaussianBlur(np.concatenate([z[:,-p:],z,z[:,:p]],1),(0,0),sigmaX=sx,sigmaY=sy)[:,p:-p]; return k(Ys)/np.maximum(k(ws),1e-3)
b0,b1,b2=mo(4,2.2),mo(11,8),mo(40,30); u=np.clip((-e-9)/9,0,1)[:,None]; v=np.clip((-e-20)/12,0,1)[:,None]; L=b0*(1-u)+b1*u; L=L*(1-v)+b2*v
k=np.clip(ws*3,0,1); L=dien(L[...,None].repeat(3,2),np.maximum(k,1e-4).astype(np.float32))[...,0]; m=float(np.average(L,weights=ws*np.cos(np.radians(e))[:,None])); r=np.clip(L/m,.15,3.2); mu=getattr(CF,'NANG',.85); r=r**mu
xa=np.clip((-e-34)/16,0,1)[:,None]; r=r*(1-xa)+(.0+np.average(r[H*70//100:H*72//100]))*xa
if getattr(CF,'BONG',None):   # ánh sáng vẽ theo bóng nắng thật trong video, chỗ khác nắng đều
    r=np.ones((H,W),np.float32); r*=1-.22*np.exp(-np.maximum(np.interp((np.arange(W)+.5)/W*360-180,yaw,line)[None]-e[:,None],0)/1.1)
    for p,v,g in CF.BONG: z=np.zeros((H*2,W*2),np.float32); cv2.fillPoly(z,[np.int32([((x+180)/360*W*2,(90-y)/180*H*2) for x,y in p])],1); z=cv2.resize(cv2.GaussianBlur(z,(0,0),g*W*2/360),(W,H),interpolation=cv2.INTER_AREA); r*=1-z*(1-v)
if len(sys.argv)>6:   # bóng đổ của đồ vật dựng lại (bong.npy): giữ nét, không làm mờ theo ánh sáng sân
    z=np.load(sys.argv[6]); W,H=z.shape[1],z.shape[0]; r=cv2.resize(r.astype(np.float32),(W,H),interpolation=cv2.INTER_LINEAR)*z
s=np.clip(getattr(CF,"SANG",.52)*r**(1/1.0),0.02,1); s8=np.clip(s*255,0,255).astype(np.uint8); ghi('sang-san',np.dstack([s8]*3+[np.full_like(s8,255)]),90)
# phản chiếu: soi gương toàn cảnh quanh chân từng vật
W,H=2048,1024; p=cv2.resize(a,(W,H),interpolation=cv2.INTER_AREA); x,y=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32)); ln=cv2.GaussianBlur(np.interp((np.arange(W)+.5)/W*360-180,yaw,line)[None].astype(np.float32),(0,0),6)[0]; e2=-(e[:,None])+2*ln[None]*.9; my=(.5-e2/180)*H-.5; r=cv2.remap(p,x,my.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); r=np.where((e[:,None]<0)[...,None],r,p); ghi('phan',cv2.GaussianBlur(r,(0,0),1.2)[...,::-1].copy(),82)
z=np.where(floor[...,None]>0,(cv2.resize(s8,(PW,PH))[...,None]*np.float32([.9,.95,1])),0)*(1-al[...,None])+a*al[...,None]; cv2.imwrite('xemlop.jpg',cv2.resize(z.clip(0,255).astype(np.uint8),(4096,2048),interpolation=cv2.INTER_AREA))
