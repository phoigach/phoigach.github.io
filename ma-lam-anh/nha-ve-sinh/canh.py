# Nhà vệ sinh 1,84 x 2,95 x 2,6 m dựng bằng Blender. Toạ độ trong tệp này giống app: x sang phải, y lên, z về phía cửa (0 = tường cửa sổ)
import bpy, math, random
from mathutils import Vector
W,H,D=1.84,2.6,2.95; CAM=(1.17,1.28,2.60); XP,ZP=.24,.80; GX=.15; GY0,GY1=1.385,2.27; GZ0,GZ1=.815,2.935
CS=(.50,1.24); CSY=(1.05,2.42)          # cửa sổ: x, y
HK=((.17,.60),(1.02,2.12))              # hộc trong trụ: z, y
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; random.seed(4)
def P(x,y,z): return (x,-z,y)
def nt(ten):
    m=bpy.data.materials.new(ten); m.use_nodes=True; t=m.node_tree; b=next(n for n in t.nodes if n.type=='BSDF_PRINCIPLED'); return m,t,b
def mat(ten,mau,ro=.5,kim=0,ior=1.5,coat=0,bump=0,bs=300,sub=0):
    m,t,b=nt(ten); b.inputs['Base Color'].default_value=(*mau,1); b.inputs['Roughness'].default_value=ro; b.inputs['Metallic'].default_value=kim; b.inputs['IOR'].default_value=ior
    b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.04; b.inputs['Subsurface Weight'].default_value=sub; b.inputs['Subsurface Scale'].default_value=.004
    if bump:
        n=t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=bs; n.inputs['Detail'].default_value=4; c=t.nodes.new('ShaderNodeTexCoord'); u=t.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=bump; u.inputs['Distance'].default_value=.001
        t.links.new(c.outputs['Object'],n.inputs['Vector']); t.links.new(n.outputs[0],u.inputs['Height']); t.links.new(u.outputs[0],b.inputs['Normal'])
    return m
def phat(ten,mau,k):
    m=bpy.data.materials.new(ten); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); e=t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=(*mau,1); e.inputs[1].default_value=k; o=t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(e.outputs[0],o.inputs[0]); return m
def go(ten,doc=2,sang=1.0,min_=0):  # vân gỗ sồi, thớ chạy theo trục doc của Blender
    m,t,b=nt(ten); N=t.nodes; L=t.links; c=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); k=[1,1,1]; k[doc]=.035; mp.inputs['Scale'].default_value=k; L.new(c.outputs['Object'],mp.inputs[0])
    a=N.new('ShaderNodeTexNoise'); a.inputs['Scale'].default_value=95; a.inputs['Detail'].default_value=9; a.inputs['Roughness'].default_value=.62; a.inputs['Distortion'].default_value=.25; L.new(mp.outputs[0],a.inputs['Vector'])
    f=N.new('ShaderNodeTexNoise'); f.inputs['Scale'].default_value=420; f.inputs['Detail'].default_value=6; L.new(mp.outputs[0],f.inputs['Vector'])
    g=N.new('ShaderNodeTexNoise'); g.inputs['Scale'].default_value=9; g.inputs['Detail'].default_value=3; L.new(mp.outputs[0],g.inputs['Vector'])
    s=N.new('ShaderNodeMath'); s.operation='MULTIPLY_ADD'; L.new(f.outputs[0],s.inputs[0]); s.inputs[1].default_value=.45; L.new(a.outputs[0],s.inputs[2])
    s2=N.new('ShaderNodeMath'); s2.operation='MULTIPLY_ADD'; L.new(g.outputs[0],s2.inputs[0]); s2.inputs[1].default_value=.5; L.new(s.outputs[0],s2.inputs[2])
    r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.70; r.color_ramp.elements[1].position=1.22; e=r.color_ramp.elements
    e[0].color=(.36*sang,.225*sang,.115*sang,1); e[1].position=1.0; e[1].color=(.66*sang,.485*sang,.295*sang,1); q=e.new(.86); q.color=(.545*sang,.385*sang,.225*sang,1)
    if min_:
        a.inputs['Scale'].default_value=170; f.inputs['Scale'].default_value=700; e[0].color=(.47*sang,.335*sang,.20*sang,1); e[1].color=(.555*sang,.41*sang,.255*sang,1); e[2].color=(.63*sang,.48*sang,.31*sang,1); mp.inputs['Scale'].default_value=[1 if q_!=doc else .05 for q_ in range(3)]
    L.new(s2.outputs[0],r.inputs[0]); L.new(r.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.42
    u=N.new('ShaderNodeBump'); u.inputs['Strength'].default_value=.18; u.inputs['Distance'].default_value=.0006; L.new(s.outputs[0],u.inputs['Height']); L.new(u.outputs[0],b.inputs['Normal']); return m
def da(ten):  # đá trắng vân xám nhẹ
    m,t,b=nt(ten); N=t.nodes; L=t.links; c=N.new('ShaderNodeTexCoord'); w=N.new('ShaderNodeTexNoise'); w.inputs['Scale'].default_value=2.6; w.inputs['Detail'].default_value=8; w.inputs['Distortion'].default_value=1.2; L.new(c.outputs['Object'],w.inputs['Vector'])
    a=N.new('ShaderNodeMath'); a.operation='SUBTRACT'; L.new(w.outputs[0],a.inputs[0]); a.inputs[1].default_value=.5; q=N.new('ShaderNodeMath'); q.operation='ABSOLUTE'; L.new(a.outputs[0],q.inputs[0])
    r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=(.70,.692,.68,1); r.color_ramp.elements[0].position=0; r.color_ramp.elements[1].color=(.84,.83,.81,1); r.color_ramp.elements[1].position=.028
    L.new(q.outputs[0],r.inputs[0]); L.new(r.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.12; return m
M=dict(son=mat('son',(.80,.785,.75),.55,bump=.05),cua=mat('cua',(.72,.68,.62),.32,coat=.15),khung=mat('khung',(.66,.615,.55),.35),su=mat('su',(.86,.855,.84),.08,coat=.6),nap=mat('nap',(.87,.865,.85),.16,coat=.3),
 go=go('go',2,1,1),gongang=go('gongang',1,1.08,1),da=da('da'),crom=mat('crom',(.86,.87,.88),.045,1),vang=mat('vang',(.72,.53,.30),.24,1),den=mat('den',(.018,.018,.02),.35),nauden=mat('nauden',(.075,.062,.055),.38),lam=mat('lam',(.80,.80,.78),.4),
 ranh=mat('ranh',(.36,.33,.29),.5),khe=mat('khe',(.03,.028,.025),.7),ke=mat('ke',(.012,.012,.014),.28),khan=mat('khan',(.76,.755,.74),.95,bump=1.0,bs=700),xanhla=mat('xanhla',(.16,.22,.035),.18,coat=.5),nauc=mat('nauc',(.42,.16,.04),.12,coat=.5),trang=mat('trang',(.82,.82,.80),.3),
 hoc=mat('hoc',(.10,.060,.034),.55),chan=mat('chan',(.90,.89,.875),.3),lo=mat('lo',(.012,.075,.085),.22,coat=.6),canh=mat('canh',(.10,.045,.028),.8),bong=mat('bong',(.86,.83,.78),1,bump=1,bs=260),dai=mat('dai',(.30,.12,.06),.8),reu=mat('reu',(.03,.10,.06),.3),nguong=go('nguong',0,.42),kinhmo=mat('kinhmo',(.10,.095,.09),.35,coat=.3),
 den1=phat('den1',(1,.965,.92),9),den2=phat('den2',(1,.80,.58),7),led=phat('led',(1,.84,.64),11),troi=phat('troi',(.72,.86,1),5.2))
m=bpy.data.materials.new('kinh'); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); a=t.nodes.new('ShaderNodeBsdfTransparent'); g=t.nodes.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value=.03; x=t.nodes.new('ShaderNodeMixShader'); x.inputs[0].default_value=.08; o=t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(a.outputs[0],x.inputs[1]); t.links.new(g.outputs[0],x.inputs[2]); t.links.new(x.outputs[0],o.inputs[0]); M['kinh']=m
def guong(k):
    m=bpy.data.materials.new('guong'); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); g=t.nodes.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value=0; g.inputs['Color'].default_value=(k,k,k,1); o=t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(g.outputs[0],o.inputs[0]); return m
M['guong']=guong(.93)
def gach(kieu):  # do: nhìn thẳng thì đen (app lát gạch vào), sang: gạch trung tính, phan: gương; tia dội luôn gặp gạch trung tính
    m=bpy.data.materials.new('gach'); m.use_nodes=True; t=m.node_tree; N=t.nodes; L=t.links; N.clear(); d=N.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value=(.56,.55,.535,1); o=N.new('ShaderNodeOutputMaterial')
    if kieu=='sang': L.new(d.outputs[0],o.inputs[0]); return m
    lp=N.new('ShaderNodeLightPath'); mx=N.new('ShaderNodeMath'); mx.operation='MAXIMUM'; L.new(lp.outputs['Is Camera Ray'],mx.inputs[0]); L.new(lp.outputs['Is Singular Ray'],mx.inputs[1]); ls=N.new('ShaderNodeMath'); ls.operation='LESS_THAN'; L.new(lp.outputs['Ray Depth'],ls.inputs[0]); ls.inputs[1].default_value=1.5; mu=N.new('ShaderNodeMath'); mu.operation='MULTIPLY'; L.new(mx.outputs[0],mu.inputs[0]); L.new(ls.outputs[0],mu.inputs[1])
    if kieu=='do': v=N.new('ShaderNodeEmission'); v.inputs[1].default_value=0
    else: v=N.new('ShaderNodeBsdfGlossy'); v.inputs['Roughness'].default_value=0; v.inputs['Color'].default_value=(1,1,1,1)
    x=N.new('ShaderNodeMixShader'); L.new(mu.outputs[0],x.inputs[0]); L.new(d.outputs[0],x.inputs[1]); L.new(v.outputs[0],x.inputs[2]); L.new(x.outputs[0],o.inputs[0]); return m
def them(ten,V,F,m,tron=False):
    me=bpy.data.meshes.new(ten); me.from_pydata([P(*v) for v in V],[],F); me.validate(); o=bpy.data.objects.new(ten,me); S.collection.objects.link(o); me.materials.append(m if not isinstance(m,str) else M[m])
    if tron:
        for p in me.polygons: p.use_smooth=True
    return o
def hop(x,y,z,m,b=.0015,ten='hop',n=2):  # hộp có cạnh vê
    V=[(x[i],y[j],z[k]) for i in (0,1) for j in (0,1) for k in (0,1)]; o=them(ten,V,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m)
    import bmesh; bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free()
    if b: q=o.modifiers.new('b','BEVEL'); q.width=b; q.segments=n; q.limit_method='NONE'; q=o.modifiers.new('w','WEIGHTED_NORMAL'); [setattr(p,'use_smooth',True) for p in o.data.polygons]
    return o
GACH=M['gach']=gach('sang')
def tam(ax,k,a,b,m='gach',lo=()):  # mặt phẳng thẳng trục, khoét lỗ (a0,a1,b0,b1)
    A=sorted({a[0],a[1],*[v for h in lo for v in h[:2]]}); B=sorted({b[0],b[1],*[v for h in lo for v in h[2:]]}); V=[];F=[]
    for i in range(len(A)-1):
        for j in range(len(B)-1):
            u,v=(A[i]+A[i+1])/2,(B[j]+B[j+1])/2
            if any(h[0]<u<h[1] and h[2]<v<h[3] for h in lo): continue
            q=[(A[i],B[j]),(A[i+1],B[j]),(A[i+1],B[j+1]),(A[i],B[j+1])]; n=len(V); V+=[{0:(k,y,z),1:(z,k,y),2:(z,y,k)}[ax] for z,y in q]; F.append((n,n+1,n+2,n+3))
    return them('mat',V,F,m)
def ong(ds,r,m,ten='ong',tron=True):  # ống theo đường cong
    c=bpy.data.curves.new(ten,'CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=8; c.use_fill_caps=True; c.resolution_u=16; s=c.splines.new('POLY'); s.points.add(len(ds)-1)
    for p,v in zip(s.points,ds): p.co=(*P(*v),1)
    s.use_smooth=True; o=bpy.data.objects.new(ten,c); S.collection.objects.link(o); c.materials.append(M[m]); return o
def bo(ds,r,n=10):  # bo góc đường gấp khúc
    R=[ds[0]]
    for a,b,c in zip(ds,ds[1:],ds[2:]):
        a,b,c=map(Vector,(a,b,c)); u=(a-b).normalized()*r; w=(c-b).normalized()*r
        for i in range(n+1): s=i/n; R.append(tuple((b+u)*(1-s)**2+b*2*s*(1-s)+(b+w)*s*s))
    return R+[ds[-1]]
def xoay(ho,tam_,m,n=64,ten='xoay'):  # khối tròn xoay, ho = [(bán kính, cao)]
    V=[];F=[]; k=len(ho)
    for i in range(n):
        a=2*math.pi*i/n; V+=[(tam_[0]+r*math.cos(a),tam_[1]+y,tam_[2]+r*math.sin(a)) for r,y in ho]
    for i in range(n):
        for j in range(k-1): a,b=i*k+j,((i+1)%n)*k+j; F.append((a,b,b+1,a+1))
    o=them(ten,V,F,m,True); q=o.modifiers.new('e','EDGE_SPLIT'); q.split_angle=math.radians(35); return o
# ---- vỏ phòng: mặt lát gạch
tam(1,0,(0,W),(0,D)); tam(2,0,(0,W),(0,H),lo=[(*CS,*CSY)]); tam(0,W,(0,D),(0,H)); tam(0,0,(ZP,D),(0,H))
CUA=(.80,1.62,2.12); tam(2,D,(0,W),(0,H),lo=[(CUA[0]-.0,CUA[1],-.01,CUA[2])]); tam(2,ZP,(0,XP),(0,H)); tam(0,XP,(0,ZP),(0,H),lo=[(*HK[0],*HK[1])])
tam(1,H,(0,W),(0,D),'son')
# chân tường trắng
for x,z in (((0,XP+.011),(ZP,ZP+.011)),((XP,XP+.011),(0,ZP)),((XP,W),(0,.011)),((W-.011,W),(0,D)),((0,CUA[0]-.06),(D-.011,D))): hop(x,(0,.075),z,'chan',.003)
# hộc âm trong trụ
hz,hy=HK; hop((.06,.075),hy,hz,'ke',0); hop((.06,XP+.004),(hy[0]-.012,hy[0]-.0003),(hz[0]-.012,hz[1]+.012),'ke'); hop((.06,XP+.004),(hy[1]+.0003,hy[1]+.012),(hz[0]-.012,hz[1]+.012),'ke'); hop((.06,XP+.004),hy,(hz[0]-.012,hz[0]),'ke'); hop((.06,XP+.004),hy,(hz[1],hz[1]+.012),'ke')
for y in (1.36,1.68): hop((.07,XP-.004),(y,y+.012),hz,'ke')
hop((.09,.105),(2.112,2.118),(hz[0]+.01,hz[1]-.01),'led',0)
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
zs,xs=.10,XP; ong(bo([(xs+.05,1.02,zs),(xs+.05,2.14,zs),(xs+.36,2.14,zs),(xs+.36,2.02,zs)],.11,16),.0105,'crom'); xoay([(0,.03),(.016,.03),(.02,.012),(.108,.006),(.112,0),(.108,-.004),(0,-.004)],(xs+.36,2.0,zs),'crom')
for i in range(5):
    for j in range(max(1,i*6)): a=2*math.pi*j/max(1,i*6); xoay([(.0025,0),(.002,-.0035),(0,-.0035)],(xs+.36+i*.022*math.cos(a),1.9955,zs+i*.022*math.sin(a)),'den',8)
for y in (1.06,1.90): ong([(xs,y,zs),(xs+.05,y,zs)],.009,'crom'); xoay([(0,0)],(0,0,0),'crom',3) if 0 else None
hop((xs+.028,xs+.075),(1.035,1.085),(zs-.075,zs+.20),'crom',.008,n=4); hop((xs+.03,xs+.073),(1.04,1.08),(zs+.202,zs+.235),'crom',.006,n=4)
hop((xs+.04,xs+.085),(1.565,1.60),(zs-.016,zs+.016),'crom',.005,n=3); ong([(xs+.075,1.47,zs+.004),(xs+.10,1.66,zs+.004)],.0095,'crom')
o=xoay([(0,.014),(.03,.012),(.046,.004),(.046,0),(.042,-.004),(0,-.004)],(0,0,0),'crom'); o.location=P(xs+.115,1.675,zs+.004); o.rotation_euler=(0,math.radians(62),0)
ong([(xs+.075+.09*math.sin(math.pi*u)*(1-u*.3),1.47-.42*math.sin(math.pi*u**.8)*1.0+(-.40)*u*(1-0)+.0,zs+.004+.05*u) for u in [i/60 for i in range(61)]],.006,'crom')
# phễu thoát sàn
hop((1.0,1.1),(.0005,.003),(.28,.38),'crom',.0008); [hop((1.012,1.088),(.003,.0033),(.292+i*.011,.296+i*.011),'den',0) for i in range(7)]
# ---- cửa ra vào (tường sau): cửa đóng, ô kính mờ, tay nắm đen
a,b,c=CUA; e=D+.035
for x,y in (((a-.06,a),(0,c-.0003)),((b,b+.06),(0,c-.0003)),((a-.06,b+.06),(c,c+.06))): hop(x,y,(D-.014,D+.09),'khung',.004,n=3); hop((x[0]+.012,x[1]-.012) if x[1]-x[0]<.1 else x,(y[0]+.012,y[1]-.012) if y[1]-y[0]<.1 else y,(D-.018,D-.010),'khung',.002)
hop((a+.003,b-.003),(.008,c-.003),(e,e+.04),'cua',.002); hop((a,b),(-.001,.006),(D-.03,D+.09),'nguong',.002)
kx=(b-.30,b-.17); hop(kx,(.30,1.92),(e-.002,e+.01),'kinhmo',0)
for x,y in (((kx[0]-.012,kx[0]),(.3003,1.9197)),((kx[1],kx[1]+.012),(.3003,1.9197)),((kx[0]-.012,kx[1]+.012),(.288,.30)),((kx[0]-.012,kx[1]+.012),(1.92,1.932))): hop(x,y,(e-.007,e+.004),'cua',.002)
R_=[(a+.05,2.06),(b-.36,2.06),(b-.36,.06),(a+.05,.06),(a+.05,.86),(a+.15,.94),(a+.15,1.18),(a+.05,1.26)]
for p,q in zip(R_,R_[1:]+R_[:1]): ong([(p[0],p[1],e),(q[0],q[1],e)],.0016,'ranh')
hx=a+.075; o=xoay([(0,.009),(.0245,.009),(.026,.007),(.026,0)],(0,0,0),'den'); o.rotation_euler=(math.radians(90),0,0); o.location=P(hx,1.10,e); o2=o.copy(); S.collection.objects.link(o2); o2.location=P(hx,.99,e); hop((hx-.004,hx+.004),(.978,1.0),(e-.0098,e-.009),'khe',0)
ong([(hx,1.10,e),(hx,1.10,e-.05)],.009,'den'); hop((hx-.011,hx+.125),(1.09,1.11),(e-.060,e-.047),'den',.003,n=3)
# ---- đèn trần, đèn rọi
lx,lz=(.86,1.16),(1.28,1.88); hop(lx,(H-.012,H+.02),lz,'lam',.004,n=3); hop((lx[0]+.03,lx[0]+.13),(H-.0135,H-.011),(lz[0]+.03,lz[1]-.03),'den1',0)
for i in range(16): hop((lx[0]+.16,lx[1]-.03),(H-.0135,H-.011),(lz[1]-.05-i*.0135,lz[1]-.043-i*.0135),'khe',0)
for z in (lz[0]+.10,lz[0]+.24): xoay([(0,-.004),(.03,-.004),(.05,0)],(lx[0]+.215,H-.012,z),'den2',32); xoay([(.05,-.0),(.05,-.006),(.058,-.004),(.06,.002)],(lx[0]+.215,H-.012,z),'crom')
for x,z in ((.24,2.5),(.24,1.95),(.24,1.37),(.46,.42)):
    xoay([(.030,.0),(.036,-.003),(.042,-.003),(.043,.004)],(x,H-.001,z),'trang'); xoay([(0,.0),(.030,0)],(x,H-.0015,z),'den2',24)
    l=bpy.data.lights.new('roi','SPOT'); l.energy=17 if z>.5 else 15; l.color=(1,.78,.54); l.spot_size=math.radians(74); l.spot_blend=.75; l.shadow_soft_size=.025; o=bpy.data.objects.new('roi',l); S.collection.objects.link(o); o.location=P(x,H-.01,z)
# trời ngoài cửa sổ + nắng dịu
tam(2,-2.2,(-3,5),(-1.5,6),'troi'); l=bpy.data.lights.new('cs','AREA'); l.shape='RECTANGLE'; l.size=.70; l.size_y=1.33; l.energy=30; l.color=(.86,.93,1); o=bpy.data.objects.new('cs',l); S.collection.objects.link(o); o.location=P(xm,(y0+y1)/2,.03); o.rotation_euler=(math.radians(-90),0,0) ; o.visible_camera=False; o.visible_glossy=False
l=bpy.data.lights.new('tr','AREA'); l.shape='RECTANGLE'; l.size=.55; l.size_y=1.1; l.energy=9.5; l.color=(1,.955,.90); o=bpy.data.objects.new('tr',l); S.collection.objects.link(o); o.location=P(1.02,H-.03,1.5); o.visible_camera=False; o.visible_glossy=False
# ---- đồ nhỏ
def khan(z,y,x=.022,L=.115,r=.030):
    V=[];F=[]; n=150; K=[(-L/2,.8),(-L/2+.004,.97),(-L/2+.012,1),(0,1.015),(L/2-.012,1),(L/2-.004,.97),(L/2,.8)]
    for dx,k in K:
        for i in range(n): u=i/(n-1); a=u*2*math.pi*3.4; q=(.18+.82*u)*r*k; V.append((x+L/2+dx,y+r+q*math.sin(a),z+q*math.cos(a)*1.06))
    for j in range(len(K)-1):
        for i in range(n-1): F.append((j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i))
    o=them('khan',V,F,'khan',True); q=o.modifiers.new('s','SOLIDIFY'); q.thickness=.0062; q.offset=0; q=o.modifiers.new('u','SUBSURF'); q.levels=q.render_levels=1
for z,y in ((2.80,yn),(2.733,yn),(2.766,yn+.055)): khan(z,y)
def chai(x,y,z,m,r=.021,h=.105,voi='den',nhan=None):
    xoay([(0,0),(r-.002,0),(r,.003),(r,h*.8),(r*.93,h*.88),(r*.45,h),(r*.42,h+.012),(0,h+.012)],(x,y,z),m); 
    if voi: xoay([(0,h+.03),(r*.5,h+.03),(r*.5,h+.008)],(x,y,z),voi); ong([(x,y+h+.02,z),(x,y+h+.048,z),(x+.030,y+h+.046,z)],.0035,voi)
    if nhan: xoay([(r+.0004,h*.2),(r+.0004,h*.62)],(x,y,z),nhan)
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
from mathutils import noise
def bong(p,r):
    V=[];F=[]; n,k=36,24
    for j in range(k+1):
        for i in range(n):
            t_=math.pi*j/k; f=2*math.pi*i/n; v=Vector((math.sin(t_)*math.cos(f),math.cos(t_),math.sin(t_)*math.sin(f))); w=1+.13*noise.noise(v*3+Vector(p)*50)+.07*noise.noise(v*9+Vector(p)*80)-.16*max(0,math.cos(4*f))**6*math.sin(t_); V.append(tuple(Vector(p)+v*r*w))
    for j in range(k):
        for i in range(n): F.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    them('bong',V,F,'bong',True)
    for i in range(5): a=2*math.pi*i/5; ong([(p[0],p[1]-r*1.02,p[2]),(p[0]+r*.75*math.cos(a),p[1]-r*.8,p[2]+r*.75*math.sin(a)),(p[0]+r*1.12*math.cos(a),p[1]-r*.1,p[2]+r*1.12*math.sin(a))],.0024,'dai')
for ds,n in (([(0,.02,0),(.01,.16,-.03),(.03,.25,-.09),(.04,.31,-.17),(.04,.35,-.24)],6),([(0,.02,0),(0,.15,.02),(.02,.23,.06),(.03,.29,.09)],4),([(0,.02,0),(.02,.15,-.01),(.05,.22,-.05),(.09,.27,-.10)],3)):
    q=[Vector((bx+a,yd+b,bz+c)) for a,b,c in ds]; ong(bo([tuple(v) for v in q],.03,6),.0028,'canh')
    for i in range(n):
        u=(i+.6)/n*(len(q)-1.4)+1.35; j=min(int(u),len(q)-2); p=q[j].lerp(q[j+1],min(1,u-j)); e_=p+Vector((random.uniform(-.012,.03),random.uniform(.008,.03),random.uniform(-.03,.03))); ong([tuple(p),tuple(e_)],.0018,'canh'); bong(tuple(e_+Vector((0,.012,0))),random.uniform(.0165,.021))
# kệ hộc âm: vài chai
for y,z,m,h in ((1.022,.28,'trang',.12),(1.022,.36,'xanhla',.10),(1.374,.25,'trang',.09),(1.374,.33,'nauc',.08),(1.692,.42,'trang',.11)): chai(.15,y,z,m,.022,h,'den')
hop((.10,.20),(1.374,1.40),(.43,.52),'khan',.008,n=3)
# ---- máy ảnh
c=bpy.data.cameras.new('may'); c.type='PANO'; c.panorama_type='EQUIRECTANGULAR'; c.clip_start=.01; o=bpy.data.objects.new('may',c); S.collection.objects.link(o); S.camera=o; o.location=P(*CAM); o.rotation_euler=(math.radians(90),0,0); MAY=o
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(0,0,0,1)
