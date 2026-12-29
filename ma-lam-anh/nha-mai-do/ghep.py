# Ghép lớp dựng thành ảnh cho app: python ghep.py <thư mục .npy> <mã cảnh, vd m17-net1> <thư mục ra>   (cần do.npy, sang.npy, phan.npy, ngoi.npy)
import sys, os, numpy as np; from PIL import Image, ImageFilter; from ghep_mau import *
vao, ma, ra = sys.argv[1:4]; doc = lambda k: np.load(f'{vao}/{k}.npy').astype('f4')
def co(a, W, H):   # thu nhỏ trung bình theo ô (từng kênh)
    a = a[..., None] if a.ndim == 2 else a; r = np.dstack([np.asarray(Image.fromarray(a[..., i]).resize((W, H), Image.BOX if a.shape[1] % W == 0 else Image.LANCZOS)) for i in range(a.shape[2])]); return r
do = doc('do'); sg = doc('sang'); A = np.clip(do[..., 3], 0, 1); H, W = A.shape; Hs, Ws = sg.shape[:2]; h = co(1 - A, Ws, Hs)[..., 0] > .98; Y = sg[..., :3] @ Y3; la = (.5 - (np.arange(Hs) + .5) / Hs) * np.pi; v = np.cos(la)[:, None] * h; nang = np.percentile(Y[h], 85) / .45; K = .92 / nang; print('nắng', nang, 'K', K)
C = np.empty((H, W, 3), 'f4')
for i in range(0, H, 512): s = slice(i, i + 512); C[s] = len_mau(do[s, :, :3] / np.maximum(A[s], .02)[..., None], K)
del do; w = np.where(A < .10, 0, A).astype('f4')
def laThat(C):   # lá cây: chỗ xanh gắt như dạ quang kéo về xanh ô liu, chỗ lá quá tối nâng nhẹ (28/12/2026)
    R_, G, B = C[..., 0], C[..., 1], C[..., 2]; g = np.maximum(G, 1e-3); xanh = np.clip((G - R_) / g / .12, 0, 1) * np.clip((G - B) / g / .35 - .4, 0, 1)
    e = np.clip(((G - R_) / g - .20) / .24, 0, 1) * np.clip((G - .30) / .26, 0, 1) * xanh; G2 = G * .76; T = np.stack([G2 * .80, G2, G2 * .40], -1); C = C * (1 - e[..., None]) + T * e[..., None]
    k = 1 + .38 * xanh * np.clip((.46 - G) / .22, 0, 1); return np.clip(C * k[..., None], 0, 1).astype('f4')
def dien(D, w):   # màu dưới chỗ trong suốt lấy từ vật lân cận: mép không viền đen
    L = []; a = D * w[..., None]
    while min(a.shape[:2]) > 4: L.append((a, w)); a = (a[::2, ::2] + a[1::2, ::2] + a[::2, 1::2] + a[1::2, 1::2]) / 4; w = (w[::2, ::2] + w[1::2, ::2] + w[::2, 1::2] + w[1::2, 1::2]) / 4
    r = a / np.maximum(w, 1e-4)[..., None]
    for a, w in L[::-1]: r = np.dstack([np.asarray(Image.fromarray(r[..., i]).resize((a.shape[1], a.shape[0]), Image.BILINEAR)) for i in range(3)]); k = np.clip(w, 0, 1)[..., None]; r = np.where(k > 1e-3, a / np.maximum(w, 1e-3)[..., None], 0) * k + r * (1 - k)
    return r
for i in range(0, H, 512): C[i:i + 512] = laThat(C[i:i + 512])
C = np.where((A < .10)[..., None], dien(C, w), C); a8 = (A * 255 + .5).clip(0, 255).astype('u1'); a8[A < .02] = 0; o = np.dstack([(C * 255 + .5).clip(0, 255).astype('u1'), a8])
def ghi(k, a, q, **z): p = f'{ra}/{ma}-{k}.webp'; Image.fromarray(a).save(p, quality=q, method=5, **z); print(k, a.shape, os.path.getsize(p) // 1024, 'KB', flush=True)
W2 = 3072 if W % 3072 else 3072; f = o.astype('f4'); q = f[..., 3:] / 255; g = co(np.dstack([f[..., :3] * q, f[..., 3]]), W2, W2 // 2); al = g[..., 3:] / 255; rgb = np.where(al > .004, g[..., :3] / np.maximum(al, .004), np.asarray(Image.fromarray(o[..., :3]).resize((W2, W2 // 2)))); ghi('do-nho', np.dstack([rgb, g[..., 3:]]).clip(0, 255).astype('u1'), 80, alpha_quality=95); ghi('do', o, 86, alpha_quality=100)
y0 = np.exp((np.log(np.maximum(Y, 1e-3)) * v).sum() / v.sum()); r_ = np.maximum(Y, 1e-3) / y0; L_ = sg[..., :3] * np.where(r_ < 1, r_ ** -.15, r_ ** -.25)[..., None]; L_ = L_ * (.55 / np.percentile(L_[h], 97)); s8 = (np.clip(L_, 0, 1) ** (1 / 2.2) * 255 + .5).astype('u1'); ghi('sang2', s8, 88); ghi('sang', np.asarray(Image.fromarray(s8).resize((2048, 1024), Image.BOX)), 84)
ph = len_mau(doc('phan')[..., :3], K); yp = (ph @ np.array([.3, .59, .11], 'f4'))[..., None]; ph = np.clip(yp + (ph - yp) * .30, 0, 1); ph = np.where(ph > .72, .72 + (ph - .72) * .35, ph)   # hình soi trên gạch gần như không màu (lá cây soi xuống làm gạch kem như bị ố), đốm đèn dịu lại
p8 = Image.fromarray((ph * 255).astype('u1')).filter(ImageFilter.GaussianBlur(2.2)); ghi('phan2', np.asarray(p8), 82); ghi('phan2-nho', np.asarray(p8.resize((1536, 768), Image.BOX)), 78)
if not os.path.exists(f'{vao}/ngoi.npy'): sys.exit(0)   # cảnh không có mái ngói
n8 = sachNgoi(doc('ngoi')[..., 1]); Image.fromarray((co(n8.astype('f4'), 3072, 1536)[..., 0] * 255).astype('u1')).save(f'{ra}/{ma}-ngoi.png', optimize=True); print('ngoi', os.path.getsize(f'{ra}/{ma}-ngoi.png') // 1024, 'KB')
