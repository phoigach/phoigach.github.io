# Dựng lại đồ vật cảnh m17: bộ bàn ghế đá, chậu đỏ, thiết mộc lan, vạn tuế. Máy ở (0,0,1.5), kinh độ 0 = +Y, kinh độ dương = +X
# python canh17.py <thư mục ra> <ảnh vòng làm ánh sáng môi trường> <rộng> <mẫu> [vùng ...]
import bpy,sys,math,random
import numpy as np
from mathutils import Vector,Matrix
ra,moi,RW,SM=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); VUNG=sys.argv[5:] or ['ban','cay','tue','bong']
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; rd=math.radians
Rn=np.random.default_rng(5)
def vt(lon,d,z=0): return Vector((d*math.sin(rd(lon)),d*math.cos(rd(lon)),z))
# ---------- chất liệu
def mat(ten):
    m=bpy.data.materials.new(ten); m.use_nodes=True; return m,m.node_tree.nodes,m.node_tree.links,m.node_tree.nodes['Principled BSDF']
def nt(N,t,**k):
    n=N.new('ShaderNode'+t)
    for a,b in k.items():
        if a[0]=='_': n.inputs[a[1:].replace('_',' ')].default_value=b
        else: setattr(n,a,b)
    return n
def ramp(N,P,kieu='LINEAR'):
    r=nt(N,'ValToRGB'); r.color_ramp.interpolation=kieu; e=r.color_ramp.elements
    while len(e)<len(P): e.new(.5)
    for x,(p,c) in zip(e,P): x.position=p; x.color=(*c,1) if len(c)==3 else c
    return r
def nhan(N,L,a,b,f=1,kieu='MULTIPLY'):
    x=nt(N,'Mix',data_type='RGBA',blend_type=kieu); x.inputs[0].default_value=f; L.new(a,x.inputs[6]); L.new(b,x.inputs[7]); return x
def da():
    m,N,L,b=mat('da'); t=nt(N,'TexCoord'); g=nt(N,'NewGeometry'); oi=nt(N,'ObjectInfo')
    v=nt(N,'TexVoronoi',_Scale=125.); L.new(t.outputs['Object'],v.inputs[0]); s=nt(N,'SeparateColor'); L.new(v.outputs['Color'],s.inputs[0])
    hat=ramp(N,[(0,(.19,.185,.18)),(.10,(.36,.33,.30)),(.20,(.48,.40,.33)),(.27,(.70,.67,.61)),(.62,(.80,.77,.72)),(.88,(.60,.58,.55))],'CONSTANT'); L.new(s.outputs[0],hat.inputs[0])
    w=nt(N,'TexVoronoi',feature='DISTANCE_TO_EDGE',_Scale=125.); L.new(t.outputs['Object'],w.inputs[0]); e=ramp(N,[(.0,(0,0,0)),(.12,(1,1,1))]); L.new(w.outputs[0],e.inputs[0])
    x=nt(N,'Mix',data_type='RGBA'); L.new(e.outputs[0],x.inputs[0]); x.inputs[6].default_value=(.70,.67,.61,1); L.new(hat.outputs[0],x.inputs[7])
    # vết ố theo thời gian, bụi ở khe và chân
    n=nt(N,'TexNoise',_Scale=3.2,_Detail=9.,_Roughness=.66); L.new(t.outputs['Object'],n.inputs[0]); o=ramp(N,[(.33,(.60,.57,.52)),(.56,(1,1,1))]); L.new(n.outputs[0],o.inputs[0]); c=nhan(N,L,x.outputs[2],o.outputs[0],.75)
    mp=nt(N,'Mapping',_Scale=(9,9,.7)); L.new(g.outputs['Position'],mp.inputs[0]); n2=nt(N,'TexNoise',_Scale=2.,_Detail=6.); L.new(mp.outputs[0],n2.inputs[0]); o2=ramp(N,[(.36,(.62,.59,.54)),(.55,(1,1,1))]); L.new(n2.outputs[0],o2.inputs[0]); c=nhan(N,L,c.outputs[2],o2.outputs[0],.5)
    ao=nt(N,'AmbientOcclusion',_Distance=.10); ao.samples=8; o3=ramp(N,[(.30,(.36,.32,.26)),(.85,(1,1,1))]); L.new(ao.outputs['AO'],o3.inputs[0]); c=nhan(N,L,c.outputs[2],o3.outputs[0],.85)
    z=nt(N,'SeparateXYZ'); L.new(g.outputs['Position'],z.inputs[0]); o4=ramp(N,[(0,(.42,.37,.30)),(.13,(1,1,1))]); L.new(z.outputs[2],o4.inputs[0]); c=nhan(N,L,c.outputs[2],o4.outputs[0],.8)
    L.new(c.outputs[2],b.inputs['Base Color']); r=nt(N,'MapRange',_To_Min=.55,_To_Max=.30); L.new(n.outputs[0],r.inputs[0]); L.new(r.outputs[0],b.inputs['Roughness'])
    n3=nt(N,'TexNoise',_Scale=160.,_Detail=3.); L.new(t.outputs['Object'],n3.inputs[0]); bu=nt(N,'Bump',_Strength=.10,_Distance=.002); L.new(n3.outputs[0],bu.inputs['Height']); L.new(bu.outputs[0],b.inputs['Normal']); return m
def nhua():
    m,N,L,b=mat('chau'); g=nt(N,'NewGeometry'); t=nt(N,'TexCoord'); n=nt(N,'TexNoise',_Scale=5.,_Detail=8.,_Roughness=.7); L.new(t.outputs['Object'],n.inputs[0])
    r=ramp(N,[(.3,(.23,.022,.016)),(.55,(.34,.034,.024)),(.8,(.40,.075,.055))]); L.new(n.outputs[0],r.inputs[0])
    # bụi đất bám chân chậu
    z=nt(N,'SeparateXYZ'); L.new(g.outputs['Position'],z.inputs[0]); a=nt(N,'Math',operation='MULTIPLY_ADD'); a.inputs[1].default_value=.22; a.inputs[2].default_value=-.06; L.new(n.outputs[0],a.inputs[0]); d=nt(N,'Math',operation='SUBTRACT'); L.new(z.outputs[2],d.inputs[0]); L.new(a.outputs[0],d.inputs[1]); q=ramp(N,[(0,(.75,.75,.75)),(.10,(.0,.0,.0))]); L.new(d.outputs[0],q.inputs[0])
    x=nt(N,'Mix',data_type='RGBA'); L.new(q.outputs[0],x.inputs[0]); L.new(r.outputs[0],x.inputs[6]); x.inputs[7].default_value=(.25,.115,.08,1); L.new(x.outputs[2],b.inputs['Base Color'])
    s=nt(N,'TexNoise',_Scale=60.,_Detail=4.); L.new(t.outputs['Object'],s.inputs[0]); bu=nt(N,'Bump',_Strength=.12,_Distance=.002); L.new(s.outputs[0],bu.inputs['Height']); L.new(bu.outputs[0],b.inputs['Normal']); b.inputs['Roughness'].default_value=.42; return m
def lam(ten,c,ro=.9):
    m,N,L,b=mat(ten); n=nt(N,'TexNoise',_Scale=30.,_Detail=8.); r=ramp(N,[(.3,tuple(v*.45 for v in c)),(.7,c)]); L.new(n.outputs[0],r.inputs[0]); L.new(r.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=ro; bu=nt(N,'Bump',_Strength=.7,_Distance=.01); L.new(n.outputs[0],bu.inputs['Height']); L.new(bu.outputs[0],b.inputs['Normal']); return m
def chatLa(ten,sang,toi,soc,ro=.38,xuyen=.32):   # uv: x ngang phiến (0..1), y dọc phiến; màu điểm = độ già từng lá
    m,N,L,b=mat(ten); u=nt(N,'UVMap'); s=nt(N,'SeparateXYZ'); L.new(u.outputs[0],s.inputs[0]); k=nt(N,'VertexColor',layer_name='mau'); ks=nt(N,'SeparateColor'); L.new(k.outputs[0],ks.inputs[0])
    giua=nt(N,'Math',operation='SUBTRACT'); L.new(s.outputs[0],giua.inputs[0]); giua.inputs[1].default_value=.5; ab=nt(N,'Math',operation='ABSOLUTE'); L.new(giua.outputs[0],ab.inputs[0])
    # sọc dọc theo phiến
    mp=nt(N,'CombineXYZ'); mx=nt(N,'Math',operation='MULTIPLY'); mx.inputs[1].default_value=26; L.new(s.outputs[0],mx.inputs[0]); L.new(mx.outputs[0],mp.inputs[0]); my=nt(N,'Math',operation='MULTIPLY'); my.inputs[1].default_value=.8; L.new(s.outputs[1],my.inputs[0]); L.new(my.outputs[0],mp.inputs[1]); mz=nt(N,'Math',operation='MULTIPLY'); mz.inputs[1].default_value=90; L.new(ks.outputs[1],mz.inputs[0]); L.new(mz.outputs[0],mp.inputs[2]); n=nt(N,'TexNoise',_Scale=1.,_Detail=3.); L.new(mp.outputs[0],n.inputs[0])
    ad=nt(N,'Math',operation='MULTIPLY_ADD'); ad.inputs[1].default_value=.22; L.new(n.outputs[0],ad.inputs[0]); L.new(ab.outputs[0],ad.inputs[2]); r=ramp(N,[(.13,soc),(.24,sang),(.42,toi),(.56,sang)]); L.new(ad.outputs[0],r.inputs[0])
    h=nt(N,'HueSaturation'); h.inputs['Saturation'].default_value=1; mr=nt(N,'MapRange',_To_Min=.62,_To_Max=1.25); L.new(ks.outputs[0],mr.inputs[0]); L.new(mr.outputs[0],h.inputs['Value']); hr=nt(N,'MapRange',_To_Min=.515,_To_Max=.485); L.new(ks.outputs[0],hr.inputs[0]); L.new(hr.outputs[0],h.inputs['Hue']); L.new(r.outputs[0],h.inputs['Color'])
    # đầu lá úa
    ua=ramp(N,[(.93,(0,0,0)),(1,(1,1,1))]); L.new(s.outputs[1],ua.inputs[0]); x=nt(N,'Mix',data_type='RGBA'); mu=nt(N,'Math',operation='MULTIPLY'); L.new(ua.outputs[0],mu.inputs[0]); L.new(ks.outputs[2],mu.inputs[1]); L.new(mu.outputs[0],x.inputs[0]); L.new(h.outputs[0],x.inputs[6]); x.inputs[7].default_value=(.24,.15,.06,1)
    L.new(x.outputs[2],b.inputs['Base Color']); b.inputs['Roughness'].default_value=ro; bu=nt(N,'Bump',_Strength=.25,_Distance=.002); L.new(n.outputs[0],bu.inputs['Height']); L.new(bu.outputs[0],b.inputs['Normal'])
    t=nt(N,'BsdfTranslucent'); g=nt(N,'Gamma',_Gamma=.8); L.new(x.outputs[2],g.inputs[0]); L.new(g.outputs[0],t.inputs[0]); mi=nt(N,'MixShader'); mi.inputs[0].default_value=xuyen; L.new(b.outputs[0],mi.inputs[1]); L.new(t.outputs[0],mi.inputs[2]); L.new(mi.outputs[0],N['Material Output'].inputs[0]); return m
DA=da(); NHUA=nhua(); DAT=lam('dat',(.075,.048,.03)); THAN=lam('than',(.34,.27,.19)); NEN=mat('nen')[0]; NEN.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.52,.50,.47,1); NEN.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=1
TML=chatLa('tml',(.30,.44,.045),(.12,.27,.025),(.58,.64,.13)); TUE=chatLa('tue',(.045,.12,.022),(.032,.09,.016),(.07,.16,.03),.3,.15)
# ---------- khối
def them(me,ten,m,nhom,M=None,mem=True):
    me.materials.append(m)
    if mem: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    o=bpy.data.objects.new(ten,me); S.collection.objects.link(o); o['nhom']=nhom
    if M is not None: o.matrix_world=M
    return o
def tam(P,day,M,nhom,vat=.012,ngang=False):
    # P: đường viền (a,b); đùn dày `day` theo trục còn lại. ngang=True: viền nằm trên mặt XY, dày theo Z; không thì viền trên mặt YZ, dày theo X
    n=len(P); V=[]
    for s in(-.5,.5): V+=[(a,b,s*day) if ngang else (s*day,a,b) for a,b in P]
    F=[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    me=bpy.data.meshes.new('tam'); me.from_pydata(V,[],F); me.update(); import bmesh; b=bmesh.new(); b.from_mesh(me); bmesh.ops.recalc_face_normals(b,faces=b.faces); b.to_mesh(me); b.free()
    o=them(me,'tam',DA,nhom,M); q=o.modifiers.new('b','BEVEL'); q.width=vat; q.segments=4; q.limit_method='ANGLE'; q.angle_limit=rd(40); q.harden_normals=True; return o
def cong(P,k=8):   # Catmull-Rom kín
    P=[np.array(p,float) for p in P]; n=len(P); R=[]
    for i in range(n):
        a,b,c,d=P[i-1],P[i],P[(i+1)%n],P[(i+2)%n]
        for j in range(k): t=j/k; R.append(tuple(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)))
    return R
def gocTron(w,h,r,k=7):
    R=[]
    for cx,cy,a0 in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)): R+=[(cx+r*math.cos(rd(a0+90*i/k)),cy+r*math.sin(rd(a0+90*i/k))) for i in range(k+1)]
    return R
def ghe(tam_,mat_,nhom='ban',W=1.36,k=1.):   # tam_: tâm ghế trên sân; mat_: hướng người ngồi nhìn. Trục riêng: +Y = hướng nhìn, X = dọc ghế
    f=Vector((*mat_,0)).normalized(); r=Vector((f.y,-f.x,0)); T=Matrix.Translation(Vector((*tam_,0)))@Matrix((r,f,Vector((0,0,1)))).transposed().to_4x4()
    T=T@Matrix.Rotation(rd(Rn.uniform(-1.2,1.2)),4,'Z')@Matrix.Scale(k,4)
    # chân đúc liền tựa: chân trước, vòm, chân sau choãi, thân tựa ngả ra sau
    C=[(.235,0),(.245,.012),(.225,.10),(.205,.22),(.215,.33),(.235,.395),(.10,.405),(-.10,.40),(-.165,.43),(-.205,.55),(-.245,.70),(-.275,.845),(-.325,.84),(-.305,.70),(-.275,.55),(-.245,.40),(-.250,.28),(-.285,.14),(-.335,.012),(-.33,0),(-.215,0),(-.20,.012),(-.165,.13),(-.10,.215),(-.01,.245),(.08,.21),(.125,.12),(.135,.012),(.14,0)]
    for s in(-1,1): tam(C,.075,T@Matrix.Translation((s*W*.31,0,0)),nhom,.011)
    # mặt ngồi lượn nhẹ, mép trước bo xuống
    Z=[(.265,.392),(.258,.425),(.225,.443),(.12,.440),(0,.432),(-.11,.436),(-.165,.447),(-.17,.405),(-.10,.394),(0,.390),(.12,.396),(.21,.398)]
    tam(cong(Z,4),W,T,nhom,.010)
    # lưng tựa: tấm góc bo tròn, ngả 14 độ
    B=gocTron(W,.36,.055); a=rd(13); tam(B,.045,T@Matrix.Translation((0,-.232+.02,.715))@Matrix.Rotation(rd(90)+a,4,'X'),nhom,.013,True)
def ban(tam_,huong,nhom='ban'):
    f=Vector((*huong,0)).normalized(); r=Vector((f.y,-f.x,0)); T=Matrix.Translation(Vector((*tam_,0)))@Matrix((r,f,Vector((0,0,1)))).transposed().to_4x4()
    tam(gocTron(1.18,.68,.07),.055,T@Matrix.Translation((0,0,.728)),nhom,.014,True); tam(gocTron(1.02,.52,.05),.035,T@Matrix.Translation((0,0,.684)),nhom,.008,True)
    C=[(.24,0),(.245,.015),(.20,.075),(.125,.13),(.095,.25),(.10,.42),(.15,.56),(.22,.64),(.225,.67),(-.225,.67),(-.22,.64),(-.15,.56),(-.10,.42),(-.095,.25),(-.125,.13),(-.20,.075),(-.245,.015),(-.24,0),(-.13,0),(-.09,.03),(0,.045),(.09,.03),(.13,0)]
    for s in(-1,1): tam(C,.085,T@Matrix.Translation((s*.36,0,0)),nhom,.012)
    tam(gocTron(.70,.09,.01),.06,T@Matrix.Translation((0,0,.21)),nhom,.01,True); return T
def tron(P,m,M,nhom,k=128):   # tiện tròn
    V=[(r*math.cos(2*math.pi*j/k),r*math.sin(2*math.pi*j/k),z) for r,z in P for j in range(k)]; F=[(i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j) for i in range(len(P)-1) for j in range(k)]
    me=bpy.data.meshes.new('tron'); me.from_pydata(V,[],F); me.update(); return them(me,'tron',m,nhom,M)
def muot(P,k=6):
    P=np.array(P,float); P=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]); R=[]
    for i in range(1,len(P)-2):
        a,b,c,d=P[i-1:i+3]
        for j in range(k): t=j/k; R.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return [(max(x,.001),z) for x,z in R]+[tuple(P[-2])]
def chau(lon,d,dk,cao,nhom,an=False):   # chậu đỏ: chân loe, eo thắt, thân bầu, vành dày. dk: đường kính vành
    R=dk/2; K=cao; o=tron(muot([(.60*R,0),(.63*R,.012),(.63*R,.05*K),(.60*R,.10*K),(.525*R,.16*K),(.50*R,.215*K),(.505*R,.25*K),(.545*R,.275*K),(.60*R,.33*K),(.715*R,.47*K),(.81*R,.64*K),(.875*R,.82*K),(.895*R,.895*K),(.985*R,.915*K),(1.0*R,.94*K),(1.0*R,.975*K),(.985*R,.995*K),(.93*R,1.0*K),(.88*R,.985*K),(.865*R,.90*K),(.84*R,.78*K)],5),NHUA,Matrix.Translation(vt(lon,d))@Matrix.Rotation(lon,4,'Z'),nhom)
    if an: o.visible_camera=False
    return R,K
def dat(lon,d,R,K,nhom):
    k=64; V=[(0,0,0)]; F=[]
    for i in range(1,13):
        for j in range(k): r=.87*R*i/12; V.append((r*math.cos(2*math.pi*j/k),r*math.sin(2*math.pi*j/k),.035*(1-(i/12)**2)+Rn.normal(0,.004)))
    F=[(0,1+j,1+(j+1)%k) for j in range(k)]+[(1+(i-1)*k+j,1+i*k+j,1+i*k+(j+1)%k,1+(i-1)*k+(j+1)%k) for i in range(1,12) for j in range(k)]
    me=bpy.data.meshes.new('dat'); me.from_pydata(V,[],F); them(me,'dat',DAT,nhom,Matrix.Translation(vt(lon,d,K*.90)))
def lop(ten,V,F,UV,C,m,nhom):
    me=bpy.data.meshes.new(ten); me.vertices.add(len(V)); me.vertices.foreach_set('co',V.astype('f').ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index',F.astype('i').ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start',np.arange(0,F.size,4,'i'))
    me.uv_layers.new(name='UVMap').uv.foreach_set('vector',UV[F.ravel()].astype('f').ravel()); c=me.color_attributes.new('mau','FLOAT_COLOR','POINT'); c.data.foreach_set('color',np.c_[C,np.ones(len(C))].astype('f').ravel()); me.update(calc_edges=True); me.validate(); return them(me,ten,m,nhom)
def la_dai(goc,azi,ngang,dai,rong,ru,NS=18,NC=7,gon=.0,gap=.25):
    # phiến dải: gốc, hướng, góc nâng ban đầu, độ rũ; trả về đỉnh, uv
    t=np.linspace(0,1,NS); a=ngang-ru*t**1.35; ds=dai/(NS-1); h=np.array([math.sin(azi),math.cos(azi),0.]); s=np.array([h[1],-h[0],0.]); p=np.array(goc,float); C=[]; U=[]
    xo=Rn.normal(0,.35)
    for i in range(NS):
        C.append(p.copy()); v=h*math.cos(a[i])+np.array([0,0,1])*math.sin(a[i]); v=v+s*xo*t[i]*.35; v/=np.linalg.norm(v); up=np.cross(s,v); U.append((v,up)); p=p+v*ds
    w=rong*np.interp(t,[0,.06,.25,.55,.80,.93,1],[.42,.44,.86,1,.74,.34,.015]); f1,f2=Rn.uniform(1.5,3.2,2); ph=Rn.uniform(0,6.28,2); tw=Rn.normal(0,.55); V=[];UV=[]
    for i in range(NS):
        v,up=U[i]; th=tw*t[i]; S1=s*math.cos(th)+up*math.sin(th); U1=np.cross(S1,v)
        for j in range(NC):
            e=j/(NC-1)*2-1; g=.030*dai/.7*math.sin(t[i]*6.28*(f1 if e<0 else f2)+ph[int(e>0)])*abs(e)**2*min(1,3*t[i])*(1.3-t[i])
            V.append(C[i]+S1*e*w[i]/2+U1*(gap*abs(e)*w[i]/2*(1-.6*t[i])+g)); UV.append((j/(NC-1),t[i]))
    return V,UV
def day(NS,NC,n): q=np.array([(i*NC+j,i*NC+j+1,(i+1)*NC+j+1,(i+1)*NC+j) for i in range(NS-1) for j in range(NC-1)]); return (q[None]+(np.arange(n)*NS*NC)[:,None,None]).reshape(-1,4)
def ong(P,R,m,nhom,k=14):
    V=[];F=[]
    for i,(p,r) in enumerate(zip(P,R)):
        for j in range(k): q=2*math.pi*j/k; V.append((p[0]+r*math.cos(q),p[1]+r*math.sin(q),p[2]))
    F=[(i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j) for i in range(len(P)-1) for j in range(k)]; me=bpy.data.meshes.new('ong'); me.from_pydata([tuple(map(float,v)) for v in V],[],F); them(me,'ong',m,nhom)
def thietmoclan(lon,d,z0,than,nhom,so=62,dai=.62,rong=.085):   # than: [(lệch x, lệch y, cao)] từng nhánh
    V=[];UV=[];C=[]
    for dx,dy,H in than:
        g=np.array(vt(lon,d,z0)); g[0]+=dx*.35; g[1]+=dy*.35; d1=np.array([g[0]+dx,g[1]+dy,z0+H]); T=np.linspace(0,1,40); P=[g+(d1-g)*np.array([t**1.4,t**1.4,t]) for t in T]; ong(P,[.030-.010*t+.002*math.sin(t*150) for t in T],THAN,nhom)
        for i in range(so):
            u=(i+.5)/so; t=1-.52*u**1.15; p=np.array([np.interp(t,T,[q[k] for q in P]) for k in range(3)]); az=i*2.39996+Rn.normal(0,.22); L=dai*Rn.uniform(.82,1.15)*(.62 if u<.10 else .85 if u<.2 else 1); n=rd(np.interp(u,[0,.12,.4,1],[80,58,34,8]))+Rn.normal(0,.10); r=np.interp(u,[0,.15,.5,1],[.45,1.55,2.15,2.1])*Rn.uniform(.85,1.2)
            v,w=la_dai(p,az,n,L,rong*Rn.uniform(.85,1.12),r); V+=v; UV+=w; C+=[(np.clip(1-.75*u+Rn.normal(0,.13),0,1),Rn.random(),float(Rn.random()<.5))]*len(v)
    n=len(V)//(18*7); lop('tml',np.array(V),day(18,7,n),np.array(UV),np.array(C),TML,nhom)
def vantue(lon,d,z0,nhom,so=34,dai=.95):
    V=[];UV=[];C=[]; g=np.array(vt(lon,d,z0)); ong([g+(0,0,h) for h in np.linspace(-.05,.26,12)],[.10+.012*math.sin(h*9)-.03*(h/11)**3 for h in range(12)],THAN,nhom,20); g=g+(0,0,.24)
    for i in range(so):
        u=(i+.5)/so; az=i*2.39996+Rn.normal(0,.1); n0=rd(82-62*u)+Rn.normal(0,.06); L=dai*Rn.uniform(.85,1.08); ru=rd(55+12*u)*Rn.uniform(.85,1.15); K=46; t=np.linspace(0,1,K); a=n0-ru*t**1.5; h=np.array([math.sin(az),math.cos(az),0]); s=np.array([h[1],-h[0],0]); p=g+h*.05; Pg=[];Dv=[]
        for k in range(K): v=h*math.cos(a[k])+np.array([0,0,1])*math.sin(a[k]); Pg.append(p.copy()); Dv.append(v); p=p+v*L/(K-1)
        ong([q+0 for q in Pg],[.009*(1-.75*x) for x in t],TUE_CU,nhom,6)
        gia=np.clip(1-.8*u+Rn.normal(0,.12),0,1)
        for k in range(7,K):
            l=.155*L/.95*np.interp(t[k],[.1,.3,.7,1],[.45,1,.9,.35])*Rn.uniform(.93,1.05); up=np.cross(s,Dv[k])
            for e in(-1,1):
                q=s*e*.80+Dv[k]*(.50+.35*t[k])+up*.42; q/=np.linalg.norm(q); b=np.cross(q,up); b/=np.linalg.norm(b); w=.0078*L/.95; M=[(0,.6,0),(.35,1,0),(.75,.8,-.05),(1,.08,-.16)]
                for x,y,z in M:
                    c=Pg[k]+q*l*x+up*l*z
                    for j,m_ in((0,-1),(1,0),(2,1)): V.append(c+b*w*y*m_+up*(-.0022 if m_==0 else 0)); UV.append((j/2,x*.9))
                C+=[(gia,Rn.random(),0.)]*12
    n=len(V)//12; lop('tue',np.array(V),day(4,3,n),np.array(UV),np.array(C),TUE,nhom)
TUE_CU=lam('cuong',(.10,.16,.03),.5)
def nap(ten,loc):
    with bpy.data.libraries.load(f'/tmp/ph/{ten}/{ten}.blend') as (a,b): b.objects=[x for x in a.objects if loc(x)]
    return {o.name:o for o in b.objects if o}
def dat_vat(o,M,nhom): n=o.copy(); S.collection.objects.link(n); n['nhom']=nhom; n.parent=None; n.matrix_world=M; return n
CO=list(nap('grass_bermuda_01',lambda x:'geometry' not in x and 'dead' not in x).values()); DC=list(nap('periwinkle_plant',lambda x:x.endswith('LOD0')).values())
def tham(lon,d,R,K,nhom,so=240,cao=1.):   # cỏ và dừa cạn phủ mặt chậu
    c=vt(lon,d,K*.905); C2=[o for o in CO if o.type=='MESH' and max(o.dimensions)>.05]
    for i in range(so):
        r=.84*R*math.sqrt(Rn.random()); a=Rn.uniform(0,6.283); o=C2[Rn.integers(len(C2))]; dat_vat(o,Matrix.Translation(c+Vector((r*math.cos(a),r*math.sin(a),.02)))@Matrix.Rotation(Rn.uniform(0,6.28),4,'Z')@Matrix.Scale(Rn.uniform(.8,1.3)*cao,4),nhom)
    for i in range(int(so*.10)):
        r=R*Rn.uniform(.25,.80); a=Rn.uniform(0,6.283); o=DC[Rn.integers(len(DC))]; dat_vat(o,Matrix.Translation(c+Vector((r*math.cos(a),r*math.sin(a),.01)))@Matrix.Rotation(Rn.uniform(0,6.28),4,'Z')@Matrix.Scale(Rn.uniform(.55,.85)*cao,4),nhom)
# ---------- bày cảnh
n=bpy.data.meshes.new('nen'); n.from_pydata([(-60,-60,0),(60,-60,0),(60,60,0),(-60,60,0)],[],[(0,1,2,3)]); SAN=them(n,'san',NEN,'san',mem=False)
f=np.array((.54,.84)); r=np.array((.84,-.54)); G1=np.array((.31,4.20)); G3=np.array((1.62,6.24)); TB=(G1+G3)/2
ghe(G1,f); ghe(G3,-f); ghe(TB+r*1.06,-r); ghe(TB-r*1.10,r); MB=ban(TB,f)
AM=nap('tea_set_01',lambda x:True); Z=.757
for ten,x,y,q in(('teapot_01',-.05,.05,40),('teapot_01_lid',-.05,.05,40),('cup_small_01',.20,-.10,200),('cup_small_02',-.27,-.12,70),('sugar_cup_01',.16,.15,10),('sugar_cup_01_lid',.16,.15,10)):
    o=AM['tea_set_01_'+ten]; dat_vat(o,MB@Matrix.Translation((x,y,Z))@Matrix.Rotation(rd(q),4,'Z')@o.matrix_world.to_3x3().to_4x4(),'ban')
for lon,x,y in((0,.20,-.10),(0,-.27,-.12)): o=AM['tea_set_01_saucer_circular_04']; dat_vat(o,MB@Matrix.Translation((x,y,Z-.001)),'ban')
CB=[(2.9,7.2),(16.6,7.35)]
for lon,d in CB: R,K=chau(lon,d,.94,.80,'chau'); dat(lon,d,R,K,'chau'); tham(lon,d,R,K,'chau',420,1.35)
R,K=chau(-20.4,11.2,1.06,.74,'tue'); dat(-20.4,11.2,R,K,'tue'); vantue(-20.4,11.2,K*.9,'tue',dai=1.25); tham(-20.4,11.2,R,K,'tue',260)
for lon,d,dk,cao,Th in((53,2.25,.90,.52,[(-.10,-.06,1.30),(.16,.02,1.62),(.02,.18,1.95),(-.20,.12,.95)]),(42.8,3.55,.90,.55,[(-.15,0,1.25),(.12,-.10,1.65),(.05,.15,2.05)]),(63.4,3.45,.90,.55,[(.14,-.05,1.35),(-.14,.04,1.72),(.05,.15,1.05),(0,.05,2.2)])):
    R,K=chau(lon,d,dk,cao,'cay'); dat(lon,d,R,K,'cay'); thietmoclan(lon,d,K*.9,Th,'cay'); tham(lon,d,R,K,'cay',900,1.25)
if 'sau' in VUNG:   # chậu tròn bên phải, bụi cây giữ hình chụp
    R,K=chau(139.4,6.3,.88,.63,'chau2'); dat(139.4,6.3,R,K,'chau2'); tham(139.4,6.3,R,K,'chau2',420,1.3)
# bốn chậu nhỏ bên phải: thay thân chậu, cây giữ hình chụp
for lon,d,dk,cao in((70,3.13,.40,.33),(77.3,3.70,.466,.36),(85.2,2.80,.52,.375),(95.7,3.45,.68,.385)):
    R,K=chau(lon,d,dk,cao,'nho'); dat(lon,d,R,K,'nho'); tham(lon,d,R,K,'nho',420,.62)
def tan(nhom,so=46,moi=640):   # nửa trên tán cây lớn bên trái: lá phong từng chiếc, thay phần hình chụp bị kéo giãn
    m,N,L,b=mat('phong'); k=nt(N,'VertexColor',layer_name='mau'); L.new(k.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.45; t=nt(N,'BsdfTranslucent'); g=nt(N,'Gamma',_Gamma=.75); L.new(k.outputs[0],g.inputs[0]); L.new(g.outputs[0],t.inputs[0]); mi=nt(N,'MixShader'); mi.inputs[0].default_value=.5; L.new(b.outputs[0],mi.inputs[1]); L.new(t.outputs[0],mi.inputs[2]); L.new(mi.outputs[0],N['Material Output'].inputs[0])
    nua=[(0,-.05),(.10,-.02),(.30,-.10),(.27,.06),(.46,.16),(.36,.24),(.50,.46),(.32,.42),(.22,.44),(.20,.60),(.12,.62)]; vien=np.array(nua+[(0,1.)]+[(-x,y) for x,y in nua[:0:-1]]); K=len(vien)
    D=9.2; tam=np.array(vt(-30.6,D,1.5+D*math.tan(rd(22.5)))); bk=np.array([1.75,1.5,1.95]); goc=tam+[0,0,-1.3]; V=[];C=[]; cum=[]
    for i in range(so):
        d=Rn.normal(size=3); d/=np.linalg.norm(d); r=Rn.uniform(.30,1)**.5; q=tam+d*bk*r*Rn.uniform(.80,1.22)*(1 if d[2]<0 else np.array([1-.25*d[2],1-.25*d[2],1.08])); cum.append(q)
        if i%3==0: T=np.linspace(0,1,9); c=goc+(q-goc)*[.5,.5,.45]; ong([(1-u)**2*goc+2*u*(1-u)*c+u*u*q for u in T],[.022*(1-.8*u) for u in T],THAN,nhom,8)
        xa=(q-tam)/bk; vang=np.clip(Rn.normal(.34,.26)+.2*xa[2],0,1)
        if i<5: q=np.array(vt([-43,-40,-37,-22,-19.5][i],D-.3,1.5+D*math.tan(rd([13.5,17,13,15,13][i])))); xa=(q-tam)/bk
        Rc=Rn.uniform(.42,.78) if i>4 else .5
        for j in range(moi):
            e=Rn.normal(size=3)+xa*.35+[0,0,.25]; e/=np.linalg.norm(e); e=e*[1,1,.62]*Rc*Rn.uniform(.35,1.06)**.5*(1+.22*math.sin(e[0]*7+i)*math.cos(e[1]*6+2*i)); p=q+e; h=e*.6/Rc+xa*.25+Rn.normal(0,.22,3)+[0,0,-.30]; h/=np.linalg.norm(h); up=np.array([0,0,1.])+Rn.normal(0,.42,3); w=np.cross(h,up); w/=np.linalg.norm(w); up=np.cross(w,h); z=.098*Rn.uniform(.7,1.2); f=Rn.uniform(.1,.5)
            V.append(p+(w*vien[:,:1]+h*vien[:,1:]+up*(f*np.abs(vien[:,:1])-.18*vien[:,1:]**2))*z); u=np.clip(vang+Rn.normal(0,.16),0,1); cc=np.array([.14,.32,.030])*(1-u)+np.array([.56,.62,.045])*u; C.append(np.repeat([[*(cc*Rn.uniform(.8,1.15)),1]],K,0))
    V=np.concatenate(V); me=bpy.data.meshes.new('tan'); me.from_pydata(V.tolist(),[],[tuple(range(i,i+K)) for i in range(0,len(V),K)]); c=me.color_attributes.new('mau','FLOAT_COLOR','POINT'); c.data.foreach_set('color',np.concatenate(C).astype('f').ravel()); them(me,'tan',m,nhom,mem=False)
if 'tan' in VUNG: tan('tan')
# chậu, bồn gạch có sẵn trong ảnh: không hiện, chỉ đổ bóng xuống sân
for lon,d,dk,cao in((139.4,6.3,.88,.63),(101.5,9.6,.80,.60),(106,11.5,1.4,.75)): chau(lon,d,dk,cao,'co_san',True)
# ---------- ánh sáng: nắng ấm từ bên trái phía sau máy, trời lấy từ chính ảnh vòng
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; N,L=w.node_tree.nodes,w.node_tree.links; b=N['Background']; e=nt(N,'TexEnvironment'); e.image=bpy.data.images.load(moi); tc=nt(N,'TexCoord'); mp=nt(N,'Mapping',_Rotation=(0,0,rd(-90))); L.new(tc.outputs['Generated'],mp.inputs[0]); L.new(mp.outputs[0],e.inputs[0]); L.new(e.outputs[0],b.inputs[0]); b.inputs[1].default_value=1.0
s=bpy.data.lights.new('n','SUN'); s.energy=4.4; s.color=(1,.86,.66); s.angle=rd(1.1); so=bpy.data.objects.new('n',s); S.collection.objects.link(so); so.rotation_euler=(-vt(-102,math.cos(rd(37)),math.sin(rd(37)))).to_track_quat('-Z','Y').to_euler()
c=bpy.data.cameras.new('c'); c.type='PANO'; c.panorama_type='EQUIRECTANGULAR'; C=bpy.data.objects.new('c',c); S.collection.objects.link(C); C.location=(0,0,1.5); C.rotation_euler=(rd(90),0,0); S.camera=C
S.render.engine='CYCLES'; S.cycles.samples=SM; S.cycles.use_denoising=True; S.cycles.max_bounces=7; S.cycles.transparent_max_bounces=24; S.render.film_transparent=True; S.view_settings.view_transform='Standard'; S.render.resolution_x,S.render.resolution_y=RW,RW//2; S.render.use_border=True; S.render.use_crop_to_border=False
O=[o for o in S.collection.objects if o.type=='MESH']
def dung(ten,ong_,l0,l1,e0,e1,nen=False,an=False,fmt='PNG'):
    for o in O:
        if o['nhom']=='co_san': o.hide_render=an; continue
        if o['nhom']=='san': o.visible_camera=nen; continue
        o.hide_render=an; o.visible_camera=(o['nhom'] in ong_)
    r=S.render; r.border_min_x,r.border_max_x=(l0+180)/360,(l1+180)/360; r.border_min_y,r.border_max_y=(e0+90)/180,(e1+90)/180; r.filepath=f'{ra}/{ten}'; r.image_settings.file_format=fmt; r.image_settings.color_mode='RGBA'
    if fmt=='OPEN_EXR': r.image_settings.color_depth='32'
    bpy.ops.render.render(write_still=True); print('xong',ten,flush=True)
if 'ban' in VUNG: dung('ban',{'ban','chau'},-9,28,-26,4)
if 'sau' in VUNG: dung('chau2',{'chau2'},132,147,-17,-4)
if 'nho' in VUNG: dung('nho',{'nho'},64,103,-32,-12)
if 'tan' in VUNG: dung('tan',{'tan'},-50,-8,2,46)
if 'tue' in VUNG: dung('tue',{'tue'},-32,-9,-10,12)
if 'cay' in VUNG: dung('cay',{'cay'},22,86,-44,34)
if 'va' in VUNG: dung('cayva',{'cay'},63.5,72,-33,-14)
if 'bong' in VUNG:
    S.render.resolution_x,S.render.resolution_y=2048,1024; S.cycles.samples=48
    dung('bong1',set(),-180,180,-60,-3,True,False,'OPEN_EXR'); dung('bong0',set(),-180,180,-60,-3,True,True,'OPEN_EXR')
