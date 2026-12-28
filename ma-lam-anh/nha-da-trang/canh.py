# Nhà cấp 4 đá trắng, cột đá xám (m05), dựng mới 27/12/2026. Đồ nghề: nha-chung/chung.py
import os
DL_ = 'D:/pg-net/ren/m05'; H_ = os.path.dirname(os.path.abspath(__file__)); exec(open(os.path.join(H_, '..', 'nha-chung', 'chung.py'), encoding='utf-8').read())
SX, SY0, SY1, F, YW, ZT = 9.0, -7.0, 21.5, .45, 11.3, 3.95; X0, XM, X1 = -5.3, -1.0, 5.6; CY = 9.0
nen(SX, SY0, SY1); tuongRao(False, -SX, SY0, SY1, 1); tuongRao(False, SX, SY0, SY1, -1); tuongRao(True, SY0, -SX, -2.5, 1); tuongRao(True, SY0, 2.5, SX, 1); tuongRao(True, SY1, -SX, SX, -1); cong(SY0)
W = (-3.95, -2.1, F + .85, F + 2.75); D = (.55, 3.95, F, F + 2.75); ZX = F + 2.05
tuong(X0, X1, -.05, ZT, YW, (W, D)); op('nhan', 2, YW - .014, X0, XM - .45, 0, F + 2.80, (W,)); op('tuong', 2, YW - .008, X0, XM - .45, F + 2.80, ZT); op('tuong', 2, YW - .009, XM - .45, X1, 0, ZT, (D,))
for x, s in ((X0, 1), (X1, -1)): hop(sorted((x, x + s * .2)), (YW + .01, 20.0), (-.05, ZT), 'tuong', 0); app('tuong', 0, x - s * .008, YW, 19.9, 0, ZT)
hop((X0, X1), (19.9, 20.1), (-.05, ZT), 'tuong', 0); hop((X0 + .2, X1 - .2), (YW + .1, 19.9), (F - .08, F - .02), 'da', 0)
cua(*W, YW, 4, .5, False, True, 9); cua(*D, YW, 4, .5); phong(XM + .1, X1 - .3, YW + .2, YW + 5.6, F, ZT - .25); phong(X0 + .3, XM, YW + .2, YW + 3.2, F, ZT - .25, 2)
bac3(XM + .1, X1 + .1, YW - .02, CY - .62, F, 3, .36, .30, (1, 1))
for x in (XM + .75, X1 - .65):
    p = .29; hop((x - p + .006, x + p - .006), (CY - p + .006, CY + p - .006), (F, ZT - .5), 'da', 0); app('cot', 2, CY - p, x - p, x + p, F, ZT - .62); app('cot', 0, x + p if x < 0 else x - p, CY - p, CY + p, F, ZT - .62)
    hop((x - p - .02, x + p + .02), (CY - p - .02, CY + p + .02), (ZT - .62, ZT - .42), 'son', .006); hop((x - p - .05, x + p + .05), (CY - p - .05, CY + p + .05), (ZT - .42, ZT - .30), 'xam', .006); hop((x - p, x + p), (CY - p, CY + p), (ZT - .3, ZT), 'son', .004); den(x, CY - p, F + 1.95)
hop((XM - .55, X1 + .75), (CY - 1.0, YW + .3), (ZT, ZT + .62), 'son', .012); hop((XM - .60, X1 + .80), (CY - 1.05, YW + .3), (ZT + .62, ZT + .68), 'xamNhat', .008); hop((X0 - .5, X1 + .5), (YW - .75, 20.4), (ZT + .001, ZT + .42), 'son', .012); hop((X0 - .55, X1 + .55), (YW - .8, 20.45), (ZT + .42, ZT + .47), 'xamNhat', .008)
for x in (XM + .75, 2.25, X1 - .65): [denTran(x, y, ZT) for y in (CY + .75, YW - .7)]
for x in (-4.4, -2.6): denTran(x, YW - .4, ZT)
den(-4.6, YW - .014, F + 1.95)
cayCo(); bon(X0 - .05, XM - .45, YW - 1.15, YW - .03, .38, (('chan', 't'), ('chan', 'g'))); hangBui(X0 + .3, XM - .6, YW - .42, .38)
for x in (.15, 4.35): z = chauTrang(x, YW - .55, F, .24, .56); dat('lanY', x, YW - .55, z, .85); dat('lanY', x, YW - .55, z, .7); dat('duongXi', x, YW - .55, z, .42)
vuonBen(SX, -5.6, 20.0); rang(); doSan(5.4, -2.7, 25, ((-3.0, -6.2, 1.15, 1), (3.0, -6.2, 1.15, 1), (7.0, -5.2, 1.2, 2), (-6.9, -5.9, 1.1, 1)), [(s * 7.55, y, 0) for s in (-1, 1) for y in (-3.2, .8, 4.8, 8.2)]); ket()
