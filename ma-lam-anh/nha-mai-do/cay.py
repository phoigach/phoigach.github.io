# Cây, hoa dựng từng lá, từng cánh cho cảnh m17 (dựng_canh.py gọi). Không dùng ảnh cắt dán: mỗi lá là một phiến cong có gân, mỗi bông năm cánh.
import bpy, math, numpy as np
from mathutils import Vector
Rn = np.random.default_rng(11); KC = {}
def dv(a): return a / (np.linalg.norm(a, axis=-1, keepdims=True) + 1e-9)
def nut(N, loai, **k):
    n = N.new('ShaderNode' + loai)
    for a, v in k.items():
        if a[0] == '_': n.inputs[a[1:].replace('_', ' ')].default_value = v
        else: setattr(n, a, v)
    return n
def chat_la(ten, ro=.40, xuyen=.36, gan=.22):   # màu từng lá nằm ở thuộc tính 'mau'; uv.x ngang phiến, uv.y dọc phiến
    m = bpy.data.materials.new(ten); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']
    c = nut(N, 'VertexColor', layer_name='mau'); oi = nut(N, 'ObjectInfo'); r = nut(N, 'MapRange', _To_Min=1.12, _To_Max=1.42); L.new(oi.outputs['Random'], r.inputs[0]); h = nut(N, 'HueSaturation'); L.new(r.outputs[0], h.inputs['Value']); L.new(c.outputs[0], h.inputs['Color'])
    u = nut(N, 'UVMap'); s = nut(N, 'SeparateXYZ'); L.new(u.outputs[0], s.inputs[0]); d = nut(N, 'Math', operation='SUBTRACT'); L.new(s.outputs[0], d.inputs[0]); d.inputs[1].default_value = .5; a = nut(N, 'Math', operation='ABSOLUTE'); L.new(d.outputs[0], a.inputs[0])
    g = nut(N, 'MapRange', _From_Min=.0, _From_Max=.07, _To_Min=gan, _To_Max=0); L.new(a.outputs[0], g.inputs[0])   # gân giữa sáng hơn
    v = nut(N, 'Math', operation='MULTIPLY_ADD'); L.new(a.outputs[0], v.inputs[0]); v.inputs[1].default_value = -.9; L.new(s.outputs[1], v.inputs[2]); w = nut(N, 'Math', operation='MULTIPLY'); L.new(v.outputs[0], w.inputs[0]); w.inputs[1].default_value = 44; sn = nut(N, 'Math', operation='SINE'); L.new(w.outputs[0], sn.inputs[0])   # gân phụ xiên
    q = nut(N, 'MapRange', _From_Min=.75, _From_Max=1, _To_Min=0, _To_Max=.10); L.new(sn.outputs[0], q.inputs[0]); t = nut(N, 'Math', operation='ADD'); L.new(g.outputs[0], t.inputs[0]); L.new(q.outputs[0], t.inputs[1])
    x = nut(N, 'Mix', data_type='RGBA'); L.new(t.outputs[0], x.inputs[0]); L.new(h.outputs[0], x.inputs[6]); x.inputs[7].default_value = (.42, .52, .16, 1); ge = nut(N, 'NewGeometry'); y = nut(N, 'Mix', data_type='RGBA'); f = nut(N, 'Math', operation='MULTIPLY'); L.new(ge.outputs['Backfacing'], f.inputs[0]); f.inputs[1].default_value = .22; L.new(f.outputs[0], y.inputs[0]); L.new(x.outputs[2], y.inputs[6]); y.inputs[7].default_value = (.24, .33, .15, 1)
    L.new(y.outputs[2], b.inputs['Base Color']); b.inputs['Roughness'].default_value = ro; bu = nut(N, 'Bump', _Strength=.35, _Distance=.002); L.new(sn.outputs[0], bu.inputs['Height']); L.new(bu.outputs[0], b.inputs['Normal'])
    ga = nut(N, 'Gamma', _Gamma=.8); L.new(y.outputs[2], ga.inputs[0]); tr = nut(N, 'BsdfTranslucent'); L.new(ga.outputs[0], tr.inputs[0]); mi = nut(N, 'MixShader'); mi.inputs[0].default_value = xuyen; L.new(b.outputs[0], mi.inputs[1]); L.new(tr.outputs[0], mi.inputs[2]); L.new(mi.outputs[0], N['Material Output'].inputs[0]); return m
def chat_hoa(ten='hoaM'):
    m = bpy.data.materials.new(ten); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; c = nut(N, 'VertexColor', layer_name='mau'); L.new(c.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .55
    t = nut(N, 'BsdfTranslucent'); L.new(c.outputs[0], t.inputs[0]); x = nut(N, 'MixShader'); x.inputs[0].default_value = .35; L.new(b.outputs[0], x.inputs[1]); L.new(t.outputs[0], x.inputs[2]); L.new(x.outputs[0], N['Material Output'].inputs[0]); return m
def chat_vo(ten, a, z, s=9, bump=.8):
    m = bpy.data.materials.new(ten); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; tc = nut(N, 'TexCoord'); mp = nut(N, 'Mapping'); mp.inputs['Scale'].default_value = (1, 1, .17); L.new(tc.outputs['Object'], mp.inputs[0]); n = nut(N, 'TexNoise', _Scale=s, _Detail=10, _Roughness=.68); L.new(mp.outputs[0], n.inputs[0]); r = nut(N, 'ValToRGB'); e = r.color_ramp.elements; e[0].position = .32; e[1].position = .68; e[0].color = (*a, 1); e[1].color = (*z, 1); L.new(n.outputs[0], r.inputs[0])
    L.new(r.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .9; n2 = nut(N, 'TexNoise', _Scale=s * 6, _Detail=8, _Roughness=.7); L.new(mp.outputs[0], n2.inputs[0]); u = nut(N, 'Bump', _Strength=min(1, bump * 1.3), _Distance=.035); L.new(n2.outputs[0], u.inputs['Height']); L.new(u.outputs[0], b.inputs['Normal']); return m
CL = chat_la('laXanh'); CLB = chat_la('laBong', .26, .28, .28); CLM = chat_la('laMo', .6, .42, .1); CH = chat_hoa(); VO1 = chat_vo('voNau', (.10, .075, .055), (.27, .22, .17)); VO2 = chat_vo('voXam', (.17, .155, .13), (.42, .39, .34), 6, .5); VOT = chat_vo('voTre', (.16, .22, .045), (.42, .40, .10), 14, .15)
LANCE = [(0, .02), (.20, .13), (.45, .165), (.75, .10), (1, .004)]; OVAL = [(0, .02), (.22, .23), (.5, .30), (.8, .19), (1, .01)]; TRON = [(0, .03), (.2, .30), (.52, .40), (.82, .28), (1, .03)]; DAI = [(0, .01), (.15, .045), (.45, .055), (.75, .035), (1, .002)]
def phien(C, d, up, s, dang=LANCE, gap=(.10, .45), cong=(.05, .32)):   # n lá: gốc, hướng, mặt trên, dài -> đỉnh (n,15,3)
    n = len(C); a = dv(np.cross(up, d)); up = np.cross(d, a); V = np.empty((n, 15, 3)); co = Rn.uniform(*cong, n); g = Rn.uniform(*gap, n)
    for i, (t, w) in enumerate(dang):
        for j, e in enumerate((-1, 0, 1)): V[:, i * 3 + j] = C + d * (s * t * (1 - .18 * co * t))[:, None] + a * (s * w * e)[:, None] + up * (s * (g * abs(e) * w - co * t * t))[:, None]
    return V
Q15 = np.array([(i * 3 + j, i * 3 + j + 1, i * 3 + j + 4, i * 3 + j + 3) for i in range(4) for j in (0, 1)])
def uv15(dang): return np.array([(e / 2 + .5, t) for t, w in dang for e in (-1, 0, 1)])
class Luoi:   # gom nhiều phần thành một lưới
    def __init__(s): s.V = []; s.F = []; s.U = []; s.C = []; s.M = []; s.n = 0; s.chat = []
    def cm(s, m):
        if m not in s.chat: s.chat.append(m)
        return s.chat.index(m)
    def them(s, V, F, C, m, U=None):   # F: (k,4)
        V = np.asarray(V, float).reshape(-1, 3); F = np.asarray(F).reshape(-1, 4); s.V.append(V); s.F.append(F + s.n); s.n += len(V); C = np.broadcast_to(np.asarray(C, float), (len(V), 3)); s.C.append(C); s.U.append(np.zeros((len(V), 2)) if U is None else U); s.M.append(np.full(len(F), s.cm(m)))
    def la(s, V, mau, m, dang): n = len(V); s.them(V, Q15[None] + (np.arange(n) * 15)[:, None, None], np.repeat(mau, 15, 0), m, np.tile(uv15(dang), (n, 1)))
    def xong(s, ten):
        V, F, U, C, M = (np.concatenate(k) for k in (s.V, s.F, s.U, s.C, s.M)); me = bpy.data.meshes.new(ten); me.vertices.add(len(V)); me.vertices.foreach_set('co', V.astype('f').ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.astype('i').ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, F.size, 4, 'i'))
        for m in s.chat: me.materials.append(m)
        me.polygons.foreach_set('material_index', M.astype('i')); me.polygons.foreach_set('use_smooth', np.ones(len(F), bool)); me.uv_layers.new(name='UVMap').uv.foreach_set('vector', U[F.ravel()].astype('f').ravel()); c = me.color_attributes.new('mau', 'FLOAT_COLOR', 'POINT'); c.data.foreach_set('color', np.c_[C, np.ones(len(C))].astype('f').ravel()); me.update(calc_edges=True); KC[ten] = me; print('cây', ten, len(F), flush=True); return me
def ong(L, A, B, ra, rb, da, db, m, k=8):   # nhiều đoạn ống cùng lúc
    ref = np.where(np.abs(dv(da + db)[:, 2:3]) > .8, [1., 0, 0], [0, 0, 1.])   # hai đầu ống dùng chung một hướng chuẩn, ống không bị xoắn thắt eo
    def vong(P, r, d):
        u = dv(np.cross(d, ref)); w = np.cross(d, u); g = np.arange(k) * 2 * np.pi / k; return P[:, None] + (u[:, None] * np.cos(g)[None, :, None] + w[:, None] * np.sin(g)[None, :, None]) * r[:, None, None]
    n = len(A); V = np.concatenate((vong(A, ra, da), vong(B, rb, db)), 1); q = np.array([(j, (j + 1) % k, k + (j + 1) % k, k + j) for j in range(k)]); L.them(V, q[None] + (np.arange(n) * 2 * k)[:, None, None], (0, 0, 0), m)
def than_lien(ten, P, ch, chinh, r, dau, vo, n9):   # thân và cành lớn liền một khối: xâu cầu dọc cành rồi bọc lưới, chạc cành tự hoà vào nhau, gốc xoè rễ, vỏ nứt dọc
    from mathutils import noise as nz
    g = np.random.default_rng(abs(hash(ten)) % 9 + len(ten)); I = np.flatnonzero(dau); q = []
    for i in I:
        if i == 0: continue
        p = ch[i]; a, b = P[p], P[i]; t0 = P[ch[p]] if ch[p] >= 0 and chinh[p] == i else a - (b - a); c = chinh[i]; t1 = P[c] if c >= 0 else b + (b - a); ra = r[p] if chinh[p] == i else min(r[i] * 1.45, r[p] * .92); d = np.linalg.norm(b - a); k = max(2, int(d / (min(ra, r[i]) * .28)))
        for t in np.linspace(0, 1, k, endpoint=False):   # đường cong Catmull-Rom qua các nút
            q.append((*(.5 * (2 * a + (b - t0) * t + (2 * t0 - 5 * a + 4 * b - t1) * t * t + (3 * a - t0 - 3 * b + t1) * t ** 3)), ra + (r[i] - ra) * t))
    q = np.array(q); R0 = r[0]; q[:, 3] *= 1 + .55 * np.exp(-np.maximum(q[:, 2], 0) / (R0 * 1.3)); so = 6; g0 = g.uniform(0, 6.28); re = []
    for k in range(so):   # rễ nổi toả ra rồi chìm vào đất
        w = g0 + 6.283 * k / so + g.normal(0, .18); dai = R0 * g.uniform(2.3, 3.3); cao_ = R0 * g.uniform(1.5, 2.4)
        for t in np.linspace(0, 1, 26): w2 = w + .25 * math.sin(t * 3 + k) * t; re.append((math.cos(w2) * (R0 * .55 + dai * t), math.sin(w2) * (R0 * .55 + dai * t), cao_ * (1 - t) ** 2.6 - R0 * .55 * t, R0 * (.52 - .34 * t)))
    q = np.concatenate((q, np.array(re))); bm = __import__('bmesh').new(); __import__('bmesh').ops.create_icosphere(bm, subdivisions=2, radius=1); v0 = np.array([v.co[:] for v in bm.verts]); f0 = np.array([[v.index for v in f.verts] for f in bm.faces]); bm.free(); n = len(q)
    V = (q[:, None, :3] + v0[None] * q[:, None, 3:]).reshape(-1, 3); F = (f0[None] + (np.arange(n) * len(v0))[:, None, None]).reshape(-1, 3); me = bpy.data.meshes.new('tam'); me.from_pydata(V.tolist(), [], F.tolist()); o = bpy.data.objects.new('tam', me); bpy.context.scene.collection.objects.link(o)
    m = o.modifiers.new('a', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = max(.011, R0 * .09); m = o.modifiers.new('b', 'SMOOTH'); m.factor = .5; m.iterations = 5; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); k = e.to_mesh(); nv = len(k.vertices); A = np.empty(nv * 3, 'f'); k.vertices.foreach_get('co', A); A = A.reshape(-1, 3).astype(float); N = np.empty(nv * 3, 'f'); k.vertices.foreach_get('normal', N); N = N.reshape(-1, 3); Q = np.array([list(f.vertices) if len(f.vertices) == 4 else [*f.vertices, f.vertices[-1]] for f in k.polygons]); e.to_mesh_clear(); bpy.data.objects.remove(o)
    h = np.array([1 - 2 * abs(nz.noise(Vector((x * 13, y * 13, z * 2.6)))) + .55 * nz.noise(Vector((x * 34, y * 34, z * 8))) + .9 * nz.noise(Vector((x * 3.1, y * 3.1, z * 1.3))) for x, y, z in A]); A += N * (h * min(.020, R0 * .13))[:, None]; print('thân', ten, nv, flush=True); return A, Q
def khung(goc, dich, buoc=.22, vong=.25, xoan=.05):   # nối từng cụm lá về cành gần nhất: ra bộ cành tự nhiên
    P = np.zeros((len(goc) + len(dich) * 60, 3)); P[:len(goc)] = goc; ch = list(range(-1, len(goc) - 1)); L = np.zeros(len(P)); L[1:len(goc)] = np.cumsum(np.linalg.norm(np.diff(goc, axis=0), axis=1)); n = len(goc); cuoi = []; dau = np.zeros(len(P), bool); dau[:max(1, int(len(goc) * .55))] = True
    for t in dich[np.argsort(np.linalg.norm(dich - goc[-1], axis=1))]:
        d = np.linalg.norm(P[:n] - t, axis=1) + vong * L[:n] + dau[:n] * 9 + np.maximum(0, P[:n, 2] - t[2]) * .6; i = int(np.argmin(d)); a = P[i]; D = np.linalg.norm(t - a); k = max(1, int(np.ceil(D / buoc))); cu = i; giua = (a + t) / 2 + np.array([0, 0, -.10 * D]) + Rn.normal(0, xoan * D, 3)
        for j in range(1, k + 1): u = j / k; P[n] = (1 - u) ** 2 * a + 2 * u * (1 - u) * giua + u * u * t; ch.append(cu); L[n] = L[cu] + D / k; cu = n; n += 1
        cuoi.append(cu)
    P = P[:n]; ch = np.array(ch); dem = np.zeros(n); dem[cuoi] = 1
    for i in range(n - 1, 0, -1): dem[ch[i]] += dem[i]
    chinh = np.full(n, -1); lon = np.zeros(n)
    for i in range(1, n):
        if dem[i] > lon[ch[i]]: lon[ch[i]] = dem[i]; chinh[ch[i]] = i
    D = np.zeros((n, 3)); D[1:] = P[1:] - P[ch[1:]]; D[0] = D[1]; return P, ch, dem, chinh, dv(D), np.array(cuoi)
def cum_dich(tan, n):   # điểm cụm lá trong các khối tán (x, y, z, rx, ry, rz), dày ở vỏ ngoài
    tan = np.array(tan, float); v = (tan[:, 3] * tan[:, 4] * tan[:, 5]) ** .75; k = Rn.choice(len(tan), n, p=v / v.sum()); d = dv(Rn.normal(size=(n, 3))); r = Rn.uniform(.10, 1, n) ** .42; g = 1 + .13 * np.sin(d[:, 0] * 6 + k) * np.cos(d[:, 1] * 5 + 2 * k); return tan[k, :3] + d * tan[k, 3:] * (r * g)[:, None], d, r
def cay(ten, tan, cao, ngon=(0, 0), n=1500, la=24, dai=.13, dang=LANCE, mau=((.045, .12, .018), (.15, .27, .035)), non=(.30, .40, .05), tynon=.10, r0=.13, vo=VO1, chat=CL, cum=.17, ru=.30, hoa=None, than=1, xoan=.05):
    L = Luoi(); T, D, R = cum_dich(tan, n); tam = np.average(np.array(tan)[:, :3], axis=0)
    for q in range(than):
        s = np.linspace(0, 1, 9); g = 6.283 * q / than; lech = np.array([math.cos(g), math.sin(g), 0]) * (.10 if than > 1 else 0); goc = np.c_[ngon[0] * s ** 1.4 + np.cumsum(Rn.normal(0, .012 * cao, 9)) * s, ngon[1] * s ** 1.4 + np.cumsum(Rn.normal(0, .012 * cao, 9)) * s, cao * s] + lech * (1 + 2.2 * s[:, None]); I = np.arange(len(T)) % than == q if than > 1 else np.ones(len(T), bool)
        P, ch, dem, chinh, H, cuoi = khung(goc, T[I], xoan=xoan); r = np.maximum(.0035, r0 / than ** .5 * (dem / dem[0]) ** .46); i = np.arange(1, len(P)); p = ch[1:]; m = (chinh[p] == i)[:, None]; r1 = np.where(m[:, 0], r[p], r[i]); r1[0] *= 1.35; to = r[i] > .02
        if to.any() and r0 > .05:   # cây có thân: bo cong các nút, thân thuôn dần, dựng liền khối
            day = r > .02; day[0] = True
            for _ in range(5): c = chinh.copy(); k = np.flatnonzero(day & (c > 0) & (np.arange(len(P)) > 0)); P[k] = P[k] * .5 + (P[ch[k]] + P[c[k]]) * .25
            for j in range(1, len(P)):
                if day[j] and chinh[ch[j]] == j: r[j] = max(r[j], r[ch[j]] * (.955 if j < 9 else .90))
            V_, Q_ = than_lien(ten, P, ch, chinh, r, day, vo, len(goc)); L.them(V_, Q_, (0, 0, 0), vo); H = np.zeros_like(P); H[1:] = P[1:] - P[ch[1:]]; H[0] = H[1]; H = dv(H); to = day[1:]; r1 = np.where(m[:, 0], r[p], r[i]); r1 = np.minimum(r1, r[i] * 1.6)
        for ch_, k in (((to, 12), (~to, 5)) if r0 <= .05 else ((~to, 5),)):
            if ch_.any(): ong(L, P[p][ch_], P[i][ch_], r1[ch_], r[i][ch_], np.where(m, H[p], H[i])[ch_], H[i][ch_], vo, k)
    k = np.repeat(np.arange(len(T)), la); e = dv(Rn.normal(size=(len(k), 3))) * (Rn.uniform(0, 1, len(k)) ** .5)[:, None] * [1, 1, .7]; C = T[k] + e * cum; ngoai = dv((T[k] - tam) * [1, 1, .6]); d = dv(e * .9 + ngoai * .45 + Rn.normal(0, .32, (len(k), 3)) + [0, 0, -ru]); up = dv(np.array([0, 0, 1.]) + ngoai * .35 + Rn.normal(0, .38, (len(k), 3))); s = dai * Rn.uniform(.62, 1.18, len(k))
    vo_ = np.clip((R[k] - .55) / .45, 0, 1)[:, None]; u = np.clip(.15 + .55 * vo_ + Rn.normal(0, .20, (len(k), 1)), 0, 1); c = np.array(mau[0]) * (1 - u) + np.array(mau[1]) * u; j = Rn.random(len(T))[k] < tynon; j &= vo_[:, 0] > .5; c[j] = c[j] * .35 + np.array(non) * .65; j = Rn.random(len(k)) < .008; c[j] = (.34, .25, .03); L.la(phien(C, d, up, s, dang), c * Rn.uniform(.85, 1.15, (len(k), 1)), chat, dang)
    if hoa:   # (kiểu, số chùm, cỡ chùm, bán kính bông, bông mỗi chùm)
        kieu, so, cc, rb, nb = hoa; J = np.flatnonzero((R > .72) & (D[:, 2] > -.35)); J = Rn.choice(J, min(so, len(J)), replace=False)
        for i in J:
            h = dv(D[i] + [0, 0, .35] + Rn.normal(0, .2, 3)); chum(L, T[i] + h * cum * .85, h, kieu, cc * Rn.uniform(.75, 1.2), rb, nb)
    return L.xong(ten)
MAU = {'hong': ((.86, .20, .42), (.96, .60, .72), (.95, .62, .12)), 'vang': ((.95, .60, .02), (.98, .74, .06), (.80, .32, .01)), 'giay': ((.76, .025, .26), (.88, .07, .38), (.95, .85, .60)), 'do': ((.80, .03, .018), (.90, .09, .04), (.95, .55, .08)), 'trang': ((.90, .89, .84), (.95, .94, .90), (.85, .65, .10)), 'tim': ((.45, .10, .55), (.70, .35, .75), (.9, .7, .2)), 'cam': ((.92, .26, .02), (.96, .45, .05), (.95, .7, .1))}
def bong(L, goc, huong, r, k):   # một bông năm cánh, cánh khum và uốn mép
    mep, giua, nhuy = (np.array(c) for c in MAU[k]); z = dv(np.array(huong, float)); a = dv(np.cross(z, [.3, .5, .81])); b = np.cross(z, a); mo = Rn.uniform(.25, .6); sz = Rn.uniform(.85, 1.15) * r; q0 = Rn.uniform(0, 6.28); V = []; C = []; F = []; st = Rn.uniform(.86, 1.1)
    for i in range(5):
        q = q0 + i * 1.2566 + Rn.uniform(-.08, .08); n = len(V); ru = Rn.uniform(-.05, .05); x = a * math.cos(q) + b * math.sin(q); y = b * math.cos(q) - a * math.sin(q)
        for t, w in ((.06, .05), (.38, .22), (.70, .33), (.93, .25), (1.03, .08)):
            cao = mo * t ** .7 - .32 * t ** 3
            for s in (-1, 0, 1): V.append(goc + (x * t + y * s * w + z * (cao + (.07 if s else 0) + ru * s)) * sz); C.append((giua * (1 - t) + mep * t) * st if t > .2 else nhuy)
        F += [(n + j * 3 + s, n + j * 3 + s + 1, n + j * 3 + s + 4, n + j * 3 + s + 3) for j in range(4) for s in (0, 1)]
    n = len(V)
    for i in range(6): V.append(goc + (a * math.cos(i * 1.047) * .10 + b * math.sin(i * 1.047) * .10 + z * .1) * sz); C.append(nhuy)
    V.append(goc + z * .24 * sz); C.append(nhuy); F += [(n + i, n + (i + 1) % 6, n + 6, n + 6) for i in (0, 2, 4)] + [(n + i, n + (i + 1) % 6, n + 6, n + 6) for i in (1, 3, 5)]; F = np.array(F); F[-6:, 3] = F[-6:, 2]; L.them(V, F[:-6], C, CH)
def chum(L, goc, huong, k, rong, r, so):
    z = dv(np.array(huong, float)); a = dv(np.cross(z, [.3, .5, .81])); b = np.cross(z, a)
    for i in range(so):
        g = i * 2.39996; t = math.sqrt((i + .5) / so); u = a * math.cos(g) * t + b * math.sin(g) * t + z * (.25 + .75 * math.sqrt(max(0, 1 - t * t))); bong(L, goc + u * rong + Rn.normal(0, .10 * rong, 3), u + Rn.normal(0, .22, 3), r, k)
def la_long(L, goc, az, n0, dai, ru, la=.30, rong=.030, K=40, mau=((.04, .11, .018), (.12, .24, .03)), gia=.5, chat=CL, vc=.55):   # tàu lá kép: cau, thiên tuế
    t = np.linspace(0, 1, K); a = n0 - ru * t ** 1.45; h = np.array([math.sin(az), math.cos(az), 0]); s = np.array([h[1], -h[0], 0]); H = h * np.cos(a)[:, None] + np.array([0, 0, 1.]) * np.sin(a)[:, None]; P = goc + np.cumsum(H, 0) * dai / K; r = np.linspace(.016, .003, K) * dai / 1.8; ong(L, P[:-1], P[1:], r[:-1], r[1:], H[:-1], H[1:], VOT, 6)
    i = np.arange(int(K * .16), K); i = np.concatenate((i, i)); e = np.repeat([-1, 1], len(i) // 2)[:, None]; up = np.cross(s, H[i]); C = P[i] + H[i] * Rn.normal(0, .3 * dai / K, (len(i), 1)); d = dv(s * e * .85 + H[i] * (.45 + .5 * t[i])[:, None] + up * vc + Rn.normal(0, .07, (len(i), 3))); l = la * np.interp(t[i], [.1, .3, .7, 1], [.55, 1, .85, .35]) * Rn.uniform(.9, 1.08, len(i)); DG = [(x, w * rong / la * 6) for x, w in DAI]
    u = np.clip(1 - gia + Rn.normal(0, .15, (len(i), 1)), 0, 1); L.la(phien(C, d, dv(up + s * -e * .3), l, DG, (.3, .7), (.12, .45)), np.array(mau[0]) * (1 - u) + np.array(mau[1]) * u, chat, DG)
def cau(ten, than=5, cao=2.2, tau=9):   # bụi cau vàng nhiều thân
    L = Luoi()
    for q in range(than):
        g = 6.283 * q / than + Rn.uniform(-.4, .4); r = Rn.uniform(.05, .22); H = cao * Rn.uniform(.45, 1.05); s = np.linspace(0, 1, 26); P = np.c_[np.cos(g) * (r + .35 * s ** 1.6 * H / 2), np.sin(g) * (r + .35 * s ** 1.6 * H / 2), H * s]; R = .045 - .012 * s + .004 * (np.arange(26) % 2); D = dv(np.gradient(P, axis=0)); ong(L, P[:-1], P[1:], R[:-1], R[1:], D[:-1], D[1:], VOT, 12)
        for i in range(tau): u = (i + .5) / tau; la_long(L, P[-1] + [0, 0, .05 * (1 - u)], i * 2.4 + Rn.normal(0, .15), math.radians(84 - 48 * u) + Rn.normal(0, .05), Rn.uniform(1.25, 1.75), math.radians(62 + 30 * u), .42, .034, 46, ((.05, .14, .018), (.20, .33, .04)), u * .8, CL, .35)
    return L.xong(ten)
def tre(ten, n=34, cao=5.2, bk=.55):   # bụi trúc: thân có đốt, lá mảnh từng chiếc
    L = Luoi(); C = []; D = []
    for q in range(n):
        g = Rn.uniform(0, 6.28); r = bk * math.sqrt(Rn.random()); H = cao * Rn.uniform(.6, 1.05); s = np.linspace(0, 1, 22); ng = Rn.uniform(.10, .42) * H; ax = np.array([math.cos(g + Rn.normal(0, .4)), math.sin(g + Rn.normal(0, .4)), 0]); P = np.array([math.cos(g) * r, math.sin(g) * r, 0]) + ax * (ng * s ** 2.3)[:, None] + np.array([0, 0, 1.]) * (H * (s - .13 * s ** 4))[:, None]; R = (.017 - .012 * s) * Rn.uniform(.8, 1.2); T = dv(np.gradient(P, axis=0)); ong(L, P[:-1], P[1:], R[:-1] * 1.1, R[1:], T[:-1], T[1:], VOT, 8)
        for i in range(6, 22):
            for _ in range(3):
                e = dv(Rn.normal(size=3) * [1, 1, .5] + [0, 0, .25]); l = Rn.uniform(.25, .65) * (1.1 - .5 * s[i]); u = np.linspace(0, 1, 5); B = P[i] + e * (l * u)[:, None] + np.array([0, 0, -.35 * l]) * (u ** 2)[:, None]; W = dv(np.gradient(B, axis=0)); ong(L, B[:-1], B[1:], np.full(4, .003), np.full(4, .002), W[:-1], W[1:], VOT, 4); k = Rn.integers(1, 5, 11); C.append(B[k] + Rn.normal(0, .02, (11, 3))); D.append(W[k] * .7 + Rn.normal(0, .45, (11, 3)) + [0, 0, -.25])
    C, D = np.concatenate(C), dv(np.concatenate(D)); m = len(C); u = Rn.random((m, 1)); c = np.array([.09, .20, .025]) * (1 - u) + np.array([.30, .40, .05]) * u; c[Rn.random(m) < .04] = (.45, .36, .06); DG = [(t, w * 1.35) for t, w in DAI]; L.la(phien(C, D, dv(np.array([0, 0, 1.]) + Rn.normal(0, .5, (m, 3))), Rn.uniform(.10, .19, m), DG), c, CLM, DG); return L.xong(ten)
def tia(ten, khoi, than, day=2300, dai=.040, mau=((.035, .10, .015), (.10, .21, .028))):   # cây cảnh cắt tỉa: khối tròn, nấm; khoi: (x,y,z,rx,ry,rz)
    L = Luoi(); C = []; D = []
    for x, y, z, a, b, c in khoi:
        n = int(day * 4.2 * ((a * b) ** 1.6 / 3 + (a * c) ** 1.6 / 3 + (b * c) ** 1.6 / 3) ** .625 * 3); d = dv(Rn.normal(size=(n, 3))); d = d[d[:, 2] > -.75]; k = 1 + .035 * np.sin(d[:, 0] * 9) * np.cos(d[:, 1] * 8 + x); C.append(np.array([x, y, z]) + d * [a, b, c] * (k * Rn.uniform(.88, 1.02, len(d)))[:, None]); D.append(dv(d / [a, b, c]))
    C, D = np.concatenate(C), np.concatenate(D); m = len(C); d = dv(D * .8 + Rn.normal(0, .55, (m, 3))); u = np.clip(.45 + .3 * D[:, 2:] + Rn.normal(0, .22, (m, 1)), 0, 1); L.la(phien(C, d, dv(D + Rn.normal(0, .4, (m, 3)) + 1e-3), dai * Rn.uniform(.65, 1.25, m), OVAL), np.array(mau[0]) * (1 - u) + np.array(mau[1]) * u, CL, OVAL)
    for P, r1, r2 in than: P = np.array(P, float); s = np.linspace(0, 1, 14); Q = np.array([np.interp(s, np.linspace(0, 1, len(P)), P[:, i]) for i in range(3)]).T + Rn.normal(0, .008, (14, 3)); r = r1 + (r2 - r1) * s; T = dv(np.gradient(Q, axis=0)); ong(L, Q[:-1], Q[1:], r[:-1], r[1:], T[:-1], T[1:], VO1, 12)
    return L.xong(ten)
def bui_hoa(ten, k, R=.16, la=70, hoa=9, dl=.045, rb=.018, dang=OVAL, cao=.16, mau=((.05, .13, .02), (.13, .25, .035))):   # bụi thấp có hoa viền bồn
    L = Luoi(); g = Rn.uniform(0, 6.28, la); r = R * np.sqrt(Rn.random(la)); C = np.c_[np.cos(g) * r, np.sin(g) * r, cao * Rn.uniform(.1, 1, la) * (1.1 - (r / R) ** 2 * .6)]; d = dv(np.c_[np.cos(g), np.sin(g), Rn.uniform(-.1, .7, la)] + Rn.normal(0, .3, (la, 3))); u = Rn.random((la, 1)); L.la(phien(C, d, dv(np.array([0, 0, 1.]) + Rn.normal(0, .3, (la, 3))), dl * Rn.uniform(.7, 1.2, la), dang), np.array(mau[0]) * (1 - u) + np.array(mau[1]) * u, CL, dang)
    A = np.c_[C[:, :2] * .3, np.zeros(la)]; H = dv(C - A + 1e-6); ong(L, A, C, np.full(la, .0022), np.full(la, .0014), H, H, VOT, 4)
    for i in range(hoa): q = i * 2.4; t = R * .95 * math.sqrt((i + .4) / hoa); bong(L, np.array([math.cos(q) * t, math.sin(q) * t, cao * 1.12 * (1.12 - (t / R) ** 2 * .5) + Rn.uniform(0, .02)]), np.array([math.cos(q) * .4, math.sin(q) * .4, 1]) + Rn.normal(0, .25, 3), rb, k)
    return L.xong(ten)
def khom_co(ten, n=70, R=.13, cao=.075, mau=((.06, .15, .02), (.19, .31, .045))):
    L = Luoi(); g = Rn.uniform(0, 6.28, n); r = R * np.sqrt(Rn.random(n)); C = np.c_[np.cos(g) * r, np.sin(g) * r, np.zeros(n) - .004]; d = dv(np.c_[Rn.normal(0, .42, (n, 2)), np.ones(n)]); u = Rn.random((n, 1)); c = np.array(mau[0]) * (1 - u) + np.array(mau[1]) * u; c[Rn.random(n) < .05] = (.36, .30, .10); DG = [(t, w * .75) for t, w in DAI]; L.la(phien(C, d, dv(Rn.normal(size=(n, 3)) * [1, 1, .1]), cao * Rn.uniform(.55, 1.25, n), DG, (0, .2), (.05, .6)), c, CLM, DG); return L.xong(ten)
def bui_la(ten, n=26, dai=.55, rong=1.0, mau=((.04, .12, .018), (.13, .26, .035)), dang=LANCE, dung=.9, chat=None):   # bụi lá dài mọc từ gốc (lan ý, huyết dụ, chuối cảnh)
    L = Luoi(); g = np.arange(n) * 2.4 + Rn.normal(0, .2, n); u = (np.arange(n) + .5) / n; d = dv(np.c_[np.cos(g) * (.25 + u), np.sin(g) * (.25 + u), dung * (1.25 - .75 * u)]); s = dai * Rn.uniform(.7, 1.1, n); cu = s * .55; C0 = np.c_[np.cos(g) * .04, np.sin(g) * .04, np.zeros(n)]; C = C0 + d * cu[:, None]; ong(L, C0, C, np.full(n, .006), np.full(n, .004), d, d, VOT, 6); d2 = dv(d + np.array([0, 0, -.35]) * u[:, None]); w = Rn.random((n, 1)); DG = [(t, q * rong) for t, q in dang]; L.la(phien(C, d2, dv(np.array([0, 0, 1.]) - d * .3 + Rn.normal(0, .15, (n, 3))), s, DG, (.2, .5), (.15, .55)), np.array(mau[0]) * (1 - w) + np.array(mau[1]) * w, chat or CLB, DG); return L.xong(ten)
