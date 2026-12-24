# Nhạc nền cho link 360° gửi khách: tự soạn và tổng hợp bằng công thức nên không vướng bản quyền (Yến 24/12/2026).
# Chạy: python ma-lam-anh/nhac-nen.py  -> nhac/nen-360.mp3 (cần numpy, scipy, ffmpeg)
# Bản nhạc lặp vòng dài VONG giây; tệp chứa thêm 1 giây ở mỗi đầu để xem-360.js lặp từ giây 1 tới giây 1 + VONG mà không hở tiếng.
import subprocess
import numpy as np
from scipy.signal import fftconvolve

SR, PHACH = 44100, 60 / 64
VONG = 64 * PHACH
N = int(round(VONG * SR))
rd = np.random.default_rng(7)
ra = np.zeros((2, N))
tan = lambda m: 440 * 2 ** ((m - 69) / 12)


def dat(x, luc, trai):
    """Cộng một tiếng vào vòng nhạc, phần ngân qua cuối vòng nối về đầu vòng."""
    i = (int(luc * SR) + np.arange(len(x))) % N
    np.add.at(ra[0], i, x * np.cos(trai * np.pi / 2))
    np.add.at(ra[1], i, x * np.sin(trai * np.pi / 2))


def dan(m, luc, manh, trai=0.5):
    """Tiếng dương cầm mềm: vài hoạ âm tắt dần, hoạ âm cao tắt nhanh hơn."""
    f, t = tan(m), np.arange(int(5 * SR)) / SR
    x = sum(a * np.sin(2 * np.pi * f * k * (1 + 0.0002 * k * k) * t) * np.exp(-t * (0.75 + 0.5 * k) * (f / 330) ** 0.35)
            for k, a in ((1, 1), (2, 0.32), (3, 0.11), (4, 0.04)))
    dat(manh * x * np.minimum(t / 0.012, 1) * np.minimum((t[-1] - t) / 0.4, 1), luc, trai)


def nen(m, luc, dai, manh, trai):
    """Tiếng đệm ngân dài, vào và ra từ từ."""
    f, t = tan(m), np.arange(int((dai + 3) * SR)) / SR
    x = sum(np.sin(2 * np.pi * f * d * t + p) for d, p in ((1, 0), (1.0025, 1.3), (0.9975, 2.6))) + 0.25 * np.sin(4 * np.pi * f * t)
    v = np.clip(t / 2.2, 0, 1) * np.clip((t[-1] - t) / 3, 0, 1)
    dat(manh * x * v * v * (3 - 2 * v), luc, trai)


# Mỗi hợp âm 8 phách: Đô trưởng 9, La thứ 9, Pha trưởng 7, Sol treo; lần hai đổi màu nhẹ rồi về Đô
HOP_AM = [(36, [55, 59, 62, 64]), (33, [55, 60, 64, 71]), (29, [57, 60, 64, 67]), (31, [57, 60, 62, 67]),
          (28, [55, 59, 62, 67]), (33, [55, 60, 64, 67]), (29, [57, 60, 64, 69]), (31, [55, 60, 62, 67])]
GIAI = [[76, 79, 74], [76, 72, 71], [72, 76, 81], [79, 74], [74, 79, 83], [84, 79, 76], [81, 79, 72], [74, 76]]
for i, (tram, am) in enumerate(HOP_AM):
    t0 = i * 8 * PHACH
    nen(tram + 12, t0, 8 * PHACH, 0.05, 0.5)
    for j, m in enumerate(am):
        nen(m, t0, 8 * PHACH, 0.018, 0.25 + 0.17 * j)
    dan(tram + 12, t0, 0.2, 0.45)
    for j, k in enumerate([0, 1, 2, 3, 2, 1, 2, 3]):
        dan(am[k], t0 + (j + (0.5 if j else 0.25)) * PHACH * 0.94 + rd.uniform(0, 0.018), rd.uniform(0.075, 0.1), 0.35 + 0.08 * k)
    for j, m in enumerate(GIAI[i]):
        dan(m, t0 + (1 + 2.5 * j) * PHACH + rd.uniform(0, 0.02), rd.uniform(0.1, 0.13), 0.6)

# Tiếng vang của phòng, tính trên ba vòng liền nhau rồi lấy vòng giữa để đầu cuối khớp
t = np.arange(int(2.8 * SR)) / SR
for c in (0, 1):
    v = rd.normal(size=len(t)) * np.exp(-t * 2.3)
    v = np.convolve(v, np.hanning(24) / np.hanning(24).sum(), 'same')
    v /= np.sqrt((v ** 2).sum())
    ra[c] = ra[c] + 0.3 * fftconvolve(np.tile(ra[c], 3), v)[N:2 * N]
ra *= 0.5 / np.abs(ra).max()
day = np.concatenate([ra[:, -SR:], ra, ra[:, :SR]], 1).T
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-map_metadata', '-1', '-b:a', '80k', 'nhac/nen-360.mp3'],
               input=day.astype('<f4').tobytes(), check=True)
print(f'vòng {VONG:.3f} giây')
