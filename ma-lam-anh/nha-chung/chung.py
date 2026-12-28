# Bộ đồ nghề chung dựng mặt tiền (27/12/2026): cửa kính, phòng khách sau kính, lan can, đèn tường, bồn cây, tường rào, rặng cây, trời. Tệp cảnh đặt DL_, H_ rồi exec tệp này.
# Mét, máy ở (0, 0, 1.5), nhìn +Y. Toạ độ app: x = 15 + X, z = 15,15 - Y. Mặt app không được trùng khít nhau.
import os
os.environ.setdefault('DL', DL_); DO_ = os.path.join(H_, '..', 'nha-mai-do', 'canh.py'); _f = __file__; __file__ = DO_; t_ = open(DO_, encoding='utf-8').read()
exec(compile(t_[:t_.index('# ---------- sân ----------')], DO_, 'exec')); __file__ = _f; cat2 = lambda a, b: t_[t_.index(a):t_.index(b)]
M['son'] = mat('son', (.86, .85, .82), .40, bump=.12, bs=70, bd=.0006, loang=.03); M['trang'] = M['son']; M['nhom'] = mat('nhom', (.035, .037, .042), .32, .6); M['xam'] = mat('xam', (.20, .21, .23), .5, bump=.1, bs=70, bd=.0005, loang=.03); M['xamNhat'] = mat('xamNhat', (.52, .53, .54), .7, bump=.2, bs=80, bd=.001, loang=.05)
M['duong'] = mat('duong', (.20, .20, .20), .92, bump=.8, bs=60, bd=.004, loang=.18, ls=2); M['raoX'] = mat('raoX', (.74, .72, .68), .82, bump=.4, bs=80, bd=.0014, loang=.07); M['vai'] = mat('vai', (.66, .63, .57), .95, bump=.5, bs=300, bd=.0008); M['vaiSam'] = mat('vaiSam', (.16, .19, .22), .95, bump=.5, bs=300, bd=.0008)
exec(open(os.path.join(H_, '..', 'nha-chung', 'nen-that.py'), encoding='utf-8').read())   # mặt đường, vỉa hè quét thật
M['goX'] = go('goX', 0, (.20, .070, .026), (.36, .150, .060)); M['goZ'] = go('goZ', 2, (.22, .080, .030), (.38, .160, .065)); M['sanNha'] = mat('sanNha', (.62, .59, .54), .12)
def sang_(ten, c, e): m = bpy.data.materials.new(ten); m.use_nodes = True; b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Emission Color'].default_value = (*c, 1); b.inputs['Emission Strength'].default_value = e; b.inputs['Roughness'].default_value = .5; M[ten] = m
sang_('denAm', (1, .84, .60), 2.2); sang_('denTran', (1, .84, .62), 34)
for n in M['kinh'].node_tree.nodes:   # kính trong hơn, soi vừa phải: thấy phòng khách bên trong
    if n.type == 'BSDF_TRANSPARENT': n.inputs[0].default_value = (.90, .93, .92, 1)
    if n.type == 'FRESNEL': n.inputs['IOR'].default_value = 1.5
def che(a0, a1, b0, b1, lo):   # chia mặt chữ nhật thành ô, bỏ các lỗ (a0, a1, b0, b1)
    A = sorted({a0, a1, *[min(max(v, a0), a1) for l in lo for v in l[:2]]}); B = sorted({b0, b1, *[min(max(v, b0), b1) for l in lo for v in l[2:]]})
    return [(p, q, u, v) for p, q in zip(A, A[1:]) for u, v in zip(B, B[1:]) if not any(l[0] <= (p + q) / 2 <= l[1] and l[2] <= (u + v) / 2 <= l[3] for l in lo)]
def op(vung, truc, k, a0, a1, b0, b1, lo=()): app(vung, truc, k, a0, a1, b0, b1, che(a0, a1, b0, b1, lo) if lo else None)
def tuong(x0, x1, z0, z1, y, lo=(), m='tuong', day=.2):
    t = hop((x0, x1), (y, y + day), (z0, z1), m, 0); [khoet(t, l[:2], (y - .3, y + day + .3), (l[2] - (.02 if l[2] <= z0 + .03 else 0), l[3])) for l in lo]; return t
def den(x, y, z): hop((x - .055, x + .055), (y - .10, y), (z - .14, z + .14), 'den', .012); [hop((x - .04, x + .04), (y - .085, y - .015), (z + a, z + b), 'denAm', 0) for a, b in ((.137, .144), (-.148, -.137))]
def denTran(x, y, z, r=.055): tien('denTran', [(0, 0), (r, 0), (r * 1.15, .012), (0, .012)], 'denAm', (x, y, z - .012), 24)
def rem(a, b, y, z0, z1): k = 70; V = [(a + (b - a) * i / k, y + .034 * math.sin(i * .74) + .012 * math.sin(i * 1.9), zz) for i in range(k + 1) for zz in (z0, z1)]; them('rem', V, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(k)], 'rem', True)
def cua(x0, x1, z0, z1, y, n=4, tren=.5, tay=True, rems=True, song=0):   # cửa kính nhôm đen: n cánh, ô kính trên cao tren; y = mặt tường
    y += .06; T = z1 - tren if tren else z1; d = .06; H = lambda p, q, u=(-.07, .07), b=.004: hop(p, (y + u[0], y + u[1]), q, 'nhom', b)
    for p, q in (((x0, x0 + d), (z0, z1)), ((x1 - d, x1), (z0, z1)), ((x0, x1), (z1 - d, z1))): H(p, q)
    if tren: H((x0, x1), (T - .03, T + .04)); [H((x0 + (x1 - x0) * f - .025, x0 + (x1 - x0) * f + .025), (T, z1)) for f in ((.25, .75) if n > 2 else (.5,))]; T -= .03
    else: T -= d
    H((x0, x1), (z0, z0 + .035)); w = (x1 - x0 - 2 * d) / n
    for i in range(n):
        a = x0 + d + i * w; b = a + w; e = .055
        for p, q in (((a + .002, a + e), (z0 + .035, T)), ((b - e, b - .002), (z0 + .035, T)), ((a, b), (z0 + .035, z0 + .13)), ((a, b), (T - .07, T))): H(p, q, (-.025, .03))
        if tay and i in ((n - 1) // 2, n // 2) and n > 1: x = b - .03 if i < n / 2 else a + .03; hop((x - .012, x + .012), (y - .075, y - .05), (z0 + .85, z0 + 1.35), 'kim', .006)
    for i in range(song): z = z0 + .2 + (T - z0 - .3) * i / max(1, song - 1); hop((x0 + d, x1 - d), (y + .05, y + .062), (z, z + .012), 'nhom', 0)
    hop((x0 + .04, x1 - .04), (y + .002, y + .010), (z0 + .05, z1 - .04), 'kinh', 0)
    if rems: q = min(.55, (x1 - x0) * .18); rem(x0 - .03, x0 + q, y + .24, z0, z1 + .05); rem(x1 - q, x1 + .03, y + .24, z0, z1 + .05)
def sofa(x, y, z, w=2.1, m='vai'): hop((x - w / 2, x + w / 2), (y, y + .85), (z + .08, z + .42), m, .05); hop((x - w / 2, x + w / 2), (y + .62, y + .90), (z + .30, z + .82), m, .07); [hop((x + s * w / 2 - .11, x + s * w / 2 + .11), (y, y + .88), (z + .08, z + .60), m, .06) for s in (-1, 1)]; [hop((x + f * w - .2, x + f * w + .2), (y + .42, y + .60), (z + .40, z + .76), k, .07) for f, k in ((-.3, 'vaiSam'), (.28, 'tuong'))]
exec(open(os.path.join(H_, '..', 'nha-chung', 'noi-that.py'), encoding='utf-8').read())
def rem(a, b, y, z0, z1): NT['rem'](a, b, z0, z1, y, 'thang', 1)   # rèm voan có nếp, ánh đèn trong nhà lọt qua
KIEU_P = dict(m01='A', m02='B', m03='C', m05='D', m06='E', m07='B', m08='A', m09='C', m10='G', m12='G', m13='D', m14='B', m15='C')
def phong(x0, x1, y0, y1, z0, z1, do=True):   # phòng chính và các tầng lầu (do=2): đồ thật của noi-that.py; nhà hàng xóm: phòng đơn giản
    if do: return noiThat('S' if do == 2 else 'S2' if do == 3 else KIEU_P.get(os.path.basename(DL_), 'A'), x0, x1, y0, z0, z1 - z0 - .34, y1 - y0, None, '')
    phongTron(x0, x1, y0, y1, z0, z1, False)
def phongTron(x0, x1, y0, y1, z0, z1, do=True):   # phòng khách sau kính: sàn bóng, tường, trần đèn hắt, sofa, bàn, tranh
    for p, q, r, m in (((x0, x1), (y1, y1 + .1), (z0, z1), 'tuong'), ((x0 - .1, x0), (y0, y1), (z0, z1), 'tuong'), ((x1, x1 + .1), (y0, y1), (z0, z1), 'tuong'), ((x0, x1), (y0, y1), (z0 - .06, z0 - .01), 'sanNha'), ((x0, x1), (y0, y1), (z1, z1 + .06), 'son')): hop(p, q, r, m, 0)
    xm = (x0 + x1) / 2; ym = (y0 + y1) / 2; hop((x0 + .5, x1 - .5), (y0 + .8, y1 - .6), (z1 - .14, z1 - .08), 'son', 0); [hop((x0 + .5, x1 - .5), (y, y + .05), (z1 - .07, z1 - .04), 'denTran', 0) for y in (y0 + .72, y1 - .6)]; [denTran(x0 + .9 + i * (x1 - x0 - 1.8) / 3, y, z1 - .14) for i in range(4) for y in (y0 + 1.2, y1 - 1.0)]
    if do:
        sofa(xm + (x1 - x0) * .16, y1 - 1.5, z0); hop((xm - .3, xm + .7), (y1 - 2.7, y1 - 2.1), (z0 + .34, z0 + .38), 'go', .01); [hop((xm + a - .02, xm + a + .02), (y1 - 2.4, y1 - 2.36), (z0, z0 + .34), 'den', 0) for a in (-.2, .6)]; hop((xm - .8, xm + 1.4), (y1 - 3.0, y1 - 1.3), (z0 - .01, z0 + .006), 'vaiSam', 0)
        hop((xm - .2, xm + 1.1), (y1 - .04, y1), (z0 + 1.25, z0 + 2.0), 'go', .008); hop((xm - .15, xm + 1.05), (y1 - .05, y1 - .03), (z0 + 1.30, z0 + 1.95), 'vaiSam', 0); hop((x0 + .05, x0 + .45), (y1 - 2.6, y1 - .6), (z0, z0 + .55), 'go', .01)
def lanCan(x0, x1, y, z, h=.85, hai=(0, 0)):   # lan can kính, tay vịn nhôm; hai = độ sâu hai bên
    def doan(p, q, truc):
        n = max(1, round(abs(q - p) / 1.3)); f = (lambda a, b, c, d, u, v, m: hop((a, b), (y + c, y + d), (u, v), m, .003)) if truc is None else (lambda a, b, c, d, u, v, m: hop(sorted((truc + c, truc + d)), (a, b), (u, v), m, .003))
        f(p, q, -.02, .02, z + h, z + h + .04, 'nhom'); f(p, q, -.006, .006, z + .05, z + h - .005, 'kinh'); f(p, q, -.015, .015, z, z + .05, 'nhom')
        for i in range(n + 1): t = p + (q - p) * i / n; t = min(max(t, p + .015), q - .015); f(t - .015, t + .015, -.015, .015, z, z + h, 'nhom')
    doan(x0, x1, None); [doan(y + .02, y + d, x) for x, d in ((x0, hai[0]), (x1, hai[1])) if d]
def chauTrang(x, y, z=0, r=.27, h=.62, m='su'): tien('chauTrang', [(0, 0), (r * .70, 0), (r * .74, .01), (r * .86, h * .5), (r, h - .02), (r, h), (r - .025, h), (r - .035, h - .06), (0, h - .06)], m, (x, y, z), 64); tien('datChau', [(r - .03, h - .055), (0, h - .04)], 'dat', (x, y, z), 32); return z + h - .05
def bon(x0, x1, y0, y1, h, mat_=(), z=0):   # bồn cây, thành ốp gạch
    hop((x0, x1), (y0, y1), (z - .05, z + h - .006), 'da', 0); hop((x0 + .10, x1 - .10), (y0 + .10, y1 - .10), (z + h - .05, z + h + .012), 'dat', 0)
    for p, q in (((x0 - .02, x1 + .02), (y0 - .02, y0 + .11)), ((x0 - .02, x1 + .02), (y1 - .11, y1)), ((x0 - .02, x0 + .11), (y0, y1)), ((x1 - .11, x1 + .02), (y0, y1))): hop(p, q, (z + h, z + h + .04), 'son', .008)
    for v, t in mat_: k = {'t': (2, y0 - .006, x0, x1), 'g': (0, x0 - .006, y0, y1), 'p': (0, x1 + .006, y0, y1)}[t]; app(v, *k, z, z + h)
def bac3(x0, x1, y1, ytr, F, n=3, d=.34, no=.0, ben=(0, 0), vung='bac'):   # tam cấp n bậc; y1 = mép tường, ytr = mép trước bậc trên cùng; ben: ốp hông trái, phải; no: bậc dưới nở ra
    h = F / n
    for i in range(n): e = no * (n - 1 - i); y = ytr - (n - 1 - i) * d; z = (i + 1) * h; Y1 = y1 if i == n - 1 else y + d; hop((x0 - e + .006, x1 + e - .006), (y + .006, y1 if i == n - 1 or no else Y1 + .02), (-.05, z - .006), 'da', 0); app(vung, 2, y, x0 - e, x1 + e, z - h, z); app(vung, 1, z, x0 - e, x1 + e, y, Y1)
    for s, x in ((-1, x0), (1, x1)):
        if ben[s > 0]:
            for i in range(n): e = no * (n - 1 - i); app(vung, 0, x + s * e, ytr - (n - 1 - i) * d, y1, i * h, (i + 1) * h); e and app(vung, 1, (i + 1) * h, *sorted((x + s * e, x + s * (e - no))), ytr - (n - 2 - i) * d, y1)
def nen(SX, SY0, SY1): them('san', [(-SX, SY0, 0), (SX, SY0, 0), (SX, SY1, 0), (-SX, SY1, 0)], [(0, 1, 2, 3)], 'nenApp'); them('ngoai', [(-160, -160, -.12), (160, -160, -.12), (160, 160, -.12), (-160, 160, -.12)], [(0, 1, 2, 3)], 'co')
RAO = []
def tuongRao(ngang, k, a0, a1, h, HT=1.95, chan=.60):   # h: +-1 phía sân; chân ốp gạch
    P = lambda t0, t1, d0, d1, z, m, b=0: hop((t0, t1), sorted((k + h * d0, k + h * d1)), z, m, b) if ngang else hop(sorted((k + h * d0, k + h * d1)), (t0, t1), z, m, b)
    P(a0, a1, -.2, -.012, (-.1, HT), 'raoX'); P(a0, a1, -.008, -.002, (-.1, chan), 'da'); app('chan', 2 if ngang else 0, k, a0, a1, 0, chan); P(a0, a1, -.05, .035, (chan, chan + .045), 'son', .006); P(a0, a1, -.25, .05, (HT, HT + .07), 'son', .012); n = max(1, round((a1 - a0) / 3.1))
    for i in range(n + 1): t = a0 + (a1 - a0) * i / n; P(max(a0, t - .17), min(a1, t + .17), -.02, .05, (chan + .045, HT), 'raoX', .008); P(max(a0, t - .22), min(a1, t + .22), -.25, .09, (HT + .07, HT + .13), 'son', .01)
    RAO.append((ngang, k, a0, a1, h, HT, chan, n))   # cay-that.py treo đèn, nan gỗ lên sau
def cong(SY0, g=2.5): [hop(sorted((s * (g - .04), s * .03)), (SY0 - .12, SY0 - .08), (z, z + .05), 'den', .004) for s in (-1, 1) for z in (.12, .95, 1.80)]; [hop((s * (.07 + i * .125) - .011, s * (.07 + i * .125) + .011), (SY0 - .111, SY0 - .089), (.08, 1.95), 'den', 0) for s in (-1, 1) for i in range(int((g - .1) / .125) + 1)]; hop((-g - .1, g + .1), (SY0 - 2, SY0 - .1), (-.12, -.01), 'da', 0); hop((-60, 60), (SY0 - 7.5, SY0 - 1.8), (-.14, -.06), 'duong', 0)
def cayCo(): exec(cat2('def dat(ten', "K.cay('xoai'"), globals()); exec(cat2("K.cay('xoai'", '# cây lớn trong vườn'), globals()); exec(cat2("def chau(x, y", "for x, y in ((-3.55"), globals()); exec(compile(open(os.path.join(H_, '..', 'nha-chung', 'cay-that.py'), encoding='utf-8').read(), 'cay-that.py', 'exec'), globals())
def hangBui(x0, x1, y, z, k=('trang', 'lanY', 'bui', 'huyetDu'), t=(.42, .58), b=.36, hoa=-.42):
    for x in np.arange(x0, x1, b): dat(R.choice(k), x, y, z, R.uniform(*t)); hoa and dat(R.choice(['hoa_cam', 'hoa_hong', 'hoa_trang', 'la_thap']), x + .1, y + hoa, z, R.uniform(.7, .95))
def vuonBen(SX, y0, y1, cay=((-3.8, 'sao', .8), (2.0, 'hoaHong', .85), (6.6, 'sao', .85), (11.9, 'hoaVang', .9)), nr=1.15):   # hai bồn cây dọc tường rào
    for s in (-1, 1):
        a, b = sorted((s * (SX - .02), s * (SX - nr))); bon(a, b, y0, y1, .36, (('chan', 'p' if s < 0 else 'g'), ('chan', 't')))
        for y, c, t in cay: dat(c, s * (SX - .55), y, .36, t)
        for y in np.arange(y0 + .4, y1 - .3, .5): dat(R.choice(['trang', 'bui', 'lanY', 'huyetDu', 'duongXi', 'buiNhat']), s * (SX - R.uniform(.35, .6)), y, .36, R.uniform(.55, .8)); dat(R.choice(['hoa_hong', 'hoa_trang', 'hoa_cam', 'la_thap']), s * (SX - nr + .22), y + .2, .36, R.uniform(.7, 1.0))
def rang(yc=5, r0=26, r1=20.5):   # rặng cây che chân trời
    for i in range(84): g = 6.2832 * i / 84; r = r0 + R.uniform(-2, 6); dat(R.choice(['xoai', 'sao']), math.sin(g) * r, yc + math.cos(g) * r, -.3, R.uniform(1.1, 1.6))
    for i in range(90): g = 6.2832 * i / 90; r = r1 + R.uniform(-.5, 1.5); dat(R.choice(['bui', 'caoLa', 'buiNhat']), math.sin(g) * r, yc + math.cos(g) * r, -.2, R.uniform(1.9, 3.1))
def ket():
    exec(cat2('w = bpy.data.worlds.new', 'import json; json.dump'), globals()); import json; json.dump(MAT, open(f'{DL}/mat.json', 'w')); print('MAT', len(MAT)); print('XONGCANH', len(bpy.data.objects), flush=True)
