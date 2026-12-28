# Đồ nghề dựng chung cho hai nhà vệ sinh (canh.py: tủ gỗ, canh_wc.py: loại nhỏ). Toạ độ giống app: x sang phải, y lên, z về phía cửa (0 = tường trong cùng)
import bpy, math, random
from mathutils import Vector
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
M=dict(son=mat('son',(.93,.92,.90),.55,bump=.05),cua=mat('cua',(.72,.68,.62),.32,coat=.15),khung=mat('khung',(.66,.615,.55),.35),su=mat('su',(.86,.855,.84),.08,coat=.6),nap=mat('nap',(.87,.865,.85),.16,coat=.3),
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
def khan(z,y,x=.022,L=.115,r=.030):
    V=[];F=[]; n=150; K=[(-L/2,.8),(-L/2+.004,.97),(-L/2+.012,1),(0,1.015),(L/2-.012,1),(L/2-.004,.97),(L/2,.8)]
    for dx,k in K:
        for i in range(n): u=i/(n-1); a=u*2*math.pi*3.4; q=(.18+.82*u)*r*k; V.append((x+L/2+dx,y+r+q*math.sin(a),z+q*math.cos(a)*1.06))
    for j in range(len(K)-1):
        for i in range(n-1): F.append((j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i))
    o=them('khan',V,F,'khan',True); q=o.modifiers.new('s','SOLIDIFY'); q.thickness=.0062; q.offset=0; q=o.modifiers.new('u','SUBSURF'); q.levels=q.render_levels=1; return o
def chai(x,y,z,m,r=.021,h=.105,voi='den',nhan=None):
    xoay([(0,0),(r-.002,0),(r,.003),(r,h*.8),(r*.93,h*.88),(r*.45,h),(r*.42,h+.012),(0,h+.012)],(x,y,z),m); 
    if voi: xoay([(0,h+.03),(r*.5,h+.03),(r*.5,h+.008)],(x,y,z),voi); ong([(x,y+h+.02,z),(x,y+h+.048,z),(x+.030,y+h+.046,z)],.0035,voi)
    if nhan: xoay([(r+.0004,h*.2),(r+.0004,h*.62)],(x,y,z),nhan)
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
MAU=__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'mau')+'/'
def anh(ten,tep,ro=.5,nor=None,rgh=None,co=(1,1,1),nk=.6,sat=1,val=1,diu=0,tb=(1,1,1)):  # vật liệu có ảnh, theo toạ độ UV
    m,t,b=nt(ten); N=t.nodes; L=t.links; g=N.new('ShaderNodeTexImage'); g.image=bpy.data.images.load(MAU+tep); mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; mx.inputs[7].default_value=(*co,1); hs=N.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value=sat; hs.inputs['Value'].default_value=val; dg=N.new('ShaderNodeMix'); dg.data_type='RGBA'; dg.inputs[0].default_value=diu; dg.inputs[7].default_value=(*tb,1); L.new(g.outputs[0],dg.inputs[6]); L.new(dg.outputs[2],hs.inputs['Color']); L.new(hs.outputs[0],mx.inputs[6]); L.new(mx.outputs[2],b.inputs['Base Color']); b.inputs['Roughness'].default_value=ro
    if nor: q=N.new('ShaderNodeTexImage'); q.image=bpy.data.images.load(MAU+nor); q.image.colorspace_settings.name='Non-Color'; u=N.new('ShaderNodeNormalMap'); u.inputs[0].default_value=nk; L.new(q.outputs[0],u.inputs[1]); L.new(u.outputs[0],b.inputs['Normal'])
    if rgh: q=N.new('ShaderNodeTexImage'); q.image=bpy.data.images.load(MAU+rgh); q.image.colorspace_settings.name='Non-Color'; L.new(q.outputs[0],b.inputs['Roughness'])
    M[ten]=m; return m
def uvhop(o,co=1.25,du=0,dv=0,ngang=False):  # trải ảnh theo mét lên các mặt phẳng, thớ chạy dọc (ngang: chạy ngang)
    me=o.data; u=me.uv_layers.new(name='u')
    for f in me.polygons:
        n=f.normal; k=max(range(3),key=lambda i:abs(n[i]))
        for l in f.loop_indices: p=me.vertices[me.loops[l].vertex_index].co; a,b=(p[1],p[2]) if k==0 else (p[0],p[2]) if k==1 else (p[0],p[1]); u.data[l].uv=((b/co+dv,a/co+du) if ngang else (a/co+du,b/co+dv))
    return o
TB=(lambda i:tuple(__import__('numpy').asarray(i.pixels[:],'f4').reshape(-1,4)[:,:3].astype('f8').mean(0)))(bpy.data.images.load(MAU+'go_diff.jpg')); TB=tuple((v/12.92 if v<.04045 else ((v+.055)/1.055)**2.4) for v in TB)  # màu trung bình của gỗ, trộn vào cho vân dịu
anh('gocua','go_diff.jpg',.45,'go_nor_gl.jpg','go_rough.jpg',(1,1,1),.45,.80,1.25,.74,TB)
def cua(D,CUA):  # cửa gỗ sồi đóng ở tường sau: hai nẹp đen mảnh, khoá tay gạt đen
    a,b,c=CUA; e=D+.035; G='gocua'
    for x,y,ng in (((a-.055,a),(0,c-.0003),0),((b,b+.055),(0,c-.0003),0),((a-.055,b+.055),(c,c+.055),1)): uvhop(hop(x,y,(D-.012,D+.09),G,.003,n=3),.62,.37,.1,ng)
    for x,y in (((a-.0005,a+.012),(0,c)),((b-.012,b+.0005),(0,c)),((a,b),(c-.012,c+.0005))): uvhop(hop(x,y,(e+.004,e+.045),G,0),.62)
    for k,(y0,y1) in enumerate(((.008,.6985),(.7025,1.4085),(1.4125,c-.004))): uvhop(hop((a+.003,b-.003),(y0,y1),(e,e+.04),G,.0012),.62,.13)
    for y in (.7005,1.4105): hop((a+.003,b-.003),(y-.0024,y+.0024),(e+.0006,e+.02),'den',0)
    hop((a,b),(-.001,.006),(D-.03,D+.09),'nguong',.002)
    hx=a+.065; hop((hx-.026,hx+.026),(1.0,1.052),(e-.009,e),'den',.003,n=3); hop((hx-.026,hx+.026),(.905,.957),(e-.008,e),'den',.003,n=3); hop((hx-.004,hx+.004),(.914,.948),(e-.024,e-.008),'den',.002)
    ong([(hx,1.026,e),(hx,1.026,e-.050)],.0095,'den'); hop((hx-.012,hx+.130),(1.016,1.036),(e-.060,e-.047),'den',.004,n=4)
def vai(ten,mau,o=.0045,k=.9):  # khăn dệt tổ ong
    m,t,b=nt(ten); N=t.nodes; L=t.links; b.inputs['Base Color'].default_value=(*mau,1); b.inputs['Roughness'].default_value=.95; b.inputs['Sheen Weight'].default_value=.25; c=N.new('ShaderNodeUVMap'); w=N.new('ShaderNodeTexVoronoi'); w.distance='CHEBYCHEV'; w.inputs['Randomness'].default_value=0; w.inputs['Scale'].default_value=1/o; L.new(c.outputs[0],w.inputs['Vector']); u=N.new('ShaderNodeBump'); u.inputs['Strength'].default_value=k; u.inputs['Distance'].default_value=.0022; L.new(w.outputs[0],u.inputs['Height']); L.new(u.outputs[0],b.inputs['Normal'])
    M[ten]=m
vai('toong',(.78,.72,.62)); vai('toongxanh',(.30,.36,.31))
def luoi(ten,n,k,f,m,uv):  # mặt cong từ lưới n x k, f(u,v) -> điểm
    V=[f(i/(n-1),j/(k-1)) for j in range(k) for i in range(n)]; F=[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(k-1) for i in range(n-1)]; o=them(ten,V,F,m,True); L=o.data.uv_layers.new(name='u')
    for p in o.data.loops: i,j=p.vertex_index%n,p.vertex_index//n; L.data[p.index].uv=(i/(n-1)*uv[0],j/(k-1)*uv[1])
    return o
def khanmoc(p,huong,m='toong',L=.72,w0=.05,w1=.22,hat=1):  # khăn móc trên núm: túm ở trên, xoè nếp xuống dưới. huong: 'z-' tựa cửa sau, 'x-' tựa tường phải
    R=random.Random(hat); h=[R.uniform(-1,1) for _ in range(6)]; hu=(lambda a,b,c:(p[0]+a,p[1]+b,p[2]-c)) if huong=='z-' else (lambda a,b,c:(p[0]-c,p[1]+b,p[2]+a))
    def f(u,v):
        s=v**.62; w=w0+(w1-w0)*s; t=u*2-1; a=t*w/2+.012*h[0]*v*math.sin(3*t+h[1]); g=.5+.5*math.cos(t*math.pi*4.3+h[2]+.5*v*h[3]); c=.020+(.016+.010*v)*g*(1-.35*t*t)+.012*math.sin(math.pi*min(1,v*5))*(1-v); y=.018*(1-t*t)*(1-v)-L*v-(.012*h[4]*t+.006*abs(t))*v; return hu(a,y,c)
    o=luoi('khanmoc',150,110,f,m,(.62,L)); q=o.modifiers.new('s','SOLIDIFY'); q.thickness=.0045; q.offset=0; q=o.modifiers.new('u','SUBSURF'); q.levels=q.render_levels=1
    a,b=hu(0,.012,0),hu(0,.012,.045); ong([a,b],.007,'den'); ong([b,hu(0,.012,.051)],.0125,'den')
def tranh(x,y,z,w,h,tep):  # tranh khung gỗ trên tường phải (mặt tường x), tâm y, z
    k=.017; d=.024
    for yy,zz in (((y-h/2,y-h/2+k),(z-w/2,z+w/2)),((y+h/2-k,y+h/2),(z-w/2,z+w/2)),((y-h/2+k+.0002,y+h/2-k-.0002),(z-w/2,z-w/2+k)),((y-h/2+k+.0002,y+h/2-k-.0002),(z+w/2-k,z+w/2))): hop((x-d,x-.001),yy,zz,'go' if zz[1]-zz[0]<.1 else 'gongang',.0015)
    m='tranh'+tep; anh(m,tep,.65); a,b=z-w/2+k,z+w/2-k; c,e=y-h/2+k,y+h/2-k; o=them('tranh',[(x-.012,c,a),(x-.012,c,b),(x-.012,e,b),(x-.012,e,a)],[(0,1,2,3)],m); L=o.data.uv_layers.new(name='u')
    for q,v in zip(L.data,((0,0),(1,0),(1,1),(0,1))): q.uv=v
    M['kinhtranh']=M.get('kinhtranh') or M['kinh']; them('kinhtranh',[(x-.016,c,a),(x-.016,c,b),(x-.016,e,b),(x-.016,e,a)],[(0,1,2,3)],'kinh')
def ke(x0,x1,y,z,m='gongang'): hop((x0,x1),(y-.022,y),z,m,.002)
def khangap(x,y,z,n=3,w=.24,d=.13,h=.034,m=('khan','toong')):  # chồng khăn gấp: mép tròn quay ra ngoài phòng (về phía -x hoặc +x tuỳ d âm dương)
    for i in range(n):
        t=.0085; mm=m[i%len(m)]
        for k in range(3):
            r=h/6-.0003; yy=y+i*h+h/6+k*h/3; o=hop((min(x,x+d),max(x,x+d)),(yy-r,yy+r),(z-w/2+.002*i,z+w/2-.003*k),mm if mm=='khan' else 'khan2',.0048,n=4)
M['khan2']=mat('khan2',(.36,.42,.36),.95,bump=1.0,bs=700)
def mauph(ten,x,y,z,cao,q=0):  # mẫu Poly Haven (CC0) đặt đáy ở y
    cu=set(S.objects); bpy.ops.import_scene.gltf(filepath=MAU+f'{ten}/{ten}.gltf'); N=[o for o in S.objects if o not in cu]; bpy.context.view_layer.update(); B=[o.matrix_world@Vector(v) for o in N if o.type=='MESH' for v in o.bound_box]; lo=[min(b[i] for b in B) for i in range(3)]; hi=[max(b[i] for b in B) for i in range(3)]; s=cao/(hi[2]-lo[2]); e=bpy.data.objects.new('e',None); S.collection.objects.link(e)
    for o in N:
        if o.parent is None: o.parent=e
    g=Vector(((lo[0]+hi[0])/2,(lo[1]+hi[1])/2,lo[2])); e.rotation_euler=(0,0,q); e.scale=(s,)*3; e.location=Vector(P(x,y,z))-e.rotation_euler.to_matrix()@(g*s); print(ten,[round((hi[i]-lo[i])*s,3) for i in range(3)]); return N+[e]
def may(CAM):  # máy ảnh 360°, trời đen ngoài phòng
    c=bpy.data.cameras.new('may'); c.type='PANO'; c.panorama_type='EQUIRECTANGULAR'; c.clip_start=.01; o=bpy.data.objects.new('may',c); S.collection.objects.link(o); S.camera=o; o.location=P(*CAM); o.rotation_euler=(math.radians(90),0,0)
    w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(0,0,0,1)
    return o
def sen(xs,zs):  # vòi sen cây trên tường trái (mặt tường x = xs), tay sen và dây
    ong(bo([(xs+.05,1.02,zs),(xs+.05,2.14,zs),(xs+.36,2.14,zs),(xs+.36,2.02,zs)],.11,16),.0105,'crom'); xoay([(0,.03),(.016,.03),(.02,.012),(.108,.006),(.112,0),(.108,-.004),(0,-.004)],(xs+.36,2.0,zs),'crom')
    for i in range(5):
        for j in range(max(1,i*6)): a=2*math.pi*j/max(1,i*6); xoay([(.0025,0),(.002,-.0035),(0,-.0035)],(xs+.36+i*.022*math.cos(a),1.9955,zs+i*.022*math.sin(a)),'den',8)
    for y in (1.06,1.90): ong([(xs,y,zs),(xs+.05,y,zs)],.009,'crom')
    hop((xs+.028,xs+.075),(1.035,1.085),(zs-.075,zs+.20),'crom',.008,n=4); hop((xs+.03,xs+.073),(1.04,1.08),(zs+.202,zs+.235),'crom',.006,n=4)
    hop((xs+.04,xs+.085),(1.565,1.60),(zs-.016,zs+.016),'crom',.005,n=3); ong([(xs+.075,1.47,zs+.004),(xs+.10,1.66,zs+.004)],.0095,'crom')
    o=xoay([(0,.014),(.03,.012),(.046,.004),(.046,0),(.042,-.004),(0,-.004)],(0,0,0),'crom'); o.location=P(xs+.115,1.675,zs+.004); o.rotation_euler=(0,math.radians(62),0)
    ong([(xs+.075+.09*math.sin(math.pi*u)*(1-u*.3),1.47-.42*math.sin(math.pi*u**.8)*1.0+(-.40)*u*(1-0)+.0,zs+.004+.05*u) for u in [i/60 for i in range(61)]],.006,'crom')
def khantreo(x,z,y,truoc=.44,sau=.30):  # khăn vắt trên thanh treo ở tường phải (mặt tường x), z = (đầu, cuối) thanh
    xb=x-.070; ong([(xb,y,z[0]),(xb,y,z[1])],.0075,'crom')
    for k in (z[0]+.012,z[1]-.012): ong([(xb,y,k),(x-.002,y,k)],.0065,'crom'); o=xoay([(0,.008),(.019,.008),(.021,.005),(.021,0)],(0,0,0),'crom'); o.rotation_euler=(0,math.radians(-90),0); o.location=P(x,y,k)
    w=z[1]-z[0]; k0,k1=z[0]+w*.16,z[1]-w*.20; r=.0125; ho=[(xb+r,y-sau*(1-i/12)) for i in range(12)]+[(xb+r*math.cos(math.pi*i/12),y+r*math.sin(math.pi*i/12)) for i in range(13)]+[(xb-r,y-truoc*(i+1)/18) for i in range(18)]
    n=60; V=[]; F=[]
    for i,(a,b) in enumerate(ho):
        d=max(0,(y-b))/truoc
        for j in range(n): u=j/(n-1); s=.0045*d*math.sin(u*9+1.3)+.003*d*math.sin(u*21+d*2); V.append((a-(s+.004*d if i>18 else 0),b,k0+(k1-k0)*(u+.012*d*math.sin(3*u))))
    for i in range(len(ho)-1):
        for j in range(n-1): F.append((i*n+j,i*n+j+1,(i+1)*n+j+1,(i+1)*n+j))
    o=them('khantreo',V,F,'khan',True); q=o.modifiers.new('s','SOLIDIFY'); q.thickness=.008; q.offset=0; q=o.modifiers.new('u','SUBSURF'); q.levels=q.render_levels=1
def cay(x,y,z,r=.045,cao=.085,la=34,tam_=.055,hat=7):  # chậu cây lá nhỏ
    R=random.Random(hat); xoay([(0,0),(r*.80,0),(r*.84,.003),(r,cao),(r*.95,cao+.002),(r*.90,cao-.004),(r*.86,cao-.012),(0,cao-.012)],(x,y,z),'su'); xoay([(0,cao-.010),(r*.88,cao-.012)],(x,y,z),'dat')
    for i in range(la):
        a=R.uniform(0,2*math.pi); t=R.uniform(.12,1.15); L=R.uniform(.7,1.25)*tam_; h=R.uniform(.055,.13)*(1.25-t*.5); g=Vector((x+math.cos(a)*r*.25,y+cao-.012,z+math.sin(a)*r*.25)); d=Vector((math.cos(a),0,math.sin(a))); e=g+d*(h*t)+Vector((0,h,0))
        ong([tuple(g),tuple(g.lerp(e,.5)+Vector((0,h*.14,0))),tuple(e)],.0011,'cuong'); ng=Vector((-d.z,0,d.x)); V=[]; F=[]; doc_=R.uniform(.15,.75)
        for j in range(9):
            u=j/8; w=L*.36*math.sin(math.pi*min(1,u*1.0+.02))**.75*(1.15-u*.45); p=e+d*(L*u*math.cos(doc_*u))+Vector((0,-L*math.sin(doc_)*u*u*.9+L*.10*u,0))
            for k in (-1,-.5,0,.5,1): V.append(tuple(p+ng*(w*k)+Vector((0,abs(k)*w*.28,0))))
        for j in range(8):
            for k in range(4): F.append((j*5+k,j*5+k+1,(j+1)*5+k+1,(j+1)*5+k))
        them('la',V,F,R.choice(('la1','la1','la2')),True)
M.update(giay=mat('giay',(.88,.875,.86),.9,bump=.3,bs=500),thep=mat('thep',(.62,.62,.63),.28,1),dat=mat('dat',(.035,.022,.014),.95),cuong=mat('cuong',(.10,.20,.04),.5),la1=mat('la1',(.045,.145,.030),.36,coat=.25,sub=.1),la2=mat('la2',(.10,.235,.050),.36,coat=.25,sub=.1))
def troi():  # ngoài cửa sổ: vườn cây chụp thật (mau/ngoai.jpg); nhìn thẳng thì vừa sáng, tia chiếu vào phòng vẫn mạnh
    m=bpy.data.materials.new('troi'); m.use_nodes=True; t=m.node_tree; N=t.nodes; L=t.links; N.clear(); r=N.new('ShaderNodeTexImage'); r.image=bpy.data.images.load(MAU+'ngoai.jpg'); r.extension='EXTEND'
    lp=N.new('ShaderNodeLightPath'); mx=N.new('ShaderNodeMath'); mx.operation='MAXIMUM'; L.new(lp.outputs['Is Camera Ray'],mx.inputs[0]); L.new(lp.outputs['Is Singular Ray'],mx.inputs[1])
    f=N.new('ShaderNodeEmission'); f.inputs[1].default_value=1.9; L.new(r.outputs[0],f.inputs[0]); g=N.new('ShaderNodeEmission'); g.inputs[0].default_value=(.72,.86,1,1); g.inputs[1].default_value=5.2; s=N.new('ShaderNodeMixShader'); o=N.new('ShaderNodeOutputMaterial'); L.new(mx.outputs[0],s.inputs[0]); L.new(g.outputs[0],s.inputs[1]); L.new(f.outputs[0],s.inputs[2]); L.new(s.outputs[0],o.inputs[0]); return m
M['troi']=troi()
def ngoai(dx=0):  # phông ngoài cửa rộng 8 x 7,5 m; dx dời cảnh sang ngang
    o=them('ngoai',[(-3+dx,-1.5,-2.2),(5+dx,-1.5,-2.2),(5+dx,6,-2.2),(-3+dx,6,-2.2)],[(0,1,2,3)],'troi'); u=o.data.uv_layers.new(name='u')
    for q,v in zip(u.data,((0,0),(1,0),(1,1),(0,1))): q.uv=v
