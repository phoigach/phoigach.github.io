# CANH=canh_wc python dung.py ... : nhà vệ sinh nhỏ; không ghi thì là phòng tủ gỗ (canh.py)
# python dung.py <lớp: do|sang|phan|mo|thu> <rộng> <mẫu> <ra.exr> [yaw pit]  (thu = ảnh phối cảnh xem thử)
# blender -b --factory-startup -P dung.py -- ...  hoặc python dung.py ... ; GOC='yaw,yaw,..' (radian): ba góc đứng yên của trang phối gạch, ra <tên>-0.exr, -1.exr...
import sys,os; sys.argv=['x']+sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); exec('from '+os.environ.get('CANH','canh')+' import *'); import time
lop,W_,n,ra=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
S.render.engine='CYCLES'; c=S.cycles; c.device='CPU'; c.samples=n; c.use_adaptive_sampling=True; c.adaptive_threshold=.012; c.max_bounces=9; c.diffuse_bounces=6; c.glossy_bounces=5; c.transparent_max_bounces=8; c.sample_clamp_indirect=4; c.caustics_reflective=False; c.caustics_refractive=False; c.blur_glossy=.5
c.use_denoising=lop!='mo'; c.denoiser='OPENIMAGEDENOISE'; c.denoising_input_passes='RGB_ALBEDO_NORMAL'; S.render.threads_mode='AUTO'; S.view_settings.view_transform='Raw' if lop=='mo' else 'Standard'
def doi(ten,moi):
    for o in S.objects:
        if hasattr(o.data,'materials'):
            for i,m in enumerate(o.data.materials):
                if m and m.name==ten: o.data.materials[i]=moi
if lop=='mo':
    k=phat('k0',(0,0,0),0); t=phat('k1',(1,1,1),1)
    for o in S.objects:
        if hasattr(o.data,'materials'):
            for i,m in enumerate(o.data.materials): o.data.materials[i]=t if m.name=='gach' else m if m.name=='guong' else k
        if o.type=='LIGHT': o.hide_render=True
    c.use_adaptive_sampling=False; c.max_bounces=2
elif lop in('do','phan'): doi('gach',gach(lop))
r=S.render; r.resolution_x=W_; r.resolution_y=W_//2; r.resolution_percentage=100; r.filepath=ra; r.image_settings.file_format='OPEN_EXR'; r.image_settings.color_depth='16'; r.use_persistent_data=False; r.use_file_extension=False
if lop=='thu':
    MAY.data.type='PERSP'; MAY.data.angle=math.radians(84); r.resolution_y=W_*9//16; MAY.rotation_euler=(math.radians(90+float(sys.argv[6])),0,math.radians(-float(sys.argv[5])))
if len(sys.argv)>7: MAY.location=P(*map(float,sys.argv[7].split(",")))
if os.environ.get('GOC'):   # cùng số với goc, lech (chia đôi) của phòng trong ve-phong.js
    MAY.data.type='PERSP'; MAY.data.sensor_width=36; MAY.data.angle=math.radians(KHUNG[0]); MAY.data.shift_y=-KHUNG[1]/2; r.resolution_y=W_*3//4
    for i,y_ in enumerate(os.environ['GOC'].split(',')): MAY.rotation_euler=(math.radians(90),0,-float(y_)); r.filepath=ra.replace('.exr',f'-{i}.exr'); t0=time.time(); bpy.ops.render.render(write_still=True); print(lop,i,'xong',round(time.time()-t0),'giây',flush=True)
    os._exit(0)
t0=time.time(); bpy.ops.render.render(write_still=True); print(lop,'xong',round(time.time()-t0),'giây',ra)
