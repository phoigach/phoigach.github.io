# cayle.py <ra.png> <asset> <cao m>: dựng một cây lẻ nền trong suốt, máy ảnh cao 1,5 m, cây cách 7 m; nắng từ trái sau lưng
import bpy,sys,math,mathutils
ra,ten,cao=sys.argv[1],sys.argv[2],float(sys.argv[3]); S=bpy.context.scene
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
with bpy.data.libraries.load(f'/tmp/ph/{ten}/{ten}.blend') as (a,b): b.objects=[n for n in a.objects]; print(list(a.objects))
O=[o for o in b.objects if o.type=='MESH' and ('LOD0' in o.name or 'LOD' not in o.name)]; chon=sys.argv[4] if len(sys.argv)>4 else ''
O=[o for o in O if chon in o.name]
for o in O: S.collection.objects.link(o); o.location=(0,0,0) if chon else o.location; print(o.name,[round(v,2) for v in o.dimensions])
bpy.context.view_layer.update(); P=[o.matrix_world@mathutils.Vector(c) for o in O for c in o.bound_box]; h=max(p.z for p in P); k=cao/h; cx=sum(p.x for p in P)/len(P); cy=sum(p.y for p in P)/len(P)
g=bpy.data.objects.new('g',None); S.collection.objects.link(g)
for o in O: o.parent=g
g2=bpy.data.objects.new('g2',None); S.collection.objects.link(g2)
for o in O: n=o.copy(); S.collection.objects.link(n); n.parent=g2
bpy.context.view_layer.update(); a2=1.9; g2.rotation_euler=(0,0,a2); g2.scale=(k*.9,)*3; g2.location=(-(cx*math.cos(a2)-cy*math.sin(a2))*k*.9+.12,7.1-(cx*math.sin(a2)+cy*math.cos(a2))*k*.9,0)
g.scale=(k,)*3; g.location=(-cx*k,7-cy*k,0)
# bồn tròn quanh gốc: thành đá trắng, đất, cây lá thấp
def vl(n,m,r): x=bpy.data.materials.new(n); x.use_nodes=True; b=x.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*m,1); b.inputs['Roughness'].default_value=r; return x
def tru(r,z0,z1,m): bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=r,depth=z1-z0,location=(0,7,(z0+z1)/2)); o=bpy.context.object; o.data.materials.append(m); d=o.modifiers.new('b','BEVEL'); d.width=.02; d.segments=3; [setattr(p,'use_smooth',False) for p in o.data.polygons]
tru(.78,0,.36,vl('da',(.36,.35,.33),.7)); tru(.84,.36,.42,vl('da2',(.44,.43,.41),.6)); tru(.70,.40,.425,vl('dat',(.06,.04,.025),1))
import random; R=random.Random(4)
with bpy.data.libraries.load('/tmp/ph/pachira_aquatica_01/pachira_aquatica_01.blend') as (a,b): b.objects=[n for n in a.objects]; print(list(a.objects))
Q=[o for o in b.objects if o.type=='MESH']
for i in range(26):
    q=R.uniform(0,6.28); d=.62*R.random()**.5; t=R.uniform(0,6.28); e=R.choice('ab')
    for o in Q:
        if o.name.split('.')[0].endswith('_'+e): n=o.copy(); S.collection.objects.link(n); n.location=(d*math.cos(q),7+d*math.sin(q),.42); n.rotation_euler=(0,0,t); n.scale=(.42/max(o.dimensions.z,.01)*(1 if o.dimensions.z>.2 else 0) or .5,)*3
c=bpy.data.cameras.new('c'); c.sensor_fit='HORIZONTAL'; c.angle=math.radians(50); C=bpy.data.objects.new('c',c); S.collection.objects.link(C); C.location=(0,0,1.5); C.rotation_euler=(math.radians(90+15),0,0); S.camera=C
s=bpy.data.lights.new('s','SUN'); s.energy=4.2; s.angle=.01; s.color=(1,.95,.86); L=bpy.data.objects.new('s',s); S.collection.objects.link(L); L.rotation_euler=(math.radians(52),0,math.radians(-60))
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.6,.74,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=.9
S.render.engine='CYCLES'; S.cycles.samples=48; S.cycles.use_denoising=True; S.render.film_transparent=True; S.render.resolution_x,S.render.resolution_y=1200,1800; S.view_settings.view_transform='Standard'; S.render.filepath=ra; S.render.image_settings.color_mode='RGBA'; bpy.ops.render.render(write_still=True)
