# python dung.py <ra.png> <rộng> <cao> <mẫu> <x,y,z> <nhìn tới x,y,z> <góc nhìn độ> [xoay trời độ] [phơi sáng]
import sys, time; sys.path.insert(0, '.'); from cay import *
ra, W_, H_, n = sys.argv[1], *map(int, sys.argv[2:5]); a, b = (Vector(tuple(map(float, v.split(',')))) for v in sys.argv[5:7])
XOAY.default_value[2] = math.radians(float(sys.argv[8]) if len(sys.argv) > 8 else 0)
c = bpy.data.cameras.new('c'); c.sensor_width = 36; c.angle = math.radians(float(sys.argv[7])); o = bpy.data.objects.new('c', c); S.collection.objects.link(o); S.camera = o; o.location = a; o.rotation_euler = (b - a).to_track_quat('-Z', 'Y').to_euler()
r = S.render; r.engine = 'CYCLES'; y = S.cycles; y.device = 'CPU'; y.samples = n; y.use_adaptive_sampling = True; y.adaptive_threshold = .02; y.max_bounces = 6; y.diffuse_bounces = 3; y.glossy_bounces = 3; y.transmission_bounces = 4; y.transparent_max_bounces = 12; y.sample_clamp_indirect = 6; y.caustics_reflective = False; y.caustics_refractive = False
y.use_denoising = True; y.denoiser = 'OPENIMAGEDENOISE'; y.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; y.texture_limit_render = '2048'
r.resolution_x, r.resolution_y = W_, H_; S.view_settings.view_transform = 'Khronos PBR Neutral'; S.view_settings.exposure = float(sys.argv[9]) if len(sys.argv) > 9 else 0; r.filepath = ra
t = time.time(); bpy.ops.render.render(write_still=True); print('xong', round(time.time() - t), 'giây')
