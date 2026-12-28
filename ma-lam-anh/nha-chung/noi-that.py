# Phòng khách thật sau cửa kính cho cảnh dựng 3D (28/12/2026): lấy đồ, rèm, đèn của cua-360.py (CC0 Poly Haven ở /tmp/ph/m) đặt vào nhà.
# noiThat(kiểu phòng 'A'..'S2', x0, x1, y mặt sau khung cửa, z sàn, cao trần, sâu, cua=(x0, x1, z0, z1) để treo rèm, rem='thang'|'buoc'|'')
import bpy as _b, os as _o
NT = {'__name__': 'noi_that'}; _s = open(_o.path.join(_o.path.dirname(_o.path.abspath(__file__)) if '__file__' in globals() and 'nha-chung' in __file__ else _o.path.join(H_, '..', 'nha-chung'), '..', 'cua-360.py'), encoding='utf-8').read()
import sys as _y; _v = _y.argv; _y.argv = ['x', '/tmp/nt']; exec(compile(_s[:_s.index('def lamCua(')], 'cua-360.py', 'exec'), NT); _y.argv = _v
_c = set(_b.data.materials); NT['vatlieu'](); NT['phat']('chaoV', (1, .80, .52), 1.6)
DEN_NT = float(_o.environ.get('DEN_NT', 5))   # nắng ngoài trời của cảnh mạnh hơn nhiều so với ảnh cửa dựng rời, nên đèn trong nhà tăng theo
for _m in set(_b.data.materials) - _c:
    for _n in _m.node_tree.nodes:
        if _n.type == 'EMISSION': _n.inputs[1].default_value *= DEN_NT * .5
def noiThat(kieu, x0, x1, y, z, cao, sau=5.8, cua=None, rem='thang', cx=None):
    truoc = set(_b.data.objects); NT['phong'](kieu, x0, x1, cao, sau, cx)
    if rem and cua:
        a, b, c, d = cua; w = (b - a) * (.20 if rem == 'thang' else .235); NT['rem'](a, a + w, c - z + .015, d - z + .04, .26, rem, -1); NT['rem'](b - w, b, c - z + .015, d - z + .04, .26, rem, 1)
    g = _b.data.objects.new('nt', None); _b.context.scene.collection.objects.link(g); g.location = (0, y, z)
    for o in set(_b.data.objects) - truoc - {g}:
        if o.type == 'LIGHT': o.data.energy *= DEN_NT
        if o.parent is None: o.parent = g
