# dung18.py <ra.png> <rộng> <mẫu>: phần video 2 không quay tới (nửa sau: mặt nhà kính, mái hiên, đầu giàn gỗ).
# Mét; gốc = máy quay, cao 1,5. y+ = nhìn ra giữa sân (kinh độ 43 của đoạn quay), x- = phía đoạn quay bắt đầu. Đo từ đường tụ của video: mép mái hiên y .45 cao 3.15, giàn gỗ cao 3.56 từ y 1.9, tường rào x ±11.7 cao 2.4
import bpy,sys,math,random
ra,RW,SM=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); BON=len(sys.argv)>4; PH='/tmp/ph'; R=random.Random(5)
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene
def mat(ten,mau=(.5,.5,.5),ro=.5,kim=0,tx=None,ty=1.,nhan=(1,1,1),bump=.6,phat=0):
    m=bpy.data.materials.new(ten); m.use_nodes=True; N,L=m.node_tree.nodes,m.node_tree.links; b=N['Principled BSDF']; b.inputs['Base Color'].default_value=(*mau,1); b.inputs['Roughness'].default_value=ro; b.inputs['Metallic'].default_value=kim
    if phat: b.inputs['Emission Color'].default_value=(*mau,1); b.inputs['Emission Strength'].default_value=phat
    if tx:
        c=N.new('ShaderNodeTexCoord'); p=N.new('ShaderNodeMapping'); p.inputs['Scale'].default_value=(1/ty,)*3; L.new(c.outputs['UV'],p.inputs[0])
        def im(k,cs): t=N.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(f'{PH}/tx/{tx}_{k}.jpg'); t.image.colorspace_settings.name=cs; L.new(p.outputs[0],t.inputs[0]); return t
        x=N.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=1; x.inputs[7].default_value=(*nhan,1); L.new(im('Diffuse','sRGB').outputs[0],x.inputs[6]); L.new(x.outputs[2],b.inputs['Base Color'])
        L.new(im('Rough','Non-Color').outputs[0],b.inputs['Roughness']); n=N.new('ShaderNodeNormalMap'); n.inputs[0].default_value=bump; L.new(im('nor_gl','Non-Color').outputs[0],n.inputs[1]); L.new(n.outputs[0],b.inputs['Normal'])
    return m
M=dict(vang=mat('vang',tx='white_sandstone_bricks_03',ty=1.6,nhan=(1.25,.98,.60)),kem=mat('kem',tx='white_plaster_02',ty=2,nhan=(1.35,1.18,.96),bump=.3),tran=mat('tran',tx='hinoki_planks',ty=1.4,nhan=(1.25,.98,.66)),go=mat('go',tx='dark_wooden_planks',ty=1.2,nhan=(.55,.42,.30)),san=mat('san',tx='plank_flooring_02',ty=2,nhan=(.9,.8,.7)),
 khung=mat('khung',(.018,.015,.013),.35,.6),trang=mat('trang',(.72,.68,.62),.7),da=mat('da',(.09,.08,.07),.4),nen=mat('nen',(.34,.30,.25),.8),den=mat('den',(1,.72,.42),phat=14),ren=mat('ren',(.80,.77,.72),.9),tu=mat('tu',(.16,.085,.04),.4),xanh=mat('xanh',(.05,.13,.11),.3))
g=bpy.data.materials.new('kinh'); g.use_nodes=True; N,L=g.node_tree.nodes,g.node_tree.links; N.clear(); o=N.new('ShaderNodeOutputMaterial'); t=N.new('ShaderNodeBsdfTransparent'); t.inputs[0].default_value=(.93,.95,.94,1); s=N.new('ShaderNodeBsdfGlossy'); s.inputs['Roughness'].default_value=.01; f=N.new('ShaderNodeFresnel'); f.inputs[0].default_value=1.5; x=N.new('ShaderNodeMixShader'); L.new(f.outputs[0],x.inputs[0]); L.new(t.outputs[0],x.inputs[1]); L.new(s.outputs[0],x.inputs[2]); L.new(x.outputs[0],o.inputs[0]); M['kinh']=g
def hop(x,y,z,m,bo=.004):
    v=[(a,b,c) for a in x for b in y for c in z]; F=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]; me=bpy.data.meshes.new('h'); me.from_pydata(v,[],F); u=me.uv_layers.new(name='u')
    for p in me.polygons:
        n=[abs(k) for k in p.normal]; k=n.index(max(n))
        for i in p.loop_indices: q=v[me.loops[i].vertex_index]; u.data[i].uv=(q[1],q[2]) if k==0 else (q[0],q[2]) if k==1 else (q[0],q[1])
    e=bpy.data.objects.new('h',me); me.materials.append(M[m]); S.collection.objects.link(e)
    if bo: d=e.modifiers.new('b','BEVEL'); d.width=bo; d.segments=2
    return e
def pn(x,y,z):   # tấm kính một mặt
    me=bpy.data.meshes.new('k'); me.from_pydata([(x[0],y,z[0]),(x[1],y,z[0]),(x[1],y,z[1]),(x[0],y,z[1])],[],[(3,2,1,0)]); me.materials.append(M['kinh']); S.collection.objects.link(bpy.data.objects.new('k',me))
YF=-2.6; XN=8.4; ZT=3.15
hop((-14,14),(-9,14),(-.1,0),'nen',0).visible_camera=False   # nền để trong suốt: app lát gạch thật vào
for s_ in(-1,1): hop(sorted((s_*11.7,s_*11.95)),(-9,14),(0,2.4),'vang'); hop(sorted((s_*11.62,s_*12.02)),(-9,14),(2.4,2.47),'vang')
hop((-14,14),(-9.2,-9),(0,2.4),'vang')
# mái hiên và diềm
hop((-XN,XN),(-8.4,.45),(ZT,ZT+.03),'tran',0); hop((-XN,XN),(.43,.47),(ZT-.02,ZT+.28),'go'); hop((-XN,XN),(-8.4,.45),(ZT+.03,ZT+.3),'kem',0)
for s_ in(-1,1): hop(sorted((s_*XN,s_*(XN+.04))),(-8.4,.47),(ZT-.02,ZT+.28),'go')
# mặt nhà: ba bộ cửa lùa kính
CUA=[(-4.95,1.75),(0,1.9),(4.95,1.75)]; HC=2.62; xs=[-XN+.35]; [xs.extend((c-r,c+r)) for c,r in CUA]; xs.append(XN-.35)
for i in range(0,8,2): hop((xs[i],xs[i+1]),(YF-.22,YF),(0,ZT),'kem')
for c,r in CUA:
    hop((c-r,c+r),(YF-.22,YF),(HC,ZT),'kem',0); k=.055
    hop((c-r,c+r),(YF-.16,YF-.04),(HC-k,HC),'khung'); hop((c-r,c+r),(YF-.16,YF-.04),(0,.05),'khung')
    n=4
    for i in range(n):
        a=c-r+2*r*i/n; b=a+2*r/n; y=YF-.075 if i in(0,3) else YF-.125
        if c==0 and i==2: a,b=a+2*r/n*.86,b+2*r/n*.86   # một cánh mở
        for q in((a,a+k),(b-k,b)): hop(q,(y-.022,y+.022),(.05,HC-k),'khung')
        hop((a,b),(y-.022,y+.022),(.05,.05+k*1.5),'khung'); hop((a,b),(y-.022,y+.022),(HC-2*k,HC-k),'khung'); pn((a+k,b-k),y,(.1,HC-2*k))
    # rèm voan dồn hai bên phía trong
    for s_ in(-1,1):
        x0=c+s_*(r-.02); V=[];F=[]; m_=70
        for i in range(m_+1): xx=x0-s_*.62*i/m_; yy=YF-.42+.05*math.sin(i*1.05)+.012*math.sin(i*2.7); V+=[(xx,yy,.02),(xx,yy,HC+.12)]
        F=[(2*i,2*i+2,2*i+3,2*i+1) for i in range(m_)]; me=bpy.data.meshes.new('r'); me.from_pydata(V,[],F); me.materials.append(M['ren']); [setattr(p,'use_smooth',True) for p in me.polygons]; S.collection.objects.link(bpy.data.objects.new('r',me))
hop((-XN+.35,XN-.35),(YF,YF+.015),(0,.10),'da')
# trong nhà
YB=-7.6; hop((-XN,XN),(YB-.1,YB),(0,ZT),'trang',0); hop((-XN,XN),(YB,YF),(0,.012),'san',0); hop((-XN,XN),(YB,YF-.22),(2.98,3.0),'trang',0)
for x_ in(-XN+.35,XN-.35): hop(sorted((x_,x_+(.1 if x_>0 else -.1))),(YB,YF),(0,ZT),'kem')
for x_ in(-2.5,2.5): hop((x_-.06,x_+.06),(YB,YB+2.2),(0,3),'trang')
hop((-1.9,1.9),(YB,YB+.05),(.0,2.9),'tu'); hop((3.2,6.7),(YB,YB+.6),(0,.9),'tu'); hop((3.2,6.7),(YB,YB+.64),(.9,.94),'da'); hop((3.2,6.7),(YB,YB+.35),(1.55,2.3),'tu'); hop((3.2,6.7),(YB,YB+.02),(.94,1.55),'xanh',0)
M['tham']=mat('tham',(.30,.24,.18),.95); hop((-1.5,1.5),(-5.9,-3.9),(.012,.03),'tham')
def nap(ten,x,y,z=0,q=0,k=1,loc=lambda n:True):
    with bpy.data.libraries.load(f'{PH}/{ten}/{ten}.blend') as (a,b): b.objects=[n for n in a.objects if loc(n) and 'LOD1' not in n and 'LOD2' not in n and 'LOD3' not in n]
    g=bpy.data.objects.new('g',None); S.collection.objects.link(g); O=[o for o in b.objects if o and o.type=='MESH']
    for o in O:
        S.collection.objects.link(o)
        if o.parent is None: o.parent=g
    for o in b.objects:
        if o and o.type!='MESH' and o.name not in S.collection.objects:
            S.collection.objects.link(o)
            if o.parent is None: o.parent=g
    g.location=(x,y,z); g.rotation_euler=(0,0,q); g.scale=(k,)*3; bpy.context.view_layer.update(); P=[(o.matrix_world@__import__('mathutils').Vector(c)) for o in O for c in o.bound_box]; print(ten,len(O),[round(max(p[i] for p in P)-min(p[i] for p in P),2) for i in range(3)],flush=True)
nap('sofa_02',0,-6.9,0,0); nap('modern_coffee_table_01',0,-5.4); nap('modern_arm_chair_01',1.75,-5.3,0,-1.9); nap('modern_arm_chair_01',-1.75,-5.3,0,1.9); nap('side_table_01',-1.6,-7.0)
nap('steel_frame_shelves_01',-6.2,-7.25); nap('modern_arm_chair_01',-4.6,-6.2,0,.5); nap('hanging_picture_frame_01',-4.3,YB+.02,1.7,0,1.6); nap('hanging_picture_frame_02',0,YB+.07,1.75,0,1.8)
nap('modern_ceiling_lamp_01',0,-5.4,2.98)
nap('potted_plant_02',-2.55,-2.15,0,.4,1.5); nap('potted_plant_02',2.62,-2.1,0,2.2,1.35); nap('potted_plant_02',7.45,-2.0,0,1,1.2); nap('potted_plant_02',-7.5,-2.0,0,2.6,1.3)
# giàn gỗ: hai dầm biên và các thanh ngang, đúng nhịp .41 m của video
for s_ in(-1,1): hop(sorted((s_*2.05,s_*2.17)),(1.75,9),(3.5,3.72),'go')
for i in range(0,18): y=1.98+.41*i; hop((-2.35,2.35),(y,y+.07),(3.56,3.71),'go')
# đèn: hắt trần hiên, trong nhà
for x_ in(-7.2,-5.4,-3.6,-1.8,0,1.8,3.6,5.4,7.2):
    for y_ in(.18,):
        bpy.ops.mesh.primitive_cylinder_add(vertices=32,radius=.045,depth=.13,location=(x_,y_,ZT-.065)); bpy.context.object.data.materials.append(M['khung']); bpy.ops.mesh.primitive_cylinder_add(vertices=32,radius=.034,depth=.004,location=(x_,y_,ZT-.133)); bpy.context.object.data.materials.append(M['den'])
def den(loai,x,y,z,w,mau,k=.5,rot=(0,0,0),goc=1.6):
    l=bpy.data.lights.new('l',loai); l.energy=w; l.color=mau
    if loai=='AREA': l.shape='RECTANGLE'; l.size=k; l.size_y=k*.5
    if loai=='SPOT': l.spot_size=goc; l.spot_blend=.8; l.shadow_soft_size=.04
    o=bpy.data.objects.new('l',l); S.collection.objects.link(o); o.location=(x,y,z); o.rotation_euler=rot; o.visible_camera=False
AM=(1,.74,.46)
for x_ in(-6,-2,2,6): den('AREA',x_,-1.2,.05,34,(1,.78,.52),2.5,rot=(math.pi,0,0))
for x_ in(-7.6,-2.62,2.62,7.6): den('SPOT',x_,-1.9,3.1,26,AM,rot=(math.radians(-22),0,0),goc=1.5)
for x_ in(-5.4,0,5.2): den('AREA',x_,-5.4,2.9,115,(1,.82,.62),2.4)
for x_ in(-5.4,0,5.4): den('AREA',x_,-1.0,3.12,10,AM,2.2)
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=(.74,.74,.78,1); b.inputs[1].default_value=1.05
if BON:
    for o in S.objects:
        if o.type=='MESH': o.visible_camera=False
    n0=set(S.objects); hop((9.45,10.05),(3.0,9.4),(0,.5),'kem',.015); hop((9.52,9.98),(3.07,9.33),(.44,.5),'da',0)
    with bpy.data.libraries.load(f'{PH}/pachira_aquatica_01/pachira_aquatica_01.blend') as (a,b): b.objects=list(a.objects)
    Q=[o for o in b.objects if o.type=='MESH']; y=3.2
    while y<9.3:
        q=R.uniform(0,6.28); k=R.uniform(1.0,1.5); e=R.choice('ccd'); x=9.75+R.uniform(-.1,.1)
        for o in Q:
            if o.name.split('.')[0].endswith('_'+e): n=o.copy(); S.collection.objects.link(n); n.location=(x,y,.5); n.rotation_euler=(0,0,q); n.scale=(k,)*3
        y+=R.uniform(.28,.42)
c=bpy.data.cameras.new('c'); c.type='PANO'; c.panorama_type='EQUIRECTANGULAR'; C=bpy.data.objects.new('c',c); S.collection.objects.link(C); C.location=(0,0,1.5); C.rotation_euler=(math.radians(90),0,math.radians(180)); S.camera=C   # giữa ảnh = nhìn thẳng vào nhà
S.render.engine='CYCLES'; S.cycles.samples=SM; S.cycles.use_denoising=True; S.cycles.max_bounces=8; S.cycles.transparent_max_bounces=16; S.render.film_transparent=True; S.view_settings.view_transform='Standard'; S.render.resolution_x,S.render.resolution_y=RW,RW//2; S.render.filepath=ra; S.render.image_settings.color_mode='RGBA'
r=S.render; r.use_border=True; r.use_crop_to_border=False; r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=(0,1,.25,1) if not BON else (0,.36,.40,.60)
bpy.ops.render.render(write_still=True)
