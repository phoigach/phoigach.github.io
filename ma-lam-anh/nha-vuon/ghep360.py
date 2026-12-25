# Ghép các lớp dựng thành tệp ảnh cho app: python ghep360.py <thư mục exr> <tên: cong|san> <mã cảnh> <thư mục ra>
import sys, os; from sac import *; from PIL import Image
vao, t, ma, ra = sys.argv[1:5]
def rgba(k):
    with OpenEXR.File(f'{vao}/{t}-{k}.exr') as f: return np.ascontiguousarray(f.channels()['RGBA'].pixels).astype(np.float32)
do, sg, ph, ng = [rgba(k) for k in ('do', 'sang', 'phan', 'ngoi')]
A = np.clip(do[..., 3], 0, 1); T = 1 - A; Hs, Ws = sg.shape[:2]; h = cv2.resize(T, (Ws, Hs), interpolation=cv2.INTER_AREA) > .98
la = (.5 - (np.arange(Hs) + .5) / Hs) * np.pi; v = np.cos(la)[:, None] * h; Y = sg[..., :3] @ np.array([.2126, .7152, .0722], np.float32)
nang = np.percentile(Y[h], 85) / .45; K = .92 / nang; print('độ sáng nắng', nang, 'nhân', K)   # tường trắng ngoài nắng gần chạm trắng, không cháy
def len_mau(x):  # lên màu ngoài trời: vai sáng dịu, tươi màu nhẹ, vùng bóng nhấc sáng cho rõ lá cây
    y = x @ np.array([.2126, .7152, .0722], np.float32); g = np.power(np.maximum(y * K, 1e-4) / .5, -.17).clip(.8, 2.1)[..., None]; z = x * g; m = z @ np.array([.2126, .7152, .0722], np.float32); return sac(np.maximum(m[..., None] + (z - m[..., None]) * 1.14, 0), K)
C = len_mau(tuoi_la(do[..., :3] / np.maximum(A, .02)[..., None])).astype(np.float32); w = np.where(A < .10, 0, A).astype(np.float32)
def dien(D, w):  # màu dưới chỗ trong suốt lấy từ đồ vật lân cận, mép không viền đen
    L = []; a = D * w[..., None]
    while min(a.shape[:2]) > 4: L.append((a, w)); a = cv2.pyrDown(a); w = cv2.pyrDown(w)
    r = a / np.maximum(w, 1e-4)[..., None]
    for a, w in L[::-1]: r = cv2.pyrUp(r, dstsize=(a.shape[1], a.shape[0])); k = np.clip(w, 0, 1)[..., None]; r = np.where(k > 1e-3, a / np.maximum(w, 1e-3)[..., None], 0) * k + r * (1 - k)
    return r
C = np.where((A < .10)[..., None], dien(C, w), C); a8 = (A * 255 + .5).clip(0, 255).astype('uint8'); a8[A < .02] = 0; o = np.dstack([(C * 255 + .5).clip(0, 255).astype('uint8'), a8])
def ghi(k, a, q, **z): p = f'{ra}/{ma}-{k}.webp'; Image.fromarray(a).save(p, quality=q, method=6, **z); print(k, a.shape, os.path.getsize(p) // 1024, 'KB')
ghi('do', o, 86, alpha_quality=100)
W = min(3072, o.shape[1]); f = o.astype(np.float32); q = f[..., 3:] / 255; g = cv2.resize(np.dstack([f[..., :3] * q, f[..., 3]]), (W, W // 2), interpolation=cv2.INTER_AREA); al = g[..., 3:] / 255; rgb = np.where(al > .004, g[..., :3] / np.maximum(al, .004), cv2.resize(o[..., :3], (W, W // 2)).astype(np.float32)); ghi('do-nho', np.dstack([rgb, g[..., 3:]]).clip(0, 255).astype('uint8'), 80, alpha_quality=95)
# ánh sáng trên gạch: giữ bóng nắng thật, nén nhẹ để gạch trong bóng còn thấy vân
y0 = np.exp((np.log(np.maximum(Y, 1e-3)) * v).sum() / v.sum()); r_ = np.maximum(Y, 1e-3) / y0; L_ = sg[..., :3] * np.where(r_ < 1, r_ ** -.15, r_ ** -.25)[..., None].astype(np.float32); L_ = L_ * (.55 / np.percentile(L_[h], 97))
s8 = (np.power(np.clip(L_, 0, 1), 1 / 2.2) * 255 + .5).astype('uint8'); W = min(4096, Ws); ghi('sang2', cv2.resize(s8, (W, W // 2), interpolation=cv2.INTER_AREA), 88); ghi('sang', cv2.resize(s8, (2048, 1024), interpolation=cv2.INTER_AREA), 84)
p8 = (len_mau(ph[..., :3]) * 255).clip(0, 255).astype('uint8'); W = min(3000, p8.shape[1]); ghi('phan2', cv2.resize(p8, (W, W // 2), interpolation=cv2.INTER_AREA), 82); ghi('phan2-nho', cv2.resize(p8, (1536, 768), interpolation=cv2.INTER_AREA), 78)
n8 = (np.clip((ng[..., 1] - .35) / .6, 0, 1) * 255).astype('uint8'); Image.fromarray(cv2.resize(n8, (3072, 1536), interpolation=cv2.INTER_AREA)).save(f'{ra}/{ma}-ngoi.png', optimize=True); print('ngoi', os.path.getsize(f'{ra}/{ma}-ngoi.png') // 1024, 'KB')
