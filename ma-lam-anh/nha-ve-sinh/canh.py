# Nhà vệ sinh tủ gỗ 1,84 x 2,95 x 2,6 m (0 = tường cửa sổ)
from chung import *
W,H,D=1.84,2.6,2.95; CAM=(1.17,1.28,2.60); XP,ZP=.24,.80; GX=.15; GY0,GY1=1.385,2.27; GZ0,GZ1=.815,2.935
CS=(.50,1.24); CSY=(1.05,2.42)          # cửa sổ: x, y
HK=((.17,.60),(1.02,2.12))              # hộc trong trụ: z, y
# ---- vỏ phòng: mặt lát gạch
tam(1,0,(0,W),(0,D)); tam(2,0,(0,W),(0,H),lo=[(*CS,*CSY)]); tam(0,W,(0,D),(0,H)); tam(0,0,(ZP,D),(0,H))
KHUNG=(88,.12); CUA=(.80,1.62,2.12); tam(2,D,(0,W),(0,H),lo=[(CUA[0]-.0,CUA[1],-.01,CUA[2])]); tam(2,ZP,(0,XP),(0,H)); tam(0,XP,(0,ZP),(0,H),lo=[(*HK[0],*HK[1])])
tam(1,H,(0,W),(0,D),'son')
# tường ốp gạch xuống sát nền (27/12/2026: bỏ nẹp chân tường trắng, trông xám và không phải gạch)
# hộc âm trong trụ
hz,hy=HK; hop((.06,.075),hy,hz,'ke',0); hop((.06,XP+.004),(hy[0]-.012,hy[0]-.0003),(hz[0]-.012,hz[1]+.012),'ke'); hop((.06,XP+.004),(hy[1]+.0003,hy[1]+.012),(hz[0]-.012,hz[1]+.012),'ke'); hop((.06,XP+.004),hy,(hz[0]-.012,hz[0]),'ke'); hop((.06,XP+.004),hy,(hz[1],hz[1]+.012),'ke')
for y in (1.36,1.68): hop((.07,XP-.004),(y,y+.012),hz,'ke')
hop((.09,.105),(2.112,2.118),(hz[0]+.01,hz[1]-.01),'led',0)
khantreo(W,(1.02,1.58),1.30)
# ---- cửa sổ
x0,x1=CS; y0,y1=CSY
for a,b,z in (((x0,x1),(y0-.0,y0+.045),0),((x0,x1),(y1-.045,y1),0),((x0,x0+.045),(y0+.0455,y1-.0455),0),((x1-.045,x1),(y0+.0455,y1-.0455),0)): hop(a,b,(-.14,.012),'nauden',.003)
xm=(x0+x1)/2; hop((xm-.028,xm+.028),(y0+.081,y1-.081),(-.10,-.05),'nauden',.003)
for a in ((x0+.045,x0+.075),(x1-.075,x1-.045)): hop(a,(y0+.046,y1-.046),(-.099,-.051),'nauden',.003)
for b in ((y0+.045,y0+.08),(y1-.08,y1-.045)): hop((x0+.046,x1-.046),b,(-.10,-.05),'nauden',.003)
tam(2,-.075,(x0,x1),(y0,y1),'kinh'); hop((xm-.05,xm-.036),(1.62,1.74),(-.05,-.035),'den',.003)
hop((x0+.05,x1-.05),(y1-.085,y1-.045),(-.045,.005),'lam',.003); yb=1.44
for i in range(int((y1-.095-yb)/.0225)+1):
    y=yb+i*.0225; a=math.radians(28); c,s=.0125*math.cos(a),.0125*math.sin(a); them('la',[(x0+.055,y-s,-.02-c),(x1-.055,y-s,-.02-c),(x1-.055,y+s,-.02+c),(x0+.055,y+s,-.02+c)],[(0,1,2,3)],'lam').modifiers.new('d','SOLIDIFY').thickness=.0008
hop((x0+.055,x1-.055),(yb-.03,yb-.012),(-.033,-.007),'lam',.003)
for x in (x0+.14,x1-.14): ong([(x,yb-.02,-.02),(x,y1-.06,-.02)],.0009,'lam')
# ---- tủ chậu, mặt đá, chậu
z0,z1=1.86,D-.003; yd=.845; dm=.55; hop((.002,dm-.03),(.30,.67),(z0+.030,z1),'go',0); hop((.002,dm-.03),(.30,.80),(z0+.012,z0+.030),'go',.0015); hop((dm-.06,dm-.03),(.30,.80),(z0+.03,z1),'go',0)
for a,b in ((.302,.548),(.553,.797)): hop((dm-.03,dm-.011),(a,b),(z0+.012,z1-.002),'go',.0025)
hop((dm-.035,dm-.020),(.545,.556),(z0+.014,z1),'khe',0)
zg=(z0+z1)/2
for a,b in ((.5145,.5455),(.5555,.5865)): hop((dm-.0125,dm-.0092),(a,b),(zg-.20,zg+.20),'vang',0)
for a,b in ((.4885,.5145),(.5865,.6125)): hop((dm-.0125,dm-.0105),(a,b),(zg-.20,zg+.20),'hoc',.0004)
cx,cz=(.135,.455),(2.10,2.70) # chậu
for x,z in (((.0,cx[0]),(z0,z1)),((cx[1],dm),(z0,z1)),(cx,(z0,cz[0])),(cx,(cz[1],z1))): hop(x,(.80,yd),z,'da',0)

b_=[]; 
def chau():
    V=[];F=[]; n=48
    def vong(x,z,r,y):
        for i in range(n):
            a=2*math.pi*i/n; c,s=math.cos(a),math.sin(a); e=7; k=(abs(c)**e+abs(s)**e)**(-1/e); V.append(((x[0]+x[1])/2+c*k*((x[1]-x[0])/2-r),y,(z[0]+z[1])/2+s*k*((z[1]-z[0])/2-r)))
    L=[(-.035,.7992),(.001,.7992),(.004,.775),(.010,.72),(.022,.70),(.06,.692),(.13,.688)]
    for r,y in L: vong(cx,cz,r,y)
    for j in range(len(L)-1):
        for i in range(n): F.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    F.append(tuple((len(L)-1)*n+i for i in range(n))); them('chau',V,F,'su',True)
chau(); xoay([(0,.004),(.02,.004),(.024,0)],(.29,.689,2.4),'crom')
# kệ đá mỏng sau bồn cầu
hop((0,.155),(.815,yd),(ZP+.001,z0),'da',.0015); hop((0,.012),(yd,yd+.06),(ZP+.001,D-.002),'da',.0015)
# ---- tủ gương + hộc gỗ có đèn
yn=1.215; hop((0,GX-.006),(GY0,GY1),(GZ0,GZ1),'go',.001); hop((0,GX+.0006),(yn-.016,yn),(GZ0-.0005,GZ1+.0005),'gongang',.0015); hop((0,GX+.0006),(GY0-.014,GY0-.0003),(GZ0-.0005,GZ1+.0005),'gongang',.0015); hop((0,.010),(yn,GY0),(GZ0,GZ1),'gongang',0)
for a in ((GZ0,GZ0+.015),(GZ1-.015,GZ1)): hop((0,GX),(yn+.0002,GY0-.0145),a,'go',.001)
hop((.02,.032),(GY0-.0165,GY0-.0142),(GZ0+.03,GZ1-.03),'led',0); hop((.03,.045),(yn-.0185,yn-.0162),(GZ0+.03,GZ1-.03),'led',0)
KG=[GZ0,1.10,1.72,2.34,GZ1]
for a,b in zip(KG,KG[1:]):
    tam(0,GX,(a+.004,b-.004),(GY0+.004,GY1-.004),'guong')
for z in KG: hop((GX-.006,GX+.004),(GY0+.0002,GY1),(max(GZ0,z-.004),min(GZ1,z+.004)),'vang',.0008)
for y in ((GY0,GY0+.005),(GY1-.005,GY1)): hop((GX-.0055,GX+.0035),y,(GZ0,GZ1),'vang',.0008)
# ---- bồn cầu thông minh
zc=1.37
def vien(xs,xt,hw,y,n=72,e=2.5,k=.42):  # đường viền chữ D: lưng phẳng, mũi tròn
    R=[]; xm_=xs+(xt-xs)*k
    for i in range(n):
        a=2*math.pi*i/n; c,s=math.cos(a),math.sin(a); p=2.15 if c>0 else 5.5; q=(abs(c)**p+abs(s)**p)**(-1/p); R.append((xm_+c*q*((xt-xm_) if c>0 else (xm_-xs)),y,zc+s*q*hw))
    return R
def loft(L,m,day=True,dinh=True):
    V=[p for l in L for p in l]; n=len(L[0]); F=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(L)-1) for i in range(n)]
    if day: F.append(tuple(range(n))[::-1])
    if dinh: F.append(tuple((len(L)-1)*n+i for i in range(n)))
    o=them('loft',V,F,m,True); import bmesh; bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o
loft([vien(.03,.555+a,.128+b,y) for y,a,b in ((.001,-.004,-.004),(.006,0,0),(.05,.004,.001),(.12,.016,.005),(.19,.040,.015),(.25,.072,.029),(.30,.100,.042),(.34,.119,.050),(.37,.129,.054),(.388,.132,.055),(.393,.128,.052))],'su')
loft([vien(.05,.672,.172,.392),vien(.05,.672,.172,.399)],'khe')
def nap(y,co): # nắp: sau cao trước thấp
    R=[]
    for x,_,z in vien(.03+co*.6,.690-co,.187-co,0): u=max(0,min(1,(x-.03)/.66)); R.append((x,y(u),z))
    return R
top=lambda u:.505-.075*u**.8-.012*u**4
loft([nap(lambda u:.399,.004),nap(lambda u:.403,0),nap(lambda u:.403+(top(u)-.403)*.55,0),nap(lambda u:top(u)-.010,.002),nap(lambda u:top(u)-.003,.008),nap(lambda u:top(u)+.001,.022),nap(lambda u:top(u)+.004,.06),nap(lambda u:top(u)+.005,.12)],'nap')
hop((.02,.20),(.40,.512),(zc-.19,zc+.19),'nap',.018,n=5)
hop((.07,.165),(.5118,.5135),(zc-.13,zc+.05),'ke',.0008)
# ---- vòi chậu, vòi sen
zv=2.40; xoay([(0,.0),(.026,0),(.026,.006),(.0225,.010),(.0225,.115),(.019,.120),(0,.12)],(.085,yd,zv),'crom'); ong(bo([(.085,yd+.11,zv),(.085,yd+.285,zv),(.225,yd+.315,zv),(.245,yd+.290,zv)],.035),.0135,'crom'); ong([(.085,yd+.085,zv),(.085,yd+.085,zv+.075)],.0145,'crom'); hop((.080,.090),(yd+.085,yd+.165),(zv+.058,zv+.068),'crom',.002)
sen(XP,.10)
# phễu thoát sàn
hop((1.0,1.1),(.0005,.003),(.28,.38),'crom',.0008); [hop((1.012,1.088),(.003,.0033),(.292+i*.011,.296+i*.011),'den',0) for i in range(7)]
cua(D,CUA)
# ---- đèn trần, đèn rọi
lx,lz=(.86,1.16),(1.28,1.88); hop(lx,(H-.012,H+.02),lz,'lam',.004,n=3); hop((lx[0]+.03,lx[0]+.13),(H-.0135,H-.011),(lz[0]+.03,lz[1]-.03),'den1',0)
for i in range(16): hop((lx[0]+.16,lx[1]-.03),(H-.0135,H-.011),(lz[1]-.05-i*.0135,lz[1]-.043-i*.0135),'khe',0)
for z in (lz[0]+.10,lz[0]+.24): xoay([(0,-.004),(.03,-.004),(.05,0)],(lx[0]+.215,H-.012,z),'den2',32); xoay([(.05,-.0),(.05,-.006),(.058,-.004),(.06,.002)],(lx[0]+.215,H-.012,z),'crom')
for x,z in ((.24,2.5),(.24,1.95),(.24,1.37),(.46,.42)):
    xoay([(.030,.0),(.036,-.003),(.042,-.003),(.043,.004)],(x,H-.001,z),'trang'); xoay([(0,.0),(.030,0)],(x,H-.0015,z),'den2',24)
    l=bpy.data.lights.new('roi','SPOT'); l.energy=22 if z>.5 else 18; l.color=(1,.78,.54); l.spot_size=math.radians(74); l.spot_blend=.75; l.shadow_soft_size=.025; o=bpy.data.objects.new('roi',l); S.collection.objects.link(o); o.location=P(x,H-.01,z)
# trời ngoài cửa sổ + nắng dịu
ngoai(); l=bpy.data.lights.new('cs','AREA'); l.shape='RECTANGLE'; l.size=.70; l.size_y=1.33; l.energy=30; l.color=(.86,.93,1); o=bpy.data.objects.new('cs',l); S.collection.objects.link(o); o.location=P(xm,(y0+y1)/2,.03); o.rotation_euler=(math.radians(-90),0,0) ; o.visible_camera=False; o.visible_glossy=False
l=bpy.data.lights.new('tr','AREA'); l.shape='RECTANGLE'; l.size=.55; l.size_y=1.1; l.energy=6.2; l.color=(1,.955,.90); o=bpy.data.objects.new('tr',l); S.collection.objects.link(o); o.location=P(1.02,H-.03,1.5); o.visible_camera=False; o.visible_glossy=False
# ---- đồ nhỏ
for z,y in ((2.80,yn),(2.733,yn),(2.766,yn+.055)): khan(z,y)
for z,h in ((2.60,.075),(2.545,.105),(2.495,.085)): chai(.075,yn,z,'xanhla',.0205,h,'den','reu')
chai(.075,yn,1.02,'nauc',.017,.07,'den','trang'); chai(.08,yn,.965,'nauc',.017,.07,'den','trang')
for z in (2.10,1.78): hop((.05,.085),(yn,yn+.055),(z-.045,z+.045),'trang',.004,n=3); hop((.0855,.0865),(yn+.018,yn+.04),(z-.018,z+.018),'crom',.0005)
xoay([(0,0),(.031,0),(.033,.003),(.034,.082),(.032,.084),(.030,.081),(.029,.006),(0,.006)],(.10,yd,2.20),'trang'); ong([(.09,yd+.01,2.205),(.115,yd+.165,2.222)],.0035,'nauc'); hop((.112,.120),(yd+.150,yd+.178),(2.217,2.227),'trang',.002)
# khuếch tán hương, chai, tuýp
xoay([(0,0),(.026,0),(.027,.003),(.027,.055),(.012,.068),(.012,.08),(.010,.08),(.010,.06),(0,.06)],(.09,yd,2.80),'nauden')
for i in range(7): a=i*.9; ong([(.09,yd+.02,2.80),(.09+.035*math.cos(a),yd+.215+.01*(i%3),2.80+.035*math.sin(a))],.0016,'go')
chai(.14,yd,2.755,'trang',.0185,.10,'den','ke'); chai(.075,yd,2.86,'ke',.024,.135,None,'trang'); hop((.13,.155),(yd,yd+.15),(2.84,2.885),'reu',.008,n=4)
# bình bông gòn
bx,bz=.11,2.02; o=xoay([(0,0),(.038,0),(.041,.004),(.041,.125),(.039,.128),(.036,.125),(.036,.01),(0,.01)],(bx,yd,bz),'lo')
for i in range(22): a=2*math.pi*i/22; ong([(bx+.0415*math.cos(a),yd+.004,bz+.0415*math.sin(a)),(bx+.0415*math.cos(a),yd+.124,bz+.0415*math.sin(a))],.0028,'lo')
for ds,n in (([(0,.02,0),(.01,.16,-.03),(.03,.25,-.09),(.04,.31,-.17),(.04,.35,-.24)],6),([(0,.02,0),(0,.15,.02),(.02,.23,.06),(.03,.29,.09)],4),([(0,.02,0),(.02,.15,-.01),(.05,.22,-.05),(.09,.27,-.10)],3)):
    q=[Vector((bx+a,yd+b,bz+c)) for a,b,c in ds]; ong(bo([tuple(v) for v in q],.03,6),.0028,'canh')
    for i in range(n):
        u=(i+.6)/n*(len(q)-1.4)+1.35; j=min(int(u),len(q)-2); p=q[j].lerp(q[j+1],min(1,u-j)); e_=p+Vector((random.uniform(-.012,.03),random.uniform(.008,.03),random.uniform(-.03,.03))); ong([tuple(p),tuple(e_)],.0018,'canh'); bong(tuple(e_+Vector((0,.012,0))),random.uniform(.0165,.021))
# kệ hộc âm: vài chai
for y,z,m,h in ((1.022,.28,'trang',.12),(1.022,.36,'xanhla',.10),(1.374,.25,'trang',.09),(1.374,.33,'nauc',.08),(1.692,.42,'trang',.11)): chai(.15,y,z,m,.022,h,'den')
hop((.10,.20),(1.374,1.40),(.43,.52),'khan',.008,n=3)
# ---- tường phải, phía cửa: hai tranh lá, kệ gỗ mảnh, giỏ mây
tranh(W,1.62,1.99,.34,.46,'tranh1.png'); tranh(W,1.62,2.40,.34,.46,'tranh3.png')
ke(W-.135,W-.001,1.20,(1.80,2.60)); cay(W-.070,1.20,2.47,.042,.080,30,.050,5); khangap(W-.128,1.20,1.955,3,.22,.118,.030)
chai(W-.070,1.20,2.17,'nauc',.022,.115,'den','trang'); xoay([(0,0),(.030,0),(.031,.003),(.031,.062),(.029,.064),(.027,.060),(.027,.048),(0,.048)],(W-.070,1.20,2.265),'trang'); ong([(W-.070,1.246,2.265),(W-.070,1.259,2.265)],.0010,'den')
mauph('wicker_basket_02',W-.20,0,2.30,.36,.4)
MAY=may(CAM)
