# Dựng lại cửa kính và phòng khách sau kính của ảnh 360° nhà mẫu m01–m15: khung thẳng băng, phóng gần vẫn nét (27/12/2026).
#   python3 ma-lam-anh/cua-360.py <thư mục ra> [tên cửa...]        MAU=96 số mẫu, TL=2 độ phóng so với ảnh 5120
# Mặt trước nhà trong ảnh vẽ thẳng theo kinh độ, vĩ độ: điểm ảnh cách tâm 640 px là 45°. Dựng bằng máy ảnh thường, tiêu cự 640 px, dời khung tới đúng ô cửa thì cửa ra thẳng trong 360°.
# Đồ nội thất CC0 Poly Haven ở /tmp/ph/m (glTF 2k), trời vườn /tmp/ph/suburban_garden.hdr. Dán vào ảnh: ma-lam-anh/dan-cua-360.py
import bpy, sys, os, math, random, json
from mathutils import Vector, Matrix
PH = '/tmp/ph'; RA = sys.argv[1]; os.makedirs(RA, exist_ok=True); MAU, TL = int(os.environ.get('MAU', 64)), float(os.environ.get('TL', 2)); F = 640
# tên: ô trong ảnh 5120 (x0, y0, x1, y1); cao thật (m); chia cánh; tỉ lệ ô thoáng; đố ô thoáng; phòng; soi gương; rèm; tay nắm; cánh mở; sau: phần kéo thêm dưới cửa (bậc)
CUA = {
 'm01': dict(o=(2090, 1043, 3152, 1814), cao=2.75, canh=(.255, .25, .25, .245), thoang=.087, do=(.255, .505, .755), phong='A', rem='thang', tay=(2, 'dai')),
 'm02': dict(o=(2209, 1067, 3106, 1805), cao=2.8, canh=(.255, .25, .25, .245), thoang=.165, do=(), phong='B', rem='buoc', tay=(2, 'gat')),
 'm03': dict(o=(2313, 850, 3398, 1655), cao=2.95, canh=(.255, .245, .245, .255), thoang=.165, do=(.26, .74), phong='C', rem='buoc', tay=(2, 'gat')),
 'm03s': dict(o=(1542, 838, 1887, 1414), cao=2.1, canh=(.5, .5), thoang=.18, do=(), phong='S', rem='kin', bay=.85),
 'm04': dict(o=(2018, 949, 2716, 1551), cao=2.6, go=1, phong='D', rem=''),
 'm04s': dict(o=(3271, 958, 3807, 1438), cao=1.9, canh=(.23, .285, .27, .215), thoang=.2, do=(.23, .785), phong='S2', rem='thang', bay=.8),
 'm05': dict(o=(2385, 958, 3303, 1595), cao=2.75, canh=(.27, .23, .23, .27), thoang=.13, do=(.29, .72), phong='D', guong=1, rem='thang', tay=(2, 'gat')),
 'm05s': dict(o=(1238, 960, 1738, 1418), cao=1.75, canh=(.24, .52, .24), thoang=.2, do=(), phong='S', rem='thang', bay=.9, song=9),
 'm06': dict(o=(2136, 1006, 3080, 1590), cao=2.7, canh=(.285, .39, .325), thoang=.155, do=(.29, .68), phong='E', rem='thang', tay=(1, 'dai')),
 'm07': dict(o=(2346, 836, 3412, 1585), cao=2.8, canh=(.25, .25, .25, .25), thoang=.16, do=(), phong='B', guong=1, rem='buoc', tay=(2, 'gat')),
 'm07s': dict(o=(1306, 912, 1945, 1446), cao=1.75, canh=(.5, .5), thoang=.24, do=(), phong='S2', rem='thang', bay=.9),
 'm08': dict(o=(2192, 1108, 2981, 1660), cao=2.7, canh=(.25, .25, .25, .25), thoang=.095, do=(), phong='A', guong=1, rem='thang', tay=(2, 'dai')),
 'm09': dict(o=(2109, 1174, 3049, 1798), cao=2.75, canh=(.25, .25, .25, .25), thoang=.115, do=(), phong='C', guong=1, rem='thang', tay=(2, 'dai')),
 'm10': dict(o=(2112, 688, 3040, 1478), cao=3.1, canh=(.26, .24, .24, .26), thoang=.15, do=(.25, .5, .75), phong='G', rem='buoc', mo=(1, 2)),
 'm10s': dict(o=(1680, 789, 1834, 1245), cao=1.8, canh=(1,), thoang=.18, do=(), phong='S', rem='thang', bay=.9, song=6),
 'm11': dict(o=(2022, 872, 3084, 1551), cao=2.8, canh=(.25, .25, .25, .25), thoang=.125, do=(.24, .755), phong='E', guong=1, rem='thang', tay=(2, 'dai')),
 'm12': dict(o=(1920, 786, 3184, 1536), cao=2.85, canh=(.265, .245, .235, .255), thoang=.125, do=(.265, .745), phong='G', guong=1, rem='thang', tay=(2, 'gat')),
 'm13': dict(o=(2249, 783, 3188, 1492), cao=2.8, canh=(.275, .22, .22, .285), thoang=.13, do=(.26, .5, .74), phong='D', rem='thang', mo=(1, 2)),
 'm13s': dict(o=(1632, 783, 2008, 1268), cao=1.75, canh=(.5, .5), thoang=.22, do=(), phong='S2', rem='thang', bay=.9, song=9),
 'm14': dict(o=(2228, 888, 3020, 1504), cao=2.7, canh=(.26, .245, .255, .24), thoang=.15, do=(.25, .53, .78), phong='B', rem='thang', tay=(2, 'gat')),
 'm14s': dict(o=(1706, 910, 1988, 1329), cao=1.65, canh=(.5, .5), thoang=.22, do=(), phong='S', rem='thang', bay=.9, song=9),
 'm15': dict(o=(1845, 838, 3270, 1612), xep=(2050, 3065, 930, 1548), cao=2.55, phong='C', rem=''),
}
def moi():
    bpy.ops.wm.read_factory_settings(use_empty=True); KHO.clear(); M.clear()
KHO = {}; M = {}
def mat(ten, mau, nham=.5, kim=0, van=None, bump=0, bs=60, spec=.5, anh=None, tl=1.0, truc=None):
    m = bpy.data.materials.new(ten); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; b.inputs['Base Color'].default_value = (*mau, 1); b.inputs['Roughness'].default_value = nham; b.inputs['Metallic'].default_value = kim; b.inputs['Specular IOR Level'].default_value = spec
    tc = N.new('ShaderNodeTexCoord')
    if van:
        mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = truc or (1, 1, 1); L.new(tc.outputs['Object'], mp.inputs[0]); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = tl; n.inputs['Detail'].default_value = 12; n.inputs['Roughness'].default_value = .62; n.inputs['Distortion'].default_value = .6 if van == 'go' else 2.2; L.new(mp.outputs[0], n.inputs[0])
        r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; L.new(n.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color'])
        if van == 'go': e[0].position, e[1].position = .32, .70; e[0].color = (*[v * .42 for v in mau], 1); e[1].color = (*mau, 1); g = e.new(.5); g.color = (*[v * .74 for v in mau], 1)
        elif van == 'gach': e[0].position, e[1].position = .30, .72; e[0].color = (*[v * .90 for v in mau], 1); e[1].color = (*[v * 1.05 for v in mau], 1)
        else: e[0].position, e[1].position = .44, .56; e[0].color = e[1].color = (*mau, 1); g = e.new(.5); g.color = (*[v * .52 for v in mau], 1); g = e.new(.485); g.color = (*[v * .90 for v in mau], 1)
    if bump:
        n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = bs; n2.inputs['Detail'].default_value = 6; L.new(tc.outputs['Object'], n2.inputs[0]); bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .002; L.new(n2.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    M[ten] = m; return m
def phat(ten, mau, manh):
    m = bpy.data.materials.new(ten); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; N.clear(); e = N.new('ShaderNodeEmission'); e.inputs[0].default_value = (*mau, 1); e.inputs[1].default_value = manh; o = N.new('ShaderNodeOutputMaterial'); L.new(e.outputs[0], o.inputs[0]); M[ten] = m
def kinh():   # kính mỏng: nhìn xuyên qua, soi vườn theo góc nhìn
    m = bpy.data.materials.new('kinh'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; N.clear(); t = N.new('ShaderNodeBsdfTransparent'); t.inputs[0].default_value = (.93, .955, .945, 1); g = N.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value = 0
    f = N.new('ShaderNodeFresnel'); f.inputs[0].default_value = 1.45; k = N.new('ShaderNodeMath'); k.operation = 'MULTIPLY'; k.inputs[1].default_value = 3.2; x = N.new('ShaderNodeMixShader'); o = N.new('ShaderNodeOutputMaterial'); L.new(f.outputs[0], k.inputs[0]); L.new(k.outputs[0], x.inputs[0]); L.new(t.outputs[0], x.inputs[1]); L.new(g.outputs[0], x.inputs[2]); L.new(x.outputs[0], o.inputs[0]); M['kinh'] = m
def vai(ten, mau, thau):   # rèm voan: vải mỏng cho ánh sáng lọt qua, sợi dệt mảnh
    m = bpy.data.materials.new(ten); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; N.clear(); d = N.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value = (*mau, 1); s = N.new('ShaderNodeBsdfTranslucent'); s.inputs[0].default_value = (*mau, 1); t = N.new('ShaderNodeBsdfTransparent')
    a = N.new('ShaderNodeMixShader'); a.inputs[0].default_value = .45; b = N.new('ShaderNodeMixShader'); b.inputs[0].default_value = thau; o = N.new('ShaderNodeOutputMaterial'); L.new(d.outputs[0], a.inputs[1]); L.new(s.outputs[0], a.inputs[2]); L.new(a.outputs[0], b.inputs[1]); L.new(t.outputs[0], b.inputs[2]); L.new(b.outputs[0], o.inputs[0]); M[ten] = m
def vatlieu():
    mat('nhom', (.030, .029, .029), .42, .3, bump=.03, bs=900); mat('tuong', (.62, .52, .39), .85, bump=.12, bs=120); mat('tran', (.78, .74, .67), .9); mat('gach', (.40, .365, .315), .06, van='gach', tl=.8); mat('ron', (.16, .145, .125), .7)
    mat('oc', (.25, .135, .065), .42, van='go', tl=3.2, truc=(7, 7, .5)); mat('soi', (.42, .28, .16), .45, van='go', tl=3.2, truc=(7, 7, .5)); mat('daT', (.80, .78, .74), .12, van='da', tl=1.1); mat('daD', (.030, .030, .034), .10, van='da', tl=1.6); mat('chauX', (.42, .39, .35), .6, bump=.3, bs=180); mat('daX', (.36, .355, .345), .45, bump=.4, bs=220); mat('den', (.015, .015, .017), .3)
    mat('manh', (.006, .007, .009), .08); mat('dong', (.62, .42, .17), .42, 1); mat('inox', (.62, .62, .60), .38, 1); mat('tham', (.22, .205, .185), 1, bump=1, bs=500); mat('goD', (.34, .068, .022), .26, van='go', tl=2.6, truc=(9, 9, .42)); mat('goDn', (.34, .068, .022), .26, van='go', tl=2.6, truc=(.42, 9, 9)); mat('len', (.80, .77, .72), .5)
    phat('hat', (1, .70, .36), 14); phat('den1', (1, .80, .55), 22); phat('chao', (1, .82, .58), 5); kinh(); vai('voan', (.80, .79, .76), .14); vai('voanD', (.80, .76, .68), .06); mat('tranh', (.70, .62, .50), .8, van='da', tl=2.5); mat('sofa', (.70, .665, .60), .95, bump=.9, bs=420); mat('sofaX', (.30, .315, .33), .95, bump=.9, bs=420); mat('goi', (.36, .17, .065), .95, bump=.9, bs=420); mat('goiX', (.13, .17, .13), .95, bump=.9, bs=420); mat('goiT', (.80, .77, .70), .95, bump=.9, bs=420)
def hop(x, y, z, m, vat=0, cha=None):
    (a, b), (c, d), (e, f) = [sorted(t) for t in (x, y, z)]; me = bpy.data.meshes.new('h'); V = [(a, c, e), (b, c, e), (b, d, e), (a, d, e), (a, c, f), (b, c, f), (b, d, f), (a, d, f)]
    me.from_pydata(V, [], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]); me.materials.append(M[m]); o = bpy.data.objects.new('h', me); bpy.context.scene.collection.objects.link(o)
    if vat: q = o.modifiers.new('v', 'BEVEL'); q.width = vat; q.segments = 2; q.harden_normals = True
    if cha: o.parent = cha
    return o
def tamKinh(x, y, z):
    me = bpy.data.meshes.new('k'); me.from_pydata([(x[0], y[0], z[0]), (x[1], y[0], z[0]), (x[1], y[0], z[1]), (x[0], y[0], z[1])], [], [(0, 1, 2, 3)]); me.materials.append(M['kinh']); bpy.context.scene.collection.objects.link(bpy.data.objects.new('k', me))
def do(ten, x, y, xoay=0, z=0, tl=1, mau=None, trai=0):   # đặt một món đồ: chân chạm sàn, tâm ở (x, y)
    S = bpy.context.scene
    if ten not in KHO:
        truoc = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{PH}/m/{ten}/{ten}.gltf'); moi_ = [o for o in bpy.data.objects if o not in truoc]; g = bpy.data.objects.new('g_' + ten, None); S.collection.objects.link(g); bpy.context.view_layer.update()
        P = [o.matrix_world @ Vector(c) for o in moi_ if o.type == 'MESH' for c in o.bound_box]; lo, hi = [Vector([f(p[i] for p in P) for i in range(3)]) for f in (min, max)]
        for o in moi_:
            if o.parent is None or o.parent not in moi_: o.parent = g; o.location -= Vector(((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, lo.z))
        KHO[ten] = (g, moi_); g['cao'] = hi.z - lo.z; g['dung'] = 0
    g, L = KHO[ten]
    if g['dung']:   # bản sao
        m = {}; [m.__setitem__(o, o.copy()) for o in L]; g2 = bpy.data.objects.new(g.name + '_', None); S.collection.objects.link(g2); [S.collection.objects.link(c) for c in m.values()]
        for o, c in m.items(): c.parent = m.get(o.parent, g2); c.matrix_parent_inverse = o.matrix_parent_inverse.copy()
        g2['cao'] = g['cao']; g = g2
    KHO[ten][0]['dung'] = 1; g.location = (x, y, z); g.rotation_euler = (0, 0, math.radians(xoay)); g.scale = (tl,) * 3
    if mau:   # nhuộm vải
        for o in g.children_recursive:
            if o.type == 'MESH':
                for s in o.material_slots:
                    k = s.material.name + '_n'
                    if k not in bpy.data.materials:
                        n = s.material.copy(); n.name = k; N, Lk = n.node_tree.nodes, n.node_tree.links; b = next((v for v in N if v.type == 'BSDF_PRINCIPLED'), None)
                        if b and b.inputs['Base Color'].links:
                            sk = b.inputs['Base Color'].links[0].from_socket; h = N.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value = mau[3]; h.inputs['Value'].default_value = mau[4]; x_ = N.new('ShaderNodeMix'); x_.data_type = 'RGBA'; x_.blend_type = 'MULTIPLY'; x_.inputs[0].default_value = 1; x_.inputs[7].default_value = (*mau[:3], 1); Lk.new(sk, h.inputs['Color']); Lk.new(h.outputs[0], x_.inputs[6]); Lk.new(x_.outputs[2], b.inputs['Base Color'])
                    s.link = 'OBJECT'; s.material = bpy.data.materials[k]
    return z + g['cao'] * tl
def cay(ds, x, y, z, tl, xoay=0):
    for ten in ds:
        a = ten.rsplit('_', 2)[0] if 'pachira' in ten else ten.rsplit('_', 1)[0]
        if ten not in bpy.data.objects:
            with bpy.data.libraries.load(f'{PH}/{a}/{a}.blend') as (s, d): d.objects = [ten]
        o = bpy.data.objects[ten].copy(); o.parent = None; o.location = (x, y, z); o.scale = (tl,) * 3; o.rotation_mode = 'XYZ'; o.rotation_euler = (0, 0, xoay); bpy.context.scene.collection.objects.link(o)
def chau(x, y, r, h, m='len'): 
    n = 48; pr = [(r * .72, 0), (r * .9, h * .4), (r, h), (r - .02, h), (r - .03, h - .05), (0, h - .05)]; V = [(q * math.cos(6.28318 * i / n), q * math.sin(6.28318 * i / n), z) for q, z in pr for i in range(n)]; F_ = [(a * n + i, a * n + (i + 1) % n, (a + 1) * n + (i + 1) % n, (a + 1) * n + i) for a in range(len(pr) - 1) for i in range(n)]
    me = bpy.data.meshes.new('c'); me.from_pydata(V, [], F_); me.materials.append(M[m]); [setattr(p, 'use_smooth', True) for p in me.polygons]; o = bpy.data.objects.new('c', me); o.location = (x, y, 0); bpy.context.scene.collection.objects.link(o)
def cayLon(x, y, tl=1, xoay=0): chau(x, y, .20 * tl, .38 * tl); cay(['pachira_aquatica_01_bark_c', 'pachira_aquatica_01_leaves_c'], x, y, .32 * tl, .72 * tl, xoay); cay(['pachira_aquatica_01_bark_d', 'pachira_aquatica_01_leaves_d'], x + .03, y + .03, .32 * tl, .62 * tl, xoay + 2)
def den(x, y, z, r=.045): 
    me = bpy.data.meshes.new('d'); n = 32; me.from_pydata([(r * math.cos(6.28318 * i / n), r * math.sin(6.28318 * i / n), 0) for i in range(n)], [], [tuple(range(n))]); me.materials.append(M['den1']); o = bpy.data.objects.new('d', me); o.location = (x, y, z - .004); bpy.context.scene.collection.objects.link(o)
    l = bpy.data.lights.new('s', 'SPOT'); l.energy = 34; l.color = (1, .80, .56); l.spot_size = 1.7; l.spot_blend = .9; l.shadow_soft_size = .05; q = bpy.data.objects.new('s', l); q.location = (x, y, z - .03); bpy.context.scene.collection.objects.link(q)
def bong(x, y, z, w, h, e, xoay=(0, 0, 0), mau=(1, .84, .62)):
    l = bpy.data.lights.new('a', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = w, h; l.energy = e; l.color = mau; q = bpy.data.objects.new('a', l); q.location = (x, y, z); q.rotation_euler = xoay; q.visible_camera = False; q.visible_glossy = False; bpy.context.scene.collection.objects.link(q)
def rem(x0, x1, z0, z1, y, kieu, phia, hat=1):   # rèm xếp nếp; buoc: vén về một bên, thắt ở 0,42 chiều cao
    R = random.Random(int(x0 * 1000) + 7 + hat); w = x1 - x0; song = max(4, round(w / .085)); nx, nz = song * 14, 40; V = []; pha = [R.uniform(-.7, .7) for _ in range(song + 2)]; bien = [R.uniform(.65, 1.15) for _ in range(song + 2)]
    for j in range(nz + 1):
        v = j / nz; z = z0 + (z1 - z0) * v
        if kieu == 'buoc': t = .40; k = .42 + .58 * ((v - t) / (1 - t)) ** .75 if v > t else .42 + .20 * ((t - v) / t) ** .8
        else: k = 1 - .03 * math.sin(v * 3)
        for i in range(nx + 1):
            u = i / nx; q = u * song; a = int(q); ph = pha[a] * (1 - (q - a)) + pha[a + 1] * (q - a); bi = bien[a] * (1 - (q - a)) + bien[a + 1] * (q - a)
            s = math.sin(6.28318 * q + ph * (.4 + .6 * (1 - v))); bd = .028 * bi * (.55 + .45 * min(1, (1 - v) * 3)) * (1.25 - .35 * (k < .6)); V.append((x0 + u * w * k if phia < 0 else x1 - u * w * k, y + bd * s + .006 * math.sin(31 * u + 9 * v), z))
    me = bpy.data.meshes.new('r'); me.from_pydata(V, [], [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(nz) for i in range(nx)]); me.materials.append(M['voan']); [setattr(p, 'use_smooth', True) for p in me.polygons]; o = bpy.data.objects.new('r', me); bpy.context.scene.collection.objects.link(o)
    if kieu == 'buoc': zt = z0 + (z1 - z0) * .40; a, b = (x0 - .01, x0 + w * .425) if phia < 0 else (x1 - w * .43, x1 + .01); hop((a, b), (y - .06, y + .06), (zt - .035, zt + .035), 'voanD', .012)
def tranh(x, y, z, w, h, xoay=0, kieu=0):
    g = bpy.data.objects.new('tr', None); bpy.context.scene.collection.objects.link(g); hop((-w / 2, w / 2), (-.03, 0), (-h / 2, h / 2), 'den', .003, g); hop((-w / 2 + .02, w / 2 - .02), (-.032, -.02), (-h / 2 + .02, h / 2 - .02), 'len', 0, g); hop((-w / 2 + .07, w / 2 - .07), (-.034, -.02), (-h / 2 + .07, h / 2 - .07), 'tranh', 0, g)
    R = random.Random(int(w * 100) + kieu); [hop((p - q, p + q), (-.0345 - .0004 * i, -.02), (r - s, r + s), ['oc', 'daD', 'dong', 'tham'][i % 4], 0, g) for i in range(5) for p, r, q, s in [(R.uniform(-.25, .25) * w, R.uniform(-.25, .25) * h, R.uniform(.03, .13) * w, R.uniform(.03, .16) * h)]]
    g.location = (x, y, z); g.rotation_euler = (0, 0, math.radians(xoay))
def tivi(x, y, z, w=1.45): hop((x - w / 2, x + w / 2), (y - .045, y), (z, z + w * .563), 'manh', .004)
def goi(cha, x, y, z, c, vat, xoay, nga=-18):   # gối tựa phồng giữa
    n = 20; V = []; I = lambda i, j, t: t * (n + 1) ** 2 + j * (n + 1) + i
    for t in (-1, 1):
        for j in range(n + 1):
            for i in range(n + 1): u, v = 2 * i / n - 1, 2 * j / n - 1; p = max(0, (1 - u ** 4) * (1 - v ** 4)) ** .55; k = 1 - .07 * (1 - abs(u * v)) * (u * u + v * v) / 2; V.append((u * c / 2 * k, t * .075 * p, v * c / 2 * k + c / 2))
    me = bpy.data.meshes.new('g'); me.from_pydata(V, [], [q for t in (0, 1) for i in range(n) for j in range(n) for q in [(I(i, j, t), I(i + 1, j, t), I(i + 1, j + 1, t), I(i, j + 1, t))[::1 if t == 0 else -1]]]); me.materials.append(M[vat]); [setattr(p, 'use_smooth', True) for p in me.polygons]
    o = bpy.data.objects.new('g', me); o.parent = cha; o.location = (x, y, z); o.rotation_euler = (math.radians(nga), 0, math.radians(xoay)); bpy.context.scene.collection.objects.link(o)
def sofa(x, y, xoay, w=2.5, vat='sofa', L=0, mau=('goi', 'goiT', 'goiX')):   # sofa vải hiện đại, mặt trước quay về -Y; L: 1 có đoạn dài bên phải, -1 bên trái
    g = bpy.data.objects.new('sf', None); bpy.context.scene.collection.objects.link(g); H = lambda a, b, c, r=.035: (lambda o: (setattr(o.modifiers['v'], 'segments', 5), [setattr(p, 'use_smooth', True) for p in o.data.polygons]))(hop(a, b, c, vat, r, g))
    hop((-w / 2 + .05, w / 2 - .05), (-.40, .42), (.05, .12), 'den', .004, g); H((-w / 2, w / 2), (-.44, .46), (.11, .27)); H((-w / 2, -w / 2 + .20), (-.45, .46), (.11, .60), .05); H((w / 2 - .20, w / 2), (-.45, .46), (.11, .60), .05); H((-w / 2 + .18, w / 2 - .18), (.26, .47), (.2, .74), .05)
    n = 3 if w > 2.3 else 2; q = (w - .40) / n
    for i in range(n): a = -w / 2 + .20 + q * i; H((a + .004, a + q - .004), (-.46, .26), (.265, .43), .045); H((a + .008, a + q - .008), (.10, .30), (.42, .80), .06)
    if L: a = w / 2 - .20 - q if L > 0 else -w / 2 + .20; H((a + .004, a + q - .004), (-1.25, -.40), (.11, .27)); H((a + .004, a + q - .004), (-1.27, -.455), (.265, .43), .045)
    for i, (p, c, r) in enumerate(((-w / 2 + .42, .44, 14), (-w / 2 + .72, .38, -8), (w / 2 - .42, .44, -12), (w / 2 - .74, .36, 9))): goi(g, p, .02 - .05 * (i % 2), .43, c, mau[i % len(mau)], r)
    g.location = (x, y, 0); g.rotation_euler = (0, 0, math.radians(xoay))
def ban(x, y, w=1.7, h=.75):   # bàn ăn mặt gỗ, chân sắt sơn đen
    hop((x - w / 2, x + w / 2), (y - .43, y + .43), (h - .04, h), 'soi', .006); [hop((x + a * (w / 2 - .12) - .025, x + a * (w / 2 - .12) + .025), (y + b * .34 - .025, y + b * .34 + .025), (0, h - .04), 'den', .003) for a in (-1, 1) for b in (-1, 1)]; hop((x - w / 2 + .1, x + w / 2 - .1), (y - .36, y + .36), (h - .09, h - .04), 'den', .003)
def denThong(x, y, z, zt):   # chùm đèn thả ba bóng tròn
    for i, (a, b, c) in enumerate(((-.24, 0, 0), (.05, .1, .13), (.27, -.05, -.05))):
        hop((x + a - .003, x + a + .003), (y + b - .003, y + b + .003), (z + c, zt), 'den'); bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=24, radius=.085, location=(x + a, y + b, z + c)); o = bpy.context.object; o.data.materials.append(M['chao']); bpy.ops.object.shade_smooth()
def lam(x0, x1, y, z0, z1, m, b=.038, k=.022): 
    hop((x0, x1), (y - .012, y), (z0, z1), 'den'); n = int((x1 - x0) / (b + k)); [hop((x0 + i * (b + k), x0 + i * (b + k) + b), (y - .034, y - .012), (z0, z1), m, .002) for i in range(n)]
def lampCay(x, y): 
    for a in range(3): t = 6.283 * a / 3 + .4; o = hop((-.011, .011), (-.011, .011), (0, 1.22), 'soi', .003); o.location = (x + .24 * math.cos(t), y + .24 * math.sin(t), 0); o.rotation_euler = Vector((-.24 * math.cos(t), -.24 * math.sin(t), 1.2)).to_track_quat('Z', 'Y').to_euler()
    n = 48; V = [(r * math.cos(6.28318 * i / n), r * math.sin(6.28318 * i / n), z) for r, z in ((.21, 0), (.165, .28)) for i in range(n)]; me = bpy.data.meshes.new('l'); me.from_pydata(V, [], [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]); me.materials.append(M['chaoV']); [setattr(p, 'use_smooth', True) for p in me.polygons]; o = bpy.data.objects.new('l', me); o.location = (x, y, 1.18); bpy.context.scene.collection.objects.link(o)
    l = bpy.data.lights.new('p', 'POINT'); l.energy = 16; l.color = (1, .76, .48); l.shadow_soft_size = .05; q = bpy.data.objects.new('p', l); q.location = (x, y, 1.33); bpy.context.scene.collection.objects.link(q)
BE = (1, .97, .92, .35, 1.25); XAMV = (.80, .84, .88, .15, .95); NAU = (.95, .72, .52, .8, .8); REU = (.62, .72, .52, .5, .8); KEM = (1, .95, .86, .5, 1.5)
def phong(P, X0, X1, Zt, sau=6.6, cx=None):   # hộp phòng (X0..X1, 0,12..sau), trần giật cấp hắt sáng, đồ đạc theo kiểu P
    Y0 = .14; W = X1 - X0; cx = (X0 + X1) / 2 if cx is None else cx; T = .8   # gạch bóng 80x80
    hop((X0, X1), (Y0 - .14, sau), (-.02, -.002), 'ron'); nx, ny = int(W / T) + 2, int(sau / T) + 2
    for i in range(nx):
        for j in range(ny):
            a, b = X0 + i * T, Y0 - .12 + j * T
            if a < X1: hop((a + .001, min(a + T - .001, X1)), (b + .001, b + T - .001), (-.012, 0), 'gach', 0)
    hop((X0 - .1, X0), (.02, sau), (0, Zt + .3), 'tuong'); hop((X1, X1 + .1), (.02, sau), (0, Zt + .3), 'tuong'); hop((X0, X1), (sau, sau + .1), (0, Zt + .3), 'tuong'); [hop(q, r, (0, .09), 'len', .003) for q, r in (((X0, X0 + .014), (Y0, sau)), ((X1 - .014, X1), (Y0, sau)), ((X0, X1), (sau - .014, sau)))]
    v = .62; hop((X0, X1), (.02, .25 + v), (Zt, Zt + .06), 'tran'); hop((X0, X1), (sau - v, sau), (Zt, Zt + .06), 'tran'); hop((X0, X0 + v), (.25 + v, sau - v), (Zt, Zt + .06), 'tran'); hop((X1 - v, X1), (.25 + v, sau - v), (Zt, Zt + .06), 'tran'); hop((X0, X1), (.02, sau), (Zt + .24, Zt + .3), 'tran')
    a0, a1, b0, b1 = X0 + v, X1 - v, .25 + v, sau - v; hop((a0 - .05, a1 + .05), (b1 + .02, b1 + .06), (Zt + .07, Zt + .09), 'hat'); hop((a0 - .06, a0 - .02), (b0, b1), (Zt + .07, Zt + .09), 'hat'); hop((a1 + .02, a1 + .06), (b0, b1), (Zt + .07, Zt + .09), 'hat'); hop((a0, a1), (b0 - .06, b0 - .02), (Zt + .07, Zt + .09), 'hat')
    [den(x, y, Zt) for x in (X0 + .33, X1 - .33) for y in (1.3, 3.2, 5.1) if y < sau]; [den(x, sau - .33, Zt) for x in (cx - 1.1, cx + 1.1)]; bong(cx, sau * .45, Zt + .2, W * .6, sau * .5, 34); bong(cx, 1.0, Zt - .02, W * .7, 1.2, 12)
    ys = sau - .001
    if P == 'A':   # sofa kê sát tường sau, tranh lớn, đèn cây
        lam(X0 + .3, X0 + 1.5, ys, 0, Zt, 'soi'); tranh(cx + .35, ys, 1.62, 1.7, .85, 0, 3); sofa(cx + .35, sau - .55, 0, 2.7, 'sofa', 1); do('modern_arm_chair_01', cx - 1.45, sau - 1.75, 62, mau=XAMV); do('coffee_table_round_01', cx + .35, sau - 1.95); do('ceramic_vase_03', cx + .22, sau - 1.9, 0, .49, .8);
        hop((cx - 1.2, cx + 1.9), (sau - 3.0, sau - 1.0), (0, .012), 'tham', .004); lampCay(X1 - .5, sau - .6); cayLon(X0 + .5, sau - 1.0, 1.15, 1); denThong(cx + .35, sau - 2.0, Zt - .62, Zt + .24)
    if P == 'B':   # sofa bên phải, bàn ăn và tủ bếp phía sau
        hop((X0 + .4, X0 + 3.1), (sau - .6, sau), (0, .86), 'oc', .004); hop((X0 + .4, X0 + 3.1), (sau - .63, sau), (.86, .90), 'daT', .004); hop((X0 + .4, X0 + 3.1), (sau - .35, sau), (1.5, 2.25), 'oc', .004); hop((X0 + .4, X0 + 3.1), (sau - .02, sau - .001), (.9, 1.5), 'daT'); hop((X0 + .45, X0 + 3.05), (sau - .30, sau - .28), (1.485, 1.5), 'hat'); [hop((X0 + .4 + .675 * i - .002, X0 + .4 + .675 * i + .002), (sau - .602, sau - .3), (.1, .86), 'den') for i in range(1, 4)]; [hop((X0 + .4 + .675 * i - .002, X0 + .4 + .675 * i + .002), (sau - .352, sau - .3), (1.5, 2.25), 'den') for i in range(1, 4)]
        ban(X0 + 1.75, sau - 1.9); [do('dining_chair_02', X0 + 1.75 + a, sau - 1.9 + b, c) for a, b, c in ((-.5, -.72, 180), (.35, -.72, 175), (-.45, .72, 0), (.4, .72, 5))]; do('ceramic_vase_01', X0 + 1.75, sau - 1.9, 0, .75, .7); denThong(X0 + 1.75, sau - 1.9, 1.75, Zt + .24)
        sofa(X1 - .55, 2.75, -90, 2.5, 'sofa', 0, ('goiX', 'goiT')); do('modern_coffee_table_01', X1 - 1.85, 2.75, 0); do('ceramic_vase_02', X1 - 1.85, 2.9, 0, .39, .7); hop((X1 - 2.75, X1 - .5), (1.35, 4.1), (0, .012), 'tham', .004); do('mid_century_lounge_chair', X0 + .95, 2.4, 60, mau=XAMV); tranh(X1 - .001, 2.8, 1.65, 1.3, .8, -90, 1); cayLon(X1 - .5, 4.7, 1.2, 2)
        if W > 6.4: tranh(cx + 1.45, ys, 1.68, 1.7, .85, 0, 3); sofa(cx + 1.45, sau - .55, 0, 2.3, 'sofaX', 0, ('goi', 'goiT')); do('coffee_table_round_01', cx + 1.45, sau - 1.85, tl=.85); cayLon(cx + .1, sau - .55, 1.2, 1); lampCay(cx + 2.85, sau - .5)   # nhà ngang rộng: lấp mảng tường trống bên phải
    if P == 'C':   # tường đá có tivi, sofa quay lưng một bên
        hop((cx - 1.3, cx + 1.5), (sau - .05, sau), (0, Zt), 'daT', .003); lam(cx + 1.52, cx + 2.4, ys, 0, Zt, 'oc'); lam(cx - 2.2, cx - 1.32, ys, 0, Zt, 'oc'); tivi(cx + .1, sau - .05, 1.02, 1.6); do('modern_wooden_cabinet', cx + .1, sau - .42, 0, tl=.95); do('ceramic_vase_01', cx - .85, sau - .42, 0, .64); do('ceramic_vase_04', cx + 1.05, sau - .42, 0, .64, .9)
        sofa(X1 - .55, 3.3, -90, 2.6, 'sofa', 1); do('modern_coffee_table_02', cx + .15, 3.35, 0); do('ceramic_vase_03', cx + .1, 3.4, 0, .37, .8); do('wooden_bowl_01', cx + .4, 3.15, 0, .37); hop((cx - 1.1, X1 - .5), (2.1, 4.6), (0, .012), 'tham', .004); do('modern_arm_chair_01', cx - 1.55, 3.7, 80, mau=NAU); cayLon(X0 + .55, sau - .8, 1.25, 3); denThong(cx + .1, 3.35, Zt - .55, Zt + .24); tranh(X1 - .001, 3.3, 1.7, 1.5, .8, -90, 2)
    if P == 'D':   # đi văng quay lưng ra cửa, tranh đôi, kệ gỗ
        lam(cx - .9, cx + 1.4, ys, 0, Zt, 'soi'); tranh(cx - .15, sau - .035, 1.65, .7, .95, 0, 4); tranh(cx + .7, sau - .035, 1.65, .7, .95, 0, 9); do('modern_wooden_cabinet', cx + .25, sau - .42, 0, mau=(1, .9, .8, 1, 1.1)); do('ceramic_vase_02', cx - .4, sau - .4, 0, .68); do('ceramic_vase_03', cx + 1.0, sau - .4, 0, .68, .9)
        sofa(X0 + .55, 3.5, 90, 1.9, 'sofaX', 0, ('goiT', 'goi')); sofa(cx + .55, 4.95, 0, 2.5, 'sofa', 0, ('goiX', 'goi')); do('modern_coffee_table_02', cx + .3, 3.35, 0, tl=.95); do('wooden_bowl_01', cx + .45, 3.3, 0, .35); do('ceramic_vase_01', cx + .1, 3.5, 0, .35, .7); hop((cx - 1.4, cx + 1.8), (2.2, 4.6), (0, .012), 'tham', .004); do('mid_century_lounge_chair', X1 - .85, 3.0, -70, mau=XAMV); cayLon(X1 - .5, sau - 1.0, 1.25, 2.5); lampCay(X0 + .5, sau - .7); denThong(cx + .3, 3.35, Zt - .55, Zt + .24)
    if P == 'E':   # bàn ăn trước, sofa phía sau, vách gỗ
        hop((cx - 2.4, cx - .2), (sau - .04, sau), (0, Zt), 'soi', .002); [hop((cx - 2.4 + .55 * i - .003, cx - 2.4 + .55 * i + .003), (sau - .043, sau - .03), (0, Zt), 'den') for i in range(1, 4)]; tranh(cx - 1.3, sau - .04, 1.65, 1.5, .8, 0, 7); hop((cx + .5, cx + 2.2), (sau - .03, sau - .001), (0, 2.3), 'oc'); hop((cx + .5, cx + 2.2), (sau - .42, sau - .03), (0, .55), 'len', .003); [hop((cx + .5, cx + 2.2), (sau - .34, sau - .03), (.95 + .42 * i, .98 + .42 * i), 'oc', .002) for i in range(4)]; [hop((x - .015, x + .015), (sau - .34, sau - .03), (.55, 2.24), 'oc', .002) for x in (cx + .515, cx + 1.35, cx + 2.185)]; [hop((cx + .53, cx + 2.17), (sau - .05, sau - .032), (.93 + .42 * i, .948 + .42 * i), 'hat') for i in range(4)]; [do(t, cx + x, sau - .2, 0, z, .75) for t, x, z in (('ceramic_vase_01', .8, .55), ('ceramic_vase_03', 1.05, .98), ('ceramic_vase_02', 1.75, .55), ('ceramic_vase_04', 1.95, .98), ('ceramic_vase_04', .8, 1.40), ('ceramic_vase_03', 1.6, 1.82))]; [hop((cx + x + .034 * i, cx + x + .034 * i + .028), (sau - .24, sau - .06), (z, z + .21 + .03 * ((i * 7) % 4) / 3), ['goi', 'goiT', 'goiX', 'len', 'sofaX', 'oc'][(i * 5 + int(x * 10)) % 6], .002) for x, z in ((1.45, .98), (1.5, 1.40), (.62, 1.82)) for i in range(9)]
        hop((cx - 1.13, cx - .27), (1.9, 3.6), (.71, .75), 'soi', .006); [hop((cx - .7 + a * .33 - .025, cx - .7 + a * .33 + .025), (2.75 + b * .72 - .025, 2.75 + b * .72 + .025), (0, .71), 'den', .003) for a in (-1, 1) for b in (-1, 1)]; [do('dining_chair_02', cx - .7 + a, 2.75 + b, c) for a, b, c in ((-.78, .35, 90), (-.78, -.4, 95), (.78, .4, -90), (.78, -.35, -84))]; do('ceramic_vase_01', cx - .7, 2.85, 0, .75, .8); denThong(cx - .7, 2.75, 1.7, Zt + .24)
        sofa(X1 - .55, 3.6, -90, 2.5, 'sofa', 0, ('goi', 'goiT')); do('coffee_table_round_01', X1 - 1.95, 3.7, 0, tl=.75); cayLon(X0 + .55, 3.3, 1.35, 1.2); do('modern_wooden_cabinet', cx - 1.3, sau - .42, 0, tl=.85); do('ceramic_vase_04', cx - 2.0, sau - .4, 0, .58); do('ceramic_vase_03', cx - .7, sau - .4, 0, .58)
    if P == 'G':   # bộ bàn ghế gỗ kiểu nhà quê khá giả
        hop((cx - 1.4, cx + 1.4), (sau - .05, sau), (0, Zt), 'soi', .002); [hop((cx - 1.4 + .7 * i - .004, cx - 1.4 + .7 * i + .004), (sau - .053, sau - .04), (0, Zt), 'den') for i in range(1, 4)]; tranh(cx, sau - .05, 1.72, 1.7, .8, 0, 5); do('chinese_console_table', cx, sau - .3, 0); do('ceramic_vase_01', cx - .6, sau - .3, 0, .66); do('ceramic_vase_04', cx + .6, sau - .3, 0, .66);
        do('chinese_sofa', cx, sau - 1.15, 0); do('chinese_tea_table', cx, sau - 2.25, 0, tl=1.15); do('tea_set_01', cx + .1, sau - 2.2, 25, .575); do('ceramic_vase_03', cx - .2, sau - 2.35, 0, .575, .7); do('gallinera_chair', cx - 1.35, sau - 2.2, 90, tl=1.05); do('gallinera_chair', cx + 1.35, sau - 2.2, -90, tl=1.05); do('gallinera_chair', cx - 1.35, sau - 2.95, 84, tl=1.05); hop((cx - 1.0, cx + 1.0), (sau - 3.1, sau - 1.4), (0, .010), 'tham', .003); cayLon(X0 + .5, sau - .8, 1.3, 1.7); cayLon(X1 - .5, sau - .8, 1.2, .3); denThong(cx, sau - 2.2, Zt - .5, Zt + .24)
    if P in ('S', 'S2'):   # phòng sau cửa sổ
        m = 'soi' if P == 'S' else 'oc'; lam(cx - 1.5, cx + 1.5, ys, 0, Zt, m); tranh(cx + .1, sau - .035, 1.62, 1.3, .8, 0, 6 if P == 'S' else 2); sofa(cx, sau - .55, 0, 2.4, 'sofa' if P == 'S' else 'sofaX', 0, ('goi', 'goiT', 'goiX')); lampCay(cx + 1.6, sau - .5); cayLon(cx - 1.65, sau - .6, 1.35, 1); do('coffee_table_round_01', cx + .2, sau - 1.45, 0, tl=.7); do('ceramic_vase_01', cx + .2, sau - 1.45, 0, .345, .7)
def cuaKinh(c, X0, X1, Z0, Z1):   # khung nhôm: khung bao 5 cm, mỗi cánh có thanh dọc 6,5 cm, ô thoáng trên
    W, H = X1 - X0, Z1 - Z0; b = .05; s = .062; y0, y1 = 0, .09; day = .085; zt = Z1 - H * c['thoang'] if c['thoang'] else Z1 - b + .02; V = .0025
    hop((X0, X0 + b), (y0, y1), (Z0, Z1), 'nhom', V); hop((X1 - b, X1), (y0, y1), (Z0, Z1), 'nhom', V); hop((X0 + b, X1 - b), (y0, y1), (Z1 - b, Z1), 'nhom', V); hop((X0 + b, X1 - b), (y0, y1), (Z0, Z0 + .028), 'nhom', V)
    if c['thoang']:
        hop((X0 + b, X1 - b), (y0, y1), (zt - .035, zt + .035), 'nhom', V); mx = [X0 + b] + [X0 + W * t for t in c['do']] + [X1 - b]; [hop((x - .03, x + .03), (y0 + .005, y1), (zt + .035, Z1 - b), 'nhom', V) for x in mx[1:-1]]; tamKinh((X0 + b, X1 - b), (.045, .049), (zt + .03, Z1 - b))
    x = X0 + b; w = W - 2 * b; ds = []; mo = c.get('mo', ())
    for i, k in enumerate(c['canh']):
        a, e = x + .003, x + w * k - .003; x += w * k; z0, z1 = Z0 + .032, zt - .038 if c['thoang'] else Z1 - b - .003; ds.append((a, e, z0, z1))
        if i in mo: continue
        cua = [hop((a, a + s), (.014, .072), (z0, z1), 'nhom', V), hop((e - s, e), (.014, .072), (z0, z1), 'nhom', V), hop((a + s, e - s), (.014, .072), (z0, z0 + day), 'nhom', V), hop((a + s, e - s), (.014, .072), (z1 - s, z1), 'nhom', V)]
        if i and i not in mo and i - 1 not in mo: hop((a - .02, a + .014), (.074, .080), (z0, z1), 'nhom')
        t = .012; [hop(p, (.030, .056), q, 'den') for p, q in (((a + s, a + s + t), (z0 + day, z1 - s)), ((e - s - t, e - s), (z0 + day, z1 - s)), ((a + s, e - s), (z0 + day, z0 + day + t)), ((a + s, e - s), (z1 - s - t, z1 - s)))]
        tamKinh((a + s, e - s), (.041, .045), (z0 + day, z1 - s))
        if c.get('song'): n = c['song']; [hop((a + s, e - s), (.080, .092), (z0 + day + (z1 - s - z0 - day) * j / n - .006, z0 + day + (z1 - s - z0 - day) * j / n + .006), 'len', .003) for j in range(1, n)]
    if c.get('bay'): return
    if mo:
        for i, p in ((mo[0], 0), (mo[-1], 1)):   # cánh mở áp vào cánh cố định: chỉ thấy tay nắm và mép
            a, e, z0, z1 = ds[i]; q = a if p == 0 else e; r = -1 if p == 0 else 1; hop((q, q + r * .055), (-.012, .014), (z0, z1), 'nhom', V); hop((q + r * .012, q + r * .040), (-.055, -.012), (1.0, 1.02), 'den', .003); hop((q + r * .012, q + r * .13), (-.060, -.045), (1.0, 1.02), 'den', .004); hop((q + r * .010, q + r * .042), (-.018, -.012), (.88, 1.10), 'den', .002)
    if c.get('tay'):
        i, k = c['tay']; ben = [(ds[i - 1][1], -1), (ds[i][0], 1)] if len(c['canh']) == 4 else [(ds[i][0], 1)]
        for q, r in ben:
            xg = q + r * .032
            if k == 'dai': hop((xg - .011, xg + .011), (-.052, -.034), (.80, 1.32), 'inox', .006); [hop((xg - .007, xg + .007), (-.036, .016), (z, z + .014), 'inox') for z in (.87, 1.24)]
            else: hop((xg - .017, xg + .017), (.002, .014), (.88, 1.12), 'den', .003); hop((xg - .009, xg + .009), (-.040, .006), (1.02, 1.04), 'den', .003); hop((xg - .009, xg + r * .125), (-.050, -.034), (1.02, 1.04), 'den', .005); hop((xg - .006, xg + .006), (-.002, .006), (.935, .955), 'inox', .002)
def cuaGo(X0, X1, Z0, Z1):   # cửa gỗ bốn cánh: hai cánh giữa pa nô, hai cánh bên có kính, ô thoáng
    W, H = X1 - X0, Z1 - Z0; V = .004; b = .065; zt = Z0 + H * .845
    def khung(a, e, z0, z1, sx, sd, y=(.02, .075), vat='goD', vn='goDn'): hop((a, a + sx), y, (z0, z1), vat, V); hop((e - sx, e), y, (z0, z1), vat, V); hop((a + sx, e - sx), y, (z0, z0 + sd), vn, V); hop((a + sx, e - sx), y, (z1 - sx, z1), vn, V)
    hop((X0, X0 + b), (0, .1), (Z0, Z1), 'goD', V); hop((X1 - b, X1), (0, .1), (Z0, Z1), 'goD', V); hop((X0 + b, X1 - b), (0, .1), (Z1 - b, Z1), 'goDn', V); hop((X0 + b, X1 - b), (-.004, .1), (zt - .035, zt + .035), 'goDn', V)
    xs = [X0 + b, X0 + W * .215, X0 + W * .785, X1 - b]; [hop((x - .03, x + .03), (-.002, .1), (Z0, Z1 - b), 'goD', V) for x in xs[1:3]]
    for a, e in ((xs[0], xs[1] - .03), (xs[1] + .03, xs[2] - .03), (xs[2] + .03, xs[3])):   # ô thoáng
        khung(a, e, zt + .035, Z1 - b, .03, .03); tamKinh((a, e), (.045, .049), (zt + .035, Z1 - b))
    for a, e in ((xs[0], xs[1] - .03), (xs[2] + .03, xs[3])): hop((a, a + .02), (.076, .082), (Z0, zt), 'goD'); hop((e - .02, e), (.076, .082), (Z0, zt), 'goD'); khung(a + .002, e - .002, Z0 + .004, zt - .038, .10, .17); tamKinh((a, e), (.045, .049), (Z0, zt - .04))
    g = (xs[1] + xs[2]) / 2
    for a, e in ((xs[1] + .032, g - .0015), (g + .0015, xs[2] - .032)):
        z0, z1 = Z0 + .004, zt - .038; k = z0 + (z1 - z0) * .33; khung(a, e, z0, z1, .115, .17); hop((a + .115, e - .115), (.02, .075), (k - .07, k + .07), 'goDn', V)
        for p, q in ((z0 + .17, k - .07), (k + .07, z1 - .115)): hop((a + .11, e - .11), (.052, .07), (p, q), 'goD'); hop((a + .150, e - .150), (.030, .060), (p + .04, q - .04), 'goD', .014); [hop(u, (.026, .05), v, 'goD', .006) for u, v in (((a + .115, a + .130), (p, q)), ((e - .130, e - .115), (p, q)), ((a + .115, e - .115), (p, p + .015)), ((a + .115, e - .115), (q - .015, q)))]
    hop((g - .012, g + .012), (.010, .022), (Z0 + .01, zt - .04), 'goD', .004); xg = g + .045; hop((xg - .02, xg + .02), (.008, .02), (.88, 1.16), 'dong', .004); hop((xg - .009, xg + .009), (-.04, .01), (1.04, 1.06), 'dong', .003); hop((xg - .009, xg + .13), (-.052, -.036), (1.04, 1.06), 'dong', .007)
def lamCua(ten):
    c = CUA[ten]; moi(); vatlieu(); phat('chaoV', (1, .80, .52), 1.6); S = bpy.context.scene; x0, y0, x1, y1 = c['o'] if 'xep' not in c else [c['xep'][i] for i in (0, 2, 1, 3)]; k = (y1 - y0) / c['cao']; d = F / k; bay = c.get('bay', 0); mat_ = (y1 - 1280) / k + bay
    X0, X1 = (x0 - 2560) / k, (x1 - 2560) / k; g = c.get('guong', 0); Z0, Z1 = bay, bay + c['cao']
    if g: X0, X1 = -X1, -X0; c = dict(c, canh=c.get('canh', ())[::-1], do=[1 - t for t in c.get('do', ())][::-1])
    if c.get('go'): cuaGo(X0, X1, Z0, Z1)
    elif 'xep' in c:   # cửa xếp: ba cánh gấp mỗi bên, ray trên dưới
        hop((X0 - .02, X1 + .02), (.0, .1), (Z1 - .06, Z1), 'nhom', .003); hop((X0, X1), (.02, .1), (-.012, .004), 'nhom')
        for q, r in ((X0, -1), (X1, 1)):
            for i in range(3):
                n = bpy.data.objects.new('n', None); S.collection.objects.link(n); u = .50; z0, z1 = .012, Z1 - .02; P = lambda a, y, z, m, v=.003: hop(a, y, z, m, v, n); P((0, .065), (0, .045), (z0, z1), 'nhom'); P((u - .065, u), (0, .045), (z0, z1), 'nhom'); P((.065, u - .065), (0, .045), (z0, z0 + .085), 'nhom'); P((.065, u - .065), (0, .045), (z1 - .065, z1), 'nhom'); tamKinh((.065, u - .065), (.022, .026), (z0 + .085, z1 - .065)); bpy.context.scene.collection.objects[-1].parent = n
                n.location = (q + r * .055 * i, .01 - .006 * i, 0); n.rotation_euler = (0, 0, math.radians(-115 if r < 0 else -65)); 
    else: cuaKinh(c, X0, X1, Z0, Z1)
    ra = .75 if not bay else 1.2; Zt = Z1 + (.10 if not bay else .25); q = (d + 2.6) / d; phong(c['phong'], X0 - ra, X1 + ra, Zt, {'A': 5.3, 'C': 5.8, 'G': 5.2}.get(c['phong'], 6.2)) if not bay else phong(c['phong'], min(X0 - ra, X0 * q - 1), max(X1 + ra, X1 * q + 1), Zt, 2.75, (X0 + X1) / 2 * q)
    [hop(p, (.02, .22), q, 'tuong') for p, q in (((X0 - ra - .1, X0 + .004), (0, Zt)), ((X1 - .004, X1 + ra + .1), (0, Zt)), ((X0, X1), (Z1 - .004, Zt + .3)))]; bay and hop((X0, X1), (.02, .22), (0, Z0 + .004), 'tuong')
    if 'xep' in c or 'o2' in c:   # tường ngoài ô cửa để trống cho ảnh gốc hiện qua
        m = bpy.data.materials.new('trong'); m.use_nodes = True; N = m.node_tree.nodes; N.clear(); m.node_tree.links.new(N.new('ShaderNodeHoldout').outputs[0], N.new('ShaderNodeOutputMaterial').inputs[0]); M['trong'] = m; [hop(p, (.012, .016), q, 'trong') for p, q in (((X0 - 9, X0), (-.01, 9)), ((X1, X1 + 9), (-.01, 9)), ((X0, X1), (Z1, 9)))]
    W = X1 - X0; b = .04
    if c['rem'] == 'kin': rem(X0 + b, X0 + W / 2 - .05, Z0 + .01, Z1 + .05, .30, 'thang', -1); rem(X0 + W / 2 + .03, X1 - b, Z0 + .01, Z1 + .05, .30, 'thang', 1)
    elif c['rem']: w = W * ({'thang': .20, 'buoc': .235}[c['rem']]); rem(X0 + b, X0 + b + w, .015 if not bay else Z0 - .05, Z1 + .04, .30, c['rem'], -1); rem(X1 - b - w, X1 - b, .015 if not bay else Z0 - .05, Z1 + .04, .30, c['rem'], 1); hop((X0 - .3, X1 + .3), (.28, .31), (Z1 + .03, Z1 + .055), 'den', .004)
    o2 = c.get('o2', c['o'])
    if c.get('bac'):   # ngạch cửa và bậc đá thẳng
        a, e = (o2[0] - 2560) / k * (d - .36) / d, (o2[2] - 2560) / k * (d - .36) / d
        if g: a, e = -e, -a
        hop((a, e), (-.36, .02), (-.035, 0), 'daD', .004); hop((a + .02, e - .02), (-.335, .02), (-.6, -.035), 'daX', .002)
    # trời vườn: ánh sáng ngoài và hình soi trong kính
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; N, L = w.node_tree.nodes, w.node_tree.links; e = N.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(f'{PH}/suburban_garden.hdr'); tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, 0, math.radians({'m01': 200, 'm02': 265, 'm03': 200, 'm07': 100, 'm08': 117, 'm13': 276, 'm14': 290, 'm15': 255}.get(ten[:3], int(ten[1:3]) * 53))); L.new(tc.outputs['Generated'], mp.inputs[0]); L.new(mp.outputs[0], e.inputs[0]); h = N.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value = .45; L.new(e.outputs[0], h.inputs['Color']); L.new(h.outputs[0], N['Background'].inputs[0]); N['Background'].inputs[1].default_value = float(os.environ.get('TROI', 2.2))
    bong(-1.5 if g else 1.5, -max(d * .9, 2.2), 3.6 + bay, 3, 2, 130 if c.get('go') else 14 if 'xep' in c else 95, (math.radians(52), 0, .35 if not g else -.35), (1, .97, .92))   # nắng trời dịu hắt lên khung cửa
    cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); S.collection.objects.link(co); S.camera = co; co.location = (0, -d, mat_); co.rotation_euler = (math.pi / 2, 0, 0); pw, ph = o2[2] - o2[0], o2[3] - o2[1]; m = max(pw, ph); cam.sensor_fit = 'AUTO'; cam.sensor_width = 36; cam.lens = 36 * F / m; cam.clip_start = .05
    mx = (o2[0] + o2[2]) / 2 - 2560; cam.shift_x = (-mx if g else mx) / m; cam.shift_y = (1280 - (o2[1] + o2[3]) / 2) / m
    S.render.engine = 'CYCLES'; C = S.cycles; C.samples = MAU; C.use_adaptive_sampling = True; C.adaptive_threshold = .025; C.use_denoising = True; C.denoiser = 'OPENIMAGEDENOISE'; C.max_bounces = 8; C.transparent_max_bounces = 16; C.sample_clamp_indirect = 4; C.caustics_reflective = C.caustics_refractive = False; C.blur_glossy = .5
    S.render.film_transparent = True; S.render.resolution_x, S.render.resolution_y = round(pw * TL), round(ph * TL); S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = float(os.environ.get('EV', .85)); S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'; S.render.image_settings.compression = 15; S.render.filepath = f'{RA}/{ten}.png'
    if os.environ.get('LUONG'): S.render.threads_mode = 'FIXED'; S.render.threads = int(os.environ['LUONG'])
    bpy.ops.render.render(write_still=True)
    if g: from PIL import Image, ImageOps; ImageOps.mirror(Image.open(f'{RA}/{ten}.png')).save(f'{RA}/{ten}.png', compress_level=1)
if __name__ == '__main__':
    import time
    for t in sys.argv[2:] or CUA: s = time.time(); lamCua(t); print('XONG', t, round(time.time() - s), 's', flush=True)
