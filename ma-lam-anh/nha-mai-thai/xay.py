# blender -b --factory-startup -P xay.py -- "tên|rộng|cao|mẫu|yaw,pit,góc|ô x0,y0,x1,y1 hoặc -|lớp anh/do/ngoi/tt" ...   dựng cảnh một lần, chụp nhiều góc, nhiều lớp (thứ tự: anh trước, do, ngoi sau; tt chạy riêng với NGOI=thutu). CANH = thư mục cảnh
import sys, os, time, math; VIEC_ = sys.argv[sys.argv.index('--') + 1:]; TDAU_ = time.time(); sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', os.environ.get('CANH', 'nha-mai-thai'))); from canh import *; print('cảnh', round(time.time() - TDAU_), 'giây', flush=True)
import numpy as np, OpenEXR
c = bpy.data.cameras.new('c'); c.clip_end = 1000; o = bpy.data.objects.new('c', c); S.collection.objects.link(o); S.camera = o; o.location = (0, 0, 1.5); r = S.render; r.engine = 'CYCLES'; y = S.cycles; y.device = 'CPU'; y.use_adaptive_sampling = True; y.adaptive_threshold = .02; y.adaptive_min_samples = 12
y.max_bounces = 5; y.diffuse_bounces = 3; y.glossy_bounces = 2; y.transmission_bounces = 4; y.transparent_max_bounces = 8; y.sample_clamp_indirect = 6; y.caustics_reflective = y.caustics_refractive = False; y.denoiser = 'OPENIMAGEDENOISE'; y.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; y.denoising_prefilter = 'ACCURATE'; r.use_persistent_data = True
r.image_settings.file_format = 'OPEN_EXR'; r.image_settings.color_mode = 'RGBA'; r.image_settings.color_depth = '16'; r.use_file_extension = False; S.view_settings.view_transform = 'Raw'
def lopDo():   # chỗ khách chọn gạch trong suốt
    N, L = M['nenApp'].node_tree.nodes, M['nenApp'].node_tree.links; N.clear(); L.new(nut(N, 'Holdout').outputs[0], nut(N, 'OutputMaterial').inputs[0]); y.max_bounces = 1; r.film_transparent = False
def lopNgoi():
    e = phat('ngoiMat', (1, 1, 1), 1)
    for me in bpy.data.meshes:
        for i, a in enumerate(me.materials):
            if a and a.name in ('ngoi', 'lot', 'me', 'xmMai'): me.materials[i] = e
    so.hide_render = True; w.node_tree.nodes['Background'].inputs[1].default_value = 0; y.max_bounces = 0
def lopTt():   # bản đồ thứ tự lợp (NGOI=thutu): mỗi điểm ảnh một tia, không làm mềm
    so.hide_render = True; w.node_tree.nodes['Background'].inputs[1].default_value = 0; y.max_bounces = 0; y.use_adaptive_sampling = False; y.filter_width = .01
cu = 'anh'
for v in VIEC_:
    ten, W, H, n, goc, o_, lop = v.split('|')
    if lop != cu: {'do': lopDo, 'ngoi': lopNgoi, 'tt': lopTt}[lop](); cu = lop
    yw, pi_, gg = map(float, goc.split(',')); c.sensor_width = 36; c.angle = math.radians(gg); o.rotation_euler = (math.pi / 2 + math.radians(pi_), 0, -math.radians(yw)); r.resolution_x, r.resolution_y = int(W), int(H); y.samples = int(n); y.use_denoising = lop == 'anh'
    r.use_border = r.use_crop_to_border = o_ != '-'
    if o_ != '-': x0, y0, x1, y1 = map(float, o_.split(',')); r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = x0, x1, 1 - y1, 1 - y0
    f_ = f'{DL}/{ten}'; r.filepath = f_ + '.exr'; t = time.time(); bpy.ops.render.render(write_still=True); print(ten, 'xong', round(time.time() - t), 'giây', flush=True)
    with OpenEXR.File(f_ + '.exr') as f: ch = f.channels(); np.save(f_ + '.npy', np.ascontiguousarray(ch['RGBA' if 'RGBA' in ch else list(ch)[0]].pixels).astype(np.float16))
print('HET', flush=True)
