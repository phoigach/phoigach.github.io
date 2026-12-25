# ghep18.py <rộng> <nhà.png>: nửa trước = đoạn quay + bản soi gương qua trục giữa giàn gỗ, nửa sau = nhà dựng thêm (dung18.py)
import cv2,numpy as np,sys
PW=int(sys.argv[1]); PH=PW//2; S=PW/360; V=cv2.imread(f'V-{PW}.png',-1).astype(np.float32); N=cv2.imread(sys.argv[2],-1).astype(np.float32); N=cv2.resize(N,(PW,PH),interpolation=cv2.INTER_CUBIC if N.shape[1]<PW else cv2.INTER_AREA)
G=43.2; yaw=(np.arange(PW)+.5)/S-180; el=(PH/2-np.arange(PH)-.5)/S     # vòng mới: 0 = trục giữa giàn gỗ
def lay(im,y): x=((y+180)%360)*S-.5; mx=np.repeat(x[None].astype(np.float32),PH,0); my=np.repeat(np.arange(PH,dtype=np.float32)[:,None],PW,1); return cv2.remap(im,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_WRAP)
if len(sys.argv)>4: import va18; V=va18.sua(V,S,PH)
A=lay(V,G-np.abs(yaw)); n=lay(N,yaw+180); al=np.clip(n[...,3:]/255,0,1)
# trời: màu trời của đoạn quay kéo lên đỉnh
t=np.clip((el-12)/60,0,1)[:,None,None]; sky=np.float32([[[226,211,203]]])*(1-t)+np.float32([[[205,184,170]]])*t; B=n[...,:3]*(al>.004)*1.0; B=B*al+sky*(1-al) if 0 else n[...,:3]*np.minimum(al/np.maximum(al,1e-3),1)*al+sky*(1-al)
# mặt nạ đoạn quay: tới đường tụ của mặt nhà (±90), mép trên theo khung hình
m=(A[...,3]>250).astype(np.uint8); m=cv2.erode(m,np.ones((int(1.2*S)|1,)*2)); m[:,np.abs(yaw)>89.2]=0
tren=np.interp(np.abs(yaw),[0,50,65,75,90],[36.2,36.2,33,30,25]); m[el[:,None]>tren[None]]=0; m=cv2.GaussianBlur(m.astype(np.float32),(0,0),.55*S)[...,None]; m=np.clip(m*2-1,0,1) if 0 else m
o=A[...,:3]*m+B*(1-m); o=np.where(el[:,None,None]<-45,A[...,:3]*m+B*(1-m),o); cv2.imwrite(sys.argv[3],np.clip(o,0,255).astype(np.uint8))
