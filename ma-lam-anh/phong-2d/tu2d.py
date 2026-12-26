# Ba góc đứng yên của phòng (trang phối gạch) dựng từ cảnh nội thất đã lưu (noi-that-net/canh7/<phòng>-<kiểu>.blend)
# blender -b <cảnh.blend> -P tu2d.py -- <phòng>-<kiểu> <rộng lớp đồ> <mẫu> <thư mục ra/> [lớp,..]   ; số đo máy quay trùng PHONG trong ve-phong.js
import sys, os, math, bpy, time, ctypes; from mathutils import Vector
ctypes.windll.kernel32.SetPriorityClass(ctypes.c_void_p(-1), 0x4000)
A = sys.argv[sys.argv.index('--') + 1:]; (MA, PC), W, MAU, RA = A[0].split('-'), int(A[1]), int(A[2]), A[3]; LOP = A[4].split(',') if len(A) > 4 else None
S = bpy.context.scene; P = lambda x, y, z: Vector((x, -z, y)); GACH = [o for o in bpy.data.objects if o.type == 'MESH' and o.data.materials and o.data.materials[0] and o.data.materials[0].name == 'gach']; assert len(GACH) >= 5, len(GACH)
CAM = {'khach': ((2.8, 1.35, 5.4), 0, 74, .16), 'ngu': ((2.3, 1.4, 5.4), 0, 74, .16), 'bep': ((2.75, 1.42, 3.75), math.atan2(-1, 3.75), 74, .10), 'tam': ((1.4, 1.35, 3.1), 0, 80, .12)}[MA]
if 'boucle' in bpy.data.materials:
    for n in bpy.data.materials['boucle'].node_tree.nodes:
        if n.type == 'MATH' and n.operation == 'POWER': n.inputs[1].default_value = 2.2
if LOP == ['do'] and MA in ('khach', 'ngu'):
    for o in bpy.data.objects:
        if o.name.startswith('halong'): o.visible_glossy = True
def ba():
    c = bpy.data.cameras.new('may2d'); c.sensor_width = 36; c.angle = math.radians(CAM[2]); c.shift_y = -CAM[3] / 2; c.clip_start = .02; q = bpy.data.objects.new('may2d', c); S.collection.objects.link(q); q.location = P(*CAM[0]); S.camera = q
    f = S.render.filepath
    for i, y in enumerate((-.3, 0, .3)):
        q.rotation_euler = (math.pi / 2, 0, -(CAM[1] + y)); S.render.filepath = f.replace('-giua-', f'{i}-giua-'); t = time.time(); bpy.ops.render.render(write_still=True); print('XONG', MA, PC, i, round(time.time() - t), 's', flush=True)
s = open('D:/DungPhong/noi-that-net/ma3/xuat360.py', encoding='utf-8').read()
a = 'S.render.resolution_y = round(W * ti) // 2'; assert s.count(a) == 1; s = s.replace(a, 'S.render.resolution_y = round(W * ti * .75)')
a = 't = time.time(); bpy.ops.render.render(write_still=True); print(\'XONG\', MA, PC, lop'; assert s.count(a) == 1; s = s.replace(a, "t = time.time(); ba(); print('LOP', MA, PC, lop")
exec(compile(s, 'xuat360.py', 'exec'))
