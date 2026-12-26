# phang.py <ảnh ghép> <cấu hình> <mã> <thư mục lớp>: cắt ảnh phẳng 1600x1000 cho trang phối, kèm mặt nạ nền, lớp sáng, 4 góc nền (in ra)
import cv2,numpy as np,sys,importlib
a=cv2.imread(sys.argv[1]); CF=importlib.import_module(sys.argv[2]); ma,lop=sys.argv[3:5]; L=getattr(CF,'LOP',ma+'-anh1'); ma=getattr(CF,'TEN',ma)
yaw,pit,hf,cao=CF.PHANG; X0,X1,Z0,Z1=CF.O_NEN; W,H=1600,1000; f=W/2/np.tan(np.radians(hf/2)); cy,sy=np.cos(np.radians(yaw)),np.sin(np.radians(yaw)); cp,sp=np.cos(np.radians(pit)),np.sin(np.radians(pit))
k=2; u,v=np.meshgrid((np.arange(W*k)+.5)/k-W/2,(np.arange(H*k)+.5)/k-H/2); x,y,z=u/f,-v/f,np.ones_like(u); y,z=y*cp+z*sp,z*cp-y*sp; lo=np.arctan2(x,z)+np.radians(yaw); la=np.arctan2(y,np.hypot(x,z))
def lay(im,noi=cv2.INTER_CUBIC):
    h,w=im.shape[:2]; return cv2.resize(cv2.remap(im,((lo/(2*np.pi)+.5)%1*w-.5).astype(np.float32),((.5-la/np.pi)*h-.5).astype(np.float32),noi,borderMode=cv2.BORDER_WRAP),(W,H),interpolation=cv2.INTER_AREA)
im=lay(a); cv2.imwrite(f'mat-tien/{ma}.jpg',im,[1,90]); cv2.imwrite(f'mat-tien/nho/{ma}.jpg',cv2.resize(im,(216,135),interpolation=cv2.INTER_AREA),[1,85])
al=cv2.imread(f'{lop}/{L}-do.webp',-1)[...,3]; m=lay(al,cv2.INTER_LINEAR)<128; na=np.zeros((H,W,3),np.uint8); na[...,2][m]=12; cv2.imwrite(f'mat-tien/{ma}-na.png',na)
cv2.imwrite(f'mat-tien/{ma}-sang.jpg',cv2.GaussianBlur(lay(cv2.imread(f'{lop}/{L}-sang-san.webp')),(0,0),3),[1,88])
def chieu(X,Z): x,y,z=X,-cao,Z; y,z=y*cp-z*sp,z*cp+y*sp; return [round(W/2+f*x/z,1),round(H/2-f*y/z,1)]   # X, Z tính theo hướng nhìn yaw
print('q:',[chieu(X0,Z0),chieu(X1,Z0),chieu(X1,Z1),chieu(X0,Z1)],'kt:',[int((X1-X0)*1000),int((Z1-Z0)*1000)],'nền',round(float(m.mean()),3))
