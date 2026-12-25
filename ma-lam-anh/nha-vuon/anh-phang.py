# Ảnh mặt tiền phẳng của m16 (màn Mặt tiền & sân vườn): python anh-phang.py <thư mục exr> <x,y,z máy> <nhìn tới x,y,z,góc,cao> <thư mục ra> <tên>
# Ghi <tên>.jpg, <tên>-na.png (mã từng mặt ở kênh đỏ), <tên>-sang.jpg (128 = sáng vừa), <tên>-ngoi.png và in bảng mặt cho mat-tien-canh.js
import sys, json; from sac import *; from PIL import Image
vao, may, nhin, ra, ten = sys.argv[1:6]; may = np.array(eval('[' + may + ']'), float); *toi, goc, cao = eval('[' + nhin + ']')
def rgba(k):
    with OpenEXR.File(f'{vao}/phang-{k}.exr') as f: return np.ascontiguousarray(f.channels()['RGBA'].pixels).astype(np.float32)
anh, do, sg, ng = [rgba(k) for k in ('anh', 'do', 'sang', 'ngoi')]; H, W = do.shape[:2]
f = np.array(toi, float) - may; f /= np.linalg.norm(f); r = np.cross(f, [0, 0, 1]); r /= np.linalg.norm(r); u = np.cross(r, f); F = W / 2 / np.tan(np.radians(goc) / 2)
X, Y = np.meshgrid(np.arange(W) + .5, np.arange(H) + .5); D = f + ((X - W / 2) / F)[..., None] * r + ((H / 2 - Y) / F)[..., None] * u
def chieu(p): v = np.array(p, float) - may; z = v @ f; return [round(float(W / 2 + F * (v @ r) / z), 1), round(float(H / 2 - F * (v @ u) / z), 1)]
# mặt: vùng, mã, gốc, trục U (mm ngang), trục V (mm lên), rộng, cao (m); chữ nhật kt theo thứ tự 4 góc của app
B = [('san', (-8.6, -15.5, .004), (17.2, 0, 0), (0, 15.5, 0)),
     ('bac', (-2.35, -2.45, .451), (4.7, 0, 0), (0, 2.45, 0)), ('bac', (-2.68, -2.78, .301), (5.36, 0, 0), (0, .36, 0)), ('bac', (-3.01, -3.11, .151), (6.02, 0, 0), (0, .36, 0)),
     ('bac', (-2.325, -2.431, .3), (4.65, 0, 0), (0, 0, .128)), ('bac', (-2.655, -2.761, .15), (5.31, 0, 0), (0, 0, .128)), ('bac', (-2.985, -3.091, 0), (5.97, 0, 0), (0, 0, .128)),
     ('bac', (-6.32, -.012, 0), (3.27, 0, 0), (0, 0, .44)), ('bac', (3.05, -.012, 0), (3.27, 0, 0), (0, 0, .44)),
     ('cot', (-2.8, -16.1, 0), (.6, 0, 0), (0, 0, 2.25)), ('cot', (2.2, -16.1, 0), (.6, 0, 0), (0, 0, 2.25)), ('cot', (-2.2, -16.1, 0), (0, .6, 0), (0, 0, 2.25)), ('cot', (2.2, -15.5, 0), (0, -.6, 0), (0, 0, 2.25))]
gan = np.full((H, W), 1e9); so = np.zeros((H, W), int); bang = []
for i, (v, g, U, V) in enumerate(B):
    g, U, V = (np.array(k, float) for k in (g, U, V)); n = np.cross(U, V); t = ((g - may) @ n) / (D @ n); P = may + D * t[..., None] - g; a = P @ U / (U @ U); b = P @ V / (V @ V)
    e = .012; o = (t > 0) & (t < gan) & (a > -e) & (a < 1 + e) & (b > -e) & (b < 1 + e)
    gan = np.where(o, t, gan)
    so[o] = i + 1; bang.append((v, (i + 1) * 12, [chieu(g + V), chieu(g + U + V), chieu(g + U), chieu(g)], [round(np.linalg.norm(U) * 1000), round(np.linalg.norm(V) * 1000)]))
la = do[..., 3] < .5; so[~la] = 0; print('gạch', la.mean(), 'thiếu mặt', (la & (so == 0)).mean())
Yl = sg[..., :3] @ np.array([.2126, .7152, .0722], np.float32); nang = np.percentile(Yl[la], 85) / .45; K = .92 / nang
def len_mau(x):
    y = x @ np.array([.2126, .7152, .0722], np.float32); g = np.power(np.maximum(y * K, 1e-4) / .5, -.17).clip(.8, 2.1)[..., None]; z = x * g; m = z @ np.array([.2126, .7152, .0722], np.float32); return sac(np.maximum(m[..., None] + (z - m[..., None]) * 1.14, 0), K)
luu = lambda a, p, **k: Image.fromarray(a).save(f'{ra}/{p}', **k)
C = (len_mau(tuoi_la(anh[..., :3])) * 255 + .5).clip(0, 255).astype('uint8'); luu(C, ten + '.jpg', quality=92, subsampling=0); Image.fromarray(C).crop((0, 0, W, H)).resize((216, 135), Image.LANCZOS).save(f'{ra}/nho/{ten}.jpg', quality=85)
N = np.zeros((H, W, 3), 'uint8'); N[..., 0] = so * 12; luu(N, ten + '-na.png', optimize=True)
ref = np.percentile(Yl[la], 80); s8 = (128 * np.power(np.maximum(sg[..., :3] / ref, 0), 1 / 2.2)).clip(0, 200).astype('uint8'); luu(s8, ten + '-sang.jpg', quality=90, subsampling=0)
# mái bóng trên gạch, kính chỉ là phản chiếu mờ (< 0,35), không tính là mái
luu((np.clip((ng[..., 1] - .35) / .6, 0, 1) * 255 + .5).astype('uint8'), ten + '-ngoi.png', optimize=True)
for v, na, q, kt in bang: print("  { vung: '%s', na: %d, q: %s, kt: %s, poly: [%s], phanChieu: 0.35 }," % (v, na, json.dumps(q), json.dumps(kt), json.dumps(q)))
