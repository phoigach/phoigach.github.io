# Bếp "Tối giản" 360°: giữ tủ lạnh, máy hút mùi, tủ treo, bàn ăn; bỏ góc cà phê, kệ, tranh, bàn nhỏ cạnh cửa.
#   python bep_gon.py        (cần pillow numpy opencv-python-headless)
# Sang trọng ấm, Marble ánh kim có sẵn tủ lạnh trong bộ 360n nên dùng thẳng bộ đó.
# Ghép hai bộ ảnh cùng ánh sáng: 360v (đủ đồ) và 360n (trước khi thêm đồ). Từ mép phải tủ lạnh vòng qua cửa tới tủ thấp thì lấy bộ 360n.
import cv2, numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
G = '../../phong-360/'
doc = lambda m, k, q: np.asarray(Image.open(f'{G}{m}-{k}.webp').convert(q)).astype(np.float32)
nho = lambda a, w: cv2.resize(a, (w, w // 2), interpolation=cv2.INTER_AREA)
def ghi(m, k, a, q, **z): Image.fromarray((a + .5).clip(0, 255).astype('uint8')).save(f'{G}{m}-{k}.webp', quality=q, method=5, **z)
def lam(c):
    v, n, ra = f'bep-{c}360v', f'bep-{c}360n', f'bep-{c}gon360v'; B, A = doc(v, 'do', 'RGBA'), doc(n, 'do', 'RGBA'); W = B.shape[1]
    them = ((B[..., 3] > 40) & (A[..., 3] < 8)).sum(0); u0, u1 = int(.655 * W), int(.685 * W); i = u0 + int(np.argmin(cv2.blur(them[u0:u1].astype(np.float32)[None], (31, 1))[0])); j = int(.085 * W)
    x = np.arange(W); o = np.where(((x >= i) | (x < j))[None, :, None], A, B); print(c, 'chỗ ghép', round(i / W, 4), 'còn dính', int(them[i]), int(them[j]))
    ghi(ra, 'do', o, 88, alpha_quality=95, exact=True); p = np.dstack([o[..., :3] * o[..., 3:] / 255, o[..., 3:]]); s = nho(p, 3072); s[..., :3] = np.where(s[..., 3:] > 1, s[..., :3] * 255 / np.maximum(s[..., 3:], 1), nho(o[..., :3], 3072)); ghi(ra, 'do-nho', s, 84, exact=True)
    for k in ('sang2', 'phan2'):
        b, a = doc(v, k, 'RGB'), doc(n, k, 'RGB'); w = b.shape[1]; x = (np.arange(w) + .5) / w; r = .006 if k == 'sang2' else .003
        t = np.maximum(((x - i / W) / r).clip(0, 1), ((j / W - x) / r).clip(0, 1))[None, :, None]; q = b * (1 - t) + a * t
        ghi(ra, k, q, 86); ghi(ra, *(('sang', nho(q, Image.open(f'{G}{v}-sang.webp').width), 82) if k == 'sang2' else ('phan2-nho', nho(q, Image.open(f'{G}{v}-phan2-nho.webp').width), 82)))
if __name__ == '__main__':
    with ThreadPoolExecutor(3) as e: list(e.map(lam, ['heritage', 'luxury', 'modern', 'scandinavian', 'indochine', 'tancodien']))
