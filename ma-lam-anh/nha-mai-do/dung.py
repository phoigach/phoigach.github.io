# blender -b --factory-startup -P dung.py -- <lớp do|sang|phan|ngoi|anh> <rộng> <mẫu> <ra.npy> [yaw,pit,góc,cao]  (có tham số cuối: ảnh phối cảnh; không có: 360 độ)
# do: chỗ khách chọn gạch trong suốt; sang: ánh sáng trên gạch trung tính; phan: hình soi; ngoi: mặt nạ mái
import sys, os, time; sys.argv = ['x'] + sys.argv[sys.argv.index('--') + 1:]; T0_ = time.time(); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from canh import *; print('cảnh', round(time.time() - T0_), 'giây', flush=True)
lop, W_, n, ra = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
m = M['nenApp']; N, L = m.node_tree.nodes, m.node_tree.links
if lop in ('do', 'phan'):
    N.clear(); d = nut(N, 'BsdfDiffuse'); d.inputs[0].default_value = (.45, .45, .44, 1); o = nut(N, 'OutputMaterial'); lp = nut(N, 'LightPath'); x = nut(N, 'MixShader'); v = nut(N, 'Holdout') if lop == 'do' else nut(N, 'BsdfGlossy')
    if lop == 'phan': v.inputs['Roughness'].default_value = .02
    L.new(lp.outputs['Is Camera Ray'], x.inputs[0]); L.new(d.outputs[0], x.inputs[1]); L.new(v.outputs[0], x.inputs[2]); L.new(x.outputs[0], o.inputs[0])
if lop == 'ngoi':
    e = phat('ngoiMat', (1, 1, 1), 1); e.cycles.emission_sampling = 'NONE'
    q = e.node_tree; n_ = next(k for k in q.nodes if k.type == 'BSDF_PRINCIPLED'); q.links.new(nut(q.nodes, 'LightPath').outputs['Is Camera Ray'], n_.inputs['Emission Strength'])   # mái chỉ sáng với máy ảnh, không hắt lên trần hiên
    for me in bpy.data.meshes:
        for i, a in enumerate(me.materials):
            if a and a.name == 'ngoi': me.materials[i] = e
    so.hide_render = True; w.node_tree.nodes['Background'].inputs[1].default_value = 0
if lop == 'do':   # nền trong suốt: trời là vòm chỉ máy ảnh thấy
    v = bpy.data.materials.new('vom'); v.use_nodes = True; N, L = v.node_tree.nodes, v.node_tree.links; N.clear(); e = nut(N, 'TexEnvironment'); e.image = bpy.data.images['troi.png']; g = nut(N, 'NewGeometry'); q = nut(N, 'VectorMath', operation='SUBTRACT'); q.inputs[1].default_value = (0, 0, 1.5); mp = nut(N, 'Mapping'); mp.inputs['Rotation'].default_value[2] = math.radians(-90); E = nut(N, 'Emission'); o = nut(N, 'OutputMaterial'); L.new(g.outputs['Position'], q.inputs[0]); L.new(q.outputs[0], mp.inputs[0]); L.new(mp.outputs[0], e.inputs[0]); L.new(e.outputs[0], E.inputs[0]); L.new(E.outputs[0], o.inputs[0])
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48, radius=170, location=(0, 0, 1.5)); k = bpy.context.object; k.data.materials.append(v); k.visible_diffuse = k.visible_glossy = k.visible_transmission = k.visible_shadow = k.visible_volume_scatter = False
c = bpy.data.cameras.new('c'); c.clip_end = 1000; o = bpy.data.objects.new('c', c); S.collection.objects.link(o); S.camera = o; o.location = (float(os.environ.get('MX', 0)), 0, 1.5); r = S.render
NH = sys.argv[5].split(';') if len(sys.argv) > 5 else ['']   # nhiều góc cách nhau dấu ;
def nhin(v): yw, pi_, gg, H_ = map(float, v.split(',')); c.sensor_width = 36; c.angle = math.radians(gg); o.rotation_euler = (math.pi / 2 + math.radians(pi_), 0, -math.radians(yw)); r.resolution_x, r.resolution_y = W_, int(H_)
if NH[0]: pass
else: c.type = 'PANO'; c.panorama_type = 'EQUIRECTANGULAR'; o.rotation_euler = (math.pi / 2, 0, 0); r.resolution_x, r.resolution_y = W_, W_ // 2
r.engine = 'CYCLES'; y = S.cycles; y.device = 'CPU'; y.samples = n; y.use_adaptive_sampling = True; y.adaptive_threshold = .035 if lop == 'do' else .02; y.adaptive_min_samples = 12; y.max_bounces = 5; y.diffuse_bounces = 3; y.glossy_bounces = 2; y.transmission_bounces = 4; y.transparent_max_bounces = 8; y.sample_clamp_indirect = 6; y.caustics_reflective = y.caustics_refractive = False
y.use_denoising = lop != 'ngoi'; y.denoiser = 'OPENIMAGEDENOISE'; y.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; y.denoising_prefilter = 'ACCURATE'; r.film_transparent = lop == 'do'; r.use_persistent_data = False; y.debug_use_spatial_splits = False
if lop == 'ngoi': y.max_bounces = 0
r.image_settings.file_format = 'OPEN_EXR'; r.image_settings.color_mode = 'RGBA'; r.image_settings.color_depth = '16'; r.use_file_extension = False; S.view_settings.view_transform = 'Raw'
if os.environ.get('VIEN'): x0, y0, x1, y1 = map(float, os.environ['VIEN'].split(',')); r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = x0, x1, 1 - y1, 1 - y0   # chỉ dựng một ô (phân số, tính từ góc trên trái)
import OpenEXR
for i, v in enumerate(NH):
    f_ = ra.replace('.npy', f'-{i}.npy') if len(NH) > 1 else ra
    if v: nhin(v)
    r.filepath = f_ + '.exr'; t = time.time(); bpy.ops.render.render(write_still=True); print(lop, 'xong', round(time.time() - t), 'giây', flush=True)
    with OpenEXR.File(f_ + '.exr') as f: ch = f.channels(); np.save(f_, np.ascontiguousarray(ch['RGBA' if 'RGBA' in ch else list(ch)[0]].pixels).astype(np.float16))
