# Làm sạch lớp ánh sáng và nới phần lát gạch của ảnh 360° nhà mẫu (bản 162).
#   node ma-lam-anh/canh-360.js > canh.json     xuất khung phòng từ xem-360.js
#   python3 ma-lam-anh/san-360.py canh.json     ghi phong-360/<mã>-sang-san.webp, và -do, -do-nho cho nhà có trong NOI/XOA
# Lớp 'sang' cắt từ ảnh gốc còn dính bóng đèn, vệt nắng, hoa văn của nền cũ: thay bằng ánh sáng êm, chỉ còn chỗ gần chỗ xa sáng tối nhẹ.
# Ảnh gốc (-do, -sang của bản 161) đã dọn khỏi web, lấy lại từ lịch sử git (4701790) trước khi chạy.
import json, sys, os
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, zoom
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'phong-360') + '/'
# Phần nền cũ sau lưng (trong cổng) còn sót: đa giác trên ảnh 2048x1024 đã xoay nửa vòng (x = 1024 là đúng sau lưng), lát kín xuống đáy
NOI = {
 'm07': [(840, 745), (860, 722), (877, 700), (880, 695), (930, 653), (960, 656), (1024, 657), (1085, 657), (1127, 653), (1150, 670), (1155, 680), (1141, 690), (1141, 705), (1150, 716), (1140, 730), (1145, 745), (1136, 760)],
 'm05': [(838, 706), (870, 718), (905, 734), (940, 741), (980, 749), (1022, 752), (1060, 749), (1100, 741), (1138, 735), (1180, 719), (1208, 706)],
 'm03': [(805, 903), (880, 906), (1245, 903)],
 'm12': [(774, 838), (842, 848), (860, 843), (1190, 843), (1200, 848), (1274, 843)],
 'm13': [(774, 895), (838, 902), (1024, 905), (1210, 899), (1274, 896)],
 'm09': [(828, 925), (900, 950), (1024, 957), (1160, 950), (1248, 925)],
 'm06': [(668, 935), (730, 956), (860, 964), (960, 960), (1000, 955), (1062, 955), (1185, 962), (1300, 955), (1372, 935)]}
# Vết sót trên bậc: ô (kinh độ, vĩ độ) xoá hẳn
XOA = {'m04': [(-0.86, -0.36, -0.667, -0.305)]}

def lam(ma, P):
    k = ma.split('-')[0]; do = Image.open(G + ma + '-do.webp').convert('RGBA'); a = np.array(do); W, H = do.size; doi = k in NOI or k in XOA
    if k in NOI:
        m = Image.new('L', (W, H)); s = W / 2048; ds = [((x) * s, y * s) for x, y in NOI[k]]; ds += [(ds[-1][0], H), (ds[0][0], H)]
        ImageDraw.Draw(m).polygon(ds, fill=255); m = np.roll(np.array(m), W // 2, 1); m = gaussian_filter(m.astype(np.float32), .8, mode='wrap') / 255
        a[..., 3] = (a[..., 3] * (1 - m)).round().astype(np.uint8)
    for l0, v0, l1, v1 in XOA.get(k, []):
        x0, x1 = [int((l / 2 / np.pi + .5) * W) for l in (l0, l1)]; y0, y1 = [int((.5 - v / np.pi) * H) for v in (v1, v0)]; a[y0:y1, x0:x1, 3] = 0
    S = np.array(Image.open(G + ma + '-sang.webp').convert('RGBA')); h, w = S.shape[:2]
    A = np.array(Image.fromarray(a[..., 3]).resize((w, h), Image.BOX)) / 255.
    lo = ((np.arange(w) + .5) / w - .5) * 2 * np.pi; la = (.5 - (np.arange(h) + .5) / h) * np.pi; lo, la = np.meshgrid(lo, la)
    R, c = P['R'], P['may']; ch = np.cos(la); d = [np.sin(lo) * ch, np.sin(la), -np.cos(lo) * ch]
    t = [np.where(v > 0, R[i] - c[i], -c[i]) / np.where(abs(v) < 1e-6, 1e-6, v) for i, v in enumerate(d)]
    san = (t[1] < t[0]) & (t[1] < t[2]) & (la < 0); te = np.where(la < 0, t[1], 1e9) * ch; vung = np.where(san, 1, 0)   # 1 nền, 2 mặt tiền, 0 phần khác
    chi = S[..., 3] < 230
    if k == 'm04':   # sảnh và hai bậc thẳng mới phủ tới đây, không còn là nền sân
        bac = (la < -.33) & (la > -.5275) & (lo > -1.526) & (lo < .823); S[..., 3][bac] = 255; chi &= ~bac
    for r in P.get('mat', []):
        if r[1] != 3: continue
        y = c[1] + r[2] * np.tan(la); trong = (lo * r[2] >= r[3]) & (lo * r[2] <= r[4]) & (y >= r[5]) & (y <= r[6]) & (r[2] < te) & ~chi
        vung[trong] = 5 if r[0] == 'bac' else {'tuong': 2, 'nhan': 3, 'cot': 4}.get(r[0], 2); te = np.where(trong, r[2], te)
    if k == 'm04': vung[bac] = 1
    vung[(vung == 0) & ~san] = 6; ho = A < .5
    L = (S[..., :3] / 255. @ [.2126, .7152, .0722]).astype(np.float32); ra = S[..., :3].astype(np.float32); q = 4
    for v in range(1, 7):
        m = (vung == v) & ho
        if m.sum() < 200: continue
        mq = m[::q, ::q].astype(np.float32); Lq = L[::q, ::q] * mq; sg = 16 if v in (1, 5) else 12
        b = gaussian_filter(Lq, sg, mode='wrap') / np.maximum(gaussian_filter(mq, sg, mode='wrap'), 1e-4); b = zoom(b, q, order=1)[:h, :w]
        tb = float(np.median(L[m])); moi = tb * np.clip(b / tb, .3, 3) ** (.22 if v in (1, 5) else .3)
        if v == 5:   # bậc của ảnh: giữ nét sáng tối của cổ bậc, mũi bậc
            g0 = m.astype(np.float32); moi = moi * np.clip(L / np.maximum(gaussian_filter(L * g0, 14, mode='wrap') / np.maximum(gaussian_filter(g0, 14, mode='wrap'), 1e-3), .02), .5, 1.6) ** .75
        if v == 1:   # bóng mờ sát chân chậu, bồn cây, tường cho vật khỏi như bay
            vat = gaussian_filter((A >= .5).astype(np.float32), 7, mode='wrap'); moi = moi * (1 - .32 * np.clip(vat * 2, 0, 1) ** 1.5)
        if k == 'm04' and v == 1:   # cổ bậc tối hơn mặt bậc, dưới mũi bậc có vệt bóng
            for l0, l1, v0, v1 in ((-1.465, .799, -.475, -.425), (-1.526, .823, -.5275, -.487)):
                o = (lo > l0) & (lo < l1) & (la > v0) & (la < v1); moi = np.where(o, moi * (.74 - .16 * np.exp((la - v1) / .008)), moi)
            o = (lo > -1.53) & (lo < .83) & (la <= -.5275); moi = np.where(o, moi * (1 - .3 * np.exp((la + .5275) / .02)), moi)
        ra[m | ((vung == v) & (A < .98))] = moi[m | ((vung == v) & (A < .98))][:, None] * 255
    S[..., :3] = ra.clip(0, 255).astype(np.uint8)
    Image.fromarray(S).save(G + ma + '-sang-san.webp', quality=86, method=5, exact=True)
    if doi:
        x = Image.fromarray(a); x.save(G + ma + '-do2.webp', quality=88, method=5, alpha_quality=95); x.resize((2048, 1024), Image.LANCZOS).save(G + ma + '-do2-nho.webp', quality=82, method=5, alpha_quality=92)
    print(ma, 'nới' if doi else '')

for ma, P in json.load(open(sys.argv[1])).items():
    lam(ma, P)
