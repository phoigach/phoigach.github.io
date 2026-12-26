# Dựng chậu cây, bồn cây thật nét (nền trong suốt) để thay cây bị thủng, mờ trong ảnh 360° nhà mẫu m01–m15.
#   python3 ma-lam-anh/chau-cay.py <thư mục ra> [tên...]     cần bpy; cây CC0 Poly Haven ở /tmp/ph (ma-lam-anh/nha-vuon/tai.py)
# Máy cao 1,6 m, đứng cách 3,2 m. Dán vào ảnh 360° bằng ma-lam-anh/dan-cay-360.py
import bpy, sys, os, math, random
from mathutils import Vector
PH = '/tmp/ph'; RA = sys.argv[1]; os.makedirs(RA, exist_ok=True); bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; KHO = {}
def nap(a, ds):
    with bpy.data.libraries.load(f'{PH}/{a}/{a}.blend') as (s, d): d.objects = [n for n in s.objects if n in ds]
    for o in d.objects: KHO[o.name] = o
nap('pachira_aquatica_01', [f'pachira_aquatica_01_{p}_{k}' for p in ('leaves', 'bark') for k in 'abcd']); nap('fern_02', ['fern_02_' + k for k in 'abcd'])
nap('anthurium_botany_01', ['anthurium_botany_01_' + k for k in 'abc'])
def chat(ten, mau, nham, van=0):
    m = bpy.data.materials.new(ten); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; b.inputs['Roughness'].default_value = nham
    n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 9 if van < 2 else 1.3; n.inputs['Detail'].default_value = 9; n.inputs['Distortion'].default_value = 0 if van < 2 else 1.6; r = N.new('ShaderNodeValToRGB'); tc = N.new('ShaderNodeTexCoord'); L.new(tc.outputs['Object'], n.inputs[0]); L.new(n.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color'])
    e = r.color_ramp.elements
    if van == 2: e[0].position, e[1].position = .4955, .5035; e[0].color = e[1].color = (*mau, 1); g = e.new(.5); g.color = (.2, .2, .21, 1)
    else: e[0].position, e[1].position = .3, .7; e[0].color = (*[v * (.93 if not van else .72) for v in mau], 1); e[1].color = (*mau, 1)
    bp = N.new('ShaderNodeBump'); n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 160; bp.inputs['Strength'].default_value = .05 if van != 1 else .22; bp.inputs['Distance'].default_value = .01; L.new(tc.outputs['Object'], n2.inputs[0]); L.new(n2.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal']); return m
TRANG = chat('trang', (.58, .57, .545), .45); XAM = chat('xam', (.085, .085, .087), .6, 1); DEN = chat('den', (.012, .012, .014), .22, 2); DAT = chat('dat', (.055, .036, .022), .95, 1)
VAT = []
def them(o): S.collection.objects.link(o); VAT.append(o); return o
def dat(ten, x, y, z, tl, xoay=0, nghieng=0):
    o = KHO[ten].copy(); o.parent = None; o.location = (x, y, z); o.scale = (tl,) * 3; o.rotation_mode = 'XYZ'; o.rotation_euler = (nghieng, 0, xoay); o.hide_render = False; return them(o)
def hop(cx, cy, w, d, h, vat, xoay=0, day=.03, thu=1.0):   # bồn vuông rỗng lòng, mép vát; thu: đáy thu nhỏ
    me = bpy.data.meshes.new('bon'); z = h - .06
    v = [(sx * w / 2 * t, sy * d / 2 * t, zz) for (t, zz) in ((thu, 0), (1, h)) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; i = [(sx * (w / 2 - day), sy * (d / 2 - day), zz) for zz in (h, z) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    me.from_pydata(v + i, [], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 9, 8), (5, 6, 10, 9), (6, 7, 11, 10), (7, 4, 8, 11), (8, 9, 13, 12), (9, 10, 14, 13), (10, 11, 15, 14), (11, 8, 12, 15), (12, 13, 14, 15), (3, 2, 1, 0)]); me.materials.append(vat); me.materials.append(DAT); me.polygons[12].material_index = 1
    o = them(bpy.data.objects.new('bon', me)); o.location = (cx, cy, 0); o.rotation_euler = (0, 0, xoay); q = o.modifiers.new('v', 'BEVEL'); q.width = .006; q.segments = 3; return z
def tron(r, h, vat, day=.72):   # chậu tròn: tiện quanh trục
    pr = [(r * day * .96, 0), (r * day, .012), (r * (day + .16), h * .35), (r * .985, h * .8), (r, h - .015), (r - .008, h), (r - .022, h), (r - .03, h - .05), (0, h - .05)]; n = 72; V = []; F = []
    for a, (q, z) in enumerate(pr): V += [(q * math.cos(6.28318 * i / n), q * math.sin(6.28318 * i / n), z) for i in range(n)]
    for a in range(len(pr) - 1): F += [(a * n + i, a * n + (i + 1) % n, (a + 1) * n + (i + 1) % n, (a + 1) * n + i) for i in range(n)]
    me = bpy.data.meshes.new('chau'); me.from_pydata(V, [], F); me.materials.append(vat); me.materials.append(DAT); [setattr(p, 'use_smooth', True) for p in me.polygons]
    for p in me.polygons[-n:]: p.material_index = 1
    them(bpy.data.objects.new('chau', me)); return h - .05
def pachira(x, y, z, tl, k, xoay=0): [dat(f'pachira_aquatica_01_{p}_{k}', x, y, z, tl, xoay) for p in ('bark', 'leaves')]
R = random.Random(5)
def cao(): z = hop(0, 0, .36, .36, .74, TRANG, .5, .02, .94); dat('anthurium_botany_01_a', 0, 0, z, 1.35, 1.1); dat('anthurium_botany_01_c', .03, -.05, z, 1.2, .4); dat('anthurium_botany_01_b', -.03, .03, z + .1, 1.55, 3.6); return 1.75, 1.45
def den(): z = hop(0, 0, .56, .56, .62, DEN, .42, .03); pachira(0, .02, z, .82, 'd', .6); pachira(.06, -.06, z, .9, 'c', 2.4); dat('fern_02_d', -.12, -.12, z, .42, 1); dat('fern_02_d', .14, -.1, z, .38, 3); return 2.1, 1.5
def bon():
    z = hop(0, 0, .55, 1.5, .40, XAM, -.62, .045); c, s = math.cos(-.62), math.sin(-.62)
    for i in range(8): t = -.6 + 1.2 * i / 7; u = R.uniform(-.06, .06); dat(R.choice(['anthurium_botany_01_a', 'anthurium_botany_01_b', 'anthurium_botany_01_c']), u * c - t * s, u * s + t * c, z, R.uniform(.72, .95), R.uniform(0, 6))
    for i in range(18): t = -.66 + 1.32 * i / 17; u = (-.17, .17, 0)[i % 3]; dat(R.choice(['fern_02_a', 'fern_02_b', 'fern_02_d']), u * c - t * s, u * s + t * c, z, R.uniform(.5, .7), R.uniform(0, 6))
    return 1.15, 1.95
def tan(): z = tron(.27, .46, TRANG); pachira(0, 0, z, .95, 'd', 2.2); pachira(.05, .05, z, .9, 'd', 4.4); dat('fern_02_d', .05, -.08, z, .4, 1); return 2.15, 1.5
def vuong(guong=1):
    z = hop(0, 0, .85, .62, .55, XAM, .32 * guong, .04)
    if guong > 0: dat('anthurium_botany_01_a', -.1, .08, z, 1.5, 1.7); dat('anthurium_botany_01_b', .12, .04, z + .05, 1.85, 4); dat('anthurium_botany_01_c', .2, -.06, z, 1.1, 2)
    else: pachira(.08, .06, z, .8, 'd', 1.2); pachira(.02, .1, z, .72, 'c', 3.9); dat('anthurium_botany_01_a', -.18, -.02, z, .95, 1.7)
    for i in range(9): dat(R.choice(['fern_02_a', 'fern_02_d', 'fern_02_b']), R.uniform(-.32, .32), R.uniform(-.22, .1), z, R.uniform(.5, .75), R.uniform(0, 6))
    return (1.6, 1.6) if guong > 0 else (2.0, 1.6)
def bui():   # luống lá liền, không chậu: lót sau bụi cây bị thủng
    for i in range(13): dat('anthurium_botany_01_' + 'abc'[i % 3], -1.5 + 3 * i / 12, R.uniform(.0, .25), .3, R.uniform(.75, 1.05), R.uniform(0, 6))
    for i in range(34): dat('fern_02_' + 'abd'[i % 3], -1.6 + 3.2 * i / 33, (-.12, 0, .14)[i % 3], .3, R.uniform(.6, .9), R.uniform(0, 6))
    return .95, 3.6
def la():   # tán lá nhỏ, không chậu: lót sau khóm hoa giấy bị thủng
    pachira(0, 0, .3, .5, 'd', .6); pachira(.03, .02, .3, .5, 'c', 2.9); return 1.4, 1.1
DS = {'cao': cao, 'bui': bui, 'la': la, 'den': den, 'bon': bon, 'tan': tan, 'vuong': vuong, 'vuong2': lambda: vuong(-1)}
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; N, L = w.node_tree.nodes, w.node_tree.links; e = N.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(f'{PH}/kloofendal_38d_partly_cloudy_puresky.hdr'); L.new(e.outputs[0], N['Background'].inputs[0]); N['Background'].inputs[1].default_value = .85
sun = bpy.data.lights.new('nang', 'SUN'); sun.energy = 5; sun.angle = .012; sun.color = (1, .95, .86); so = bpy.data.objects.new('nang', sun); so.rotation_euler = (.75, -.45, .2); S.collection.objects.link(so)
sn = bpy.data.meshes.new('san'); sn.from_pydata([(-6, -6, 0), (6, -6, 0), (6, 6, 0), (-6, 6, 0)], [], [(0, 1, 2, 3)]); sn.materials.append(chat('san', (.5, .5, .5), .8)); sno = bpy.data.objects.new('san', sn); S.collection.objects.link(sno); sno.visible_camera = False
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); S.collection.objects.link(cam); S.camera = cam; cam.location = (0, -3.2, 1.6)
S.render.engine = 'CYCLES'; S.cycles.samples = int(os.environ.get('MAU', 96)); S.cycles.use_denoising = True; S.cycles.device = 'CPU'; S.cycles.transparent_max_bounces = 24; S.cycles.max_bounces = 6; S.render.film_transparent = True; S.render.image_settings.color_mode = 'RGBA'; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = .85
for ten in sys.argv[2:] or DS:
    [bpy.data.objects.remove(o) for o in VAT]; VAT.clear(); cao_, rong = DS[ten]()
    a1, a0 = math.atan2(cao_ + .12 - 1.6, 3.2), -math.atan2(1.6, 2.55); giua = (a0 + a1) / 2; cam.rotation_euler = (math.pi / 2 + giua, 0, 0); g = (a1 - a0) * 1.06; gx = 2 * math.atan(rong * .56 / 2.75); W = 1100 if ten == 'bon' else 1500 if ten == 'bui' else 900
    cam.data.sensor_fit = 'HORIZONTAL'; cam.data.angle = gx; f = W / 2 / math.tan(gx / 2); S.render.resolution_x = W; S.render.resolution_y = int(2 * f * math.tan(g / 2)); S.render.resolution_percentage = int(os.environ.get('TL', 100)); S.render.filepath = f'{RA}/{ten}.png'; bpy.ops.render.render(write_still=True)
    print(ten, S.render.resolution_x, S.render.resolution_y, 'pit', round(giua, 4), 'gx', round(gx, 4), flush=True)
