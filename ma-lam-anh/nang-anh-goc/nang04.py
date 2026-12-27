# Nâng nhà cột đá nâu từ ảnh gốc: trời, mái, cây, cửa giữ nguyên; tường, cột, chân tường, tam cấp, sân lát gạch Đồng Tâm, ánh sáng lấy lại từ chính ảnh gốc
import sys,os,json,urllib.request,numpy as np
from PIL import Image,ImageDraw,ImageFilter
SP='http://localhost:8871/';G={x['ma']:x for x in json.load(open('D:/pg-net/repo/gach.json',encoding='utf-8'))['gach']}
s=open('../m18/nang18-n6.py',encoding='utf-8').read();ns=globals()
i=s.index('def tai(ma)');exec(s[i:s.index('DEU=.075')],ns);DEU=.06
i=s.index('def hop(');exec(s[i:s.index('def soi(')],ns)
i=s.index('def net(t)');exec(s[i:s.index('def ra(san')],ns)
_tai=tai
def tai(ma):   # ảnh nét khớp màu theo ảnh chuẩn của mã
    A=_tai(ma);B=[]
    for a,u in zip(A,G[ma]['anh']):
        p='../ra/gt/chuan_'+u.replace('/','_')
        if not os.path.exists(p):urllib.request.urlretrieve(SP+u,p)
        f=lambda i:np.asarray(i.convert('RGB').resize((256,256),Image.BOX)).astype('f4').reshape(-1,3);x,y=f(a),f(Image.open(p));g=np.log(np.maximum(y.mean(0),1)/255)/np.log(np.maximum(x.mean(0),1)/255);print(ma,x.mean(0).round(),y.mean(0).round())
        B.append(a.point([round(255*(i/255)**g[c]) for c in range(3) for i in range(256)]))
    return B
TL,K=2,4;W0,H0=1280,720;W,H=W0*TL,H0*TL
goc0=Image.open('../ra/g-m04.jpg').convert('RGB');goc=np.asarray(goc0.resize((W,H),Image.LANCZOS)).astype('f4');lum=lambda a:a@np.array([.2126,.7152,.0722],'f4')
NEN=np.asarray(goc0.resize((W,H),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.7,85,2))).astype('f4')
def mask(ps,lo=()):
    m=Image.new('L',(W0*8,H0*8),0);d=ImageDraw.Draw(m)
    for p in ps:d.polygon([(x*8,y*8) for x,y in p],fill=255)
    for p in lo:d.polygon([(x*8,y*8) for x,y in p],fill=0)
    return np.asarray(m.resize((W,H),Image.BOX)).astype('f4')/255
def blur1(a,s,k):
    r=max(1,round((s*s*4+1)**.5/2))
    for _ in range(3):a=hop(a,r,k)
    return a
def bl(a,sx,sy):
    if sx:a=blur1(a,sx*TL,1)
    if sy:a=blur1(a,sy*TL,0)
    return a
def nho_(a):return a.reshape((H0,2,W0,2)+a.shape[2:]).mean((1,3))
def to2(a):
    f=lambda b:np.asarray(Image.fromarray(b.astype('f4')).resize((W,H),Image.BICUBIC));return f(a) if a.ndim==2 else np.dstack([f(a[...,i]) for i in range(a.shape[2])])
def bl1(a,sx,sy):
    if sx:a=blur1(a,sx,1)
    if sy:a=blur1(a,sy,0)
    return a
def loc(a,m,sx,sy):   # làm êm trong vùng, bỏ qua chỗ cây che
    a,m=nho_(a),nho_(m);w=bl1(m,sx,sy);return to2(bl1(a*m[...,None],sx,sy)/np.maximum(w,1e-3)[...,None]),w
# --- cây, chậu đứng trước
R,Gc,B=goc[...,0],goc[...,1],goc[...,2]
xanh=np.clip((Gc-R+9)/16,0,1);xam=np.clip((26-(R-B))/12,0,1)
hop_=mask([[(75,435),(225,435),(225,560),(75,560)],[(655,440),(805,440),(805,560),(655,560)]])
bui=mask([[(772,512),(1190,512),(1190,600),(772,600)]])
cay=np.maximum(hop_*np.clip((Gc-R+4)/13,0,1),bui*np.maximum(np.clip((Gc-R+6)/14,0,1),np.clip((R-B-112)/30,0,1)))
toi=bui*np.clip((44-lum(goc))/16,0,1);cay=np.maximum(cay,toi)
cay=np.maximum(cay,mask([[(122,545),(176,545),(174,575),(166,603),(131,605),(124,580)],[(708,545),(756,545),(754,580),(749,603),(716,605),(710,580)]]))
c2=np.asarray(Image.fromarray((cay*255).astype('u1')).filter(ImageFilter.MaxFilter(3))).astype('f4')/255;cay=np.clip(bl(c2,.35,.35)*1.15,0,1)
CUA=[[(336,292),(627,292),(626,584),(333,584)]]
CS=[[(850,295.3),(1081.3,295.3),(1084,534),(851,534)]]
TUONG=[[(258,243),(670,243),(674,263),(692,263),(692,295),(224,295),(224,268)],[(224,300),(337,300),(334,505),(222,505)],[(626,300),(692,300),(693,505),(625,505)],
 [(762,266),(1177.5,266),(1178,296),(762,296)],[(762,306),(860,306),(860,505),(765,505)],[(1075,306),(1178.2,306),(1182,505),(1075,505)]]
CHAN=[[(222,521),(334,521),(333,583),(221,583)],[(625,521),(700,521),(700,583),(625,583)],[(765,521),(849,521),(849,532),(1086,532),(1086,521),(1182,521),(1182,590),(780,590),(765,584)]]
DEN=[[(170,306),(184,306),(184,329),(170,329)],[(725,307),(738,307),(738,328),(725,328)]]
COT=[[(149,266),(211,266),(208,511),(146,511)],[(145,523),(206,523),(204,597),(145,597)],[(700,266),(762,266),(763,511),(700,511)],[(700,523),(764,523),(764,597),(700,597)]]
HONG=[[(211,266),(225,278),(222,506),(208,511)],[(206,523),(221,521),(220,593),(204,597)]]
MAT=[[(66,608),(812,608),(776,596),(765,584),(221,584),(128,592)]]
BAC1=[[(64,608),(813,608),(812,631),(64,631)]];BAC2=[[(45,631),(821,631),(820,649),(45,649)]]
SAN=[[(0,650),(45,650),(820,650),(821,628),(900,628),(1280,626),(1280,720),(0,720)]]
Y,X=np.meshgrid((np.arange(H*2)+.5)/2/TL,(np.arange(W*2)+.5)/2/TL,indexing='ij')
def phu(ma,m,uv,**z):
    ys,xs=np.where(m>0);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1;sl=(slice(y0*2,y1*2),slice(x0*2,x1*2));u,v,px=uv(X[sl],Y[sl]);o,tb=lat(ma,u,v,px/2/TL,**z)
    r=np.zeros((H,W,3),'f4');r[y0:y1,x0:x1]=o.reshape(y1-y0,2,x1-x0,2,3).mean((1,3));return r,tb
def phang(s,x0=0,y0=0):return lambda x,y:((x-x0)*s,(y-y0)*s,np.full(x.shape,s))
def san(x,y):
    h=1970;t=np.maximum(y-421,1);return (x-494)/t*h,1010*h/t,1010*h/t/1010*2.2
def det(O,m,C):m=m[...,None];return O*(1-m)+np.minimum(C,1e4)*m
def nen_(c):   # dịu chỗ quá sáng
    mx=c.max(-1,keepdims=True);return c*np.where(mx>225,(225+28*(1-np.exp(-(mx-225)/40)))/np.maximum(mx,1),1)
AM=.55
def anh_(t,S,ref):   # t gạch, S ánh sáng gốc (màu), ref màu vật liệu cũ dưới nắng thường
    L=S/ref;du=np.clip(S-205,0,60)*.9;g=lum(L)[...,None];t=t*.93+mo(t,1.)*.07 if ref[0]>170 else t+(t-mo(t,2.))*.12;return nen_((net(t) if ref[0]>170 else t)*(L*AM+g*(1-AM))+(du if ref[0]<170 else 0))
def bong(O,mt,mn,mm,mb):   # mặt đá bóng: soi cây, trời trước nhà (lấy từ chính ảnh), thềm soi cửa, cột, chậu
    yy,xx=np.mgrid[0:H,0:W].astype('f4');yy/=TL;xx/=TL;lay=lambda x,y:goc[np.clip(y*TL,0,H-1).astype(int),np.clip(x*TL,0,W-1).astype(int)]
    tg=lambda x,w:w-np.abs(np.mod(x,2*w)-w)
    e=lay(tg((xx-148)*2.1,140)+2,60+(yy-250)*1.05);e=bl(e,2.2,3.2);g=lum(e)[...,None];e=e*.55+g*.45;e=bl(np.clip((e-118)*1.9,0,255),1.2,5);am=np.array([1.06,1.,.90])
    tron=lambda O,m,E,F:O*(1-m[...,None])+np.sqrt(O**2*(1-F)+E**2*F)*m[...,None]
    O=O+e*am*(mn*.19*BO)[...,None]+e*am*(mt*.03*BO)[...,None]
    f=lay(xx,649+(649-yy)*1.6);f=bl(f,5,1.2);f=lum(f)[...,None];O=O+np.clip(f-105,0,150)*am*(mb*.30*BO)[...,None]
    d=lay(xx,583-(yy-584)*2.2);cx=((xx>146)&(xx<221))|((xx>700)&(xx<764));d=np.where(cx[...,None],lay(xx,596-(yy-597)*2.2),d);cx=((xx>122)&(xx<176))|((xx>708)&(xx<756));d=np.where((cx&(yy>598))[...,None],lay(xx,601-(yy-603)*2.2),d);d=bl(d,1.6,.8);O=tron(O,mm,d,.30*BO)
    return O
BO=1.6
def vien(O,ps,k):   # cạnh đá mài bắt sáng, nét mảnh
    m=mask(ps)*(1-cay);return O+(np.array([255,240,220.])-O)*m[...,None]*k
def ra(tu,cot,sn,mat):
    O=NEN.copy();kc=1-cay
    mt=mask(TUONG,CS)*kc;t,tb=phu(tu,mt,phang(9.0,224,505),**z_tu);S,_=loc(goc,mt*(mt>.9),2.2,2.2);O=det(O,mt,anh_(t,S,np.array([222,208,186.])*KT))
    # đường chỉ đen bên phải trong ảnh gốc bị đứt: ốp gạch kín chỗ đó rồi kẻ lại một đường liền, bằng đường bên trái
    mv=mask([[(762.5,293),(860,293),(860,309),(762.5,309)],[(1075,293),(1178,293),(1178.3,309),(1075,309)]],CS);t2,_=phu(tu,mv,phang(9.0,224,505),**z_tu);O=det(O,mv,anh_(t2,S,np.array([222,208,186.])*KT))
    LK=lum(goc);dc=np.median(goc[int(296*TL):int(299*TL),240*TL:330*TL].reshape(-1,3),0);chi=mask([[(762.5,295.6),(860,295.6),(860,299.8),(762.5,299.8)],[(1075,295.6),(1178,295.6),(1178,299.8),(1075,299.8)]],CS)[...,None];sx=np.clip(lum(S)/170,.8,1.3)[...,None];O=O*(1-chi)+dc*sx*chi
    mc=mask(CHAN,CS)*kc;t,tb=phu(cot,mc,phang(9.0,222,521),**z_ch);S,_=loc(goc,mc*(mc>.9),7,5);O=det(O,mc,anh_(t,S,REF*KC))
    for P,sd in((COT,3),(HONG,8)):
        mk=mask(P,DEN)*kc;t,tb=phu(cot,mk,phang(8.8 if P is COT else 24,148 if P is COT else 208,266),**dict(z_co,seed=sd));S1,_=loc(goc,mk*(mk>.9),.7,2.2);S2,_=loc(goc,mk*(mk>.9),.7,9);w=np.clip((np.mgrid[0:H,0:W][0]/TL-338)/30,0,1)[...,None];O=det(O,mk,anh_(t,S1*(1-w)+S2*w,REF*KC))
    # mặt bậc trên: gạch kem bóng, giữ hình soi cửa trong ảnh gốc
    mm=mask(MAT,[COT[1],COT[3],HONG[1]])*kc
    def mbac(x,y):
        t=np.maximum(y-421,1);return (x-494)/t*1640,1010*1640/t,1640/t*2
    t,tb=phu(mat,mm,mbac,**z_ma);S,_=loc(goc,mm*(mm>.9),16,1.4);O=det(O,mm,anh_(t,S,np.array([205,186,168.])*KM))
    # hai mặt đứng bậc: nét ngang lấy trung bình cả dãy, sáng tối lấy chỗ to
    for P,x0,x1,sd in((BAC1,64,812,4),(BAC2,45,820,6)):
        mb=mask(P)*kc;t,tb=phu(cot,mb,phang(8.7,x0,P[0][0][1]),**dict(z_bc,seed=sd));L=lum(goc);prof=np.median(L[:,x0*TL+20:x1*TL-20],1);S,_=loc(goc,mb*(mb>.9),26,6);pr=(prof/np.maximum(blur1(prof[:,None],6*TL,0)[:,0],1))[:,None,None];O=det(O,mb,anh_(t,S*pr,REF*KC))
    O=bong(O,mt,np.clip(mc+mask(COT+HONG,DEN)*kc,0,1),mm,mask(BAC1+BAC2)*kc)
    O=vien(O,[[(210.2,266),(211.4,266),(208.4,511),(207.2,511)],[(205.2,523),(206.4,523),(204.4,597),(203.2,597)],[(700,266),(701,266),(701,511),(700,511)],[(700,523),(701,523),(701,597),(700,597)]],.26);O=vien(O,[[(64,608),(813,608),(813,609.3),(64,609.3)],[(45,631),(821,631),(821,632.3),(45,632.3)]],.42)
    # sân: bóng nắng qua lá lấy từ ảnh gốc
    ms=mask(SAN);t,tb=phu(sn,ms,san,**z_sa);L=lum(goc)[...,None]*ms[...,None];L=L*(1-.27*mask([[(102,650),(197,650),(112,714),(104,720),(-20,720),(-20,694)],[(721,650),(800,650),(890,720),(792,720)]])[...,None]);nho=loc(L,ms*(ms>.9),3.,.9)[0].reshape(H,W,1);to_=loc(L,ms*(ms>.9),34,9)[0].reshape(H,W,1)
    q=np.clip(nho/np.maximum(to_,1),.62,1.5);q=np.clip((q-.98)*1.35+.98,.6,1.6);nang=np.clip((q-.9)/.45,0,1);mau=np.array([.95,.985,1.05])*(1-nang)+np.array([1.09,1.0,.87])*nang;yy=np.mgrid[0:H,0:W][0][...,None]/TL
    ao=1-.45*np.exp(-np.maximum(yy-649,0)/5)*mask([[(45,640),(821,640),(828,700),(38,700)]])[...,None];O=det(O,ms,nen_(net(t)*q*mau*KS*ao));return (O+(O-mo(O,1.1))*.24).clip(0,255)
REF=np.array([150,112,88.]);KT,KC,KM,KS=.98,1.0,.95,1.05
z_tu=dict(ron=2,mron=.72,seed=2);z_ch=dict(ngang=True,ron=2,mron=.55,seed=5);z_co=dict(ron=2,mron=.55);z_ma=dict(ron=2,mron=.7,seed=7);z_bc=dict(ngang=True,ron=2,mron=.55);z_sa=dict(ngang=False,ron=4,mron=.62,seed=4)
if __name__=='__main__':
    if sys.argv[1]=='mat':o=NEN.copy();o[...,0]=o[...,0]*(1-cay)+255*cay;o[...,2]=np.maximum(o[...,2],255*mask(TUONG+CHAN+COT+HONG,CS)*(1-cay))
    else:o=ra(*sys.argv[1:5])
    Image.fromarray(o.clip(0,255).astype('u1')).save('../ra/gg.png')
