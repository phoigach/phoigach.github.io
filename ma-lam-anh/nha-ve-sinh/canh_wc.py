# Nhà vệ sinh nhỏ 1,4 x 2,2 x 2,6 m: bồn cầu một khối, tủ chậu gỗ treo, gương đèn hắt, góc tắm vòi sen (0 = tường trong cùng, chỗ đặt bồn cầu)
# TRONG=1: chỉ vỏ phòng, cửa, đèn (nút Phòng trống)
from chung import *; import os
W,H,D=1.4,2.6,2.2; CAM=(.84,1.42,1.93); KHUNG=(92,.34)
CS=(.20,.62); CSY=(1.52,2.14); CUA=(.50,1.24,2.10)
GX,GZ,GY=.034,(.985,1.585),(1.14,1.96)      # mặt gương: x, z, y (trùng guong trong xem-360.js và ve-phong.js)
# ---- vỏ phòng: mặt lát gạch
tam(1,0,(0,W),(0,D)); tam(2,0,(0,W),(0,H),lo=[(*CS,*CSY)]); tam(0,W,(0,D),(0,H)); tam(0,0,(0,D),(0,H)); tam(2,D,(0,W),(0,H),lo=[(CUA[0],CUA[1],-.01,CUA[2])]); tam(1,H,(0,W),(0,D),'son')
# ---- cửa sổ một cánh, kính mờ sáng
x0,x1=CS; y0,y1=CSY; k=.038
for a,b,z in (((x0,x1),(y0,y0+k),0),((x0,x1),(y1-k,y1),0),((x0,x0+k),(y0+k+.0005,y1-k-.0005),0),((x1-k,x1),(y0+k+.0005,y1-k-.0005),0)): hop(a,b,(-.12,.010),'nauden',.003)
q=k+.028
for a,b in (((x0+k,x1-k),(y0+k,y0+q)),((x0+k,x1-k),(y1-q,y1-k)),((x0+k,x0+q),(y0+q+.0005,y1-q-.0005)),((x1-q,x1-k),(y0+q+.0005,y1-q-.0005))): hop(a,b,(-.075,-.030),'nauden',.0025)
tam(2,-.055,(x0,x1),(y0,y1),'kinh'); hop(((x0+x1)/2-.045,(x0+x1)/2+.045),(y0+k+.008,y0+k+.020),(-.030,-.012),'den',.003)
ngoai(-.45)
DO=len(S.objects)
# ---- bồn cầu một khối: a = xa tường trong, b = lệch hai bên tâm
xc=.95
def vien(a0,a1,hw,y,n=88,k=.42):  # đường viền chữ D: lưng phẳng, mũi tròn
    R=[]; m=a0+(a1-a0)*k
    for i in range(n):
        t=2*math.pi*i/n; c,s=math.cos(t),math.sin(t); p=2.15 if c>0 else 5.5; q=(abs(c)**p+abs(s)**p)**(-1/p); R.append((xc-s*q*hw,y,m+c*q*((a1-m) if c>0 else (m-a0))))
    return R
def loft(L,m):
    V=[p for l in L for p in l]; n=len(L[0]); F=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(L)-1) for i in range(n)]+[tuple(range(n))[::-1],tuple((len(L)-1)*n+i for i in range(n))]
    o=them('loft',V,F,m,True); import bmesh; bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free()
loft([vien(.015,.560+a,.146+b,y) for y,a,b in ((.001,-.004,-.004),(.006,0,0),(.05,.002,.001),(.12,.008,.004),(.19,.022,.010),(.25,.042,.018),(.30,.066,.026),(.34,.086,.031),(.37,.098,.034),(.386,.104,.036),(.392,.100,.033))],'su')
loft([vien(.19,.655,.172,.391),vien(.19,.655,.172,.397)],'khe'); loft([vien(.185,.668,.181,.397),vien(.182,.672,.185,.400),vien(.182,.672,.185,.412),vien(.185,.668,.181,.415)],'nap')
loft([vien(.19,.655,.172,.4152),vien(.19,.655,.172,.4175)],'khe'); loft([vien(.182,.672,.185,.4176),vien(.180,.675,.187,.421),vien(.180,.675,.187,.432),vien(.184,.671,.183,.438),vien(.197,.655,.168,.4415),vien(.23,.61,.135,.443)],'nap')
def hopbo(a,b,r,y):  # viền chữ nhật bo góc
    R=[]
    for sx,sz,t0 in ((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)):
        for i in range(9): t=math.radians(t0+i*90/8); R.append((xc+sx*(b-r)+r*math.cos(t),y,(a[0]+a[1])/2+sz*((a[1]-a[0])/2-r)+r*math.sin(t)))
    return R
loft([hopbo((.012,.205),.176,.035,.375),hopbo((.012,.205),.180,.035,.44),hopbo((.010,.196),.186,.035,.60),hopbo((.010,.192),.188,.035,.745),hopbo((.012,.190),.186,.034,.750)],'su')
loft([hopbo((.012,.188),.184,.034,.750),hopbo((.012,.188),.184,.034,.754)],'khe'); loft([hopbo((.007,.197),.193,.036,.754),hopbo((.006,.199),.195,.037,.758),hopbo((.006,.199),.195,.037,.778),hopbo((.010,.195),.191,.036,.784),hopbo((.030,.175),.17,.03,.7865)],'su')
xoay([(0,.0075),(.0225,.0075),(.0245,.005),(.0245,0)],(xc,.7865,.103),'crom'); hop((xc-.0006,xc+.0006),(.7938,.7943),(.081,.125),'khe',0)
for s in (-1,1): xoay([(0,.004),(.011,.004),(.012,0)],(xc+s*.075,.443,.205),'crom')
ong([(xc-.21,.17,.004),(xc-.21,.17,.030)],.010,'crom'); ong(bo([(xc-.21,.18,.028),(xc-.215,.30,.055),(xc-.165,.40,.060)],.04),.005,'crom')
# ---- kệ gỗ trên bồn cầu
yk=1.20; hop((xc-.27,xc+.27),(yk-.026,yk),(.001,.150),'gongang',.002); hop((xc-.24,xc+.24),(yk-.0275,yk-.0262),(.020,.032),'led',0)
cay(xc-.17,yk,.078,.040,.075)
def cuon(x,y,L=.12,r=.036):  # khăn cuộn quay đầu ra ngoài (trục theo z)
    o=khan(0,0,0,L,r); o.rotation_euler=(0,0,math.radians(-90)); o.location=P(x,y,.012)
for x,y in ((xc+.045,yk),(xc+.123,yk),(xc+.084,yk+.062)): cuon(x,y)
xoay([(0,0),(.026,0),(.027,.003),(.027,.060),(.025,.062),(.024,.058),(.024,.045),(0,.045)],(xc+.215,yk,.085),'nauc'); ong([(xc+.215,yk+.045,.085),(xc+.215,yk+.056,.085)],.0010,'den'); xoay([(0,.043),(.0235,.043)],(xc+.215,yk,.085),'trang')
# ---- tủ chậu treo tường trái: gỗ sồi, mặt đá, chậu đặt bàn
z0,z1=.965,1.605; dm=.42; yt,yd=.475,.775
hop((.002,dm-.022),(yt,yd-.030),(z0+.012,z1-.012),'go',.0015); hop((.002,dm-.030),(yd-.030,yd-.0005),(z0+.018,z1-.018),'khe',0); zg=(z0+z1)/2
for a in ((z0+.012,zg-.0015),(zg+.0015,z1-.012)): hop((dm-.021,dm-.003),(yt+.001,yd-.032),a,'go',.002)
hop((0,dm+.004),(yd,yd+.022),(z0,z1),'da',.002); hop((0,.012),(yd+.0222,yd+.075),(z0,z1),'da',.0015)
bx,bz,by=.215,zg,yd+.022
def bau(L,m):  # chậu bầu dục
    n=80; V=[(bx+r*.150*math.cos(2*math.pi*i/n),y,bz+(r*.205)*math.sin(2*math.pi*i/n)) for r,y in L for i in range(n)]; F=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(L)-1) for i in range(n)]+[tuple((len(L)-1)*n+i for i in range(n))]
    o=them('bau',V,F,m,True); import bmesh; bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free()
bau([(.66,by),(.70,by+.002),(.80,by+.030),(.92,by+.075),(.985,by+.112),(1,by+.118),(.995,by+.122),(.975,by+.123),(.955,by+.119),(.91,by+.085),(.80,by+.045),(.62,by+.022),(.40,by+.014),(.12,by+.012)],'su'); xoay([(0,.004),(.017,.004),(.020,0)],(bx,by+.0125,bz),'crom')
fx=.040; xoay([(0,0),(.024,0),(.024,.005),(.0185,.009),(.0185,.205),(.017,.210),(0,.210)],(fx,by,bz),'crom'); ong(bo([(fx,by+.185,bz),(fx+.150,by+.185,bz),(fx+.150,by+.163,bz)],.018),.0095,'crom'); hop((fx-.006,fx+.006),(by+.211,by+.219),(bz-.006,bz+.060),'crom',.003,n=3)
chai(.085,by,z0+.075,'nauc',.026,.115,'den','trang'); chai(.085,by,z0+.140,'xanhla',.0235,.095,'den','reu'); xoay([(0,0),(.029,0),(.031,.003),(.032,.080),(.030,.082),(.028,.079),(.027,.006),(0,.006)],(.085,by,z1-.085),'lo'); ong([(.078,by+.01,z1-.090),(.098,by+.158,z1-.068)],.0033,'go'); ong([(.092,by+.01,z1-.078),(.070,by+.150,z1-.105)],.0033,'trang'); hop((.0945,.1025),(by+.145,by+.172),(z1-.073,z1-.063),'trang',.002)
# gương có đèn hắt sau lưng, viền đen mảnh
(ga,gb),(gc,gd)=GZ,GY; hop((.020,GX-.0008),(gc,gd),(ga,gb),'den',0); tam(0,GX,(ga,gb),(gc,gd),'guong')
for y,z in (((gc-.007,gc),(ga-.007,gb+.007)),((gd,gd+.007),(ga-.007,gb+.007)),((gc+.0002,gd-.0002),(ga-.007,ga)),((gc+.0002,gd-.0002),(gb,gb+.007))): hop((.018,GX+.004),y,z,'den',.0012)
for y,z in (((gc+.025,gc+.035),(ga+.03,gb-.03)),((gd-.035,gd-.025),(ga+.03,gb-.03)),((gc+.04,gd-.04),(ga+.025,ga+.035)),((gc+.04,gd-.04),(gb-.035,gb-.025))): hop((.006,.014),y,z,'led',0)
# ---- góc tắm: vòi sen, kệ nhỏ, phễu thoát sàn
sen(0,.40); hop((.001,.115),(1.205,1.213),(.70,.90),'den',.002); hop((.107,.115),(1.2135,1.235),(.70,.90),'den',.002)
chai(.055,1.2132,.745,'trang',.024,.145,'den','reu'); chai(.055,1.2132,.808,'nauc',.022,.125,'den','trang'); hop((.03,.085),(1.2132,1.236),(.845,.885),'khan',.008,n=3)
hop((.23,.33),(.0005,.003),(.30,.40),'crom',.0008); [hop((.242,.318),(.003,.0033),(.312+i*.011,.316+i*.011),'den',0) for i in range(7)]
# ---- tường phải: khăn treo, giấy vệ sinh, vòi xịt; thùng rác
khantreo(W,(.80,1.17),1.30,.32,.24)
pz,py=.60,.72; hop((W-.010,W-.001),(py+.012,py+.052),(pz-.07,pz+.07),'crom',.003,n=3); ong(bo([(W-.008,py+.032,pz+.058),(W-.070,py+.032,pz+.058),(W-.070,py,pz+.058)],.012),.0045,'crom'); ong([(W-.070,py,pz+.061),(W-.070,py,pz-.070)],.0055,'crom')
o=xoay([(.021,0),(.054,0),(.0555,.0015),(.0555,.0985),(.054,.100),(.021,.100),(.021,0)],(0,0,0),'giay'); o.rotation_euler=(math.radians(90),0,0); o.location=P(W-.070,py-.014,pz-.055)
hop((W-.070-.0560,W-.070-.0553),(py-.10,py-.012),(pz-.055,pz+.045),'giay',0)
vz,vy=.27,.62; hop((W-.022,W-.001),(vy-.022,vy+.022),(vz-.022,vz+.022),'crom',.005,n=3); ong([(W-.034,vy-.060,vz),(W-.040,vy+.070,vz)],.0095,'crom'); ong([(W-.040,vy+.070,vz),(W-.066,vy+.095,vz)],.0125,'crom'); hop((W-.040,W-.018),(vy-.012,vy+.012),(vz-.010,vz+.010),'crom',.003)
ong([(W-.034-.012*math.sin(math.pi*u),vy-.060-.36*math.sin(math.pi*u)**.8-.02*u,vz-.150*u) for u in [i/50 for i in range(51)]],.0052,'crom'); hop((W-.040,W-.001),(vy-.105,vy-.065),(vz-.170,vz-.130),'crom',.006,n=3)
rx,rz=.625,.115; xoay([(0,0),(.082,0),(.084,.003),(.084,.235),(.081,.238)],(rx,.001,rz),'thep'); xoay([(.0845,.238),(.0855,.241),(.0855,.258),(.080,.266),(.05,.273),(0,.275)],(rx,.001,rz),'den')
# ---- phía cửa: tranh lá, kệ khung sắt ba tầng bên trái; tường phải hai tranh, kệ gỗ mảnh
tranh(W,1.64,1.50,.30,.40,'tranh1.png'); tranh(W,1.64,1.86,.30,.40,'tranh3.png')
ke(W-.115,W-.001,1.22,(1.36,2.00)); cay(W-.060,1.22,1.90,.038,.072,28,.046,5); khangap(W-.110,1.22,1.49,3,.20,.100,.028)
chai(W-.060,1.22,1.67,'nauc',.021,.110,'den','trang'); xoay([(0,0),(.028,0),(.029,.003),(.029,.056),(.027,.058),(.025,.054),(.025,.043),(0,.043)],(W-.060,1.22,1.765),'trang'); ong([(W-.060,1.262,1.765),(W-.060,1.274,1.765)],.0010,'den')
k0,k1=1.78,2.13
for z in (k0,k1):
    for x in (.006,.176): hop((x,x+.010),(.60,1.98),(z-.005,z+.005),'den',.001)
    for y in (.60,1.97): hop((.0162,.1758),(y,y+.010),(z-.005,z+.005),'den',.001)
for y in (.72,1.10,1.50,1.88): ke(.004,.188,y,(k0+.0055,k1-.0055))
cay(.095,1.50,1.86,.046,.088,34,.058,9); chai(.10,1.50,1.98,'nauc',.026,.135,'den','trang'); chai(.10,1.50,2.05,'trang',.024,.115,'den','reu'); khangap(.180,1.10,1.955,4,.25,-.155,.032); khangap(.180,.72,1.955,3,.25,-.155,.036,('khan',))
xoay([(0,0),(.030,0),(.031,.003),(.031,.070),(.029,.072),(.027,.068),(.027,.052),(0,.052)],(.10,1.88,1.88),'nauc'); xoay([(0,0),(.040,0),(.046,.030),(.050,.09),(.034,.135),(.022,.150),(.022,.168),(.019,.168),(.019,.150),(0,.145)],(.10,1.88,2.02),'lo')
if os.environ.get('TRONG'): [bpy.data.objects.remove(o) for o in list(S.objects)[DO:]]
cua(D,CUA)
# ---- đèn
for x,z,e in ((.95,.42,21),(.27,.42,18),(.24,1.28,20),(.92,1.35,18)):
    xoay([(.030,.0),(.036,-.003),(.042,-.003),(.043,.004)],(x,H-.001,z),'trang'); xoay([(0,.0),(.030,0)],(x,H-.0015,z),'den2',24)
    l=bpy.data.lights.new('roi','SPOT'); l.energy=e; l.color=(1,.82,.62); l.spot_size=math.radians(78); l.spot_blend=.75; l.shadow_soft_size=.06; o=bpy.data.objects.new('roi',l); S.collection.objects.link(o); o.location=P(x,H-.01,z)
for s,e,m,p,r in (((CS[1]-CS[0]-.06,CSY[1]-CSY[0]-.06),16,(.86,.93,1),((x0+x1)/2,(y0+y1)/2,.03),(math.radians(-90),0,0)),((.5,.9),4.6,(1,.955,.90),(.75,H-.03,1.05),(0,0,0))):
    l=bpy.data.lights.new('mang','AREA'); l.shape='RECTANGLE'; l.size,l.size_y=s; l.energy=e; l.color=m; o=bpy.data.objects.new('mang',l); S.collection.objects.link(o); o.location=P(*p); o.rotation_euler=r; o.visible_camera=False; o.visible_glossy=False
MAY=may(CAM)
