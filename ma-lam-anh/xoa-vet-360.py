# Xoá vết gạch cũ còn dính quanh chậu, cột, đèn, mép trần trong lớp đồ đạc của ảnh 360° nhà mẫu: chỗ đó lát được gạch mới.
#   python3 ma-lam-anh/xoa-vet-360.py [mã...]     đọc phong-360/<mã>-do2 (hoặc -do), ghi -do3, -do3-nho
# Toạ độ theo ảnh 5120x2560. xoa: ô xoá, chừa cây (theo màu) và chậu (giu); het: xoá sạch không chừa; bac: ô chuyển thành lớp mờ như bậc bên cạnh
import sys, os, glob
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, label, find_objects, binary_closing, binary_dilation
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'phong-360') + '/'
def chau(x0, x1, y0, y1, d0, d1): t = y1 - y0; return [(x0, y0), (x1, y0), (x1 - (x1 - d1) * .15, y0 + t * .45), (d1, y0 + t * .85), (d1, y1), (d0, y1), (d0, y0 + t * .85), (x0 + (d0 - x0) * .15, y0 + t * .45)]
V = {
 'm03': {'xoa': [(2008, 1446, 2274, 1656), (3436, 1446, 3574, 1656)], 'giu': [[(2132, 1626), (2253, 1626), (2238, 1772), (2226, 1781), (2160, 1781), (2147, 1772)], [(3516, 1622), (3640, 1622), (3628, 1770), (3616, 1777), (3543, 1777), (3531, 1770)]]},
 'm05': {'xoa': [(2178, 1150, 2386, 1592), (3300, 1180, 3536, 1584)], 'het': [(1958, 664, 2186, 712), (2176, 690, 2204, 1150), (1850, 765, 1962, 905), (2200, 846, 3520, 954)], 'giu': [[(2248, 1466), (2368, 1466), (2362, 1640), (2254, 1640)], [(3368, 1448), (3472, 1448), (3466, 1598), (3374, 1598)]]},
 'm07': {'xoa': [(1936, 1230, 2346, 1612), (3414, 1088, 3598, 1580)], 'giu': [[(2108, 1550), (2241, 1550), (2236, 1700), (2114, 1700)], [(3497, 1430), (3752, 1438), (3752, 1640), (3497, 1625)]], 'xanh': 1},
 'm08': {'het': [(3096, 1130, 3180, 1240)], 'chep': [(2024, 1150, 2084, 1214, 1082, 0)]},
 'm09': {'het': [(1835, 1112, 3290, 1166), (1822, 652, 2148, 705)]},
 'm10': {'xoa': [(1650, 690, 2126, 790), (3022, 690, 3400, 800)], 'xanh': 1},
 'm11': {'bo': [(1840, 1428, 2010, 1562), (3125, 1428, 3295, 1552)], 'het': [(1788, 868, 2000, 1010), (1800, 1000, 2000, 1110), (3110, 940, 3240, 1110), (3104, 1552, 3150, 1604), (1984, 1552, 2012, 1604)], 'giu': [chau(1871, 1979, 1436, 1556, 1889, 1959), chau(3158, 3261, 1436, 1550, 3172, 3240)], 'den': [(1922, 1030), (3195, 1030)], 'than': [(1915, 1392, 1924, 1442), (3207, 1380, 3211, 1442)]},
 'm12': {'xoa': [(1678, 1196, 1918, 1536), (3179, 1196, 3409, 1540), (3350, 1082, 3409, 1204)], 'giu': [[(1728, 1429), (1905, 1429), (1899, 1444), (1889, 1452), (1889, 1490), (1873, 1530), (1875, 1568), (1759, 1568), (1759, 1530), (1744, 1490), (1743, 1452), (1732, 1444)], [(3207, 1431), (3367, 1431), (3361, 1445), (3354, 1454), (3354, 1492), (3341, 1530), (3345, 1566), (3233, 1566), (3236, 1530), (3222, 1492), (3221, 1454), (3212, 1445)]]},
 'm13': {'la': [(1222, 1140, 1629, 1500)], 'den': [(2105, 940), (3318, 940)], 'mo': [(3256, 1482, 3484, 1560), (1560, 1492, 1730, 1552), (1978, 1492, 2250, 1552)], 'xoa': [(1560, 1190, 1629, 1492), (1629, 1272, 1726, 1492), (1978, 1272, 2004, 1492), (2004, 1190, 2250, 1492), (3256, 1190, 3598, 1482)], 'het': [(2400, 688, 2710, 784), (3412, 765, 3474, 1062), (3240, 870, 3400, 1010), (2070, 890, 2170, 1000), (1370, 735, 1470, 920)], 'giu': [chau(2061, 2181, 1386, 1507, 2082, 2163), chau(3337, 3463, 1383, 1507, 3356, 3444)]},
 'm14': {'het': [(1695, 795, 2222, 902), (3018, 824, 3162, 915)], 'tran': [(3018, 3164, 792, 829, 859)], 'than': [(3228, 1352, 3222, 1412)]},
}
def lam(k):
    f = sorted(p for p in glob.glob(G + k + '-anh*-do*.webp') if 'nho' not in p and 'do3' not in p)[-1]; a = np.array(Image.open(f).convert('RGBA')); H, W = a.shape[:2]; v = V.get(k, {})
    r, g, b = [a[..., i].astype(np.float32) for i in range(3)]; A = a[..., 3].astype(np.float32) / 255
    def ve(ds):
        m = Image.new('L', (W, H)); d = ImageDraw.Draw(m); [d.polygon(p, fill=255) for p in ds]; return np.asarray(m) > 0
    giu = gaussian_filter(ve(v.get('giu', [])).astype(np.float32), 1.0)
    for x0, y0, x1, y1 in v.get('xoa', []):
        s = np.s_[y0:y1, x0:x1]; R, Gg, B = r[s], g[s], b[s]; L = .3 * R + .59 * Gg + .11 * B
        if v.get('xanh'): c = np.maximum(np.clip((Gg - B - 14) / 16, 0, 1) * np.clip((Gg - R * .93) / 8, 0, 1), np.clip((R - Gg - 45) / 25, 0, 1) * (B > 45))
        else: c = np.maximum(np.clip((np.maximum(R, Gg) - B - 26) / 20, 0, 1), np.clip((62 - L) / 22, 0, 1))
        o = binary_closing(c > .5, iterations=2); n, sl = label(o); q = np.bincount(n.ravel()); o &= q[n] > 260; c = np.maximum(c, .0) * binary_dilation(o, iterations=2); c = np.maximum(gaussian_filter(np.where(o, 1., c), .7), giu[s]); A[s] = np.minimum(A[s], c)
    for x0, y0, x1, y1 in v.get('la', []):   # tường cũ ló qua bụi lá: chỉ giữ lá và hoa
        s = np.s_[y0:y1, x0:x1]; R, Gg, B = r[s], g[s], b[s]; o = binary_closing((Gg - B > 12) & (Gg > R * .9) | (R - Gg > 45), iterations=1); n, _ = label(o); q = np.bincount(n.ravel()); o &= q[n] > 200; A[s] = np.minimum(A[s], gaussian_filter(o.astype(np.float32), .8))
    for x0, y0, x1, y1 in v.get('bo', []): s = np.s_[y0:y1, x0:x1]; A[s] = np.minimum(A[s], giu[s])
    for x0, y0, x1, y1 in v.get('het', []): A[y0:y1, x0:x1] = 0
    for x0, x1, y0, ya, yb in v.get('tran', []):   # gạch cột lấn lên mặt trần hiên: vẽ lại trần, nối màu hai bên, mép dưới chéo từ ya tới yb
        q = ((np.arange(x0, x1) - x0) / (x1 - x0))[None]; yy = np.arange(y0, yb)[:, None]; o = np.clip(ya + (yb - ya) * q - yy, 0, 1)
        for c in (r, g, b): t = c[y0:yb, x0 - 8:x0 - 3].mean(1)[np.minimum(yy[:, 0] - y0, ya - y0 - 6)][:, None]; p = c[y0:yb, x1 + 3:x1 + 8].mean(1)[:, None]; c[y0:yb, x0:x1] = t * (1 - q) + p * q
        A[y0:yb, x0:x1] = o; a[y0:yb, x0:x1, :3] = np.stack([c[y0:yb, x0:x1] for c in (r, g, b)], -1).clip(0, 255)
    for x0, y0, x1, y1, dx, dy in v.get('chep', []):   # đèn bị lá che mất: lấy đèn cùng kiểu ở bên kia
        t = np.s_[y0 + dy:y1 + dy, x0 + dx:x1 + dx]; a[t] = a[y0:y1, x0:x1]; A[t] = A[y0:y1, x0:x1]; r[t], g[t], b[t] = r[y0:y1, x0:x1], g[y0:y1, x0:x1], b[y0:y1, x0:x1]
    # đốm lẻ và quầng tường cũ quanh đèn: ô nhỏ nằm riêng trên mảng tường, chỉ giữ thân đèn tối màu
    s = np.s_[500:1600, 700:4420]; n, sl = label(A[s] > .12); ob = find_objects(n); den = 0
    for i, o in enumerate(ob):
        m = n[o] == i + 1; t = int(m.sum())
        if t > 9000: continue
        q = (s[0].start + o[0].start, s[1].start + o[1].start); w = np.s_[q[0]:q[0] + m.shape[0], q[1]:q[1] + m.shape[1]]; Ao = A[w]; R, Gg, B = r[w][m], g[w][m], b[w][m]; xanh = np.mean((Gg > R) & (Gg - B > 12))
        if t < 500:
            if xanh < .4: Ao[m] = 0
            continue
        if xanh > .2 or m.shape[1] > 110 or m.shape[0] > 130 or t < .55 * m.size: continue
        L = .3 * r[w] + .59 * g[w] + .11 * b[w]; vien = np.concatenate([L[0], L[-1], L[:, 0], L[:, -1]]); nen = np.median(vien); toi = m & (L < nen * .62)
        l2, z = label(toi)
        if not z: continue
        c = np.bincount(l2.ravel())[1:]; toi = l2 == c.argmax() + 1
        if toi.sum() < 120: continue
        yy, xx = np.where(toi); than = np.zeros(m.shape, np.float32); than[yy.min():yy.max() + 1, xx.min():xx.max() + 1] = 1; Ao[m] = np.minimum(Ao, gaussian_filter(than, .8))[m]; den += 1
    a[..., 3] = (A * 255).round().astype(np.uint8)
    for x0, y0, x1, y1 in v.get('mo', []): s = np.s_[y0:y1, x0:x1]; A[s] = np.where(g[s] - b[s] > 14, A[s], np.minimum(A[s], np.maximum(giu[s], .3)))
    a[..., 3] = (A * 255).round().astype(np.uint8); im = Image.fromarray(a)
    for x, y in v.get('den', []):   # đèn tường của ảnh gốc bị nhoè: thay bằng đèn cùng kiểu cắt từ nhà m03
        dt = Image.open(G + 'm03-anh2-do3.webp').convert('RGBA').crop((1990, 1040, 2036, 1122)).resize((34, 60), Image.LANCZOS); im.alpha_composite(dt, (x - 17, y - 30))
    for x0, y0, x1, y1 in v.get('than', []):   # thân cây cảnh bị mất khi cắt nền cũ
        d = ImageDraw.Draw(im)
        for dx, w, m in ((-9, 4, (74, 58, 40)), (0, 6, (92, 74, 52)), (9, 4, (66, 52, 36))): d.line([(x0 + dx, y0), (x1 + dx // 3, y1)], fill=m + (255,), width=w)
    ra = f[:f.index('-do')] + '-do3'; im.save(ra + '.webp', quality=90, method=5, alpha_quality=95); im.resize((2048, 1024), Image.LANCZOS).save(ra + '-nho.webp', quality=82, method=5, alpha_quality=92); print(k, os.path.basename(f), 'đèn', den, flush=True)
for k in sys.argv[1:] or ['m%02d' % i for i in range(1, 16)]: lam(k)
