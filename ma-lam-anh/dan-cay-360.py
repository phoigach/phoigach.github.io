# Thay cây, chậu bị thủng, mờ trong ảnh 360° nhà mẫu bằng cây dựng thật nét, và thay nội thất nhòe sau kính nhà phố đá trắng (Yến báo 26/12/2026).
#   python3 ma-lam-anh/dan-cay-360.py <thư mục ảnh của chau-cay.py> [mã...]     đọc phong-360/<mã>-do3, ghi -do4, -do4-nho
# Ảnh 5120x2560. Ô (x0, y0, x1, y1); dán: tên, tâm gốc chậu x, đáy y, rộng cả cây, phần được phép hiện (x0, x1) nếu có vật che phía trước.
import sys, os, glob
import numpy as np
from PIL import Image, ImageFilter
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'phong-360') + '/'; CAY = sys.argv[1] + '/'; W, H = 5120, 2560
TEP = {k: next(os.path.basename(p)[:-9] for p in glob.glob(G + k + '-anh*-do3.webp')) for k in ('m01', 'm02', 'm04', 'm05', 'm06', 'm07', 'm08', 'm10', 'm14')}
def mo(k): return np.array(Image.open(G + TEP[k] + '-do3.webp').convert('RGBA'))
def het(a, *o): a[o[1]:o[3], o[0]:o[2], 3] = 0
def cot(a, x0, x1, y0, y1, yn, yt=None):   # vẽ lại mảng kẻ dọc (cửa sắt, cột): lấy màu hàng yn, chuyển dần từ hàng yt cho khỏi lộ chỗ nối
    f = a.astype(np.float32); m = f[yn:yn + 8, x0:x1, :3].mean(0)[None]; t = f[yt:yt + 5, x0:x1, :3].mean(0)[None] if yt else m; q = np.linspace(0, 1, y1 - y0)[:, None, None]
    a[y0:y1, x0:x1, :3] = (t * (1 - q) + m * q + np.random.default_rng(3).normal(0, 1.2, (y1 - y0, x1 - x0, 1))).clip(0, 255); a[y0:y1, x0:x1, 3] = 255
def cong(a, xt, tren, duoi_, canh, nan):   # vẽ lại cửa sắt nan đứng: x hai đầu, y mép trên và mép dưới hai đầu, chỗ chia cánh (0..1), số nan; giữ mảng sáng tối của ảnh cũ
    x0, x1 = xt; q = 3; w = (x1 - x0) * q; X = (np.arange(w) + .5) / q; u = X / (x1 - x0); y0, y1 = min(tren), max(duoi_); h = (y1 - y0) * q; Y = ((np.arange(h) + .5) / q + y0)[:, None]
    yt, yd = tren[0] + (tren[1] - tren[0]) * u, duoi_[0] + (duoi_[1] - duoi_[0]) * u; f = (u * nan) % 1; v = Y * 0 + 1
    sat = np.interp(f, [0, .06, .16, .34, .46, .5], [.62, 1.12, 1.18, .98, .74, .5]); khe = np.interp(f, [.5, .56, .8, .97, 1], [.18, .27, .32, .29, .45]); l = np.where(f < .5, sat, khe)
    l = np.repeat(l[None], h, 0) * (1 + .06 * np.cos((Y - y0) / (y1 - y0) * 5)); d = np.min([np.abs(u - c) for c in canh], 0) * (x1 - x0); l = np.where(d[None] < 9, np.interp(d, [0, 1, 1.8, 6, 9], [.25, .3, 1.02, 1.0, .72])[None], l)
    for e in (Y - yt[None], yd[None] - Y): l = np.where(e < 15, np.interp(e, [0, 2, 11, 15], [.8, 1.12, .98, .6]), l)
    l = l.reshape(y1 - y0, q, x1 - x0, q).mean((1, 3)); o = ((Y >= yt[None]) & (Y <= yd[None])).astype(np.float32).reshape(y1 - y0, q, x1 - x0, q).mean((1, 3))[..., None]
    z = a[y0:y1, x0:x1].astype(np.float32); g = np.asarray(Image.fromarray(a[y0:y1, x0:x1, :3]).convert('L').filter(ImageFilter.GaussianBlur(45))).astype(np.float32); g = np.clip(g / g.mean(), .8, 1.2); m = (l * g)[..., None] * np.array([158, 168, 181]) + np.random.default_rng(1).normal(0, 1.5, (y1 - y0, x1 - x0, 1))
    a[y0:y1, x0:x1, :3] = (z[..., :3] * (1 - o) + m * o).clip(0, 255); a[y0:y1, x0:x1, 3] = np.maximum(z[..., 3], o[..., 0] * 255)
def duoi(a, x0, x1, y0, dy0, dy1):   # xoá phần dưới đường chéo chân tường
    for x in range(x0, x1): a[int(dy0 + (dy1 - dy0) * (x - x0) / (x1 - x0)):y0, x, 3] = 0
def dan(a, ten, xg, day, rong, che=None, sang=1.0, vang=0.0, chau=1.0, sau=0, hep=1.0):   # sang, vang: độ sáng, ngả nắng của lá; chau: độ sáng của chậu; hep: bóp ngang cho chỗ ảnh bị kéo rộng khi nhìn
    c = Image.open(CAY + ten + '.png').convert('RGBA'); c = c.crop(c.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox())
    k = rong / c.width; rong = round(rong * hep); c = c.resize((rong, round(c.height * k)), Image.LANCZOS); b = np.asarray(c).astype(np.float32); d = b[int(b.shape[0] * .9):, :, 3].sum(0); g = 0 if sau else int((np.arange(rong) * d).sum() / d.sum()) - rong // 2
    x, y = xg - rong // 2 - g, day - c.height; la = np.clip((b[..., 1] - b[..., 2] - 12) / 20, 0, 1)[..., None]; rgb = np.clip(b[..., :3] * (la * sang * np.array([1 + vang * .5, 1 + vang * .35, 1 - vang]) + (1 - la) * chau), 0, 255); al = b[..., 3:] / 255
    if che: xx = np.arange(rong) + x; al = al * ((xx >= che[0]) & (xx < che[1]))[None, :, None]
    s = np.s_[y:y + c.height, x:x + rong]; n = a[s].astype(np.float32); An = n[..., 3:] / 255
    if sau: A = An + al * (1 - An); m = (n[..., :3] * An + rgb * al * (1 - An)) / np.maximum(A, 1e-4)   # lót phía sau
    else:   # bóng tiếp đất mềm ngay dưới đáy chậu, rồi tới cây
        q = np.zeros((H, W), np.uint8); r = np.where(b[-max(3, c.height // 60):, :, 3].max(0) > 100)[0]; yb = np.where(b[..., 3] > 100)[0].max() + y; h = max(8, c.height // 40); q[yb - h:yb + h // 3, max(0, x + r.min() - 14):x + r.max() + 26] = 150
        z = (slice(yb - 90, yb + 90), slice(max(0, x - 80), x + rong + 80)); bg = np.asarray(Image.fromarray(q[z]).filter(ImageFilter.GaussianBlur(11))).astype(np.float32)[..., None] / 255; v = a[z].astype(np.float32); Av = v[..., 3:] / 255; A2 = bg + Av * (1 - bg)
        a[z] = np.concatenate([(v[..., :3] * Av * (1 - bg) + 14 * bg) / np.maximum(A2, 1e-4), A2 * 255], -1).round().astype(np.uint8); n = a[s].astype(np.float32); An = n[..., 3:] / 255
        A = al + An * (1 - al); m = (rgb * al + n[..., :3] * An * (1 - al)) / np.maximum(A, 1e-4)
    a[s] = np.concatenate([m, A * 255], -1).clip(0, 255).round().astype(np.uint8)
def loc(a, o, dk):   # trong ô, bỏ các điểm ảnh thoả điều kiện màu
    s = np.s_[o[1]:o[3], o[0]:o[2]]; v = a[s].astype(np.int16); m = Image.fromarray((dk(v[..., 0], v[..., 1], v[..., 2]) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(.8)); a[s][..., 3] = np.minimum(a[s][..., 3], 255 - np.asarray(m))
def m01(a):
    # sau bồn trái: cửa sắt, gờ chân cửa và mảng tường be; sau chậu phải: cột trắng
    go = np.array([214, 206, 197]); cot(a, 1436, 1762, 1572, 1900, 1558, 1564); a[1660:1900, 1230:1656, :3] = np.clip(go + np.random.default_rng(2).normal(0, 1.5, (240, 426, 1)), 0, 255); a[1660:1900, 1436:1762, 3] = 255
    cong(a, (1142, 1656), (1119, 1102), (1683, 1758), (0, .2, .46, .73, 1), 38); cong(a, (3664, 4290), (1062, 1116), (1800, 1592), (0, .25, .56, .78, 1), 44)
    duoi(a, 1140, 1380, 1960, 1735, 1770); duoi(a, 1380, 1762, 2130, 1770, 1826); het(a, 1762, 1400, 2075, 2130); cot(a, 3448, 3562, 1262, 1640, 1640, 1250); het(a, 3165, 1262, 3448, 1930)
    dan(a, 'vuong', 1880, 2086, 480, sang=1.15, vang=.12, chau=.8); dan(a, 'cao', 3340, 1915, 500, sang=1.15, vang=.1, chau=.97)
def m02(a):
    goc = a.copy(); cot(a, 1808, 1935, 1200, 1530, 1534, 1192); a[1482:1496, 1808:1840] = goc[1482:1496, 1770:1802]; het(a, 1935, 1185, 2200, 1960); duoi(a, 1860, 1935, 1960, 1843, 1846)
    # nội thất sau kính: bộ cửa cùng kiểu của nhà phố gỗ, soi gương
    c = Image.open(G + TEP['m07'] + '-do3.webp').convert('RGB').crop((2362, 838, 3394, 1581)); q = np.array(c); q[640:684, 130:196] = q[640:684, 62:128]
    a[1066:1798, 2207:3107, :3] = np.asarray(Image.fromarray(q).transpose(Image.FLIP_LEFT_RIGHT).resize((900, 732), Image.LANCZOS)); a[1066:1798, 2207:3107, 3] = 255
    dan(a, 'den', 2015, 1940, 340, sang=1.18, vang=.12, chau=.55)
def m04(a):
    loc(a, (3105, 1440, 3800, 1566), lambda r, g, b: (r - g > 8)); dan(a, 'bui', 3440, 1580, 820, che=(3110, 3795), sang=.95, vang=.05, sau=1)
def m05(a): loc(a, (3526, 1060, 3604, 1612), lambda r, g, b: ~((g > r + 6) & (g > b + 18)))
def m06(a): het(a, 3590, 1085, 3866, 1185); het(a, 3470, 1185, 3866, 2020); dan(a, 'tan', 3742, 2000, 430, che=(3300, 3866), sang=.85, vang=.16, chau=.86, hep=.78)
def m07(a):
    v = Image.fromarray(a[1240:1590, 1930:2342, 3]).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(.8)); a[1240:1545, 1930:2342, 3] = np.asarray(v)[:305]; dan(a, 'la', 2150, 1552, 235, sang=.95, sau=1)
def m08(a): het(a, 1690, 1212, 2060, 1850); het(a, 3192, 1060, 3400, 1850); het(a, 3030, 1230, 3192, 1850); dan(a, 'vuong', 1880, 1836, 520, sang=1.12, vang=.1, chau=.72); dan(a, 'vuong2', 3215, 1836, 440, sang=1.12, vang=.1, chau=.72)
def m10(a): loc(a, (3040, 1230, 3270, 1368), lambda r, g, b: ~((g > r + 4) & (g > b + 14))); het(a, 3134, 1366, 3156, 1540)
def m14(a):
    [loc(a, (x0, 1225, x1, 1312), lambda r, g, b: (r > g + 2)) for x0, x1 in ((1240, 1366), (1442, 1520))]; loc(a, (1130, 1260, 1262, 1440), lambda r, g, b: (r - g > 12)); dan(a, 'bui', 1400, 1500, 700, che=(1140, 1590), sang=.7, sau=1); dan(a, 'bui', 1190, 1425, 380, che=(1138, 1252), sang=.6, sau=1)
    het(a, 3697, 1222, 3742, 1450); het(a, 3742, 1262, 3786, 1338); loc(a, (3742, 1090, 3835, 1480), lambda r, g, b: (r + g + b > 500)); dan(a, 'bui', 3560, 1530, 900, che=(3260, 3960), sang=.6, sau=1)
for k in sys.argv[2:] or TEP:
    a = mo(k); globals()[k](a); im = Image.fromarray(a); ra = G + TEP[k] + '-do4'
    im.save(ra + '.webp', quality=90, method=4, alpha_quality=95); im.resize((2048, 1024), Image.LANCZOS).save(ra + '-nho.webp', quality=82, method=5, alpha_quality=92); print(k, flush=True)
