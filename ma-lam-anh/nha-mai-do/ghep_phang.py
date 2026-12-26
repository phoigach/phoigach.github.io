# Mái ngói phẳng ALPHA: ghép ô mái dựng riêng (NGOI=phang, VIEN=ô) thành ảnh đè cho app. python ghep_phang.py <thư mục dựng> <mã, vd m17-net1> <thư mục ra> [ph <tên ảnh phẳng>]
# Cần trong thư mục: ngoiA.npy, doA.npy (hoặc anhA.npy với ph), oA.txt (ô x0,y0,x1,y1) và do.npy, sang.npy, ngoi.npy của lần dựng ngói sóng
import sys, numpy as np; from PIL import Image, ImageFilter; from ghep_mau import *
vao, ma, ra = sys.argv[1:4]; ph = len(sys.argv) > 4; doc = lambda k: np.load(f'{vao}/{k}.npy').astype('f4'); o = list(map(float, open(f'{vao}/oA.txt').read().split(',')))
do = doc('do'); sg = doc('sang'); A = np.clip(do[..., 3], 0, 1); H, W = A.shape; co = lambda a, w, h: np.asarray(Image.fromarray(a).resize((w, h), Image.BOX))
if ph: la = do[..., 3] < .5; K = .92 / (np.percentile((sg[..., :3] @ Y3)[la], 85) / .45) * 1.08
else: Hs, Ws = sg.shape[:2]; h = co(1 - A, Ws, Hs) > .98; K = .92 / (np.percentile((sg[..., :3] @ Y3)[h], 85) / .45)
c = doc('anhA' if ph else 'doA')[..., :3]; h, w = c.shape[:2]; C = len_mau(c, K)
if ph: C = (lambda s: np.clip((s @ Y3)[..., None] + (s - (s @ Y3)[..., None]) * 1.16, 0, 1))(C + .55 * C * (1 - C) * (C - .42) * 2)
to = sachNgoi; mA = np.asarray(Image.fromarray(to(doc('ngoiA')[..., 1])).resize((w, h), Image.BILINEAR)); n0 = doc('ngoi')[..., 1]; hn, wn = n0.shape; x0, y0, x1, y1 = o
m0 = np.asarray(Image.fromarray(to(n0)).resize((w, h), Image.BILINEAR, box=(x0 * wn, y0 * hn, x1 * wn, y1 * hn))); u = Image.fromarray((np.maximum(mA, m0) > .02).astype('u1') * 255)
r = 9 if ph else 21; u = u.filter(ImageFilter.MaxFilter(r)).filter(ImageFilter.GaussianBlur(r / 5)); al = np.asarray(u).copy(); al[:2] = al[-2:] = 0; al[:, :2] = al[:, -2:] = 0
if ph: g = np.asarray(Image.fromarray(do[..., 3]).resize((w, h), Image.BILINEAR, box=(x0 * W, y0 * H, x1 * W, y1 * H)))
else: a_ = doc('doA')[..., 3]; g = a_; C = np.clip(len_mau(c / np.maximum(a_, .02)[..., None], K), 0, 1)
al = (al * np.clip(g, 0, 1)).astype('u1')   # chỗ gạch sát mái: để trống, app tự lát
Image.fromarray(np.dstack([(C * 255 + .5).clip(0, 255).astype('u1'), al])).save(f'{ra}/{ma}-ngoiA.webp', quality=88, alpha_quality=90, method=5); k = 1 if ph else .5; Image.fromarray((mA * 255 + .5).astype('u1')).resize((round(w * k), round(h * k)), Image.BOX).save(f'{ra}/{ma}-ngoiB.png', optimize=True)
import os; print(ma, 'ô', [round(v, 5) for v in o], (w, h), [os.path.getsize(f'{ra}/{ma}-ngoi{k}') // 1024 for k in ('A.webp', 'B.png')], 'KB', flush=True)
