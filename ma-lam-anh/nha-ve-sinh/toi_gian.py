# Bản "Tối giản" của hai nhà vệ sinh 360°: bỏ kệ khăn, tranh, kệ treo, giỏ mây; giữ cửa, bồn, bồn cầu, gương, khăn. Không phải dựng lại.
#   python toi_gian.py       (cần pillow numpy opencv-python-headless)
# Chỗ món đồ bỏ đi lấy ánh sáng, phản chiếu của bản cũ (chưa có món đó), chỉnh cho khớp mức sáng bản đang dùng.
import cv2, numpy as np
from PIL import Image
G = '../../phong-360/'
# mã đủ đồ, bản cũ, mã mới, món bỏ (một điểm trên món: u, v trong ảnh), ô gương lấy từ bản cũ, cỡ phòng, chỗ đứng (như PHONG_360)
VIEC = [('wc-go360b', 'wc-go360', 'wc-gogon360b', [(.205, .29), (.6467, .38), (.73, .38), (.69, .605)], None, (1.4, 2.6, 2.2), (.84, 1.42, 1.93)),
        ('vs-tugo360d', 'vs-tugo360c', 'vs-tugogon360d', [(.633, .32), (.705, .3), (.67, .545), (.668, .8)], (.2467, .418, .3, .47), (1.84, 2.6, 2.95), (1.17, 1.28, 2.6))]
doc = lambda m, k, q='RGB': np.asarray(Image.open(f'{G}{m}-{k}.webp').convert(q)).astype(np.float32)
def ghi(m, k, a, q, **z): Image.fromarray((a + .5).clip(0, 255).astype('uint8')).save(f'{G}{m}-{k}.webp', quality=q, method=5, **z)
def nho(a, w): return cv2.resize(a, (w, w // 2), interpolation=cv2.INTER_AREA)
for moi, cu, ra, mon, guong, R, M in VIEC:
    B, A = doc(moi, 'do', 'RGBA'), doc(cu, 'do', 'RGBA'); H, W = B.shape[:2]
    n, L, S, _ = cv2.connectedComponentsWithStats((B[..., 3] > 40).astype(np.uint8), connectivity=8); bo = np.zeros((H, W), np.uint8)
    for i in range(1, n):   # món nào có khung chứa điểm đã khai và không phải cửa, trần, tường
        x, y, w, h, s = S[i]
        if s < 400: continue
        if any(x <= u * W < x + w and y <= v * H < y + h for u, v in mon) and w < .2 * W: bo[L == i] = 1; print(ra, "bỏ món", i, int(s))
    ys, xs = np.nonzero(bo); m = cv2.dilate(bo, np.ones((9, 9), np.uint8)) > 0
    khac = cv2.dilate(((B[..., 3] > 40) & (bo == 0)).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0; m &= ~khac
    o = B.copy(); o[m] = 0
    if guong: x0, y0, x1, y1 = [int(round(v * k)) for v, k in zip(guong, (W, H, W, H))]; o[y0:y1, x0:x1] = A[y0:y1, x0:x1]
    # điểm trong suốt mang màu hàng xóm để mép không ra chấm đen
    ghi(ra, 'do', o, 88, alpha_quality=95, exact=True); p = np.dstack([o[..., :3] * o[..., 3:] / 255, o[..., 3:]]); s = nho(p, 3072); s[..., :3] = np.where(s[..., 3:] > 1, s[..., :3] * 255 / np.maximum(s[..., 3:], 1), 0); ghi(ra, 'do-nho', s, 84, exact=True)
    for k in ('sang2', 'phan2'):
        b, a = doc(moi, k), doc(cu, k); h, w = b.shape[:2]; t = np.zeros((h, w), np.float32)
        z = cv2.resize(bo, (w, h), interpolation=cv2.INTER_AREA)
        # cột có món đồ: thay từ trần tới sàn (bóng đổ và hình soi dưới nền); đồ còn lại trong cột không đổi vì lớp đồ nằm trên
        c = cv2.dilate(z, np.ones((61, 241), np.uint8)).astype(np.float32); cot = c.max(0); y0 = np.where(cot > 0, c.argmax(0), h); t = ((np.arange(h)[:, None] >= y0) & (cot > 0)).astype(np.float32)
        t = np.minimum(1, cv2.GaussianBlur(t, (0, 0), 22, borderType=cv2.BORDER_REPLICATE) * 1.25)
        # mức sáng: tỉ lệ bản mới / bản cũ tính từ gạch quanh đó
        al = nho(np.maximum(A[..., 3], B[..., 3]), w); q = ((al < 8) & (t < .02)).astype(np.float32)
        so = lambda x: cv2.GaussianBlur(x * (q if x.ndim == 2 else q[..., None]), (0, 0), 70); r = so(b) / np.maximum(so(a), 1e-3); r = np.where(so(np.ones_like(q))[..., None] > 1e-3, r, (b * q[..., None]).sum((0, 1)) / (a * q[..., None]).sum((0, 1))).clip(.5, 1.6)
        r = cv2.GaussianBlur(r.astype(np.float32), (0, 0), 25); v = b * (1 - t[..., None]) + (a * r).clip(0, 255) * t[..., None]
        if k == 'sang2':   # tường: ánh sáng êm, vẽ lại bằng mặt cong trơn khớp phần tường còn nguyên, không để vết bóng của món đã bỏ
            lo, la = np.meshgrid(((np.arange(w) + .5) / w - .5) * 2 * np.pi, (.5 - (np.arange(h) + .5) / h) * np.pi); d = np.stack([np.sin(lo) * np.cos(la), np.sin(la), -np.cos(lo) * np.cos(la)])
            T = np.stack([np.where(d[i] > 0, R[i] - M[i], -M[i]) / np.where(abs(d[i]) < 1e-6, 1e-6, d[i]) for i in range(3)]); mat = T.argmin(0); T = T.min(0)
            vat = cv2.dilate((nho(B[..., 3], w) > 8).astype(np.uint8), np.ones((41, 41), np.uint8)) > 0
            for ben in (-1, 1):
                tg = (mat == 0) & (d[0] * ben > 0); sua = tg & (t > .01)
                if sua.sum() < 500: continue
                Z = (M[2] + T * d[2]) / R[2] * 2 - 1; Y = (M[1] + T * d[1]) / R[1] * 2 - 1; ham = np.stack([Z ** i * Y ** j for i in range(5) for j in range(5 - i)], -1)
                tot = tg & ~vat & (t < .01); them = sua & ~(cv2.dilate((nho(A[..., 3], w) > 8).astype(np.uint8), np.ones((71, 71), np.uint8)) > 0); X = np.concatenate([ham[tot], ham[them][::3] * .4])
                for e in range(3):
                    y = np.concatenate([b[..., e][tot], (a * r)[..., e][them][::3] * .4]); q_ = np.ones(len(y))
                    for _ in range(6): c_ = np.linalg.lstsq(X * q_[:, None], y * q_, rcond=None)[0]; g_ = abs(X @ c_ - y); q_ = 1 / np.maximum(1, g_ / 3)
                    v[..., e] = np.where(sua, b[..., e] * (1 - t) + (ham @ c_) * t, v[..., e])
        ghi(ra, k, v, 86); ghi(ra, *(('sang', nho(v, 2048), 82) if k == 'sang2' else ('phan2-nho', nho(v, Image.open(f'{G}{moi}-phan2-nho.webp').width), 82)))
