# Dung phong khach MOT lan, tach anh sang tung nhom den (light group) de pha ra nhieu kieu thoi tiet.
import time
MAY360={'khach':(3.15,1.45,3.0),'ngu':(2.7,1.45,3.5),'bep':(2.75,1.45,2.45),'tam':(1.5,1.45,2.0)}[MA];c=S.cycles;c.device='CPU';c.max_bounces=12;c.diffuse_bounces=6;c.glossy_bounces=4;c.transparent_max_bounces=16;c.transmission_bounces=6;c.caustics_reflective=c.caustics_refractive=False;c.sample_clamp_indirect=8;c.blur_glossy=.5;c.use_light_tree=True;c.use_adaptive_sampling=True;c.adaptive_threshold=.03;c.use_denoising=False
S.render.film_transparent=False;S.render.use_persistent_data=True
cam=bpy.data.cameras.new('may360');cam.type='PANO';cam.clip_start=.02;(cam if hasattr(cam,'panorama_type') else cam.cycles).panorama_type='EQUIRECTANGULAR'
o_=bpy.data.objects.new('may360',cam);S.collection.objects.link(o_);o_.location=P(*MAY360);o_.rotation_euler=(math.pi/2,0,0);S.camera=o_
VL=S.view_layers[0];NH=['ngay','nang','tran','chum','roi','ban','bien']
for g in NH:VL.lightgroups.add(name=g)
S.world.lightgroup='ngay';dem={}
def nhom_den(o):
    t=o.name.split('.')[0]
    if o.type=='LIGHT':return {'troi':'ngay','nang':'nang','dv':'chum','roi':'roi','sang':'ban','sangt':'ban'}.get(t,'tran')
    if o.type in('MESH','CURVE'):
        ms=[m.name.split('.')[0] for m in o.data.materials if m]
        for m in ms:
            if m in('bien','halong','dalat'):return 'bien'
            if m.startswith('gonsong'):return 'tran'
            if m=='led':return 'chum'
            if m=='dl':return 'roi'
            if m in('chupv','bongc','opal'):return 'ban'
for o in bpy.data.objects:
    g=nhom_den(o)
    if g:o.lightgroup=g;dem.setdefault(g,set()).add(o.name.split('.')[0])
print('NHOM',dem,flush=True)

S['GACH']=[o.name for o in GACH]
for im in bpy.data.images:
    pass
bpy.ops.wm.save_as_mainfile(filepath=RA+'phong.blend',relative_remap=False)
print('LUU',flush=True)
