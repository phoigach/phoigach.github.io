# Dựng riêng đồ trang trí (thảm, ghế, đèn cây, bàn nhỏ, tranh) để ghép thêm vào phòng 360° đã có, không dựng lại cả phòng.
# Hệ toạ độ như app: x sang phải, y lên, z ra sau; ánh sáng lấy từ chính ảnh toàn cảnh của phòng.
# python canh.py <phòng> <cách> <rộng> <mẫu> <thư mục mẫu Poly Haven> <thư mục ra>
import bpy,sys,os,math,numpy as np
from mathutils import Vector
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from khai import *
ph,c,W,n,MAU,RA=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),sys.argv[5],sys.argv[6]
R,MAY=PHONG[ph];ST=CACH[c];bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
P=lambda x,y,z:Vector((x,-z,y))
def chat(ten,mau=(.8,.8,.8),nham=.5,kim=0,anh=None,vai=0,phat=0,kinh=0):
    m=bpy.data.materials.new(ten);m.use_nodes=True;N=m.node_tree.nodes;L=m.node_tree.links;b=N['Principled BSDF']
    b.inputs['Base Color'].default_value=(*mau,1);b.inputs['Roughness'].default_value=nham;b.inputs['Metallic'].default_value=kim
    if phat:b.inputs['Emission Color'].default_value=(*mau,1);b.inputs['Emission Strength'].default_value=phat
    if anh is not None:
        t=N.new('ShaderNodeTexImage');t.image=anh;L.new(t.outputs[0],b.inputs['Base Color'])
    if vai:   # sợi vải: gợn dệt nhỏ, tính bằng mét
        k=N.new('ShaderNodeTexCoord');g=N.new('ShaderNodeTexNoise');g.inputs['Scale'].default_value=vai;g.inputs['Detail'].default_value=4;h=N.new('ShaderNodeTexVoronoi');h.inputs['Scale'].default_value=vai*.8
        L.new(k.outputs['Object'],g.inputs[0]);L.new(k.outputs['Object'],h.inputs[0]);a=N.new('ShaderNodeMath');a.operation='ADD';L.new(g.outputs[0],a.inputs[0]);L.new(h.outputs[0],a.inputs[1])
        u=N.new('ShaderNodeBump');u.inputs['Strength'].default_value=.9;u.inputs['Distance'].default_value=.006;L.new(a.outputs[0],u.inputs['Height']);L.new(u.outputs[0],b.inputs['Normal'])
        x=N.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;src=b.inputs['Base Color'].links[0].from_socket if b.inputs['Base Color'].links else None
        q=N.new('ShaderNodeMapRange');q.inputs[1].default_value=.3;q.inputs[2].default_value=.75;q.inputs[3].default_value=.62;q.inputs[4].default_value=1.12;L.new(g.outputs[0],q.inputs[0])
        L.new(src,x.inputs[6]) if src else setattr(x.inputs[6],'default_value',(*mau,1));L.new(q.outputs[0],x.inputs[7]);L.new(x.outputs[2],b.inputs['Base Color'])
    return m
def anhnp(ten,a):
    h,w=a.shape[:2];i=bpy.data.images.new(ten,w,h,float_buffer=True);i.colorspace_settings.name='Linear Rec.709';d=np.ones((h,w,4),np.float32);d[...,:3]=a[::-1];i.pixels.foreach_set(d.ravel());i.update();i.pack();return i
def gan(o,m,nhom):
    o.data.materials.clear();o.data.materials.append(m);o['nhom']=nhom;return o
def tru(r,cao,x,y,z,m,r2=None,nhom='do',dinh=64):
    bpy.ops.mesh.primitive_cone_add(vertices=dinh,radius1=r,radius2=r if r2 is None else r2,depth=cao,location=P(x,y+cao/2,z));o=bpy.context.object
    bv=o.modifiers.new('b','BEVEL');bv.width=min(.004,cao*.2);bv.segments=2;bv.limit_method='ANGLE'
    for p in o.data.polygons:p.use_smooth=len(p.vertices)<5
    return gan(o,m,nhom)
def hop(dx,dy,dz,x,y,z,m,q=0,vat=.004,nhom='do'):
    bpy.ops.mesh.primitive_cube_add(size=1,location=P(x,y+dy/2,z),rotation=(0,0,q));o=bpy.context.object;o.scale=(dx,dz,dy);bpy.ops.object.transform_apply(location=False,rotation=False)
    bv=o.modifiers.new('b','BEVEL');bv.width=vat;bv.segments=3;return gan(o,m,nhom)
def ong(ds,r,m,nhom='do'):   # ống cong mượt qua các điểm
    cu=bpy.data.curves.new('o','CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=6;cu.resolution_u=24;s=cu.splines.new('NURBS');s.points.add(len(ds)-1)
    for p,d in zip(s.points,ds):p.co=(*P(*d),1)
    s.use_endpoint_u=True;s.order_u=min(4,len(ds));o=bpy.data.objects.new('o',cu);S.collection.objects.link(o);return gan(o,m,nhom)
def mau(ten,x,y,z,cao=None,q=0,doi=None,chon=None):   # mẫu Poly Haven (CC0), đặt đáy ở độ cao y
    t=set(S.objects);bpy.ops.import_scene.gltf(filepath=f'{MAU}/{ten}/{ten}.gltf');M=[o for o in S.objects if o not in t];bpy.context.view_layer.update()
    K=[o for o in M if o.type=='MESH' and (not chon or chon in o.name)]
    for o in M:
        if o.type=='MESH' and o not in K:o.hide_render=True
    B=[o.matrix_world@Vector(v) for o in K for v in o.bound_box];lo=Vector([min(b[i] for b in B) for i in range(3)]);hi=Vector([max(b[i] for b in B) for i in range(3)]);s=cao/(hi.z-lo.z) if cao else 1
    e=bpy.data.objects.new('e',None);S.collection.objects.link(e)
    for o in M:
        if o.parent is None:o.parent=e
        o['nhom']='do'
    g=Vector(((lo.x+hi.x)/2,(lo.y+hi.y)/2,lo.z));e.rotation_euler=(0,0,q);e.scale=(s,)*3;e.location=P(x,y,z)-(e.rotation_euler.to_matrix()@(g*s))
    if doi:
        for o in K:
            for i in range(len(o.data.materials)):
                if doi[0] in o.data.materials[i].name.lower() or doi[0]=='*':o.data.materials[i]=doi[1]
    return K
KIM=chat('kim',ST['kim'],.28,1);GO=chat('go',ST['go'],.45);VAI=chat('vai',ST['vai'],.95,vai=260);MAT=chat('mat',ST['mat'],.22);CHAO=chat('chao',(1,.86,.68),.9,phat=.78)
SACH=[chat('s%d'%i,m,.7) for i,m in enumerate(ST['sach'])];GIAY=chat('giay',(.86,.82,.74),.9)
def tham(x,z,dx,dz,tron=0):
    a=anhnp('tham',hoa_tham(ST['tham'],dx,dz,tron));m=chat('tham',nham=1,anh=a,vai=210)
    if tron:
        bpy.ops.mesh.primitive_circle_add(vertices=160,radius=dx/2,fill_type='NGON',location=P(x,0,z));o=bpy.context.object
    else:bpy.ops.mesh.primitive_plane_add(size=1,location=P(x,0,z));o=bpy.context.object;o.scale=(dx,dz,1);bpy.ops.object.transform_apply(location=False,rotation=False)
    u=o.data.uv_layers.active or o.data.uv_layers.new()
    for l in o.data.loops:v=o.data.vertices[l.vertex_index].co;u.data[l.index].uv=(v.x/dx+.5,v.y/dz+.5)
    d=o.modifiers.new('d','SOLIDIFY');d.thickness=.014;d.offset=1;b=o.modifiers.new('b','BEVEL');b.width=.005;b.segments=3;gan(o,m,'tham')
def sach(x,y,z,k,q=0):
    for i in range(k):
        w,d,h=.25-.02*i,.18-.012*i,.022+.008*((i*7)%3);a=q+(i*.31-.2)*(.5 if i else 0);hop(w-.006,h-.006,d-.006,x,y+.003,z,GIAY,a,.001);hop(w,.003,d,x,y,z,SACH[i%len(SACH)],a,.001);hop(w,.003,d,x,y+h-.003,z,SACH[i%len(SACH)],a,.001)
        g=P(-(w/2),0,0);g.rotate(__import__('mathutils').Euler((0,0,a)));hop(.004,h,d,x+g.x,y,z-g.y,SACH[i%len(SACH)],a,.001);y+=h
    return y
def den(x,z,kieu,vx=1,vz=-1):
    if kieu=='cong':     # đèn cây cần cong, chụp kim loại
        tru(.15,.025,x,0,z,KIM);ong([(x,.02,z),(x,1.0,z),(x,1.75,z),(x+.3*vx,1.98,z+.3*vz),(x+.52*vx,1.8,z+.52*vz),(x+.52*vx,1.68,z+.52*vz)],.009,KIM);tru(.15,.13,x+.52*vx,1.53,z+.52*vz,KIM,.05);tru(.055,.05,x+.52*vx,1.525,z+.52*vz,CHAO)
    elif kieu=='bachan': # ba chân gỗ, chụp vải
        for i in range(3):a=i*2.094+.5;ong([(x+.24*math.cos(a),0,z+.24*math.sin(a)),(x+.12*math.cos(a),.65,z+.12*math.sin(a)),(x+.02*math.cos(a),1.28,z+.02*math.sin(a))],.014,GO)
        tru(.045,.05,x,1.25,z,KIM);tru(.2,.3,x,1.3,z,CHAO,.165)
    else:                # thân thẳng, chụp vải
        tru(.14,.025,x,0,z,KIM);tru(.011,1.4,x,.02,z,KIM);tru(.028,.04,x,.7,z,KIM);tru(.19,.27,x,1.36,z,CHAO,.15)
def ban(x,z,r=.21,cao=.5):
    if ST['ban']=='go':
        tru(r,.028,x,cao-.028,z,GO)
        for i in range(3):a=i*2.094+.3;ong([(x+r*.95*math.cos(a),0,z+r*.95*math.sin(a)),(x+r*.75*math.cos(a),cao*.5,z+r*.75*math.sin(a)),(x+r*.6*math.cos(a),cao-.02,z+r*.6*math.sin(a))],.012,GO)
    else:tru(r*.72,.018,x,0,z,KIM);tru(.02,cao-.03,x,.01,z,KIM);tru(r,.022,x,cao-.022,z,MAT)
    return cao
def tranh(truc,vt,a,y,rong,cao,so,huong=1):   # treo tường: trục 0 = tường x, 2 = tường z; a = vị trí dọc tường
    i=anhnp('tr%d'%so,hoa_tranh(ST['tranh'],so,rong/cao));m=chat('tr%d'%so,nham=.6,anh=i)
    d=lambda w,h,s,mm:hop(s,h,w,vt+huong*s/2,y-h/2,a,mm,0,.002) if truc==0 else hop(w,h,s,a,y-h/2,vt+huong*s/2,mm,0,.002)
    d(rong+.03,cao+.03,.028,GO if ST['ban']=='go' else KIM);o=d(rong,cao,.031,m);v=o.data.vertices;u=o.data.uv_layers.active
    for l in o.data.loops:
        q=o.data.vertices[l.vertex_index].co;s=(q.y*huong if truc==0 else -q.x*huong)
        u.data[l.index].uv=(s/rong+.5,q.z/cao+.5)
if ph in('bep','tam'):exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'bep_tam.py')).read())
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'bay.py')).read())
# ánh sáng: ảnh toàn cảnh của phòng, cửa sổ và đèn được nâng sáng trở lại
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;N=w.node_tree.nodes;t=N.new('ShaderNodeTexEnvironment');a=np.load(f'{RA}/{ph}-{c}-troi.npy');im=bpy.data.images.new('troi',a.shape[1],a.shape[0],float_buffer=True);im.colorspace_settings.name='Linear Rec.709';d=np.ones((*a.shape[:2],4),np.float32);d[...,:3]=a[::-1];im.pixels.foreach_set(d.ravel());im.update();t.image=im
k=N.new('ShaderNodeTexCoord');v=N.new('ShaderNodeMapping');v.inputs['Rotation'].default_value=(0,0,-math.pi/2);w.node_tree.links.new(k.outputs['Generated'],v.inputs[0]);w.node_tree.links.new(v.outputs[0],t.inputs[0]);w.node_tree.links.new(t.outputs[0],N['Background'].inputs[0]);N['Background'].inputs[1].default_value=float(os.environ.get('SANG','1.25'))
ca=bpy.data.cameras.new('c');cm=bpy.data.objects.new('c',ca);S.collection.objects.link(cm);S.camera=cm;cm.location=P(*MAY);cm.rotation_euler=(math.pi/2,0,0);ca.type='PANO';ca.panorama_type='EQUIRECTANGULAR';ca.clip_start=.01
r=S.render;r.threads_mode='FIXED';r.threads=int(os.environ.get('LUONG','4'));r.engine='CYCLES';C=S.cycles;C.samples=n;C.use_adaptive_sampling=True;C.adaptive_threshold=.02;C.use_denoising=True;C.max_bounces=6;r.film_transparent=True;r.use_persistent_data=True;S.view_settings.view_transform='Raw';r.image_settings.file_format='OPEN_EXR';r.image_settings.color_depth='16'
D=[o for o in S.objects if o.type in('MESH','CURVE')and not o.hide_render]
def ve(ten,rong,hien,mau=None,vung=None):
    # chỉ dựng vùng có đồ: thảm ở nửa dưới; phòng khách, ngủ đồ mới đều nằm bên trái
    r.use_border=True;r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=(0,1,.04,.5) if ten in('tham','mep-tham') else (0,.5,.04,.78) if ph in('khach','ngu') else (0,1,.04,.9) if vung is None else vung
    for o in D:o.hide_render=not hien(o)
    C.samples=mau or n;r.resolution_x=rong;r.resolution_y=rong//2;r.filepath=f'{RA}/{ph}-{c}-{ten}.exr';bpy.ops.render.render(write_still=True)
do=lambda o:o.get('nhom')=='do';th=lambda o:o.get('nhom')=='tham'
tn=lambda o:o.get('nhom')=='tren';BT=ph in('bep','tam');dt=(lambda o:do(o)or tn(o)) if BT else do   # 'tren': đồ đặt trên mặt tủ có sẵn, ghép đè lên ảnh cũ
NH=[('tham',th),('do',do)]+([('tren',tn)] if ph=='bep' else [])
NH=[q for q in NH if any(q[1](o) for o in D)]
# độ trong của mép đồ: dựng riêng đúng cỡ ảnh app, đủ mẫu ở mọi điểm ảnh. Lượt dựng màu dừng sớm sau 2 mẫu nên mép bị răng cưa
C.use_adaptive_sampling=False;C.use_denoising=False;C.max_bounces=0;g=w.node_tree.nodes['Background'].inputs[1];sg=g.default_value;g.default_value=0
if not os.environ.get('NHAP'):
    for ten,hien in NH:ve('mep-'+ten,int(os.environ.get('MEP','6144')),hien,12)
if os.environ.get('CHI_MEP'):os._exit(0)
C.use_adaptive_sampling=True;C.use_denoising=True;C.max_bounces=6;g.default_value=sg
for ten,hien in NH:ve(ten,W,hien)
if os.environ.get('NHAP'):os._exit(0)
# nền, tường: bóng đổ của đồ mới (đồ ẩn với máy ảnh, vẫn che sáng)
TR=chat('trang',(.8,.8,.8),1);MP=([('x1',P(R[0],R[1]/2,R[2]/2),(0,-math.pi/2,0))] if BT else [])+([('mat',P(R[0]/2,CAO_BEP,R[2]/2),(0,0,0))] if ph=='bep' and any(tn(o) for o in D) else [])+[('nen',P(R[0]/2,0,R[2]/2),(0,0,0)),('x0',P(0,R[1]/2,R[2]/2),(0,math.pi/2,0)),('z0',P(R[0]/2,R[1]/2,0),(math.pi/2,0,0)),('z1',P(R[0]/2,R[1]/2,R[2]),(-math.pi/2,0,0))]
for o in D:o.visible_camera=False
for ten,vt,q in MP:
    bpy.ops.mesh.primitive_plane_add(size=40,location=vt,rotation=q);m=bpy.context.object;m.data.materials.append(TR);ve('bong-'+ten,W//3,tn if ten=='mat' else dt,24);bpy.data.objects.remove(m)
for o in D:o.visible_camera=True
# phản chiếu: soi đồ qua mặt nền, mặt tường
cm.scale=(1,1,1)
for ten,tr,vt in [('nen',2,0),('x0',0,0),('z0',1,0),('z1',1,-R[2])]+([('x1',0,R[0])] if BT else [])+([('guong',0,.03)] if ph=='tam' else []):
    goc=cm.location.copy();g=bpy.data.objects.new('g',None);S.collection.objects.link(g)
    s=[1,1,1];s[tr]=-1;g.scale=s;l=[0,0,0];l[tr]=2*vt;g.location=l;cha=[(o,o.parent) for o in S.objects if o.parent is None and o not in(g,cm)]
    for o,_ in cha:o.parent=g
    if ten=='guong':   # đồ mới thấy trong gương trên bồn rửa
        import re,json;u,v,a,b=json.loads(re.search("'%s-%s360[ntuv]': (\\[\\[.*?\\]\\])"%(ph,c),open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../xem-360.js'),encoding='utf8').read())[1])[0][5:9]
        ve('soi-guong',W,dt,None,(u-.004,u+a+.004,1-v-b-.008,1-v+.008))
    else:ve('soi-'+ten,W//3,dt,14)
    for o,_ in cha:o.parent=None
    bpy.data.objects.remove(g)
