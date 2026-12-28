# Bóng tiếp xúc dưới bộ bàn ghế đá m17: nắng đổ bóng khuất ra sau ghế nên nhìn từ máy ghế như dán lên sân. python bong_ghe.py <thư mục .npy>
# Nhân tối lớp sang theo khoảng cách trên mặt sân (chỉ ảnh hưởng gạch sân; chỗ là đồ vật thì app không dùng lớp sang). Giữ bản gốc ở sang-goc.npy.
import sys, os, math, numpy as np
d = sys.argv[1]; g = f'{d}/sang-goc.npy'
if not os.path.exists(g) or os.path.getmtime(f'{d}/sang.npy') > os.path.getmtime(g) + 5: os.replace(f'{d}/sang.npy', g)
a = np.load(g).astype('f4'); H, W = a.shape[:2]; lon = ((np.arange(W) + .5) / W - .5) * 2 * np.pi; la = (.5 - (np.arange(H) + .5) / H) * np.pi; CAO = 1.5
f, r, T = np.array((.42, .907)), np.array((.907, -.42)), np.array((4.6, 6.75))
# hộp bo góc: tâm, nửa dài theo r, nửa rộng theo f, độ đậm, độ mềm mép (m). Mảng dưới mặt ghế, gầm bàn đậm ngang bóng chậu cây; quầng ngoài nhạt
O = [(T - f * 1.14, .64, .38, 1., .07), (T, .66, .75, 1., .12), (T + f * 1.10, .64, .36, 1., .07), (T + r * 1.12, .36, .64, 1., .07),
     (T - f * 1.16, .74, .46, .45, .30), (T + r * .15, .95, 1.10, .45, .40)]
j = np.where(la < -.03)[0]; dd = CAO / np.tan(-la[j]); X = dd[:, None] * np.sin(lon)[None]; Y = dd[:, None] * np.cos(lon)[None]; m = np.ones_like(X, 'f4')
for c, u, v, k, mem in O:
    p = np.abs((X - c[0]) * r[0] + (Y - c[1]) * r[1]) - u + .12; q = np.abs((X - c[0]) * f[0] + (Y - c[1]) * f[1]) - v + .12
    e = np.hypot(np.maximum(p, 0), np.maximum(q, 0)) - .12; t = np.clip(.5 - e / mem / 2, 0, 1); m = np.minimum(m, 1 - k * t * t * (3 - 2 * t))
s = a[j, :, :3]; toi = np.array((.085, .095, .125), 'f4'); a[j, :, :3] = np.minimum(s, toi + (s - toi) * m[..., None])   # kéo về màu bóng râm, chỗ vốn đã râm giữ nguyên
np.save(f'{d}/sang.npy', a.astype('f4')); os.utime(g); print('bóng ghế', m.min())
