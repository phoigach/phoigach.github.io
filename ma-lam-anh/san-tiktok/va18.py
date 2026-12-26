# sửa trên đoạn quay video 2 (độ của đoạn quay): bỏ người ngồi và ghế ở mép phải
import cv2,numpy as np
def sua(a,S,PH):
    a=a.copy(); X=lambda d:int((d+180)*S); Y=lambda e:int(PH/2-e*S)
    for x0,x1,e0,e1,dx in((38.0,44.2,-25.5,-1.2,-6.4),(39.0,44.2,-39.0,-24.5,-5.5)):
        p=int(.8*S); ys,xs=slice(Y(e1)-p,Y(e0)+p),slice(X(x0)-p,X(x1)); s=int(dx*S); k=np.zeros((ys.stop-ys.start,xs.stop-xs.start),np.float32); k[p:-p,p:]=1; k=cv2.GaussianBlur(k,(0,0),.25*S)[...,None]; k[:,-1:]=k[:,-1:]; b=a[ys,xs.start+s:xs.stop+s]; a[ys,xs]=a[ys,xs]*(1-k)+b*k
    k=np.s_[Y(-30):Y(-39.5),X(13):X(74)]; a[k][...,3:]=255   # đoạn quay thiếu một mẩu dưới chân sàn gỗ, đã chép bù
    return a
