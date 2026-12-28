# Nhà cấp 4 có sân lát khung viền (m10, m12, m13, m14) và sân caro sọc dài (m15), dựng mới 27/12/2026. NHA=<mã>. Đồ nghề: nha-chung/chung.py
# Hoa văn sân: các ô chữ nhật chồng nhau, ô trong cao hơn 1 mm nên thắng ô ngoài; kích thước bội số 0,6 m để mạch gạch nối thẳng hàng
import os
NHA = os.environ.get('NHA', 'm10'); DL_ = f'D:/pg-net/ren/{NHA}'; H_ = os.path.dirname(os.path.abspath(__file__)); exec(open(os.path.join(H_, '..', 'nha-chung', 'chung.py'), encoding='utf-8').read())
M['nau'] = mat('nau', (.115, .052, .030), .45, bump=.1, bs=70, bd=.0005, loang=.04); M['soi'] = mat('soi', (.50, .47, .43), .9, bump=1, bs=48, bd=.02, loang=.45, ls=30); M['may'] = mat('may', (.42, .24, .10), .55, bump=.4, bs=60, bd=.001, loang=.15)
sang_('denLong', (1, .88, .66), 3.0)
def san_(v, k, x0, x1, y0, y1): r = lambda t: round(t, 3); MAT.append([v, 1, k, r(15 + x0), r(15 + x1), r(15.15 - y1), r(15.15 - y0)])   # ô hoa văn: chỉ báo cho app, nền đã có mặt sân
def tuongSan(ngang, k, a0, a1, h, HT, dai=None):   # tường rào ốp gạch cả mặt, có dải viền ngang
    P = lambda t0, t1, d0, d1, z, m, b=0: hop((t0, t1), sorted((k + h * d0, k + h * d1)), z, m, b) if ngang else hop(sorted((k + h * d0, k + h * d1)), (t0, t1), z, m, b)
    t = 2 if ngang else 0; P(a0, a1, -.2, -.004, (-.1, HT), 'da'); lo = ((a0, a1, *dai),) if dai else (); [app('chan', t, k, a0, a1, p, q) for p, q in ([(0, dai[0]), (dai[1], HT)] if dai else [(0, HT)])]; dai and app('nhan', t, k + h * .004, a0, a1, *dai); P(a0, a1, -.25, .05, (HT, HT + .08), 'son', .012); P(a0, a1, -.22, -.18, (HT + .08, HT + .10), 'xam', .004)
def denLong(x, y, z): hop((x - .17, x + .17), (y - .17, y + .17), (z, z + .04), 'den', .006); hop((x - .125, x + .125), (y - .125, y + .125), (z + .04, z + .27), 'denLong', .004); [hop((x + a * .13 - .012, x + a * .13 + .012), (y + b * .13 - .012, y + b * .13 + .012), (z + .04, z + .28), 'den', .002) for a in (-1, 1) for b in (-1, 1)]; [hop(p, q, (z + .15, z + .165), 'den', 0) for p, q in (((x - .135, x + .135), (y - .135, y - .125)), ((x - .135, x + .135), (y + .125, y + .135)), ((x - .135, x - .125), (y - .135, y + .135)), ((x + .125, x + .135), (y - .135, y + .135)))]; tien('mai', [(.27, 0), (.27, .02), (.05, .11), (.03, .16), (0, .17)], 'den', (x, y, z + .28), 4, math.pi / 4)
def canhCong(x, y0, y1, H=2.25, dong='dong'):   # cánh cổng sắt mở vào, đứng dọc theo Y
    for y in (y0, y1 - .06): hop((x - .03, x + .03), (y, y + .06), (.05, H), 'nhom', .004); tien('mui', [(.02, 0), (.03, .03), (.012, .06), (0, .11)], dong, (x, y + .03, H), 12)
    for z in (.06, .72, 1.18, H - .22): hop((x - .022, x + .022), (y0, y1), (z, z + .05), 'nhom', .003)
    n = round((y1 - y0) / .115)
    for i in range(1, n): y = y0 + (y1 - y0) * i / n; hop((x - .012, x + .012), (y - .012, y + .012), (.75, H - .19), 'nhom', .001); [tien('hat', [(0, 0), (.022, .012), (.026, .03), (.022, .048), (0, .06)], dong, (x, y, 1.42), 12)] if i % 3 == 0 else None
    hop((x - .006, x + .006), (y0 + .05, y1 - .05), (.10, .73), 'nhom', 0); [hop((x - .014, x + .014), (y0 + .06 + i * .115, y0 + .075 + i * .115), (.10, .73), 'nhom', .001) for i in range(n)]
if NHA == 'm15':   # ảnh phối chỉ có gạch sân: tường, trụ cổng sơn trắng
    app0, hop0 = app, hop; app = lambda v, *a, **k: app0('san' if v == 'bac' else v, *a, **k) if v in ('san', 'dam', 'bac') else None
    hop = lambda p, q, z, m, *a, **k: hop0(p, q, z, 'son' if m == 'da' and z[1] > .3 else m, *a, **k)
SX, SY0, SY1 = 5.4, -3.9, 24.0; YW, F = 10.2, .30
K_ = dict(m11=dict(dai=(1.05, 1.40), D=(-2.05, 2.05), W=None, n=1), m10=dict(dai=(1.10, 1.50), D=(-1.75, 1.75), W=(-3.55, -2.85, 1.0, 2.95), n=2), m12=dict(dai=(1.10, 1.50), D=(-1.70, 1.70), W=None, n=2), m13=dict(dai=(.95, 1.25), D=(-.55, 2.75), W=(-3.0, -1.55, .95, 2.85), n=2), m14=dict(dai=(1.05, 1.40), D=(-.75, 2.65), W=(-3.15, -1.60, .95, 2.75), n=1), m15=dict(dai=None, D=(-2.1, 2.1), W=None, n=1))[NHA]
if NHA in ('m11', 'm14'): F = .15
if NHA == 'm15': F = .06; YW = 11.4
nen(SX, SY0, SY1); HX = 4.35; X0, X1 = -HX, HX; ZT = F + 3.35; dai = K_['dai']; dz = (dai[0], dai[1]) if dai else None
for s in (-1, 1): tuongSan(False, s * SX, SY0, 14.5, -s, 2.15, dz); hop(sorted((s * SX, s * (SX + .2))), (14.5, SY1), (-.1, 2.15), 'raoX', 0)
for s in (-1, 1): a, b = sorted((s * 2.95, s * SX)); tuongSan(True, SY0, a, b, 1, 2.15, dz)
hop((-SX, SX), (SY1, SY1 + .2), (-.1, 2.2), 'raoX', 0); hop((-2.9, 2.9), (SY0 - 2, SY0 - .02), (-.12, -.01), 'da', 0); hop((-60, 60), (SY0 - 8.5, SY0 - 1.8), (-.14, -.06), 'duong', 0)
for s in (-1, 1):   # trụ cổng ốp gạch, đèn lồng, cánh cổng mở
    a, b = sorted((s * 2.40, s * 2.95)); hop((a + .006, b - .006), (SY0 - .25, SY0 + .294), (-.1, 2.45), 'da', 0); app('cot', 2, SY0 + .30, a, b, 0, 2.45); app('cot', 0, s * 2.40, SY0 - .25, SY0 + .30, 0, 2.45); hop((a - .05, b + .05), (SY0 - .30, SY0 + .35), (2.45, 2.53), 'son', .012); hop((a - .02, b + .02), (SY0 - .27, SY0 + .32), (2.53, 2.58), 'xam', .006); denLong((a + b) / 2, SY0 + .02, 2.58); canhCong(s * 2.36, SY0 + .36, SY0 + 2.5)
# ---------- hoa văn sân ----------
def khung(cap, x, y0, y1, k=.002):   # cap: [(vùng, lùi vào)]
    for v, l in cap: san_(v, round(k, 3), -x + l, x - l, y0 + l, y1 - l); k += .001
if NHA == 'm10': khung([('khung', 0), ('san', .6), ('khung', 1.2), ('san', 1.8)], 3.0, 1.2, 8.4)
if NHA == 'm11':
    khung([('khung', 0), ('san', .6), ('khung', 1.2), ('san', 1.5)], 3.0, 1.2, 8.4)
    for x, y in ((0, 4.8 - .62), (0, 4.8 + .62), (-.62, 4.8), (.62, 4.8)): san_('tam', .007, x - .55, x + .55, y - .55, y + .55); MAT[-1][1] = 1.5   # bốn quả trám
if NHA == 'm12': khung([('khung', 0), ('san', .6), ('tam', 1.8)], 3.0, 1.2, 8.4)
if NHA == 'm13': khung([('khung', 0), ('san', .6), ('khung', 1.2), ('tam', 1.8)], 3.0, 1.2, 8.4)
if NHA == 'm14': khung([('khung', 0), ('san', .6), ('khung', 1.2), ('san', 1.8)], 3.0, 1.2, 8.4)
# m15: caro do nền sân tự vẽ (oCaro trong mat-tien-canh.js), đừng khai thêm tấm 'dam'
# ---------- nhà ----------
D = (*K_['D'], F, F + 2.75); W = K_['W'] and (*K_['W'][:2], F + K_['W'][2], F + K_['W'][3]); lo = [D] + ([W] if W else [])
if NHA != 'm15':
    tuong(X0, X1, -.05, ZT, YW, lo); zd = (F + dai[0], F + dai[1])
    op('tuong', 2, YW - .008, X0, X1, F, zd[0], lo); op('tuong', 2, YW - .0081, X0, X1, zd[1], ZT, lo); op('nhan', 2, YW - .013, X0, X1, *zd, lo)
    cua(*D, YW, 4, .5); W and cua(*W, YW, 2 if W[1] - W[0] > 1 else 1, .5, False, True, 8); phong(D[0] - .5, D[1] + .5, YW + .2, YW + 5.4, F, ZT - .3); W and phong(W[0] - .3, W[1] + .1, YW + .2, YW + 3.2, F, ZT - .3, 3)
    bac3(X0 - .05, X1 + .05, YW - .02, YW - 1.55, F, K_['n'], .32, 0, (1, 1))
    for s in (-1, 1):   # cột hai bên hiên
        a, b = sorted((s * HX, s * (HX - .42))); y0 = YW - 1.45; hop((a + .006, b - .006), (y0 + .006, YW + .1), (F, ZT), 'da', 0); v = {'m12': 'nhan', 'm13': 'tuong', 'm14': 'cotGo' if s < 0 else 'tuong'}.get(NHA, 'tuong'); v = 'cotNha' if v == 'cotGo' else v; v = 'nhan' if v == 'cotNha' else v
        app(v, 2, y0, a, b, F, ZT); app(v, 0, s * (HX - .42), y0, YW - .014, F, ZT); hop(sorted((s * HX, s * (HX - .2))), (YW + .1, 20), (-.05, ZT), 'tuong', 0)
    if NHA == 'm12': op('nhan', 2, YW - .0135, X0 + .43, X1 - .43, ZT - .42, ZT - .02)
    hop((X0, X1), (19.8, 20.0), (-.05, ZT), 'tuong', 0); hop((X0 + .2, X1 - .2), (YW + .1, 19.8), (F - .08, F - .02), 'da', 0)
    hop((X0 - .45, X1 + .45), (YW - 2.15, YW + .3), (ZT, ZT + .40), 'son', .012); hop((X0 - .50, X1 + .50), (YW - 2.2, YW + .3), (ZT + .40, ZT + .47), 'nau' if NHA == 'm14' else 'xam', .008); hop((X0 - .2, X1 + .2), (YW - 1.2, 20.1), (ZT + .45, ZT + .95), 'son', .012); hop((X0 - .25, X1 + .25), (YW - 1.25, 20.15), (ZT + .95, ZT + 1.01), 'nau' if NHA == 'm14' else 'xam', .008)
    xm = (D[0] + D[1]) / 2; hop((xm - .26, xm + .26), (YW - 1.05, YW - .65), (ZT - .09, ZT), 'den' if NHA != 'm14' else 'nau', .008); hop((xm - .23, xm + .23), (YW - 1.02, YW - .68), (ZT - .105, ZT - .03), 'denLong', .006); [denTran(x, YW - .95, ZT, .06) for x in (X0 + 1.0, X1 - 1.0)]
    for x in (D[0] - .55, D[1] + .55): den(x, YW - .013, F + 2.0)
else:   # nhà trắng hiện đại, cửa xếp mở rộng
    tuong(X0 - .6, X1 + .6, -.05, ZT, YW, (D,)); op('tuong', 2, YW - .008, X0 - .6, X1 + .6, F, ZT, (D,)); cua(D[0], D[1], D[2], D[3], YW, 4, 0); phong(D[0] - 1.6, D[1] + 1.6, YW + .2, YW + 6.4, F, ZT - .3)
    bac3(X0 - .6, X1 + .6, YW - .02, YW - 1.6, F, 1); [hop(sorted((s * 3.4, s * 3.9)), (YW - 1.5, YW), (F, ZT), 'son', .006) for s in (-1, 1)]; hop((X0 - 1.0, X1 + 1.0), (YW - 1.9, 20), (ZT, ZT + .75), 'son', .012); hop((X0 + 1, X1 - 1.6), (YW + .5, 20), (ZT + .75, ZT + 1.3), 'son', .012); [denTran(x, YW - .9, ZT, .07) for x in (-1.6, 0, 1.6)]
    for s in (-1, 1): hop(sorted((s * (HX + .4), s * (HX + .6))), (YW, 20), (-.05, ZT), 'tuong', 0)
    GX = 2.5   # ghế gỗ cong: sát bồn cây bên phải, không che caro giữa sân
    P = [(-1.25, .62), (-.9, .40), (-.45, .22), (0, .16), (.45, .20), (.9, .36), (1.25, .60)]; T = np.interp
    for i in range(46): u = -1.25 + 2.5 * i / 45; z = T(u, *zip(*P)); hop((GX + u - .013, GX + u + .013), (6.4, 7.25), (z, z + .026), 'may', .006)
    for y in (6.4, 6.82, 7.23): [hop((GX - 1.25 + i * .05, GX - 1.25 + i * .05 + .056), (y - .016, y + .016), (T(-1.225 + i * .05, *zip(*P)) - .035, T(-1.225 + i * .05, *zip(*P)) - .002), 'may', .003) for i in range(50)]
    for x in (GX - .35, GX + .35): hop((x - .02, x + .02), (6.45, 7.2), (.0, .15), 'may', .004)
# ---------- cây ----------
cayCo()
for s in (-1, 1):
    a, b = sorted((s * (SX - .02), s * (SX - (1.0 if NHA != 'm15' else 1.35)))); xf = s * (SX - .8)
    if NHA != 'm15': bon(a, b, 1.4, 8.2, .42, (('vienB', 'p' if s < 0 else 'g'), ('vienB', 't')) and (('chan', 'p' if s < 0 else 'g'), ('chan', 't')))
    else: hop((a, b), (.2, 9.6), (-.05, .02), 'soi', 0); hop(sorted((s * (SX - 1.35), s * (SX - 1.39))), (.2, 9.6), (-.05, .05), 'da', .006)
    z = .42 if NHA != 'm15' else .02
    for y, c, t in {'m10': ((3.0, 'sao', .62), (6.8, 'hoaHong', .62)), 'm11': ((2.8, 'sao', .62), (6.8, 'hoaHong', .55)), 'm12': ((2.6, 'sao', .66), (6.6, 'cauNho', .9)), 'm13': ((3.4, 'hoaVang', .66), (7.0, 'caoLa', .9)), 'm14': ((3.0, 'hoaHong', .66), (6.6, 'sao', .55)), 'm15': (((2.4, 'tre', .62), (4.6, 'tre', .62), (6.6, 'tre', .62), (8.4, 'tre', .6)) if s < 0 else ((6.4, 'sao', .72), (2.6, 'hoaVang', .55)))}[NHA]: dat(c, s * (SX - .5), y if s < 0 else y + .5, z, t)
    for y in np.arange(1.75, 8.0, .42): dat(R.choice(['trang', 'bui', 'lanY', 'huyetDu', 'duongXi', 'buiNhat', 'lanY']), s * (SX - R.uniform(.3, .55)), y, z, R.uniform(.55, .85)); dat(R.choice(['hoa_hong', 'hoa_cam', 'hoa_trang', 'hoa_cam', 'la_thap']), xf, y + .2, z, R.uniform(.75, 1.05))
    if NHA == 'm15': [dat('bong', s * (SX - 1.0), y, .0, t) for y, t in ((1.4, .8), (3.3, .62), (5.4, .75), (7.6, .6))]
    if NHA != 'm15':
        x = {'m13': (-1.05, 3.25), 'm14': (-1.2, 3.15)}.get(NHA, (-2.3, 2.3))[s > 0]; zz = chauTrang(x, YW - .75, F, .23, .52); dat('lanY', x, YW - .75, zz, .8); dat('lanY', x, YW - .75, zz, .62); dat('duongXi', x, YW - .75, zz, .38)
    for i in range(22): dat(R.choice(['xoai', 'sao', 'xoai', 'hoaVang', 'cau', 'hoaHong']), s * R.uniform(7.6, 13), -4 + i * 1.3, -.3, R.uniform(.8, 1.15))
rang(5, 25, 19.5); doSan(-3.85, -.7, 70, ((4.4, -.3, 1.15, 1), (3.7, -3.0, 1.1, 2), (-4.5, -2.9, 1.1, 1)), [(s * 4.15, y, 0) for s in (-1, 1) for y in (.9, 4.6, 8.0)] if NHA != 'm15' else ())
if NHA == 'm15':   # hiên: hai đèn tường, hai chậu cây cạnh cửa
    for x in (-2.75, 2.75):
        hop((x - .05, x + .05), (YW - .03, YW - .008), (F + 1.62, F + 2.12), 'den', .003); hop((x - .035, x + .035), (YW - .10, YW - .03), (F + 1.66, F + 2.08), 'denTruAm', .008); chauDep(x, YW - .55, .85, 3, F)
ket()
