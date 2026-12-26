# Ảnh mặt tiền phẳng cho màn Mặt tiền & sân vườn: python phang.py <thư mục .npy, tiền tố> <yaw,pit,góc> <mat.json> <thư mục ra> <tên>   (cần <tiền tố>anh, do, sang, ngoi .npy)
import sys, json, numpy as np; from PIL import Image; from ghep_mau import *
vao, nhin, mj, ra, ten = sys.argv[1:6]; yw, pi_, gg = map(float, nhin.split(',')); may = np.array([0, 0, 1.5]); a_, b_ = np.radians(yw), np.radians(pi_)
import os; anh, do, sg, ng = [np.load(f'{vao}{k}.npy').astype('f4') if os.path.exists(f'{vao}{k}.npy') else None for k in ('anh', 'do', 'sang', 'ngoi')]; H, W = do.shape[:2]
f = np.array([np.sin(a_) * np.cos(b_), np.cos(a_) * np.cos(b_), np.sin(b_)]); r = np.cross(f, [0, 0, 1]); r /= np.linalg.norm(r); u = np.cross(r, f); F = max(W, H) / 2 / np.tan(np.radians(gg) / 2)
X, Y = np.meshgrid(np.arange(W) + .5, np.arange(H) + .5); D = f + ((X - W / 2) / F)[..., None] * r + ((H / 2 - Y) / F)[..., None] * u
def chieu(p): v = np.array(p, float) - may; z = v @ f; return [round(float(W / 2 + F * (v @ r) / z), 1), round(float(H / 2 - F * (v @ u) / z), 1)]
OX, OZ = 15, 15.15; x_, y_, w_, d_ = map(float, sys.argv[6].split(',')) if len(sys.argv) > 6 else (-10.5, 2.4, 21, 8.5); B = [('san', (x_, y_, 0), (w_, 0, 0), (0, d_, 0))]   # tham số cuối: ô nền sân x,y,rộng,sâu
for v, t, k, a0, a1, b0, b1 in json.load(open(mj)):   # đổi từ toạ độ app về Blender: gốc, U (ngang), V (lên)
    if t == 1: B.append((v, (a0 - OX, OZ - b1, k), (a1 - a0, 0, 0), (0, b1 - b0, 0)))
    elif t == 2: B.append((v, (a0 - OX, OZ - k, b0), (a1 - a0, 0, 0), (0, 0, b1 - b0)))
    else: x = k - OX; B.append((v, (x, OZ - (a1 if x < 0 else a0), b0), (0, (a1 - a0) * (1 if x < 0 else -1), 0), (0, 0, b1 - b0)))
gan = np.full((H, W), 1e9); so = np.zeros((H, W), int); bang = []
for i, (v, g, U, V) in enumerate(B):
    g, U, V = (np.array(k, float) for k in (g, U, V)); n = np.cross(U, V)
    if abs(n @ (g - may)) < 1e-6: continue
    t = ((g - may) @ n) / (D @ n); P = may + D * t[..., None] - g; a = P @ U / (U @ U); b = P @ V / (V @ V); e, h = .002 / np.linalg.norm(U), .002 / np.linalg.norm(V); o = (t > 0) & (t < gan) & (a > -e) & (a < 1 + e) & (b > -h) & (b < 1 + h) if i else (t > 0) & (t < 40) & (D[..., 2] < 0)
    gan = np.where(o, t, gan); so[o] = len(bang) + 1; bang.append((v, (len(bang) + 1) * 10, [chieu(g + V), chieu(g + U + V), chieu(g + U), chieu(g)], [round(np.linalg.norm(U) * 1000), round(np.linalg.norm(V) * 1000)]))
tuoi = lambda c: (lambda s: np.clip((s @ Y3)[..., None] + (s - (s @ Y3)[..., None]) * 1.16, 0, 1))(c + .55 * c * (1 - c) * (c - .42) * 2)   # tươi, đậm nhạt rõ như màn 360 độ
la = do[..., 3] < .5; so[~la] = 0; hien = [i for i in range(1, len(bang) + 1) if (so == i).sum() > 6]; BUOC = 10 if len(hien) < 26 else 6; doi = np.zeros(len(bang) + 1, int); doi[hien] = np.arange(1, len(hien) + 1); so = doi[so]; bang = [(bang[i - 1][0], (e + 1) * BUOC, *bang[i - 1][2:]) for e, i in enumerate(hien)]   # chỉ đánh số mặt nhìn thấy
print('gạch', la.mean(), 'thiếu mặt', (la & (so == 0)).mean()); Yl = sg[..., :3] @ Y3; K = .92 / (np.percentile(Yl[la], 85) / .45)
luu = lambda a, p, **k: Image.fromarray(a).save(f'{ra}/{p}', **k); C = (tuoi(len_mau(anh[..., :3], K * 1.08)) * 255 + .5).clip(0, 255).astype('u1'); luu(C, ten + '.jpg', quality=93, subsampling=0); Image.fromarray(C if W > H else C[H - W * 2 // 3 - H // 50:H - H // 50]).resize((216, 135 if W > H else 144), Image.LANCZOS).save(f'{ra}/nho/{ten}.jpg', quality=86)
N = np.zeros((H, W, 3), 'u1'); N[..., 0] = so * BUOC; luu(N, ten + '-na.png', optimize=True); luu((135 * np.power(np.maximum(sg[..., :3] / np.percentile(Yl[la], 80), 0), 1 / 2.2)).clip(0, 200).astype('u1'), ten + '-sang.jpg', quality=90, subsampling=0)
if ng is not None: luu((sachNgoi(ng[..., 1]) * 255 + .5).astype('u1'), ten + '-ngoi.png', optimize=True)
for v, na, q, kt in bang:
    print("  { vung: '%s', na: %d, q: %s, kt: %s, poly: [%s], phanChieu: 0.35 }," % (v, na, json.dumps(q), json.dumps(kt), json.dumps(q)))
