# Nhà cấp 4 mái Thái, cột đá nâu (m04), dựng mới 27/12/2026 thay ảnh ghép bị kéo nhoè. Mét, máy ở (-2.15, 0, 1.5) (chạy với MX=-2.15 để đứng giữa hai cột), nhìn +Y. Toạ độ app: x = 15 + X, z = 15,15 - Y.
# Vật liệu, cây từng lá: nha-mai-do/canh.py; mái bốn dốc: nha-rao-trang/canh.py
import os
os.environ.setdefault('DL', 'D:/pg-net/ren/m04'); H_ = os.path.dirname(os.path.abspath(__file__)); DO_ = os.path.join(H_, '..', 'nha-mai-do', 'canh.py'); _f = __file__; __file__ = DO_; t_ = open(DO_, encoding='utf-8').read()
exec(compile(t_[:t_.index('# ---------- sân ----------')].replace("ngoi=ngoi('ngoi', (.200, .036, .026))", "ngoi=ngoi('ngoi', (.050, .054, .062))"), DO_, 'exec')); __file__ = _f; cat2 = lambda a, b: t_[t_.index(a):t_.index(b)]
x_ = open(os.path.join(H_, '..', 'nha-rao-trang', 'canh.py'), encoding='utf-8').read()
M['son'] = mat('son', (.86, .85, .82), .40, bump=.12, bs=70, bd=.0006, loang=.03); M['trang'] = M['son']; M['nhom'] = mat('nhom', (.035, .037, .042), .32, .6); M['duong'] = mat('duong', (.20, .20, .20), .92, bump=.8, bs=60, bd=.004, loang=.18, ls=2); M['raoX'] = mat('raoX', (.74, .72, .68), .82, bump=.4, bs=80, bd=.0014, loang=.07)
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'nha-chung', 'nen-that.py'), encoding='utf-8').read())
M['goX'] = go('goX', 0, (.20, .070, .026), (.36, .150, .060)); M['goZ'] = go('goZ', 2, (.19, .040, .014), (.33, .085, .032))
def sang_(ten, c, e): m = bpy.data.materials.new(ten); m.use_nodes = True; b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Emission Color'].default_value = (*c, 1); b.inputs['Emission Strength'].default_value = e; b.inputs['Roughness'].default_value = .5; M[ten] = m
sang_('denAm', (1, .84, .60), 2.2)
# phòng khách sáng đèn sau kính, kính trong: lấy ở nha-chung/chung.py (28/12/2026)
c_ = open(os.path.join(H_, '..', 'nha-chung', 'chung.py'), encoding='utf-8').read(); exec(c_[c_.index("sang_('denTran'") if "\nsang_('denTran'" in c_ else c_.index("sang_('denAm'"):c_.index('def che(')]); exec(c_[c_.index('def denTran('):c_.index('def rem(')]); exec(c_[c_.index('def sofa('):c_.index('def lanCan(')])
M['vai'] = mat('vai', (.66, .63, .57), .95, bump=.5, bs=300, bd=.0008); M['vaiSam'] = mat('vaiSam', (.16, .19, .22), .95, bump=.5, bs=300, bd=.0008); M['sanNha'] = mat('sanNha', (.62, .59, .54), .12)
# ---------- sân, tường rào ----------
SX, SY0, SY1, F, HT = 9.0, -7.0, 21.5, .45, 1.95
them('san', [(-SX, SY0, 0), (SX, SY0, 0), (SX, SY1, 0), (-SX, SY1, 0)], [(0, 1, 2, 3)], 'nenApp'); them('ngoai', [(-160, -160, -.12), (160, -160, -.12), (160, 160, -.12), (-160, 160, -.12)], [(0, 1, 2, 3)], 'co'); hop((-60, 60), (SY0 - 7.5, SY0 - 1.8), (-.14, -.06), 'duong', 0); hop((-2.6, 2.6), (SY0 - 2, SY0 - .1), (-.12, -.01), 'da', 0)
def tuongRao(ngang, k, a0, a1, h):   # h: +-1 phía sân
    P = lambda t0, t1, d0, d1, z, m, b=0: hop((t0, t1), sorted((k + h * d0, k + h * d1)), z, m, b) if ngang else hop(sorted((k + h * d0, k + h * d1)), (t0, t1), z, m, b)
    P(a0, a1, -.2, -.012, (-.1, HT), 'raoX'); P(a0, a1, -.008, -.002, (-.1, .60), 'da'); app('chan', 2 if ngang else 0, k, a0, a1, 0, .60); P(a0, a1, -.05, .035, (.60, .645), 'son', .006); P(a0, a1, -.25, .05, (HT, HT + .07), 'son', .012); n = max(1, round((a1 - a0) / 3.1))
    for i in range(n + 1): t = a0 + (a1 - a0) * i / n; P(max(a0, t - .17), min(a1, t + .17), -.02, .05, (.645, HT), 'raoX', .008); P(max(a0, t - .22), min(a1, t + .22), -.25, .09, (HT + .07, HT + .13), 'son', .01)
tuongRao(False, -SX, SY0, SY1, 1); tuongRao(False, SX, SY0, SY1, -1); tuongRao(True, SY0, -SX, -2.5, 1); tuongRao(True, SY0, 2.5, SX, 1); tuongRao(True, SY1, -SX, SX, -1)
for s in (-1, 1):   # cổng sắt hai cánh sau lưng
    for z in (.12, .95, 1.80): hop(sorted((s * 2.46, s * .03)), (SY0 - .12, SY0 - .08), (z, z + .05), 'den', .004)
    for i in range(20): x = s * (.07 + i * .125); hop((x - .011, x + .011), (SY0 - .111, SY0 - .089), (.08, 1.95), 'den', 0)
# ---------- nhà: hiên hai cột đá bên trái, cửa sổ lớn bên phải ----------
XP, YW, CX, CY, P2 = -2.15, 11.3, 2.25, 9.05, .30; X0, X1 = XP - 2.75, 5.35; ZT = F + 3.45; SB, HB, DB = 3, F / 3, .34; BX = 3.0; YH = CY - P2 - .28; YB = YH - 2 * DB
hop((XP - BX + .006, XP + BX - .006), (YH + .006, YW + .1), (-.05, F - .006), 'da', 0)
for i in range(SB):
    y, z = YB + i * DB, (i + 1) * HB; e = (SB - 1 - i) * .0; app('bac', 2, y, XP - BX - e, XP + BX + e, z - HB, z)
    if i < SB - 1: hop((XP - BX + .006, XP + BX - .006), (y + .006, y + DB + .02), (-.05, z - .006), 'da', 0); app('bac', 1, z, XP - BX, XP + BX, y, y + DB)
for i in range(SB): [hop((XP - BX + .05, XP + BX - .05), (YB + i * DB + .035 + k * .022, YB + i * DB + .047 + k * .022), ((i + 1) * HB - .004, (i + 1) * HB + .0025), 'den', 0) for k in (0, 1)]  # hai nẹp chống trượt mỗi bậc
app('bac', 1, F, XP - BX, XP + BX, YH, YW - .02); [app('bac', 0, XP + s * BX, YH, YW - .02, 0, F) for s in (-1, 1) if s > 0 or XP - BX > 0]
for s in (-1, 1):
    x = XP + s * CX; hop((x - P2 + .006, x + P2 - .006), (CY - P2 + .006, CY + P2 - .006), (F, ZT - .42), 'da', 0); app('cot', 2, CY - P2, x - P2, x + P2, F, ZT - .74); app('cot', 0, x + (P2 if x < 0 else -P2), CY - P2, CY + P2, F, ZT - .74)
    for d, z0, z1 in ((.02, -.74, -.70), (.055, -.70, -.60), (.035, -.60, -.56)): hop((x - P2 - d, x + P2 + d), (CY - P2 - d, CY + P2 + d), (ZT + z0, ZT + z1), 'son', .008)
    hop((x - P2 + .05, x + P2 - .05), (CY - P2 + .05, CY + P2 - .05), (ZT - .56, ZT), 'son', .006); hop((x - P2 - .012, x + P2 + .012), (CY - P2 - .012, CY + P2 + .012), (F, F + .10), 'son', .006)
    hop((x - .06, x + .06), (CY - P2 - .10, CY - P2), (F + 1.85, F + 2.13), 'den', .012); hop((x - .045, x + .045), (CY - P2 - .085, CY - P2 - .015), (F + 2.128, F + 2.135), 'denAm', 0); hop((x - .045, x + .045), (CY - P2 - .085, CY - P2 - .015), (F + 1.843, F + 1.852), 'denAm', 0)
for a, b in ((XP - CX - .2, XP + CX + .2),): hop((a, b), (CY - .17, CY + .17), (ZT - .30, ZT), 'son', .006)
for s in (-1, 1): hop((XP + s * CX - .17, XP + s * CX + .17), (CY, YW), (ZT - .30, ZT), 'son', .006)
for i in range(17): y = CY + .18 + i * .124; hop((XP - CX + .18, XP + CX - .18), (y, y + .117), (ZT - .16, ZT - .135), 'goX', .003)   # trần hiên gỗ
hop((XP - .30, XP + .30), (CY + .9, CY + 1.2), (ZT - .26, ZT - .15), 'nhom', .01); hop((XP - .27, XP + .27), (CY + .93, CY + 1.17), (ZT - .275, ZT - .255), 'denAm', .004)
for x in (XP - 1.5, XP + 1.5): tien('denHien', [(0, 0), (.045, 0), (.055, .014), (0, .014)], 'denAm', (x, CY + 1.05, ZT - .175), 24)
# tường: chân ốp đá, trên ốp gạch, hai đường chỉ
D0, D1, ZD = XP - 1.42, XP + 1.42, F + 2.72; W0, W1, Z0, Z1 = 1.55, 4.25, F + .42, F + 2.72; ZC = F + .66
t = hop((X0, X1), (YW, YW + .2), (-.05, ZT), 'tuong', 0); khoet(t, (D0, D1), (YW - .3, YW + .5), (F - .02, ZD)); khoet(t, (W0, W1), (YW - .3, YW + .5), (Z0, Z1))
app('nhan', 2, YW - .012, X0, X1, 0, ZC, [(X0, D0, 0, ZC), (D1, W0, 0, ZC), (W1, X1, 0, ZC), (W0, W1, 0, Z0)]); hop((X0, D0 - .1), (YW - .008, YW), (0, ZC), 'da', 0); hop((D1 + .1, W0), (YW - .008, YW), (0, ZC), 'da', 0); hop((W0, X1), (YW - .008, YW), (0, Z0), 'da', 0)
app('tuong', 2, YW - .008, X0, X1, ZC + .05, ZT - .12, [(X0, D0, ZC + .05, ZT - .12), (D1, W0, ZC + .05, ZT - .12), (W1, X1, ZC + .05, ZT - .12), (D0, D1, ZD, ZT - .12), (W0, W1, Z1, ZT - .12)])
for a, b in ((X0, D0 - .1), (D1 + .1, W0 - .06), (W1 + .06, X1)): hop((a, b), (YW - .035, YW), (ZC, ZC + .05), 'son', .006)
for x, s in ((X0, 1), (X1, -1)): hop(sorted((x, x + s * .2)), (YW + .01, 20.0), (0, ZT), 'tuong', 0)
exec(open(os.path.join(H_, '..', 'nha-chung', 'noi-that.py'), encoding='utf-8').read()); noiThat('D', X0 + .35, .62, YW + .16, F, 2.95, 6.0, None, '', XP); noiThat('S2', .78, X1 - .35, YW + .16, F, 2.95, 3.6, None, '', 2.9); hop((X0, X1), (19.9, 20.1), (0, ZT), 'tuong', 0); hop((X0 + .2, X1 - .2), (YW + .2, 19.9), (F - .1, F - .02), 'goX', 0)
# cửa gỗ: hai cánh pano, hai ô kính hông, ô kính trên
y = YW + .03; TZ = F + 2.14
for p, q in (((D0, D0 + .10), (F, ZD)), ((D1 - .10, D1), (F, ZD)), ((D0, D1), (ZD - .10, ZD)), ((D0, D1), (TZ, TZ + .09)), ((D0 + .52, D0 + .60), (F, ZD)), ((D1 - .60, D1 - .52), (F, ZD))): hop(p, (y - .07, y + .10), q, 'goZ', .006)
for a, b in ((D0 + .10, D0 + .52), (D1 - .52, D1 - .10)):
    for p, q in (((a, a + .09), (F + .02, TZ)), ((b - .09, b), (F + .02, TZ)), ((a, b), (F + .02, F + .20)), ((a, b), (TZ - .11, TZ))): hop(p, (y - .02, y + .05), q, 'goZ', .006)
    hop((a + .08, b - .08), (y + .01, y + .018), (F + .18, TZ - .1), 'kinh', 0)
for a, b in ((D0 + .10, D0 + .52), (D0 + .60, D1 - .60), (D1 - .52, D1 - .10)): hop((a, b), (y + .01, y + .018), (TZ + .08, ZD - .09), 'kinh', 0)
LW = (D1 - D0 - 1.2) / 2
for i in range(2):
    a = D0 + .60 + i * LW; hop((a + .003, a + LW - .003), (y, y + .05), (F + .01, TZ), 'goZ', .004)
    for z0, z1 in ((.16, .74), (.90, 1.98)):
        for (p, q), (u, v) in (((a + .11, a + .15), (z0, z1)), ((a + LW - .15, a + LW - .11), (z0, z1)), ((a + .11, a + LW - .11), (z0, z0 + .04)), ((a + .11, a + LW - .11), (z1 - .04, z1))): hop((p, q), (y - .022, y + .01), (F + u, F + v), 'goZ', .010)
        hop((a + .20, a + LW - .20), (y - .016, y + .01), (F + z0 + .09, F + z1 - .09), 'goZ', .014)
hop((XP + .05, XP + .10), (y - .012, y), (F + .92, F + 1.22), 'dong', .008); tien('tayCua', [(0, -.07), (.011, -.07), (.011, .07), (0, .07)], 'dong', (XP + .075, y - .05, F + 1.10), 16)
# cửa sổ nhôm đen bốn cánh, rèm trắng
y = YW + .05
for p, q in (((W0, W0 + .07), (Z0, Z1)), ((W1 - .07, W1), (Z0, Z1)), ((W0, W1), (Z0, Z0 + .07)), ((W0, W1), (Z1 - .07, Z1)), ((W0, W1), (Z1 - .56, Z1 - .49))): hop(p, (y - .06, y + .07), q, 'nhom', .004)
for i in range(4):
    a = W0 + .05 + i * (W1 - W0 - .1) / 4; b = a + (W1 - W0 - .1) / 4
    for p, q in (((a, a + .055), (Z0 + .05, Z1 - .55)), ((b - .055, b), (Z0 + .05, Z1 - .55)), ((a, b), (Z0 + .05, Z0 + .13)), ((a, b), (Z1 - .62, Z1 - .55))): hop(p, (y - .025, y + .03), q, 'nhom', .004)
hop((W0 + .05, W1 - .05), (y + .002, y + .010), (Z0 + .04, Z1 - .04), 'kinh', 0)
for p, q in ((W0 - .02, W0 + .62), (W1 - .62, W1 + .02)): k = 70; V = [(p + (q - p) * i / k, y + .30 + .034 * math.sin(i * .74) + .012 * math.sin(i * 1.9), zz) for i in range(k + 1) for zz in (Z0 - .1, Z1 + .1)]; them('rem', V, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(k)], 'rem', True)
hop((W0 - .07, W1 + .07), (YW - .07, YW + .05), (Z0 - .06, Z0), 'son', .01)
# ---------- mái ngói ----------
exec(x_[x_.index('TH = math.tan(math.radians(33))'):x_.index("mai4('chinh'")])
mai4('chinh', X0 - .55, X1 + .75, YW - .80, 20.6, ZT + .12); mai4('hien', XP - CX - .95, XP + CX + .95, CY - .95, 17.9, ZT + .121, False, 14.5)
hop((XP + CX + .4, X1 + .2), (YW - .06, YW), (ZT - .16, ZT - .02), 'goX', .006)
for x in (1.1, 2.6, 4.1): tien('denDiem', [(0, 0), (.05, 0), (.055, .012), (0, .012)], 'denAm', (x, YW - .42, ZT - .115), 24)
# ---------- bồn hoa trước cửa sổ, cây ----------
exec(cat2('def dat(ten', "K.cay('xoai'")); exec(cat2("K.cay('xoai'", '# cây lớn trong vườn')); exec(cat2("def chau(x, y", "for x, y in ((-3.55"))
def bon(x0, x1, y0, y1, h, mat_truoc):
    hop((x0, x1), (y0, y1), (-.05, h - .006), 'da', 0); hop((x0 + .10, x1 - .10), (y0 + .10, y1 - .10), (h - .05, h + .012), 'dat', 0)
    for p, q in (((x0 - .02, x1 + .02), (y0 - .02, y0 + .11)), ((x0 - .02, x0 + .11), (y0, y1)), ((x1 - .11, x1 + .02), (y0, y1))): hop(p, q, (h, h + .04), 'son', .008)
    for f in mat_truoc: app('chan', *f)
BY = YW - 1.15; bon(XP + BX + .05, X1 + .1, BY, YW - .06, .38, ((2, BY - .006, XP + BX + .05, X1 + .1, 0, .38),))
for x in np.arange(XP + BX + .35, X1 - .1, .36): dat(R.choice(['trang', 'lanY', 'bui', 'trang', 'huyetDu']), x, YW - .45, .38, R.uniform(.42, .58)); dat(R.choice(['hoa_cam', 'hoa_hong', 'hoa_cam', 'la_thap']), x + .1, YW - .88, .38, R.uniform(.7, .95))
def chauTrang(x, y, z, r=.27, h=.62): tien('chauTrang', [(0, 0), (r * .70, 0), (r * .74, .01), (r * .86, h * .5), (r, h - .02), (r, h), (r - .025, h), (r - .035, h - .06), (0, h - .06)], 'su', (x, y, z), 64); tien('datChau', [(r - .03, h - .055), (0, h - .04)], 'dat', (x, y, z), 32); return z + h - .05
for x in (XP - CX, XP + CX): z = chauTrang(x, YB - .38, 0, .25, .56); dat('lanY', x, YB - .38, z, .82); dat('lanY', x, YB - .38, z, .7); dat('duongXi', x, YB - .38, z, .45)
for s in (-1, 1):
    x0, x1 = sorted((s * (SX - .02), s * (SX - 1.15))); xf = s * (SX - 1.15); bon(x0, x1, -5.6, 20.0, .36, ((0, xf - s * .006, -5.6, 20.0, 0, .36), (2, -5.606, x0, x1, 0, .36)))
    for y, c, t in ((-3.8, 'sao', .8), (2.0, 'hoaHong', .85), (6.6, 'sao', .85), (11.9, 'hoaVang', .9)): dat(c, s * (SX - .55), y, .36, t)
    for y in np.arange(-5.2, 19.7, .5): dat(R.choice(['trang', 'bui', 'lanY', 'huyetDu', 'duongXi', 'buiNhat']), s * (SX - R.uniform(.35, .6)), y, .36, R.uniform(.55, .8)); dat(R.choice(['hoa_hong', 'hoa_trang', 'hoa_cam', 'la_thap']), s * (SX - .93), y + .2, .36, R.uniform(.7, 1.0))
    for i in range(24): dat(R.choice(['xoai', 'sao', 'xoai', 'hoaVang', 'cau', 'hoaHong']), s * R.uniform(11, 17), -9 + i * 1.25, -.3, R.uniform(.85, 1.2))
RAO = [(False, -SX, SY0, SY1, 1, HT, .6, round((SY1 - SY0) / 3.1)), (False, SX, SY0, SY1, -1, HT, .6, round((SY1 - SY0) / 3.1)), (True, SY0, -SX, -2.5, 1, HT, .6, 2), (True, SY0, 2.5, SX, 1, HT, .6, 2)]
exec(compile(open(os.path.join(H_, '..', 'nha-chung', 'cay-that.py'), encoding='utf-8').read(), 'cay-that.py', 'exec')); doSan(5.4, -2.7, 25, ((-3.0, -6.2, 1.15, 1), (3.0, -6.2, 1.15, 1), (7.0, -5.2, 1.2, 2), (-6.9, -5.9, 1.1, 1)), [(s * 7.55, y, 0) for s in (-1, 1) for y in (-3.2, .8, 4.8, 8.2)])
for i in range(84): g = 6.2832 * i / 84; r_ = 26 + R.uniform(-2, 6); x, y = math.sin(g) * r_, 5 + math.cos(g) * r_; dat(R.choice(['xoai', 'sao']), x, y, -.3, R.uniform(1.1, 1.6))
for i in range(90): g = 6.2832 * i / 90; r_ = 20.5 + R.uniform(-.5, 1.5); x, y = math.sin(g) * r_, 5 + math.cos(g) * r_; dat(R.choice(['bui', 'caoLa', 'buiNhat']), x, y, -.2, R.uniform(1.9, 3.1))
# ---------- trời, nắng ----------
exec(cat2('w = bpy.data.worlds.new', 'import json; json.dump'))
import json; json.dump(MAT, open(f'{DL}/mat.json', 'w')); print('MAT', len(MAT)); print('XONGCANH', len(bpy.data.objects), flush=True)
