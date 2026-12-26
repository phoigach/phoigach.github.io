# troi.py <vào> <ra>: thay cả bầu trời m17 bằng một ảnh trời liền mạch (Poly Haven, CC0), gọt tán cây ma quanh kinh 108..158, dựng lại chậu đỏ bị cụt ở kinh 139. Ghi thêm <ra>.troi.png (chỉ trời)
import cv2,numpy as np,sys
from lopcay import nhieu
a=cv2.imread(sys.argv[1]); PH,PW=a.shape[:2]; S=PW/360
h=cv2.imread('/tmp/hd/troi8.hdr',-1)[:PH//2+400]; h=np.roll(h,int(-127.6*S),1); T=255*np.clip(1-np.exp(-1.45*h),0,1)**(1/2.2); g=T.mean(2,keepdims=True); T=np.clip(g+(T-g)*1.12,0,255); T=np.clip(T*np.float32([1.0,1.035,.93]),0,255)
SKY=np.zeros((PH,PW,3),np.uint8); SKY[:len(T)]=T; SKY[len(T):]=SKY[len(T)-1]; cv2.imwrite(sys.argv[2]+'.troi.png',SKY)
# chậu đỏ: nửa phải = nửa trái lật lại, trong đa giác chậu
X=lambda x:(128+x/68.27+180)*S; Y=lambda y:PH/2-(10-y/68.27)*S; ax=X(775); P=lambda p:np.float32([(X(x),Y(y)) for x,y in p])
x0,x1,y0,y1=int(X(560)),int(X(1130)),int(Y(1215)),int(Y(1680)); o=a[y0:y1,x0:x1].copy(); yy,xx=np.mgrid[y0:y1,x0:x1].astype(np.float32); g=cv2.remap(a,2*ax-xx,yy,cv2.INTER_CUBIC)
san=np.uint8([[a[int(Y(1500)),int(X(1180))]]]); k=np.zeros(o.shape[:2],np.uint8); cv2.fillPoly(k,[np.int32(P([(760,1300),(1130,1300),(1130,1680),(760,1680)])-[x0,y0])],255); k=cv2.GaussianBlur(k,(0,0),1.)[...,None]/255.; o2=o*(1-k)+san*k
CHAU=[(700,1236),(1046,1238),(1052,1252),(1046,1284),(1010,1300),(985,1400),(958,1440),(968,1470),(972,1590),(955,1612),(900,1628),(700,1640)]
k=np.zeros(o.shape[:2],np.uint8); cv2.fillPoly(k,[np.int32(P(CHAU)-[x0,y0])],255); k=cv2.GaussianBlur(k,(0,0),.8)/255.; lat=np.clip((xx-ax)/8+.5,0,1); r=o*(1-lat[...,None])+g*lat[...,None]; k=k[...,None]; ph=np.clip((xx-ax+30)/20,0,1)[...,None]; o3=o2*(1-k)+r*k; a[y0:y1,x0:x1]=np.uint8(np.clip(o*(1-ph)+o3*ph,0,255))
# cây sát mép khung hình (kinh 98,3) bị cắt đứng: nối thêm lá lật từ phía trong, mép lởm chởm; sửa luôn mặt nạ nền
x0,x1,y0,y1=int((98.2+180)*S),int((102+180)*S),int(PH/2-6.5*S),int(PH/2+19*S); cx=(98.3+180)*S; yy,xx=np.mgrid[y0:y1,x0:x1].astype(np.float32); R=np.random.default_rng(12); g=cv2.remap(a,2*cx-xx+.18*S*np.sin(yy/S*1.7),yy+.5*S,cv2.INTER_CUBIC).astype(np.float32); f=g.astype(int); la=((f[...,1]>f[...,0]+6)|(f.sum(-1)<250)).astype(np.float32)
ee=(PH/2-yy)/S; rong=1.5+.7*np.sin(ee*.9)-1.3*np.clip((ee-3)/4,0,1)-3.2*np.clip((-6-ee)/3.5,0,1); m=np.clip(((rong-(xx-cx)/S)+nhieu(R,la.shape)*.5)*3+.5,0,1)*cv2.GaussianBlur(la,(0,0),1.); m=cv2.GaussianBlur(m,(0,0),.7); o=a[y0:y1,x0:x1]; a[y0:y1,x0:x1]=np.uint8(np.clip(o*(1-m[...,None])+g*m[...,None],0,255))
nen=np.load('/home/user/w/nen-m17.npy').copy(); nen[y0:y1,x0:x1][m>.45]=0; np.save('/home/user/w/nen-m17b.npy',nen)
# tách trời
y9=int(PH/2+4*S); f=a[:y9].astype(np.int16); b,gg,r=f[...,0],f[...,1],f[...,2]; lum=f.sum(2)/3; mn=f.min(2); lon=(np.arange(PW)+.5)/S-180; el=((PH/2-np.arange(y9)-.5)/S)[:,None]
xanh=np.clip((b-r-6)/14,0,1)*np.clip((lum-55)/35,0,1)*np.clip((b-gg+4)/6,0,1); nha=((lon>-22)&(lon<53))[None]; trang=np.clip((mn-160)/30,0,1)*(~nha)*(el>np.interp(lon,[-130,-60,53,60,92,110,120,160],[9,9,9,9,7,9,14,14])[None])
al=np.maximum(xanh,trang).astype(np.float32); al[(np.repeat(el,PW,1)>45)|((el>40)&((lon<-1)|(lon>47))[None])]=1
n,l,st,_=cv2.connectedComponentsWithStats((al>.45).astype(np.uint8)); nt=np.zeros(n,bool); nt[np.unique(l[0])]=1; nt[0]=0; noi=nt[l]; lo=(~noi)&(al>.45)&(el>7)&(~nha|(lon[None]>47))&(xanh>.4); al*=cv2.dilate((noi|lo).astype(np.uint8),np.ones((3,3),np.uint8))
# tán cây giả phía trên hàng rào phải
R=np.random.default_rng(4); c=slice(int((106+180)*S),int((160+180)*S)); no=nhieu(R,(y9,c.stop-c.start))
dinh=np.interp(lon[c],[106,108,110.5,113,117,119.5,121.5,127,131,134.5,138,141,144,148,151,154,157,160],[14,15.5,17,18.3,18.2,16.4,17.2,17.8,17.2,16.6,18.6,21,21.4,19.6,16.5,11.5,5,0]); m=np.clip((el-dinh[None]+no*.42)*3+.5,0,1); al[:,c]=np.maximum(al[:,c],m)
# lấn mép 1 điểm để hết viền sáng quanh lá
al=cv2.GaussianBlur(np.where(nha,al,cv2.dilate(al,cv2.getStructuringElement(2,(5,5)))),(0,0),.9)[...,None]; a[:y9]=np.uint8(np.clip(a[:y9]*(1-al)+SKY[:y9]*al,0,255))
np.save(sys.argv[2]+'.al.npy',al)
cv2.imwrite(sys.argv[2],a)
