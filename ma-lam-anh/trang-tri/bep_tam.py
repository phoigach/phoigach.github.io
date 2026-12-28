# Đồ cho bếp và phòng tắm: tủ trên, máy hút mùi, tủ lạnh, kệ treo, chai lọ, khăn. Toạ độ (a dọc tường, y, d ra khỏi tường)
import bmesh
CAO_BEP=.9;CT,KC,TL,KTL,KH=TU[c]
if ph=='tam':   # phòng tắm đèn gần, sáng hơn bếp: màu tủ đậm hơn để không lóa; Indochine theo màu gỗ của tủ bồn rửa
    CT=ST['go'] if c=='indochine' else tuple(v*(.72 if KC=='khung' and c!='heritage' else 1) for v in CT);os.environ.setdefault('SANG','.95')
def van_go(ten,mau):   # vân gỗ kéo dài theo chiều đứng
    m=chat(ten,mau,.5);N=m.node_tree.nodes;L=m.node_tree.links;k=N.new('ShaderNodeTexCoord');q=N.new('ShaderNodeMapping');q.inputs['Scale'].default_value=(38,38,2.2);g=N.new('ShaderNodeTexNoise');g.inputs['Detail'].default_value=7;g.inputs['Scale'].default_value=1;g.inputs['Distortion'].default_value=.6
    x=N.new('ShaderNodeMix');x.data_type='RGBA';x.inputs[6].default_value=(*[v*.62 for v in mau],1);x.inputs[7].default_value=(*[min(v*1.22,1) for v in mau],1);r=N.new('ShaderNodeMapRange');r.inputs[1].default_value=.32;r.inputs[2].default_value=.68
    L.new(k.outputs['Object'],q.inputs[0]);L.new(q.outputs[0],g.inputs[0]);L.new(g.outputs[0],r.inputs[0]);L.new(r.outputs[0],x.inputs[0]);L.new(x.outputs[2],N['Principled BSDF'].inputs['Base Color']);return m
GOV=van_go('gov',h('b4946a') if c=='scandinavian' else ST['go']);CANH=van_go('canh',CT) if KC=='go' or c=='heritage' or (ph=='tam' and c=='indochine') else chat('canh',CT,.42);THUNG=chat('thung',tuple(v*.55 for v in CT),.5)
SU=chat('su',(.70,.68,.64),.2);SUM=chat('sum',KH[0],.25);INOX=chat('inox',(.62,.62,.61),.24,1);TOI=chat('toi',(.02,.02,.022),.25);KINH=chat('kinh',(.80,.88,.87),.04);b=KINH.node_tree.nodes['Principled BSDF'];b.inputs['Alpha'].default_value=.3
NAU=chat('nau',h('7a3f16'),.12);LED=chat('led',(1,.80,.56),.5,phat=9);LA=chat('la',h('3f6b35'),.6);KA=chat('ka',KH[0],1,vai=300);KB=chat('kb',KH[1],1,vai=300);TAY=KIM if c not in('modern','scandinavian') else TOI
def B(t,a,y,d,la,ly,ld,m,vat=.003,nhom='do'):
    return hop(la,ly,ld,a,y,(d+ld/2) if t=='z0' else R[2]-d-ld/2,m,0,vat,nhom) if t[0]=='z' else hop(ld,ly,la,(d+ld/2) if t=='x0' else R[0]-d-ld/2,y,a,m,0,vat,nhom)
def V(t,a,d):return (a,d) if t=='z0' else (a,R[2]-d) if t=='z1' else (d,a) if t=='x0' else (R[0]-d,a)
def canh(t,a,y,d,la,ly,tay=None,m=None,doc=1):   # một cánh tủ, tay nắm ở mép tay (-1 trái, 1 phải, 0 giữa)
    m=m or CANH;g=.002;B(t,a,y+g,d,la-2*g,ly-2*g,.019,m)
    if KC=='khung' and m is CANH and ly>.16:
        f=.055
        for s in(-1,1):B(t,a+s*(la/2-g-f/2),y+g,d+.019,f,ly-2*g,.009,m,.002);B(t,a,y+g if s<0 else y+ly-g-f,d+.019,la-2*g-2*f,f,.009,m,.002)
        if c in('luxury','tancodien'):
            for s in(-1,1):B(t,a+s*(la/2-g-f-.004),y+f+g,d+.019,.006,ly-2*f-2*g,.004,KIM,.001);B(t,a,y+f+g if s<0 else y+ly-f-g-.006,d+.019,la-2*f-2*g,.006,.004,KIM,.001)
    if tay is not None:
        if doc:B(t,a+tay*(la/2-.045),y+(.05 if doc==1 else ly/2-.2),d+.045,.011,.16 if doc==1 else .4,.011,TAY);[B(t,a+tay*(la/2-.045),y+(.07 if doc==1 else ly/2-.17)+k,d+.019,.009,.009,.028,TAY,.001) for k in((0,.11) if doc==1 else (0,.33))]
        else:B(t,a,y+ly/2-.006,d+.042,.14,.011,.011,TAY);[B(t,a+s*.055,y+ly/2-.004,d+.019,.008,.008,.026,TAY,.001) for s in(-1,1)]
def tutreo(t,a0,a1,y,cao,sau,n):
    B(t,(a0+a1)/2,y,0,a1-a0,cao,sau,THUNG if KC!='go' else CANH);w=(a1-a0)/n
    for i in range(n):canh(t,a0+w*(i+.5),y,sau,w,cao,1 if i%2==0 else -1)
def ke(t,a0,a1,y,sau=.2,day=.032,m=None):B(t,(a0+a1)/2,y,0,a1-a0,day,sau,m or GOV);return y+day
def xoay(ps,x,y,z,m,nhom='do',seg=56):   # vật tròn xoay từ đường viền (bán kính, độ cao)
    me=bpy.data.meshes.new('x');bm=bmesh.new();V0=[[bm.verts.new((r*math.cos(i*2*math.pi/seg),r*math.sin(i*2*math.pi/seg),k)) for i in range(seg)] if r>1e-5 else [bm.verts.new((0,0,k))] for r,k in ps]
    for A,D_ in zip(V0,V0[1:]):
        for i in range(seg):
            j=(i+1)%seg;f=[A[i%len(A)],A[j%len(A)],D_[j%len(D_)],D_[i%len(D_)]];f=list(dict.fromkeys(f))
            if len(f)>2:bm.faces.new(f)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();o=bpy.data.objects.new('x',me);S.collection.objects.link(o);o.location=P(x,y,z)
    for p in me.polygons:p.use_smooth=True
    e=o.modifiers.new('e','EDGE_SPLIT');e.split_angle=.7;return gan(o,m,nhom)
def to_(x,y,z,m,r=.075,cao=.07,nhom='do'):return xoay([(0,0),(r*.45,0),(r*.5,.008),(r*.85,cao*.55),(r,cao),(r*.95,cao),(r*.8,cao*.55),(r*.4,.016),(0,.014)],x,y,z,m,nhom)
def dia(x,y,z,n,m,r=.12,nhom='do'):[xoay([(0,0),(r*.55,0),(r,.018),(r,.022),(r*.55,.006),(0,.006)],x,y+i*.009,z,m,nhom) for i in range(n)]
def ly(x,y,z,m,cao=.1,r=.038,nhom='do'):return xoay([(0,0),(r*.8,0),(r,cao),(r*.94,cao),(r*.74,.006),(0,.006)],x,y,z,m,nhom)
def tach(x,y,z,m,q=0,nhom='do'):
    ly(x,y,z,m,.08,.04,nhom);u=lambda r,k:(x+r*math.cos(q),y+k,z+r*math.sin(q));ong([u(.036,.064),u(.066,.066),u(.07,.036),u(.034,.018)],.0045,m,nhom)
def lo(x,y,z,m,nap,r=.04,cao=.13,nhom='do'):   # hũ thuỷ tinh hoặc sứ có nắp gỗ
    xoay([(0,0),(r*.95,0),(r,.006),(r,cao),(r*.9,cao+.004),(0,cao+.004)],x,y,z,m,nhom);xoay([(0,0),(r*.93,0),(r*.95,.004),(r*.95,.018),(r*.9,.022),(0,.022)],x,y+cao+.004,z,nap,nhom)
def chai(x,y,z,m,nap,r=.032,cao=.15,bom=1,nhom='do'):   # chai sữa tắm có vòi bơm
    xoay([(0,0),(r*.96,0),(r,.005),(r,cao*.78),(r*.86,cao*.9),(r*.38,cao*.97),(r*.38,cao*1.03),(0,cao*1.03)],x,y,z,m,nhom);B0=y+cao*1.03;xoay([(0,0),(r*.46,0),(r*.46,.016),(0,.018)],x,B0,z,nap,nhom)
    if bom:xoay([(0,0),(.0045,0),(.0045,.03),(.011,.03),(.011,.042),(0,.043)],x,B0+.015,z,nap,nhom);ong([(x,B0+.052,z),(x+.018,B0+.054,z+.01),(x+.036,B0+.046,z+.02)],.0045,nap,nhom)
    if m is NAU:xoay([(r*1.01,0),(r*1.01,cao*.34)],x,y+cao*.24,z,GIAY,nhom)
def ruou(x,y,z,m,nhom='do'):xoay([(0,0),(.036,0),(.038,.006),(.038,.19),(.03,.222),(.014,.245),(.013,.30),(.015,.302),(.015,.312),(0,.312)],x,y,z,m,nhom)
def cuon(x,y,z,dai,m,truc='x',r=.05,nhom='do'):   # khăn cuộn: dải vải xoắn ốc
    cu=bpy.data.curves.new('k','CURVE');cu.dimensions='2D';cu.fill_mode='NONE';cu.extrude=dai/2-.006;cu.bevel_depth=.006;cu.bevel_resolution=3;s=cu.splines.new('POLY');n=130;s.points.add(n-1)
    for i in range(n):t=i/(n-1);a=t*2*math.pi*3.4+1.2;q=.006+(r-.012)*t;s.points[i].co=(q*math.cos(a),q*math.sin(a),0,1)
    o=bpy.data.objects.new('k',cu);S.collection.objects.link(o);o.location=P(x,y+r,z);o.rotation_euler=(0,math.pi/2,0) if truc=='x' else (math.pi/2,0,0);return gan(o,m,nhom)
def gap(x,y,z,dx,dz,n,ms,nhom='do'):   # chồng khăn gấp
    for i in range(n):hop(dx,.034,dz,x+.004*(i%2),y+i*.035,z,ms[i%len(ms)],0,.015,nhom)
def thot(x,y,cao,r,m,nghi,nhom='tren'):   # thớt dựng vào tường z0
    o=hop(r,cao,.018,x,y,.045,m,0,.008,nhom);o.rotation_euler=(-nghi,0,0);return o
def den_tuong(t,a,y):   # đèn hắt cạnh gương
    x,z=V(t,a,.012);B(t,a,y-.05,0,.05,.1,.014,KIM);x,z=V(t,a,.075);o=V(t,a,.012);ong([(o[0],y,o[1]),((o[0]+x)/2,y,(o[1]+z)/2),(x,y,z)],.006,KIM);tru(.03,.012,x,y-.006,z,KIM);tru(.04,.2,x,y+.006,z,CHAO,.04);tru(.041,.01,x,y+.2,z,KIM)
if ph=='bep':
    nh='tren';Y0=1.5;CAO=.74;S_=.33
    # tủ trên, kệ mở, máy hút mùi: chừa khoảng tường giữa mặt bếp và tủ để thấy gạch
    n=2;tutreo('z0',.005,.93,Y0,CAO,S_,n)
    def mo(a0,a1):
        for k in(0,.36):ke('z0',a0,a1,Y0+k,.27)
        return Y0+.032,Y0+.392
    if KC!='phang':
        y1,y2=mo(.95,1.42);dia(1.08,y1,.14,5,SU,.1);to_(1.29,y1,.14,SUM);to_(1.29,y1+.028,.14,SUM);lo(1.05,y2,.13,SU,GOV);lo(1.16,y2,.13,SUM,GOV,.036,.1);tach(1.32,y2,.13,SU,.5)
    else:tutreo('z0',.932,1.42,Y0,CAO,S_,1)
    y1,y2=mo(2.25,2.67);[ly(2.33+.09*i,y1,.12+.04*(i%2),KINH) for i in range(3)];lo(2.59,y1,.13,SUM,GOV,.036,.11);sach(2.38,y2,.13,3,.1);mau('potted_plant_04',2.58,y2,.13,.2)
    B('z0',.47,Y0-.012,S_-.05,.9,.01,.016,LED);B('z0',2.46,Y0-.01,.2,.38,.008,.014,LED)
    HM=INOX if c in('modern','scandinavian') else KIM if c in('luxury','tancodien') else TOI
    if c in('modern','luxury','scandinavian'):B('z0',1.83,1.56,0,.72,.05,.48,HM);B('z0',1.83,1.57,.481,.7,.022,.004,TOI);B('z0',1.83,1.61,0,.28,1.09,.27,HM if c!='luxury' else CANH)
    else:   # máy hút mùi vỏ tủ cổ điển, thân thuôn
        o=hop(.76,.6,.5,1.83,1.64,.25,CANH,0,.003);
        for v in o.data.vertices:
            if v.co.z>0:v.co.x*=.5;v.co.y=.25-(.25-v.co.y)*.56 if True else 0
        B('z0',1.83,1.56,0,.8,.085,.53,CANH);B('z0',1.83,1.635,0,.81,.014,.538,KIM);B('z0',1.83,2.22,0,.4,.48,.3,CANH);B('z0',1.83,1.552,.06,.6,.01,.36,INOX)
    # trên mặt bếp: thớt, ấm nước, hũ gia vị, ống đồ nấu
    GS=van_go('gs',h('b98a56'));thot(.62,CAO_BEP,.36,.24,GS,.1);thot(.76,CAO_BEP,.28,.2,GOV,.13).location.y-=.03
    xoay([(0,0),(.08,0),(.084,.01),(.075,.1),(.052,.165),(.05,.172),(.012,.186),(.012,.2),(.016,.21),(0,.216)],.3,CAO_BEP,.3,SUM if c!='modern' else INOX,nh);ong([(.225,.96+.09,.3),(.17,.96+.08,.3),(.17,.96,.3),(.22,.945,.3)],.009,GOV if c!='modern' else TOI,nh);ong([(.36,.97,.32),(.4,1.0,.335),(.425,1.05,.345)],.012,SUM if c!='modern' else INOX,nh)
    for i,(r,k) in enumerate(((.045,.15),(.042,.12),(.038,.09))):lo(.5+.1*i,CAO_BEP,.2,SU if i%2==0 else SUM,GS,r,k,nh)
    # tủ lạnh hai cánh
    TM=chat('tulanh',TL,.3 if KTL else .35,KTL);a0,a1=.74,1.56;t='x1';B(t,1.15,.02,0,.82,1.8,.6,TM,.006);
    for s in(-1,1):B(t,1.15+s*.205,.66,.602,.404,1.155,.05,TM,.01);B(t,1.15+s*.03,.8,.68,.014,.8,.014,TAY if c!='modern' else INOX);[B(t,1.15+s*.03,y,.65,.012,.012,.035,TAY if c!='modern' else INOX,.001) for y in(.84,1.55)]
    for y in(.06,.36):B(t,1.15,y,.602,.812,.29,.05,TM,.01);B(t,1.15,y+.24,.68,.6,.014,.014,TAY if c!='modern' else INOX);[B(t,1.15+s*.27,y+.241,.65,.012,.012,.035,TAY if c!='modern' else INOX,.001) for s in(-1,1)]
    B(t,1.355,1.18,.653,.13,.26,.003,TOI,.001);B(t,1.355,1.36,.6555,.09,.05,.002,chat('mh',(.35,.55,.7),.4,phat=.5),.0005)
    # tủ thấp pha cà phê và kệ dài trên tường phải
    b0,b1=1.9,3.2;B(t,2.55,.09,0,1.3,.69,.34,THUNG if KC!='go' else CANH);B(t,2.55,0,.03,1.24,.09,.27,TOI)
    for i in range(3):w=1.3/3;canh(t,1.9+w*(i+.5),.60,.34,w,.18,0,None,0);canh(t,1.9+w*(i+.5),.09,.34,w,.505,1 if i==0 else -1)
    B(t,2.55,.78,0,1.33,.03,.38,MAT if c not in('heritage','indochine') else SU);y=.81
    x,z=V(t,2.12,.19);hop(.2,.05,.2,x,y,z,TOI,0,.012);hop(.09,.3,.2,x+.055,y,z,INOX if c=='modern' else TM,0,.014);hop(.2,.09,.2,x,y+.23,z,INOX if c=='modern' else TM,0,.014);xoay([(0,0),(.02,0),(.02,.03),(0,.03)],x-.045,y+.2,z,TOI);tach(x-.045,y+.05,z,SU,2.2);hop(.055,.012,.1,x-.07,y+.32,z,TOI,0,.003)
    x,z=V(t,2.42,.18);[tach(x+.03*(-1)**i,y,z+.1*i,SU if i%2 else SUM,1.8+i) for i in range(3)];mau('ceramic_vase_02',*[(V(t,2.98,.18)[k//2] if k!=1 else y) for k in(0,1,2)],.26)
    x,z=V(t,2.8,.17);lo(x,y,z,KINH if 0 else SU,GS,.045,.14)
    y=ke(t,1.95,3.15,1.52,.2);x,_=V(t,0,.1)
    for i in range(3):ruou(x,y,2.06+.1*i,TOI if i!=1 else NAU)
    [ly(x-.02*(i%2),y,2.42+.085*i,KINH,.12,.036) for i in range(3)];dia(x,y,2.8,6,SU,.095);to_(x,y+.055,2.8,SUM,.07,.06);mau('potted_plant_04',x,y,3.02,.24)
    for z in(2.12,2.98):B(t,z,1.49,0,.02,.03,.17,KIM)
if ph=='tam':
    # kệ trên bồn cầu
    y=ke('z0',.56,1.52,1.62,.17);[cuon(.70+.105*i,y,.09,.15,KB if i!=1 else KA,'z',.05) for i in range(3)];cuon(.7525,y+.086,.09,.15,KB,'z',.05)
    mau('potted_plant_04',1.08,y,.085,.24);lo(1.24,y,.085,SU,GOV,.036,.08);chai(1.345,y,.085,NAU,TOI,.028,.13);chai(1.43,y,.08,SUM,KIM,.026,.11,0)
    # thùng rác, thảm chân
    tru(.1,.27,.52,0,.2,INOX if c=='modern' else TOI if c!='scandinavian' else SU);tru(.102,.03,.52,.27,.2,KIM if c!='scandinavian' else GOV)
    x0,z0,dx,dz=.84,1.5,.5,.85;tham(x0,z0,dx,dz)
    # kệ treo tường phải: khăn gấp, chai lọ, bình
    t='x1';x=R[0]-.095
    y=ke(t,1.55,2.6,1.28,.19);gap(x,y,1.72,.17,.26,4,(KB,KA));[chai(x-.01*(i%2),y,1.95+.085*i,(NAU,SU,NAU)[i],TOI if c in('modern','scandinavian') else KIM,.031,.15) for i in range(3)];mau('wicker_basket_01',x,y,2.42,.09)
    y=ke(t,1.55,2.6,1.72,.19);mau('potted_plant_04',x,y,1.7,.26);lo(x,y,1.9,SU,GOV,.04,.1);lo(x,y,2.0,SUM,GOV,.036,.075);[cuon(x,y,2.22+.105*i,.17,KB if i else KA,'x',.05) for i in range(3)]
    for yy in(1.25,1.69):[B(t,z,yy,0,.02,.03,.16,KIM) for z in(1.7,2.45)]
    # tủ cột treo cạnh bồn rửa, giỏ đồ bên dưới
    t='x0';B(t,2.44,.62,0,.38,1.3,.26,THUNG if KC!='go' else CANH);canh(t,2.44,.62,.26,.38,.6,-1,None,2);canh(t,2.44,1.225,.26,.38,.695,-1,None,2);B(t,2.44,1.92,0,.40,.02,.3,MAT if c not in('heritage','indochine') else GOV)
    mau('wicker_basket_02',.24,0,2.45,.36,chon='base');[den_tuong(t,a,1.52) for a in(.9,2.03)]
