# Cây, đồ sân thật (Poly Haven, CC0, glTF 2k ở /tmp/ph/m) cho cảnh mặt tiền dựng 3D (Yến 28/12/2026 muốn mặt tiền lên 9 điểm)
# Nạp sau cayCo(): dat('sao'...), dat('xoai'...) và một phần bụi cây tự lấy cây quét 3D cùng chiều cao, hết cảnh cây tròn đều lặp dáng. CAY_THAT=0: cây cũ.
# denTru, vachGo: đèn và mảng nan gỗ trên tường rào; doSan: bộ bàn ghế, dù, chậu lớn, đèn vườn.
import os as _o, random as _r, json as _j
_q = _r.Random(sum(map(ord, _o.environ.get('NHA', 'm01'))) * 7 + int(_o.environ.get('NHA', 'm01')[1:]))
def sangLa(m, k, s=1.0):   # lá quét 3D trong nắng gắt bị đen: nâng màu và cho nắng xuyên qua lá
    N, Lk = m.node_tree.nodes, m.node_tree.links; b = next((v for v in N if v.type == 'BSDF_PRINCIPLED'), None); out = next(v for v in N if v.type == 'OUTPUT_MATERIAL')
    if not b or not b.inputs['Base Color'].links: return
    c = b.inputs['Base Color'].links[0].from_socket; h = N.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value = s; v = N.new('ShaderNodeVectorMath'); v.operation = 'MULTIPLY'; v.inputs[1].default_value = (k * .85, k * 1.12, k * .62); Lk.new(c, v.inputs[0]); [Lk.remove(q) for q in list(b.inputs['Metallic'].links)]; b.inputs['Metallic'].default_value = 0; b.inputs['Roughness'].links and Lk.remove(b.inputs['Roughness'].links[0]); b.inputs['Roughness'].default_value = .5; Lk.new(v.outputs[0], h.inputs['Color']); Lk.new(h.outputs[0], b.inputs['Base Color'])
    t = N.new('ShaderNodeBsdfTranslucent'); Lk.new(h.outputs[0], t.inputs[0]); x = N.new('ShaderNodeMixShader'); x.inputs[0].default_value = .35; Lk.new(b.outputs[0], x.inputs[1]); Lk.new(t.outputs[0], x.inputs[2])
    a = b.inputs['Alpha']
    if a.links: p = N.new('ShaderNodeBsdfTransparent'); y = N.new('ShaderNodeMixShader'); Lk.new(a.links[0].from_socket, y.inputs[0]); Lk.new(p.outputs[0], y.inputs[1]); Lk.new(x.outputs[0], y.inputs[2]); Lk.remove(a.links[0]); a.default_value = 1; x = y
    Lk.new(x.outputs[0], out.inputs[0])
def sangBat(m, k=4.5):   # bạt phủ xe đen sẫm thành xám bạc
    N, Lk = m.node_tree.nodes, m.node_tree.links; b = next((v for v in N if v.type == 'BSDF_PRINCIPLED'), None)
    if b and b.inputs['Base Color'].links: c = b.inputs['Base Color'].links[0].from_socket; v = N.new('ShaderNodeVectorMath'); v.operation = 'SCALE'; v.inputs['Scale'].default_value = k; Lk.new(c, v.inputs[0]); Lk.new(v.outputs[0], b.inputs['Base Color'])
def napPH(a, la=1.0, s=1.0):   # trả [(mesh, chiều cao)] theo tên
    truoc = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'/tmp/ph/m/{a}/{a}.gltf'); ra = {}
    for o in [o for o in bpy.data.objects if o not in truoc and o.type == 'MESH']:
        ra[o.name] = (o.data, max(v[2] for v in o.bound_box)); o.data.use_fake_user = True
        for m in o.data.materials:
            if la != 1 and not m.get('sang') and not any(w in m.name for w in ('trunk', 'branch', 'twig', 'bark')) and not m.name.split('.')[0] in ('searsia_lucida', 'island_tree_02'): m['sang'] = 1; sangLa(m, la, s)
    [bpy.data.objects.remove(o) for o in set(bpy.data.objects) - truoc]; return [ra[k] for k in sorted(ra)]
THAT = _o.environ.get('CAY_THAT', '1') == '1'
if THAT:
    CT = {a: napPH(a, k, s) for a, k, s in (('tree_small_02', 1.7, .78), ('island_tree_02', 2.0, 1.05), ('jacaranda_tree', 3.6, .95), ('searsia_lucida', 1.9, 1.05), ('calathea_orbifolia_01', 1.5, 1), ('anthurium_botany_01', 1.5, 1), ('fern_02', 1.6, 1), ('pachira_aquatica_01', 1.6, 1))}
    # tên cũ: (chiều cao gốc, tỉ lệ thay, [(bộ, số thứ tự các cây dùng được)])
    DOI = {'sao': (6.4, 1, [('tree_small_02', (0,)), ('jacaranda_tree', (0,)), ('jacaranda_tree', (0,))]), 'xoai': (6.8, .85, [('tree_small_02', (0,)), ('jacaranda_tree', (0,)), ('jacaranda_tree', (0,)), ('island_tree_02', (0,))]),
           'bui': (1.15, .6, [('searsia_lucida', (0, 1, 2, 3))]), 'buiNhat': (1.1, .5, [('searsia_lucida', (0, 1, 2, 3))]), 'caoLa': (2.6, .8, [('searsia_lucida', (0, 1, 2))]),
           'lanY': (.8, .35, [('anthurium_botany_01', (0, 1)), ('calathea_orbifolia_01', (0,))]), 'duongXi': (.55, .8, [('fern_02', (1, 2))])}
    dat0 = dat
    def dat(ten, x, y, z=.08, tl=1, xoay=None, ng=0, tlz=None):
        d = DOI.get(ten)
        if not d or _q.random() > d[1]: return dat0(ten, x, y, z, tl, xoay, ng, tlz)
        b, i = _q.choice(d[2]); me, h = CT[b][_q.choice(i)]; o = dat0(ten, x, y, z, tl, xoay, ng, tlz); o.data = me; k = d[0] * tl / h * _q.uniform(.9, 1.1); o.scale = (k, k, k); return o
def monPH(a, x, y, z=0, tl=1, xoay=0, i=None):   # đặt cả bộ đồ (hoặc món thứ i)
    global _DO
    _DO = globals().get('_DO', {})
    if a not in _DO:
        truoc = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'/tmp/ph/m/{a}/{a}.gltf'); bpy.context.view_layer.update(); ms = sorted((o for o in bpy.data.objects if o not in truoc and o.type == 'MESH'), key=lambda o: o.name); _DO[a] = [(o.data, o.matrix_world.copy()) for o in ms]
        for o in ms: o.data.use_fake_user = True
        [bpy.data.objects.remove(o) for o in set(bpy.data.objects) - truoc]
    Mx = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(xoay), 4, 'Z') @ Matrix.Scale(tl, 4)
    for me, mw in (_DO[a] if i is None else [_DO[a][i]]):
        if i is not None: mw = mw.copy(); mw.translation = (0, 0, 0)
        o = bpy.data.objects.new(a, me); S.collection.objects.link(o); o.matrix_world = Mx @ mw
if 'denTruAm' not in M: M['denTruAm'] = phat('denTruAm', (1, .84, .60), 1.5)
def denTru(x, y, z): hop((x - .11, x + .11), (y - .11, y + .11), (z, z + .03), 'den', .004); hop((x - .085, x + .085), (y - .085, y + .085), (z + .03, z + .21), 'denTruAm', .01); hop((x - .12, x + .12), (y - .12, y + .12), (z + .21, z + .235), 'den', .004); [hop((x + a * .09 - .008, x + a * .09 + .008), (y + b * .09 - .008, y + b * .09 + .008), (z + .03, z + .21), 'den', 0) for a in (-1, 1) for b in (-1, 1)]
KIEU_ = {'m10': 1, 'm13': 1, 'm03': 1, 'm12': 2, 'm15': 2, 'm04': 2}.get(_o.environ.get('NHA'), 0)   # kiểu rào, màu dù đổi theo nhà cho khỏi trùng nhau
def rao_(ngang, k, a0, a1, h, HT, chan, n):   # tường rào: đèn trên đầu trụ, mảng nan gỗ xen kẽ, đèn hắt tường
    P = lambda t0, t1, d0, d1, z, m, b=0: hop((t0, t1), sorted((k + h * d0, k + h * d1)), z, m, b) if ngang else hop(sorted((k + h * d0, k + h * d1)), (t0, t1), z, m, b)
    for i in range(n + 1): t = a0 + (a1 - a0) * i / n; t = min(max(t, a0 + .16), a1 - .16); c = k - h * .08; denTru(*((t, c) if ngang else (c, t)), HT + .13)
    for i in range(0, n, 2):
        t0, t1 = a0 + (a1 - a0) * i / n + .24, a0 + (a1 - a0) * (i + 1) / n - .24; m = round((HT - .12 - chan - .12) / .105)
        P(t0, t1, -.012, -.004, (chan + .10, HT - .08), 'toi')
        if KIEU_ == 1:   # lam nhôm đứng
            for t in np.arange(t0 + .04, t1 - .03, .11): P(t, t + .05, -.006, .034, (chan + .10, HT - .08), 'nhom', .003)
        elif KIEU_ == 2:   # nan gỗ đứng, khung nhôm trên dưới
            for t in np.arange(t0 + .01, t1 - .08, .105): P(t, t + .088, -.006, .022, (chan + .13, HT - .11), 'goX', .004)
            for z in (chan + .10, HT - .11): P(t0, t1, -.006, .034, (z, z + .03), 'nhom', .003)
        else:
            for j in range(m): z = chan + .10 + j * .105; P(t0, t1, -.006, .022, (z, z + .092), 'goX', .004)
def du(x, y, r=1.45, h=2.45):   # dù vải kem che bàn
    if 'vaiDu' not in M: M['vaiDu'] = mat('vaiDu', ((.80, .74, .62), (.42, .13, .07), (.16, .17, .18))[KIEU_], .85, bump=.1, bs=200, bd=.0004)
    tien('canDu', [(0, 0), (.024, 0), (.024, h + .08), (0, h + .1)], 'nhom', (x, y, 0), 16); tien('deDu', [(0, 0), (.26, 0), (.26, .05), (.05, .08), (.05, .3), (0, .3)], 'den', (x, y, 0), 32); tien('tanDu', [(r, h - .42), (r * .66, h - .22), (r * .33, h - .08), (.02, h + .02), (.02, h), (r * .33, h - .10), (r * .66, h - .24), (r - .01, h - .44), (r, h - .42)], 'vaiDu', (x, y, 0), 8, math.pi / 8)
def chauDep(x, y, t=1.0, k=1, z=0):   # chậu cây lớn: 1, 2 đất nung quét thật; 3 chậu vuông xám đậm; 4 chậu trụ trắng cao
    if k < 3: return monPH(f'potted_plant_0{k}', x, y, z, t, _q.uniform(0, 360))
    if k == 3: b, h = .26 * t, .46 * t; hop((x - b, x + b), (y - b, y + b), (z, z + h), 'nhom', .012); hop((x - b + .025, x + b - .025), (y - b + .025, y + b - .025), (z + h - .002, z + h + .004), 'dat', 0); dat0('bui', x, y, z + h, .72 * t); [dat0('hoa_trang', x + i * .13, y + j * .13, z + h, .5) for i in (-1, 1) for j in (-1, 1)]
    else: r, h = .23 * t, .62 * t; tien('chauTru', [(0, 0), (r * .74, 0), (r * .78, .02), (r, h - .03), (r, h), (r - .03, h), (r - .035, h - .05), (0, h - .05)], 'son', (x, y, z), 48); tien('datTru', [(r - .03, h - .06), (0, h - .035)], 'dat', (x, y, z), 32); dat0('cauNho', x, y, z + h - .05, .75 * t)
def gheDa(x, y, w=.85): [hop((x + a * w * .72 - .09, x + a * w * .72 + .09), (y - .21, y + .21), (0, .40), 'da', .01) for a in (-1, 1)]; [hop((x - w, x + w), (y - .23 + i * .094, y - .23 + i * .094 + .084), (.40, .445), 'goX', .006) for i in range(5)]   # ghế đá mặt gỗ
def doSan(x, y, xoay=0, chau=(), den=(), coDu=True):   # bộ bàn ghế sân, dù; chau: [(x, y, tỉ lệ, 1|2)] chậu cây lớn; den: [(x, y, z)] đèn vườn thấp
    if not THAT: return
    if _o.environ.get('NHA') in ('m11', 'm12', 'm13'): x = -x; xoay = 180 - xoay; chau = [(-c[0],) + tuple(c[1:]) for c in chau]   # đổi bên
    monPH('outdoor_table_chair_set_01', x, y, 0, 1, xoay); coDu and du(x + .0, y + .95 if False else y)
    for i, (a, b, t, k) in enumerate(chau): chauDep(a, b, t, (4, 3, 2, 1)[(i + int(_o.environ.get('NHA', 'm01')[1:])) % 4])
    for a, b, z in den: hop((a - .05, a + .05), (b - .05, b + .05), (z, z + .52), 'den', .006); hop((a - .045, a + .045), (b - .045, b + .045), (z + .52, z + .62), 'denTruAm', .004); hop((a - .06, a + .06), (b - .06, b + .06), (z + .62, z + .645), 'den', .004)
THAT and [rao_(*r) for r in globals().get('RAO', [])]
