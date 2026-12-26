# Sân tường vàng, giàn gỗ (m18), dựng mới 26/12/2026 thay ảnh ghép soi gương từ video. Mét, máy ở (0, 0, 1.5), nhìn +Y. Toạ độ app: x = 15 + X, z = 15,15 - Y.
# Vật liệu, cây từng lá dùng chung với nha-mai-do/canh.py
import os
os.environ.setdefault('DL', 'D:/pg-net/ren/m18'); DO_ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'nha-mai-do', 'canh.py'); _f = __file__; __file__ = DO_; t_ = open(DO_, encoding='utf-8').read()
exec(compile(t_[:t_.index('# ---------- sân ----------')], DO_, 'exec')); __file__ = _f; cat2 = lambda a, b: t_[t_.index(a):t_.index(b)]
M['vangT'] = mat('vangT', (.80, .62, .33), .85, bump=.55, bs=70, bd=.0016, loang=.10, ls=1.2); M['son'] = mat('son', (.86, .84, .78), .5, bump=.12, bs=70, bd=.0006, loang=.03); M['nhom'] = mat('nhom', (.035, .037, .042), .32, .6); M['chauX'] = mat('chauX', (.50, .47, .42), .7, bump=.5, bs=90, bd=.0015, loang=.15)
for k, a in (('goX', 0), ('goY', 1), ('goZ', 2)): M[k] = go(k, a, (.17, .075, .030), (.33, .165, .070))
def sang_(ten, c, e): m = bpy.data.materials.new(ten); m.use_nodes = True; b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Emission Color'].default_value = (*c, 1); b.inputs['Emission Strength'].default_value = e; b.inputs['Roughness'].default_value = .5; M[ten] = m
sang_('kinhDen', (1, .80, .52), .9); sang_('denAm', (1, .86, .66), 3)
# ---------- sân, tường rào vàng ----------
SX0, SX1, SY0, SY1, HT = -8.2, 7.6, -4.6, 12.2, 2.55
them('san', [(SX0, SY0, 0), (SX1, SY0, 0), (SX1, SY1, 0), (SX0, SY1, 0)], [(0, 1, 2, 3)], 'nenApp'); them('ngoai', [(-160, -160, -.12), (160, -160, -.12), (160, 160, -.12), (-160, 160, -.12)], [(0, 1, 2, 3)], 'co')
WX0, WX1, WY0, WY1, WZ = 1.25, 5.05, 2.75, 11.55, .32   # lối đi nâng cao dưới giàn
for x0, x1, y0, y1 in ((SX0 - .2, SX0, SY0 - 4, SY1 + .2), (SX1, SX1 + .2, SY0 - 4, SY1 + .2), (SX0, SX1, SY1, SY1 + .2)): hop((x0, x1), (y0, y1), (-.1, HT), 'vangT', 0); hop((x0 - .05, x1 + .05), (y0 - .05, y1 + .05), (HT, HT + .07), 'son', .012); hop((x0 - .02, x1 + .02), (y0 - .02, y1 + .02), (HT - .05, HT), 'son', .006)
for i in range(6):   # trụ nổi trên tường cho đỡ phẳng
    y = -2.2 + i * 2.8
    for s, x in ((1, SX0), (-1, SX1)): hop(sorted((x, x + s * .07)), (y - .19, y + .19), (.62, HT - .05), 'vangT', .008); hop(sorted((x, x + s * .11)), (y - .23, y + .23), (HT - .14, HT - .05), 'son', .008)
HC = .62; app('chan', 0, SX0 + .012, SY0, SY1, 0, HC); app('chan', 0, SX1 - .012, SY0, SY1, 0, HC); app('chan', 2, SY1 - .012, SX0, WX0 - .3, 0, HC); app('chan', 2, SY1 - .012, WX1 + .3, SX1, 0, HC)
for a, b_ in (((SX0, SX0 + .045), (SY0, SY1)), ((SX1 - .045, SX1), (SY0, SY1)), ((SX0, WX0 - .3), (SY1 - .045, SY1)), ((WX1 + .3, SX1), (SY1 - .045, SY1))): hop(a, b_, (HC, HC + .045), 'son', .006)
# ---------- lối đi, hai bậc, tường ốp cuối lối ----------
hop((WX0 + .006, WX1 - .006), (WY0 + .006, SY1), (0, WZ - .006), 'da', 0); hop((WX0 - .294, WX1 + .294), (WY0 - .294, SY1), (0, WZ / 2 - .006), 'da', 0)
app('via', 1, WZ, WX0, WX1, WY0, WY1); app('bac', 2, WY0, WX0, WX1, WZ / 2, WZ); app('bac', 1, WZ / 2, WX0 - .3, WX1 + .3, WY0 - .3, WY0); app('bac', 2, WY0 - .3, WX0 - .3, WX1 + .3, 0, WZ / 2)
for s, x in ((-1, WX0), (1, WX1)): app('bac', 0, x, WY0, WY1, WZ / 2, WZ); app('bac', 0, x + s * .3, WY0 - .3, WY1, 0, WZ / 2); app('bac', 1, WZ / 2, *sorted((x, x + s * .3)), WY0, WY1)
hop((WX0 - .3, WX1 + .3), (WY1 + .01, SY1 + .1), (0, 3.15), 'da', 0); hop((WX0 - .38, WX1 + .38), (WY1 - .06, SY1 + .15), (3.15, 3.22), 'son', .012); app('nhan', 2, WY1, WX0 - .3, WX1 + .3, WZ, 3.15); [app('nhan', 0, x, WY1, SY1, HC + .045, 3.15) for x in (WX0 - .3, WX1 + .3)]
# ---------- giàn gỗ: cột ốp gạch, đà đôi, thanh lam ----------
PC, ZG = .24, 3.0
CY_ = (3.35, 6.95, 10.75)
for y in CY_:
    for x in (WX0 + .30, WX1 - .30):
        hop((x - PC + .006, x + PC - .006), (y - PC + .006, y + PC - .006), (WZ, ZG), 'da', 0); app('cot', 2, y - PC, x - PC, x + PC, WZ, ZG); app('cot', 0, x + (-PC if x > 0 else PC), y - PC, y + PC, WZ, ZG) if x > 3 else app('cot', 0, x + PC, y - PC, y + PC, WZ, ZG); app('cot', 0, x - PC, y - PC, y + PC, WZ, ZG) if x < 3 else None
        hop((x - PC - .04, x + PC + .04), (y - PC - .04, y + PC + .04), (ZG, ZG + .07), 'son', .01)
for x in (WX0 + .30, WX1 - .30):
    for d in (-.13, .13): hop((x + d - .035, x + d + .035), (WY0 - .45, WY1 + .3), (ZG + .07, ZG + .29), 'goY', .006)
for i in range(30):
    y = WY0 - .30 + i * .315
    da_dien('lam', [(WX0 - .55, ZG + .33), (WX0 - .40, ZG + .24), (WX1 + .40, ZG + .24), (WX1 + .55, ZG + .33), (WX1 + .55, ZG + .42), (WX0 - .55, ZG + .42)], y - .03, y + .03, 'goX')
for x in np.linspace(WX0 - .3, WX1 + .3, 7): hop((x - .022, x + .022), (WY0 - .4, WY1 + .25), (ZG + .42, ZG + .465), 'goY', .004)
# ---------- đèn lồng dọc lối đi: khung thép đen, kính mờ ấm ----------
def longDen(x, y, z, h=.62, r=.095):
    hop((x - r - .03, x + r + .03), (y - r - .03, y + r + .03), (z, z + .035), 'den', .006); hop((x - r + .012, x + r - .012), (y - r + .012, y + r - .012), (z + .035, z + h), 'kinhDen', 0)
    for sx in (-1, 1):
        for sy in (-1, 1): hop(sorted((x + sx * r, x + sx * (r - .018))), sorted((y + sy * r, y + sy * (r - .018))), (z + .035, z + h), 'den', .002)
        for v in (.12, .30, h - .07): hop(sorted((x + sx * r, x + sx * (r - .012))), (y - r, y + r), (z + v, z + v + .010), 'den', 0); hop((x - r, x + r), sorted((y + sx * r, y + sx * (r - .012))), (z + v, z + v + .010), 'den', 0)
        for u in (-.03, .03): hop(sorted((x + sx * r, x + sx * (r - .012))), (y + u - .004, y + u + .004), (z + .035, z + h), 'den', 0); hop((x + u - .004, x + u + .004), sorted((y + sx * r, y + sx * (r - .012))), (z + .035, z + h), 'den', 0)
    V = [(x + a * q, y + b * q, z + h + d) for q, d in ((r + .055, 0), (r + .055, .018), (.02, .075)) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; them('nap', V, [(3, 2, 1, 0), (8, 9, 10, 11)] + [(4 * k + i, 4 * k + (i + 1) % 4, 4 * k + 4 + (i + 1) % 4, 4 * k + 4 + i) for k in range(2) for i in range(4)], 'den')
for y in (4.55, 5.75, 8.15, 9.35):
    for x in (WX0 + .20, WX1 - .20): longDen(x, y, WZ)
# ---------- nhà phía sau: tường ốp, cửa lùa kính, hiên trần gỗ ----------
YN = SY0; ZT = 3.05; t = hop((SX0, SX1), (YN - .2, YN), (-.1, ZT + .9), 'son', 0); CUA = ((-6.6, -3.4), (-1.6, 1.6), (3.2, 6.2))
for a, b_ in CUA: khoet(t, (a, b_), (YN - .5, YN + .3), (.12, 2.45))
app('tuong', 2, YN + .008, SX0, SX1, .0, ZT, [(SX0, SX1, 2.45, ZT), (SX0, SX1, 0, .12)] + [(a, b_, .12, 2.45) for a, b_ in ((SX0, CUA[0][0]), (CUA[0][1], CUA[1][0]), (CUA[1][1], CUA[2][0]), (CUA[2][1], SX1))])
hop((SX0, SX1), (YN - 4.0, YN - 3.9), (0, ZT), 'son', 0); hop((SX0, SX1), (YN - 3.9, YN - .2), (.02, .10), 'goX', 0); hop((SX0, SX1), (YN - 4, YN - .2), (ZT - .1, ZT), 'son', 0)
for a, b_ in CUA:
    y = YN - .10; n = 4 if b_ - a > 3.1 else 3; w = (b_ - a) / n
    for p, q in (((a, a + .05), (.12, 2.45)), ((b_ - .05, b_), (.12, 2.45)), ((a, b_), (2.40, 2.45)), ((a, b_), (.12, .16))): hop(p, (YN - .16, YN + .015), q, 'nhom', .004)
    for i in range(n):
        u, v, d = a + i * w + .02, a + (i + 1) * w - .02, (.03 if i % 2 else -.03)
        for p, q in (((u, u + .06), (.16, 2.40)), ((v - .06, v), (.16, 2.40)), ((u, v), (.16, .25)), ((u, v), (2.32, 2.40))): hop(p, (y + d - .02, y + d + .02), q, 'nhom', .004)
        hop((u + .05, v - .05), (y + d - .004, y + d + .004), (.23, 2.34), 'kinh', 0)
    for p, q in ((a, a + .7), (b_ - .7, b_)): k = 60; V = [(p + (q - p) * i / k, YN - .42 + .035 * math.sin(i * .8), z) for i in range(k + 1) for z in (.12, 2.6)]; them('rem', V, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(k)], 'rem', True)
HY = YN + 1.7; hop((SX0, SX1), (YN - 4.2, HY), (ZT + .13, ZT + .42), 'son', .01); hop((SX0, SX1), (HY - .02, HY + .02), (ZT + .02, ZT + .36), 'nhom', .004)
for i in range(13): y = YN + .02 + i * .13; hop((SX0, SX1), (y, y + .122), (ZT + .05, ZT + .075), 'goX', .003)   # trần gỗ từng thanh
for x in np.arange(SX0 + 1.2, SX1 - .5, 2.2): tien('denHien', [(0, 0), (.045, 0), (.055, .014), (0, .014)], 'denAm', (x, YN + .85, ZT + .04), 24)
# ---------- cây: bồn dọc tường trái và cuối sân, thật từng lá ----------
exec(cat2('def dat(ten', "K.cay('xoai'")); exec(cat2("K.cay('xoai'", '# cây lớn trong vườn')); exec(cat2("def chau(x, y", "for x, y in ((-3.55"))
def bon(x0, x1, y0, y1, h, mat_truoc):
    hop((x0, x1), (y0, y1), (0, h - .006), 'da', 0); hop((x0 + .10, x1 - .10), (y0 + .10, y1 - .10), (h - .05, h + .012), 'dat', 0)
    for p, q in (((x0 - .02, x1 + .02), (y0 - .02, y0 + .11)), ((x0 - .02, x1 + .02), (y1 - .11, y1 + .02)), ((x0 - .02, x0 + .11), (y0, y1)), ((x1 - .11, x1 + .02), (y0, y1))): hop(p, q, (h, h + .04), 'son', .008)
    for f in mat_truoc: app('chan', *f)
BH = .42; bon(SX0 + .06, SX0 + 1.35, .4, 11.2, BH, ((0, SX0 + 1.354, .4, 11.2, 0, BH), (2, .396, SX0 + .06, SX0 + 1.35, 0, BH))); bon(-6.0, .3, 11.05, 12.14, BH, ((2, 11.046, -6.0, .3, 0, BH),)); bon(SX1 - 1.0, SX1 - .06, .8, 10.8, BH, ((0, SX1 - 1.004, .8, 10.8, 0, BH), (2, .796, SX1 - 1.0, SX1 - .06, 0, BH)))
for x, y, c, t in ((SX0 + .7, 3.2, 'sao', .85), (SX0 + .7, 8.6, 'hoaVang', .9), (-3.0, 11.6, 'hoaHong', .85), (SX1 - .55, 8.4, 'sao', .7)): dat(c, x, y, BH, t)
for y in np.arange(.8, 11, .52): dat(R.choice(['trang', 'bui', 'lanY', 'huyetDu', 'duongXi', 'buiNhat']), SX0 + R.uniform(.45, .95), y, BH, R.uniform(.55, .85)); dat(R.choice(['hoa_hong', 'hoa_trang', 'la_thap', 'hoa_tim']), SX0 + 1.14, y + .2, BH, R.uniform(.7, 1.0))
for y in np.arange(1.2, 10.6, .5): dat(R.choice(['lanY', 'duongXi', 'bui', 'huyetDu', 'trang']), SX1 - R.uniform(.4, .6), y, BH, R.uniform(.5, .75))
for x in np.arange(-5.7, .1, .5): dat(R.choice(['trang', 'bui', 'lanY', 'giay', 'duongXi']), x, 11.65, BH, R.uniform(.5, .8)); dat(R.choice(['hoa_hong', 'hoa_trang', 'hoa_cam']), x + .2, 11.28, BH, R.uniform(.7, .95))
for x, y, t in ((SX1 - .5, 2.2, .75), (SX1 - .5, 5.4, .8)): dat('tre', x, y, BH, t)
for x, y, c in ((-5.75, 1.1, 'vt'), (-5.75, 9.9, 'vt'), (WX1 + .75, WY0 - .6, 'vt'), (-2.5, YN + .75, 'cau'), (2.4, YN + .75, 'cau')):
    lon, d, r, k = chau(x, y, .62, .52)
    if c == 'vt': n17['vantue'](lon, d, k * .85, 'c', dai=.85)
    else: dat('cauNho', x, y, .50, .9)
    phuChau(x, y, r, k)
# ghế băng gỗ dưới bóng cây, bàn nhỏ
def ghe(x, y, L_=1.7):
    for s in (-1, 1): hop((x - .19, x + .19), sorted((y + s * (L_ / 2 - .16), y + s * (L_ / 2 - .22))), (0, .40), 'den', .006)
    for i in range(5): hop((x - .205 + i * .083, x - .205 + i * .083 + .075), (y - L_ / 2, y + L_ / 2), (.40, .435), 'goY', .006)
ghe(-6.35, 5.1); ghe(-6.35, 7.4)
for i in range(70):   # vườn sau tường
    g = 6.2832 * i / 70; x, y = math.sin(g) * (15.5 + R.uniform(-1, 3)), 3.8 + math.cos(g) * (15 + R.uniform(-1, 3))
    if y > SY0 - 5 or abs(x) > 12: dat(R.choice(['xoai', 'sao', 'xoai', 'hoaVang', 'hoaHong', 'cau']), x, y, -.3, R.uniform(.8, 1.15))
for i in range(80): g = 6.2832 * i / 80; r_ = 30 + R.uniform(-3, 6); dat(R.choice(['xoai', 'sao']), math.sin(g) * r_, 4 + math.cos(g) * r_, -.3, R.uniform(1.1, 1.6))
for i in range(90): g = 6.2832 * i / 90; r_ = 21 + R.uniform(-1, 2); dat(R.choice(['bui', 'caoLa', 'buiNhat']), math.sin(g) * r_, 4 + math.cos(g) * r_, -.2, R.uniform(2, 3.4))
# ---------- trời, nắng ----------
exec(cat2('w = bpy.data.worlds.new', 'import json; json.dump'))
import json; json.dump(MAT, open(f'{DL}/mat.json', 'w')); print('MAT', len(MAT)); print('XONGCANH', len(bpy.data.objects), flush=True)
