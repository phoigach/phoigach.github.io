# ghep18.py <rộng> <nhà.png>: nửa trước = đoạn quay + bản soi gương qua trục giữa giàn gỗ, nửa sau = nhà dựng thêm (dung18.py)
import cv2,numpy as np,sys
PW=int(sys.argv[1]); PH=PW//2; S=PW/360; V=cv2.imread(f'V-{PW}.png',-1).astype(np.float32); N=cv2.imread(sys.argv[2],-1).astype(np.float32); N=cv2.resize(N,(PW,PH),interpolation=cv2.INTER_CUBIC if N.shape[1]<PW else cv2.INTER_AREA)
G=43.2; yaw=(np.arange(PW)+.5)/S-180; el=(PH/2-np.arange(PH)-.5)/S     # vòng mới: 0 = trục giữa giàn gỗ
def lay(im,y): x=((y+180)%360)*S-.5; mx=np.repeat(x[None].astype(np.float32),PH,0); my=np.repeat(np.arange(PH,dtype=np.float32)[:,None],PW,1); return cv2.remap(im,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_WRAP)
if len(sys.argv)>4: import va18; V=va18.sua(V,S,PH)
A=lay(V,G-np.abs(yaw)); n=lay(N,yaw+180); al=np.clip(n[...,3:]/255,0,1)
# trời: màu trời của đoạn quay kéo lên đỉnh
# nền trời loang từ chính trời trong đoạn quay (bỏ cành cây, giàn gỗ), lên cao thì về màu trời đỉnh đầu
q=8; a8=cv2.resize(A,(PW//q,PH//q),interpolation=cv2.INTER_AREA); e8=(PH//q/2-np.arange(PH//q)-.5)/S*q; y8=np.abs((np.arange(PW//q)+.5)/S*q-180); g8=a8[...,:3].min(2); sd=np.abs(g8-cv2.GaussianBlur(g8,(0,0),4)); w8=((a8[...,3]>254)&(a8[...,0]>a8[...,2]+3)&(a8[...,2]>185)&(sd<2.5)&(e8[:,None]>6)&(e8[:,None]<35.5)&(y8[None]<87)).astype(np.uint8); w8=cv2.erode(w8,np.ones((3,3),np.uint8)).astype(np.float32)
z=a8[...,:3]*w8[...,None]; ww=w8.copy()+1e-6; f8=None
for r in (12,30,70,160): bz,bw=[cv2.GaussianBlur(np.hstack([v,v,v]),(0,0),r)[:,PW//q:2*PW//q] for v in(z,ww)]; f=bz/bw[...,None]; k8=0 if f8 is None else np.clip(last*5,0,1)[...,None]; f8=f if f8 is None else f8*k8+f*(1-k8); last=bw
dinh=np.float32([[[205,184,170]]]); t=np.clip((e8-30)/40,0,1)[:,None,None]; t=t*t*(3-2*t); sky=cv2.resize(cv2.GaussianBlur((f8*(1-t)+dinh*t).astype(np.float32),(0,0),6),(PW,PH),interpolation=cv2.INTER_CUBIC); B=n[...,:3]*al+sky*(1-al)
# mặt nạ đoạn quay: tới đường tụ của mặt nhà (±90), mép trên theo khung hình
m=(A[...,3]>250).astype(np.uint8); m=cv2.erode(m,np.ones((int(1.2*S)|1,)*2)); m[:,np.abs(yaw)>89.2]=0
tren=np.interp(np.abs(yaw),[0,50,65,75,90],[36.2,36.2,33,30,25]); m[el[:,None]>tren[None]]=0; m=cv2.GaussianBlur(m.astype(np.float32),(0,0),.55*S)
def dg(p,g): k=np.zeros((PH,PW),np.uint8); [cv2.fillPoly(k,[np.int32([((s*x+180)*S,PH/2-y*S) for x,y in p])],1) for s in(-1,1)]; return cv2.GaussianBlur(k.astype(np.float32),(0,0),g*S)
m*=1-dg([(0,60),(53.6,37.2),(53.6,34),(16.6,14.2),(0,14.2)],.18); m*=1-dg([(45.5,30.2),(55,41),(63,41),(59,30)],1.3); m*=1-dg([(36.5,26),(45,37.5),(58,38),(57.5,29),(50,26)],1.)   # giàn gỗ và nhánh cây rối ở góc: dùng bản dựng
hien=((al[...,0]>.5)&(el[:,None]>8.5)&(np.abs(yaw)[None]>60)).astype(np.uint8); hien=cv2.dilate(hien,np.ones((int(.5*S)|1,)*2)); m*=1-cv2.GaussianBlur(hien.astype(np.float32),(0,0),.12*S); m=m[...,None]
o=A[...,:3]*m+B*(1-m); o=np.where(el[:,None,None]<-45,A[...,:3]*m+B*(1-m),o); # trụ tường che chỗ nối tường quay thật với tường dựng thêm
for d in(-1,1):
    c=90.2; x=(np.abs(yaw-d*c)<1.5); u=(yaw[x]-d*c)/1.5*d
    for e0,e1,w,sg in((-7.35,4.55,1.18,1.),(4.55,4.95,1.5,1.1)):
        k=np.clip((w-np.abs(u*1.5))*S*.8+.5,0,1)*1.0; r=(el>e0)&(el<e1); g=np.where(u<.25,1.0,.74)[None,:,None]*sg*np.clip(.72+(el[r]-e0)/9,.72,1.02)[:,None,None]; col=np.float32([[[98,146,184]]])*g*np.random.default_rng(3).normal(1,.018,(r.sum(),x.sum(),1)); o[np.ix_(r,x)]=o[np.ix_(r,x)]*(1-k[None,:,None])+col*k[None,:,None]
vat=np.zeros((PH,PW),np.float32)
if len(sys.argv)>5:   # bồn cây dựng riêng che dãy xe nửa phải
    c=cv2.imread(sys.argv[5],-1).astype(np.float32); c=lay(cv2.resize(c,(PW,PH),interpolation=cv2.INTER_CUBIC),yaw+180); ca=np.clip(c[...,3:]/255,0,1); o=o*(1-ca)+c[...,:3]*ca; vat=ca[...,0]
np.save(sys.argv[3]+'.npy',np.dstack([(m[...,0]*255),al[...,0]*255,vat*255]).clip(0,255).astype(np.uint8)); cv2.imwrite(sys.argv[3],np.clip(o,0,255).astype(np.uint8))
