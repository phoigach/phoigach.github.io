# Nhà vườn mái Thái, sân rộng (m16), dựng lại 27/12/2026: giữ dáng nhà của nha-vuon/canh.py, cây từng lá, trời, vật liệu của nha-mai-do/canh.py; thêm vùng ốp tường rào thấp hai bên cổng, vỉa hè, tường nhà.
# Dựng theo toạ độ cũ (0 = mặt tường trước nhà, sân ở y < 0) rồi dời cả cảnh để máy đứng ở gốc: VAO=1 đứng giữa sân, không có thì đứng ngoài cổng. Toạ độ app: x = 15 + X, z = 15,15 - Y
import os
os.environ.setdefault('DL', 'D:/pg-net/ren/m16n'); H_ = os.path.dirname(os.path.abspath(__file__)); DO_ = os.path.join(H_, '..', 'nha-mai-do', 'canh.py'); _f = __file__; __file__ = DO_; t_ = open(DO_, encoding='utf-8').read()
exec(compile(t_[:t_.index('# ---------- sân ----------')], DO_, 'exec')); __file__ = _f; cat2 = lambda a, b: t_[t_.index(a):t_.index(b)]
VAO = os.environ.get('VAO') == '1'; DY = 6.6 if VAO else 14.6
app0 = app
def app(*a, **k):
    app0(*a, **k); m = MAT[-1]
    for i in {0: (3, 4), 1: (5, 6), 2: (2,)}[m[1]]: m[i] = round(m[i] - DY, 4)
M['goX'] = go('goX', 0, (.20, .070, .026), (.36, .150, .060))
M['son'] = mat('son', (.86, .85, .82), .42, bump=.12, bs=70, bd=.0006, loang=.03); M['trang'] = M['son']; M['tuong'] = mat('tuongK', (.80, .74, .60), .8, bump=.3, bs=95, bd=.001, loang=.05); M['duong'] = mat('duong', (.20, .20, .20), .92, bump=.8, bs=60, bd=.004, loang=.18, ls=2)
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'nha-chung', 'nen-that.py'), encoding='utf-8').read())
v_ = open(os.path.join(H_, '..', 'nha-vuon', 'canh.py'), encoding='utf-8').read(); catv = lambda a, b: v_[v_.index(a):v_.index(b)]
F, ZE = .45, 3.80; NX, NY = 6.2, 9.0; SX, SY0, SY1 = 8.6, -11.2, 3.5; TX = 10.0; PX, PY = 2.35, -2.45
def latMat(*a, **k): pass   # gạch do app tự lát
nha_ = catv('# ---------- thân nhà ----------', '# ---------- tường rào, bồn hoa ----------'); q_ = nha_.index("hop((-NX, NX), (3.4, 3.5), (0, ZE), 'toi', 0)")
exec(nha_[:q_] + nha_[nha_.index('\n', q_):])   # bỏ hộp tối sau cửa sổ, thay bằng phòng sáng đèn
for n in M['kinh'].node_tree.nodes:   # kính trong hơn, thấy phòng sáng đèn bên trong
    if n.type == 'BSDF_TRANSPARENT': n.inputs[0].default_value = (.90, .93, .92, 1)
    if n.type == 'FRESNEL': n.inputs['IOR'].default_value = 1.5
exec(open(os.path.join(H_, '..', 'nha-chung', 'noi-that.py'), encoding='utf-8').read()); noiThat('S2', -6.0, -2.0, .38, F, 2.95, 2.7, None, '', -4.3); noiThat('S2', 2.0, 6.0, .38, F, 2.95, 2.7, None, '', 4.35)
# ---------- mặt ốp gạch của nhà ----------
for s in (-1, 1):
    a, b = sorted((s * (PX + .66), s * (NX + .1))); hop((a, b), (-.045, .01), (0, .438), 'da', 0); app('chan', 2, -.052, a, b, 0, .44); hop((a, b), (-.085, .01), (.44, .485), 'son', .008)
Z1_ = ZE - .2; W1, W2 = CS[0], CS[1]
app('tuong', 2, -.008, -NX, NX, F, Z1_, [(-NX, W1[0], .46, Z1_), (W1[1], -1.3, F, Z1_), (1.3, W2[0], F, Z1_), (W2[1], NX, .46, Z1_), (-1.3, 1.3, F + 2.65, Z1_)] + [(w0, w1, z0, z1) for w0, w1 in (W1, W2) for z0, z1 in ((.46, CZ[0]), (CZ[1], Z1_))])
for k, (r_, z) in enumerate(((.66, .15), (.33, .30), (0, F))):   # tam cấp ba bậc ôm ba phía
    x, y = PX + r_, PY - r_; hop((-x + .006, x - .006), (y + .006, .1), (-.05, z - .006), 'da', 0); app('bac', 2, y, -x, x, z - .15, z); app('bac', 1, z, -x, x, y, 0); [app('bac', 0, s * x, y, 0, z - .15, z) for s in (-1, 1)]
# ---------- sân, bồn hoa, tường rào ----------
GX, GR = 2.5, .60; YV = SY0 - GR
them('san', [(-SX, YV, 0), (SX, YV, 0), (SX, SY1, 0), (-SX, SY1, 0)], [(0, 1, 2, 3)], 'nenApp'); them('ngoai', [(-160, -160, -.14), (160, -160, -.14), (160, 160, -.14), (-160, 160, -.14)], [(0, 1, 2, 3)], 'co')
for s in (-1, 1):
    a, b = sorted((s * TX, s * (TX + .2))); hop((a, b), (YV + .1, SY1 + 8), (-.1, 2.05), 'tuong', 0); hop((a - .05, b + .05), (YV + .06, SY1 + 8), (2.05, 2.12), 'son', .012)
    for y in np.arange(SY0, 11, 3.3): hop((a - .05, b + .05), (y - .18, y + .18), (0, 2.22), 'tuong', .006); hop((a - .10, b + .10), (y - .23, y + .23), (2.22, 2.30), 'son', .012)
    hop(sorted((s * SX, s * (SX + .14))), (SY0, SY1 + 6), (-.05, .22), 'da', 0); app('chan', 0, s * (SX - .006), SY0, SY1, 0, .22); hop(sorted((s * (SX - .02), s * (SX + .16))), (SY0, SY1 + 6), (.22, .255), 'son', .008)
    n = 60; them('datBon', [(s * (SX + .13 + 1.28 * i), SY0 + j * 25 / n, .17 + .04 * math.sin(j * 1.3) * i * .5) for j in range(n + 1) for i in (0, 1)], [(2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2) for j in range(n)], 'dat')
    # trụ cổng ốp gạch
    x0, x1 = s * GX - GR / 2, s * GX + GR / 2; y0, y1 = YV, SY0; hop((x0 + .007, x1 - .007), (y0 + .007, y1 - .007), (-.05, 2.25), 'da', 0); app('cot', 2, y0, x0, x1, 0, 2.25); app('cot', 2, y1, x0, x1, 0, 2.25); app('cot', 0, x1 if s < 0 else x0, y0, y1, 0, 2.25)
    hop((x0 - .05, x1 + .05), (y0 - .05, y1 + .05), (2.25, 2.29), 'son', .01); hop((x0 - .10, x1 + .10), (y0 - .10, y1 + .10), (2.29, 2.38), 'son', .014); hop((x0 + .02, x1 - .02), (y0 + .02, y1 - .02), (2.38, 2.44), 'son', .02)
    tien('denTru', [(0, 0), (.08, 0), (.08, .02), (.04, .04), (.04, .06), (.09, .08), (.115, .13), (.115, .18), (.09, .23), (.04, .262), (0, .266)], 'su', (s * GX, (y0 + y1) / 2, 2.44), 48)
    # tường thấp hai bên cổng: hai mặt đều ốp gạch, song sắt đứng trên
    a, b = sorted((s * (GX + GR / 2), s * TX)); f0, f1 = SY0 - .40, SY0 - .20; hop((a, b), (f0 + .007, f1 - .007), (-.1, .70), 'da', 0); app('chan', 2, f0, a, b, 0, .70); app('chan', 2, f1, a, b, 0, .70); hop((a, b), (f0 - .035, f1 + .035), (.70, .76), 'son', .012); ym = (f0 + f1) / 2
    for z in (.90, 1.66): hop((a, b), (ym - .016, ym + .016), (z, z + .04), 'den', .003)
    n = round((b - a) / .12)
    for i in range(1, n): x = a + (b - a) * i / n; hop((x - .009, x + .009), (ym - .009, ym + .009), (.76, 1.80 + (.05 if i % 2 else 0)), 'den', 0); tien('mui', [(.016, 0), (.012, .03), (0, .07)], 'den', (x, ym, 1.80 + (.05 if i % 2 else 0)), 8)
hop((-26, 26), (YV - 3.6, YV - .004), (-.14, .024), 'da', 0); app('via', 1, .03, -11, 11, YV - 3.6, YV - .004); [hop(x, (YV - 3.6, YV), (-.1, .028), 'da', 0) for x in ((-26, -11.01), (11.01, 26))]; hop((-26, 26), (YV - 3.78, YV - 3.6), (-.14, .034), 'da', .012); hop((-70, 70), (YV - 12, YV - 3.78), (-.2, -.10), 'duong', 0)
# ---------- cây ----------
exec(cat2('def dat(ten', "K.cay('xoai'")); exec(cat2("K.cay('xoai'", '# cây lớn trong vườn')); exec(cat2("def chau(x, y", "for x, y in ((-3.55"))
M.setdefault('nhom', mat('nhom', (.035, .037, .042), .32, .6)); exec(open(os.path.join(H_, '..', 'nha-chung', 'cay-that.py'), encoding='utf-8').read())
for s in (-1, 1):
    for y, c, t in ((-9.8, 'hoaHong', .95), (-6.7, 'hoaVang', .95), (-3.2, 'hoaHong', 1.0), (.6, 'sao', .9)): dat(c, s * 9.3, y, .15, t)
    for y in np.arange(SY0 + .4, 3.4, .5): dat(R.choice(['trang', 'bui', 'lanY', 'huyetDu', 'duongXi', 'buiNhat', 'caoLa']), s * R.uniform(9.35, 9.7), y, .16, R.uniform(.6, .95)); dat(R.choice(['hoa_hong', 'hoa_trang', 'hoa_cam', 'la_thap', 'hoa_tim']), s * 8.93, y + .2, .16, R.uniform(.75, 1.05))
    for x, y, c in ((s * 5.55, -.75, 'vt'), (s * 3.45, -1.55, 'cau')):
        lon, d, r_, k = chau(x, y, .66, .52)
        if c == 'vt': n17['vantue'](lon, d, k * .82, 'c', dai=.85)
        else: dat('cauNho', x, y, .52, .72)
        phuChau(x, y, r_, k)
    for x in (4.0, 4.6, 5.0): dat(R.choice(['trang', 'bui', 'buiNhat']), s * x, -.42, 0, R.uniform(.6, .75))
    for i in range(26): dat(R.choice(['xoai', 'sao', 'xoai', 'hoaVang', 'cau', 'hoaHong']), s * R.uniform(11.6, 18), SY0 + .5 + i * 1.0, -.3, R.uniform(.85, 1.2))
    for y in np.arange(-22, 14, 1.2): dat(R.choice(['bui', 'caoLa', 'buiNhat', 'giay']), s * (10.9 + R.uniform(0, 1)), y if y > YV + 1 else YV + 1 + (y + 22) * .3, -.1, R.uniform(1.1, 1.9))
for i in range(40): dat(R.choice(['xoai', 'sao']), -16 + i * .82, 14 + R.uniform(0, 5), -.3, R.uniform(1.1, 1.5))
for i in range(70): dat(R.choice(['xoai', 'sao', 'xoai', 'hoaVang']), -42 + i * 1.2, YV - 15 - R.uniform(0, 7), -.3, R.uniform(1.0, 1.5))
for i in range(75): dat(R.choice(['bui', 'caoLa', 'buiNhat', 'giay']), -40 + i * 1.08, YV - 13.4 - R.uniform(0, 1), -.2, R.uniform(1.6, 2.6))
for s in (-1, 1):
    for i in range(44): dat(R.choice(['xoai', 'sao']), s * R.uniform(20, 30), -32 + i * 1.15, -.3, R.uniform(1.1, 1.6))
    for i in range(26): dat(R.choice(['bui', 'caoLa', 'buiNhat']), s * R.uniform(18, 20), -30 + i * 1.9, -.2, R.uniform(2.2, 3.2))
V_ = [((-24, -TX - .3), (YV - .2, 12)), ((TX + .3, 24), (YV - .2, 12))]
for i in range(n_(8000)): a, b = V_[i % 2]; dat(f'co{i % 3}', R.uniform(*a), R.uniform(*b), -.13, R.uniform(1.0, 1.9))
# ---------- đồ sân, đèn, hè phố (28/12/2026) ----------
if THAT:
    doSan(-5.7, -5.4, 20, ((-7.9, -7.6, 1.2, 1), (7.8, -8.4, 1.25, 2), (7.7, -3.6, 1.1, 1), (-7.8, -2.6, 1.1, 2)), [(s * 8.35, y, 0) for s in (-1, 1) for y in (-10, -7, -4, -1)])
    [rao_(False, s * TX, SY0, SY1, -s, 2.05, .25, 6) for s in (-1, 1)]
    monPH('street_lamp_01', -6.6, YV - 3.2, .024, 1.1, -90); monPH('street_lamp_01', 6.6, YV - 3.2, .024, 1.1, -90); gheDa(6.1, YV - .6)
    for y in (-6.6, -4.4):   # hai ghế gỗ chân đá sát bồn hoa bên phải trong sân
        [hop((7.0, 7.42), (y + a * .61 - .09, y + a * .61 + .09), (0, .40), 'da', .01) for a in (-1, 1)]; [hop((6.98 + i * .094, 6.98 + i * .094 + .084), (y - .85, y + .85), (.40, .445), 'goX', .006) for i in range(5)]
    for x, t, k in ((-3.6, 1.2, 1), (3.6, 1.2, 1), (-8.4, 1.1, 2), (8.6, 1.1, 2)): chauDep(x, YV - .55, t, k, .024)
# ---------- dời cảnh về gốc máy, trời, nắng ----------
for o in list(S.objects):
    if o.parent is None: o.location.y += DY
exec(cat2('w = bpy.data.worlds.new', 'import json; json.dump'))
import json; json.dump(MAT, open(f'{DL}/mat{"-vao" if VAO else ""}.json', 'w')); print('MAT', len(MAT)); print('XONGCANH', len(bpy.data.objects), flush=True)
