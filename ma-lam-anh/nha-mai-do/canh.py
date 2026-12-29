# Nhà vườn sân rộng, mái ngói đỏ (m17), dựng mới 26/12/2026 thay ảnh ghép từ video. Đơn vị mét, máy ở (0, 0, 1.5), nhìn +Y vào nhà, +X bên phải. Toạ độ app: x = 15 + X, z = 15,15 - Y.
# Dùng lại hàm dựng của nha-vuon/canh.py (mái ngói, cột, cửa) và san-tiktok/canh17.py (bàn ghế đá, chậu, thiết mộc lan, vạn tuế)
import bpy, bmesh, math, random, os, sys
import numpy as np
from mathutils import Vector, Matrix
HERE = os.path.dirname(os.path.abspath(__file__)); GOC = os.path.join(HERE, '..'); DL = os.environ.get('DL', 'D:/pg-net/ren/m17')
s17 = open(f'{GOC}/san-tiktok/canh17.py', encoding='utf-8').read(); n17 = {}; av = sys.argv; sys.argv = ['x', '.', '.', '100', '1']; exec(s17[:s17.index('def nap(ten,loc)')], n17); sys.argv = av
S = bpy.context.scene; R = random.Random(7); src = open(f'{GOC}/nha-vuon/canh.py', encoding='utf-8').read(); cat = lambda a, b: src[src.index(a):src.index(b)]
def anhGach(ds, dung=True): im = bpy.data.images.load(f'{DL}/g/{ds[0]}.png'); return im, ds[1], None
exec(cat('def nt(ten)', 'def anhGach')); exec(cat('def gach(ten', 'M = dict('))
M = dict(tuong=mat('tuong', (.83, .79, .68), .82, bump=.35, bs=95, bd=.0012, loang=.05), trang=mat('trang', (.84, .83, .80), .6, bump=.2, bs=80, bd=.001, loang=.04), vang=mat('vang', (.80, .70, .36), .8, bump=.3, bs=95, bd=.001, loang=.05), doGo=mat('doGo', (.36, .062, .022), .5, bump=.25, bs=60, bd=.001, loang=.08),
    rao=mat('rao', (.78, .74, .65), .85, bump=.4, bs=80, bd=.0015, loang=.12, ls=.8), da=mat('da', (.44, .43, .41), .62, bump=.5, bs=140, bd=.002, loang=.2, ls=6), kim=mat('kim', (.75, .72, .66), .22, 1), den=mat('den', (.016, .016, .018), .38), dong=mat('dong', (.55, .33, .10), .28, 1), su=mat('su', (.82, .80, .74), .18, coat=.5),
    ronDen=mat('ronDen', (.045, .040, .034), .8), ron=mat('ron', (.42, .41, .39), .9, bump=.5, bs=400, bd=.0008), dat=mat('dat', (.060, .038, .022), .95, bump=1, bs=45, bd=.02, loang=.4, ls=9), co=mat('co', (.055, .095, .020), .95, bump=1, bs=25, bd=.03, loang=.4, ls=3), toi=mat('toi', (.10, .085, .07), .8), rem=mat('rem', (.80, .77, .70), .9),
    go=go('go', 2, (.20, .055, .018), (.36, .12, .035)), khung=go('khung', 2, (.24, .075, .025), (.40, .15, .05)), ngoi=ngoi('ngoi', (.200, .036, .026)), gachDo=gach('gachDo', ['gach', 3], ro=.7, nham=.08, bump=.8, vet=.12), nenApp=mat('nenApp', (.45, .45, .44), .9))
# gạch thẻ đỏ của bồn cây: nhuộm đỏ đất, giữ vân
N, L = M['gachDo'].node_tree.nodes, M['gachDo'].node_tree.links; b = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); q = b.inputs['Base Color'].links[0].from_socket; x = nut(N, 'Mix', data_type='RGBA', blend_type='MULTIPLY'); x.inputs[0].default_value = 1; L.new(q, x.inputs[6]); x.inputs[7].default_value = (.98, .40, .27, 1); L.new(x.outputs[2], b.inputs['Base Color'])
exec(cat('def kinhMat()', '# ---------- hình')); exec(cat('# ---------- hình', 'KIEU = os')); exec(cat('def vom(', 'vom(-CX')); exec(cat('TAN = math', 'HM = (EY1') .replace('EX, EY0, EY1 = NX + OV, -OV, NY + OV;', '')); exec(cat('def cua(', 'for x in CS:\n    cua'))
import importlib; sys.path.insert(0, HERE); import cay as K; importlib.reload(K)
MAT = []
def app(vung, truc, k, a0, a1, b0, b1, manh=None):   # mặt khách chọn gạch. truc 0: x=k, a=Y, b=z; 1: z=k, a=X, b=Y; 2: Y=k, a=X, b=z (toạ độ Blender)
    P = {0: [(k, a0, b0), (k, a1, b0), (k, a1, b1), (k, a0, b1)], 1: [(a0, b0, k), (a1, b0, k), (a1, b1, k), (a0, b1, k)], 2: [(a0, k, b0), (a1, k, b0), (a1, k, b1), (a0, k, b1)]}[truc]; [them('app', [((k, a, b) if truc == 0 else (a, b, k) if truc == 1 else (a, k, b)) for a, b in ((u0, v0), (u1, v0), (u1, v1), (u0, v1))], [(0, 1, 2, 3)], 'nenApp') for u0, u1, v0, v1 in manh] if manh else them('app', P, [(0, 1, 2, 3)], 'nenApp'); r = lambda v: round(v, 3)
    MAT.append([vung, 0, r(15 + k), r(15.15 - a1), r(15.15 - a0), r(b0), r(b1)] if truc == 0 else [vung, 1, r(k), r(15 + a0), r(15 + a1), r(15.15 - b1), r(15.15 - b0)] if truc == 1 else [vung, 2, r(15.15 - k), r(15 + a0), r(15 + a1), r(b0), r(b1)])
def da_dien(ten, P, y0, y1, m):   # đùn đa giác (x, z) theo Y
    n = len(P); V = [(x, y, z) for y in (y0, y1) for x, z in P]; o = them(ten, V, [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)], m); b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free(); q = o.modifiers.new('b', 'BEVEL'); q.width = .004; q.segments = 2; q.limit_method = 'ANGLE'; return o
# ---------- sân ----------
SX, SY0, SY1 = 10.5, -10.5, 10.9; F = .75
them('san', [(-SX, SY0, 0), (SX, SY0, 0), (SX, SY1, 0), (-SX, SY1, 0)], [(0, 1, 2, 3)], 'nenApp')
for a, b_ in (((-SX - .14, -SX), (SY0 - .14, SY1 + .14)), ((SX, SX + .14), (SY0 - .14, SY1)), ((-SX, SX), (SY0 - .14, SY0)), ((-SX, -2.72), (SY1, SY1 + .14))):   # bó vỉa đá, từng đoạn 1 m
    ngang = a[1] - a[0] > .5; u0, u1 = a if ngang else b_; n = max(1, round((u1 - u0) / 1.0))
    for i in range(n): p = (u0 + (u1 - u0) * i / n + .003, u0 + (u1 - u0) * (i + 1) / n - .003); hop(p if ngang else a, b_ if ngang else p, (-.05, .13), 'da', .012)
def matVuon(x0, x1, y0, y1, n=70):
    X, Y = np.meshgrid(np.linspace(x0, x1, n), np.linspace(y0, y1, n)); Z = .085 + .03 * np.sin(X * 1.3) * np.cos(Y * .9); them('vuon', np.c_[X.ravel(), Y.ravel(), Z.ravel()].tolist(), [(i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j) for i in range(n - 1) for j in range(n - 1)], 'co', True)
matVuon(-24, -SX - .1, -24, 24); matVuon(SX + .1, 24, -24, 24); matVuon(-SX - .1, SX + .1, -24, SY0 - .1); matVuon(-SX - .1, -2.72, SY1 + .1, 24)
them('ngoai', [(-120, -120, -.05), (120, -120, -.05), (120, 120, -.05), (-120, 120, -.05)], [(0, 1, 2, 3)], 'co')
# ---------- nhà ----------
XP, BX = -.3, 1.6   # trục hiên, nửa rộng bậc
YB = 8.60; SB = 5; DB = .32; HB = F / SB; YH = YB + DB * (SB - 1)
hop((XP - BX - .8, XP + BX + .8), (YH + .012, 12.9), (0, F - .006), 'toi', 0)
for i in range(SB):
    y, z = YB + i * DB, (i + 1) * HB; app('bac', 2, y, XP - BX, XP + BX, z - HB, z)
    if i < SB - 1: app('bac', 1, z, XP - BX, XP + BX, y, y + DB)
app('bac', 1, F, XP - BX - .8, XP + BX + .8, YH, 12.88)
CX = 1.95; CY = 10.22; P2 = .32
for s in (-1, 1):
    a, b_ = sorted((XP + s * BX, XP + s * (BX + .8))); y0 = YB + .22; hop((a + .006, b_ - .006), (y0 + .006, 10.62), (0, F + .02), 'da', 0); app('chan', 2, y0, a, b_, 0, F + .02); app('chan', 0, XP + s * BX, y0, 10.6, 0, F + .02)
    hop((a - .04, b_ + .04), (y0 - .04, CY - P2 - .03), (F + .02, F + .085), 'trang', .012)
    x = XP + s * CX; hop((x - P2 + .006, x + P2 - .006), (CY - P2 + .006, CY + P2), (F, F + 1.02), 'da', 0); app('chan', 2, CY - P2, x - P2, x + P2, F, F + 1.0); app('chan', 0, x - s * P2, CY - P2, CY + P2, F, F + 1.0)
    for d, z0, z1 in ((.035, 1.0, 1.05), (.07, 1.05, 1.11), (.04, 1.11, 1.15)): hop((x - P2 - d, x + P2 + d), (CY - P2 - d, CY + P2 + d), (F + z0, F + z1), 'trang', .01)
    tien('cot', [(0, 1.15), (.245, 1.15), (.255, 1.18), (.245, 1.215), (.215, 1.23), (.215, 1.25), (.232, 1.27), (.215, 1.29), (.188, 1.31), (.188, 1.6), (.182, 2.3), (.165, 2.95), (.182, 2.96), (.182, 2.99), (.165, 3.01), (.167, 3.06), (.195, 3.10), (.225, 3.14), (.23, 3.16), (0, 3.16)], 'trang', (x, CY, F), 72)
    for d, z0, z1 in ((.25, 3.16, 3.24), (.29, 3.24, 3.30), (.26, 3.30, 3.62), (.30, 3.62, 3.70), (.35, 3.70, 3.77)): hop((x - d, x + d), (CY - d, CY + d), (F + z0, F + z1), 'trang', .008)
    hop((x - .22, x + .22), (12.6, 12.95), (F, F + 3.3), 'trang', .006); hop((x - .27, x + .27), (12.55, 12.95), (F, F + .2), 'trang', .01); hop((x - .27, x + .27), (12.55, 12.95), (F + 3.16, F + 3.3), 'trang', .01)
    vom(CY, 12.9, F + 3.05, F + 3.75, .45, x - .2, x + .2, 1)
ZT = F + 3.80   # 4,55
# vòm trước hiên, đầu hồi đỏ, nẹp vòm trắng, khoá vòm
TH = math.tan(math.radians(36)); HX = 2.95; HY = CY - .72; c3, s3 = math.cos(math.atan(TH)), math.sin(math.atan(TH)); zr = ZT + HX * TH
A_ = [(XP - CX + .26, F + 3.3)] + [(XP - (CX - .26) * math.cos(t), F + 3.3 + 1.12 * math.sin(t)) for t in np.linspace(0, math.pi, 41)[1:-1]] + [(XP + CX - .26, F + 3.3)]
da_dien('dauHoi', [(XP - CX - .3, F + 3.3)] + A_ + [(XP + CX + .3, F + 3.3), (XP + CX + .3, ZT + (HX - CX - .3) * TH - .1), (XP, zr - .1), (XP - CX - .3, ZT + (HX - CX - .3) * TH - .1)], CY - .16, CY + .16, 'trang')
o_ = [(XP - (CX - .10) * math.cos(t), F + 3.42 + 1.24 * math.sin(t)) for t in np.linspace(0, math.pi, 41)]; da_dien('hoiDo', [(XP - CX - .02, F + 3.78)] + [p for p in o_ if p[1] > F + 3.78] + [(XP + CX + .02, F + 3.78), (XP + CX + .02, ZT + (HX - CX - .02) * TH - .26), (XP, zr - .26), (XP - CX - .02, ZT + (HX - CX - .02) * TH - .26)], CY - .185, CY - .15, 'doGo')
for i in range(-19, 20):   # rãnh ván đứng trên đầu hồi đỏ
    x = i * .105; zt = zr - .27 - abs(x) * TH; w = 1 - (x / (CX - .10)) ** 2; zb = max(F + 3.79, F + 3.42 + 1.24 * math.sqrt(max(0, w)) + .005)
    if zt > zb + .05: hop((XP + x - .004, XP + x + .004), (CY - .19, CY - .183), (zb, zt), 'toi', 0)
for e in (0, 1):
    n = 60; V = []; r0, r1 = ((CX - .26, 1.12), (CX - .10, 1.24)); y0, y1 = ((CY - .215, CY - .15), (CY - .225, CY - .2))[e]; k0, k1 = ((0, 1), (.62, 1))[e]
    for t in np.linspace(0, math.pi, n + 1):
        for k, y in ((k0, y0), (k1, y0), (k1, y1), (k0, y1)): V.append((XP - (r0[0] + (r1[0] - r0[0]) * k) * math.cos(t), y, F + 3.3 + (r0[1] + (r1[1] - r0[1]) * k) * math.sin(t) + .12 * k))
    them('nepVom', V, [(4 * i + j, 4 * i + 4 + j, 4 * i + 4 + (j + 1) % 4, 4 * i + (j + 1) % 4) for i in range(n) for j in range(4)], 'trang')
da_dien('khoa', [(XP - .10, F + 4.40), (XP + .10, F + 4.40), (XP + .17, F + 4.86), (XP - .17, F + 4.86)], CY - .27, CY - .14, 'trang')
def ngoi2doc(ten, xc, hx, zt, th, y0, y1, r=.085):   # mái hai dốc, sống mái theo Y
    c, s_ = math.cos(math.atan(th)), math.sin(math.atan(th)); z1 = zt + hx * th
    for s in (-1, 1):
        maiNgoi(f'{ten}{s}', (xc + s * hx, 0, zt), (0, s, 0), (-s * c, 0, s_), ((y0, y1) if s > 0 else (-y1, -y0)), hx / c, [((0, y0, 0), (0, -1, 0)), ((xc, 0, 0), (-s, 0, 0))])
        V = []
        for p in (Vector((xc + s * hx, y0, zt - .015)), Vector((xc, y0, z1 - .015))):
            for y, h in ((0, 0), (0, -.26), (.05, -.26), (.05, 0)): V.append(tuple(p + Vector((0, y - .02, h))))
        them('diem', V, [(0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0), (0, 1, 2, 3), (4, 7, 6, 5)], 'trang'); V = [(a, y - (.045 if i < 4 else 0), z) for i, (a, y, z) in enumerate(())]
        V = [];   # nẹp nổi trên diềm
        for p in (Vector((xc + s * hx, y0, zt - .015)), Vector((xc, y0, z1 - .015))):
            for y, h in ((-.045, 0), (-.045, -.08), (-.018, -.08), (-.018, 0)): V.append(tuple(p + Vector((0, y, h))))
        them('nep', V, [(0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0), (0, 1, 2, 3), (4, 7, 6, 5)], 'trang')
        upNoc('mep', (xc + s * (hx + .02), y0 + .03, zt + .05), (xc, y0 + .03, z1 + .055), r)
        V = [(xc + s * hx, y0 + .02, zt - .04), (xc, y0 + .02, z1 - .04), (xc, y1, z1 - .04), (xc + s * hx, y1, zt - .04)]; them('tran', V, [(0, 1, 2, 3)], 'trang'); hop(sorted((xc + s * hx, xc + s * (hx - .05))), (y0, y1), (zt - .24, zt - .02), 'trang', .004)
    upNoc('noc', (xc, y0, z1 + .045), (xc, y1, z1 + .045))
def conSon(x, y, z, k=1.0):   # con sơn gỗ đỏ uốn dưới mái
    P = [(0, 0), (-.40, 0), (-.40, -.07), (-.34, -.10), (-.30, -.17), (-.22, -.19), (-.19, -.27), (-.13, -.31), (-.12, -.42), (-.07, -.50), (0, -.52)]; V = [(x + e * .045, y + a * k, z + b * k) for e in (-1, 1) for a, b in P]; n = len(P); o = them('conSon', V, [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)], 'doGo'); b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free(); q = o.modifiers.new('b', 'BEVEL'); q.width = .008; q.segments = 2
ngoi2doc('hien', XP, HX, ZT, TH, HY, 13.6)
for x in (-1.0, 1.0): conSon(XP + x, CY - .16, zr - .22 - abs(x) * TH)
for x in (-2.12, 2.12): conSon(XP + x, CY - .16, zr - .2 - abs(x) * TH, .7)
# trần hiên, đèn chùm nhỏ
them('tranVom', [(XP - (CX - .2) * math.cos(t), y, F + 3.3 + 1.10 * math.sin(t)) for y in (CY, 12.9) for t in np.linspace(0, math.pi, 33)], [(i, i + 1, i + 34, i + 33) for i in range(32)], 'trang', True)
tien('dayDen', [(0, 0), (.008, 0), (.008, .55), (0, .55)], 'dong', (XP, 11.5, F + 3.85), 12); tien('thanDen', [(0, -.18), (.02, -.17), (.05, -.10), (.03, -.02), (.06, .03), (.02, .06), (.012, .14), (0, .14)], 'dong', (XP, 11.5, F + 3.75), 24)
for i in range(6): g = i * 1.047; x, y = XP + .24 * math.cos(g), 11.5 + .24 * math.sin(g); tien('chup', [(.015, 0), (.05, .02), (.065, .07), (.055, .12), (.05, .12), (.06, .07), (.045, .025), (0, .01)], 'su', (x, y, F + 3.68), 20); K_ = [(XP + .24 * math.cos(g) * u, 11.5 + .24 * math.sin(g) * u, F + 3.70 - .07 * math.sin(u * 3.14)) for u in np.linspace(0, 1, 9)]; [hop((min(p[0], q[0]) - .005, max(p[0], q[0]) + .005), (min(p[1], q[1]) - .005, max(p[1], q[1]) + .005), (min(p[2], q[2]) - .005, max(p[2], q[2]) + .005), 'dong', 0) for p, q in zip(K_, K_[1:])]
# tường cửa chính, cửa gỗ chạm hai cánh, ô kính vòm phía trên
YC = 12.9; hop((-2.6, 2.2), (YC, YC + .22), (0, F + 5), 'tuong', 0); app('tuong', 2, YC - .008, XP - 1.95, XP + 1.95, F, F + 4.45)
D0, D1 = XP - 1.25, XP + 1.25; hop((D0 - .16, D1 + .16), (YC - .05, YC), (F, F + 3.14), 'trang', .01); hop((D0, D1), (YC - .07, YC - .03), (F, F + 3.0), 'go', .005)
for i in range(4):   # bốn cánh, mỗi cánh khung nổi, ô vòm, ô vuông
    a = D0 + .02 + i * .615; hop((a, a + .605), (YC - .11, YC - .06), (F + .01, F + 2.40), 'go', .005)
    for z0, z1 in ((.14, .74), (.86, 1.58), (1.70, 2.28)):
        for (p, q), (u, v) in (((a + .07, a + .105), (z0, z1)), ((a + .50, a + .535), (z0, z1)), ((a + .07, a + .535), (z0, z0 + .035)), ((a + .07, a + .535), (z1 - .035, z1))): hop((p, q), (YC - .132, YC - .10), (F + u, F + v), 'go', .010)
        hop((a + .15, a + .455), (YC - .128, YC - .10), (F + z0 + .08, F + z1 - .08), 'go', .016)
        tien('chamTron', [(0, .03), (.05, .03), (.06, .018), (.075, .016), (.085, 0)], 'go', (0, 0, 0), 32).matrix_world = Matrix.Translation((a + .3025, YC - .124, F + (z0 + z1) / 2)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
for i in range(3): a = D0 + .02 + i * .82; hop((a, a + .81), (YC - .10, YC - .05), (F + 2.46, F + 2.97), 'go', .006); hop((a + .09, a + .72), (YC - .12, YC - .09), (F + 2.55, F + 2.88), 'go', .02)
for x in (XP - .07, XP + .07): tien('tay', [(0, -.2), (.012, -.2), (.012, .2), (0, .2)], 'dong', (x, YC - .16, F + 1.1), 20); [hop((x - .006, x + .006), (YC - .16, YC - .11), (F + 1.1 + e - .006, F + 1.1 + e + .006), 'dong', 0) for e in (-.17, .17)]
# cánh phải: đầu hồi lớn, tường kem, ô đỏ, hoa tròn, cửa sổ gỗ, mái ngói nhỏ trên cửa sổ, bồn cây sát tường
XR, YR, HR, ZR = 6.35, 12.2, 4.75, 5.05; TR = math.tan(math.radians(35)); zd = ZR + HR * TR; X0, X1 = 2.15, 10.55
t = da_dien('tuongPhai', [(X0, 0), (X1, 0), (X1, ZR + (HR - (X1 - XR)) * TR - .12), (XR, zd - .12), (X0, ZR + (HR - (XR - X0)) * TR - .12)], YR, YR + .22, 'tuong'); khoet(t, (4.95, 7.95), (YR - .2, YR + .5), (F + .85, F + 3.0))
app('tuong', 2, YR - .008, X0, X1, F, ZR - .05, [(X0, 4.95, F - .1, ZR - .05), (7.95, X1, F - .1, ZR - .05), (4.95, 7.95, F - .1, F + .85), (4.95, 7.95, F + 3.0, ZR - .05)]); hop((X0, X0 + .22), (YR + .005, 14), (0, 5.4), 'tuong', 0); hop((X1 - .22, X1), (YR + .005, 21), (0, 5.2), 'tuong', 0); hop((X0, X1), (YR + .25, YR + 4.2), (4.2, 4.25), 'trang', 0)
for n in M['kinh'].node_tree.nodes:   # kính trong hơn, thấy phòng sáng đèn bên trong
    if n.type == 'BSDF_TRANSPARENT': n.inputs[0].default_value = (.90, .93, .92, 1)
    if n.type == 'FRESNEL': n.inputs['IOR'].default_value = 1.5
H_ = os.path.dirname(os.path.abspath(__file__)); exec(open(os.path.join(H_, '..', 'nha-chung', 'noi-that.py'), encoding='utf-8').read()); noiThat('S2', 3.6, 9.3, YR + .16, F, 3.15, 3.6, None, '', 6.45)   # phòng sau cửa sổ sáng đèn
zg = ZR - .05   # gờ ngang chân đầu hồi
for d, z0, z1 in ((.05, zg, zg + .06), (.10, zg + .06, zg + .13), (.07, zg + .13, zg + .20)): hop((X0 - .02, X1 + .02), (YR - d, YR + .01), (z0, z1), 'trang', .01)
w_ = 1.12; da_dien('mangVang', [(X0 + .12, zg + .2), (X1 - .12, zg + .2), (X1 - .12, ZR + (HR - (X1 - .12 - XR)) * TR - .30), (XR, zd - .30), (X0 + .12, ZR + (HR - (XR - X0 - .12)) * TR - .30)], YR - .018, YR + .005, 'vang')
for z in (5.85, 6.45, 7.05): e = (zd - .32 - z) / TR; [hop(sorted((XR + s * (w_ + .11), XR + s * min(e, 4.1))), (YR - .0195, YR - .01), (z - .006, z + .006), 'toi', 0) for s in (-1, 1) if e > w_ + .2]
da_dien('oDo', [(XR - w_, zg + .2), (XR + w_, zg + .2), (XR + w_, zd - .32 - w_ * TR), (XR, zd - .32), (XR - w_, zd - .32 - w_ * TR)], YR - .035, YR, 'doGo')
for s in (-1, 1): hop(sorted((XR + s * w_, XR + s * (w_ + .10))), (YR - .05, YR), (zg + .2, zd - .36 - (w_ + .1) * TR), 'trang', .008)
for i in range(-10, 11): x = i * .108; hop((XR + x - .004, XR + x + .004), (YR - .037, YR - .034), (zg + .21, zd - .34 - abs(x) * TR), 'toi', 0)
def hoaTron(x, y, z, k=1.0):
    o = tien('hoaTron', [(0, .075), (.07, .07), (.09, .045), (.17, .055), (.22, .035), (.25, .05), (.30, .06), (.34, .045), (.37, .025), (.42, .05), (.46, .055), (.49, .035), (.50, 0)], 'trang', (0, 0, 0), 96); T = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.pi / 2, 4, 'X') @ Matrix.Scale(k, 4); o.matrix_world = T
    for i in range(16): g = i * math.pi / 8; q = tien('canh', [(0, .03), (.022, .025), (.034, .008), (.036, 0)], 'trang', (0, 0, 0), 20); q.matrix_world = T @ Matrix.Rotation(g, 4, 'Z') @ Matrix.Translation((.275, 0, .05)) @ Matrix.Diagonal((1.5, .8, 1, 1))
hoaTron(XR, YR - .035, zg + 1.32, 1.05)
ngoi2doc('phai', XR, HR, ZR, TR, YR - .72, 21)
for x in (-3.9, -1.45, 1.45, 3.9): conSon(XR + x, YR - .02, zd - .22 - abs(x) * TR, 1.15)
def cuaSo(x0, x1, z0, z1, y):
    r = .075
    for a in ((x0, x0 + r), (x1 - r, x1)): hop(a, (y - .02, y + .08), (z0, z1), 'khung', .006)
    for a in ((z0, z0 + r), (z1 - r, z1), (z1 - .62, z1 - .55)): hop((x0, x1), (y - .02, y + .08), a, 'khung', .006)
    n = 4; w = (x1 - x0) / n
    for i in range(1, n): hop((x0 + i * w - .035, x0 + i * w + .035), (y - .022, y + .078), (z0, z1), 'khung', .006)
    for i in range(n):   # cánh: khung nhỏ, song sắt trắng phía sau kính
        a, b_ = x0 + i * w + .045, x0 + (i + 1) * w - .045; zt = z1 - .63
        for p, q in (((a, a + .055), (z0 + .08, zt)), ((b_ - .055, b_), (z0 + .08, zt)), ((a, b_), (z0 + .08, z0 + .145)), ((a, b_), (zt - .06, zt))): hop(p, (y - .005, y + .045), q, 'khung', .005)
        for e in (.27, .5, .73): hop((a + (b_ - a) * e - .007, a + (b_ - a) * e + .007), (y + .10, y + .114), (z0, z1), 'trang', 0)
    for e in np.linspace(.12, .88, 5): hop((x0, x1), (y + .10, y + .112), (z0 + (z1 - z0) * e - .006, z0 + (z1 - z0) * e + .006), 'trang', 0)
    hop((x0 + .02, x1 - .02), (y + .022, y + .028), (z0 + .02, z1 - .02), 'kinh', 0)
    for a, b_ in ((x0 - .05, x0 + .75), (x1 - .75, x1 + .05)):
        k = 90; V = []
        for i in range(k + 1): V += [(a + (b_ - a) * i / k, y + .30 + .035 * math.sin(i * .72) + .012 * math.sin(i * 1.9), zz) for zz in (z0 - .1, z1 + .1)]
        them('rem', V, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(k)], 'rem', True)
cuaSo(4.95, 7.95, F + .85, F + 3.0, YR + .03)
for a, b_ in (((4.83, 4.95), (F + .85, F + 3.0)), ((7.95, 8.07), (F + .85, F + 3.0)), ((4.83, 8.07), (F + 3.0, F + 3.12))): hop(a, (YR - .035, YR + .02), b_, 'trang', .006)
hop((4.72, 8.18), (YR - .12, YR + .06), (F + .75, F + .85), 'trang', .014)
c31, s31 = math.cos(math.radians(31)), math.sin(math.radians(31)); maiNgoi('oVang', (0, YR - .62, F + 3.24), (1, 0, 0), (0, c31, s31), (4.6, 8.4), .72, [((0, YR - .002, 0), (0, 1, 0))]); hop((4.6, 8.4), (YR - .60, YR), (F + 3.14, F + 3.25), 'trang', .008); [conSon(x, YR - .02, F + 3.15, .75) for x in (4.75, 8.15)]
YT = 10.9; hop((2.1, X1), (YT + .006, YT + .2), (0, F + .02), 'da', 0); app('chan', 2, YT, 2.1, X1, 0, F + .02); hop((2.1, X1 + .04), (YT - .04, YT + .24), (F + .02, F + .085), 'trang', .012); hop((X1 - .2, X1), (YT + .1, YR), (0, F + .02), 'da', 0); hop((X1 - .24, X1 + .04), (YT + .2, YR), (F + .02, F + .085), 'trang', .012)
matB = [(x, y, F - .06 + .02 * math.sin(x * 5)) for y in (YT + .15, YR + .05) for x in np.linspace(2.05, X1 - .1, 40)]; them('datBon', matB, [(i, i + 1, i + 41, i + 40) for i in range(39)], 'dat')
# thân nhà sau, đầu hồi thứ hai cao hơn
hop((-2.5, X0 + .1), (13.4, 21), (0, 5.3), 'tuong', 0); hop((X0 + .1, X1 - .3), (16.6, 21), (0, 5.3), 'tuong', 0); XS, HS, ZS = 2.7, 4.3, 5.7; zs = ZS + HS * TR; da_dien('hoiSau', [(XS - 3.9, 5.0), (XS + 3.9, 5.0), (XS + 3.9, ZS + .4 * TR - .12), (XS, zs - .12), (XS - 3.9, ZS + .4 * TR - .12)], 14.0, 14.2, 'tuong')
da_dien('hoiSauDo', [(XS - .95, 5.9), (XS + .95, 5.9), (XS + .95, zs - .32 - .95 * TR), (XS, zs - .32), (XS - .95, zs - .32 - .95 * TR)], 13.965, 14.0, 'doGo'); ngoi2doc('sau', XS, HS, ZS, TR, 13.3, 21); [conSon(XS + x, 13.98, zs - .22 - abs(x) * TR, 1.1) for x in (-3.3, -1.3, 1.3, 3.3)]
# ---------- tường rào quanh vườn ----------
RX, RY0, RY1 = 15.6, -15.6, 23
def rao(a, b_, ngang):
    n = round((b_[1] - b_[0]) / 3)
    if ngang: hop(b_, (a - .09, a + .09), (0, 1.95), 'rao', .004); hop(b_, (a - .14, a + .14), (1.95, 2.03), 'trang', .012); hop(b_, (a - .115, a + .115), (0, .38), 'da', .01)
    else: hop((a - .09, a + .09), b_, (0, 1.95), 'rao', .004); hop((a - .14, a + .14), b_, (1.95, 2.03), 'trang', .012); hop((a - .115, a + .115), b_, (0, .38), 'da', .01)
    for i in range(n + 1):
        t = b_[0] + (b_[1] - b_[0]) * i / n; x, y = (t, a) if ngang else (a, t); hop((x - .17, x + .17), (y - .17, y + .17), (0, 2.14), 'rao', .008); hop((x - .23, x + .23), (y - .23, y + .23), (2.14, 2.22), 'trang', .014); tien('cau', [(0, .30), (.05, .295), (.10, .26), (.12, .20), (.10, .13), (.06, .09), (.05, .06), (.09, .03), (.10, 0)], 'trang', (x, y, 2.22), 32)
rao(-RX, (RY0, RY1), False); rao(RX, (RY0, RY1), False); rao(RY0, (-RX, RX), True); rao(RY1, (-RX, RX), True)
# ---------- cây ----------
def dat(ten, x, y, z=.08, tl=1, xoay=None, ng=0, tlz=None):
    o = bpy.data.objects.new(ten, K.KC[ten]); S.collection.objects.link(o); o.location = (x, y, z); o.rotation_euler = (R.gauss(0, ng), R.gauss(0, ng), R.uniform(0, 6.28) if xoay is None else xoay); o.scale = (tl, tl, tlz or tl); return o
GON = float(os.environ.get('GON', '1')); n_ = lambda v: max(20, int(v * GON))
K.cay('xoai', [(0, 0, 4.3, 2.3, 2.2, 1.6), (1.1, .5, 3.5, 1.5, 1.4, 1.0), (-1.2, -.4, 3.6, 1.5, 1.5, 1.0), (.2, -.9, 5.3, 1.3, 1.3, 1.0)], 1.9, (.15, .1), n_(1900), 24, .17, r0=.17, cum=.22, ru=.45)
K.cay('sao', [(0, 0, 4.6, 1.7, 1.7, 1.9), (.6, .4, 3.5, 1.4, 1.4, .9), (-.7, .1, 5.6, 1.1, 1.1, 1.0)], 2.2, (-.2, .1), n_(2100), 28, .095, K.OVAL, ((.055, .14, .02), (.17, .30, .04)), r0=.12, cum=.16, ru=.2, vo=K.VO2)
K.cay('hoaHong', [(0, 0, 3.2, 1.7, 1.7, 1.1), (.9, .3, 2.7, 1.1, 1.1, .8), (-.8, -.6, 2.8, 1.1, 1.1, .8)], 1.4, (.1, -.1), n_(1300), 26, .10, K.OVAL, ((.05, .13, .02), (.15, .28, .04)), r0=.11, cum=.17, vo=K.VO2, hoa=('hong', n_(330), .11, .050, 9))
K.cay('hoaVang', [(0, 0, 3.4, 1.6, 1.6, 1.2), (-.8, .4, 2.8, 1.1, 1.1, .8), (.7, -.5, 2.9, 1.0, 1.0, .8)], 1.5, (-.1, .1), n_(1300), 28, .075, K.OVAL, ((.05, .14, .02), (.16, .30, .035)), r0=.10, cum=.16, hoa=('vang', n_(330), .09, .040, 8))
K.cay('tang', [(0, 0, 1.55, 1.35, 1.35, .22), (.1, 0, 2.25, 1.20, 1.2, .20), (-.05, .05, 2.95, 1.0, 1.0, .18), (0, 0, 3.6, .78, .78, .17), (.02, 0, 4.15, .5, .5, .2)], 1.2, (0, 0), n_(2400), 30, .042, K.TRON, ((.05, .14, .02), (.15, .29, .035)), r0=.075, cum=.12, ru=0, vo=K.VO2)
K.cay('bui', [(0, 0, .62, .52, .52, .48)], .22, n=n_(330), la=20, dai=.075, dang=K.OVAL, r0=.035, cum=.10, ru=.1, than=5); K.cay('buiNhat', [(0, 0, .60, .50, .50, .45)], .2, n=n_(300), la=20, dai=.085, mau=((.10, .20, .02), (.33, .42, .05)), r0=.035, cum=.10, than=5)
K.cay('trang', [(0, 0, .58, .50, .50, .42)], .2, n=n_(300), la=20, dai=.08, dang=K.OVAL, r0=.03, cum=.10, than=5, hoa=('do', n_(42), .055, .020, 14)); K.cay('giay', [(0, 0, 1.0, .85, .85, .62), (.6, .1, .7, .55, .5, .4)], .5, n=n_(700), la=16, dai=.055, dang=K.OVAL, r0=.05, cum=.13, than=4, xoan=.12, hoa=('giay', n_(210), .09, .034, 10))
K.cay('caoLa', [(0, 0, 1.5, .42, .42, .75), (.1, .05, 2.2, .30, .30, .45)], .6, n=n_(520), la=14, dai=.085, dang=K.OVAL, r0=.035, cum=.12, than=4, vo=K.VO2)
K.tre('tre', n_(38)); K.cau('cau'); K.cau('cauNho', 3, 1.1, 8)
K.tia('nam', [(0, 0, 2.55, .72, .72, .52), (.52, .05, 1.55, .34, .32, .20), (-.50, .1, 1.35, .36, .34, .21), (.10, -.45, 1.10, .36, .32, .20), (-.12, .42, 1.75, .30, .30, .18), (.42, -.12, .80, .32, .30, .18), (-.40, -.18, .72, .32, .32, .18)], [([(0, 0, 0), (.06, .02, .8), (-.05, 0, 1.5), (0, 0, 2.4)], .085, .05)] + [([(0, 0, h - .3), (x * .6, y * .6, h - .15), (x, y, h - .02)], .032, .018) for x, y, h in ((.52, .05, 1.55), (-.5, .1, 1.35), (.1, -.45, 1.1), (-.12, .42, 1.75), (.42, -.12, .8), (-.4, -.18, .72))], day=2300 * GON); K.tia('bong', [(0, 0, .42, .46, .46, .42)], [], day=2300 * GON)
for k in ('hong', 'trang', 'tim', 'cam'): K.bui_hoa('hoa_' + k, k)
K.bui_hoa('la_thap', 'trang', .15, 80, 0, .05); [K.khom_co(f'co{i}') for i in range(3)]; K.bui_la('lanY'); K.bui_la('huyetDu', 30, .5, .8, ((.12, .015, .025), (.33, .04, .06)), dung=1.2); K.bui_la('duongXi', 34, .5, .55, ((.07, .19, .02), (.20, .36, .05)), K.DAI, .7, K.CLM)
# cây lớn trong vườn
M.setdefault('nhom', mat('nhom', (.035, .037, .042), .32, .6)); M.setdefault('goX', go('goX', 0, (.20, .070, .026), (.36, .150, .060))); M.setdefault('son', M['trang'])
exec(open(os.path.join(HERE, '..', 'nha-chung', 'cay-that.py'), encoding='utf-8').read())   # cây quét thật (28/12/2026)
for k, x, y, t in (('xoai', -13.0, 6.6, 1.05), ('xoai', 13.2, -5.2, 1.0), ('xoai', -4.8, -13.8, 1.05), ('xoai', -8.2, 17.6, 1.15), ('sao', -13.4, -9.2, 1.05), ('sao', 6.8, -13.6, 1.05), ('sao', 13.4, 4.4, 1.0), ('sao', -7.6, 16.4, .85), ('hoaHong', -12.6, -.6, 1.1), ('hoaHong', 1.0, -13.0, 1.1), ('hoaHong', 12.9, 9.2, 1.0), ('hoaVang', -10.4, -13.2, 1.05), ('hoaVang', 12.8, -10.8, 1.1), ('hoaVang', -10.2, 13.4, 1.05)): dat(k, x, y, .05, t)
for x, y, t in ((-13.0, 2.9, 1), (-12.6, -13.0, 1.05), (10.6, -13.6, 1.0)): dat('tre', x, y, .05, t)
for x, y, t in ((-12.0, 9.8, 1.0), (13.4, 0.2, 1.1), (-14.0, -4.8, 1.05), (3.9, -14.0, 1.05), (-6.9, 12.7, .9), (13.0, 12.4, 1)): dat('cau', x, y, .05, t)
for x, y, t in ((-11.7, -3.4, 1.0), (12.0, -2.5, .95), (-1.8, -12.2, 1.0)): dat('nam', x, y, .05, t)
# rặng cây ngoài tường che chân trời: hai lớp
for i in range(56):
    g = 6.2832 * i / 56; r = 19.5 + R.uniform(-.8, 2.2); x, y = math.sin(g) * r * 1.02, 2 + math.cos(g) * r * 1.12
    if abs(x) < RX + 1.4 and RY0 - 1.4 < y < RY1 + 1.4: x, y = x * 1.2, y * 1.2
    dat(R.choice(['xoai', 'sao', 'sao', 'xoai', 'hoaVang']), x, y, -.3, R.uniform(.95, 1.25))
for i in range(90): g = 6.2832 * i / 90; r = 32 + R.uniform(-2, 5); dat(R.choice(['xoai', 'sao']), math.sin(g) * r, 2 + math.cos(g) * r, -.3, R.uniform(1.15, 1.7))
for i in range(150):
    g = 6.2832 * i / 150; r = 24 + R.uniform(-1, 3); dat(R.choice(['bui', 'caoLa', 'buiNhat', 'giay']), math.sin(g) * r, 2 + math.cos(g) * r, 0, R.uniform(2, 3.2))
# bụi sát tường rào, hoa giấy phủ đầu tường, bụi giữa vườn, hoa viền mép sân, cỏ
def trongVuon(): return [((-15.2, -SX - .3), (-15.2, 22)), ((SX + .3, 15.2), (-15.2, 22)), ((-SX - .3, SX + .3), (-15.2, SY0 - .3)), ((-SX - .3, -3.2), (SY1 + .35, 22))]
def quanh(d):   # điểm chạy dọc tường rào phía trong
    for x in (-1, 1):
        for y in np.arange(-15, 22, d): yield x * 15.0, y
    for x in np.arange(-14.8, 14.8, d): yield x, -15.0
    for x in np.arange(-14.8, -3, d): yield x, 22.3
for x, y in quanh(.85): dat(R.choice(['bui', 'bui', 'buiNhat', 'trang', 'caoLa', 'lanY', 'huyetDu']), x + R.uniform(-.3, .3), y + R.uniform(-.2, .3), .06, R.uniform(1.0, 1.6))
for x, y in list(quanh(4.1)): dat('giay', x * 1.02, y * (1.02 if abs(y) < 15 else 1), .9, R.uniform(1.1, 1.5))
def vien(d):   # điểm chạy sát bó vỉa
    for s in (-1, 1):
        for y in np.arange(SY0 - .3, SY1 + (.4 if s < 0 else 0), d): yield s * (SX + .30), y, s, 0
    for x in np.arange(-SX, SX, d): yield x, SY0 - .30, 0, -1
    for x in np.arange(-SX, -2.9, d): yield x, SY1 + .30, 0, 1
for x, y, a, b_ in vien(.20):
    k = math.sin(x * .9 + y * .7); dat('hoa_' + ('hong' if k > .35 else 'trang' if k > -.2 else 'cam' if k > -.65 else 'tim'), x + R.uniform(-.05, .08) * (a or 1), y + R.uniform(-.05, .05), .07, R.uniform(.95, 1.35)); dat('la_thap' if R.random() < .5 else 'hoa_' + R.choice(['hong', 'trang']), x + a * R.uniform(.18, .34) + R.uniform(-.08, .08) * (not a), y + b_ * R.uniform(.18, .34), .07, R.uniform(1.0, 1.4))
for x, y, a, b_ in vien(1.55):
    u = R.uniform(.75, 1.25); dat(R.choice(['trang', 'lanY', 'huyetDu', 'duongXi', 'bong', 'buiNhat', 'trang']), x + a * u + (R.uniform(-.4, .4) if not a else 0), y + b_ * u + (R.uniform(-.4, .4) if not b_ else 0), .06, R.uniform(.8, 1.15))
V_ = trongVuon(); dt = [(a[1] - a[0]) * (b_[1] - b_[0]) for a, b_ in V_]
for i in range(n_(15000)): a, b_ = R.choices(V_, dt)[0]; dat(f'co{i % 3}', R.uniform(*a), R.uniform(*b_), .075, R.uniform(.9, 1.6))
# bồn cây sát tường cánh phải, sau thành bồn
for i, x in enumerate(np.arange(2.55, 10.2, .42)): dat(['trang', 'lanY', 'bui', 'duongXi', 'buiNhat', 'huyetDu', 'trang'][i % 7], x, 11.42 + R.uniform(-.05, .15), F - .06, R.uniform(.72, .95))
for x, t in ((2.75, 1.15), (4.1, 1.05), (8.75, 1.15), (9.9, 1.1)): dat('caoLa', x, 11.8, F - .06, t)
for x in np.arange(2.4, 10.3, .24): dat('hoa_' + R.choice(['hong', 'trang', 'hong']), x, 11.2, F - .05, R.uniform(.9, 1.2))
# bồn cây ốp gạch bên phải, cây tán tầng
def bon(x0, x1, y0, y1, h=.52):
    hop((x0 + .012, x1 - .012), (y0 + .012, y1 - .012), (0, h - .02), 'da', 0); app('chan', 2, y1, x0, x1, 0, h); app('chan', 0, x0, y0, y1, 0, h); hop((x0, x1), (y0, y0 + .02), (0, h), 'da', 0); hop((x1 - .02, x1), (y0, y1), (0, h), 'da', 0)
    for a, b_ in (((x0 - .03, x1 + .03), (y0 - .03, y0 + .16)), ((x0 - .03, x1 + .03), (y1 - .16, y1 + .03)), ((x0 - .03, x0 + .16), (y0 + .16, y1 - .16)), ((x1 - .16, x1 + .03), (y0 + .16, y1 - .16))): hop(a, b_, (h, h + .055), 'da', .01)
    hop((x0 + .1, x1 - .1), (y0 + .1, y1 - .1), (h - .1, h - .03), 'dat', 0); n = int((x1 - x0) * (y1 - y0) * 15)
    for i in range(n): x, y = R.uniform(x0 + .25, x1 - .25), R.uniform(y0 + .25, y1 - .25); dat(R.choice(['hoa_hong', 'hoa_trang', 'la_thap', 'duongXi']), x, y, h - .04, R.uniform(.55, 1.0))
bon(6.6, 9.6, -3.4, -.9); dat('tang', 7.5, -2.2, .48, 1.0); dat('tang', 8.8, -1.9, .48, .8)
# chậu đỏ (n17): thiết mộc lan, vạn tuế, bông
def chau(x, y, dk, cao): lon, d = math.degrees(math.atan2(x, y)), math.hypot(x, y); r, k = n17['chau'](lon, d, dk, cao, 'c'); n17['dat'](lon, d, r, k, 'c'); return lon, d, r, k
def phuChau(x, y, r, k, ds=('hoa_hong', 'la_thap', 'hoa_trang'), so=11):
    for i in range(so): g = i * 2.4; t = r * .74 * math.sqrt((i + .3) / so); dat(R.choice(ds), x + t * math.cos(g), y + t * math.sin(g), k * .90, R.uniform(.55, .85))
for x, y in ((-3.55, 8.55), (3.35, 9.55)): lon, d, r, k = chau(x, y, .92, .66); n17['vantue'](lon, d, k * .9, 'c', dai=1.05); phuChau(x, y, r, k)
for x, y, dk, h, Th in ((4.35, 2.75, .86, .52, [(-.10, -.06, 1.25), (.16, .02, 1.55), (.02, .18, 1.85)]), (5.55, 3.75, .86, .55, [(-.12, 0, 1.2), (.12, -.10, 1.55)]), (5.75, 1.75, .86, .55, [(.14, -.05, 1.25), (-.14, .04, 1.6)])): lon, d, r, k = chau(x, y, dk, h); n17['thietmoclan'](lon, d, k * .9, Th, 'c'); phuChau(x, y, r, k)
for x, y, dk, h, c_ in ((6.5, 5.6, .62, .46, 'trang'), (8.9, 7.4, .8, .58, 'giay'), (6.1, -4.6, .8, .58, 'cauNho'), (9.4, 1.6, .8, .58, 'trang'), (-9.3, 7.9, .9, .62, 'giay'), (-9.4, -6.2, .8, .58, 'cauNho'), (-6.8, -9.4, .9, .62, 'trang'), (3.0, -9.5, .9, .62, 'giay'), (8.6, -8.8, .85, .6, 'cauNho')): lon, d, r, k = chau(x, y, dk, h); dat(c_, x, y, k * .88, {'trang': .95, 'giay': .8, 'cauNho': .9}[c_]); phuChau(x, y, r, k)
# bàn ghế đá: lệch phải để tam cấp trống; hai ghế đá dưới bóng cây bên trái
f = np.array((.42, .907)); r_ = np.array((.907, -.42)); T0 = np.array((4.6, 6.75)); n17['ghe'](T0 - f * 1.08, f); n17['ghe'](T0 + f * 1.08, -f); n17['ghe'](T0 + r_ * 1.10, -r_); MB = n17['ban'](T0, f)
def tienM(prof, m, P, n=40): o = tien('am', prof, m, (0, 0, 0), n); o.matrix_world = MB @ Matrix.Translation(P); return o
tienM([(0, 0), (.055, 0), (.06, .008), (.085, .04), (.088, .075), (.07, .115), (.05, .13), (.052, .136), (.03, .15), (.012, .158), (.016, .172), (0, .18)], 'su', (0, .02, .757))
for x, y in ((.24, -.10), (-.26, -.12), (.18, .19)): tienM([(0, .0), (.06, .002), (.07, .012), (.066, .012), (.03, .006), (.02, .008), (.026, .02), (.036, .05), (.039, .058), (.036, .058), (.032, .045), (.02, .014), (0, .012)], 'su', (x, y, .757))
for y in (1.2, -1.3): n17['ghe'](np.array((-9.75, y)), np.array((1., 0)))
if THAT: [hop((x - .05, x + .05), (y - .05, y + .05), (.0, .52), 'den', .006) or hop((x - .045, x + .045), (y - .045, y + .045), (.52, .62), 'denTruAm', .004) for x, y in ((s * (SX - .25), y) for s in (-1, 1) for y in (-7, -3, 1.2, 5.4))]; [denTru(s * RX, RY0 + (RY1 - RY0) * i / 8, 2.24) for s in (-1, 1) for i in range(0, 9, 2)]
# vài lá rụng, cánh hoa trên sân gần gốc cây
L_ = K.Luoi(); m_ = 90; g_ = K.Rn; C_ = np.c_[g_.choice([-1, 1], m_) * (SX - np.abs(g_.normal(0, 1.6, m_))), g_.uniform(-10, 9, m_), np.full(m_, .006)]; a_ = g_.uniform(0, 6.28, m_); c_ = np.where(g_.random((m_, 1)) < .5, [[.30, .17, .04]], [[.36, .30, .05]]); L_.la(K.phien(C_, np.c_[np.cos(a_), np.sin(a_), np.zeros(m_) + .05], np.tile([0, 0, 1.], (m_, 1)), g_.uniform(.05, .10, m_), K.OVAL, (0, .15), (-.15, .05)), c_, K.CLM, K.OVAL); dat_ = bpy.data.objects.new('laRung', L_.xong('laRung')); S.collection.objects.link(dat_)
# ---------- trời, nắng ----------
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; N, L = w.node_tree.nodes, w.node_tree.links; b = N['Background']; e = nut(N, 'TexEnvironment'); e.image = bpy.data.images.load(f'{DL}/troi.png'); tc = nut(N, 'TexCoord'); mp = nut(N, 'Mapping'); mp.inputs['Rotation'].default_value[2] = math.radians(-90); L.new(tc.outputs['Generated'], mp.inputs[0]); L.new(mp.outputs[0], e.inputs[0]); L.new(e.outputs[0], b.inputs[0]); b.inputs[1].default_value = 1.0
az, el = math.radians(-128), math.radians(42); hd = Vector((math.sin(az) * math.cos(el), math.cos(az) * math.cos(el), math.sin(el))); s = bpy.data.lights.new('n', 'SUN'); s.energy = 4.6; s.color = (1, .90, .74); s.angle = math.radians(.9); so = bpy.data.objects.new('n', s); S.collection.objects.link(so); so.rotation_euler = (-hd).to_track_quat('-Z', 'Y').to_euler()
import json; json.dump(MAT, open(f'{DL}/mat.json', 'w')); print('MAT', len(MAT)); print('XONGCANH', len(bpy.data.objects), flush=True)
