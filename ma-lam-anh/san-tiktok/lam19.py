import sys; sys.argv=[sys.argv[0],sys.argv[1],'m19']; from vong import *; import troi
r,ho,L=noi(CF.SEG)
# trời xanh không mây: chỉ lấy vùng xanh rõ, mịn, nối liền với phía trên
f=r.astype(np.int16); g=cv2.cvtColor(r,cv2.COLOR_BGR2GRAY).astype(np.float32); s=2*q; v=np.sqrt(np.maximum(cv2.GaussianBlur(g*g,(0,0),s)-cv2.GaussianBlur(g,(0,0),s)**2,0))
m=(((f[...,0]-f[...,2]>38)&(f[...,0]>140)&(v<9))|ho); m[int(PH*.49):]=False; m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((int(9*q)|1,)*2)); m[int(PH*.49):]=0; m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((int(3*q)|1,)*2)); n,lab,_,_=cv2.connectedComponentsWithStats(m,connectivity=4); sky=lab==lab[2,PW//2]
r=troi.xoaDay(r,sky,q); xau=sky
e=np.clip(el/60,0,1)[:,None]**.8; D=np.repeat((np.float32([[236,178,112]])*(1-e)+np.float32([[158,88,34]])*e)[:,None],PW,1); o,w=troi.thay(r,ho,sky&~ho,xau,D.astype(np.float32),q,S,xa=9.,gan=(1.2,7.))
cv2.imwrite(f'ghep-m19-{PW}.png',o); cv2.imwrite('sky.jpg',(sky*255).astype(np.uint8)[::2,::2])
