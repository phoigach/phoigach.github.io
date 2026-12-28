# Nhà vườn mái ngói xanh, rào trắng (m19), dựng mới 26/12/2026 thay ảnh ghép từ video. Mét, máy ở (0, 0, 1.5), nhìn +Y vào nhà. Toạ độ app: x = 15 + X, z = 15,15 - Y.
# Phần đầu (vật liệu, mái ngói, cửa, cây từng lá) dùng chung với nha-mai-do/canh.py
import os
os.environ.setdefault('DL', 'D:/pg-net/ren/m19'); DO_ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'nha-mai-do', 'canh.py'); _f = __file__; __file__ = DO_; t_ = open(DO_, encoding='utf-8').read()
exec(compile(t_[:t_.index('# ---------- sân ----------')].replace("ngoi=ngoi('ngoi', (.200, .036, .026))", "ngoi=ngoi('ngoi', (.012, .040, .150))"), DO_, 'exec')); __file__ = _f
M['tuong'] = mat('tuongT', (.80, .81, .83), .75, bump=.3, bs=95, bd=.001, loang=.04); M['nhom'] = mat('nhom', (.035, .037, .042), .32, .6); M['son'] = mat('son', (.86, .86, .85), .38, bump=.12, bs=70, bd=.0006, loang=.03); M['duong'] = mat('duong', (.36, .34, .31), .92, bump=.8, bs=60, bd=.004, loang=.25, ls=2)
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'nha-chung', 'nen-that.py'), encoding='utf-8').read())
cat2 = lambda a, b: t_[t_.index(a):t_.index(b)]
M['goX'] = go('goX', 0, (.20, .070, .026), (.36, .150, .060))
for n in M['kinh'].node_tree.nodes:   # kính trong hơn, thấy phòng khách bên trong
    if n.type == 'BSDF_TRANSPARENT': n.inputs[0].default_value = (.90, .93, .92, 1)
    if n.type == 'FRESNEL': n.inputs['IOR'].default_value = 1.5
# ---------- sân, đất ngoài rào ----------
SX, SY0, SY1, F = 11.0, -9.0, 22.0, .75
them('san', [(-SX, SY0, 0), (SX, SY0, 0), (SX, SY1, 0), (-SX, SY1, 0)], [(0, 1, 2, 3)], 'nenApp')
them('ngoai', [(-160, -160, -.12), (160, -160, -.12), (160, 160, -.12), (-160, 160, -.12)], [(0, 1, 2, 3)], 'co'); hop((-60, 60), (SY0 - 7.5, SY0 - 2.2), (-.14, -.06), 'duong', 0); hop((-2.6, 2.6), (SY0 - 2.4, SY0 - .2), (-.12, -.01), 'duong', 0)
# ---------- nhà ----------
XP, BX, SB, DB = 0.0, 1.55, 5, .32; YB = 8.3; HB = F / SB; YH = YB + DB * (SB - 1)
hop((XP - BX - .8, XP + BX + .8), (YH + .012, 12.4), (0, F - .006), 'toi', 0)
for i in range(SB):
    y, z = YB + i * DB, (i + 1) * HB; app('bac', 2, y, XP - BX, XP + BX, z - HB, z)
    if i < SB - 1: app('bac', 1, z, XP - BX, XP + BX, y, y + DB)
app('bac', 1, F, XP - BX - .8, XP + BX + .8, YH, 12.38)
CX, CY, P2 = 1.98, 10.05, .27; ZT = F + 3.75; NX = 6.0; YW = 12.4   # nửa rộng nhà, mặt tường trước
for s in (-1, 1):
    a, b_ = sorted((XP + s * BX, XP + s * (BX + .8))); y0 = YB + .25; hop((a + .006, b_ - .006), (y0 + .006, YW), (0, F + .02), 'da', 0); app('chan', 2, y0, a, b_, 0, F + .02); app('chan', 0, XP + s * BX, y0, YH + .3, 0, F + .02)
    hop((a - .035, b_ + .035), (y0 - .035, CY - P2 - .02), (F + .02, F + .075), 'son', .012)
    x = XP + s * CX; hop((x - P2 + .006, x + P2 - .006), (CY - P2 + .006, CY + P2), (F, F + .98), 'da', 0); app('cot', 2, CY - P2, x - P2, x + P2, F, F + .96); app('cot', 0, x - s * P2, CY - P2, CY + P2, F, F + .96)
    for d, z0, z1 in ((.03, .96, 1.0), (.06, 1.0, 1.05), (.03, 1.05, 1.09)): hop((x - P2 - d, x + P2 + d), (CY - P2 - d, CY + P2 + d), (F + z0, F + z1), 'son', .01)
    w_ = .19; hop((x - w_ + .006, x + w_ - .006), (CY - w_ + .006, CY + w_), (F + 1.05, F + 2.95), 'da', 0)   # thân cột ốp gạch (Yến 27/12/2026: ốp gạch luôn chỗ này)
    app('than', 2, CY - w_, x - w_, x + w_, F + 1.09, F + 2.86); app('than', 0, x - s * w_, CY - w_, CY + w_, F + 1.09, F + 2.86)
    for d, z0, z1 in ((.02, 2.86, 2.92), (.05, 2.92, 2.97), (.09, 2.97, 3.03), (.13, 3.03, 3.12)): hop((x - w_ - d, x + w_ + d), (CY - w_ - d, CY + w_ + d), (F + z0, F + z1), 'son', .008)
# dầm vòm cung thấp nối hai cột, nẹp nổi theo vòm
XO = CX - .19; q_ = np.linspace(-1, 1, 41); cung = lambda k, dy: [(XP + XO * t, F + 3.02 + dy + k * (1 - t * t)) for t in q_]
da_dien('damTruoc', [(XP - CX - .34, F + 3.12)] + [(XP - CX + .19, F + 3.12)] + [p for p in cung(.42, .1)[1:-1]] + [(XP + CX - .19, F + 3.12), (XP + CX + .34, F + 3.12), (XP + CX + .34, ZT), (XP - CX - .34, ZT)], CY - .15, CY + .15, 'tuong')
for k0, k1, y0, y1 in ((0, .10, .20, .15), (.12, .155, .175, .15)): V = [(p[0], CY - y, p[1] + h) for p in cung(.42, .1) for h, y in ((k0, y0), (k1, y0), (k1, y1), (k0, y1))]; n = 41; them('nepVom', V, [(4 * i + j, 4 * i + 4 + j, 4 * i + 4 + (j + 1) % 4, 4 * i + (j + 1) % 4) for i in range(n - 1) for j in range(4)], 'son')
for s in (-1, 1): hop(sorted((XP + s * (CX - .15), XP + s * (CX + .15))), (CY + .15, YW), (F + 3.12, ZT), 'tuong', .004)
hop((XP - CX - .1, XP + CX + .1), (CY, YW), (ZT - .22, ZT - .1), 'son', 0); hop((XP - 1.35, XP + 1.35), (CY + .45, YW - .4), (ZT - .30, ZT - .2), 'son', .02)
tien('denTran', [(0, -.16), (.10, -.155), (.19, -.12), (.23, -.06), (.24, 0), (0, 0)], 'su', (XP, 11.2, ZT - .30), 48); tien('denVien', [(.235, -.03), (.265, -.03), (.265, 0), (.235, 0)], 'kim', (XP, 11.2, ZT - .29), 48)
# tường mặt tiền: ba mảng, cửa chính nhôm đen, cửa sổ phải và trái
X0, X1 = XP - NX, XP + NX; t = hop((X0, X1), (YW, YW + .2), (0, ZT), 'tuong', 0); WL, WR = (-5.1, -3.2), (3.15, 5.25); Z0, Z1 = F + .85, F + 2.75; D0, D1 = XP - 1.3, XP + 1.3
for a, b_ in (WL, WR): khoet(t, (a, b_), (YW - .2, YW + .5), (Z0, Z1))
khoet(t, (D0, D1), (YW - .2, YW + .5), (F - .1, F + 2.95))
XC = XP + BX + .8
app('tuong', 2, YW - .008, XP - XC, XP + XC, F, ZT - .1, [(XP - XC, D0, F, ZT - .1), (D1, XP + XC, F, ZT - .1), (D0, D1, F + 2.95, ZT - .1)])
for a, b_, (u, v) in ((X0, XP - XC, WL), (XP + XC, X1, WR)): app('tuong', 2, YW - .008, a, b_, F, ZT - .05, [(a, u, F, ZT - .05), (v, b_, F, ZT - .05), (u, v, F, Z0), (u, v, Z1, ZT - .05)]); app('chan', 2, YW - .06, a, b_, 0, F - .06); hop((a, b_), (YW - .054, YW), (0, F - .062), 'da', 0); hop((a, b_), (YW - .085, YW + .01), (F - .06, F), 'son', .008)
hop((X0, X0 + .2), (YW + .01, 21.5), (0, ZT), 'tuong', 0); hop((X1 - .2, X1), (YW + .01, 21.5), (0, ZT), 'tuong', 0); hop((X0, X1), (21.3, 21.5), (0, ZT), 'tuong', 0); hop((X0 + .2, X1 - .2), (YW + .2, 21.3), (F - .1, F - .02), 'goX', 0)
H_ = os.path.dirname(os.path.abspath(__file__)); exec(open(os.path.join(H_, '..', 'nha-chung', 'noi-that.py'), encoding='utf-8').read()); noiThat('A', -2.9, 2.9, YW + .16, F, 3.1, 6.0, None, '', XP); noiThat('S2', X0 + .3, -3.0, YW + .16, F, 2.95, 3.6, None, '', -4.15); noiThat('S2', 3.0, X1 - .3, YW + .16, F, 2.95, 3.6, None, '', 4.2)   # trong nhà sáng đèn, nhìn thấy qua kính
def khungCua(a, b_, z0, z1, r=.13):   # phào trắng quanh ô cửa, đỉnh có gờ và khoá
    for p, q in (((a - r, a), (z0, z1)), ((b_, b_ + r), (z0, z1)), ((a - r, b_ + r), (z1, z1 + r))): hop(p, (YW - .05, YW + .01), q, 'son', .008)
    hop((a - r - .05, b_ + r + .05), (YW - .09, YW + .01), (z1 + r, z1 + r + .06), 'son', .012); c = (a + b_) / 2; da_dien('khoa', [(c - .06, z1 - .02), (c + .06, z1 - .02), (c + .09, z1 + r + .10), (c - .09, z1 + r + .10)], YW - .10, YW - .02, 'son')
khungCua(D0, D1, F, F + 2.95, .15); y = YW + .05
for p, q in (((D0, D0 + .07), (F, F + 2.95)), ((D1 - .07, D1), (F, F + 2.95)), ((D0, D1), (F + 2.88, F + 2.95)), ((D0, D1), (F + 2.28, F + 2.34))): hop(p, (y - .03, y + .06), q, 'nhom', .004)
for i in range(4):   # bốn cánh nhôm kính, tay nắm dài
    a = D0 + .075 + i * .6125; b_ = a + .605
    for p, q in (((a, a + .075), (F + .02, F + 2.27)), ((b_ - .075, b_), (F + .02, F + 2.27)), ((a, b_), (F + .02, F + .14)), ((a, b_), (F + 2.18, F + 2.27)), ((a, b_), (F + .86, F + .92))): hop(p, (y - .02, y + .03), q, 'nhom', .004)
    hop((a + .07, b_ - .07), (y + .002, y + .010), (F + .12, F + 2.2), 'kinh', 0)
for x in (XP - .1, XP + .06): hop((x, x + .03), (y - .075, y - .05), (F + .75, F + 1.65), 'kim', .008); [hop((x + .005, x + .025), (y - .055, y - .015), (F + z, F + z + .025), 'kim', 0) for z in (.85, 1.52)]
hop((D0 + .06, D1 - .06), (y + .002, y + .010), (F + 2.33, F + 2.89), 'kinh', 0); hop((XP - .02, XP + .02), (y - .02, y + .03), (F + 2.33, F + 2.89), 'nhom', .004)
for a, b_ in (WL, WR):
    khungCua(a, b_, Z0, Z1); hop((a - .2, b_ + .2), (YW - .12, YW + .06), (Z0 - .08, Z0), 'son', .014); n = 3; w = (b_ - a) / n
    for p, q in (((a, a + .06), (Z0, Z1)), ((b_ - .06, b_), (Z0, Z1)), ((a, b_), (Z0, Z0 + .06)), ((a, b_), (Z1 - .06, Z1)), ((a, b_), (Z1 - .52, Z1 - .47))): hop(p, (y - .03, y + .06), q, 'nhom', .004)
    for i in range(n):
        u, v = a + i * w + .02, a + (i + 1) * w - .02
        for p, q in (((u, u + .06), (Z0 + .05, Z1 - .52)), ((v - .06, v), (Z0 + .05, Z1 - .52)), ((u, v), (Z0 + .05, Z0 + .12)), ((u, v), (Z1 - .58, Z1 - .52))): hop(p, (y - .02, y + .03), q, 'nhom', .004)
    hop((a + .04, b_ - .04), (y + .002, y + .010), (Z0 + .04, Z1 - .04), 'kinh', 0)
    for p, q in ((a - .02, a + .55), (b_ - .55, b_ + .02)):
        k = 70; V = []
        for i in range(k + 1): V += [(p + (q - p) * i / k, y + .28 + .032 * math.sin(i * .74) + .012 * math.sin(i * 1.9), zz) for zz in (Z0 - .1, Z1 + .1)]
        them('rem', V, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(k)], 'rem', True)
# mái ngói: bốn mái dốc đều, diềm trắng, trần hiên
TH = math.tan(math.radians(33)); c3, s3 = math.cos(math.atan(TH)), math.sin(math.atan(TH)); Q = math.sqrt(.5)
def mai4(ten, x0, x1, y0, y1, z, sau=True, ysau=None):
    h = min(x1 - x0, y1 - y0) / 2; dai = h / c3 + .05; H = h * TH; doc_ = x1 - x0 < y1 - y0; g = [((x0, y0, 0), (-Q, Q, 0)), ((x1, y0, 0), (Q, Q, 0))]; p = [((x0, y1, 0), (-Q, -Q, 0)), ((x1, y1, 0), (Q, -Q, 0))]
    cs = [((0, ysau, 0), (0, 1, 0))] if ysau else []
    maiNgoi(ten + 'T', (0, y0, z), (1, 0, 0), (0, c3, s3), (x0, x1), dai, g + [((0, y0 + h, 0), (0, 1, 0))] + cs)
    maiNgoi(ten + 'L', (x0, 0, z), (0, -1, 0), (c3, 0, s3), (-y1, -y0), dai, [((x0, y0, 0), (Q, -Q, 0)), ((x0, y1, 0), (Q, Q, 0)), ((x0 + h, 0, 0), (1, 0, 0))] + cs)
    maiNgoi(ten + 'R', (x1, 0, z), (0, 1, 0), (-c3, 0, s3), (y0, y1), dai, [((x1, y0, 0), (-Q, -Q, 0)), ((x1, y1, 0), (-Q, Q, 0)), ((x1 - h, 0, 0), (-1, 0, 0))] + cs)
    if sau: maiNgoi(ten + 'S', (0, y1, z), (-1, 0, 0), (0, -c3, s3), (-x1, -x0), dai, p + [((0, y1 - h, 0), (0, -1, 0))])
    up = .05; ds = [((x0, y0), (x0 + h, y0 + h)), ((x1, y0), (x1 - h, y0 + h))] + ([((x0, y1), (x0 + h, y1 - h)), ((x1, y1), (x1 - h, y1 - h))] if sau else [])
    for a, b_ in ds: upNoc(ten + 'hong', (*a, z + up), (*b_, z + H + up), .10)
    a, b_ = ((x0 + h, y0 + h), (x0 + h, ysau or y1 - h)) if doc_ else ((x0 + h, y0 + h), (x1 - h, y0 + h)); upNoc(ten + 'noc', (*a, z + H + up + .01), (*b_, z + H + up + .01), .11)
    # diềm, máng, trần
    ye = ysau or y1
    for (p0, p1), (q0, q1) in (((x0, x1), (y0 + .02, y0 + .07)), ((x0 + .02, x0 + .07), (y0, ye)), ((x1 - .07, x1 - .02), (y0, ye))): hop((p0, p1), (q0, q1), (z - .24, z - .015), 'son', .006)
    for (p0, p1), (q0, q1) in (((x0 - .02, x1 + .02), (y0 - .02, y0 + .03)), ((x0 - .02, x0 + .03), (y0, ye)), ((x1 - .03, x1 + .02), (y0, ye))): hop((p0, p1), (q0, q1), (z - .085, z - .02), 'son', .006)
    hop((x0 + .04, x1 - .04), (y0 + .04, ye), (z - .22, z - .17), 'son', 0)
    return H
mai4('chinh', X0 - .75, X1 + .75, YW - .85, 22.2, ZT + .12); mai4('hien', XP - CX - 1.0, XP + CX + 1.0, CY - 1.0, 18.0, ZT + .121, False, 14.9)
for a, b_ in (WL, WR): maiNgoi('oVang', (0, YW - .62, F + 3.02), (1, 0, 0), (0, c3, s3), (a - .35, b_ + .35), .72, [((0, YW - .002, 0), (0, 1, 0))]); hop((a - .35, b_ + .35), (YW - .60, YW), (F + 2.94, F + 3.03), 'son', .008)
for x in (-4.6, -3.0, 3.0, 4.6): tien('denDiem', [(0, 0), (.05, 0), (.055, .012), (0, .012)], 'su', (x, YW - .45, ZT - .115), 24)
# ---------- rào trắng: chân đặc ốp gạch, cột ốp gạch, song hộp đứng ----------
HC, HR, W_ = .52, 2.05, .19   # cao chân rào, cao cột, nửa dày
def rao(k, a0, a1, ngang, buoc, huong, ben=None):   # ngang: rào chạy theo X tại Y=k; huong: +-1 phía sân. ben(t): mặt hông cột quay về phía máy ảnh
    P = lambda t0, t1, z, m, b=.004, d=W_: hop((t0, t1) if ngang else (k - d, k + d), (k - d, k + d) if ngang else (t0, t1), z, m, b); n = max(1, round((a1 - a0) / buoc)); T = [a0 + (a1 - a0) * i / n for i in range(n + 1)]; f = k + huong * W_; tr = 2 if ngang else 0
    P(a0, a1, (-.1, HC), 'da', 0, W_ - .008); app('chan', tr, f, a0, a1, 0, HC); P(a0, a1, (HC, HC + .06), 'son', .012, W_ + .035)
    app('cot', tr, f, a0 - W_, a1 + W_, HC + .06, HR, [(t - W_, t + W_, HC + .06, HR) for t in T])
    for t in T:
        P(t - W_ + .008, t + W_ - .008, (HC + .06, HR), 'da', 0, W_ - .008); P(t - W_, t + W_, (HR, HR + .05), 'son', .01, W_ + .03); P(t - W_ - .07, t + W_ + .07, (HR + .05, HR + .12), 'son', .014, W_ + .07); P(t - W_ + .02, t + W_ - .02, (HR + .12, HR + .17), 'son', .02, W_ - .02)
        s = -1 if t > 0 else 1; h = t + s * W_
        if t in (a0, a1) and abs(k) > 8 and abs(t) > 8: continue   # cột góc: dải mặt của hai hàng rào đã phủ, thêm nữa thì hai mặt trùng nhau ra đen
        if abs(t) > .5 and t < 16: app('cot', 0 if ngang else 2, h, k - W_, k + W_, HC + .06, HR)
        elif abs(t) >= 16: hop((k - W_, k + W_), (h, h + .006), (HC + .06, HR), 'rao', 0) if not ngang else None  # mặt hông cột ở xa, không chọn gạch
    for a, b_ in zip(T, T[1:]):
        for z in (HC + .20, HR - .32): P(a + W_, b_ - W_, (z, z + .05), 'son', .004, .022)
        m = round((b_ - a - 2 * W_) / .125)
        for i in range(m): t = a + W_ + (b_ - a - 2 * W_) * (i + .5) / m; P(t - .02, t + .02, (HC + .11, HR - .12 + (.0 if i % 2 else .07)), 'son', .004, .02)
rao(-SX, SY0, SY1, False, 3.9, 1); rao(SX, SY0, SY1, False, 3.9, -1); rao(SY0, -SX, -2.6, True, 4.2, 1); rao(SY0, 2.6, SX, True, 4.2, 1); rao(SY1, -SX, SX, True, 5.5, -1)
for s in (-1, 1):   # cổng hai cánh mở ra ngoài khép hờ
    for z in (.15, 1.0, 1.75): hop(sorted((s * 2.38, s * .04)), (SY0 - .025, SY0 + .025), (z, z + .06), 'son', .005)
    for i in range(18): x = s * (.09 + i * .133); hop((x - .02, x + .02), (SY0 - .02, SY0 + .02), (.08, 1.85 + .12 * math.sin(i / 17 * math.pi / 2)), 'son', .004)
# ---------- cây ----------
exec(cat2('def dat(ten', "K.cay('xoai'")); exec(cat2("K.cay('xoai'", '# cây lớn trong vườn'))
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'nha-chung', 'cay-that.py'), encoding='utf-8').read())
def dua(ten, cao, seed):   # cây dừa: thân cong có vòng sẹo, tàu lá dài rủ
    L = K.Luoi(); s = np.linspace(0, 1, 60); g = seed * 1.7; P = np.c_[math.cos(g) * .9 * s ** 1.8, math.sin(g) * .9 * s ** 1.8, cao * s]; R_ = .15 - .055 * s + .10 * np.exp(-s * 22) + .006 * (np.arange(60) % 2); D = K.dv(np.gradient(P, axis=0)); K.ong(L, P[:-1], P[1:], R_[:-1], R_[1:], D[:-1], D[1:], K.VO2, 16)
    for i in range(24): u = (i + .5) / 24; K.la_long(L, P[-1] + [0, 0, .12 * (1 - u)], i * 2.4 + K.Rn.normal(0, .12), math.radians(80 - 82 * u) + K.Rn.normal(0, .06), K.Rn.uniform(2.7, 3.4), math.radians(58 + 26 * u), .70, .050, 84, ((.040, .10, .016), (.15, .25, .035)), u * .9, K.CL, .12)
    return L.xong(ten)
for i, h in enumerate((5.6, 7.0, 8.2)): dua(f'dua{i}', h, i + 1)
for x, y, k, t in ((-15.2, 3.5, 0, 1), (-17.5, 9.0, 2, 1), (-14.6, 14.5, 1, 1), (-19, 19, 2, 1.05), (-16.5, -4.5, 1, 1), (-21, -.5, 2, 1), (15.0, 6.0, 1, 1), (17.8, 11.5, 2, 1), (14.8, 17.5, 0, 1.1), (16.2, -1.0, 0, 1.05), (20, 2.5, 2, 1), (15.8, -7.5, 1, 1), (-9, 27, 2, 1), (8.5, 28, 2, 1.1), (3, 30, 1, 1.2), (-15, 25, 1, 1), (17, 25, 2, 1), (-12, -20, 1, 1), (9, -21, 2, 1), (19, -16, 1, 1), (-21, -14, 2, 1)): dat(f'dua{k}', x, y, -.1, t)
for i in range(64):   # vườn cây quanh rào, thưa ở mặt đường
    g = 6.2832 * i / 64; x, y = math.sin(g) * (22 + R.uniform(-1.5, 3)), 6 + math.cos(g) * (24 + R.uniform(-1.5, 3))
    if y < SY0 - 1 and y > SY0 - 9: y -= 9
    dat(R.choice(['xoai', 'sao', 'xoai', 'sao', 'hoaVang', 'hoaHong']), x, y, -.3, R.uniform(.8, 1.15))
for i in range(90): g = 6.2832 * i / 90; r = 38 + R.uniform(-2, 6); dat(R.choice(['xoai', 'sao']), math.sin(g) * r, 5 + math.cos(g) * r, -.3, R.uniform(1.1, 1.6))
for i in range(210):   # bụi dày dưới tán, che chân trời
    g = 6.2832 * i / 210; r = 27 + R.uniform(-1.5, 3.5); x, y = math.sin(g) * r, 6 + math.cos(g) * r * 1.05
    dat(R.choice(['bui', 'caoLa', 'buiNhat', 'giay', 'bui']), x, y, -.2, R.uniform(2.2, 3.6))
for y in np.arange(SY0, SY1 + 2, 1.05):
    for s in (-1, 1): dat(R.choice(['bui', 'buiNhat', 'caoLa', 'lanY', 'trang', 'giay']), s * (SX + 1.0 + R.uniform(0, .9)), y, -.1, R.uniform(.9, 1.5))
for x in np.arange(-SX, SX, 1.1):
    dat(R.choice(['bui', 'buiNhat', 'caoLa', 'giay']), x, SY1 + 1.2 + R.uniform(0, .8), -.1, R.uniform(1, 1.6))
    if abs(x) > 3.4: dat(R.choice(['bui', 'lanY', 'trang']), x, SY0 - 1.1, -.1, R.uniform(.7, 1.0))
V_ = [((-19, -SX - .3), (-14, 24)), ((SX + .3, 19), (-14, 24))]
for i in range(n_(11000)): a, b_ = V_[i % 2]; dat(f'co{i % 3}', R.uniform(*a), R.uniform(*b_), -.11, R.uniform(1.0, 2.0))
# bồn tròn trắng có cây bóng mát, chậu cạnh bậc
def bonTron(x, y, r, h, cay, t, ds): tien('bonTron', [(r - .03, 0), (r, .02), (r - .01, h - .09), (r + .045, h - .07), (r + .05, h - .01), (r + .03, h), (r - .09, h), (r - .10, h - .12), (0, h - .10)], 'son', (x, y, 0), 96); tien('datTron', [(r - .10, h - .06), (0, h - .035)], 'dat', (x, y, 0), 48); dat(cay, x, y, h - .06, t); [dat(R.choice(ds), x + (r - .28) * math.sqrt(R.random()) * math.cos(i * 2.4), y + (r - .28) * math.sqrt(R.random()) * math.sin(i * 2.4), h - .05, R.uniform(.7, 1.1)) for i in range(26)]
bonTron(-6.9, 6.6, 1.05, .48, 'sao', .80, ['hoa_hong', 'hoa_trang', 'la_thap', 'duongXi']); bonTron(7.3, 6.9, .95, .48, 'hoaHong', .82, ['hoa_trang', 'la_thap', 'lanY'])
bonTron(-7.6, -4.6, .95, .48, 'hoaVang', .85, ['hoa_cam', 'hoa_trang', 'la_thap']); bonTron(7.6, -4.2, .95, .48, 'nam', 1.0, ['hoa_hong', 'hoa_tim', 'la_thap'])
exec(cat2("def chau(x, y", "for x, y in ((-3.55"))
for s in (-1, 1):
    x, y = s * 3.05, 8.75; lon, d, r, k = chau(x, y, .78, .60); n17['vantue'](lon, d, k * .9, 'c', dai=.95); phuChau(x, y, r, k)
    for x, t in ((3.5, .95), (4.3, .85), (5.1, .95)): dat(['trang', 'bui', 'buiNhat'][int(x * 10) % 3], s * x, YW - .55, 0, t)
if THAT:   # đồ sân, đèn, hè đường (28/12/2026)
    doSan(-6.9, 1.4, 25, ((-9.9, 4.2, 1.2, 1), (9.9, 3.2, 1.2, 2), (9.8, -1.2, 1.1, 1), (-9.9, -1.6, 1.1, 2)), [(s * 10.3, y, 0) for s in (-1, 1) for y in (-7, -3, 1, 5.4)])
    monPH('street_lamp_01', -6.4, SY0 - 1.7, -.1, 1.1, -90); monPH('street_lamp_01', 6.4, SY0 - 1.7, -.1, 1.1, -90)
# ---------- trời, nắng: nắng chếch từ trước mặt nhà bên trái ----------
exec(cat2('w = bpy.data.worlds.new', 'import json; json.dump'))
import json; json.dump(MAT, open(f'{DL}/mat.json', 'w')); print('MAT', len(MAT)); print('XONGCANH', len(bpy.data.objects), flush=True)
