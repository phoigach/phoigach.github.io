# cay_trai.py: thay hàng cây nhòe bên trái nhà m17 bằng cây chụp thật (Poly Haven, CC0: chinese_garden, pool, kloofendal_48d_partly_cloudy_puresky, bản 8k .hdr ở /tmp/hd). Vào /tmp/v17-8.png (sau va.py) và /tmp/t0.png (sau troi17.py), ra /tmp/ghep-moi.png
import sys
from lopcay import *
import lopcay
a=cv2.imread('/tmp/v17-8.png'); aT=cv2.imread('/tmp/t0.png'); SKY=cv2.imread('/tmp/t0.png.troi.png'); PH,PW=a.shape[:2]; S=PW/360
X=lambda d:int((d+180)*S); Y=lambda e:int(PH/2-e*S)
x0,x1=X(-88),X(-.5); y0,y1=Y(48),Y(-12); org=a[y0:y1,x0:x1].copy(); orgT=aT[y0:y1,x0:x1]; H,W=org.shape[:2]
# ---- mặt nạ phía trước: nhà, cột, bậc
ox,oy=3400-x0,1500-y0; P=lambda pts:np.int32([(x+ox,y+oy) for x,y in pts])
gc=np.full((H,W),cv2.GC_BGD,np.uint8)
hop=P([(296,76),(362,-14),(800,-420),(800,900),(300,740),(306,582),(405,572),(405,476),(440,470),(440,160),(396,100)])
cv2.fillPoly(gc,[hop],cv2.GC_PR_FGD)
hin=P([(516,215),(640,228),(630,480),(548,484),(545,560),(520,575)]) # khoảng trống giữa cột và rèm
cv2.fillPoly(gc,[P([(497,160),(664,205),(668,240),(660,330),(640,500),(600,560),(530,585),(532,500),(544,486),(503,478)])],cv2.GC_PR_BGD); cv2.fillPoly(gc,[hin],cv2.GC_BGD)
for q in ([(330,68),(420,-20),(800,-400),(800,880),(335,680),(335,596),(436,590),(436,500),(462,476),(462,160),(425,130),(415,90)],): 
    k=np.zeros((H,W),np.uint8); cv2.fillPoly(k,[P(q)],1); k2=np.zeros_like(k); cv2.fillPoly(k2,[P([(490,150),(672,200),(676,520),(640,570),(520,595),(520,500),(490,480)])],1); gc[(k>0)&(k2==0)]=cv2.GC_FGD
g=gc.copy(); cv2.grabCut(org,g,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK); fg=((g==1)|(g==3)).astype(np.uint8)
fg=cv2.morphologyEx(fg,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); n,l,st,_=cv2.connectedComponentsWithStats(fg); fg=np.isin(l,[i for i in range(1,n) if st[i,4]>600]).astype(np.float32)
# chậu đỏ
f=org.astype(int); red=((f[...,2]-f[...,1]>40)&(f[...,2]-f[...,0]>30)).astype(np.uint8); k=np.zeros((H,W),np.uint8); cv2.fillPoly(k,[P([(160,622),(292,622),(292,722),(185,722)])],1); cv2.fillPoly(k,[P([(178,626),(280,623),(280,642),(178,644)])],2); chau=((red>0)&(k==1))|(k==2); chau=cv2.morphologyEx(chau.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((7,7),np.uint8)).astype(np.float32)
TR=np.load('/tmp/t0.png.al.npy')[...,0]; TR=np.pad(TR,((0,PH-len(TR)),(0,0)))[y0:y1,x0:x1]; fg=fg*(1-(TR>.3)); fg=cv2.GaussianBlur(np.maximum(fg,chau),(0,0),.8)
# ---- trời lấp chỗ cây cũ
el=(PH/2-np.arange(y0,y1)-.5)/S; e2=np.where(el<24,24+(24-el)*.5,el); tr=cv2.remap(a,np.repeat(np.arange(x0,x1,dtype=np.float32)[None],H,0),np.repeat((PH/2-e2*S-.5).astype(np.float32)[:,None],W,1),cv2.INTER_LINEAR)
# phần nhà che trời: lấy trời bên trái lật sang
tr=cv2.GaussianBlur(tr,(0,0),2.5).astype(np.float32)
h=np.clip((22-el)/24,0,1)[:,None,None]; tr=tr*(1-h*.65)+np.float32([236,226,214])*h*.65
xs=(X(48)+np.arange(W)*1.0*(X(128)-X(48))/W)[::-1].astype(np.float32); e3=np.where(el<27,27+(27-el)*.4,el); tr2=cv2.GaussianBlur(cv2.remap(a,np.repeat(xs[None],H,0),np.repeat((PH/2-e3*S-.5).astype(np.float32)[:,None],W,1),cv2.INTER_LINEAR),(0,0),1.2).astype(np.float32); tr2=tr2*(1-h*.65)+np.float32([236,226,214])*h*.65
f0=org.astype(int); la=((f0[...,1]>f0[...,0]+3)|(f0.sum(-1)<330)).astype(np.uint8); la=cv2.morphologyEx(la,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)); lon=(np.arange(x0,x1)/S-180); rg_=np.random.default_rng(5); no=nhieu(rg_,(H,W)); cat=np.clip((((-58.9-lon)[None]/1.6)-no*.6)*5+.5,0,1).astype(np.float32); cat*=khoilon(cat,6000); m3=np.clip((-45-lon)/20,0,1)[None,:,None]*.32; tr2=tr2*(1-m3)+np.float32([238,212,182])*m3; g3=np.clip((lon+27)/3,0,1)[None,:,None]; tr=tr*(1-g3)+tr2*g3
ph=np.clip((-22-lon[None])/7,0,1); ph=np.maximum(ph,np.clip((17-el[:,None])/1.5,0,1)); kt=ph*np.clip((lon+86)/20,0,1)[None]*np.clip((el[:,None]-2)/3,0,1); kt=kt*np.clip((47-el[:,None])/16,0,1); kt=kt*(1-cat*cv2.GaussianBlur(cv2.erode(la,np.ones((3,3),np.uint8)).astype(np.float32),(0,0),1.)); mai=np.clip((-19-lon)/1,0,1)[None]
moi=SKY[y0:y1,x0:x1].astype(np.float32); cm=(cat*np.maximum(np.clip((-60-lon)/1.5,0,1)[None],np.maximum(la,el[:,None]<-1)))[...,None]; moi=moi*(1-cm)+orgT*cm; top=np.zeros((H,W),np.uint8); cv2.fillPoly(top,[P([(296,76),(560,-250),(800,-420),(800,900),(300,740)])],1)


CH=[(-70,-8.9),(-67.5,-8.6),(-60,-7.3),(-56.5,-5.9),(-23,-3.9),(-15.5,-3.7),(0,-3.7)]
def dat(o,c0):
    global moi
    C,al=tong(o[y0:y1],*TONG); w_=o.shape[1]; d0,d1=max(c0,0),min(c0+w_,W); C=C[:,d0-c0:d1-c0]; al=al[:,d0-c0:d1-c0,None]; moi[:,d0:d1]=moi[:,d0:d1]*(1-al)+C*al
def dich(c0): return lambda i: np.tan(np.radians(np.interp((x0+c0+i)/S-180,*zip(*CH))-.25))
# đất cũ: tối, phủ bằng thảm cây; giữ sân dưới đường chân
edge=np.array([Y(np.interp((x0+i)/S-180,*zip(*CH)))-y0 for i in range(W)]); yy=np.arange(H)[:,None]; k=np.clip((yy-(edge[None]-34))/8,0,1)[...,None]; moi=moi*(1-k)+org*k

TONG=(.8,(.74,1.0,.92),1.15)
c0=X(-68)-x0; o=lop('chinese_garden',2200,2640,.95,.62,[(1540,2234),(2230,2235),(2400,2215),(2640,2195)],dich(c0),khong=1800,ria=[('t',40),('p',40)]); dat(o,c0)
c0=X(-63.5)-x0; o=lop('chinese_garden',1540,2640,.50,.52,[(1540,2234),(2230,2235),(2400,2215),(2640,2195)],dich(c0),khong=1800,tuong=1,ria=[('t',60)],bo=[[(900,100),(2150,100),(2150,1230),(1650,1290),(1590,1480),(1500,1560),(900,1660)],[(1500,1850),(1735,1865),(1735,2010),(1500,2010)]]); dat(o,c0)
TONG=(.72,(.80,.98,1.10),1.2)
m=[B(0,1200,568),B(0,1500,572),B(0,1800,577),B(0,1999,582),B(1,60,588),B(1,250,590),B(1,700,585),B(1,860,580)]
w_=int((5860-2467)*.30); c0=W-w_; o=lop('pool',2467,5860,.30,.30,m,dich(c0),lat=True,cong=.4,suong=.85,deu=.2,ria=[('p',150),('b',[(4897,150),(4930,265),(5266,350),(5500,415),(5772,490),(5900,500),(5900,150)])],bo=[[B(1,660,480),B(1,660,350),B(1,760,300),B(1,900,300),B(1,900,620),B(1,690,620)]]); dat(o,c0)
# cây vạn tuế trong chậu đỏ

cl=khoilon(cat*la,4000); mg=cl*cv2.GaussianBlur((la>0).astype(np.float32),(0,0),1.2)*np.clip((el[:,None]+no*1.1+.8)*1.6+.5,0,1)*cat; tg=cv2.GaussianBlur(cv2.dilate(((org.min(-1)>165)&(lon[None]>-67)&(el[:,None]>1)).astype(np.uint8),np.ones((3,3),np.uint8)).astype(np.float32),(0,0),1); mg=mg*(1-tg); mg=mg[...,None]; moi=moi*(1-mg)+orgT*mg
cx,cy=int(X(-20.5)-x0),1170; xa=int(B(0,1560,0)[0]); q=lop('pool',xa,int(B(0,1900,0)[0]),.40,.42,[(3000,2140),(4200,2140)],lambda i:np.tan(np.radians((PH/2-(cy+y0)-34)/S)))
C,al=tong(q[y0:y1],.9,TONG[1],1.2); k=np.zeros(al.shape,np.float32); t=cy-330
cv2.fillPoly(k,[np.int32([(x/3,y/3+t) for x,y in [(35,500),(60,465),(140,470),(155,340),(230,320),(330,360),(400,310),(450,330),(545,235),(575,250),(565,420),(700,290),(720,300),(640,520),(560,700),(540,790),(400,790),(330,690),(200,560),(130,520),(40,530)]])],1); k=cv2.GaussianBlur(k,(0,0),1.6)[...,None]
kx,ky=cx-157,cy-(t+262)+4; Z=slice(t,t+280); moi[t+ky:t+ky+280,kx:kx+C.shape[1]]=moi[t+ky:t+ky+280,kx:kx+C.shape[1]]*(1-k[Z])+C[Z]*k[Z]
r=moi*(1-fg[...,None])+org*fg[...,None]; np.save('/tmp/moi.npy',moi.astype(np.uint8)); np.save('/tmp/org.npy',org)
cv2.imwrite('/tmp/r1.png',np.uint8(np.clip(r,0,255)))

b=aT.copy(); b[y0:y1,x0:x1]=np.uint8(np.clip(r,0,255))
cv2.imwrite('/tmp/ghep-moi.png',b)
