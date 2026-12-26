# Lá từng chiếc cho tán cây lớn m16: lá kép li ti của jacaranda in trên tấm trong suốt, dựng 360° ra vệt nhòe. Giữ thân cành, thay bằng lá khối riêng (cay.py gọi)
from canh import *
import numpy as np
def chatLa():
    m = bpy.data.materials.new('la_moi'); m.use_nodes = True; M['la_moi'] = m; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; o = N['Material Output']
    c = nut(N, 'VertexColor', layer_name='mau'); oi = nut(N, 'ObjectInfo'); r = nut(N, 'MapRange', _To_Min=.88, _To_Max=1.12); h = nut(N, 'HueSaturation'); q = nut(N, 'MapRange', _To_Min=.485, _To_Max=.51)
    L.new(oi.outputs['Random'], r.inputs[0]); L.new(oi.outputs['Random'], q.inputs[0]); L.new(r.outputs[0], h.inputs['Value']); L.new(q.outputs[0], h.inputs['Hue']); L.new(c.outputs[0], h.inputs['Color']); L.new(h.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .42
    g = nut(N, 'Gamma', _Gamma=.8); L.new(h.outputs[0], g.inputs[0]); t = nut(N, 'BsdfTranslucent'); L.new(g.outputs[0], t.inputs[0]); x = nut(N, 'MixShader'); x.inputs[0].default_value = .38; L.new(b.outputs[0], x.inputs[1]); L.new(t.outputs[0], x.inputs[2]); L.new(x.outputs[0], o.inputs[0]); return m
def la_moi(ten, chat, so=95000, dai=.27, mau=((.062, .145, .018), (.165, .285, .040))):
    # so: số lá cả cây; dai: chiều dài lá theo thước cây gốc (cây đặt tỉ lệ .33 thì lá khoảng 9 cm)
    g = KHO[ten].data; Rn = np.random.default_rng(7); nv, nf, nl = len(g.vertices), len(g.polygons), len(g.loops)
    P = np.empty(nv * 3, 'f'); g.vertices.foreach_get('co', P); P = P.reshape(-1, 3); mi = np.empty(nf, 'i'); g.polygons.foreach_get('material_index', mi); T = np.empty(nf * 3, 'f'); g.polygons.foreach_get('center', T); T = T.reshape(-1, 3)
    ls = np.empty(nf, 'i'); g.polygons.foreach_get('loop_start', ls); lt = np.empty(nf, 'i'); g.polygons.foreach_get('loop_total', lt); lv = np.empty(nl, 'i'); g.loops.foreach_get('vertex_index', lv)
    mla = [i for i, m in enumerate(g.materials) if 'leaves' in m.name]; laF = np.isin(mi, mla); F = np.flatnonzero(laF); F = Rn.choice(F, min(so, len(F)), replace=False); n = len(F); C = T[F] + Rn.normal(0, dai * .18, (n, 3))
    giu = np.flatnonzero(~laF); lt2 = lt[giu]; idx = np.repeat(ls[giu] - np.concatenate(([0], np.cumsum(lt2)[:-1])), lt2) + np.arange(lt2.sum()); lv2 = lv[idx]; dung = np.unique(lv2); doi = np.zeros(nv, 'i'); doi[dung] = np.arange(len(dung)); lv2 = doi[lv2]; Pg = P[dung]
    dv = lambda a: a / (np.linalg.norm(a, axis=1, keepdims=True) + 1e-9)
    tam = np.array([*np.median(C[:, :2], 0), np.percentile(C[:, 2], 30)]); ra = dv(C - tam); d = dv(ra * [1, 1, .35] + Rn.normal(0, .55, (n, 3)) + [0, 0, -.35]); up = dv(ra * .55 + Rn.normal(0, .42, (n, 3)) + [0, 0, .8]); a = dv(np.cross(up, d)); up = np.cross(d, a); s = dai * Rn.uniform(.65, 1.2, n)
    # phiến lá: 5 hàng, 3 điểm mỗi hàng, gập nhẹ theo gân, đầu lá cong xuống
    hang = [(0, .015), (.22, .17), (.48, .215), (.76, .13), (1, .004)]; V = np.empty((n, 15, 3)); cong = Rn.uniform(.05, .32, n); gap = Rn.uniform(.10, .45, n)
    for i, (t, w) in enumerate(hang):
        for j, e in enumerate((-1, 0, 1)): V[:, i * 3 + j] = C + d * (s * t)[:, None] + a * (s * w * e)[:, None] + up * (s * (gap * abs(e) * w - cong * t * t))[:, None]
    q = np.array([(i * 3 + j, i * 3 + j + 1, i * 3 + j + 4, i * 3 + j + 3) for i in range(4) for j in (0, 1)]); Q = (q[None] + (np.arange(n) * 15)[:, None, None]).reshape(-1) + len(Pg)
    u = Rn.random(n)[:, None] ** 1.3; mL = np.array(mau[0]) * (1 - u) + np.array(mau[1]) * u; k = Rn.random(n) < .02; mL[k] = (.30, .24, .03); mL = np.repeat(mL[:, None], 15, 1); mL[:, 1::3] *= 1.3
    me = bpy.data.meshes.new(ten + '_la'); nb = len(giu); me.vertices.add(len(Pg) + n * 15); me.vertices.foreach_set('co', np.concatenate((Pg, V.reshape(-1, 3))).astype('f').ravel()); me.loops.add(len(lv2) + len(Q)); me.loops.foreach_set('vertex_index', np.concatenate((lv2, Q)).astype('i')); me.polygons.add(nb + n * 8)
    me.polygons.foreach_set('loop_start', np.concatenate(([0], np.cumsum(np.concatenate((lt2, np.full(n * 8, 4))))[:-1])).astype('i'))
    for m in g.materials: me.materials.append(m)
    me.materials.append(chat); me.polygons.foreach_set('material_index', np.concatenate((mi[giu], np.full(n * 8, len(g.materials)))).astype('i')); me.polygons.foreach_set('use_smooth', np.ones(nb + n * 8, bool))
    uv = g.uv_layers.active
    if uv: U = np.empty(nl * 2, 'f'); uv.uv.foreach_get('vector', U); U = U.reshape(-1, 2)[idx]; me.uv_layers.new(name=uv.name).uv.foreach_set('vector', np.concatenate((U, np.zeros((len(Q), 2), 'f'))).ravel())
    c = me.color_attributes.new('mau', 'FLOAT_COLOR', 'POINT'); z = np.ones((len(Pg) + n * 15, 4), 'f'); z[len(Pg):, :3] = mL.reshape(-1, 3); c.data.foreach_set('color', z.ravel()); me.update(calc_edges=True); me.validate()
    o = bpy.data.objects.new(ten + '_la', me); KHO[ten + '_la'] = o; o['z'] = 0; VO_LA[me.name] = C; return o
VO_LA = {}
