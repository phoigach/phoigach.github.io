# Lên màu chung cho ghep.py và phang.py
import numpy as np
Y3 = np.array([.2126, .7152, .0722], 'f4')
def sac(x): a = .62; x = np.where(x > a, a + (1 - a) * (1 - np.exp(-(x - a) / (1 - a) / 1.15)), x); return np.where(x <= .0031308, x * 12.92, 1.055 * np.maximum(x, 1e-8) ** (1 / 2.4) - .055)
def len_mau(x, K): x = np.maximum(x, 0); y = x @ Y3; z = x * (np.power(np.maximum(y * K, 1e-4) / .5, -.17).clip(.8, 2.1))[..., None]; m = (z @ Y3)[..., None]; return sac(np.maximum(m + (z - m) * 1.08, 0) * K).clip(0, 1).astype('f4')
def sachNgoi(n):   # mặt nạ mái: bỏ đốm lẻ do mái hắt sáng lên trần hiên
    from PIL import Image, ImageFilter
    n = np.clip((n - .35) / .6, 0, 1); g = Image.fromarray((n * 255).astype('u1')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(7)); return np.where(np.asarray(g) > 90, n, 0)
