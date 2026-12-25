# lam18.py <vòng ghép>: nền sân của m18 từ đa giác + vật tách bằng SAM + lớp trong suốt của phần dựng thêm
import cv2,numpy as np,sys,m18 as C
q=np.load(sys.argv[1]+'.npy'); PH,PW=q.shape[:2]; S=PW/360; n=np.zeros((PH,PW),np.uint8); D=lambda p:[np.int32([((x+180)*S,PH/2-y*S) for x,y in p])]
cv2.fillPoly(n,D(C.SAN),1); v=np.load('vat18.npy'); v=cv2.resize((v>0).astype(np.uint8),(PW,PH))
v=np.roll(v,-round(43.2*S),1); e=lambda x:int((x+180)*S); v[:,:e(-90)]=0; v[int(PH/2+7*S):int(PH/2+19.6*S),e(-49):e(-29.6)]=0; v[:,e(-46):]&=1   # đốm trên nền cạnh đèn
for p in C.VATP: cv2.fillPoly(v,D(p),1)
# đốm lẻ SAM bắt nhầm trên nền
c,l,st,_=cv2.connectedComponentsWithStats(v); v[np.isin(l,np.where(st[:,4]<9000)[0])]=0
n[v>0]=0; h=PW//2; n[:,h:]=n[:,:h][:,::-1]
d=(q[...,1]<128).astype(np.uint8); d[:PH//2+int(3*S)]=0; r=np.where(q[...,0]>127,n,d); r[q[...,2]>100]=0; np.save('nen-m18.npy',r)
a=cv2.imread(sys.argv[1]); a[r>0]=a[r>0]//2+np.uint8([110,0,110]); cv2.imwrite('/tmp/v.jpg',cv2.resize(a[int(PH*.45):int(PH*.75)],(2400,int(2400*.15)),interpolation=cv2.INTER_AREA))
