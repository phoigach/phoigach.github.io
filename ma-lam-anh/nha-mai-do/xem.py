# python xem.py <a.npy> <ra.png>: xem nhanh, lên màu như ghep.py
import sys, numpy as np; from PIL import Image
a = np.load(sys.argv[1]).astype('f4'); x = np.maximum(a[..., :3], 0); y = x @ np.array([.2126, .7152, .0722], 'f4'); K = float(sys.argv[3]) if len(sys.argv) > 3 else 1
x = x * (np.power(np.maximum(y * K, 1e-4) / .5, -.17).clip(.8, 2.1) * K)[..., None]; a_ = .62; x = np.where(x > a_, a_ + (1 - a_) * (1 - np.exp(-(x - a_) / (1 - a_) / 1.15)), x); x = np.where(x <= .0031308, x * 12.92, 1.055 * np.maximum(x, 1e-8) ** (1 / 2.4) - .055); Image.fromarray((x.clip(0, 1) * 255 + .5).astype('u1')).save(sys.argv[2])
