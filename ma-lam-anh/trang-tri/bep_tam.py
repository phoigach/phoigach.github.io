# Đồ cho bếp và phòng tắm: tủ trên, máy hút mùi, tủ lạnh, kệ treo, chai lọ, khăn. Toạ độ (a dọc tường, y, d ra khỏi tường)
import bmesh
CAO_BEP=.9;CT,KC,TL,KTL,KH=TU[c];PHA,TREN,CUA,KTAM,BINH,CAY=BAY[c];CU=c in('sangam','marblekim')   # CU: phòng đã có sẵn tủ trên, tủ lạnh, hốc kệ
if ph=='tam':   # phòng tắm đèn gần, sáng hơn bếp: màu tủ đậm hơn để không lóa; Indochine theo màu gỗ của tủ bồn rửa
    CT=ST['go'] if c=='indochine' else tuple(v*(.72 if (KC=='khung' and c!='heritage') or c=='sangam' else 1) for v in CT);os.environ.setdefault('SANG','.95')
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
def luoi(f,nu,nv,m,day=.006,vong=False):   # mặt vải: f(u,v) -> (x,y,z), u và v từ 0 tới 1
    V_=[tuple(P(*f(i/nu,j/nv))) for j in range(nv+1) for i in range(nu+1)];F=[(q,q+1,q+nu+2,q+nu+1) for j in range(nv) for i in range(nu) for q in(j*(nu+1)+i,)]
    me=bpy.data.meshes.new('v');me.from_pydata(V_,[],F);o=bpy.data.objects.new('v',me);S.collection.objects.link(o)
    for p in me.polygons:p.use_smooth=True
    b=o.modifiers.new('s','SOLIDIFY');b.thickness=day;b.offset=0;b=o.modifiers.new('b','SUBSURF');b.levels=b.render_levels=1;return gan(o,m,'do')
def khan_phang(t,a,y,d,rong,dai,m,vien=None):   # khăn gấp phẳng vắt qua thanh ngang ở (y, d): mặt trước dài, mặt sau ngắn
    r=.014;L1,L2=dai,dai*.72;tong=L1+L2+math.pi*r
    def f(u,v):
        s_=v*tong;w=.0035*math.sin(u*9+1+v*2)*min(1,abs(s_-L1)/.1)*min(1,max(0,(L1-s_ if s_>L1 else s_-.1)/.08) if s_<L1 else 1)
        if s_<L1:k=L1-s_;yy,dd=y-k,d+r+.004*k/L1+w
        elif s_<L1+math.pi*r:q=(s_-L1)/r;yy,dd=y+r*math.sin(q),d+r*math.cos(q)
        else:yy,dd=y-(s_-L1-math.pi*r),d-r+w*.4
        x,z=V(t,a+(u-.5)*rong*(1+.012*math.sin(v*11)),dd);return x,yy,z
    luoi(f,30,90,m,.011)
    if vien:   # hai sọc dệt gần mép dưới
        for k in(.05,.075):B(t,a,y-dai+k,d+r+.0095,rong*.985,.009,.003,vien,.001)
def thanh(t,a,y,rong,d=.07):   # thanh treo khăn
    p=lambda s_,dd:(V(t,a+s_,dd)[0],y,V(t,a+s_,dd)[1]);q=rong/2;tk=INOX if c=='modern' else KIM
    ong([p(-q,d),p(0,d),p(q,d)],.008,tk);[(ong([p(s_*(q-.012),0),p(s_*(q-.012),d*.5),p(s_*(q-.012),d)],.007,tk),B(t,a+s_*(q-.012),y-.02,0,.04,.04,.008,tk)) for s_ in(-1,1)]
def ao_choang(t,a,y,m,mc):   # áo choàng tắm treo móc: thân, cổ choàng, tay áo, đai lưng
    H=.98;W=lambda k:np.interp(k,(0,.03,.09,.16,.40,.47,.75,1),(.035,.06,.125,.15,.122,.118,.142,.155));T=lambda k:np.interp(k,(0,.1,.3,.45,.7,1),(.02,.045,.062,.05,.06,.062))
    def than(u,k,them=0):   # điểm trên mặt trước thân áo: u từ -1 tới 1
        nep=.006*math.sin(u*7.5+1.1)*min(1,max(0,k-.1)*2)+.004*math.sin(u*15+k*5)*max(0,k-.35);dd=.022+T(k)*math.sqrt(max(0,1-(u*.97)**2))+nep+them
        yy=y-H*k-.045*abs(u)*max(0,1-k*4)+(.006*math.sin(u*6) if k>.9 else 0);x,z=V(t,a+u*W(k),dd);return x,yy,z
    luoi(lambda u,v:than(2*u-1,v),64,90,m,.007)
    for s_ in(-1,1):   # tay áo buông hai bên
        def tay(u,v):
            q=u*2*math.pi;r=np.interp(v,(0,.12,.6,1),(.030,.046,.043,.052));lx=s_*np.interp(v,(0,.15,.5,1),(.105,.152,.178,.186));ld=.045+.012*v;g=1+.05*math.sin(v*26+q)+.03*math.sin(v*41)
            x,z=V(t,a+lx+r*.92*g*math.cos(q),ld+r*.62*g*math.sin(q));return x,y-.075-.54*v+.01*math.cos(q)*s_,z
        luoi(tay,28,60,m,.006);luoi(lambda u,v:tuple(np.array(tay(u,.88+.12*v))+np.array((0,0,0)))if False else tay2(tay,u,v,t,a+s_*.186),28,8,mc,.007)
    for s_ in(-1,1):   # cổ choàng bắt chéo xuống đai
        def co(u,v):
            k=.004+.43*v;tam=s_*np.interp(v,(0,.25,1),(.62,.40,.02))*1.0;rg=np.interp(v,(0,.2,.8,1),(.30,.34,.30,.18));return than(max(-1,min(1,tam+(u-.5)*rg)),k,.010+(.004 if s_>0 else 0)+.004*math.sin(u*math.pi))
        luoi(co,14,50,mc,.009)
    luoi(lambda u,v:than((2*u-1)*1.0,.425+.042*v,.009),60,6,mc,.007)
    x,z=V(t,a+.012,.022+.05+.018);hop(.05,.045,.03,x,y-H*.468,z,mc,0,.012)
    for s_,L_ in((-1,.27),(1,.22)):
        luoi(lambda u,v:(lambda q:(q[0],y-H*.455-L_*v,q[1]))(V(t,a+.012+s_*(.012+.03*v)+(u-.5)*.036,.022+.052+.02+.008*math.sin(v*5+s_))),8,30,mc,.006)
def tay2(tay,u,v,t,am):   # cổ tay áo gấp ngược, rộng hơn tay áo một chút
    p=tay(u,.88+.12*v);cx,cz=V(t,am,.057);return cx+(p[0]-cx)*1.07,p[1],cz+(p[2]-cz)*1.07
def non_la(t,a,y):   # nón lá treo tường
    r=.2;m=chat('la_non',h('cdb98c'),.95);N=m.node_tree.nodes;L=m.node_tree.links   # sọc lá chạy từ chóp ra vành
    k=N.new('ShaderNodeTexCoord');g=N.new('ShaderNodeTexGradient');g.gradient_type='RADIAL';q_=N.new('ShaderNodeMath');q_.operation='MULTIPLY';q_.inputs[1].default_value=46;n_=N.new('ShaderNodeTexNoise');n_.noise_dimensions='1D';n_.inputs['Scale'].default_value=1;r_=N.new('ShaderNodeMix');r_.data_type='RGBA';r_.inputs[6].default_value=(*h('a98f5c'),1);r_.inputs[7].default_value=(*h('eadcb4'),1)
    L.new(k.outputs['Object'],g.inputs[0]);L.new(g.outputs[0],q_.inputs[0]);L.new(q_.outputs[0],n_.inputs['W']);L.new(n_.outputs[0],r_.inputs[0]);L.new(r_.outputs[2],N['Principled BSDF'].inputs['Base Color']);N['Principled BSDF'].inputs['Specular IOR Level'].default_value=.15
    o=xoay([(r*q,(1-q)*.15) for q in(1,.9,.75,.6,.45,.3,.15,.05,.0)],0,0,0,m,seg=96);bv=o.modifiers.new('s','SOLIDIFY');bv.thickness=.003;vn=chat('vanh',h('bfa873'),.9)
    v=[xoay([(r*q-.0008,(1-q)*.15+.0008),(r*q+.0008,(1-q)*.15+.0022),(r*q+.0018,(1-q)*.15-.0004),(r*q-.0008,(1-q)*.15+.0008)],0,0,0,vn,seg=96) for q in[.99-.062*i for i in range(15)]]
    for k in[o]+v:x,z=V(t,a,.02);k.rotation_euler=(-math.pi/2,0,0);k.location=P(x,y,z)
def cong_tac(t,a,y):B(t,a,y,0,.075,.12,.009,SU,.004);[B(t,a+s*.017,y+.03,.009,.03,.06,.004,SU,.002) for s in(-1,1)]
def tuong_phai():   # tủ thấp pha cà phê, pha trà và đồ treo trên tường phải của bếp
    t='x1';b0,b1=(1.3 if CU else 1.9),3.2;g=(b0+b1)/2;n=4 if CU else 3;w=(b1-b0)/n;B(t,g,.09,0,b1-b0,.69,.34,THUNG if KC!='go' else CANH);B(t,g,0,.03,b1-b0-.06,.09,.27,TOI)
    for i in range(n):canh(t,b0+w*(i+.5),.60,.34,w,.18,0,None,0);canh(t,b0+w*(i+.5),.09,.34,w,.505,1 if i%2==0 else -1)
    B(t,g,.78,0,b1-b0+.03,.03,.38,MAT if c not in('heritage','indochine') else SU);y=.81;VX=V(t,0,.18)[0]
    if PHA=='caphe':
        x,z=V(t,b0+.22,.19);M_=chat('may',TL,.3,KTL) if c not in('sangam','marblekim') else TOI;hop(.2,.05,.2,x,y,z,TOI,0,.012);hop(.09,.3,.2,x+.055,y,z,INOX if c=='modern' else M_,0,.014);hop(.2,.09,.2,x,y+.23,z,INOX if c=='modern' else M_,0,.014);xoay([(0,0),(.02,0),(.02,.03),(0,.03)],x-.045,y+.2,z,TOI);tach(x-.045,y+.05,z,SU,2.2);hop(.055,.012,.1,x-.07,y+.32,z,TOI,0,.003)
        for i in range(3):tach(VX+.03*(-1)**i,y,b0+.52+.1*i,SU if i%2 else SUM,1.8+i)
        lo(VX,y,g+.25,SU,GS,.045,.14)
    else:
        mau('tea_set_01',VX,y,b0+.48,None,math.pi/2)
    mau(BINH,VX,y,3.02,.34 if 'brass' in BINH else .28)
    X=V(t,0,.1)[0]
    def ke_(a0,a1,yy):
        for z in(a0+.17,a1-.17):B(t,z,yy-.03,0,.02,.03,.17,KIM)
        return ke(t,a0,a1,yy,.2)
    if TREN=='ke1':
        y=ke_(1.95,3.15,1.52)
        if c=='modern':
            for i in range(3):ruou(X,y,2.06+.1*i,TOI if i!=1 else NAU)
        else:
            for i,(r,k) in enumerate(((.055,.17),(.05,.13),(.055,.16))):lo(X,y,2.06+.125*i,(SU,SUM,SU)[i],GS,r,k)
        for i in range(3):ly(X-.02*(i%2),y,2.46+.085*i,KINH,.12,.036)
        dia(X,y,2.81,6,SU,.095);to_(X,y+.055,2.81,SUM,.07,.06);mau(CAY,X,y,3.03,.24)
    elif TREN=='ke2':   # hai kệ ngắn so le
        z=g-.3;y=ke_(z-.4,z+.4,1.42);[lo(X,y,z-.28+.12*i,(SU,SUM)[i%2],GS,.05,.15-.03*i) for i in range(3)];dia(X,y,z+.22,6,SU,.1);to_(X,y+.055,z+.22,SUM,.075,.065)
        z=g+.3;y=ke_(z-.35,z+.35,1.8);sach(X,y,z-.18,4,1.45);mau(CAY,X,y,z+.2,.25)
    else:   # tranh khổ lớn
        for i,z in enumerate((g-.36,g+.36)):tranh(0,R[0],z,1.56,.6,.8,1+i,-1)
def ben_cua():   # mảng tường cạnh cửa ra vào
    t='z1'
    if ph=='bep':
        # kệ đứng ba tầng và đồng hồ, hoặc bàn cao đặt bình và tranh; công tắc
        if not CU or c=='marblekim':cong_tac(t,2.92,1.2)
        if CUA=='ban':
            x,z=V(t,2.5,.22);mau('side_table_tall_01',x,0,z,.78);mau(BINH if BINH!='antique_ceramic_vase_01' else 'ceramic_vase_01',x,.78,z,.42);[tranh(2,R[2],q,1.78,.36,.48,3+i,-1) for i,q in enumerate((2.29,2.71))];return
        a0,a1,D_=2.2,2.82,.3;K=[.1,.46,.84]
        for a in(a0,a1):
            for d in(.015,D_-.015):B(t,a,0,d-.009,.018,1.12,.018,KIM)
            for y in(.06,1.1):B(t,a,y,.012,.014,.014,D_-.024,KIM)
        for y in K:B(t,(a0+a1)/2,y,0,a1-a0,.024,D_,GOV)
        Z=lambda a,d=.15:V(t,a,d);x,z=Z(2.36);mau('wicker_basket_01',x,K[0]+.024,z,.15);x,z=Z(2.66);[xoay([(0,0),(.1,0),(.112,.01),(.112,.1),(.118,.104),(.106,.104),(.104,.012),(0,.012)],x,K[0]+.024+.085*i,z,(SUM,SU)[i]) for i in range(2)]
        x,z=Z(2.35);dia(x,K[1]+.024,z,7,SU,.11);to_(x,K[1]+.09,z,SUM,.085,.075);x,z=Z(2.55);[ly(x+.02*(i%2),K[1]+.024,z-.05+.09*i,SUM if i else SU,.11,.036) for i in range(2)];x,z=Z(2.71);lo(x,K[1]+.024,z,SU,GOV,.05,.17)
        x,z=Z(2.36);mau(CAY,x,K[2]+.024,z,.3);x,z=Z(2.62);y=sach(x,K[2]+.024,z,4,.15);to_(x,y,z,KIM if c not in('modern','scandinavian') else SUM,.07,.05)
        a,y=2.5,1.86;x,z=V(t,a,.02)
        def tron(r,d0,day,m):   # đĩa tròn áp tường
            tru(r,day,0,0,0,m,dinh=96);o=bpy.context.object;o.rotation_euler=(math.pi/2,0,0);x,z=V(t,a,d0+day/2);o.location=P(x,y,z);return o
        tron(.215,0,.03,GOV if ST['ban']=='go' else KIM);tron(.2,.03,.002,SU)
        for i in range(12):
            q=i*math.pi/6;L_=.03 if i%3==0 else .016;o=B(t,a+.175*math.sin(q),y+.175*math.cos(q)-L_/2,.032,.005,L_,.002,TOI,.0005);o.rotation_euler=(0,-q if True else q,0)
        for q,L_,w in((-.95,.1,.009),(1.05,.145,.006)):o=B(t,a+math.sin(q)*L_/2,y+math.cos(q)*L_/2-L_/2,.035,w,L_,.002,TOI,.0005);o.rotation_euler=(0,-q,0)
        tron(.01,.032,.008,KIM)
    else:
        # đồ treo cạnh cửa: áo choàng, khăn phẳng hoặc nón lá; cân sức khoẻ; công tắc
        K=TREO[c]
        if K!='vong':
            B(t,1.3,1.68,0,.56,.07,.02,GOV)
            for a in(1.1,1.3,1.5):
                p=lambda d,y:(V(t,a,d)[0],y,V(t,a,d)[1]);ong([p(.018,1.715),p(.06,1.712),p(.07,1.725),p(.072,1.75)],.006,KIM)
        if K=='ao':ao_choang(t,1.2,1.735,KB,KB if c in('sangam','scandinavian') else KA);thanh(t,1.5,1.52,.2,.05);khan_phang(t,1.5,1.52,.05,.15,.24,KA,KB)
        elif K=='non':non_la(t,1.17,1.56);thanh(t,1.5,1.52,.2,.05);khan_phang(t,1.5,1.52,.05,.15,.24,KA,KB)
        else:   # thanh dài: một khăn lớn, một khăn nhỏ gấp phẳng
            thanh(t,1.31,1.62,.6);khan_phang(t,1.18,1.62,.07,.27,.52,KB,KA);khan_phang(t,1.47,1.62,.07,.17,.3,KA,KB)
        x,z=1.32,2.92;hop(.3,.026,.3,x,.006,z,SU,.12,.012);hop(.07,.002,.035,x+.005,.0325,z-.1,TOI,.12,.0008);c!='sangam' and cong_tac(t,1.62,1.2)
CHI=os.environ.get('CHI_MOI')
GS=van_go('gs',h('b98a56'))
if ph=='bep' and not CHI and not CU:
    nh='tren';Y0=1.5;CAO=.8;S_=.33
    # tủ trên, kệ mở, máy hút mùi: chừa khoảng tường giữa mặt bếp và tủ để thấy gạch
    n=2;tutreo('z0',.005,.93,Y0,CAO,S_,n)
    def mo(a0,a1):
        for k in(0,.36):ke('z0',a0,a1,Y0+k,.27)
        return Y0+.032,Y0+.392
    if KC!='phang':
        y1,y2=mo(.95,1.42);dia(1.08,y1,.14,5,SU,.1);to_(1.29,y1,.14,SUM);to_(1.29,y1+.028,.14,SUM);lo(1.05,y2,.13,SU,GOV);lo(1.16,y2,.13,SUM,GOV,.036,.1);tach(1.32,y2,.13,SU,.5)
    else:tutreo('z0',.932,1.42,Y0,CAO,S_,1)
    if TREN=='tranh' or c=='modern':tutreo('z0',2.25,2.67,Y0,CAO,S_,1)
    else:
     y1,y2=mo(2.25,2.67);[ly(2.33+.09*i,y1,.12+.04*(i%2),KINH) for i in range(3)];lo(2.59,y1,.13,SUM,GOV,.036,.11);sach(2.38,y2,.13,3,.1);mau(CAY,2.58,y2,.13,.2)
    B('z0',.47,Y0-.012,S_-.05,.9,.01,.016,LED);B('z0',2.46,Y0-.012,S_-.05 if TREN=='tranh' or c=='modern' else .2,.38,.008,.014,LED)
    HM=INOX if c in('modern','scandinavian') else KIM if c in('luxury','tancodien') else TOI
    if c in('modern','luxury','scandinavian'):B('z0',1.83,1.56,0,.72,.05,.48,HM);B('z0',1.83,1.57,.481,.7,.022,.004,TOI);B('z0',1.83,1.61,0,.28,1.09,.27,HM if c!='luxury' else CANH)
    else:   # máy hút mùi vỏ tủ cổ điển, thân thuôn
        o=hop(.76,.6,.5,1.83,1.64,.25,CANH,0,.003);
        for v in o.data.vertices:
            if v.co.z>0:v.co.x*=.5;v.co.y=.25-(.25-v.co.y)*.56 if True else 0
        B('z0',1.83,1.56,0,.8,.085,.53,CANH);B('z0',1.83,1.635,0,.81,.014,.538,KIM);B('z0',1.83,2.22,0,.4,.48,.3,CANH);B('z0',1.83,1.552,.06,.6,.01,.36,INOX)
    # trên mặt bếp: thớt, ấm nước, hũ gia vị, ống đồ nấu
    thot(.62,CAO_BEP,.36,.24,GS,.1);thot(.76,CAO_BEP,.28,.2,GOV,.13).location.y-=.03
    xoay([(0,0),(.08,0),(.084,.01),(.075,.1),(.052,.165),(.05,.172),(.012,.186),(.012,.2),(.016,.21),(0,.216)],.3,CAO_BEP,.3,SUM if c!='modern' else INOX,nh);ong([(.225,.96+.09,.3),(.17,.96+.08,.3),(.17,.96,.3),(.22,.945,.3)],.009,GOV if c!='modern' else TOI,nh);ong([(.36,.97,.32),(.4,1.0,.335),(.425,1.05,.345)],.012,SUM if c!='modern' else INOX,nh)
    for i,(r,k) in enumerate(((.045,.15),(.042,.12),(.038,.09))):lo(.5+.1*i,CAO_BEP,.2,SU if i%2==0 else SUM,GS,r,k,nh)
    # tủ lạnh hai cánh, tủ phía trên
    t='x1';B(t,1.15,1.835,0,.86,.55,.6,THUNG if KC!='go' else CANH);[canh(t,1.15+q*.215,1.835,.6,.43,.55,-q) for q in(-1,1)]
    TM=chat('tulanh',TL,.3 if KTL else .35,KTL);a0,a1=.74,1.56;t='x1';B(t,1.15,.02,0,.82,1.8,.6,TM,.006);
    for s in(-1,1):B(t,1.15+s*.205,.66,.602,.404,1.155,.05,TM,.01);B(t,1.15+s*.03,.8,.68,.014,.8,.014,TAY if c!='modern' else INOX);[B(t,1.15+s*.03,y,.65,.012,.012,.035,TAY if c!='modern' else INOX,.001) for y in(.84,1.55)]
    for y in(.06,.36):B(t,1.15,y,.602,.812,.29,.05,TM,.01);B(t,1.15,y+.24,.68,.6,.014,.014,TAY if c!='modern' else INOX);[B(t,1.15+s*.27,y+.241,.65,.012,.012,.035,TAY if c!='modern' else INOX,.001) for s in(-1,1)]
    B(t,1.355,1.18,.653,.13,.26,.003,TOI,.001);B(t,1.355,1.36,.6555,.09,.05,.002,chat('mh',(.35,.55,.7),.4,phat=.5),.0005)
if ph=='tam' and not CHI:
    # kệ trên bồn cầu
    if not CU:
     y=ke('z0',.56,1.52,1.62,.17);[cuon(.70+.105*i,y,.09,.15,KB if i!=1 else KA,'z',.05) for i in range(3)];cuon(.7525,y+.086,.09,.15,KB,'z',.05)
     mau(CAY,1.08,y,.085,.24);lo(1.24,y,.085,SU,GOV,.036,.08);chai(1.345,y,.085,NAU,TOI,.028,.13);chai(1.43,y,.08,SUM,KIM,.026,.11,0)
    # thùng rác, thảm chân
    tru(.1,.27,.52,0,.2,INOX if c=='modern' else TOI if c!='scandinavian' else SU);tru(.102,.03,.52,.27,.2,KIM if c!='scandinavian' else GOV)
    x0,z0,dx,dz=.84,1.5,.5,.85;tham(x0,z0,dx,dz)
    # kệ treo tường phải: khăn gấp, chai lọ, bình
    t='x1';x=R[0]-.095
    if KTAM=='ke':
        y=ke(t,1.55,2.6,1.28,.19);gap(x,y,1.72,.17,.26,4,(KB,KA));[chai(x-.01*(i%2),y,1.95+.085*i,(NAU,SU,NAU)[i],TOI if c in('modern','scandinavian') else KIM,.031,.15) for i in range(3)];mau('wicker_basket_01',x,y,2.42,.09)
        y=ke(t,1.55,2.6,1.72,.19);mau(CAY,x,y,1.7,.26);lo(x,y,1.9,SU,GOV,.04,.1);lo(x,y,2.0,SUM,GOV,.036,.075);[cuon(x,y,2.22+.105*i,.17,KB if i else KA,'x',.05) for i in range(3)]
        for yy in(1.25,1.69):[B(t,z,yy,0,.02,.03,.16,KIM) for z in(1.7,2.45)]
    else:   # tủ treo hai cánh, kệ thấp bên dưới
        tutreo(t,1.68,2.48,1.42,.66,.17,2);y=ke(t,1.6,2.56,1.12,.19)
        for i in range(3):chai(x,y,1.72+.085*i,(SU,NAU,SU)[i],KIM,.031,.15)
        mau(BINH if 'brass' not in BINH else 'ceramic_vase_01',x,y,2.02,.2);gap(x,y,2.36,.17,.26,4,(KB,KA))
        for z in(1.75,2.41):B(t,z,1.09,0,.02,.03,.16,KIM)
    # tủ cột treo cạnh bồn rửa, giỏ đồ bên dưới
    t='x0';B(t,2.44,.62,0,.38,1.3,.26,THUNG if KC!='go' else CANH);canh(t,2.44,.62,.26,.38,.6,-1,None,2);canh(t,2.44,1.225,.26,.38,.695,-1,None,2);B(t,2.44,1.92,0,.40,.02,.3,MAT if c not in('heritage','indochine') else GOV)
    mau('wicker_basket_02',.24,0,2.45,.36,chon='base');[den_tuong(t,a,1.52) for a in(.9,2.03) if not CU]
if ph=='bep':tuong_phai()
ben_cua()
