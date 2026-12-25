# Cắt ảnh 360° (phong-360/) thành ba góc đứng yên cho trang Phối gạch (phong/<khoá>-<góc>-<lớp>.webp).
# Số đo máy quay phải trùng PHONG trong ve-phong.js. Chạy ở gốc repo: python3 ma-lam-anh/nha-ve-sinh/goc.py
import cv2, numpy as np
from PIL import Image

PHONG = {  # khoá: (ảnh 360°, đuôi lớp ánh sáng, đuôi lớp phản chiếu, hướng nhìn, góc mở, lệch khung, ba góc xoay)
    'vs': ('vs-tugo360', 'sang2', 'phan2', -0.36, 88, 0.12),
    'wc': ('wc-jega360', 'sang', 'phan', 0.0, 112, 0.5),
}
GOC = {'trai': -0.3, 'giua': 0.0, 'phai': 0.3}


def huong(W, H, yaw, fov, le):
    F = 1 / np.tan(np.radians(fov) / 2)
    i, j = np.meshgrid(np.arange(W) + .5, np.arange(H) + .5)
    a = i * 2 / W - 1
    b = (H / 2 - j) * 2 / W - le
    s, c = np.sin(yaw), np.cos(yaw)
    x, y, z = c * a + s * F, b, s * a - c * F
    lo, la = np.arctan2(x, -z), np.arctan2(y, np.hypot(x, z))
    return lo / (2 * np.pi) + .5, .5 - la / np.pi


def lay(anh, u, v):
    h, w = anh.shape[:2]
    anh = cv2.copyMakeBorder(anh, 0, 0, 2, 2, cv2.BORDER_WRAP)
    return cv2.remap(anh, (u * w + 1.5).astype(np.float32), (v * h - .5).astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)


for k, (ten, sang, phan, yaw, fov, le) in PHONG.items():
    doc = lambda d: np.asarray(Image.open(f'phong-360/{ten}-{d}.webp')).astype(np.float32)
    do = doc('do')
    do[..., :3] *= do[..., 3:] / 255
    lop = {'do': (do, 1200, 900), 'sang': (doc(sang)[..., :3], 600, 450), 'phan': (doc(phan)[..., :3], 600, 450)}
    for g, xoay in GOC.items():
        for t, (anh, W, H) in lop.items():
            r = cv2.resize(lay(anh, *huong(W * 2, H * 2, yaw + xoay, fov, le)), (W, H), interpolation=cv2.INTER_AREA)
            if t == 'do':
                r[..., :3] = r[..., :3] / np.maximum(r[..., 3:], 1) * 255
                r[r[..., 3] < 1] = 0
            Image.fromarray(np.clip(r + .5, 0, 255).astype(np.uint8)).save(f'phong/{k}-{g}-{t}.webp', quality=84 if t == 'do' else 80, method=6)
