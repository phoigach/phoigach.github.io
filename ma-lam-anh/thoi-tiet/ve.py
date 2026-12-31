# blender -b phong.blend -P ve.py -- <rong> <so mau> <thu muc ra> <lop,lop>
import bpy,sys,time
A=sys.argv[sys.argv.index('--')+1:];W,MAU,RA,LOP=int(A[0]),int(A[1]),A[2],A[3].split(',');S=bpy.context.scene;c=S.cycles;VL=S.view_layers[0];NH=['ngay','nang','tran','chum','roi','ban','bien'];GACH=[bpy.data.objects[k] for k in S['GACH']]
VL.cycles.denoising_store_passes=True
m=bpy.data.materials['gach'];N=m.node_tree.nodes;L=m.node_tree.links;mx=N['TRON'];do=[o for o in bpy.data.objects if o.type in('MESH','CURVE') and o not in GACH];nhin={o.name:o.visible_camera for o in do}
# khu nhieu tung nhom bang o Denoise cua compositor
G5=bpy.data.node_groups.new('k','CompositorNodeTree');S.compositing_node_group=G5;S.render.use_compositing=True;n=G5.nodes;rl=n.new('CompositorNodeRLayers');rl.scene=S
print('LOP',[q.name for q in rl.outputs if q.enabled],flush=True)
fo=n.new('CompositorNodeOutputFile');fo.directory=RA;fo.format.media_type='MULTI_LAYER_IMAGE';fo.format.file_format='OPEN_EXR_MULTILAYER';fo.format.color_depth='16';fo.file_output_items.clear()
fo.file_output_items.new('RGBA','goc');G5.links.new(rl.outputs['Image'],fo.inputs['goc'])
for g in NH:
    d=n.new('CompositorNodeDenoise');G5.links.new(rl.outputs['Combined_'+g],d.inputs['Image'])
    for a,b in (('Normal','Denoising Normal'),('Albedo','Denoising Albedo')):G5.links.new(rl.outputs[b],d.inputs[a])
    fo.file_output_items.new('RGBA',g);G5.links.new(d.outputs[0],fo.inputs[g])
for lop,nut,spp,ti in (('do','KHOET',MAU,1),('sang','TRANG',max(MAU,32),1),('phan','GUONG',max(MAU//2,24),.75)):
    if LOP and lop not in LOP:continue
    for l in list(mx.inputs[2].links):L.remove(l)
    L.new(N[nut].outputs[0],mx.inputs[2])
    for o in do:o.visible_camera=nhin[o.name] and lop=='do'
    if lop=='phan':
        N['GUONG'].inputs['Roughness'].default_value=.025;c.blur_glossy=0
        for o in do:
            if o.name.startswith('bien'):o.visible_glossy=True
    S.render.resolution_x=int(W*ti);S.render.resolution_y=int(W*ti/2);S.render.resolution_percentage=100;c.samples=spp;fo.file_name=lop;t=time.time();bpy.ops.render.render(write_still=False);print('XONG',lop,round(time.time()-t),'s',flush=True)
