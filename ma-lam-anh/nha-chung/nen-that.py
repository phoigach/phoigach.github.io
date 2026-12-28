# Mặt đường nhựa, vỉa hè đối diện bằng ảnh quét thật (Poly Haven CC0, 2k, /tmp/ph/t), thay màu loang như mây (28/12/2026)
def matNen(ten, anh, co, sang=1.0, mau=0.0, noi=.6, nham=.9, loang=None):   # co: cạnh tấm ảnh ngoài đời (m); mau: giữ bao nhiêu màu gốc; loang: (ảnh, cạnh, độ đậm) vệt lớn
    m = bpy.data.materials.new(ten); m.use_nodes = True; N, Lk = m.node_tree.nodes, m.node_tree.links; b = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); g = N.new('ShaderNodeNewGeometry')
    def anh_(a, lop, c, mu=True, xoay=0):
        p = N.new('ShaderNodeMapping'); p.inputs['Scale'].default_value = (1 / c, 1 / c, 1); p.inputs['Rotation'].default_value[2] = xoay; Lk.new(g.outputs['Position'], p.inputs[0]); t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'/tmp/ph/t/{a}/{lop}.jpg', check_existing=True); Lk.new(p.outputs[0], t.inputs[0])
        if not mu: t.image.colorspace_settings.name = 'Non-Color'
        return t.outputs[0]
    c = anh_(anh, 'Diffuse', co); h = N.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value = mau; h.inputs['Value'].default_value = 1; Lk.new(c, h.inputs['Color']); v = N.new('ShaderNodeVectorMath'); v.operation = 'SCALE'; v.inputs['Scale'].default_value = sang; Lk.new(h.outputs[0], v.inputs[0]); ra = v.outputs[0]
    if loang:
        l = N.new('ShaderNodeHueSaturation'); l.inputs['Saturation'].default_value = 0; Lk.new(anh_(loang[0], 'Diffuse', loang[1], True, .35), l.inputs['Color']); q = N.new('ShaderNodeVectorMath'); q.operation = 'MULTIPLY_ADD'; q.inputs[1].default_value = (loang[2],) * 3; q.inputs[2].default_value = (1 - loang[2] * .13,) * 3; Lk.new(l.outputs[0], q.inputs[0])
        x = N.new('ShaderNodeVectorMath'); x.operation = 'MULTIPLY'; Lk.new(ra, x.inputs[0]); Lk.new(q.outputs[0], x.inputs[1]); ra = x.outputs[0]
    Lk.new(ra, b.inputs['Base Color']); b.inputs['Roughness'].default_value = nham
    n = N.new('ShaderNodeNormalMap'); n.space = 'WORLD' if False else 'TANGENT'; bu = N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = noi; bu.inputs['Distance'].default_value = .006; Lk.new(c, bu.inputs['Height']); N.remove(n); Lk.new(bu.outputs[0], b.inputs['Normal']); return m
if os.path.exists('/tmp/ph/t/clean_asphalt'):
    M['duong'] = matNen('duongT', 'clean_asphalt', 2.1, 2.6, .15, .8, .92, ('aerial_asphalt_01', 22, 3.2)); M['heX'] = matNen('heX', 'square_concrete_pavers', 3.6, 2.0, .12, .5, .85); M['napCong'] = mat('napCong', (.10, .10, .105), .5, .6)
def napCong(x, y, z, r=.34):   # nắp cống gang tròn có rãnh
    hop((x - r - .06, x + r + .06), (y - r - .06, y + r + .06), (z - .02, z + .003), 'da', 0); tien('napCong', [(0, .012), (r - .02, .012), (r, .006), (r, 0), (0, 0)], 'napCong', (x, y, z), 48); [hop((x - w, x + w), (y + d - .012, y + d + .012), (z + .011, z + .018), 'napCong', 0) for d in (-.22, -.14, -.06, .06, .14, .22) for w in ((r * r - d * d) ** .5 - .05,)]
