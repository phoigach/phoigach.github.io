# Các lớp ảnh 360 độ: python lop360.py <lớp do|sang|phan|ngoi> <rộng> <mẫu> <ra.exr> <x,y,z máy>
# thêm <nhìn tới x,y,z,góc độ,cao>: ảnh phối cảnh thay cho 360 độ; lớp anh = ảnh đủ gạch
# do: chỗ lát gạch trong suốt (app lát gạch khách chọn vào); sang: ánh sáng trên gạch trung tính; phan: hình soi; ngoi: mặt nạ mái
import sys, time; sys.path.insert(0, '.'); from cay import *
lop, W_, n, ra = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]; may = tuple(map(float, sys.argv[5].split(',')))
XOAY.default_value[2] = math.radians(75); GACH = ('sang', 'dam', 'bac', 'cot', 'ron', 'ronDen')
def nen(ten):  # mặt gạch trung tính cho ánh sáng dội
    m = bpy.data.materials.new(ten); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; N.clear(); d = nut(N, 'BsdfDiffuse'); d.inputs[0].default_value = (.45, .45, .44, 1); o = nut(N, 'OutputMaterial'); L.new(d.outputs[0], o.inputs[0]); return m, N, L, d, o
def thay(f):
    k = {}
    for m in bpy.data.meshes:
        for i, a in enumerate(m.materials):
            if a and a.name in f: m.materials[i] = f[a.name]
if lop in ('do', 'phan'):
    m, N, L, d, o = nen('gachLop'); lp = nut(N, 'LightPath'); x = nut(N, 'MixShader'); v = nut(N, 'Holdout') if lop == 'do' else nut(N, 'BsdfGlossy')
    if lop == 'phan': v.inputs['Roughness'].default_value = .02
    L.new(lp.outputs['Is Camera Ray'], x.inputs[0]); L.new(d.outputs[0], x.inputs[1]); L.new(v.outputs[0], x.inputs[2]); L.new(x.outputs[0], o.inputs[0])
else: m = nen('gachLop')[0]
if lop == 'ngoi':
    e = phat('ngoiMat', (1, 1, 1), 1); M['ngoiMat'] = e; thay({'ngoi': e})
    for o in S.objects:
        if o.type == 'LIGHT': o.hide_render = True
    w.node_tree.nodes['Background'].inputs[1].default_value = 0
elif lop != 'anh': thay({k: m for k in GACH})
# trời là một vòm chỉ máy ảnh thấy, để lớp trong suốt chỉ còn chỗ lát gạch
v = bpy.data.materials.new('vom'); v.use_nodes = True; N, L = v.node_tree.nodes, v.node_tree.links; N.clear(); e = nut(N, 'TexEnvironment'); e.image = bpy.data.images['kloofendal_38d_partly_cloudy_puresky.hdr']; g = nut(N, 'NewGeometry'); q = nut(N, 'VectorMath', operation='SUBTRACT'); q.inputs[1].default_value = may
mp = nut(N, 'Mapping'); mp.inputs['Rotation'].default_value[2] = math.radians(75); E = nut(N, 'Emission'); E.inputs[1].default_value = 0 if lop == 'ngoi' else 1; o = nut(N, 'OutputMaterial'); L.new(g.outputs['Position'], q.inputs[0]); L.new(q.outputs[0], mp.inputs[0]); L.new(mp.outputs[0], e.inputs[0]); L.new(e.outputs[0], E.inputs[0]); L.new(E.outputs[0], o.inputs[0])
bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48, radius=170, location=may); k = bpy.context.object; k.data.materials.append(v); k.visible_diffuse = k.visible_glossy = k.visible_transmission = k.visible_shadow = k.visible_volume_scatter = False
c = bpy.data.cameras.new('c'); c.type = 'PANO'; c.panorama_type = 'EQUIRECTANGULAR'; c.clip_end = 1000; o = bpy.data.objects.new('c', c); S.collection.objects.link(o); S.camera = o; o.location = may; o.rotation_euler = (math.pi / 2, 0, 0)
r = S.render; r.engine = 'CYCLES'; y = S.cycles; y.device = 'CPU'; y.samples = n; y.use_adaptive_sampling = True; y.adaptive_threshold = .025; y.adaptive_min_samples = 12; y.max_bounces = 5; y.diffuse_bounces = 3; y.glossy_bounces = 2; y.transmission_bounces = 3; y.transparent_max_bounces = 12; y.sample_clamp_indirect = 6; y.caustics_reflective = y.caustics_refractive = False
y.use_denoising = lop != 'ngoi'; y.denoiser = 'OPENIMAGEDENOISE'; y.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; y.texture_limit_render = '2048'; r.film_transparent = lop == 'do'
if lop == 'ngoi': y.max_bounces = 0
r.resolution_x, r.resolution_y = W_, W_ // 2
if len(sys.argv) > 6: x_, y_, z_, goc_, cao_ = map(float, sys.argv[6].split(',')); c.type = 'PERSP'; c.sensor_width = 36; c.angle = math.radians(goc_); o.rotation_euler = (Vector((x_, y_, z_)) - Vector(may)).to_track_quat('-Z', 'Y').to_euler(); r.resolution_y = int(cao_)
r.filepath = ra; r.image_settings.file_format = 'OPEN_EXR'; r.image_settings.color_mode = 'RGBA'; r.image_settings.color_depth = '16'; r.use_file_extension = False; S.view_settings.view_transform = 'Raw'
t = time.time(); bpy.ops.render.render(write_still=True); print(lop, 'xong', round(time.time() - t), 'giây', ra)
