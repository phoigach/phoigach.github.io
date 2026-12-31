# Nhà vườn mái Thái (m16) dựng bằng Blender, đơn vị mét. x sang phải, y vào trong nhà (0 = mặt tường trước), z lên. Sân ở y < 0.
# Cây, chậu, bầu trời: Poly Haven (CC0), tải vào thư mục PH bằng tai.py. Gạch lấy đúng ảnh mặt gạch của app.
import bpy, bmesh, math, random, os
from mathutils import Vector, Matrix
HERE = os.path.dirname(os.path.abspath(__file__)); APP = os.environ.get('APP') or os.path.join(HERE, '..', '..'); PH = os.environ.get('PH', 'D:/pg-net/ren/ph')
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; R = random.Random(7)
F, ZE = .45, 3.80          # cốt nền nhà, cao độ diềm mái
NX, NY = 6.2, 9.0          # nửa rộng nhà, sâu nhà
SX, SY0, SY1 = 8.6, -15.5, 3.5   # sân: nửa rộng tới mép bồn hoa, tường rào sau bồn
TX = 10.0                  # tường rào
PX, PY = 2.35, -2.45       # hiên

# ---------- vật liệu ----------
def nt(ten):
    m = bpy.data.materials.new(ten); m.use_nodes = True; t = m.node_tree
    return m, t.nodes, t.links, next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED')
def nut(N, loai, **k):
    n = N.new('ShaderNode' + loai)
    for a, v in k.items():
        if a[0] == '_': n.inputs[a[1:].replace('_', ' ')].default_value = v
        else: setattr(n, a, v)
    return n
def nhieu(N, L, s, det=6, rough=.55, co=None):
    n = nut(N, 'TexNoise', _Scale=s, _Detail=det, _Roughness=rough); c = co or nut(N, 'TexCoord').outputs['Object']; L.new(c, n.inputs['Vector']); return n.outputs[0]
def mat(ten, mau, ro=.5, kim=0, coat=0, bump=0, bs=60, bd=.002, loang=0, ls=1.2):
    m, N, L, b = nt(ten); b.inputs['Base Color'].default_value = (*mau, 1); b.inputs['Roughness'].default_value = ro; b.inputs['Metallic'].default_value = kim; b.inputs['Coat Weight'].default_value = coat
    if loang:   # mảng đậm nhạt rất nhẹ do nắng mưa
        r = nut(N, 'MapRange', _From_Min=.3, _From_Max=.7, _To_Min=1 - loang, _To_Max=1 + loang * .3); L.new(nhieu(N, L, ls, 8), r.inputs[0])
        x = nut(N, 'Mix', data_type='RGBA', blend_type='MULTIPLY'); x.inputs[0].default_value = 1; x.inputs[6].default_value = (*mau, 1); L.new(r.outputs[0], x.inputs[7]); L.new(x.outputs[2], b.inputs['Base Color'])
    if bump:
        u = nut(N, 'Bump', _Strength=bump, _Distance=bd); L.new(nhieu(N, L, bs, 5), u.inputs['Height']); L.new(u.outputs[0], b.inputs['Normal'])
    return m
def anhGach(ds, dung=True):  # xếp các mặt gạch của một mã thành một ảnh dài: mỗi mặt một ô vuông góc 600x300 (dài nằm ngang)
    import numpy as np
    from PIL import Image
    ra = '/tmp/w/at-' + ds[0].split('.')[0] + '.png'
    W, H = 900, 450; A = Image.new('RGB', (W, H * len(ds)))
    for i, f in enumerate(ds):
        im = Image.open(f'{APP}/anh-gach/{f}').convert('RGB')
        if im.size[1] > im.size[0]: im = im.rotate(90, expand=True)
        w, h = im.size; k = 3; A.paste(im.crop((k, k, w - k, h - k)).resize((W, H), Image.LANCZOS), (0, H * i))
    A.save(ra); a = np.asarray(A, float).reshape(-1, 3) / 255; tb = np.where(a > .04045, ((a + .055) / 1.055) ** 2.4, a / 12.92).mean(0)
    return bpy.data.images.load(ra), len(ds), tb
def gach(ten, ds, ro=.30, nham=.09, bump=.25, coat=0, vet=.05):
    # Mặt gạch thật: vân lấy từ ảnh, độ nhám đổi nhẹ theo vân và vết nước, gờ rất nhỏ theo vân, mỗi viên sáng tối lệch chút
    im, n, tb = anhGach(ds); m, N, L, b = nt(ten); t = nut(N, 'TexImage', interpolation='Cubic'); t.image = im; uv = nut(N, 'UVMap', uv_map='vien'); L.new(uv.outputs[0], t.inputs[0])
    lech = nut(N, 'VertexColor', layer_name='lech'); x = nut(N, 'Mix', data_type='RGBA', blend_type='MULTIPLY'); x.inputs[0].default_value = 1; L.new(t.outputs[0], x.inputs[6]); L.new(lech.outputs[0], x.inputs[7])
    bui = nut(N, 'MapRange', _From_Min=.42, _From_Max=.72, _To_Min=1, _To_Max=1 - vet); L.new(nhieu(N, L, .55, 9, .62), bui.inputs[0]); y = nut(N, 'Mix', data_type='RGBA', blend_type='MULTIPLY'); y.inputs[0].default_value = 1; L.new(x.outputs[2], y.inputs[6]); L.new(bui.outputs[0], y.inputs[7]); L.new(y.outputs[2], b.inputs['Base Color'])
    g = nut(N, 'RGBToBW'); L.new(t.outputs[0], g.inputs[0]); a = nhieu(N, L, 1.1, 8, .6); r = nut(N, 'MapRange', _From_Min=.35, _From_Max=.68, _To_Min=ro - nham, _To_Max=ro + nham); L.new(a, r.inputs[0]); L.new(r.outputs[0], b.inputs['Roughness'])
    min_ = nhieu(N, L, 900, 2); h = nut(N, 'Math', operation='MULTIPLY_ADD'); L.new(min_, h.inputs[0]); h.inputs[1].default_value = .25; L.new(g.outputs[0], h.inputs[2])
    u = nut(N, 'Bump', _Strength=bump, _Distance=.0012); L.new(h.outputs[0], u.inputs['Height']); L.new(u.outputs[0], b.inputs['Normal']); b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .12
    m['n'] = n; return m
def go(ten, doc=2, a=(.115, .045, .022), z=(.23, .10, .05)):
    m, N, L, b = nt(ten); k = [1, 1, 1]; k[doc] = .04; mp = nut(N, 'Mapping'); mp.inputs['Scale'].default_value = k; L.new(nut(N, 'TexCoord').outputs['Object'], mp.inputs[0])
    n = nut(N, 'TexNoise', _Scale=70, _Detail=9, _Roughness=.62, _Distortion=.3); L.new(mp.outputs[0], n.inputs[0]); r = nut(N, 'ValToRGB'); e = r.color_ramp.elements; e[0].position = .34; e[1].position = .68; e[0].color = (*a, 1); e[1].color = (*z, 1)
    L.new(n.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .34; b.inputs['Coat Weight'].default_value = .25
    u = nut(N, 'Bump', _Strength=.25, _Distance=.0008); L.new(n.outputs[0], u.inputs['Height']); L.new(u.outputs[0], b.inputs['Normal']); return m
def ngoi(ten, mau):   # ngói tráng men: mỗi viên lệch màu nhẹ, men bóng vừa, bụi ở khe
    m, N, L, b = nt(ten); i = nut(N, 'NewGeometry').outputs['Random Per Island']; r = nut(N, 'MapRange', _To_Min=.80, _To_Max=1.12); L.new(i, r.inputs[0])
    n = nut(N, 'MapRange', _From_Min=.3, _From_Max=.75, _To_Min=1.05, _To_Max=.74); L.new(nhieu(N, L, 2.2, 9, .65), n.inputs[0]); q = nut(N, 'Math', operation='MULTIPLY'); L.new(r.outputs[0], q.inputs[0]); L.new(n.outputs[0], q.inputs[1])
    x = nut(N, 'Mix', data_type='RGBA', blend_type='MULTIPLY'); x.inputs[0].default_value = 1; x.inputs[6].default_value = (*mau, 1); L.new(q.outputs[0], x.inputs[7]); L.new(x.outputs[2], b.inputs['Base Color'])
    o = nut(N, 'MapRange', _To_Min=.24, _To_Max=.46); L.new(nhieu(N, L, 14, 6), o.inputs[0]); L.new(o.outputs[0], b.inputs['Roughness']); u = nut(N, 'Bump', _Strength=.18, _Distance=.001); L.new(nhieu(N, L, 160, 5), u.inputs['Height']); L.new(u.outputs[0], b.inputs['Normal']); return m

M = dict(
    tuong=mat('tuong', (.74, .66, .53), .82, bump=.35, bs=95, bd=.0012, loang=.07), trang=mat('trang', (.80, .79, .76), .6, bump=.2, bs=80, bd=.001, loang=.05),
    rao=mat('rao', (.72, .67, .58), .85, bump=.4, bs=80, bd=.0015, loang=.13, ls=.8), da=mat('da', (.40, .39, .37), .62, bump=.5, bs=140, bd=.002, loang=.22, ls=6),
    khung=mat('khung', (.055, .030, .018), .3, coat=.3), kim=mat('kim', (.75, .72, .66), .22, 1), den=mat('den', (.016, .016, .018), .38), chau=mat('chau', (.20, .20, .195), .55, bump=.5, bs=70, bd=.002, loang=.3, ls=5),
    ronDen=mat('ronDen', (.045, .040, .034), .8), ron=mat('ron', (.42, .41, .39), .9, bump=.5, bs=400, bd=.0008), dat=mat('dat', (.050, .032, .020), .95, bump=1, bs=45, bd=.02, loang=.4, ls=9), co=mat('co', (.045, .075, .018), .95, bump=1, bs=25, bd=.03, loang=.4, ls=4),
    viaHe=gach('viaHe', ['4040GECKO007-%d-c.webp' % i for i in (1, 2, 3)], ro=.6, bump=.4, vet=.12), duong=mat('duong', (.075, .075, .078), .9, bump=1, bs=180, bd=.004, loang=.25, ls=1), cot=gach('cot', ['1020ROCK014-%d-c.webp' % i for i in (1, 2, 3)], ro=.55, bump=.5),
    toi=mat('toi', (.10, .085, .07), .8), rem=mat('rem', (.72, .69, .63), .9), go=go('go'), ngoi=ngoi('ngoi', (.185, .042, .030)),
    sang=gach('sang', ['3060HOANGLIENSON006-%s-c.webp' % i for i in ('1', '2', '3', 'f1')]), dam=gach('dam', ['3060DATANLA002-%s-c.webp' % i for i in ('1', '2', '3', 'g1')]),
    bac=gach('bac', ['60120LANGBIANG007-%d.webp' % i for i in (1, 2, 3)], ro=.13, nham=.05, bump=.05, vet=.03), hien=gach('hien', ['60120STONE003-%s-c.webp' % i for i in ('1', '2', '3', 'f1')], ro=.13, nham=.05, bump=.05, vet=.03))
def kinhMat():
    m, N, L, b = nt('kinh'); N.clear(); t = nut(N, 'BsdfTransparent'); g = nut(N, 'BsdfGlossy'); g.inputs['Roughness'].default_value = .008; f = nut(N, 'Fresnel', _IOR=1.75); x = nut(N, 'MixShader'); o = nut(N, 'OutputMaterial'); t.inputs[0].default_value = (.62, .67, .66, 1)
    L.new(f.outputs[0], x.inputs[0]); L.new(t.outputs[0], x.inputs[1]); L.new(g.outputs[0], x.inputs[2]); L.new(x.outputs[0], o.inputs[0]); return m
M['kinh'] = kinhMat()
def phat(ten, mau, k):
    m, N, L, b = nt(ten); b.inputs['Base Color'].default_value = (0, 0, 0, 1); b.inputs['Emission Color'].default_value = (*mau, 1); b.inputs['Emission Strength'].default_value = k; return m
M['bong'] = phat('bong', (1, .72, .42), 14)

# ---------- hình ----------
def them(ten, V, Fa, m, tron=False):
    me = bpy.data.meshes.new(ten); me.from_pydata(V, [], Fa); me.update(); o = bpy.data.objects.new(ten, me); S.collection.objects.link(o); me.materials.append(M[m] if isinstance(m, str) else m)
    if tron: me.shade_smooth()
    return o
def hop(x, y, z, m, b=.004, ten='hop'):
    # nở ngẫu nhiên vài phần mười mm: hai mặt trùng nhau sẽ ra vệt đen
    x, y, z = ((min(p) - R.uniform(.0002, .0009), max(p) + R.uniform(.0002, .0009)) for p in (x, y, z))
    V = [(x[i], y[j], z[k]) for i in (0, 1) for j in (0, 1) for k in (0, 1)]; o = them(ten, V, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m)
    if b:
        q = o.modifiers.new('b', 'BEVEL'); q.width = b; q.segments = 3; q.limit_method = 'ANGLE'; o.data.shade_smooth(); w = o.modifiers.new('w', 'WEIGHTED_NORMAL')
    return o
def tien(ten, prof, m, tam, n=64, goc=0):  # khối tròn xoay (n nhỏ = lục giác...)
    V = []; Fa = []
    for r, z in prof: V += [(tam[0] + r * math.cos(goc + 2 * math.pi * i / n), tam[1] + r * math.sin(goc + 2 * math.pi * i / n), tam[2] + z) for i in range(n)]
    for k in range(len(prof) - 1): Fa += [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for i in range(n)]
    o = them(ten, V, Fa, m); 
    if n > 12: o.data.shade_smooth(); o.modifiers.new('s', 'EDGE_SPLIT').split_angle = .6
    return o
def khoet(o, x, y, z):  # khoét ô cửa
    c = hop(x, y, z, 'trang', 0, 'khoet'); q = o.modifiers.new('k', 'BOOLEAN'); q.object = c; q.operation = 'DIFFERENCE'; q.solver = 'EXACT'; c.hide_render = True; c.hide_viewport = True; c.display_type = 'WIRE'; return o
def phang(o, co, no, xoaNgoai=True):  # cắt lưới bằng mặt phẳng, bỏ phía pháp tuyến
    b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], plane_co=co, plane_no=no, clear_outer=xoaNgoai); b.to_mesh(o.data); b.free()

# ---------- lát gạch: từng viên là một khối riêng, nghiêng lệch rất nhỏ như thợ lát ----------
def latMat(ten, goc, U, V, bien, vien, chon, ron=.004, cao=.004, lechH=0, vat=.0012, nghieng=.0006, seed=1):
    """goc: điểm gốc; U, V: hướng đơn vị; bien=(u0,v0,u1,v1); vien=(dài, rộng) theo U, V; chon(i,j) -> tên vật liệu; lechH: hàng j dịch j*lechH viên"""
    if os.environ.get('PHANG') and ten not in ('hien', 'viaHe'):   # dựng lớp 360: mặt phẳng trơn, app tự lát từng viên lên
        goc, U, V = Vector(goc), Vector(U), Vector(V); N = U.cross(V); u0, v0, u1, v1 = bien; return them(ten, [tuple(goc + U * u + V * v + N * cao) for u, v in ((u0, v0), (u1, v0), (u1, v1), (u0, v1))], [(0, 1, 2, 3)], chon(0, 0))
    r = random.Random(seed); goc, U, V = Vector(goc), Vector(U), Vector(V); N = U.cross(V); a, b = vien; u0, v0, u1, v1 = bien; nhom = {}
    for j in range(math.floor(v0 / b) - 1, math.ceil(v1 / b) + 1):
        d = (j * lechH) % 2 if lechH else 0
        for i in range(math.floor(u0 / a) - 3, math.ceil(u1 / a) + 2):
            x0, x1, y0, y1 = (i + d) * a + ron / 2, (i + d + 1) * a - ron / 2, j * b + ron / 2, (j + 1) * b - ron / 2
            X0, X1, Y0, Y1 = max(x0, u0), min(x1, u1), max(y0, v0), min(y1, v1)
            if X1 - X0 < .006 or Y1 - Y0 < .006: continue
            nhom.setdefault(chon(i, j), []).append((x0, x1, y0, y1, X0, X1, Y0, Y1))
    for vl, ds in nhom.items():
        P = []; Fa = []; UV = []; C = []; n = M[vl]['n']; kq = 0
        for x0, x1, y0, y1, X0, X1, Y0, Y1 in ds:
            k = len(P); h = cao + r.uniform(-.0003, .0003); tx, ty = r.gauss(0, nghieng), r.gauss(0, nghieng); q = r.randrange(n * 4)
            while q % n == kq: q = r.randrange(n * 4)
            kq = q % n; dao, lat = q // n & 1, q // n >> 1; c = r.gauss(1, .022)
            def z(u, v): return h + (u - (X0 + X1) / 2) * tx + (v - (Y0 + Y1) / 2) * ty
            vong = [[(X0, Y0), (X1, Y0), (X1, Y1), (X0, Y1)], [(X0 + vat, Y0 + vat), (X1 - vat, Y0 + vat), (X1 - vat, Y1 - vat), (X0 + vat, Y1 - vat)]]
            for u, v in vong[0]: P.append(goc + U * u + V * v)
            for u, v in vong[0]: P.append(goc + U * u + V * v + N * (z(u, v) - vat * .8))
            for u, v in vong[1]: P.append(goc + U * u + V * v + N * z(u, v))
            def uv(p):
                s, t = (p[0] - x0) / (x1 - x0), (p[1] - y0) / (y1 - y0)
                if vien[0] < vien[1]: s, t = t, s
                if dao: s, t = 1 - s, 1 - t
                return (min(.999, max(.001, s)), (kq + min(.997, max(.003, t))) / n)
            f = [(8, 9, 10, 11)] + [(4 + e, 4 + (e + 1) % 4, 8 + (e + 1) % 4, 8 + e) for e in range(4)] + [(e, (e + 1) % 4, 4 + (e + 1) % 4, 4 + e) for e in range(4)]
            for g in f:
                Fa.append(tuple(k + w for w in g))
                for w in g: UV.append(uv((vong[1] if w > 7 else vong[0])[w % 4])); C.append((c, c, c * r.uniform(.995, 1.005), 1))
        o = them(f'{ten}-{vl}', [tuple(p) for p in P], Fa, vl); l = o.data.uv_layers.new(name='vien'); l.data.foreach_set('uv', [w for p in UV for w in p]); v = o.data.color_attributes.new('lech', 'FLOAT_COLOR', 'CORNER'); v.data.foreach_set('color', [w for p in C for w in p])
    q = [goc + U * u + V * v + N * (cao - .0016) for u, v in ((u0, v0), (u1, v0), (u1, v1), (u0, v1))]; them(ten + '-ron', [tuple(p) for p in q], [(0, 1, 2, 3)], 'ronDen' if 'bac' in nhom else 'ron')

KIEU = os.environ.get('KIEU', 'cheo')   # cheo: bậc thang chạy chéo; doi: hai bên soi gương qua trục cửa, dải chụm vào cửa; doc: răng cưa chạy thẳng vào nhà
def mauVien(i, j):
    d = (j * .5) % 2; x = i + d + .5   # tâm viên theo số viên, tính từ trục cửa
    if KIEU == 'cheo': return 'dam' if i % 2 else 'sang'
    if KIEU == 'doi': return 'dam' if math.floor(abs(x) - j * .5 + .5 + 1000) % 2 else 'sang'
    return 'dam' if math.floor(x - (.5 if j % 2 else 0) + 1000) % 2 else 'sang'
latMat('san', (0, 0, 0), (1, 0, 0), (0, 1, 0), (-SX, SY0, SX, SY1), (.6, .3), mauVien, lechH=.5)
# tam cấp ba bậc ôm ba phía, mặt bậc nhô 2,5 cm
for k, (r, z) in enumerate(((.66, .15), (.33, .30), (0, F))):
    x, y = PX + r, PY - r; den = 'bac' if k < 2 else 'bac'
    hop((-x + .025, x - .025), (y + .025, 0), (0, z - .02), 'den', 0)
    latMat(f'coBac{k}', (0, y + .025, 0), (1, 0, 0), (0, 0, 1), (-x + .025, z - .15 if k else 0, x - .025, z - .022), (1.2, .6), lambda i, j: 'bac', cao=.006, seed=20 + k)
    for s in (-1, 1): latMat(f'coBen{k}{s}', (s * (x - .025), 0, 0), (0, s, 0), (0, 0, 1), ((y + .025, z - .15 if k else 0, 0, z - .022) if s > 0 else (0, z - .15 if k else 0, -y - .025, z - .022)), (1.2, .6), lambda i, j: 'bac', cao=.006, seed=30 + k)
    if k < 2:
        o = hop((-x, x), (y, y + .40), (z - .024, z - .005), 'den', .004)
        latMat(f'matBac{k}', (0, y, z - .0035), (1, 0, 0), (0, 1, 0), (-x + .004, .004, x - .004, .36), (1.2, .6), lambda i, j: 'bac', cao=.0045, seed=40 + k)
        for s in (-1, 1):
            hop((s * x, s * (x - .4)) if s < 0 else (x - .4, x), (y, 0), (z - .024, z - .005), 'den', .004)
            latMat(f'matBen{k}{s}', (0, 0, z - .0035), (0, 1, 0), (-1, 0, 0), ((y + .36, .004, 0, .36) if s < 0 else (y + .36, .004, 0, .36)), (1.2, .6), lambda i, j: 'bac', cao=.0045) if False else latMat(f'matBen{k}{s}', (s * (x - .18), 0, z - .0035), (0, 1, 0), (-1, 0, 0), (y + .36, -.176, 0, .176), (1.2, .6), lambda i, j: 'bac', cao=.0045, seed=50 + k)
    else:
        hop((-x, x), (y, 0), (z - .024, z - .005), 'den', .004); latMat('hien', (0, 0, z - .0035), (1, 0, 0), (0, 1, 0), (-x + .30, y + .30, x - .30, 0), (1.2, .6), lambda i, j: 'hien', cao=.0045, seed=60)
        latMat('vienHien', (0, y, z - .0035), (1, 0, 0), (0, 1, 0), (-x + .004, .004, x - .004, .298), (1.2, .6), lambda i, j: 'bac', cao=.0045, seed=61)
        for s in (-1, 1): latMat(f'vienBen{s}', (s * (x - .15), 0, z - .0035), (0, 1, 0), (-1, 0, 0), (y + .302, -.146, 0, .146), (1.2, .6), lambda i, j: 'bac', cao=.0045, seed=62)

# ---------- thân nhà ----------
CS = ((-5.05, -3.15), (3.15, 5.05)); CZ = (1.30, 3.0)
t = hop((-NX, NX), (0, .22), (0, ZE), 'tuong', .004, 'tuongTruoc')
for x in CS: khoet(t, x, (-.2, .5), CZ)
khoet(t, (-1.3, 1.3), (-.2, .5), (F, F + 2.65))
for s in (-1, 1): hop((NX - .2, NX + .004) if s > 0 else (-NX - .004, -NX + .2), (.012, NY), (0, ZE - .001), 'tuong')
hop((-NX, NX), (3.4, 3.5), (0, ZE), 'toi', 0); hop((-NX, NX), (.22, 3.4), (F - .02, F), 'toi', 0); hop((-NX, NX), (.2, 3.4), (ZE - .3, ZE - .25), 'trang', 0)
for s in (-1, 1): latMat(f'chanTuong{s}', (0, 0, 0), (1, 0, 0), (0, 0, 1), ((PX + .7, 0, NX + .12, .44) if s > 0 else (-NX - .12, 0, -PX - .7, .44)), (1.2, .6), lambda i, j: 'bac', cao=.012, seed=70 + s); 
for s in (-1, 1): hop((PX + .66, NX + .13) if s > 0 else (-NX - .13, -PX - .66), (-.03, .01), (.44, .475), 'da', .005)
def cua(x, z, oc, dy=.06, od=None):  # khung cửa sổ nhôm giả gỗ + kính + rèm
    x0, x1 = x; z0, z1 = z; r = .07
    for a in ((x0, x0 + r), (x1 - r, x1)): hop(a, (dy, dy + .08), z, 'khung', .005)
    for a in ((z0, z0 + r), (z1 - r, z1)): hop(x, (dy, dy + .08), a, 'khung', .005)
    for i in range(1, oc): c = x0 + (x1 - x0) * i / oc; hop((c - .045, c + .045), (dy - .005, dy + .075), z, 'khung', .005)
    zt = z1 - .5; hop(x, (dy, dy + .08), (zt - .035, zt + .035), 'khung', .005)
    hop((x0 + .02, x1 - .02), (dy + .035, dy + .041), (z0 + .02, z1 - .02), 'kinh', 0)
    for a, b in ((x0 - .05, x0 + .52), (x1 - .52, x1 + .05)):   # rèm xếp ly
        n = 90; V = []; 
        for i in range(n + 1): V += [(a + (b - a) * i / n, .34 + .035 * math.sin(i * .72) + .012 * math.sin(i * 1.9), zz) for zz in (z0 - .1, z1 + .1)]
        them('rem', V, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)], 'rem', True)
for x in CS:
    cua(x, CZ, 3)
    for a, b in (((x[0] - .13, x[0]), CZ), ((x[1], x[1] + .13), CZ), ((x[0] - .13, x[1] + .13), (CZ[1], CZ[1] + .13))): hop(a, (-.035, .02), b, 'trang', .006)
    hop((x[0] - .2, x[1] + .2), (-.10, .06), (CZ[0] - .08, CZ[0]), 'trang', .012)
hop((-1.3, 1.3), (.17, .20), (F, F + 2.65), 'go', 0)
for i in range(4):  # cửa gỗ bốn cánh, mỗi cánh ba ô pano
    a = -1.21 + i * .605; hop((a + .004, a + .601), (.10, .15), (F + .01, F + 2.56), 'go', .004)
    for z0, z1 in ((.16, .72), (.84, 1.72), (1.84, 2.42)):
        for (p, q), (u, v) in (((a + .09, a + .12), (z0, z1)), ((a + .485, a + .515), (z0, z1)), ((a + .09, a + .515), (z0, z0 + .03)), ((a + .09, a + .515), (z1 - .03, z1))): hop((p, q), (.085, .11), (F + u, F + v), 'go', .008)
        hop((a + .16, a + .445), (.088, .11), (F + z0 + .07, F + z1 - .07), 'go', .012)
for a in ((-1.3, -1.21), (1.21, 1.3)): hop(a, (.04, .2), (F, F + 2.65), 'go', .006)
hop((-1.3, 1.3), (.04, .2), (F + 2.56, F + 2.65), 'go', .006)
for a, z in (((-1.46, -1.3), (F, F + 2.65)), ((1.3, 1.46), (F, F + 2.65)), ((-1.46, 1.46), (F + 2.65, F + 2.81))): hop(a, (-.04, .03), z, 'trang', .008)
for x in (-.06, .06): tien('tay', [(0, -.2), (.011, -.2), (.011, .2), (0, .2)], 'kim', (x, .045, F + 1.1), 20)
# cột tròn, đế đá, đầu cột
CX, CY = 1.93, -2.03
for s in (-1, 1):
    hop((s * CX - .29, s * CX + .29), (CY - .29, CY + .29), (F, F + .16), 'trang', .012)
    tien('cot', [(0, .16), (.265, .16), (.275, .19), (.265, .225), (.235, .24), (.235, .26), (.25, .28), (.235, .30), (.205, .32), (.205, .9), (.20, 1.8), (.178, 2.62), (.195, 2.63), (.195, 2.66), (.178, 2.68), (.18, 2.74), (.21, 2.78), (.245, 2.82), (.25, 2.84), (0, 2.84)], 'trang', (s * CX, CY, F), 72)
    hop((s * CX - .27, s * CX + .27), (CY - .27, CY + .27), (F + 2.84, F + 2.95), 'trang', .01)
# dầm vòm trước và hai bên
def vom(x0, x1, zc, zt, h, y0, y1, truc=0):
    n = 40; V = []; Fa = []
    for i in range(n + 1):
        u = i / n; a = x0 + (x1 - x0) * u; z = zc + h * math.sin(math.pi * u) ** .75
        for b, c in ((y0, z), (y0, zt), (y1, zt), (y1, z)): V.append((a, b, c) if truc == 0 else (b, a, c))
    for i in range(n): k = 4 * i; Fa += [(k + e, k + 4 + e, k + 4 + (e + 1) % 4, k + (e + 1) % 4) for e in range(4)]
    Fa += [(0, 1, 2, 3), (4 * n + 3, 4 * n + 2, 4 * n + 1, 4 * n)]; return them('vom', V, Fa, 'trang')
vom(-CX, CX, F + 2.66, ZE + .02, .42, CY - .16, CY + .16)
for s in (-1, 1): vom(CY, 0, F + 2.75, ZE + .02, .28, s * CX - .16, s * CX + .16, 1); hop((s * CX - .19, s * CX + .19), (-.12, .01), (F, F + 2.80), 'trang', .006); hop((s * CX - .23, s * CX + .23), (-.16, .01), (F, F + .16), 'trang', .01); hop((s * CX - .24, s * CX + .24), (-.17, .01), (F + 2.72, F + 2.84), 'trang', .01); hop((s * CX - .26, s * CX + .26), (CY - .26, CY + .26), (F + 2.95, ZE + .02), 'trang', .006)
hop((-PX - .53, PX + .53), (PY - .12, .003), (ZE - .072, ZE - .01), 'trang', 0)   # trần hiên

# ---------- mái ngói: từng viên ngói sóng 30 x 34 cm (phần lộ), gối nhau ----------
TAN = math.tan(math.radians(31)); OV = .75; EX, EY0, EY1 = NX + OV, -OV, NY + OV; B, L_ = .30, .345
PHANG = os.environ.get('NGOI') == 'phang'   # ngói phẳng ALPHA: tấm phẳng, mép bo xuống, hàng so le nửa viên
def song(u):  # mặt cắt một viên: sóng lớn + rãnh
    if PHANG: u = max(0, min(1, u)); return .013 - .010 * max(0, 1 - min(u, 1 - u) / .03) ** 2
    u %= 1; return .036 * math.sin(math.pi * min(1, u / .62)) ** 1.15 if u < .62 else .007 * math.sin(math.pi * (u - .62) / .38) ** 2 * 1.4
def maiNgoi(ten, goc, U, D, rong, dai, cat):
    """goc: điểm diềm mái, U dọc diềm, D dốc lên (đơn vị). rong=(u0,u1), dai = chiều dốc"""
    goc, U, D = Vector(goc), Vector(U).normalized(), Vector(D).normalized(); N = U.cross(D); r = random.Random(len(ten) + int(rong[1] * 100)); nu, V, Fa = 14, [], []
    for j in range(math.ceil(dai / L_)):
        for i in range(math.floor(rong[0] / B) - PHANG, math.ceil(rong[1] / B)):
            k = len(V); dz = r.gauss(0, .0012); du = r.gauss(0, .001) + (.5 * B * (j % 2) if PHANG else 0); gx = r.gauss(0, .0015)
            for e, (v, h) in enumerate(((-.012, -.006), (-.012, .014), (-.006, .022), (L_ * .5, .013), (L_ + .02, .002))):
                for a in range(nu + 1): t = a / nu if not PHANG else (0, .008, .02, .035, .1, .25, .4, .6, .75, .9, .965, .98, .992, .997, 1)[a]; V.append(goc + U * ((i + (t if not PHANG else .004 + .992 * t)) * B + du) + D * (j * L_ + v) + N * (song(t) + h + dz + (a / nu - .5) * gx + .004 * (1 - a / nu)))
            for e in range(4): Fa += [(k + e * (nu + 1) + a, k + e * (nu + 1) + a + 1, k + (e + 1) * (nu + 1) + a + 1, k + (e + 1) * (nu + 1) + a) for a in range(nu)]
    o = them(ten, [tuple(p) for p in V], Fa, 'ngoi', True)
    for co, no in list(cat) + ([(goc + U * math.floor(rong[0] / B) * B, -U), (goc + U * math.ceil(rong[1] / B) * B, U)] if PHANG else []): phang(o, co, no)
    o.modifiers.new('s', 'EDGE_SPLIT').split_angle = .9
    q = o.modifiers.new('d', 'SOLIDIFY'); q.thickness = .006; q.offset = -1
def upNoc(ten, a, b, r0=.115):  # ngói úp nóc / úp hông: các khum gối nhau
    a, b = Vector(a), Vector(b); d = (b - a); n = max(1, round(d.length / .33)); T = d.normalized(); X = T.cross(Vector((0, 0, 1))).normalized(); Z = X.cross(T); V, Fa = [], []; r = random.Random(3)
    for i in range(n):
        p = a + d * i / n; k = len(V); s = d.length / n
        for v, rr in ((-.03, r0 + .016), (.015, r0 + .016), (.018, r0 + .004), (s, r0 - .008)):
            for e in range(17): w = math.pi * (e / 16 * 1.16 - .08); V.append(p + T * v + X * math.cos(w) * rr + Z * (math.sin(w) * rr * .82 - .02 + r.gauss(0, .0002)))
        for e in range(3): Fa += [(k + e * 17 + c, k + e * 17 + c + 1, k + (e + 1) * 17 + c + 1, k + (e + 1) * 17 + c) for c in range(16)]
    o = them(ten, [tuple(p) for p in V], Fa, 'ngoi', True); o.modifiers.new('s', 'EDGE_SPLIT').split_angle = .7; q = o.modifiers.new('d', 'SOLIDIFY'); q.thickness = .012
if os.environ.get('NGOI') == 'lito':   # mái chưa lợp cho hiệu ứng tự lát nhà: tấm lót chống nóng, cầu phong, mè thép mạ đúng bước ngói; chưa có ngói úp nóc
    M['lot'] = mat('lot', (.115, .115, .12), .7, kim=.1, bump=.35, bs=9, bd=.004, loang=.10, ls=1.6); M['me'] = mat('me', (.62, .63, .64), .42, kim=.55, bump=.1, bs=60, bd=.0005, loang=.06); M['xmMai'] = mat('xmMai', (.44, .43, .41), .88, bump=.4, bs=60, bd=.002, loang=.12)
    def maiNgoi(ten, goc, U, D, rong, dai, cat):
        goc, U, D = Vector(goc), Vector(U).normalized(), Vector(D).normalized(); N = U.cross(D); r = random.Random(len(ten)); V, Fa = [], []
        def thanh(u0, u1, v0, v1, h0, h1):
            k = len(V); V.extend(tuple(goc + U * u + D * v + N * h) for h in (h0, h1) for u, v in ((u0, v0), (u1, v0), (u1, v1), (u0, v1))); Fa.extend([(k + 3, k + 2, k + 1, k), (k + 4, k + 5, k + 6, k + 7)] + [(k + e, k + (e + 1) % 4, k + 4 + (e + 1) % 4, k + 4 + e) for e in range(4)])
        o = them(ten + 'Lot', [tuple(goc + U * u + D * v + N * -.045) for u, v in ((rong[0], 0), (rong[1], 0), (rong[1], dai), (rong[0], dai))], [(0, 1, 2, 3)], 'xmMai' if ten.startswith('oVang') else 'lot'); ds = [o]
        if not ten.startswith('oVang'):
            n = max(1, round((rong[1] - rong[0]) / .90))
            for i in range(n + 1): u = rong[0] + (rong[1] - rong[0]) * i / n; thanh(u - .02, u + .02, 0, dai, -.044, -.018)
            for j in range(math.ceil(dai / L_) + 1): v = min(dai - .02, j * L_ + .02); d = r.gauss(0, .002); thanh(rong[0], rong[1], v - .017 + d, v + .017 + d, -.018, .012)
            ds.append(them(ten + 'Me', V, Fa, 'me'))
        for q in ds:
            for co, no in cat: phang(q, co, no)
    def upNoc(ten, a, b, r0=.115):
        a, b = Vector(a), Vector(b); T = (b - a).normalized(); X = T.cross(Vector((0, 0, 1))).normalized(); Z = X.cross(T); them(ten, [tuple(p + X * x + Z * z) for p in (a, b) for x, z in ((-.03, -.10), (.03, -.10), (.03, -.045), (-.03, -.045))], [(0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0), (0, 1, 2, 3), (7, 6, 5, 4)], 'me')
if os.environ.get('NGOI') == 'thutu':   # bản đồ thứ tự lợp cho hiệu ứng tự lát: vẫn từng viên thật, mỗi viên mang đỏ = tới lượt lúc nào, lục = có ngói, lam = cách tâm viên bao xa
    _m = bpy.data.materials.new('tt'); _m.use_nodes = True; _n = _m.node_tree.nodes; _n.clear(); _a = _n.new('ShaderNodeAttribute'); _a.attribute_name = 'tt'; _e = _n.new('ShaderNodeEmission'); _o = _n.new('ShaderNodeOutputMaterial'); _m.node_tree.links.new(_a.outputs['Color'], _e.inputs[0]); _m.node_tree.links.new(_e.outputs[0], _o.inputs[0]); M['tt'] = _m
    maiThat, upThat, themThat = maiNgoi, upNoc, them
    def _voi(mau, f, *a):   # chạy hàm dựng thật nhưng gắn màu thứ tự vào từng đỉnh ngay lúc tạo lưới, trước khi cắt
        global them
        def them(ten, V, Fa, vl, *k):
            o = themThat(ten, V, Fa, 'tt' if vl == 'ngoi' else vl, *k)
            if vl == 'ngoi': c = o.data.color_attributes.new('tt', 'FLOAT_COLOR', 'POINT'); c.data.foreach_set('color', [x for i in range(len(V)) for x in mau(i, len(V))])
            return o
        try: f(*a)
        finally: them = themThat
    def maiNgoi(ten, goc, U, D, rong, dai, cat):
        i0, i1 = math.floor(rong[0] / B), math.ceil(rong[1] / B); ni, nj = i1 - i0, math.ceil(dai / L_); a0, a1 = (0, .14) if ten.startswith('oVang') else (.14, .84); r = random.Random(5); ng = [r.random() for _ in range(ni * nj)]; giua = (i0 + i1) / 2
        def mau(k, n): v, d = divmod(k, 75); j, i = divmod(v, ni); e, a = divmod(d, 15); q = (j + .75 * (1 - abs(i0 + i + .5 - giua) / (ni / 2)) + .18 * ng[v]) / nj; return (a0 + (a1 - a0) * min(1, q), 1, max(abs(a / 7 - 1), 0 if e == 3 else 1), 1)
        _voi(mau, maiThat, ten, goc, U, D, rong, dai, cat)
    def upNoc(ten, a, b, *k): _voi(lambda i, n: (.86 + .135 * (i // 68 + 1) / (n // 68), 1, (abs((i % 17) / 8 - 1)), 1), upThat, ten, a, b, *k)
HM = (EY1 - EY0) / 2; ZN = ZE + HM * TAN; YM = (EY0 + EY1) / 2; c31, s31 = math.cos(math.atan(TAN)), math.sin(math.atan(TAN)); dd = HM / c31
G1, G2 = (EX, EY0, 0), (-EX, EY0, 0); q2 = math.sqrt(.5); ZT = ZE + .10
maiNgoi('maiTruoc', (0, EY0, ZT), (1, 0, 0), (0, c31, s31), (-EX, EX), dd, [(G1, (q2, -q2, 0)), (G2, (-q2, -q2, 0))][:0] + [(G1, (q2, q2, 0)), (G2, (-q2, q2, 0))])
maiNgoi('maiSau', (0, EY1, ZT), (-1, 0, 0), (0, -c31, s31), (-EX, EX), dd, [((EX, EY1, 0), (q2, -q2, 0)), ((-EX, EY1, 0), (-q2, -q2, 0))])
for s in (-1, 1): maiNgoi(f'maiBen{s}', (s * EX, YM, ZT), (0, s, 0), (-s * c31, 0, s31), (-HM, HM), dd, [((s * EX, EY0, 0), (-s * q2, -q2, 0)), ((s * EX, EY1, 0), (-s * q2, q2, 0))])
XR = EX - HM; zt = .055
for s in (-1, 1):
    upNoc('hong', (s * EX, EY0, ZT + zt), (s * XR, YM, ZT + HM * TAN + zt)); upNoc('hong', (s * EX, EY1, ZT + zt), (s * XR, YM, ZT + HM * TAN + zt))
for x in CS:
    maiNgoi('oVang%.0f' % x[0], (0, -.62, 3.16), (1, 0, 0), (0, c31, s31), (x[0] - .3, x[1] + .2), .70, [((0, -.002, 0), (0, 1, 0))]); hop((x[0] - .3, x[1] + .3), (-.60, 0), (3.10, 3.17), 'trang', .008)
upNoc('noc', (-XR, YM, ZT + HM * TAN + zt), (XR, YM, ZT + HM * TAN + zt))
# mái hiên hai dốc, đỉnh vuông góc mái chính
HX, HY = PX + .55, PY - .62; TH = math.tan(math.radians(33)); c3, s3 = math.cos(math.atan(TH)), math.sin(math.atan(TH)); zr = ZT + HX * TH; yr = EY0 + (HX * TH) / TAN
for s in (-1, 1):
    maiNgoi(f'maiHien{s}', (s * HX, 0, ZT), (0, s, 0), (-s * c3, 0, s3), ((HY, yr + .2) if s > 0 else (-yr - .2, -HY)), HX / c3, [((0, HY, 0), (0, -1, 0)), ((0, 0, 0), (-s, 0, 0)), ((0, EY0, ZT - .02), (0, s31, -c31))])
    # diềm trắng chạy theo dốc + ngói mép
    n = Vector((s * s3, 0, c3)); a, b = Vector((s * HX, HY, ZT - .01)), Vector((0, HY, zr - .01)); V = []
    for p in (a, b):
        for y, h in ((0, 0), (0, -.24), (.05, -.24), (.05, 0)): V.append(tuple(p + Vector((0, y - .02, h))))
    them('diemHien', V, [(0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0), (0, 1, 2, 3), (4, 7, 6, 5)], 'trang')
    upNoc('mepHien', (s * (HX + .02), HY + .03, ZT + .055), (0, HY + .03, zr + .06), .085)
    V = [(s * HX, HY + .02, ZT - .03), (0, HY + .02, zr - .03), (0, yr, zr - .03), (s * HX, EY0 + .1, ZT - .03)]; them('tranHien', V, [(0, 1, 2, 3)], 'trang')
    hop((s * HX, s * HX - s * .05) if s < 0 else (HX - .05, HX), (HY, EY0), (ZT - .26, ZT - .02), 'trang', .004)
upNoc('nocHien', (0, HY, zr + .05), (0, yr + .1, zr + .05))
yp = PY - .02; them('dauHoi', [(-PX - .3, yp, ZE), (PX + .3, yp, ZE), (0, yp, ZE + .10 + (PX + .3) * TH)], [(0, 1, 2)], 'tuong')
hop((-PX - .34, PX + .34), (yp - .09, yp + .3), (ZE - .10, ZE + .10), 'trang', .012); hop((-PX - .28, PX + .28), (yp - .05, yp + .3), (ZE - .26, ZE - .10), 'trang', .01)
tien('hoaTron', [(0, .05), (.20, .05), (.21, .035), (.23, .03), (.30, .045), (.33, .03), (.34, 0)], 'trang', (0, 0, 0), 64).matrix_world = Matrix.Translation((0, yp, ZE + .78)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
# diềm mái chính, máng xối, trần đua
for y0, y1 in ((EY0, EY0 + .04),): 
    for a, b in ((-EX, -HX), (HX, EX)): hop((a, b), (y0, y1), (ZE - .14, ZE + .10), 'trang', .005); hop((a, b), (y0 - .025, y0), (ZE + .03, ZE + .09), 'trang', .01)
for s in (-1, 1): hop((s * EX - .02, s * EX + .02), (EY0, EY1), (ZE - .14, ZE + .10), 'trang', .005)
hop((-EX, EX), (EY0 + .03, .1), (ZE - .06, ZE - .03), 'trang', 0)
for s in (-1, 1): hop((s * EX, s * NX) if s < 0 else (NX, EX), (EY0, EY1), (ZE - .064, ZE - .034), 'trang', 0)
hop((-NX - .06, NX + .06), (-.06, .02), (ZE - .22, ZE - .06), 'trang', .02)

# ---------- tường rào, bồn hoa ----------
for s in (-1, 1):
    a, b = (TX, TX + .2) if s > 0 else (-TX - .2, -TX)
    hop((a, b), (SY0 - .3, SY1 + 6), (0, 2.05), 'rao'); hop((a - .05, b + .05), (SY0 - .3, SY1 + 6), (2.05, 2.13), 'da', .01)
    for y in range(-15, 7, 3): hop((a - .04, b + .04), (y - .17, y + .17), (0, 2.22), 'rao', .006); hop((a - .09, b + .09), (y - .22, y + .22), (2.22, 2.30), 'da', .012)
    hop((SX, SX + .14) if s > 0 else (-SX - .14, -SX), (SY0, SY1 + 6), (0, .19), 'da', .012)
    n = 60; them('datBon', [(s * (SX + .1 + 1.35 * i), -16 + j * 26 / n, .13 + .05 * math.sin(j * 1.3) * i * .5) for j in range(n + 1) for i in (0, 1)], [(2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2) for j in range(n)], 'dat')
# cổng mở rộng 4,4 m: hai trụ ốp gạch 10x20, tường thấp và lan can sắt hai bên
GX, GR = 2.5, .60
for s in (-1, 1):
    x0, x1 = s * GX - GR / 2, s * GX + GR / 2; y0, y1 = SY0 - GR, SY0
    hop((x0 + .012, x1 - .012), (y0 + .012, y1 - .012), (0, 2.25), 'da', 0)
    for k, (g, U, a) in enumerate((((x0, y0, 0), (1, 0, 0), GR), ((x1, y0, 0), (0, 1, 0), GR), ((x1, y1, 0), (-1, 0, 0), GR), ((x0, y1, 0), (0, -1, 0), GR))):
        g = Vector(g) - Vector(U).cross(Vector((0, 0, 1))) * .012; latMat(f'tru{s}{k}', tuple(g), U, (0, 0, 1), (0, 0, a, 2.25), (.2, .1), lambda i, j: 'cot', cao=.012, ron=.003, lechH=.5, seed=80 + k + s)
    hop((x0 - .08, x1 + .08), (y0 - .08, y1 + .08), (2.25, 2.36), 'da', .012); hop((x0 + .02, x1 - .02), (y0 + .02, y1 - .02), (2.36, 2.42), 'da', .02)
    a, b = (x1, TX) if s > 0 else (-TX, x0)
    hop((a, b), (SY0 - .38, SY0 - .2), (0, .70), 'rao'); hop((a, b), (SY0 - .42, SY0 - .16), (.70, .77), 'da', .01)
    for z in (.92, 1.62): hop((a, b), (SY0 - .31, SY0 - .27), (z, z + .04), 'den', .003)
    n = int((b - a) / .125)
    for i in range(1, n): x = a + (b - a) * i / n; hop((x - .009, x + .009), (SY0 - .299, SY0 - .281), (.77, 1.78), 'den', 0)
latMat('viaHe', (0, SY0, -.006), (1, 0, 0), (0, 1, 0), (-26, -4.2, 26, -.002), (.4, .4), lambda i, j: 'viaHe', seed=99); hop((-60, 60), (SY0 - 10.5, SY0 - 4.2), (-.2, -.03), 'duong', 0); hop((-40, 40), (SY0 - 4.35, SY0 - 4.2), (-.2, .002), 'da', .01)
them('ngoai', [(-90, -90, -.05), (90, -90, -.05), (90, 90, -.05), (-90, 90, -.05)], [(0, 1, 2, 3)], 'co')

# ---------- cây ----------
KHO = {}
def nap(a, loc):
    with bpy.data.libraries.load(f'{PH}/{a}/{a}.blend') as (s, d): d.objects = [n for n in s.objects if loc(n)]
    for o in d.objects:
        if o and o.type == 'MESH':
            o['z'] = o.location.z; o.parent = None; KHO[o.name] = o
            for m in o.data.materials: pass
def tuoi(sang=1.6, dam=1.06):   # lá cây Poly Haven khá tối dưới nắng Việt Nam: nâng sáng màu lá, giữ nguyên chậu và đất
    for m in bpy.data.materials:
        if m.name in M or m.name.startswith('hoa_') or 'potted' in m.name or not m.use_nodes: continue
        for b in [n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED']:
            i = b.inputs['Base Color']
            if not i.links: continue
            q = i.links[0].from_socket; h = m.node_tree.nodes.new('ShaderNodeHueSaturation'); h.inputs['Value'].default_value = sang; h.inputs['Saturation'].default_value = dam; m.node_tree.links.new(q, h.inputs['Color']); m.node_tree.links.new(h.outputs[0], i)
def dat(ten, x, y, z, tl=1, xoay=None, nghieng=0, tlz=None):
    g = KHO[ten]; o = bpy.data.objects.new(ten, g.data); S.collection.objects.link(o); o.location = (x, y, z); o.rotation_euler = (R.gauss(0, nghieng), R.gauss(0, nghieng), R.uniform(0, 6.28) if xoay is None else xoay); o.scale = (tl, tl, tlz or tl)
    for mo in g.modifiers: pass
    return o
