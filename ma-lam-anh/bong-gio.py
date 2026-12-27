# Tấm gạch bông gió nhìn thẳng (nền trong suốt) để dán lên tường rào m05: python3 ma-lam-anh/bong-gio.py <ra.png> <số cột> <số hàng> <độ xiên: 1 nhìn từ trái, -1 từ phải>
import bpy, bmesh, math, sys
ra, C, H, X = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), float(sys.argv[4]); bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; R, D = .2, .09
m = bpy.data.materials.new('b'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; b.inputs['Roughness'].default_value = .85; n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 9; r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (.52, .51, .48, 1); r.color_ramp.elements[1].color = (.70, .69, .66, 1); L.new(n.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color'])
def vong(ngoai, trong):   # khung: đường ngoài, đường trong cùng số điểm
    bm = bmesh.new(); k = len(ngoai); V = [[bm.verts.new((x, y, z)) for x, z in P] for P in (ngoai, trong) for y in (-D / 2, D / 2)]
    for i in range(k): j = (i + 1) % k; [bm.faces.new((V[a][i], V[a][j], V[c][j], V[c][i])) for a, c in ((0, 2), (1, 3), (2, 3), (0, 1))]
    bm.normal_update(); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('v'); bm.to_mesh(me); me.materials.append(m); return me
def vuong(a): return [((a / max(abs(math.cos(t)), abs(math.sin(t)))) * math.cos(t), (a / max(abs(math.cos(t)), abs(math.sin(t)))) * math.sin(t)) for t in [math.tau * i / 48 for i in range(48)]]
def tron(a): return [(a * math.cos(math.tau * i / 48), a * math.sin(math.tau * i / 48)) for i in range(48)]
A = [vong(vuong(R / 2 - .001), vuong(R / 2 - .013)), vong(tron(R / 2 - .012), tron(R / 2 - .028)), vong(tron(.034), tron(.020))]
for i in range(C):
    for j in range(H):
        for me in A: o = bpy.data.objects.new('v', me); o.location = ((i + .5 - C / 2) * R, 0, (j + .5) * R); S.collection.objects.link(o)
        for t in range(4): bpy.ops.mesh.primitive_cube_add(size=1, location=((i + .5 - C / 2) * R + .051 * math.cos(t * math.pi / 2 + math.pi / 4), 0, (j + .5) * R + .051 * math.sin(t * math.pi / 2 + math.pi / 4)), rotation=(0, -t * math.pi / 2 - math.pi / 4, 0), scale=(.042, D * .9, .013)); bpy.context.object.data.materials.append(m)
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.85, .92, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .75
l = bpy.data.lights.new('s', 'SUN'); l.energy = 2.6; l.angle = .05; l.color = (1, .94, .84); q = bpy.data.objects.new('s', l); q.rotation_euler = (math.radians(48), 0, math.radians(28 * X)); S.collection.objects.link(q)
g = math.radians(38) * X; cam = bpy.data.cameras.new('c'); c = bpy.data.objects.new('c', cam); S.collection.objects.link(c); S.camera = c; cam.type = 'ORTHO'; W = C * R * math.cos(g); K = H * R; cam.ortho_scale = max(W, K); c.location = (-20 * math.sin(g), -20 * math.cos(g), K / 2); c.rotation_euler = (math.pi / 2, 0, -g)
S.render.engine = 'CYCLES'; S.cycles.samples = 32; S.cycles.use_denoising = True; S.render.film_transparent = True; S.render.resolution_x = round(W / K * H * 96); S.render.resolution_y = H * 96; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = .5; S.render.image_settings.color_mode = 'RGBA'; S.render.filepath = ra; S.render.threads_mode = 'FIXED'; S.render.threads = 2; bpy.ops.render.render(write_still=True)
