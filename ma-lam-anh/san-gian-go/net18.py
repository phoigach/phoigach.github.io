# m18 (sân tường vàng, giàn gỗ): dựng lại các món bị nhòe vì cắt từ video: đèn lồng, trụ đá, cổng, chậu cây lớn, và cửa kính, phòng khách phía sau (27/12/2026). Giữ nguyên bố cục cũ.
#   python3 ma-lam-anh/san-gian-go/net18.py <thư mục ra> truoc|sau        MAU=48 số mẫu, TL=1 độ phóng so với ảnh 7168
#   NEN=0 với 'truoc': bỏ nền nhận bóng, ra m18-truoc-vat.png (chỉ đồ vật, để tách bóng đổ khi dán)
# Ảnh toàn cảnh thật (kinh độ, vĩ độ), máy ở (0, 0, 1,5); nền sân z = 0, lối đi z = 0,08. Dán: dan18.py
import os, sys, math
H = os.path.dirname(os.path.abspath(__file__)); _a = sys.argv; exec(compile(open(os.path.join(H, '..', 'cua-360.py'), encoding='utf-8').read().split("if __name__ == '__main__':")[0], 'cua-360', 'exec'))
KIEU = _a[2]; moi(); vatlieu(); mat('chauX', (.20, .165, .13), .7, bump=.3, bs=180); phat('chaoV', (1, .80, .52), 1.6); S = bpy.context.scene; PX = 7168 / 2 / math.pi
# khung ảnh cần dựng: x0, y0, x1, y1 trong ảnh 7168x3584 (phần sau nhà tính liền qua mép ảnh)
KHUNG = {'truoc': (1640, 1480, 5528, 2300), 'sau': (7168 - 1450, 1240, 7168 + 1450, 2400)}[KIEU]
def da_op(ten, tl):   # đá chẻ xếp chồng, ảnh Poly Haven chiếu theo hộp
    m = bpy.data.materials.new('daXep'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (tl,) * 3; L.new(tc.outputs['Object'], mp.inputs[0])
    for k, o in (('Diffuse', 'Base Color'), ('Rough', 'Roughness'), ('nor_gl', 'Normal')):
        i = N.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(f'{PH}/t/{ten}_{k}.jpg'); i.projection = 'BOX'; i.projection_blend = .02; L.new(mp.outputs[0], i.inputs[0])
        if k != 'Diffuse': i.image.colorspace_settings.name = 'Non-Color'
        if k == 'nor_gl': n = N.new('ShaderNodeBump'); n.inputs['Strength'].default_value = .5; n.inputs['Distance'].default_value = .02; L.new(i.outputs[0], n.inputs['Height']); L.new(n.outputs[0], b.inputs['Normal'])
        elif k == 'Diffuse': h = N.new('ShaderNodeVectorMath'); h.operation = 'MULTIPLY'; h.inputs[1].default_value = (.46, .33, .22); L.new(i.outputs[0], h.inputs[0]); L.new(h.outputs[0], b.inputs[o])   # ám nâu như trụ đá trong video
        else: L.new(i.outputs[0], b.inputs[o])
    M['daXep'] = m
def nenBong(x, y, z):   # nền chỉ nhận bóng đổ: bóng tiếp đất của đèn, trụ, chậu
    o = hop(x, y, (z - .01, z), 'tran'); o.is_shadow_catcher = True
def longDen(x, y, z, h=.56, r=.088):
    hop((x - r - .025, x + r + .025), (y - r - .025, y + r + .025), (z, z + .03), 'thepNau', .005); hop((x - r + .010, x + r - .010), (y - r + .010, y + r - .010), (z + .03, z + h - .05), 'giayDen'); hop((x - r - .045, x + r + .045), (y - r - .045, y + r + .045), (z + h - .05, z + h - .02), 'thepNau', .006); hop((x - r - .015, x + r + .015), (y - r - .015, y + r + .015), (z + h - .02, z + h), 'thepNau', .006)
    for a in (-1, 1):
        for b in (-1, 1): hop((x + a * r - .010, x + a * r + .010), (y + b * r - .010, y + b * r + .010), (z + .03, z + h - .05), 'thepNau', .002)
    for t in (-.33, .33):
        for a in (-1, 1): hop((x + t * r * 1.0 - .004, x + t * r + .004), (y + a * r - .004, y + a * r + .004), (z + .03, z + h - .05), 'thepNau'); hop((x + a * r - .004, x + a * r + .004), (y + t * r - .004, y + t * r + .004), (z + .03, z + h - .05), 'thepNau')
    for q in (.16, .82):
        for a in (-1, 1): hop((x - r, x + r), (y + a * r - .005, y + a * r + .005), (z + h * q, z + h * q + .010), 'thepNau'); hop((x + a * r - .005, x + a * r + .005), (y - r, y + r), (z + h * q, z + h * q + .010), 'thepNau')
    l = bpy.data.lights.new('p', 'POINT'); l.energy = 1.2; l.color = (1, .74, .42); l.shadow_soft_size = .1; q = bpy.data.objects.new('p', l); q.location = (x, y, z + h + .1); S.collection.objects.link(q)
mat('thepNau', (.022, .016, .012), .7); phat('giayDen', (1, .70, .40), .8)
if KIEU == 'truoc':
    da_op('castle_wall_slates', .6); os.environ.get('NEN', '1') == '1' and [nenBong(*q) for q in (((-9, -2.35), (-3, 9.15), 0), ((2.35, 9), (-3, 9.15), 0), ((-2.35, 2.35), (-3, 9.15), .08))]
    for s in (-1, 1):
        [longDen(s * 2.03, 2.81 + 1.12 * i, .08) for i in range(4)]
        o = hop(sorted((s * 1.79, s * 2.19)), (7.2, 8.68), (.08, 3.42), 'daXep', .012)
        a, b = sorted((s * 4.3, s * 9.6)); hop((a, b), (13.6, 13.9), (0, 2.53), 'daXep')   # tường đá sau cổng (chiếc xe giữ từ ảnh cũ)
        for x, y, r, h, tl, ds in ((3.80, .62, .22, .40, 1.75, 'ab'), (4.45, 1.05, .25, .46, 1.0, '')):   # cụm chậu lớn
            chau(s * x, y, r, h, 'chauX')
            if ds: [cay(['anthurium_botany_01_' + k], s * x + dx, y + dy, h - .05, t, g) for k, dx, dy, t, g in (('a', 0, 0, 1.75, 1.1 + s), ('c', .04, -.05, 1.6, .4 + s), ('b', -.03, .04, 1.9, 3.4 + s))]
            else: cay(['pachira_aquatica_01_bark_d', 'pachira_aquatica_01_leaves_d'], s * x, y, h - .05, 1.02, 2.2 + s); cay(['pachira_aquatica_01_bark_c', 'pachira_aquatica_01_leaves_c'], s * x + .05, y + .05, h - .05, .92, 4 + s); cay(['fern_02_d'], s * x, y - .06, h - .05, .5, 1)
else:   # mặt sau nhà: quay 180 độ, ba ô cửa kính nhìn vào một phòng khách rộng; x đã đổi dấu
    Y = 2.6; g = bpy.data.objects.new('nha', None); truoc = set(bpy.data.objects); m = bpy.data.materials.new('trong'); m.use_nodes = True; N = m.node_tree.nodes; N.clear(); m.node_tree.links.new(N.new('ShaderNodeHoldout').outputs[0], N.new('ShaderNodeOutputMaterial').inputs[0]); M['trong'] = m
    O = [(-6.69, -3.20), (-1.90, 1.90), (3.20, 6.69)]; Zd, Zt = .10, 2.605; c0 = dict(thoang=0, do=())
    cuaKinh(dict(c0, canh=(.25,) * 4), *O[0], Zd, Zt); cuaKinh(dict(c0, canh=(.25,) * 4, mo=(1, 2)), *O[1], Zd, Zt); cuaKinh(dict(c0, canh=(.25,) * 4), *O[2], Zd, Zt)
    ks = [-30, O[0][0], O[0][1], O[1][0], O[1][1], O[2][0], O[2][1], 30]; [hop((ks[i], ks[i + 1]), (.012, .03), (-1, 9), 'trong') for i in (0, 2, 4, 6)]; [hop((a, b), (.012, .03), q, 'trong') for a, b in O for q in ((-1, Zd), (Zt, 9))]
    moi_ = lambda: None; Z = Zd
    phong('B', -7.6, 7.6, 2.72, 5.6, 0); sofa(-4.9, 5.05, 0, 2.7, 'sofa', 1); tranh(-4.9, 5.59, 1.65, 1.6, .85, 0, 3); do('coffee_table_round_01', -4.8, 3.4); do('ceramic_vase_03', -4.9, 3.45, 0, .49, .8); lampCay(-6.7, 5.0); do('modern_arm_chair_01', -6.3, 3.3, 70, mau=XAMV); lam(-1.6, 1.6, 5.599, 0, 2.72, 'soi'); tranh(-.0, 5.565, 1.6, 1.5, .8, 0, 7); do('modern_wooden_cabinet', 0, 5.15, 0); do('ceramic_vase_01', -.7, 5.15, 0, .68); do('ceramic_vase_04', .8, 5.15, 0, .68); do('mid_century_lounge_chair', 1.1, 3.6, -40, mau=NAU); cayLon(-2.6, 4.9, 1.3, 1)
    for a, b in O: w = (b - a) * .17; rem(a + .04, a + .04 + w, .015, Zt + .03, .30, 'thang', -1); rem(b - .04 - w, b - .04, .015, Zt + .03, .30, 'thang', 1)
    for o in set(bpy.data.objects) - truoc:   # nâng sàn nhà 0,1 m, dời cả nhà ra xa máy 2,6 m
        if o.parent is None and o.data is not None and o.type == 'MESH' and M['trong'] not in list(o.data.materials) and o.location.length < 1e-6 and min(v.co.z for v in o.data.vertices) >= Zd - 1e-4 and min(v.co.y for v in o.data.vertices) < .1: o.location.y += Y; continue
        if o.parent is None: o.location.y += Y; o.location.z += 0 if o.type == 'MESH' and M['trong'] in list(o.data.materials) else Zd
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; N, L = w.node_tree.nodes, w.node_tree.links; e = N.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(f'{PH}/suburban_garden.hdr'); tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, 0, math.radians(200 if KIEU == 'truoc' else 255)); h = N.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value = .4; L.new(tc.outputs['Generated'], mp.inputs[0]); L.new(mp.outputs[0], e.inputs[0]); L.new(e.outputs[0], h.inputs['Color']); L.new(h.outputs[0], N['Background'].inputs[0]); N['Background'].inputs[1].default_value = 1.9 if KIEU == 'truoc' else 2.0
if KIEU == 'truoc': l = bpy.data.lights.new('s', 'SUN'); l.energy = 1.1; l.angle = .7; l.color = (1, .93, .82); q = bpy.data.objects.new('s', l); q.rotation_euler = (math.radians(48), 0, math.radians(-25)); S.collection.objects.link(q)
else: bong(1.5, .3, 3.3, 4, 1.5, 60, (math.radians(50), 0, .2), (1, .97, .92))
x0, y0, x1, y1 = KHUNG; lo = lambda x: ((x - 3584) / PX if KIEU == 'truoc' else (x - 7168) / PX); la = lambda y: (1792 - y) / PX
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); S.collection.objects.link(co); S.camera = co; co.location = (0, 0, 1.5); co.rotation_euler = (math.pi / 2, 0, 0); cam.type = 'PANO'; cam.panorama_type = 'EQUIRECTANGULAR'; cam.longitude_min, cam.longitude_max, cam.latitude_min, cam.latitude_max = lo(x0), lo(x1), la(y1), la(y0)
S.render.engine = 'CYCLES'; C = S.cycles; C.samples = int(os.environ.get('MAU', 48)); C.use_adaptive_sampling = True; C.adaptive_threshold = .025; C.use_denoising = True; C.denoiser = 'OPENIMAGEDENOISE'; C.max_bounces = 8; C.transparent_max_bounces = 16; C.sample_clamp_indirect = 4; C.caustics_reflective = C.caustics_refractive = False; C.blur_glossy = .5
TL_ = float(os.environ.get('TL', 1)); S.render.film_transparent = True; S.render.resolution_x, S.render.resolution_y = round((x1 - x0) * TL_), round((y1 - y0) * TL_); S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = .6 if KIEU == 'truoc' else .8; S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'; S.render.filepath = f'{RA}/m18-{KIEU}{"" if os.environ.get("NEN", "1") == "1" else "-vat"}.png'
if os.environ.get('LUONG'): S.render.threads_mode = 'FIXED'; S.render.threads = int(os.environ['LUONG'])
bpy.ops.render.render(write_still=True); print('XONG', KIEU)
