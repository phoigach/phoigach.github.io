# cay_sau.py <vào> <ra>: như cay_trai.py cho hàng cây phía sau (kinh 139..256). Thứ tự m17: va.py, troi17.py, cay_trai.py, cay_sau.py, rồi lop.py (với nen-m17b.npy), phang.py, ngoi.py
import sys
from lopcay import *
F=sys.argv[1]; a=cv2.imread(F); PH,PW=a.shape[:2]; S=PW/360; R=int(80*S); a=np.roll(a,R,1); SKY=np.roll(cv2.imread('/tmp/t0.png.troi.png'),R,1)   # cuộn cho vùng 140..-124 nằm liền: lon mới = lon+80
X=lambda d:int((d+180-280)*S); Y=lambda e:int(PH/2-e*S)   # d: 140..236 -> cột
x0,x1,y0,y1=X(139),X(256),Y(48),Y(-13); org=a[y0:y1,x0:x1].copy(); H,W=org.shape[:2]; lon=139+np.arange(W)/S; el=((PH/2-np.arange(y0,y1)-.5)/S)[:,None]
f=org.astype(int); la=((f[...,1]>f[...,0]+3)|(f.sum(-1)<330)).astype(np.uint8)
moi=SKY[y0:y1,x0:x1].astype(np.float32)
CH=[(130,-8.3),(142.6,-8.5),(164.6,-9.2),(180,-8.4),(194.5,-7.2),(253,-8.8),(256,-9)]
def dich(c0): return lambda i: np.tan(np.radians(np.interp(139+(c0+i)/S,*zip(*CH))-.25))
def dat(o,c0,T):
    C,al=tong(o[y0:y1],*T); d0,d1=max(c0,0),min(c0+o.shape[1],W); C=C[:,d0-c0:d1-c0]; al=al[:,d0-c0:d1-c0,None]; moi[:,d0:d1]=moi[:,d0:d1]*(1-al)+C*al
edge=np.array([Y(np.interp(l,*zip(*CH)))-y0 for l in lon]); yy=np.arange(H)[:,None]; k=np.clip((yy-(edge[None]-34))/8,0,1)[...,None]; moi=moi*(1-k)+org*k
r=np.random.default_rng(8); no=nhieu(r,(H,W))
m=[B(0,1200,568),B(0,1500,572),B(0,1800,577),B(0,1999,582),B(1,60,588),B(1,250,590),B(1,700,585),B(1,860,580)]
c0=int((148.5-139)*S); o=lop('pool',2467,5860,.40,.38,m,dich(c0),cong=.4,suong=.85,deu=.24,ria=[('p',150),('b',[(4897,150),(4930,265),(5266,350),(5500,415),(5772,490),(5900,500),(5900,150)])],bo=[[B(1,660,480),B(1,660,350),B(1,760,300),B(1,900,300),B(1,900,620),B(1,690,620)]]); dat(o,c0,(.85,(.80,.98,1.10),1.2))
# hai đầu: cây cũ nằm trước, mép lá lởm chởm
kl=np.clip(((154.3+.9*np.sin(el*.8)-2.6*np.clip((3-el)/5,0,1)-lon[None])/1.2-no*.5)*5+.5,0,1)*cv2.GaussianBlur(np.maximum(la,(el<-1)).astype(np.float32),(0,0),1.); kr=np.clip(((lon[None]-np.interp(el[:,0],[8,12,17,22],[236.5,238.2,240.6,242.5])[:,None])/1.4-no*.5)*5+.5,0,1)*cv2.GaussianBlur(np.maximum(la,(el<9)).astype(np.float32),(0,0),1.)
kl*=khoilon(kl,4000); kr*=khoilon(kr,4000); q=np.maximum(np.maximum(kl,kr),np.maximum(np.clip(1-(lon-149)/2,0,1),np.clip((lon-239)/2,0,1))[None])[...,None]; moi=moi*(1-q)+org*q
# khóm trúc nối từ vườn sang mép cây tối bên phải, bỏ tường, mép phải là mép thật của khóm
c0=int((195.5-139)*S); o=lop('chinese_garden',2200,2640,1.15,.62,[(1540,2234),(2230,2235),(2400,2215),(2640,2195)],dich(c0),khong=1800,ria=[('t',60),('p',60)]); dat(o,c0,(.75,(.76,1.0,.86),1.18))
c0=int((210.2-139)*S); o=lop('chinese_garden',1620,2640,.70,.60,[(1540,2234),(2230,2235),(2400,2215),(2640,2195)],dich(c0),lat=True,khong=1800,tuong=1,ria=[('t',130),('p',110)],bo=[[(900,100),(2150,100),(2150,1230),(1650,1290),(1590,1480),(1500,1560),(900,1660)],[(1500,1850),(1735,1865),(1735,2010),(1500,2010)]]); dat(o,c0,(.72,(.76,1.0,.86),1.18))
# bụi hoa lật lại, che chậu cũ bị nhòe
ax=int((245.4-139)*S); w=int(10*S); ys=slice(Y(1.2)-y0,Y(-9.9)-y0); g=org[ys,ax-int(.9*S):ax-int(.9*S)+w]; no2=nhieu(r,g.shape[:2]); u=np.arange(w)[None]/S; v=((Y(1.2)-y0+np.arange(g.shape[0]))[:,None]-(Y(-4.3)-y0))/S; k=np.clip((1-np.sqrt(((u-4.9)/4.6)**2+(np.where(v<0,v/5.0,v/9.0))**2)+no2*.10)*8+.5,0,1)[...,None]; moi[ys,ax-w:ax]=moi[ys,ax-w:ax]*(1-k)+g*k; r_=moi
a[y0:y1,x0:x1]=np.uint8(np.clip(r_,0,255)); cv2.imwrite('/tmp/r3.png',cv2.resize(a[y0:y1,x0-100:x1+100],None,fx=.85,fy=.85,interpolation=cv2.INTER_AREA)); a=np.roll(a,-R,1); cv2.imwrite(sys.argv[2],a)
