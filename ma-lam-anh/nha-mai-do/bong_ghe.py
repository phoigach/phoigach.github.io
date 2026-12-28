# Bóng tiếp xúc dưới bộ bàn ghế đá m17: nắng đổ bóng khuất ra sau ghế nên nhìn từ máy ghế như dán lên sân. python bong_ghe.py <thư mục .npy>
# Nhân tối lớp sang theo khoảng cách trên mặt sân (chỉ ảnh hưởng gạch sân; chỗ là đồ vật thì app không dùng lớp sang). Giữ bản gốc ở sang-goc.npy.
import sys, os, math, numpy as np
d = sys.argv[1]; g = f'{d}/sang-goc.npy'
if not os.path.exists(g) or os.path.getmtime(f'{d}/sang.npy') > os.path.getmtime(g) + 5: os.replace(f'{d}/sang.npy', g)
a = np.load(g).astype('f4'); H, W = a.shape[:2]; lon = ((np.arange(W) + .5) / W - .5) * 2 * np.pi; la = (.5 - (np.arange(H) + .5) / H) * np.pi; CAO = 1.5
f, r, T = np.array((.42, .907)), np.array((.907, -.42)), np.array((4.6, 6.75))
O = [(T, 1.0, .62, .50), (T - f * 1.08, .80, .36, .60), (T + f * 1.08, .80, .36, .60), (T + r * 1.10, .36, .80, .60)]   # tâm, bán trục theo r, theo f, độ đậm
j = np.where(la < -.03)[0]; dd = CAO / np.tan(-la[j]); X = dd[:, None] * np.sin(lon)[None]; Y = dd[:, None] * np.cos(lon)[None]; m = np.ones_like(X, 'f4')
for c, u, v, k in O:
    e = np.sqrt((((X - c[0]) * r[0] + (Y - c[1]) * r[1]) / u) ** 2 + (((X - c[0]) * f[0] + (Y - c[1]) * f[1]) / v) ** 2); t = np.clip((1.55 - e) / 1.1, 0, 1); m *= 1 - k * t * t * (3 - 2 * t)
a[j, :, :3] *= m[..., None]; np.save(f'{d}/sang.npy', a.astype('f4')); os.utime(g); print('bóng ghế', m.min())
