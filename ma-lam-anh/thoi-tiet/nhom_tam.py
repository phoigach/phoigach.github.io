# phong tam: tach den cua so (troics) = 'nang', den lap sang trong phong (cuaso) = 'ban', vien guong (gl) = 'chum'
import bpy
for o in bpy.data.objects:
    if o.type=='LIGHT':
        t=o.name.split('.')[0];o.lightgroup={'troics':'nang','cuaso':'ban','gl':'chum'}.get(t,o.lightgroup)
bpy.ops.wm.save_mainfile();print('XONG nhom')
