# Nhà cấp 4 ốp xám, mảng gạch đỏ (m03), dựng mới 27/12/2026. Đồ nghề: nha-chung/chung.py. Vùng 'cot' = mảng tường gạch đỏ
import os
DL_ = 'D:/pg-net/ren/m03'; H_ = os.path.dirname(os.path.abspath(__file__)); exec(open(os.path.join(H_, '..', 'nha-chung', 'chung.py'), encoding='utf-8').read())
SX, SY0, SY1, F, YW, ZT = 7.2, -7.0, 21.5, .45, 9.6, 4.75; X0, XM, X1 = -4.9, -2.45, 3.75; YT = YW - .75; ZM = 3.75
nen(SX, SY0, SY1); tuongRao(False, -SX, SY0, SY1, 1); tuongRao(False, SX, SY0, SY1, -1); tuongRao(True, SY0, -SX, -2.5, 1); tuongRao(True, SY0, 2.5, SX, 1); tuongRao(True, SY1, -SX, SX, -1); cong(SY0)
W = (-3.75, -2.6, F + .75, F + 2.95); D = (-.30, 3.05, F, F + 2.75)
# khối gạch đỏ bên trái nhô ra, khối xám giữa, tường xám sau hiên
tuong(X0, XM, -.05, ZT, YT, (W,)); op('cot', 2, YT - .010, X0, XM, 0, ZT - .10, (W,)); op('tuong', 2, YT - .010, XM, XM + .95, 0, ZT - .10); hop((XM, XM + .95), (YT, YT + .2), (-.05, ZT), 'da', 0); app('tuong', 0, XM + .956, YT, YW, F, ZM); hop((XM + .75, XM + .95), (YT, YW + .1), (-.05, ZM), 'da', 0)
tuong(XM + .95, X1, -.05, ZT, YW, (D,)); op('tuong', 2, YW - .010, XM + .96, X1, F, ZM, (D,)); op('tuong', 2, YT - .008, XM + .95, X1 + .1, ZM + .40, ZT - .10); hop((XM + .95, X1 + .1), (YT, YW + .1), (ZM + .3, ZT), 'da', 0)
hop((X1, X1 + .22), (YT - 1.5, 20.0), (-.05, ZM), 'son', .008); app('chan', 0, X1 - .006, YT - 1.48, YW, F, F + .30); hop((X0, X0 + .2), (YT + .01, 20), (-.05, ZT), 'tuong', 0); app('tuong', 0, X0 - .008, YT, 19.9, 0, ZT - .1); hop((X0, X1 + .2), (19.9, 20.1), (-.05, ZT), 'tuong', 0); hop((X0 - .06, X1 + .28), (YT - .06, 20.1), (ZT - .10, ZT + .04), 'son', .012); hop((X0 + .2, X1), (YT + .2, 19.9), (F - .08, F - .02), 'da', 0)
hop((XM - .35, X1 + .34), (YT - 1.65, YW + .1), (ZM, ZM + .42), 'son', .012); tien('denO', [(0, 0), (.20, 0), (.21, .02), (0, .02)], 'denAm', (1.38, YW - 1.1, ZM - .02), 48); [denTran(x, YW - 1.1, ZM) for x in (-.6, 3.1)]
cua(*W, YT, 2, .55, False); cua(*D, YW, 4, .52); phong(XM + 1.1, X1, YW + .2, YW + 5.6, F, 3.6); phong(X0 + .3, XM + .8, YT + .2, YT + 3.2, F, 3.6, 2); den(-4.3, YT - .010, F + 1.95); den(XM + .47, YT - .010, F + 1.95)
bac3(XM + 1.0, X1 - .02, YW - .02, YT - .75, F, 3, .34, .0, (1, 0))
cayCo(); bon(X0 - .02, XM - .02, YT - 1.10, YT - .03, .58, (('chan', 't'), ('chan', 'p'), ('chan', 'g'))); hangBui(X0 + .3, XM - .2, YT - .40, .58); dat('lanY', -4.35, YT - .5, .58, 1.5); dat('lanY', -4.35, YT - .5, .58, 1.2)
for x in (XM + 1.35, X1 - .35):
    z = chauTrang(x, YT - .45, F, .22, .46)
    for i in range(9): g = i * 2.4; t = .16 * math.sqrt((i + .3) / 9); dat('hoa_cam', x + t * math.cos(g), YT - .45 + t * math.sin(g), z - .02, R.uniform(.85, 1.1))
    dat('trang', x, YT - .45, z - .12, .55)
vuonBen(SX, -5.6, 20.0, nr=1.0); rang(); doSan(4.2, -3.0, 25, ((-3.0, -6.2, 1.15, 1), (3.0, -6.2, 1.15, 1), (5.4, -5.6, 1.2, 2), (-5.4, -6.0, 1.1, 1)), [(s * 5.95, y, 0) for s in (-1, 1) for y in (-3.2, .8, 4.8, 8.2)]); ket()
