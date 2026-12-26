import sys; sys.argv=[sys.argv[0],sys.argv[1],'m17']; from vong import *; import troi
r,ho,L=noi(CF.SEG)
a,sky=troi.matNaTroi(r,ho,q,L==5); xau=np.isin(L,[2,3,4,5]); r=troi.xoaDay(r,sky,q)
D=troi.vom('/tmp/ph/sky.hdr',PW,CF.XOAY,CF.PHOI)
o,w=troi.thay(r,ho,sky,xau,D.astype(np.float32),q,S); import cay17
E=nap('E'); im,al,(x0,y0)=cay17.tach(E,S,PH); im,al=cay17.lat(im,al,S); al=al[...,None]; xd=int((53+180)*S); h_,w_=al.shape[:2]
# màu lá sạch ở mép
v=o[y0:y0+h_,xd:xd+w_]; hs=ho[y0:y0+h_,xd:xd+w_]; v[:]=np.clip(im*al+v*(1-al),0,255)
x1=int((44+180)*S); k=np.clip((np.arange(xd-x1)/(4*S)),0,1)[None,:,None]; e0,e1=int(PH/2-23*S),int(PH/2+42*S); o[e0:e1,x1:xd]=np.clip(o[e0:e1,x1:xd]*(1-k)+E[e0:e1,x1:xd,:3]*k,0,255)
cv2.imwrite(f'ghep-m17-{PW}.png',o); # chữ trên thùng hàng: phủ trắng
cv2.imwrite('sky.jpg',(sky*255).astype(np.uint8)[::2,::2]); cv2.imwrite('vom.jpg',D[::2,::2])
np.save(f'nhan-m17-{PW}.npy',L)
