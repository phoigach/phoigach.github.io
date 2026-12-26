# cay_sau.py <vào> <ra>: như cay_trai.py cho hàng cây phía sau (kinh 139..249). Xong chạy lop.py, phang.py, ngoi.py m17
import sys
from lopcay import *
F=sys.argv[1]; a=cv2.imread(F); PH,PW=a.shape[:2]; S=PW/360; R=int(80*S); a=np.roll(a,R,1)   # cuộn cho vùng 140..-124 nằm liền: lon mới = lon+80
X=lambda d:int((d+180-280)*S); Y=lambda e:int(PH/2-e*S)   # d: 140..236 -> cột
x0,x1,y0,y1=X(139),X(249),Y(48),Y(-13); org=a[y0:y1,x0:x1].copy(); H,W=org.shape[:2]; lon=139+np.arange(W)/S; el=((PH/2-np.arange(y0,y1)-.5)/S)[:,None]
f=org.astype(int); la=((f[...,1]>f[...,0]+3)|(f.sum(-1)<330)).astype(np.uint8)
E2=np.where(el<33,33+(33-el)*.35,el); tr=cv2.remap(a,np.repeat(np.arange(x0,x1,dtype=np.float32)[None],H,0),np.repeat((PH/2-E2*S-.5).astype(np.float32),W,1),cv2.INTER_LINEAR); tr=cv2.GaussianBlur(tr,(0,0),1.5).astype(np.float32)
h=(np.clip((26-el)/28,0,1)*np.clip((lon-139)/16,0,1)[None]*np.clip((243-lon)/14,0,1)[None])[...,None]; tr=tr*(1-h*.6)+np.float32([238,228,216])*h*.6; w=np.clip((el-29)/3.5,0,1)[...,None]; moi=org*w+tr*(1-w)
CH=[(130,-8.3),(142.6,-8.5),(164.6,-9.2),(180,-8.4),(194.5,-7.2),(249,-9.1)]
def dich(c0): return lambda i: np.tan(np.radians(np.interp(139+(c0+i)/S,*zip(*CH))-.25))
def dat(o,c0,T):
    C,al=tong(o[y0:y1],*T); d0,d1=max(c0,0),min(c0+o.shape[1],W); C=C[:,d0-c0:d1-c0]; al=al[:,d0-c0:d1-c0,None]; moi[:,d0:d1]=moi[:,d0:d1]*(1-al)+C*al
edge=np.array([Y(np.interp(l,*zip(*CH)))-y0 for l in lon]); yy=np.arange(H)[:,None]; k=np.clip((yy-(edge[None]-34))/8,0,1)[...,None]; moi=moi*(1-k)+org*k
r=np.random.default_rng(8); no=nhieu(r,(H,W))
c0=int((191.6-139)*S); o=lop('chinese_garden',1000,2640,.645,.5,[(1000,2225),(1577,2235),(2230,2235),(2400,2215),(2640,2195)],dich(c0),lat=True,khong=1800,ria=[('t',160)],bo=[[(900,100),(2150,100),(2150,1230),(1650,1290),(1590,1480),(1500,1560),(900,1660)]]); dat(o,c0,(.9,(.74,.95,1.0),1.15))
m=[B(0,1200,568),B(0,1500,572),B(0,1800,577),B(0,1999,582),B(1,60,588),B(1,250,590),B(1,700,585),B(1,860,580)]
c0=int((139.3-139)*S); o=lop('pool',2467,5860,.40,.38,m,dich(c0),cong=.4,suong=.85,deu=.24,ria=[('p',150),('b',[(4897,150),(4930,265),(5266,350),(5500,415),(5772,490),(5900,500),(5900,150)])],bo=[[B(1,660,480),B(1,660,350),B(1,760,300),B(1,900,300),B(1,900,620),B(1,690,620)]]); dat(o,c0,(.85,(.80,.98,1.10),1.2))
# hai đầu: cây cũ nằm trước, mép lá lởm chởm
kl=np.clip((((140.3+3.4*np.sqrt(np.clip(1-((el+2.5)/6.5)**2,0,1)))-lon[None])/1.2-no*.5)*5+.5,0,1)*cv2.GaussianBlur(np.maximum(la,(el<-1)).astype(np.float32),(0,0),1.); kr=np.clip(((lon-236.6)[None]/1.4-no*.5)*5+.5,0,1)*cv2.GaussianBlur(np.maximum(la,(el<-1)).astype(np.float32),(0,0),1.)
kl*=khoilon(kl,4000); kr*=khoilon(kr,4000); q=np.maximum(np.maximum(kl,kr),np.maximum(np.clip(1-(lon-139)/2,0,1),np.clip((lon-239)/2,0,1))[None])[...,None]; moi=moi*(1-q)+org*q
# khóm trúc che mép cắt của cây tối bên phải
c0=int((228.1-139)*S); o=lop('chinese_garden',1540,2360,.42,.64,[(1540,2234),(2230,2235),(2360,2222)],dich(c0),khong=1800,ria=[('t',110),('p',110)],bo=[[(900,100),(2360,100),(2360,1180),(2150,1230),(1650,1290),(1590,1480),(1500,1560),(900,1660)]]); dat(o,c0,(.84,(.74,.95,1.0),1.15)); r_=moi
a[y0:y1,x0:x1]=np.uint8(np.clip(r_,0,255)); cv2.imwrite('/tmp/r3.png',cv2.resize(a[y0:y1,x0-100:x1+100],None,fx=.85,fy=.85,interpolation=cv2.INTER_AREA)); a=np.roll(a,-R,1); cv2.imwrite(sys.argv[2],a)
