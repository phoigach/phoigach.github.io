# Năm nhà phố (m01, m02, m06, m08, m09), dựng mới 27/12/2026 thay ảnh ghép. NHA=<mã>. Đồ nghề: nha-chung/chung.py. Máy đứng dưới đường (0, 0, 1.5), nhìn +Y vào nhà.
import os
NHA = os.environ.get('NHA', 'm01'); DL_ = f'D:/pg-net/ren/{NHA}'; H_ = os.path.dirname(os.path.abspath(__file__)); exec(open(os.path.join(H_, '..', 'nha-chung', 'chung.py'), encoding='utf-8').read())
YV, YW, YD, YK = 5.6, 15.0, -3.2, -13.6   # hàng cây trên sân, mặt trước nhà, bó vỉa sau lưng người xem (đứng trên sân gạch, thấy gạch tới sát chân), bó vỉa bên kia đường
M['kem2'] = mat('kem2', (.78, .74, .66), .8, bump=.25, bs=90, bd=.001, loang=.06); M['xanhNhat'] = mat('xanhNhat', (.62, .68, .70), .8, bump=.25, bs=90, bd=.001, loang=.06); M['cuon'] = mat('cuon', (.52, .54, .56), .42, .4); M['lam'] = mat('lam', (.055, .06, .068), .45, .3)
def duong_():   # sân, vỉa hè lát gạch, bó vỉa, mặt đường nhựa, vỉa hè bên kia và rặng cây công viên
    them('ngoai', [(-160, -160, -.30), (160, -160, -.30), (160, 160, -.30), (-160, 160, -.30)], [(0, 1, 2, 3)], 'co'); hop((-60, 60), (YK, YD - .16), (-.30, -.155), 'duong', 0); hop((-60, 60), (YK - .2, YK), (-.3, .0), 'da', .012); hop((-60, 60), (YK - 3.5, YK - .2), (-.3, -.01), 'heX', 0)
    [hop((i * 1.0 + .004, i * 1.0 + .996), (YD - .16, YD), (-.3, .0), 'da', .012) for i in range(-60, 60)]
    ym = (YK + YD) / 2; [hop((i * 4 - .9, i * 4 + .9), (ym - .06, ym + .06), (-.156, -.1535), 'son', 0) for i in range(-14, 15)]; napCong(3.4, ym + 1.9, -.155); napCong(-11, ym - 1.6, -.155); yk = YK - 3.5
    hop((-60, 60), (yk - .4, yk), (-.1, .42), 'raoX', .01); hop((-60, 60), (yk - .45, yk + .05), (.42, .50), 'son', .01)
    for i in range(24): dat(R.choice(['sao', 'hoaVang', 'hoaHong', 'xoai']), -46 + i * 4 + R.uniform(-.8, .8), yk - 2.9 + R.uniform(-1, 1), -.2, R.uniform(.9, 1.25))
    for i in range(60): dat(R.choice(['xoai', 'sao']), -56 + i * 1.9, yk - 9.5 + R.uniform(-3, 2), -.3, R.uniform(1.1, 1.6))
    for i in range(110): dat(R.choice(['bui', 'buiNhat', 'trang', 'giay', 'caoLa']), -52 + i * .95, yk - 1.3 + R.uniform(-.3, .3), .1, R.uniform(.9, 1.5))
    for i in range(80): dat(R.choice(['bui', 'caoLa', 'buiNhat']), -52 + i * 1.3, yk - 5.7 + R.uniform(-.6, .6), -.2, R.uniform(1.8, 2.8))
def via(XL, XR): hop((XL - 5.5, XR + 5.5), (YD, YW + 1.5), (-.3, -.006), 'da', 0); them('san', [(XL - 5.5, YD, 0), (XR + 5.5, YD, 0), (XR + 5.5, YW + .02, 0), (XL - 5.5, YW + .02, 0)], [(0, 1, 2, 3)], 'nenApp'); NHA == 'm06' and app('via', 1, .003, XL - 5.5, XR + 5.5, YD, YD + 2.4); [hop(p, (YD, YW + 1.5), (-.3, -.002), 'heX', 0) for p in ((-60, XL - 5.5), (XR + 5.5, 60))]; [hop((x - .10, x + .10), (YD + i * 1.0 + .003, YD + i * 1.0 + .997), (-.05, .006), 'da', .004) for x in (XL - 5.5, XR + 5.5) for i in range(int(YW - YD))]   # viền đá chỗ sân gạch gặp vỉa hè nhà bên
def bao(x0, x1, z, m='son', y0=YW, sau=14): [hop(p, (y0, YW + sau), (-.1, z), m, .004) for p in ((x0, x0 + .2), (x1 - .2, x1))]; hop((x0, x1), (YW + sau, YW + sau + .2), (-.1, z), m, 0); hop((x0, x1), (y0 + 1.6, YW + sau), (z - .2, z), 'da', 0)
def tran(x0, x1, y0, y1, z, m='goX', den_=3):   # trần hiên, z = mặt dưới
    if m == 'goX': n = max(1, round((y1 - y0) / .12)); [hop((x0, x1), (y0 + i * (y1 - y0) / n, y0 + (i + 1) * (y1 - y0) / n - .006), (z, z + .025), 'goX', .003) for i in range(n)]; hop((x0, x1), (y0, y1), (z + .025, z + .03), 'toi', 0)
    else: hop((x0, x1), (y0, y1), (z, z + .03), m, 0)
    for i in range(den_): denTran(x0 + (x1 - x0) * (i + .5) / den_, (y0 + y1) / 2, z + .002, .06)
def lau(x0, x1, z0, z1, D, vT, vB=None, hp=.30, day=1.25, kinh=True, n=4, tm='goX', duoi=.32, yF=YW, ben=None, mB='son'):   # một tầng lầu có ban công: D = (x0, x1) cửa
    yB = yF + day; lo = (D[0], D[1], z0, z0 + 2.65); hop((x0, x1), (yF + .10, yB + .2), (z0 - .22, z0), 'da', 0)
    hop((x0, x1), (yF + .008, yF + .14), (z0 - duoi, z0 + hp), 'da' if vB else mB, 0 if vB else .006); vB and op(vB, 2, yF, x0, x1, z0 - duoi, z0 + hp); hop((x0 - .01, x1 + .01), (yF - .012, yF + .15), (z0 + hp, z0 + hp + .025), 'son', .004)
    if kinh: lanCan(x0 + .03, x1 - .03, yF + .07, z0 + hp + .025, 1.05 - hp)
    tuong(x0, x1, z0, z1 - .22, yB, (lo,)); op(vT, 2, yB - .010, x0, x1, z0, z1 - .25, (lo,)); cua(*lo, yB, n, .45); phong(x0 + .2, x1 - .2, yB + .2, yB + 4.2, z0, z1 - .3, 2); tran(x0, x1, yF + .14, yB, z1 - .25, tm)
def tret(x0, x1, z0, z1, D, vT, y, n=4, tm='son', yF=YW, nha=True, go_=False):   # tầng trệt
    lo = (D[0], D[1], z0, z0 + 2.75); tuong(x0, x1, -.1, z1, y, (lo,)); op(vT, 2, y - .010, x0, x1, 0, z1 - .30, (lo,)); phong(x0 + .2, x1 - .2, y + .2, y + 5.4, z0, z1 - .3, nha); tran(x0, x1, yF + .1, y, z1 - .29, tm)
    if not go_: cua(*lo, y, n, .5)
    else:
        q = (D[0] + D[1]) / 2; cua(D[0], q - .92, lo[2], lo[3], y, 1, 0, False); cua(q + .92, D[1], lo[2], lo[3], y, 1, 0, False)
        for s in (-1, 1): hop(sorted((q + s * .92, q + s * .006)), (y + .02, y + .08), (z0 + .02, lo[3] - .01), 'goZ', .006); hop((q + s * .10 - .018, q + s * .10 + .018), (y - .05, y - .02), (z0 + .55, z0 + 1.95), 'den', .008); [hop((q + s * .10 - .012, q + s * .10 + .012), (y - .03, y + .03), (z0 + z, z0 + z + .03), 'den', 0) for z in (.65, 1.80)]; [hop(sorted((q + s * (.92 - i * .152), q + s * (.92 - i * .152 - .145))), (y + .008, y + .024), (z0 + .04, lo[3] - .03), 'goZ', .004) for i in range(6)]
def nan(x0, x1, y0, y1, z0, z1, n, m='lam', doc=True, day=.05): [hop((x - day / 2, x + day / 2), (y0, y1), (z0, z1), m, .004) for x in np.linspace(x0, x1, n)] if doc else [hop((x0, x1), (y0, y1), (z - day / 2, z + day / 2), m, .004) for z in np.linspace(z0, z1, n)]
def thac(x, y, z, n=9, r=.32):   # cây rủ mép ban công: từng sợi dây leo buông xuống
    for i in range(n * 2):
        a, d, L = x + R.uniform(-r, r), y + R.uniform(-.05, .06), R.uniform(.25, .95) * (1 - .3 * abs(i % 5 - 2) / 2); k = max(3, int(L / .085)); w = R.uniform(-.06, .06)
        for q in range(k): o = dat('buiNhat' if i % 3 else 'bui', a + w * q / k + R.uniform(-.015, .015), d - .05 * math.sin(min(1, q / 3) * 1.57), z + .02 - q * .085, R.uniform(.13, .20) * (1 - .35 * q / k)); o.rotation_euler = (R.uniform(1.6, 2.6), R.uniform(-.4, .4), R.uniform(-.8, .8))
def hangXom(x0, x1, y, zs, m, k):   # nhà hàng xóm sơn trơn: cửa cuốn, cửa sổ, ban công sắt
    bao(x0, x1, zs[-1] + .5, m, y); w = x1 - x0; tuong(x0 + .19, x1 - .19, -.1, zs[0], y + .3, ((x0 + .5, x1 - .5, 0, 2.7),), m)
    if k % 2: [hop((x0 + .5, x1 - .5), (y + .40, y + .43), (.02 + i * .1, .115 + i * .1), 'cuon', .008) for i in range(27)]
    else: cua(x0 + .5, x1 - .5, 0, 2.7, y + .3, 4, .5); phong(x0 + .3, x1 - .3, y + .5, y + 4, 0, zs[0] - .3, False)
    for z0, z1 in zip(zs, zs[1:]):
        hop((x0, x1), (y - .9, y + .3), (z0 - .16, z0), m, .008); lo = (x0 + w * .22, x1 - w * .22, z0 + .02, z0 + 2.4); tuong(x0 + .19, x1 - .19, z0, z1, y + .3, (lo,), m); cua(*lo, y + .3, 2 + 2 * (k % 2), .4, False); hop((x0 + .3, x1 - .3), (y + 2.6, y + 2.7), (z0, z1), 'tuong', 0)
        for z in (z0 + .08, z0 + .95): hop((x0 + .04, x1 - .04), (y - .87, y - .84), (z, z + .035), 'den', .003)
        [hop((x - .009, x + .009), (y - .865, y - .845), (z0, z0 + .97), 'den', 0) for x in np.linspace(x0 + .05, x1 - .05, int(w / .13))]; z = chauTrang(x0 + .5, y - .5, z0, .18, .36); dat(R.choice(['bui', 'trang', 'lanY', 'giay']), x0 + .5, y - .5, z, .7)
    hop((x0 - .05, x1 + .05), (y - (.95 if len(zs) > 1 else .1), y + .4), (zs[-1] - .05, zs[-1] + .12), 'son', .01); hop((x0, x1), (y + .2, y + .4), (zs[-1], zs[-1] + .6), m, .006)
def pho(XL, XR):
    ds = [('kem2', (3.7, 7.0), 4.6, .8), ('xanhNhat', (3.6, 6.9, 10.1), 4.4, 0), ('raoX', (3.8,), 5.2, 1.0), ('kem2', (3.6, 6.8, 9.9), 4.5, .3), ('xamNhat', (3.7, 7.0), 4.8, .6), ('raoX', (3.6, 6.9), 5, .2)]
    for s, x in ((-1, XL - .04), (1, XR + .04)):
        for i in range(6):
            m, zs, w, dy = ds[(i * 2 + (s > 0) * 3 + i // 3) % 6]; a, b = sorted((x, x + s * w)); hangXom(a, b, YW + dy, zs, m, i + (s > 0)); x += s * (w + .03)
    for x, k, t in ((XL - 2.9, 'sao', .92), (XR + 3.1, 'sao', .88), (XL - 9.5, 'hoaVang', 1), (XR + 10, 'hoaHong', 1), (XL - 18, 'sao', 1), (XR + 19, 'xoai', .9)):
        dat(k, x, YV + 1.0, -.02, t); [hop(p, q, (-.05, .05), 'da', .01) for p, q in (((x - .55, x + .55), (YV + .45, YV + .53)), ((x - .55, x + .55), (YV + 1.47, YV + 1.55)), ((x - .55, x - .47), (YV + .45, YV + 1.55)), ((x + .47, x + .55), (YV + .45, YV + 1.55)))]; hop((x - .48, x + .48), (YV + .52, YV + 1.48), (-.05, .012), 'dat', 0); [dat('la_thap', x + R.uniform(-.35, .35), YV + 1 + R.uniform(-.35, .35), .01, .8) for _ in range(7)]
    for s in (-1, 1):   # cuối phố: hàng cây khép tầm nhìn
        for i in range(26): dat(R.choice(['xoai', 'sao', 'hoaVang']), s * (58 + R.uniform(-3, 5)), -20 + i * 1.7, -.3, R.uniform(1.2, 1.9)); dat(R.choice(['caoLa', 'bui']), s * (55 + R.uniform(-1, 1)), -20 + i * 1.7, -.2, R.uniform(2, 3))
    for i in range(46): dat(R.choice(['xoai', 'sao']), -50 + i * 2.2, YW + 19 + R.uniform(-2, 3), -.3, R.uniform(1.5, 2.1))
def bonG(x0, x1, y0, y1, h, cay, t, z=0): bon(x0, x1, y0, y1, h, (('chan', 't'), ('chan', 'p' if x1 < 0 else 'g')), z); xm = (x0 + x1) / 2; ym = (y0 + y1) / 2; dat(cay, xm, ym, z + h, t); [dat(R.choice(['trang', 'lanY', 'bui', 'hoa_cam', 'hoa_hong']), xm + R.uniform(-.4, .4) * (x1 - x0), ym - R.uniform(0, .3) * (y1 - y0), z + h, R.uniform(.4, .6)) for _ in range(5)]
cayCo(); duong_()
# Bề ngang nhà: số đo x trong các khối dưới là nhà ngang 5,2–6,2 m, nở NO lần cho đúng tỉ lệ ảnh phối (Yến 28/12/2026: ảnh phối là chuẩn)
NO = dict(m01=1.6, m02=1.55, m06=1.5, m08=1.45, m09=1.45)[NHA]; n2 = lambda p: tuple(v * NO for v in p)
def x01(f): return lambda x0, x1, *a, **k: f(x0 * NO, x1 * NO, *a, **k)
def x0_(f): return lambda x, *a, **k: f(x * NO, *a, **k)
def cuaD(f): return lambda x0, x1, z0, z1, D, *a, **k: f(x0 * NO, x1 * NO, z0, z1, n2(D), *a, **k)
def mat_(f): return lambda v, t, k, a0, a1, *a, **q: f(v, t, k * NO, a0, a1, *a, **q) if t == 0 else f(v, t, k, a0 * NO, a1 * NO, *a, **q)
bao_, via_, pho_, bac3_, bon_, hangBui_, bonG_, lanCan_ = map(x01, (bao, via, pho, bac3, bon, hangBui, bonG, lanCan)); den_, thac_, chauTrang_ = map(x0_, (den, thac, chauTrang)); tret_, lau_ = cuaD(tret), cuaD(lau); op_, app_ = mat_(op), mat_(app)
def hop_(p, *a, **k): return hop(n2(p), *a, **k)
def dat_(k, x, *a, **q): return dat(k, x * NO, *a, **q)
def nan_(x0, x1, y0, y1, z0, z1, n, m='lam', doc=True, day=.05): return nan(x0 * NO, x1 * NO, y0, y1, z0, z1, round(n * NO) if doc else n, m, doc, day)
if NHA == 'm01':   # terrazzo xám, khung trắng, lam nhôm
    XL, XR = -2.6, 2.6; Z = (.15, 3.85, 7.25, 10.5); via_(XL, XR); pho_(XL, XR); bao_(XL, XR, Z[3] + .35); hop_((XL, XR), (YW - .02, YW + 1.8), (Z[3], Z[3] + .38), 'son', .01)
    bac3_(XL + .2, XR - .2, YW + .60, YW + .02, Z[0], 1); tret_(XL + .2, XR - .2, Z[0], Z[1], (-1.6, 1.6), 'tuong', YW + .62); lau_(XL + .2, 1.25, Z[1], Z[2], (-1.5, .75), 'tuong', 'nhan', .42, tm='son'); lau_(XL + .2, XR - .2, Z[2], Z[3] + .22, (-1.5, 1.0), 'tuong', 'nhan', .42, tm='son')
    hop_((1.25, XR - .2), (YW + .12, YW + 1.4), (Z[1] - .3, Z[2] - .3), 'son', 0); op_('nhan', 2, YW, 1.25, XR - .2, Z[1] - .32, Z[1] + .42); hop_((1.25, XR - .2), (YW + .008, YW + .13), (Z[1] - .3, Z[1] + .42), 'da', 0); nan_(1.28, XR - .22, YW + .02, YW + .10, Z[1] + .5, Z[2] - .36, 30, doc=False); hop_((1.25, 1.31), (YW - .02, YW + .12), (Z[1] + .42, Z[2] - .32), 'lam', .004); hop_((XR - .26, XR - .2), (YW - .02, YW + .12), (Z[1] + .42, Z[2] - .32), 'lam', .004); nan_(1.0, XR - .3, YW + .02, YW + .10, Z[2] + 1.75, Z[3] - .04, 14)
    den_(-2.0, YW + .61, 2.15); den_(2.0, YW + .61, 2.15); den_(-1.95, YW + 1.24, Z[1] + 1.9); thac_(1.7, YW - .06, Z[2] + .42, 14, .5)
    z = Z[1]; bon_(XL + .3, 1.1, YW + .18, YW + .48, .34, (), z); hangBui_(XL + .5, 1.0, YW + .33, z + .34, ('trang', 'bui', 'buiNhat'), (.42, .55), .30, 0); [dat_(k, x, YW + .55, chauTrang_(x, YW + .55, Z[2], .2, .42), t) for k, x, t in (('cauNho', -2.0, .62), ('lanY', 1.9, .9))]
    bonG_(XL + .25, XL + .95, YW - .55, YW - .03, .32, 'buiNhat', .8); z = chauTrang_(2.1, YW - .3, 0, .22, .55); dat_('lanY', 2.1, YW - .3, z, .8); dat_('lanY', 2.1, YW - .3, z, .6)
if NHA == 'm02':   # đá trắng vân mây, khung xám, lam gỗ đứng
    XL, XR = -2.7, 2.7; Z = (.15, 3.85, 7.35, 10.7); via_(XL, XR); pho_(XL, XR); bao_(XL, XR, Z[3] + .5, 'xam'); hop_((XL, XR), (YW - .02, YW + 1.8), (Z[3] - .02, Z[3] + .52), 'xam', .01)
    bac3_(XL + .2, XR - .2, YW + .60, YW + .02, Z[0], 1); tret_(XL + .2, XR - .2, Z[0], Z[1], (-1.7, 1.45), 'tuong', YW + .62, tm='goX'); lau_(XL + .2, 1.35, Z[1], Z[2], (-1.7, .75), 'tuong', 'nhan', .22, tm='son', duoi=.45); lau_(XL + .2, 1.85, Z[2], Z[3] + .2, (-1.35, 1.0), 'tuong', 'nhan', .22, tm='goX', duoi=.45)
    hop_((1.35, XR - .2), (YW + .1, YW + 1.4), (Z[1] - .3, Z[2] - .3), 'son', 0); nan_(1.40, XR - .04, YW - .03, YW + .06, Z[1] - .30, Z[2] - .30, 17, 'goZ'); hop_((1.35, XR), (YW + .06, YW + .1), (Z[1] - .32, Z[2]), 'toi', 0); hop_((1.85, XR - .2), (YW + .1, YW + 1.4), (Z[2] - .3, Z[3]), 'son', 0); nan_(1.90, XR - .04, YW - .03, YW + .06, Z[2] - .28, Z[3] + .50, 12, 'goZ'); hop_((1.85, XR), (YW + .06, YW + .1), (Z[2] - .3, Z[3] + .5), 'toi', 0)
    den_(-2.15, YW + .61, 2.15); den_(2.0, YW + .61, 2.15); den_(2.35, YW - .03, Z[2] + 2.0); bon_(1.42, XR - .1, YW - .42, YW - .06, .72, (), Z[1] - .1); [dat_('giay', x, YW - .24, Z[1] + .6, .55) for x in (1.75, 2.2)]
    [dat_(k, x, YW + .55, chauTrang_(x, YW + .55, z, .2, .42), t) for k, x, z, t in (('caoLa', 1.35, Z[2], .75), ('lanY', -2.0, Z[2], .85), ('lanY', -2.1, Z[1], .85))]; hangBui_(-1.6, 1.2, YW + .3, Z[1], ('trang', 'bui'), (.5, .6), .3, 0); bonG_(XL + .1, XL + .85, YW - .75, YW - .05, .5, 'buiNhat', 1.15)
if NHA == 'm08':   # đá xám, khung terrazzo
    XL, XR = -2.6, 2.6; Z = (.15, 3.75, 7.15, 10.4); via_(XL, XR); pho_(XL - .9, XR + .9); bao_(XL, XR, Z[3] + .5, 'son', YW + .3); bac3_(XL + .1, XR - .1, YW + .60, YW + .02, Z[0], 1)
    tret_(XL + .2, XR - .2, Z[0], Z[1], (-1.45, 1.55), 'tuong', YW + .62); lau_(XL, XR, Z[1], Z[2], (-1.3, 1.3), 'tuong', 'nhan', .16, tm='goX', duoi=.62, yF=YW - .25, day=1.5); lau_(XL + .25, XR - .25, Z[2], Z[3], (-.75, 1.05), 'tuong', 'nhan', .16, tm='goX', duoi=.62, yF=YW - .25, day=1.5)
    for s in (-1, 1): a, b = sorted((s * XR, s * (XR - .25))); hop_((a + .008, b - .008), (YW - .242, YW + 1.4), (Z[2] - .6, Z[3] + .42), 'da', 0); app_('nhan', 2, YW - .251, a, b, Z[2] - .62, Z[3] + .42); app_('nhan', 0, b if s < 0 else a, YW - .25, YW + 1.24, Z[2] + .02, Z[3] - .26); app_('nhan', 0, s * XR, YW - .25, YW + 1.4, Z[2] - .62, Z[3] + .42) if False else None
    hop_((XL + .25, XR - .25), (YW - .242, YW + 1.4), (Z[3] - .2, Z[3] + .42), 'da', 0); app_('nhan', 2, YW - .25, XL + .25, XR - .25, Z[3] - .24, Z[3] + .42); hop_((XL - .04, XR + .04), (YW - .3, YW + 1.6), (Z[3] + .42, Z[3] + .5), 'xam', .008); nan_(1.75, XR - .32, YW - .15, YW - .05, Z[2] + 1.3, Z[3] - .27, 6, day=.07)
    den_(-2.0, YW + .61, 2.1); den_(2.0, YW + .61, 2.1); den_(1.9, YW + 1.24, Z[1] + 1.9); thac_(1.75, YW - .32, Z[2] + .2, 14, .4); [dat_(k, x, YW + .45, chauTrang_(x, YW + .45, z, .2, .42), t) for k, x, z, t in (('cauNho', -1.75, Z[2], .8), ('giay', 1.85, Z[1], .55), ('lanY', -2.0, Z[1], .85))]
    for s in (-1, 1): a, b = sorted((s * (XR + .85), s * (XR - .02))); y = YW - 1.5; hop_((a, b), (y + .006, y + .25), (-.1, 2.15), 'da', 0); app_('chan', 2, y, a, b, 0, 2.15); hop_((a - .03, b + .03), (y - .03, y + .28), (2.15, 2.21), 'son', .008); app_('chan', 0, s * (XR - .02) - s * .006, y, YW + .3, 0, 2.15) ; hop_(sorted((s * (XR - .02), s * (XR + .2))), (y + .01, YW + .3), (-.1, 2.15), 'da', 0)
    bonG_(XL + .1, XL + .8, YW - .75, YW - .05, .42, 'lanY', 1.3); bonG_(XR - .8, XR - .1, YW - .75, YW - .05, .42, 'giay', 1.1)
if NHA == 'm09':   # đá đen vân trắng, đá xám, cửa gỗ
    XL, XR = -3.1, 3.1; Z = (.15, 3.75, 7.25, 10.6); via_(XL, XR); pho_(XL, XR); bao_(XL, XR, Z[3] + .6, 'son', YW + .3); X1 = -1.35; X2 = 1.95
    bac3_(XL + .1, XR - .1, YW + .60, YW + .02, Z[0], 1); tret_(XL + .2, XR - .2, Z[0], Z[1], (-1.9, 1.9), 'nhan', YW + .62, tm='son', go_=True)
    hop_((XL, X1), (YW - .1, YW + 1.6), (Z[1] - .28, Z[3] + .9), 'da', 0); app_('nhan', 2, YW - .110, XL, XL + .72, Z[1] - .28, Z[3] + .9); app_('tuong', 2, YW - .111, XL + .72, X1, Z[1] - .28, Z[3] + .28); app_('nhan', 2, YW - .1105, XL + .72, X1, Z[3] + .28, Z[3] + .9); app_('nhan', 0, X1 + .008, YW - .1, YW + 1.2, Z[1] + .02, Z[3] + .9) if False else None
    for a, b in ((Z[1], Z[2]), (Z[2], Z[3])): lau_(X1, X2, a, b, (X1 + .45, X2 - .5), 'nhan' if a == Z[2] else 'tuong', 'nhan', .20, tm='goX', duoi=.55)
    hop_((X2, XR), (YW - .05, YW + 1.5), (Z[1] - .28, Z[3] + .6), 'son', .006); nan_(X2 + .06, X2 + .62, YW - .16, YW - .06, Z[1] - .1, Z[3] + .9, 5, day=.055); hop_((X1, X2), (YW, YW + 1.6), (Z[3] - .05, Z[3] + .45), 'son', .008); lanCan_(X1, X2, YW + .1, Z[3] + .45, .7)
    for x in (X1 - .1, XR - .1): hop_((x - .05, x + .05), (YW + .2, YW + .3), (Z[3] + .5, Z[3] + 1.75), 'lam', .004)
    hop_((X1 - .3, XR + .02), (YW - .3, YW - .2), (Z[3] + 1.70, Z[3] + 1.82), 'lam', .004); hop_((X1 - .3, XR + .02), (YW + 1.5, YW + 1.6), (Z[3] + 1.70, Z[3] + 1.82), 'lam', .004); nan_(X1 - .25, XR - .03, YW - .3, YW + 1.6, Z[3] + 1.72, Z[3] + 1.80, 24, day=.05); [dat_('bui', x, YW + .5, Z[3] + .4, .8) for x in (X1 + .4, X1 + 1.2, X2 - .9, X2 - .2)]
    den_(-2.4, YW + .61, 2.1); den_(2.4, YW + .61, 2.1); den_(-1.75, YW - .111, Z[1] + 2.0); thac_(X2 - .1, YW - .1, Z[2] + .2, 12, .32); [dat_(k, x, YW + .5, chauTrang_(x, YW + .5, z, .2, .42), t) for k, x, z, t in (('bong', -.85, Z[2], .75), ('giay', 1.5, Z[1], .55))]
    bonG_(XL + .1, XL + 1.0, YW - .75, YW - .05, .36, 'buiNhat', 1.05); z = chauTrang_(2.55, YW - .3, 0, .24, .6); dat_('lanY', 2.55, YW - .3, z, .85); dat_('lanY', 2.55, YW - .3, z, .65)
if NHA == 'm06':   # nhà 2 tầng có sân, trụ cổng ốp gạch
    XL, XR = -2.7, 2.7; YH = YW + 1.6; Z = (.12, 3.85, 7.2); via_(XL, XR); pho_(XL, XR); bao_(XL, XR, Z[2] + .9, 'son', YH + .4); hop_((XL, XR), (YW - .01, YH + 2.2), (-.1, .094), 'da', 0); app_('san', 1, .10, XL + .2, XR - .2, YW + .02, YH + 1.5); 
    tret_(XL + .2, XR - .2, Z[0], Z[1], (-1.45, 1.45), 'tuong', YH + 1.5, yF=YH); lau_(XL + .2, XR - .2, Z[1], Z[2], (-1.35, 1.45), 'tuong', 'nhan', .25, yF=YH, tm='goX', duoi=.62)
    for s in (-1, 1): a, b = sorted((s * XR, s * (XR - .22))); hop_((a + .006, b - .006), (YH + .008, YH + 1.4), (Z[1] - .3, Z[2] + .95), 'da', 0); app_('tuong', 2, YH, a, b, Z[1] - .62, Z[2] + .95); app_('tuong', 0, b if s < 0 else a, YH + .01, YH + 1.24, Z[1] + .3, Z[2] - .26)
    hop_((XL + .22, XR - .22), (YH + .008, YH + 1.4), (Z[2] - .2, Z[2] + .95), 'da', 0); app_('tuong', 2, YH + .001, XL + .22, XR - .22, Z[2] - .24, Z[2] + .95); hop_((XL - .04, XR + .04), (YH - .05, YH + 1.5), (Z[2] + .95, Z[2] + 1.02), 'xam', .008)
    for s in (-1, 1):   # trụ cổng, cánh cổng mở, tường hông sân
        a, b = sorted((s * (XR + .02), s * (XR - .82))); hop_((a + .006, b - .006), (YW - .394, YW - .006), (-.1, 2.55), 'da', 0); app_('cot', 2, YW - .40, a, b, 0, 2.55); app_('cot', 0, s * (XR - .82), YW - .40, YW, 0, 2.55); hop_((a - .03, b + .03), (YW - .43, YW + .03), (2.55, 2.62), 'son', .01); den_(s * (XR - .42), YW - .40, 1.75); x = s * (XR - .22); hop_(sorted((x, s * XR)), (YW, YH + 1.6), (-.1, 2.6), 'da', 0); app_('chan', 0, x - s * .006, YW + .02, YH + 1.49, .10, 2.55)
        x = s * (XR - .74); hop_((x - .02, x + .02), (YW + .05, YW + 1.25), (.16, .24), 'den', .004); hop_((x - .02, x + .02), (YW + .05, YW + 1.25), (2.2, 2.28), 'den', .004); [hop_((x - .012, x + .012), (YW + .05 + i * .09, YW + .13 + i * .09), (.2, 2.24), 'nhom', .003) for i in range(13)]
    den_(-2.0, YH + 1.49, 2.1); den_(2.0, YH + 1.49, 2.1); den_(-2.0, YH + 1.24, Z[1] + 1.9); den_(2.05, YH + 1.24, Z[1] + 1.9); thac_(-1.75, YH - .06, Z[1] + .28, 14, .4); dat_('giay', 1.85, YH + .5, chauTrang_(1.85, YH + .5, Z[1], .22, .45), .75); bon_(XL + .25, XL + .75, YW + 1.4, YH + 1.3, .30, (('chan', 'p'), ('chan', 't')), .1); [dat_(R.choice(['trang', 'buiNhat', 'hoa_hong', 'huyetDu']), XL + .5, YW + 1.5 + i * .22, .4, .6) for i in range(7)]
def gheDa(x, y, w=.85): [hop((x + a * w * .72 - .09, x + a * w * .72 + .09), (y - .21, y + .21), (0, .40), 'da', .01) for a in (-1, 1)]; [hop((x - w, x + w), (y - .23 + i * .094, y - .23 + i * .094 + .084), (.40, .445), 'goX', .006) for i in range(5)]   # ghế đá mặt gỗ
if THAT:   # hè phố: ghế công viên, đèn đường, chậu cây trước nhà hàng xóm
    XH = {'m01': 4.2, 'm02': 4.2, 'm06': 4.1, 'm08': 5.1, 'm09': 4.5}[NHA]
    monPH('street_lamp_01', -XH - 5.2, YV + .5, 0, 1.15, 90); monPH('street_lamp_01', XH + 5.6, YV + .5, 0, 1.15, 90); monPH('street_lamp_01', -4.0, YK - .8, 0, 1.15, -90); monPH('street_lamp_01', 13.0, YK - .8, 0, 1.15, -90); [(dat('xoai', x, y, .0, t), hop((x - .6, x + .6), (y - .6, y + .6), (-.05, .10), 'da', .012), hop((x - .5, x + .5), (y - .5, y + .5), (.02, .108), 'dat', 0), [dat('la_thap', x + R.uniform(-.38, .38), y + R.uniform(-.38, .38), .10, .8) for _ in range(9)]) for x, y, t in ((-9.4, -1.7, .85), (4.6, -2.2, .8))]; doSan(-6.2, 3.4, 25, ((-8.6, .4, 1.25, 2), (8.4, 1.0, 1.25, 1)), [(s * 8.9, y, 0) for s in (-1, 1) for y in (-2.2, 3.0)]); gheDa(XH + 6.2, 2.0); gheDa(0, -2.6)
    for s in (-1, 1): a, b = sorted((s * 1.5, s * 3.0)); bon(a, b, -3.0, -2.35, .40); [dat(R.choice(['hoa_hong', 'hoa_cam', 'hoa_trang', 'trang', 'lanY']), a + .2 + i * .22, -2.68 + R.uniform(-.1, .1), .40, R.uniform(.6, .9)) for i in range(6)]   # hướng nhìn ra đường
    for a, b, t, k in ((-XH - 1.0, YW - .9, 1.1, 1), (-XH - 4.4, YW - .8, 1.2, 4), (XH + 1.1, YW - .9, 1.2, 3), (XH + 5.6, YW - 1.6, 1.1, 2)): chauDep(a, b, t, k)
ket()
