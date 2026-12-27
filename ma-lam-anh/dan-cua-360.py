# Dán cửa dựng mới (ma-lam-anh/cua-360.py) vào ảnh 360° nhà mẫu m01–m15, và ghi ảnh cửa nét gấp đôi cho lúc phóng gần (27/12/2026).
#   python3 ma-lam-anh/dan-cua-360.py <thư mục cửa> [mã...]     đọc phong-360/<mã>-do<n>, ghi -do<n+1>, -do<n+1>-nho, -cua.webp; in dòng cho bảng CUA_360 trong xem-360.js
import sys, os
import numpy as np
from PIL import Image, ImageFilter
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'phong-360') + '/'; CUA = sys.argv[1] + '/'; RA = os.environ.get('RA', G) + '/'
# mã: (tên tệp, số lớp đang dùng)
TEP = {'m01': ('m01-anh4', 5), 'm02': ('m02-anh3', 5), 'm03': ('m03-anh7', 3), 'm04': ('m04-anh3', 6), 'm05': ('m05-anh8', 3), 'm06': ('m06-anh2', 6), 'm07': ('m07-anh7', 3), 'm08': ('m08-anh2', 6), 'm09': ('m09-anh7', 3), 'm10': ('m10-anh7', 3), 'm11': ('m11-anh2', 5), 'm12': ('m12-anh7', 2), 'm13': ('m13-anh7', 2), 'm14': ('m14-anh2', 6), 'm15': ('m15-anh3', 6)}
# ô cửa trong ảnh 5120, khớp bảng CUA của cua-360.py
O = {'m01': [('m01', 2090, 1043, 3152, 1814)], 'm02': [('m02', 2209, 1067, 3106, 1805)], 'm03': [('m03', 2313, 850, 3398, 1655), ('m03s', 1542, 838, 1887, 1414)], 'm04': [('m04', 2018, 949, 2716, 1551), ('m04s', 3271, 958, 3807, 1438)],
     'm05': [('m05', 2385, 958, 3303, 1595), ('m05s', 1238, 960, 1738, 1418)], 'm06': [('m06', 2136, 1006, 3080, 1590)], 'm07': [('m07', 2346, 836, 3412, 1585), ('m07s', 1306, 912, 1945, 1446)], 'm08': [('m08', 2192, 1108, 2981, 1660)], 'm09': [('m09', 2109, 1174, 3049, 1798)],
     'm10': [('m10', 2112, 688, 3040, 1478), ('m10s', 1680, 789, 1834, 1245)], 'm11': [('m11', 2022, 872, 3084, 1551)], 'm12': [('m12', 1920, 786, 3184, 1536)], 'm13': [('m13', 2249, 783, 3188, 1492), ('m13s', 1632, 783, 2008, 1268)], 'm14': [('m14', 2228, 888, 3020, 1504), ('m14s', 1706, 910, 1988, 1329)], 'm15': [('m15', 1845, 838, 3270, 1612)]}
# ô có lá cây đứng trước cửa: giữ lại lá của ảnh cũ
LA = {'m03': [(1542, 1180, 1610, 1414)], 'm04': [(3271, 1405, 3807, 1438)], 'm05': [(2385, 1130, 2475, 1450), (3255, 1130, 3303, 1450)], 'm07': [(1306, 1420, 1945, 1446)], 'm10': [(2112, 1130, 2290, 1478), (2880, 1130, 3040, 1478)], 'm12': [(1920, 1190, 1995, 1420), (3130, 1190, 3184, 1420)]}
def la(a, o):   # lá cây: xanh hơn đỏ và lam; chậu trắng thì khai riêng
    v = a[o[1]:o[3], o[0]:o[2]].astype(np.int16); r, g, b = v[..., 0], v[..., 1], v[..., 2]; m = Image.fromarray((((g - b > 16) & (g - r > 3)) * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.8)); return np.asarray(m).astype(np.float32) / 255
# chậu trắng đứng trước cửa: giữ lại điểm sáng trong ô
CHAU = {'m10': [(2112, 1380, 2178, 1478), (3016, 1370, 3040, 1478)]}
def xoa(a, x0, y0, x1, y1): a[y0:y1, x0:x1, 3] = 0
def keo(a, x, tu, den, y0, y1):   # kéo dọc cột x: đường ở độ cao tu về độ cao den, hai đầu y0, y1 đứng yên
    Y = np.arange(y0, y1) + .5; q = np.interp(Y, [y0, den, y1], [y0, tu, y1]) - .5; i = np.clip(np.floor(q).astype(int), 0, a.shape[0] - 2); t = (q - i).reshape((-1,) + (1,) * (a.ndim - 2)); c = a[:, x].astype(np.float32); a[y0:y1, x] = (c[i] * (1 - t) + c[i + 1] * t).round().astype(a.dtype)
def tran(a, D, T, y0, y1):   # mép trần trên cửa cong theo ảnh cũ: kéo về đường thẳng y = T
    X, Y = zip(*D)
    for x in range(X[0], X[-1]): keo(a, x, float(np.interp(x, X, Y)), T, y0, y1)
# chân tường trong lớp nắng: đường cong cũ (hộp) -> đường thẳng khớp mặt tường trong MAU. mã: (cách tường trước, trái, phải), vĩ độ chân tường mới, kinh độ hai góc
NANG = {'m11': ((4.68, 3.1, 3.3), .3325, (-1.0, .99)), 'm14': ((5.29, 4.0, 3.8), .2749, (-1.1, .73))}
def nang(k):
    (dz, xt, xp), l1, (a0, a1) = NANG[k]; f = G + TEP[k][0] + '-nang'; n = np.array(Image.open(f + '.webp').convert('RGB')); H, W = n.shape[:2]; v = lambda l: (.5 - l / np.pi) * H
    for x in range(int((a0 / 2 / np.pi + .5) * W), int((a1 / 2 / np.pi + .5) * W)): lo = ((x + .5) / W - .5) * 2 * np.pi; l0 = np.arctan(1.6 * max(np.cos(lo) / dz, abs(np.sin(lo)) / (xt if lo < 0 else xp))); keo(n, x, v(-l0), v(-l1), int(v(-.02)), int(v(-.62)))
    Image.fromarray(n).save((RA + TEP[k][0] + '-nang') + '2.webp', quality=84, method=5)
def truoc(k, a):   # dọn dấu cửa cũ quanh ô cửa mới
    if k == 'm11': xoa(a, 1968, 1545, 3140, 1668); a[790:836, 3135:3228, :3] = a[806:807, 3135:3228, :3]; a[790:836, 3135:3228, 3] = 255; tran(a, [(1788, 868), (1860, 857), (2027, 824), (2300, 795), (2550, 786), (2800, 797), (3081, 835), (3228, 836)], 835, 600, 871)
    if k == 'm14': tran(a, [(1695, 795), (2225, 787), (2400, 780), (2560, 778), (2700, 782), (2800, 792), (2900, 806), (3015, 819)], 795, 640, 887); xoa(a, 3016, 795, 3160, 860)
    if k == 'm05': xoa(a, 2178, 1180, 2203, 1596)
    if k == 'm15':   # tường hai bên cửa xếp: kéo màu tường kề bên phủ lên cánh cửa cũ
        a[872:940, 2040:3075, :3] = (a[862:872, 2040:3075, :3].mean(0, keepdims=True) + np.random.default_rng(2).normal(0, 1.2, (68, 1035, 1))).clip(0, 255)
        for x0, x1, xs in ((1846, 2052, 1836), (3062, 3225, 3240)):
            m = np.asarray(Image.fromarray(a[820:1548, xs:xs + 8, :3].mean(1, keepdims=True).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))).astype(np.float32); a[820:1548, x0:x1, :3] = (m + np.random.default_rng(1).normal(0, 1.2, (728, x1 - x0, 1))).clip(0, 255); a[820:1548, x0:x1, 3] = 255; xoa(a, x0, 1548, x1, 1620)
# viền tường cũ sót quanh cửa: xoá các cạnh (t trên, d dưới, l trái, r phải) bề rộng 16 điểm, chừa lá cây
VIEN = {'m01': 'tlr', 'm02': 'tlrd', 'm03': 'tlrd', 'm03s': 'tlrd', 'm04': 'lr', 'm04s': 'tlr', 'm05': 'tlr', 'm05s': 'tlrd', 'm06': 'lr', 'm07': 'tlrd', 'm07s': 'tlr', 'm08': 'tlrd', 'm09': 'tlrd', 'm10': 'tlr', 'm10s': 'tlrd', 'm11': 'd', 'm12': 'tlrd', 'm13': 'tlr', 'm13s': 'tlrd', 'm14': 'lrd', 'm14s': 'tlrd'}
def vien(a, c, x0, y0, x1, y1, r=16):
    for k in VIEN.get(c, ''):
        o = {'t': (x0 - r, y0 - r, x1 + r, y0), 'd': (x0 - r, y1, x1 + r, y1 + r), 'l': (x0 - r, y0, x0, y1), 'r': (x1, y0, x1 + r, y1)}[k]; s = np.s_[o[1]:o[3], o[0]:o[2]]; q = a[s]; m = ((la(a, o) < .1) | (q[..., :3].max(-1) < 40)) & (q[..., 3] > 215); q[..., 3][m] = 0
HIEN = {'m05': ((1930, 1590, 3790, 1780), [(2253, 2360, 1626), (3373, 3470, 1609)])}   # nền hiên là ảnh mờ: bỏ, để lát gạch thật; giữ chậu
# m05: tường gạch bông gió hai bên dựng lại (bong-gio.py ra bonggio-p.png, bonggio-t.png): 4 góc mảng tường trong ảnh (trên trái, trên phải, dưới phải, dưới trái), số cột, tệp
RAO = [((3744, 1243), (4022, 1226), (4022, 1573), (3744, 1525), 8, 'p'), ((4097, 1218), (4553, 1181), (4553, 1680), (4097, 1544), 12, 'p'), ((556, 1178), (878, 1215), (878, 1530), (556, 1659), 9, 't'), ((927, 1224), (1071, 1235), (1071, 1466), (927, 1509), 5, 't')]
def rao(a):
    for *P, n, t in RAO:
        x0, y0, x1, y1 = min(p[0] for p in P), min(p[1] for p in P), max(p[0] for p in P), max(p[1] for p in P); w, h = x1 - x0, y1 - y0; g = Image.open(f'{CUA}bonggio-{t}.png').convert('RGBA'); g = g.crop((0, 0, round(g.width * n / 12), g.height)); nen = Image.new('RGBA', g.size, (92, 104, 62, 255)); nen.alpha_composite(g); g = nen
        A, B = [], []
        for (X, Y), (u, v) in zip(P, ((0, 0), (g.width, 0), (g.width, g.height), (0, g.height))): X = (X - x0) * 3; Y = (Y - y0) * 3; A += [[X, Y, 1, 0, 0, 0, -u * X, -u * Y], [0, 0, 0, X, Y, 1, -v * X, -v * Y]]; B += [u, v]
        z = g.transform((w * 3, h * 3), Image.PERSPECTIVE, np.linalg.solve(np.array(A, float), np.array(B, float)).tolist(), Image.BICUBIC).resize((w, h), Image.LANCZOS); z = np.asarray(z).astype(np.float32); s = np.s_[y0:y1, x0:x1]; q = a[s].astype(np.float32); mau = q[..., :3].max(-1) - q[..., :3].min(-1); Y = np.arange(y0, y1)[:, None]
        cay = ((mau > 62) & (Y > 1470)) | ((mau > 30) & (q[..., :3].max(-1) < 90) & (Y > 1500)); cay = np.asarray(Image.fromarray((cay * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(.8))).astype(np.float32) / 255; k = (z[..., 3] / 255 * (1 - cay))[..., None]; am = np.array([1.06, 1.0, .9]) * (.92 + .1 * np.clip((Y - 1400) / 200, 0, 1))[..., None]
        a[s][..., :3] = (q[..., :3] * (1 - k) + (z[..., :3] * am).clip(0, 255) * k).round().astype(np.uint8)
VUN = {'m07': [(1984, 1608, 2108, 1624)]}   # vệt xám cũ ở chân tường
def tuoi(im, m=1.0):   # kính bớt đục: tăng tương phản, bớt ngả vàng, mép gọn hơn (so với ảnh Jega 27/12/2026)
    a = np.asarray(im).astype(np.float32); x = a[..., :3] / 255 * np.array([.985, 1.0, 1.05]); x = np.clip((x - .035 * m) / (1 - .075 * m), 0, 1); y = x + m * .55 * x * (1 - x) * (2 * x - 1) ; g = y.mean(-1, keepdims=True); y = g + (y - g) * .94
    r = Image.fromarray((np.clip(y, 0, 1) * 255).round().astype(np.uint8)).filter(ImageFilter.UnsharpMask(1.6, 75, 2)); return Image.fromarray(np.dstack([np.asarray(r), a[..., 3].astype(np.uint8)]))
def lam(k):
    ten, n = TEP[k]; a = np.array(Image.open(f'{G}{ten}-do{n if n > 1 else ""}.webp').convert('RGBA')); goc = a.copy(); truoc(k, a); net = []
    for c, x0, y0, x1, y1 in O[k]:
        w, h = x1 - x0, y1 - y0; im = tuoi(Image.open(CUA + c + '.png').convert('RGBA'), .5 if c in ('m04', 'm15', 'm10') else 1.0); to = im if im.width == 2 * w else im.resize((2 * w, 2 * h), Image.LANCZOS); M = np.zeros((h, w), np.float32)
        for o in LA.get(k, []):
            u = (max(o[0], x0), max(o[1], y0), min(o[2], x1), min(o[3], y1))
            if u[2] > u[0] and u[3] > u[1]: M[u[1] - y0:u[3] - y0, u[0] - x0:u[2] - x0] = np.maximum(M[u[1] - y0:u[3] - y0, u[0] - x0:u[2] - x0], la(goc, u))
        for o in CHAU.get(k, []):
            if x0 <= o[0] and o[2] <= x1 and y0 <= o[1]: z = Image.fromarray(((goc[o[1]:o[3], o[0]:o[2], :3].min(-1) > 88) * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(7)).filter(ImageFilter.GaussianBlur(.8)); u = np.s_[o[1] - y0:o[3] - y0, o[0] - x0:o[2] - x0]; M[u] = np.maximum(M[u], np.asarray(z) / 255)
        b = np.asarray(im.resize((w, h), Image.LANCZOS)).astype(np.float32); kin = c != 'm15'; A = (np.ones((h, w, 1)) if kin else b[..., 3:] / 255) * (1 - M[..., None]); s = np.s_[y0:y1, x0:x1]; q = a[s].astype(np.float32); Aq = q[..., 3:] / 255; At = A + Aq * (1 - A)
        a[s] = np.concatenate([(b[..., :3] * A + q[..., :3] * Aq * (1 - A)) / np.maximum(At, 1e-4), At * 255], -1).clip(0, 255).round().astype(np.uint8)
        vien(a, c, x0, y0, x1, y1); t = np.array(to); mm = np.asarray(Image.fromarray((M * 255).astype(np.uint8)).resize((2 * w, 2 * h), Image.BICUBIC)).astype(np.float32) / 255; t[..., 3] = ((255 if kin else t[..., 3]) * (1 - mm)).round().astype(np.uint8); net.append((t, x0, y0, x1, y1))
    if k == 'm05':
        rao(a); a[1610:1716, 1815:1965, 3] = 0; q = a[1505:1660, 1080:1835]; m = (q[..., :3].max(-1).astype(int) - q[..., :3].min(-1) < 26) & (q[..., :3].min(-1) > 105) & (np.arange(1505, 1660)[:, None] < 1612); q[..., 3][m] = 0
    if k in HIEN:
        (x0, y0, x1, y1), cc = HIEN[k]; m = np.ones((y1 - y0, x1 - x0), bool)
        for l, r, d in cc: X = np.arange(l, r); m[:, l - x0:r - x0] &= np.arange(y0, y1)[:, None] > d - 8 * np.abs((X - (l + r) / 2) / (r - l) * 2)[None] ** 6
        q = a[y0:y1, x0:x1]; q[..., 3][m & (q[..., 3] > 215)] = 0
    for x0, y0, x1, y1 in VUN.get(k, []): q = a[y0:y1, x0:x1]; q[..., 3][q[..., 3] > 215] = 0
    im = Image.fromarray(a); im.save(f'{RA}{ten}-do{n + 1}.webp', quality=86, method=5, exact=False); p = np.asarray(a).astype(np.float32); p[..., :3] *= p[..., 3:] / 255; p = np.stack([np.asarray(Image.fromarray(p[..., i]).resize((2048, 1024), Image.BOX if 0 else Image.LANCZOS)) for i in range(4)], -1); p[..., :3] /= np.maximum(p[..., 3:] / 255, 1e-3); Image.fromarray(p.clip(0, 255).round().astype(np.uint8)).save(f'{RA}{ten}-do{n + 1}-nho.webp', quality=84, method=5)
    L = 8; W = max(t.shape[1] for t, *_ in net) + 2 * L; H = sum(t.shape[0] + 2 * L for t, *_ in net); g = np.zeros((H, W, 4), np.uint8); y = 0; ra = []   # chừa lề 8 điểm lặp màu mép cho khỏi lem khi thu nhỏ
    for t, x0, y0, x1, y1 in net: h, w = t.shape[:2]; g[y:y + h + 2 * L, :w + 2 * L] = np.pad(t, ((L, L), (L, L), (0, 0)), 'edge'); ra.append([x0, y0, x1, y1, L, y + L, w, h]); y += h + 2 * L
    Image.fromarray(g).save(f'{RA}{ten}-cua.webp', quality=82, method=5); print(f"'{ten}': [{W}, {H}, {', '.join(map(str, ra))}],", os.path.getsize(f'{RA}{ten}-cua.webp') // 1024, 'KB', flush=True)
if __name__ == '__main__':
    for k in sys.argv[2:] or TEP: lam(k); k in NANG and nang(k)
