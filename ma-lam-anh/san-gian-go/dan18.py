# Dán đồ vật, cửa kính dựng nét (net18.py) vào lớp ảnh m18-anh4-do, ra m18-anh4-do2, -do2-nho, -cua và in dòng cho bảng CUA_360 trong xem-360.js
#   RA=<thư mục ra> python3 ma-lam-anh/san-gian-go/dan18.py <thư mục có m18-truoc, m18-truoc-vat, m18-sau.png>
import os, sys, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'phong-360', ''); V = sys.argv[1]; RA = os.environ.get('RA', G).rstrip('/') + '/'; PX = 7168 / 2 / math.pi; BONG = .42
a = np.array(Image.open(G + 'm18-anh4-do.webp').convert('RGBA'))
def doc(t, w, h): return np.asarray(Image.open(f'{V}/{t}.png').convert('RGBA').resize((w, h), Image.LANCZOS))
def de(s, b, A):   # đặt ảnh b, độ phủ A lên vùng s
    q = a[s].astype(np.float32); Aq = q[..., 3:] / 255; At = A + Aq * (1 - A); a[s] = np.concatenate([(b * A + q[..., :3] * Aq * (1 - A)) / np.maximum(At, 1e-4), At * 255], -1).clip(0, 255).round().astype(np.uint8)
# 1. xoá món cũ bị nhòe (đèn lồng, trụ đá, chậu lớn): toạ độ nửa trái, nửa phải đối xứng qua x = 3584
XOA = [[(2825, 2060), (2925, 2060), (2925, 2255), (2825, 2255)], [(3000, 2000), (3080, 2000), (3080, 2165), (3000, 2165)], [(3112, 1965), (3180, 1965), (3180, 2098), (3112, 2098)], [(3207, 1935), (3245, 1935), (3245, 2050), (3190, 2050), (3190, 1975), (3207, 1975)], [(3246, 1680), (3355, 1680), (3355, 1972), (3296, 2014), (3246, 2014)], [(2622, 1720), (2660, 1720), (2660, 1800), (2628, 1805)], [(2650, 1880), (2920, 1880), (2920, 1960), (2650, 1912)], [(1700, 1692), (2030, 1692), (2075, 1870), (2140, 2090), (2010, 2230), (1700, 2230)]]
m = Image.new('L', (7168, 3584)); d = ImageDraw.Draw(m)
for p in XOA: d.polygon(p, fill=255); d.polygon([(7168 - x, y) for x, y in p], fill=255)
m = np.asarray(m) > 0; a[..., 3][m] = 0
# 2. đồ vật mới phía trước, xe hơi cũ giữ nguyên
x0, y0, x1, y1 = 1640, 1480, 5528, 2300; b = doc('m18-truoc', x1 - x0, y1 - y0).astype(np.float32); v = doc('m18-truoc-vat', x1 - x0, y1 - y0)[..., 3:].astype(np.float32) / 255; s = np.s_[y0:y1, x0:x1]
xe = Image.new('L', (x1 - x0, y1 - y0)); d = ImageDraw.Draw(xe); P = [(3122, 1905), (3126, 1885), (3135, 1850), (3150, 1822), (3175, 1813), (3206, 1812), (3206, 1940), (3160, 1940), (3140, 1912)]
d.polygon([(x - x0, y - y0) for x, y in P], fill=255); d.polygon([(7168 - x - x0, y - y0) for x, y in P], fill=255); xe = np.asarray(xe.filter(ImageFilter.GaussianBlur(1)))[..., None] / 255
kho = np.zeros_like(xe); kho[:, 2924 - x0:3204 - x0] = 1; kho[:, 7168 - 3204 - x0:7168 - 2924 - x0] = 1; la = np.arange(y0, y1)[:, None, None]; xa = kho * (la < 1925) * (la > 1700)   # khung cổng: chỉ hiện tường đá trong ô cổng, sau xe
ngoai = np.ones_like(xe); X = np.arange(x0, x1); trong = ((X > 2700) & (X < 3246)) | ((X > 7168 - 3246) & (X < 7168 - 2700)); T = trong[None, :, None] * (la < 1912) * (la > 1700)
cu = a[s].copy(); vat = np.where(T > 0, v * xa * (1 - xe), v); denl = v * (T > 0) * (la > 1932); tong = b[..., 3:] / 255; bg = np.clip(tong - v, 0, 1) * BONG * (T == 0) * np.clip(np.minimum(np.arange(x0, x1) - x0, x1 - np.arange(x0, x1)) / 160, 0, 1)[None, :, None] * (kho * (la < 1935) == 0)
cay_ = (cu[..., :3].max(-1, keepdims=True) < 60) & (T > 0) & (la < 1745); vat = vat * (1 - cay_)   # cành cây khô trước tường
de(s, np.zeros_like(b[..., :3]), bg); de(s, b[..., :3], vat)
# 3. ba ô cửa kính phía sau, liền qua mép ảnh
hx, y0, y1 = 1450, 1240, 2400; im = Image.open(V + '/m18-sau.png').convert('RGBA').filter(ImageFilter.UnsharpMask(1.4, 70, 2)); X = (np.arange(-hx, hx) + .5) / PX; x = 2.6 * np.tan(X); cot = np.zeros(2 * hx, bool)
for u, w in ((-6.69, -3.2), (-1.9, 1.9), (3.2, 6.69)): cot |= (x > u) & (x < w)
yb = 1792 - PX * np.arctan((2.61 - 1.5) * np.cos(X) / 2.6), 1792 + PX * np.arctan(1.405 * np.cos(X) / 2.6)
def mask(w, h): Y = (np.arange(h) + .5) * (y1 - y0) / h + y0; i = (np.arange(w) * 2 * hx // w); return (cot[i][None] & (Y[:, None] > yb[0][i][None]) & (Y[:, None] < yb[1][i][None]))
n = np.array(im); n[..., 3] = np.where(mask(im.width, im.height), 255, 0); b = np.asarray(im.resize((2 * hx, y1 - y0), Image.LANCZOS)).astype(np.float32); A = mask(2 * hx, y1 - y0)[..., None].astype(np.float32)
# cây chậu đất nung trước cửa giữ nguyên
r = np.roll(a, hx, 1)[y0:y1, :2 * hx, :3].astype(int); giu = Image.new('L', (2 * hx, y1 - y0)); d = ImageDraw.Draw(giu); c = lambda P: [(x * 1.15 - 1150 + hx, y * 1.15 + 1650 - y0) for x, y in P]
d.polygon(c([(1757, 412), (1775, 396), (1860, 387), (1950, 392), (1967, 410), (1960, 440), (1968, 480), (1957, 515), (1900, 556), (1810, 554), (1760, 490), (1765, 445)]), fill=255); d.polygon(c([(20, 415), (40, 398), (110, 392), (190, 398), (209, 415), (203, 445), (207, 490), (160, 550), (70, 550), (20, 480), (26, 445)]), fill=255); X = np.abs(np.arange(2 * hx) - hx)[None]; Y = np.arange(y0, y1)[:, None]
la_ = (r[..., 1] > r[..., 0] + 5) & (r[..., 1] > r[..., 2] + 14) & (X > 810) & (X < 1190) & (Y > 1860); giu = np.asarray(Image.fromarray(np.maximum(np.asarray(giu), la_ * np.uint8(255))).filter(ImageFilter.MedianFilter(3)).filter(ImageFilter.GaussianBlur(.7))).astype(np.float32) / 255
a = np.roll(a, hx, 1); s = np.s_[y0:y1, :2 * hx]; g = giu[..., None] * (a[s][..., 3:] / 255); de(s, b[..., :3], A * (1 - g)); a = np.roll(a, -hx, 1)
Image.fromarray(a).save(RA + 'm18-anh4-do2.webp', quality=86, method=5, exact=False); p = a.astype(np.float32); p[..., :3] *= p[..., 3:] / 255; p = np.stack([np.asarray(Image.fromarray(p[..., i]).resize((2048, 1024), Image.LANCZOS)) for i in range(4)], -1); p[..., :3] /= np.maximum(p[..., 3:] / 255, 1e-3); Image.fromarray(p.clip(0, 255).round().astype(np.uint8)).save(RA + 'm18-anh4-do2-nho.webp', quality=84, method=5)
# 4. lớp ánh sáng: chỗ món cũ vừa xoá lấp bằng độ sáng tường, nền hai bên
q = np.array(Image.open(G + 'm18-anh4-sang-san.webp').convert('RGB')).astype(np.float32); lo = np.asarray(Image.fromarray(m).resize((3584, 1792))) & (np.arange(1792) > 840)[:, None]; lo = np.asarray(Image.fromarray(lo).filter(ImageFilter.MaxFilter(9)))
for y in np.flatnonzero(lo.any(1)):
    ok = ~lo[y]; I = np.arange(3584)
    for k in range(3): q[y][~ok, k] = np.interp(I[~ok], I[ok], q[y][ok, k])
Image.fromarray(np.where(lo[..., None], np.asarray(Image.fromarray(q.astype(np.uint8)).filter(ImageFilter.GaussianBlur(4))), q).astype(np.uint8)).save(RA + 'm18-anh4-sang-san2.webp', quality=88, method=5)
W, H = im.size; n[..., 3] = (n[..., 3] * (1 - np.asarray(Image.fromarray((g[..., 0] * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)) / 255)).astype(np.uint8); Image.fromarray(n).save(RA + 'm18-anh4-cua.webp', quality=82, method=5); kx, ky = 5120 / 7168, 2560 / 3584; f = lambda v: f'{v:g}'
print(f"'m18-anh4': [{W}, {H}, [{f((7168 - hx) * kx)}, {f(y0 * ky)}, 5120, {f(y1 * ky)}, 0, 0, {W // 2}, {H}], [0, {f(y0 * ky)}, {f(hx * kx)}, {f(y1 * ky)}, {W // 2}, 0, {W // 2}, {H}]],", os.path.getsize(RA + 'm18-anh4-cua.webp') // 1024, 'KB')
