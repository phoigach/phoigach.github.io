# datcay.py <vòng> <cây.png> <cấu hình> <ra>: đặt cây dựng riêng lên vòng 360°, ghi thêm mặt nạ vật (ra + .npy)
import cv2,numpy as np,sys,importlib
a=cv2.imread(sys.argv[1]); c=cv2.imread(sys.argv[2],-1).astype(np.float32); CF=importlib.import_module(sys.argv[3]); y0,g,sg=CF.CAY; PH,PW=a.shape[:2]; S=PW/360; H,W=c.shape[:2]; f=W/2/np.tan(np.radians(25)); p=np.radians(15)
c[...,:3]*=c[...,3:]/255; X0,X1=int((y0-28+180)*S),int((y0+28+180)*S); lo=np.radians(((np.arange(X0,X1)+.5)/S-180-y0)/g)[None]; la=np.radians((PH/2-np.arange(PH)-.5)/S/g)[:,None]
x,y,z=np.cos(la)*np.sin(lo),np.sin(la)*np.ones_like(lo),np.cos(la)*np.cos(lo); y,z=y*np.cos(p)-z*np.sin(p),z*np.cos(p)+y*np.sin(p); u=np.where(z>.2,x/np.maximum(z,.2)*f+W/2-.5,-9); v=np.where(z>.2,H/2-.5-y/np.maximum(z,.2)*f,-9)
o=cv2.remap(c,u.astype(np.float32),v.astype(np.float32),cv2.INTER_AREA if PW<6000 else cv2.INTER_CUBIC,borderValue=0); al=np.clip(o[...,3:]/255,0,1); C=255*(1-np.exp(-np.maximum(o[...,:3],0)*sg/255*1.15))*1.05 if 0 else np.minimum(o[...,:3]*sg,255*al)
a[:,X0:X1]=np.clip(a[:,X0:X1]*(1-al)+C,0,255); cv2.imwrite(sys.argv[4],a); k=np.zeros((PH,PW),np.uint8); k[:,X0:X1]=(al[...,0]*255); np.save(sys.argv[4]+'.npy',k)
