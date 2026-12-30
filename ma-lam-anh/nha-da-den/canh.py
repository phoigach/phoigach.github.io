# Nhà cấp 4 terrazzo, đá đen vân vàng, mái lệch (m07), dựng mới 27/12/2026. Đồ nghề: nha-chung/chung.py
import os
DL_ = 'D:/pg-net/ren/m07'; H_ = os.path.dirname(os.path.abspath(__file__)); exec(open(os.path.join(H_, '..', 'nha-chung', 'chung.py'), encoding='utf-8').read())
SX, SY0, SY1, F, YW = 9.0, -7.0, 21.5, .42, 11.0; X0, XM, X1 = -5.4, -1.35, 5.0; YT = YW - .95; ZL = 3.70; Z1 = Z2 = 4.75; YF = YT - 1.15
nen(SX, SY0, SY1); tuongRao(False, -SX, SY0, SY1, 1); tuongRao(False, SX, SY0, SY1, -1); tuongRao(True, SY0, -SX, -2.5, 1); tuongRao(True, SY0, 2.5, SX, 1); tuongRao(True, SY1, -SX, SX, -1); cong(SY0)
W = (-4.65, -2.35, F + .55, F + 2.75); D = (-.45, 3.55, F, F + 3.0)
tuong(X0, XM, -.05, ZL, YT, (W,)); op('tuong', 2, YT - .010, X0, XM, 0, ZL, (W,)); app('tuong', 0, XM + .006, YT, YW, F, ZL); hop((XM - .2, XM), (YT, YW + .1), (-.05, ZL), 'da', 0)
tuong(XM - .1, X1, -.05, Z2 + .1, YW, (D,)); op('nhan', 2, YW - .010, XM, X1 - .02, F, Z2 - .03, (D,)); hop((X1 - .02, X1 + .30), (YF, 20.0), (-.05, Z2), 'xam', .008); app('tuong', 0, X1 - .028, YF + .02, YW, 0, Z2 - .03); app('tuong', 2, YF - .008, X1 - .02, X1 + .30, 0, Z2 - .03)
hop((X0, X0 + .2), (YT + .01, 20), (-.05, ZL), 'tuong', 0); app('tuong', 0, X0 - .008, YT, 19.9, 0, ZL); hop((X0, X1 + .2), (19.9, 20.1), (-.05, ZL), 'tuong', 0); hop((X0 + .2, X1), (YT + .2, 19.9), (F - .08, F - .02), 'da', 0)
hop((X0 - .45, 1.0), (YT - .95, 20.1), (ZL, ZL + .04), 'son', .006); hop((X0 - .47, 1.02), (YT - .97, 20.1), (ZL + .04, ZL + .42), 'xam', .010)   # mái thấp bên trái
k = lambda x: Z1 + (Z2 - Z1) * (x - (XM - .75)) / (X1 + .30 - (XM - .75)); a, b = XM - .75, X1 + .30
da_dien('maiL', [(a, k(a)), (b, k(b)), (b, k(b) + .04), (a, k(a) + .04)], YT - 1.15, YW + 6, 'son'); da_dien('maiT', [(a - .02, k(a) + .04), (b + .02, k(b) + .04), (b + .02, k(b) + .36), (a - .02, k(a) + .36)], YT - 1.17, YW + 6, 'xam')
da_dien('tren', [(XM, Z2 - .03), (X1, Z2 - .03), (X1, k(X1)), (XM, k(XM))], YW - .02, YW + .1, 'son'); hop((XM + .05, X1 - .05), (YW - .06, YW - .03), (Z2 - .06, Z2 - .03), 'denAm', 0); hop((X0 + .1, XM - .1), (YT - .05, YT - .02), (ZL - .035, ZL - .005), 'denAm', 0)
for x in (.2, 3.4): tien('den', [(0, 0), (.10, 0), (.11, .02), (0, .02)], 'denAm', (x, YT - .3, k(x) - .012), 32)
for x in (-4.9, -3.4, -1.9): denTran(x, YT - .5, ZL, .08)
cua(*W, YT, 2, .75, False); cua(*D, YW, 4, .62); phong(XM + .1, X1 - .1, YW + .2, YW + 5.6, F, 3.6); phong(X0 + .3, XM - .3, YT + .2, YT + 3.6, F, 3.5, 3); den(-5.02, YT - .010, F + 1.75); den(-1.85, YT - .010, F + 1.75); den(X1 + .14, YF - .008, F + 1.75)
bac3(XM + .03, X1 - .04, YW - .02, YT - .45, F, 2, .36, .0, (1, 0))
cayCo(); bon(X0 - .02, XM - .55, YT - 1.05, YT - .03, .42, (('chan', 't'), ('chan', 'g'), ('chan', 'p'))); hangBui(X0 + .3, XM - .7, YT - .42, .42, ('buiNhat', 'trang', 'lanY'))
z = chauTrang(XM + .45, YT - .1, F, .22, .46); dat('trang', XM + .45, YT - .1, z - .05, .75); [dat('hoa_tim', XM + .45 + .13 * math.cos(g), YT - .1 + .13 * math.sin(g), z, 1.1) for g in (0, 1.3, 2.5, 3.8, 5)]
bon(3.85, X1 - .06, YT - .15, YT + .65, .62, (('chan', 't'), ('chan', 'g')), F); [dat('lanY', 4.4, YT + .25, F + .62, t) for t in (1.35, 1.1, .8)]
z = chauTrang(X1 + .85, YT - .8, 0, .36, .72); [dat('lanY', X1 + .85, YT - .8, z, t) for t in (1.1, .8)]
vuonBen(SX, -5.6, 20.0); rang(); doSan(5.4, -2.7, 25, ((-3.0, -6.2, 1.15, 1), (3.0, -6.2, 1.15, 1), (7.0, -5.2, 1.2, 2), (-6.9, -5.9, 1.1, 1)), [(s * 7.55, y, 0) for s in (-1, 1) for y in (-3.2, .8, 4.8, 8.2)]); ket()
