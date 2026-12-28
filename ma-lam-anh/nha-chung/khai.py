# Đổi mat.json của cảnh dựng thành dòng `mat` trong SAN_360 (xem-360.js): python3 khai.py <mat.json> <dời z> cot=nhan chan=via ...   (đổi tên vùng cho khớp mat-tien-canh.js)
import json, sys
D = float(sys.argv[2]); T = dict(a.split('=') for a in sys.argv[3:]); r = lambda v: round(v, 3)
def dong(q):
    v, t, k, a0, a1, b0, b1 = q; n = f'{v}{t}@{k}'; v = T.get(n, T.get(f'{v}{t}', T.get(v, v)))
    v = T.get(v + '^', v) if t != 1 and b1 > 2 else v   # tên^=: chỉ mặt cao trên 2 m (trụ cổng)
    return [v, 0, r(k), r(a0 + D), r(a1 + D), b0, b1] if t == 0 else [v, t, r(k), a0, a1, r(b0 + D), r(b1 + D)] if int(t) == 1 else [v, 2, r(k + D), a0, a1, b0, b1]
print(json.dumps([dong(q) for q in json.load(open(sys.argv[1])) if T.get(q[0]) != '-']).replace('"', "'"))
