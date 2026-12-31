# do trong cua kinh (T): tam bien phat trang, tat het den; chi dung khung cua o co 6144
import bpy,time,sys
R=sys.argv[-1];S=bpy.context.scene;c=S.cycles;VL=S.view_layers[0]
for o in list(bpy.data.objects):
    if o.type=='LIGHT':o.hide_render=True
for m in bpy.data.materials:
    if m.name=='bien':
        n=m.node_tree.nodes;e=[q for q in n if q.type=='EMISSION'][0]
        for l in list(e.inputs[0].links):m.node_tree.links.remove(l)
        e.inputs[0].default_value=(1,1,1,1);print('BIEN',e.inputs[1].default_value);e.inputs[1].default_value=1
    elif m.use_nodes:
        for q in m.node_tree.nodes:
            if q.type=='EMISSION':
                for l in list(q.inputs[1].links):m.node_tree.links.remove(l)
                q.inputs[1].default_value=0
S.world.node_tree.nodes['Background'].inputs[1].default_value=0 if 'Background' in S.world.node_tree.nodes else 0
c.diffuse_bounces=0;c.glossy_bounces=1;c.transmission_bounces=6;c.samples=16;c.use_adaptive_sampling=True
S.render.resolution_x=6144;S.render.resolution_y=3072;S.render.resolution_percentage=100;r=S.render;r.use_border=True;r.use_crop_to_border=True
r.border_min_x=3700/6144;r.border_max_x=5450/6144;r.border_min_y=1-2150/3072;r.border_max_y=1-1050/3072
VL.lightgroups.clear() if hasattr(VL.lightgroups,'clear') else None
r.image_settings.file_format='OPEN_EXR';r.image_settings.color_depth='16';r.filepath=R;t=time.time();bpy.ops.render.render(write_still=True);print('XONG cua',round(time.time()-t))
