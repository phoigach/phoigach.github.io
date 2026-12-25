# Cảnh m16 (nhà vườn mái Thái, trước cổng): ảnh phối hết ở hai mép, phần nối thêm bị soi gương nên thân cây thành chữ V đối xứng.
# Vẽ tiếp thân cây xuống gốc bằng chính vỏ cây trong ảnh, thay tán lá soi gương bằng tán lá của ảnh chụp trong sân (m16-anh3).
# Chạy trong thư mục app: python ma-lam-anh/sua-cay-m16.py  ->  phong-360/m16-anh5-do.webp, -do-nho.webp
import cv2, numpy as np
from PIL import Image
# m16-anh4-do.webp: ảnh trước khi sửa, đã bỏ khỏi web; lấy lại bằng: git show d1794e6:phong-360/m16-anh4-do.webp > phong-360/m16-anh4-do.webp
A = np.array(Image.open('phong-360/m16-anh4-do.webp').convert('RGBA'))
B = np.array(Image.open('phong-360/m16-anh3-do.webp').convert('RGB'))
S = 3  # vẽ ở cỡ gấp 3 rồi thu lại cho mép mịn

def vung(x0, y0, x1, y1):
    return cv2.resize(A[y0:y1, x0:x1, :3], None, fx=S, fy=S, interpolation=cv2.INTER_CUBIC).astype(np.float32)
def da_giac(hinh, goc, d):
    m = np.zeros(hinh[:2], np.uint8); cv2.fillPoly(m, [np.int32([[(x - goc[0]) * S, (y - goc[1]) * S] for x, y in d])], 255); return m.astype(np.float32) / 255
def mem(m, r): return cv2.GaussianBlur(m, (0, 0), r * S)
def tron(D, T, m): return D * (1 - m[..., None]) + T * m[..., None]
def cong(P, n=200):  # đường cong trơn qua các điểm [x, y, nửa rộng]
    P = np.float32(P); t = np.r_[0, np.cumsum(np.hypot(*np.diff(P[:, :2], axis=0).T))]
    from scipy.interpolate import PchipInterpolator
    u = np.linspace(0, t[-1], n); return PchipInterpolator(t, P)(u), u
def than(D, goc, nguon, dich, che=None, toi=1.0):
    """Lấy vỏ cây dọc đường `nguon` (toạ độ ảnh lớn), trải theo đường `dich`; dài hơn thì đi tới đi lui."""
    H, W = D.shape[:2]; N, un = cong(nguon); C, uc = cong(dich, 260)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); px = xx / S + goc[0]; py = yy / S + goc[1]
    best = np.full((H, W), 1e9, np.float32); idx = np.zeros((H, W), np.int32)
    for i, c in enumerate(C):
        d = (px - c[0]) ** 2 + (py - c[1]) ** 2; k = d < best; best[k] = d[k]; idx[k] = i
    tg = np.gradient(C[:, :2], axis=0); tg /= np.hypot(*tg.T)[:, None]; tn = np.gradient(N[:, :2], axis=0); tn /= np.hypot(*tn.T)[:, None]
    c = C[idx]; g = tg[idx]; dx = px - c[..., 0]; dy = py - c[..., 1]; n = -g[..., 1] * dx + g[..., 0] * dy; doc = g[..., 0] * dx + g[..., 1] * dy
    r = n / c[..., 2]; m = np.clip((1 - np.abs(r)) * c[..., 2] * S / 1.6 + .5, 0, 1) * (np.abs(doc) < 1.6)
    L = un[-1]; u = np.mod(uc[idx], 2 * L); u = np.where(u > L, 2 * L - u, u)[..., None]  # bắt đầu từ đầu đường nguồn
    q = np.stack([np.interp(u[..., 0], un, N[:, k]) for k in range(3)], -1); gx = np.interp(u[..., 0], un, tn[:, 0]); gy = np.interp(u[..., 0], un, tn[:, 1])
    mx = (q[..., 0] - gy * r * q[..., 2] * .93).astype(np.float32); my = (q[..., 1] + gx * r * q[..., 2] * .93).astype(np.float32)
    T = cv2.remap(A[..., :3], mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT).astype(np.float32) * toi
    if che is not None: m = m * che
    return tron(D, T, m.astype(np.float32)), m
def la(goc, hinh, bx, by, tl, ax, ay, lat=False, doc=None):
    """Tán lá lấy từ ảnh trong sân: điểm (bx, by) đặt vào (ax, ay), thu `tl` lần."""
    H, W = hinh[:2]; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); px = (xx / S + goc[0] - ax) / tl; py = (yy / S + goc[1] - ay) / tl
    if doc is not None: py = (yy / S + goc[1] - np.interp(xx / S + goc[0], doc[0], doc[1])) / tl  # đáy tán lá đi theo mép tường
    nho = cv2.GaussianBlur(B, (0, 0), max(.01, .35 / tl)) if tl < 1 else B
    return cv2.remap(nho, np.float32(bx + (-px if lat else px)), np.float32(by + py), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT).astype(np.float32)

def xanh(D0):  # lá xanh, hoa: để nằm trước thân cây
    return mem(((D0[...,1]>D0[...,0]*.96)&(D0[...,2]<D0[...,1]*.86)).astype(np.float32),.3)
def mau(F): return np.clip((F-90)*.93+76,0,255)*np.float32([1,.98,.9])
def gian(ds,ph): # mép răng cưa theo tán lá cho khỏi lộ đường nối
    rng=np.random.default_rng(ph);R=[]
    for (x0,y0),(x1,y1) in zip(ds,ds[1:]):
        n=max(1,int(np.hypot(x1-x0,y1-y0)/7))
        for i in range(n): t=i/n;R.append((x0+(x1-x0)*t+rng.uniform(-7,7),y0+(y1-y0)*t+rng.uniform(-3,3)))
    return R+[ds[-1]]
def dan(G,D): D=np.clip(D,0,255);H,W=D.shape[0]//S,D.shape[1]//S;return cv2.resize(D,(W,H),interpolation=cv2.INTER_AREA)
# ---- bên trái
G=(2080,1200);D=vung(2080,1200,2560,1790);h=D.shape;D0=D.copy()
T=([2100,2200,2250,2300,2350,2395,2436,2461],[1655,1642,1634.5,1627,1619,1612,1606,1604]);doc=(T[0],[y+1.5 for y in T[1]])
F=la(G,h,1690,1500,.47,2461,1610,doc=doc);F2=la(G,h,1350,1500,.47,2461,1610,doc=doc)
F=mau(tron(F,F2,mem(da_giac(h,G,[(2372,1500),(2400,1470),(2470,1500),(2480,1610),(2380,1625),(2366,1570)]),4)))
m=da_giac(h,G,gian([(2462,1480),(2466,1400),(2463,1330),(2460,1262)],3)+[(2420,1235),(2400,1290),(2345,1322),(2300,1345),(2262,1385),(2200,1350),(2140,1350),(2086,1350),(2088,1425),(2118,1500),(2080,1700),(2461,1700)])
tren=da_giac(h,G,[(2080,1200),(2480,1200),(2480,1480),(2463,1485),(2463,T[1][-1])]+list(zip(T[0],T[1]))[::-1])
D=tron(D,F,mem(m,1.6)*mem(tren,.3))
yy,xx=np.mgrid[0:h[0],0:h[1]].astype(np.float32);Y=yy/S+G[1]
mn=mem(da_giac(h,G,[(2080,1200),(2462,1200),(2462,1790),(2080,1790)]),.7)*(1-xanh(D0)*(Y>1709))*np.clip((1742-Y)/3,0,1)
D,_=than(D,G,[(2475,1500,8),(2496,1450,8)],[(2475,1500,9),(2459,1545,9.5),(2443,1600,10.5),(2431,1655,12),(2423,1745,14)],mn,.92)
D,_=than(D,G,[(2489,1545,14),(2523,1448,14)],[(2489,1545,15.5),(2468,1604,16.5),(2449,1660,18),(2440,1700,20),(2435,1745,24)],mn)
P1=(G,dan(G,D))
# ---- bên phải: nhánh cây khuất dần vào tán lá
G=(3600,1200);D=vung(3600,1200,3960,1680);h=D.shape
T2=([3681,3700,3750,3800,3850,3885],[1602,1604,1612,1620,1627.5,1633])
d2=(T2[0],[y+1 for y in T2[1]]);F=mau(tron(la(G,h,1210,1500,.47,3690,1604,doc=d2),la(G,h,1500,1500,.47,3690,1604,doc=d2),mem(da_giac(h,G,[(3600,1200),(3960,1200),(3960,1452),(3740,1450),(3700,1425),(3600,1440)]),4)))*np.float32([1.12,1.12,1.16])
m=da_giac(h,G,gian([(3680,1600),(3676,1540),(3668,1500),(3664,1455),(3676,1420),(3681,1380),(3684,1300),(3690,1262)],5)+gian([(3690,1262),(3726,1300),(3722,1370),(3745,1400),(3772,1440),(3750,1475),(3765,1510),(3795,1520),(3815,1545),(3822,1580),(3820,1624)],7)+list(zip(T2[0],T2[1]))[-3::-1])
D=tron(D,F,mem(m,1.6)*mem(da_giac(h,G,[(3600,1200),(3960,1200),(3960,1645)]+list(zip(T2[0],T2[1]))[::-1]+[(3600,1602)]),.3))
P2=(G,dan(G,D))

# ---- ghép vào ảnh lớn, giữ nguyên phần trong suốt (chỗ lát gạch)
R=A.copy()
for (x,y),I in ((P1[0],P1[1]),(P2[0],P2[1])):
    H,W=I.shape[:2];o=A[y:y+H,x:x+W].astype(np.float32);k=(np.abs(I-cv2.resize(vung(x,y,x+W,y+H),(W,H),interpolation=cv2.INTER_AREA)).max(-1)>2.5)&(o[...,3]>250)
    R[y:y+H,x:x+W,:3][k]=np.clip(I[k]+.5,0,255).astype(np.uint8)
R=Image.fromarray(R)
R.save('phong-360/m16-anh5-do.webp',quality=86,method=6)
R.resize((3072,1536),Image.LANCZOS).save('phong-360/m16-anh5-do-nho.webp',quality=80,method=6)
