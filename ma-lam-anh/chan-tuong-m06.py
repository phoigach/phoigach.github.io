# Chân tường bên phải của m06 thẳng: sửa vùng nền sân (kênh trong suốt của lớp ánh sáng) cho khớp hai mặt phẳng tường.
# Trong kiểu nhìn KHOI (xem-360.js), chân một bức tường phẳng nằm ở một vĩ độ không đổi trong ảnh. Vùng cũ vẽ tay hạ dần từ -0,38 xuống -0,55 nên chân tường cong.
# python3 ma-lam-anh/chan-tuong-m06.py  (đọc -nang, ghi -nang2; khai LOP_MOI 'm06-anh2-nang': 2)
import math, numpy as np
from PIL import Image
G = 'phong-360/m06-anh2-nang'
CHAN, TRAI, PHAI = -0.380, 0.65, 1.605  # vĩ độ chân tường mặt tiền, kinh độ hai đầu
a = np.array(Image.open(G + '.webp').convert('RGBA')); H, W = a.shape[:2]
x0, x1 = (round((v / math.pi / 2 + 0.5) * W) for v in (TRAI, PHAI)); y0 = round((0.5 - CHAN / math.pi) * H)
A, RGB, cu = a[..., 3], a[..., :3], a[..., 3] < 230
for x in range(x0, x1):
    c = np.where(cu[:, x])[0]
    if not len(c) or c[0] <= y0: continue
    A[y0:c[0] + 3, x] = 204
Image.fromarray(a).save(G + '2.webp', quality=92, method=6, exact=True, alpha_quality=100)
