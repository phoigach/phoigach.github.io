# Lớp nắng và bóng thật cho gạch của nhà mẫu 360° (m01–m15), thay lớp -sang-san êm phẳng.
#   node ma-lam-anh/canh-360.js > canh.json
#   python3 ma-lam-anh/nang-360.py canh.json <thư mục ảnh gốc> [mã...]     ghi phong-360/<mã>-nang.webp
# Ảnh gốc: phong-360/<mã>-sang.webp và -do.webp ở commit 4701790 (nắng, bóng cây, vệt soi đèn chụp trên chính sân đó).
# Trị số ghi trong ảnh: 204 = gạch đúng màu viên thật; nắng sáng hơn, bóng râm tối và hơi xanh hơn.
import json, sys, os
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates, binary_erosion, minimum_filter
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'phong-360') + '/'
W, H = 2560, 1280
# Sân còn in hoa văn gạch cũ thì mượn nắng của sân cùng tầm máy: mã -> (sân cho mượn, soi gương)
MUON = {'m04': ('m03', 0), 'm10': ('m05', 1), 'm14': ('m04', 1), 'm11': ('m03', 1), 'm15': ('m08', 0), 'm12': ('m12', 0), 'm13': ('m03', 0)}
lo = ((np.arange(W) + .5) / W - .5) * 2 * np.pi; la = (.5 - (np.arange(H) + .5) / H) * np.pi; lo, la = np.meshgrid(lo.astype(np.float32), la.astype(np.float32))
mo = lambda a, s: gaussian_filter(a.astype(np.float32), s, mode=('nearest', 'wrap'))
def lap(v, m, ss=(3, 8, 24, 80, 240)):   # điền chỗ m = 0 bằng trung bình lân cận, từ hẹp ra rộng
    ra = np.where(m > 0, v, 0).astype(np.float32); co = m.astype(np.float32); xong = m > 0
    for s in ss:
        q = max(1, s // 6); a, b = [mo(x[::q, ::q], s / q) for x in (ra * (m > 0), co)]
        if q > 1: a, b = [np.asarray(Image.fromarray(x).resize((W, H), Image.BILINEAR)) for x in (a, b)]
        o = ~xong & (b > .02); ra[o] = (a / np.maximum(b, 1e-4))[o]; xong |= o
    return ra
def alpha(p): return np.asarray(Image.open(p).convert('RGBA').getchannel('A').resize((W, H), Image.BOX)).astype(np.float32) / 255
def nguon(goc, k, ds):
    ma = next(m for m in ds if m.startswith(k + '-')); S = np.asarray(Image.open(f'{goc}/{ma}-sang.webp').convert('RGB')).astype(np.float32); A = alpha(f'{goc}/{ma}-do.webp')
    return np.clip((S @ [.2126, .7152, .0722] - 74) / 104, 0, 1).astype(np.float32), A
def lam(ma, P, goc, ds):
    k = ma.split('-')[0]; f = G + ma + '-do2.webp'; f = G + ma + '-do3.webp'; A = alpha(f if os.path.exists(f) else G + ma + '-do.webp'); ho = A < .5
    a0 = np.asarray(Image.open(G + ma + '-sang-san.webp').convert('RGBA')); dau = np.where(la > -.05, 255, a0[..., 3])   # trên chân trời không thể là nền sân
    t0, Ag = nguon(goc, k, ds); R, c = P['R'], P['may']; ch = np.cos(la)
    # vùng: 1 nền sân, 2 mặt đứng, 5 bậc
    t = [np.where(v > 0, R[i] - c[i], -c[i]) / np.where(abs(v) < 1e-6, 1e-6, v) for i, v in enumerate((np.sin(lo) * ch, np.sin(la), -np.cos(lo) * ch))]
    san = (t[1] < t[0]) & (t[1] < t[2]) & (la < 0); te = np.where(la < 0, t[1], 1e9) * ch; vung = np.where(san, 1, 2)
    for r in P['mat']:
        if r[1] != 3: continue
        y = c[1] + r[2] * np.tan(la); o = (lo * r[2] >= r[3]) & (lo * r[2] <= r[4]) & (y >= r[5]) & (y <= r[6]) & (r[2] < te) & (dau >= 230)
        vung[o] = 5 if r[0] == 'bac' else 2; te = np.where(o, r[2], te)
    nen = vung == 1; dung = vung == 2
    # --- nền sân
    if k in MUON and MUON[k][0] != k:
        n, An = nguon(goc, MUON[k][0], ds)
        if MUON[k][1]: n, An = n[:, ::-1], An[:, ::-1]
    else: n, An = t0, Ag
    dung_duoc = binary_erosion(An < .5, iterations=9) & (la < -.12)
    bac3 = (abs(lo) < 1.3) & (la > -.66) if k in ('m04', 'm11', 'm13') else np.zeros_like(ho)   # nắng mượn của m03: bỏ bóng loang của bậc tam cấp bên đó, không thì thành vệt tròn trên nền (Yến báo 26/12/2026)
    tn = lap(n, dung_duoc & ~bac3); q = np.clip(mo(bac3, 14), 0, 1); tn = tn * (1 - q) + mo(tn, 26) * q
    tn = np.clip(tn, 0, 1); bongCay = tn
    # sát chân tường, chậu, bồn: ít trời rọi tới nên tối dần, hai lớp rộng và hẹp
    vat = np.where(la > -1.2, A, 0) * 1.0; khuat = np.clip(mo(np.maximum(vat, ~nen & (la > -.9)), 5) * 1.5 - .25, 0, 1) * .30 + np.clip(mo(np.maximum(vat, ~nen & (la > -.9)), 26) * 1.3 - .2, 0, 1) * .20
    s = bongCay ** .9; rgb = np.stack([.70 + .375 * s, .715 + .345 * s, .75 + .27 * s], -1); rgb *= (1 - khuat)[..., None]
    # --- mặt đứng: giữ quầng đèn, bóng mái hiên của ảnh, bỏ vân tường cũ
    tuongOK = binary_erosion(Ag < .5, iterations=5) & dung; tw = lap(t0, tuongOK, (3, 8, 24, 80)); tw = mo(tw, 30) if k in ('m13', 'm11') else mo(tw, 5) * .6 + mo(tw, 22) * .4
    kw = np.clip(mo(np.where(dung, A, 0), 5) * 1.5 - .25, 0, 1) * .16
    w = np.stack([.80 + .26 * tw, .805 + .235 * tw, .82 + .19 * tw], -1) * (1 - kw)[..., None]
    rgb = np.where(dung[..., None], w, rgb)
    # --- bậc: giữ nét cổ bậc, mũi bậc của ảnh
    b = np.stack([.66 + .42 * t0, .67 + .40 * t0, .70 + .36 * t0], -1); rgb = np.where((vung == 5)[..., None], b, rgb)
    # bậc trước cửa nhà phố: mặt bậc bắt nắng, mũi bậc viền sáng, cổ bậc tối, bóng đổ xuống sân
    for r in P['mat']:
        if r[0] != 'bac' or k not in ('m01', 'm02', 'm08', 'm09'): continue
        n = 3 if k == 'm09' else 1; y = (c[1] + r[2] * np.tan(la)) - r[5]; cao = (r[6] - r[5]) / n; q = np.clip(y / cao, 0, n - 1e-3) % 1; o = (vung == 5) & (y >= 0); sg = mo(np.where(nen, bongCay, 0), 14) / np.maximum(mo(nen, 14), .05)
        ho0 = np.where(q < .56, .50 + .16 * q, np.where(q < .61, 1.22, .86 + .1 * np.clip((q - .61) / .3, 0, 1)))[..., None]; m = np.stack([1.0 + .2 * sg, 1.0 + .18 * sg, 1.02 + .12 * sg], -1) * ho0; rgb = np.where(o[..., None], m, rgb)
        a = lo * r[2]; ngang = np.clip((a - r[3] + .12) / .12, 0, 1) * np.clip((r[4] + .12 - a) / .12, 0, 1); d0 = r[2] * 0 + c[1] / np.maximum(np.tan(-la), .01) - 0; x0 = np.clip((r[2] - d0) / .32, 0, 1); rgb *= np.where(nen & (d0 < r[2] + .02), 1 - .38 * (1 - x0) ** 1.6 * ngang, 1)[..., None]
    x = np.dstack([(rgb * 204).clip(0, 255), dau]).astype(np.uint8)
    Image.fromarray(x).save(G + ma + '-nang.webp', quality=88, method=5, exact=True); print(ma, os.path.getsize(G + ma + '-nang.webp') // 1024, 'KB', flush=True)
if __name__ == '__main__':
    P = json.load(open(sys.argv[1])); P = {m: v for m, v in P.items() if not m.startswith('m16')}
    for m, v in P.items():
        if len(sys.argv) < 4 or m.split('-')[0] in sys.argv[3:]: lam(m, v, sys.argv[2], P)
