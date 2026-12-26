# Hoa cho cây trong sân m16: từng bông năm cánh cong, kết thành chùm rồi gắn ra vỏ ngoài tán cây (cay.py gọi)
from canh import *
import random, numpy as np
Rh = random.Random(26)
MAU = {'hong': ((.86, .22, .42), (.96, .62, .72), (.95, .62, .12)), 'vang': ((.95, .62, .02), (.98, .74, .06), (.80, .32, .01)), 'giay': ((.78, .03, .27), (.88, .07, .38), (.95, .85, .60)), 'do': ((.80, .035, .02), (.90, .10, .04), (.95, .55, .08))}   # mép cánh, giữa cánh, nhuỵ
def chatHoa(k):
    m = bpy.data.materials.new('hoa_' + k); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; o = N['Material Output']
    c = N.new('ShaderNodeVertexColor'); c.layer_name = 'mau'; oi = N.new('ShaderNodeObjectInfo'); h = N.new('ShaderNodeHueSaturation'); r = N.new('ShaderNodeMapRange'); r.inputs[3].default_value = .8; r.inputs[4].default_value = 1.12
    L.new(oi.outputs['Random'], r.inputs[0]); L.new(r.outputs[0], h.inputs['Value']); L.new(c.outputs[0], h.inputs['Color']); L.new(h.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .55
    t = N.new('ShaderNodeBsdfTranslucent'); x = N.new('ShaderNodeMixShader'); x.inputs[0].default_value = .35; L.new(h.outputs[0], t.inputs[0]); L.new(b.outputs[0], x.inputs[1]); L.new(t.outputs[0], x.inputs[2]); L.new(x.outputs[0], o.inputs[0]); return m
def bong(V, F, C, goc, huong, r, k):   # một bông: gốc, hướng nhìn, bán kính
    mep, giua, nhuy = MAU[k]; z = Vector(huong).normalized(); a = z.orthogonal().normalized(); b = z.cross(a); q0 = Rh.uniform(0, 6.28); mo = Rh.uniform(.25, .6); sz = Rh.uniform(.85, 1.15) * r
    def p(q, t, w, cao): return Vector(goc) + (a * math.cos(q) + b * math.sin(q)) * (t * sz) + (b * math.cos(q) - a * math.sin(q)) * (w * sz) + z * (cao * sz)
    for i in range(5):
        q = q0 + i * 1.2566 + Rh.uniform(-.08, .08); n = len(V); ru = Rh.uniform(-.05, .05)
        for t, w in ((.08, .05), (.38, .22), (.70, .33), (.93, .25), (1.03, .08)):
            cao = mo * (t ** .7) - .32 * t * t * t
            for s in (-1, 0, 1): V.append(p(q, t, s * w, cao + (.07 if s else 0) + ru * s)); C.append((*[u * (1 - t) + v * t for u, v in zip(giua, mep)], 1) if t > .2 else (*nhuy, 1))
        for j in range(4):
            for s in (0, 1): e = n + j * 3 + s; F.append((e, e + 1, e + 4, e + 3))
    n = len(V)
    for i in range(6): V.append(p(i * 1.047, .10, 0, .10)); C.append((*nhuy, 1))
    V.append(p(0, 0, 0, .24)); C.append((*nhuy, 1)); F += [(n + i, n + (i + 1) % 6, n + 6) for i in range(6)]
def chumHoa(ten, k, so, rong, r):   # chùm hoa hình vòm, trục z hướng ra ngoài tán
    V, F, C = [], [], []
    for i in range(so):
        g = i * 2.39996; t = math.sqrt((i + .5) / so); u = Vector((math.cos(g) * t, math.sin(g) * t, .25 + .75 * math.sqrt(max(0, 1 - t * t)))); bong(V, F, C, u * rong + Vector([Rh.gauss(0, .012) for _ in range(3)]), u + Vector([Rh.gauss(0, .22) for _ in range(3)]), r, k)
    m = bpy.data.meshes.new(ten); m.from_pydata([tuple(v) for v in V], [], F); c = m.color_attributes.new('mau', 'FLOAT_COLOR', 'POINT'); c.data.foreach_set('color', np.array(C, 'f').ravel()); m.polygons.foreach_set('use_smooth', [True] * len(m.polygons)); m.materials.append(CHAT[k]); return m
CHAT = {k: chatHoa(k) for k in MAU}
CHUM = {k: [chumHoa(f'chum_{k}_{i}', k, so + i, rong, r) for i in range(3)] for k, so, rong, r in (('hong', 9, .11, .058), ('vang', 7, .07, .038), ('giay', 10, .10, .036), ('do', 14, .055, .020))}
VO = {}
def vo(g):   # điểm lá nằm ở vỏ ngoài tán: chia hướng nhìn từ giữa tán, giữ điểm xa nhất mỗi hướng
    if g.name in VO: return VO[g.name]
    n = len(g.data.vertices); P = np.empty(n * 3, 'f'); g.data.vertices.foreach_get('co', P); P = P.reshape(-1, 3); z0, z1 = P[:, 2].min(), P[:, 2].max(); P = P[P[:, 2] > z0 + (z1 - z0) * .30]; tam = np.array([*np.median(P[:, :2], 0), P[:, 2].min() * .6 + P[:, 2].max() * .4]); D = P - tam; d = np.linalg.norm(D, axis=1) + 1e-6
    q = (np.floor((np.arctan2(D[:, 1], D[:, 0]) / np.pi + 1) * 26).astype(int) * 40 + np.floor((D[:, 2] / d + 1) * 13).astype(int)); s = np.lexsort((-d, q)); _, dau = np.unique(q[s], return_index=True); i = s[dau]; VO[g.name] = (P[i], D[i] / d[i][:, None]); return VO[g.name]
def ra_hoa(o, k, so, tl=1.0, duoi=-1, nho=-.04):   # gắn so chùm lên cây o (đã đặt); duoi: bỏ các hướng chúc xuống hơn mức này; nho: nhô ra khỏi lá
    P, D = vo(o); J = [i for i in range(len(P)) if D[i][2] > duoi]; bpy.context.view_layer.update(); W = o.matrix_world
    for _ in range(so):
        i = Rh.choice(J); h = (W.to_3x3() @ Vector(D[i])).normalized(); p = W @ Vector(P[i]) + Vector([Rh.gauss(0, .05) for _ in range(3)]); h = (h + Vector((0, 0, .35)) + Vector([Rh.gauss(0, .25) for _ in range(3)])).normalized()
        c = bpy.data.objects.new('hoa', Rh.choice(CHUM[k])); S.collection.objects.link(c); c.location = p + h * nho * tl; q = h.to_track_quat('Z', 'Y'); c.rotation_mode = 'QUATERNION'; c.rotation_quaternion = q; s = tl * Rh.uniform(.75, 1.2); c.scale = (s, s, s)
