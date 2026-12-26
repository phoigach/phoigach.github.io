# Vòm trời xanh nắng, mây bông, tự tính bằng nhiễu (không dùng ảnh ngoài): python troi.py <ra.png> [hạt giống]
import sys, numpy as np; from PIL import Image
W, H = 8192, 4096; g = np.random.default_rng(int(sys.argv[2]) if len(sys.argv) > 2 else 5); N = 4096
def pho(b, lo, seed=0):   # nhiễu 1/f lặp kín cạnh N
    f = np.fft.rfft2(g.standard_normal((N, N)).astype('f4')); ky = np.fft.fftfreq(N)[:, None] * N; kx = np.fft.rfftfreq(N)[None] * N; k = np.hypot(kx, ky); a = np.where(k >= lo, np.maximum(k, 1) ** -b, 0); n = np.fft.irfft2(f * a, s=(N, N)).astype('f4'); return (n - n.mean()) / n.std()
n0 = pho(1.75, 5); n1 = pho(1.5, 3)
def lay(n, u, v): u = u % N; v = v % N; i = u.astype(int); j = v.astype(int); a = (u - i).astype('f4'); b = (v - j).astype('f4'); i1 = (i + 1) % N; j1 = (j + 1) % N; return (n[j, i] * (1 - a) + n[j, i1] * a) * (1 - b) + (n[j1, i] * (1 - a) + n[j1, i1] * a) * b
SUN = np.radians([-128, 42]); s = np.array([np.sin(SUN[0]) * np.cos(SUN[1]), np.cos(SUN[0]) * np.cos(SUN[1]), np.sin(SUN[1])]); ra = np.empty((H, W, 3), 'u1'); lo = ((np.arange(W) + .5) / W - .5) * 2 * np.pi; T = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
for y0 in range(0, H, 256):
    la = (.5 - (np.arange(y0, y0 + 256) + .5) / H) * np.pi; z = np.maximum(np.sin(la), 0)[:, None]; c = np.cos(la)[:, None]; dx, dy = np.sin(lo)[None] * c, np.cos(lo)[None] * c; k = 520 / (z + .10); u, v = dx * k + 900, dy * k + 300
    d = lay(n0, u, v) + .35 * lay(n1, u * .5 + 99, v * .5); d2 = lay(n0, u + s[0] * 26, v + s[1] * 26) + .35 * lay(n1, (u + s[0] * 26) * .5 + 99, (v + s[1] * 26) * .5)
    m = T(d, .75, 1.75) * (.25 + .75 * T(z, .02, .16)); bong = np.clip(.5 - (d2 - d) * .32 - .10 * np.maximum(d - 1.3, 0), .15, 1)
    t = (1 - z) ** 2.6; nen = np.array([.115, .315, .66]) * (1 - t)[..., None] + np.array([.62, .77, .90]) * t[..., None]; go = np.clip(dx * s[0] + dy * s[1] + z * s[2], 0, 1); nen = nen + np.array([1., .93, .80]) * (.30 * go ** 12 + .8 * go ** 160)[..., None]
    may = (np.array([.60, .67, .77]) * (1 - bong)[..., None] + np.array([1.0, .99, .96]) * bong[..., None]); q = np.minimum(nen * (1 - .93 * m[..., None]) + may * .93 * m[..., None], 1); q = np.where(q <= .0031308, q * 12.92, 1.055 * np.maximum(q, 1e-6) ** (1 / 2.4) - .055); ra[y0:y0 + 256] = (q * 255 + g.random(q.shape) * .99).clip(0, 255)
Image.fromarray(ra).save(sys.argv[1]); Image.fromarray(ra).resize((1400, 700), Image.LANCZOS).crop((0, 0, 1400, 360)).save(sys.argv[1].replace('.png', '-xem.png'))
