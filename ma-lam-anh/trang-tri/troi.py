# Ảnh toàn cảnh ghép tạm (đồ + gạch xám sáng) làm nguồn sáng cho đồ trang trí: python troi.py <tệp ảnh do.webp> <sang.webp> <ra.npy>
import sys;import cv2,numpy as np
d=cv2.imread(sys.argv[1],-1).astype(np.float32)/255;d=cv2.resize(d,(2048,1024),interpolation=cv2.INTER_AREA);s=cv2.resize(cv2.imread(sys.argv[2]).astype(np.float32)/255,(2048,1024))
a=d[...,3:];C=d[...,:3]*a+(1-a)*np.clip(s/np.median(s)*.72,0,1);L=np.where(C<.04045,C/12.92,((C+.055)/1.055)**2.4);y=C.max(-1,keepdims=True);L*=1+5*np.clip((y-.9)/.1,0,1)**2
g=L.mean((0,1));L*=(g.mean()/g)**.7 # bớt ám vàng của đèn
np.save(sys.argv[3],L[...,::-1].astype(np.float32))
