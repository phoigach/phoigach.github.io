# Ghép lớp dựng thành ảnh cho app (chỉ cần numpy, pillow; .exr đã đổi sang .npy bằng python của Blender; thay lop.py + goc.py):
#   python net.py <thư mục exr> <mã 360, vd vs-tugo360b> <khoá phòng, vd vs2> <thư mục gốc app>
# Đọc do, mo, sang, phan .exr (360°) và do-0..2, mo-0..2, ... (ba góc đứng yên, dung.py với GOC). Lớp ánh sáng và hình soi: chỗ đồ vật được lấp bằng gạch kế bên, mép đồ vật không còn quầng trắng răng cưa
import sys, os, numpy as np; from PIL import Image
vao, ma, kh, goc = sys.argv[1:5]; Y3 = np.array([.2126, .7152, .0722], 'f4')
def doc(k):
    return np.load(f'{vao}/{k}.npy')[..., :3].astype('f4')
def sac(x, k=1.):
    x = np.maximum(x * k, 0); a = .62; x = np.where(x > a, a + (1 - a) * (1 - np.exp(-(x - a) / (1 - a) / 1.15)), x); return np.where(x <= .0031308, x * 12.92, 1.055 * np.power(np.maximum(x, 1e-8), 1 / 2.4) - .055).astype('f4')
def co(a, W, H, kieu=Image.BOX): a = a[..., None] if a.ndim == 2 else a; return np.dstack([np.asarray(Image.fromarray(a[..., i].astype('f4')).resize((W, H), kieu)) for i in range(a.shape[2])])
def dien(D, w):   # màu chỗ trống lấy từ lân cận
    L = []; a = D * w[..., None]
    while min(a.shape[:2]) > 4: L.append((a, w)); h2, w2 = a.shape[0] // 2, a.shape[1] // 2; a = co(a, w2, h2); w = co(w, w2, h2)[..., 0]
    r = a / np.maximum(w, 1e-4)[..., None]
    for a, w in L[::-1]: r = co(r, a.shape[1], a.shape[0], Image.BILINEAR); k = np.clip(w, 0, 1)[..., None]; r = np.where(k > 1e-3, a / np.maximum(w, 1e-3)[..., None], 0) * k + r * (1 - k)
    return r
u8 = lambda a: (a * 255 + .5).clip(0, 255).astype('u1')
def ghi(p, a, q, **z): p = f'{goc}/{p}.webp'; Image.fromarray(a).save(p, quality=q, method=6, **z); print(os.path.basename(p), a.shape, os.path.getsize(p) // 1024, 'KB', flush=True)
def lopDo(h):
    do, T = doc('do' + h) * can, np.clip(doc('mo' + h)[..., 1], 0, 1); A = 1 - T; gu = (A < .09) & (A > .05); C = sac(do / np.maximum(A, .02)[..., None], K); C[A < .12] = 0; w = np.where(A < .12, 0, A).astype('f4')
    C = np.where((A < .12)[..., None], dien(C, w), C); C = np.where(gu[..., None], 0, C); a8 = u8(A); a8[A < .02] = 0; return np.dstack([u8(C), a8]), T
def gach(a, T):   # chỉ giữ phần thấy gạch (kể cả thấy qua gương, .93), còn lại lấp từ gạch kế bên
    H, W = a.shape[:2]; t = co(T, W, H)[..., 0]; return dien(a, np.where((t > .985) | (abs(t - .93) < .004), 1, 0).astype('f4'))
def nho(o, W, H): f = o.astype('f4'); q = f[..., 3:] / 255; g = co(np.dstack([f[..., :3] * q, f[..., 3]]), W, H); al = g[..., 3:] / 255; return np.dstack([np.where(al > .004, g[..., :3] / np.maximum(al, .004), co(f[..., :3], W, H)), g[..., 3:]]).clip(0, 255).astype('u1')
sg = doc('sang'); T0 = np.clip(doc('mo')[..., 1], 0, 1); Hs, Ws = sg.shape[:2]; h = co(T0, Ws, Hs)[..., 0] > .99; v = np.cos((.5 - (np.arange(Hs) + .5) / Hs) * np.pi)[:, None] * h; m = (sg * v[..., None]).sum((0, 1)) / v.sum() / np.array([.56, .55, .535]); can = ((m[1] / m) ** .75).astype('f4'); print('cân trắng', can)
y0 = float(np.exp((np.log(np.maximum(sg @ Y3, 1e-3)) * v).sum() / v.sum()))
K = float(os.environ.get('SANGDO') or np.clip(.315 / y0, .8, 1.05)); BONG = float(os.environ.get('BONG', .95))   # đồ vật sáng ngang gạch đang lát (gạch trong app giữ đúng màu viên); BONG lớn thì bóng dưới tủ, gầm bồn cầu đậm hơn
print('sáng gạch', round(y0, 3), 'đồ vật x', round(K, 2))
def deu(a, T):   # tường gạch sáng: vùng rộng quá sáng (dưới đèn) và quá tối (chân tường) kéo lại gần nhau, bóng nhỏ sát đồ vật giữ nguyên (28/12/2026)
    H, W = a.shape[:2]; w = (co(T, W, H)[..., 0] > .9).astype('f4') + 1e-3; l = np.log(np.maximum(a @ Y3, 1e-3)) * w; h, k = max(8, H // 24), max(8, W // 24)
    for _ in range(2): l, w = (co(co(q, k, h), W, H, Image.BICUBIC)[..., 0] for q in (l, w))
    return a * np.exp(np.clip(np.log(y0) - l / np.maximum(w, 1e-3), -1.2, 1.2) * DEUTUONG)[..., None].astype('f4')
DEUTUONG = float(os.environ.get('DEUTUONG', .5))
def soi(a): l = np.maximum(a @ Y3, 1e-3); return a * (SOI / (1 + np.maximum(l - .36, 0) * 1.2))[..., None].astype('f4')   # hình soi: mảng trắng (bồn cầu, cửa sổ) dịu xuống, không nổi hơn vân gạch
SOI = float(os.environ.get('SOI', .92))
def sang(a, T): a = deu(gach(a, T), T); r = np.maximum(a @ Y3, 1e-3) / y0; return sac(a * np.where(r < 1, r ** BONG, r ** -.45)[..., None].astype('f4'), .8)
o, T = lopDo(''); P = 'phong-360/' + ma; ghi(P + '-do', o, 88, alpha_quality=100); W = min(3072, o.shape[1]); ghi(P + '-do-nho', nho(o, W, W // 2), 83, alpha_quality=95)
s = u8(sang(sg, T)); ghi(P + '-sang2', s, 90); ghi(P + '-sang', np.asarray(Image.fromarray(s).resize((2048, 1024), Image.BOX)), 88)
def mem(a):   # hai tường sát cửa: khung cửa, khăn soi vào gạch bóng thành sọc dọc, làm mềm theo chiều ngang (28/12/2026)
    W = a.shape[1]; lo = abs((np.arange(W) + .5) / W - .5) * 360; w = np.clip((lo - CUASO) / 14, 0, 1); w = (w * w * (3 - 2 * w))[None, :, None].astype('f4'); r = int(W * .011); b = a
    for _ in range(3): c = np.cumsum(np.concatenate([b[:, -r - 1:], b, b[:, :r]], 1, dtype='f8'), 1); b = ((c[:, 2 * r + 1:] - c[:, :-2 * r - 1]) / (2 * r + 1)).astype('f4')
    return a * (1 - w) + b * w
CUASO = float(os.environ.get('CUASO', 78)); p = u8(sac(soi(mem(gach(doc('phan'), T))), .8)); ghi(P + '-phan2', p, 86); ghi(P + '-phan2-nho', np.asarray(Image.fromarray(p).resize((1536, 768), Image.BOX)), 82)
for i, g in enumerate(('trai', 'giua', 'phai')):
    if not os.path.exists(f'{vao}/phan-{i}.npy'): continue
    o, T = lopDo(f'-{i}'); q = f'phong/{kh}-{g}'; ghi(q + '-do', o, 86, alpha_quality=100); ghi(q + '-sang', u8(sang(doc(f'sang-{i}'), T)), 88); ghi(q + '-phan', u8(sac(soi(gach(doc(f'phan-{i}'), T)), .8)), 84)
