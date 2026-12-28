# Vẽ hai tranh lá treo tường và cắt cảnh ngoài cửa sổ: python3 hinh.py <ảnh noon_grass.jpg của Poly Haven>  -> mau/tranh1.png, tranh3.png, ngoai.jpg
import sys, math, random
from PIL import Image, ImageDraw, ImageFilter
Image.MAX_IMAGE_PIXELS = None
def la(d, x, y, g, L, r, mau, gan):   # một chiếc lá nhọn hai đầu, có gân giữa
    P = [(t / 14, r * math.sin(math.pi * (t / 14) ** .8)) for t in range(15)]; c, s = math.cos(g), math.sin(g)
    V = [(x + L * u * c - w * s, y + L * u * s + w * c) for u, w in P] + [(x + L * u * c + w * s, y + L * u * s - w * c) for u, w in P[::-1]]
    d.polygon(V, fill=mau); d.line([(x, y), (x + L * .93 * c, y + L * .93 * s)], fill=gan, width=5)
    for i in range(3, 12):
        u, w = P[i]
        for k in (-1, 1): d.line([(x + L * u * c, y + L * u * s), (x + L * (u + .1) * c - k * w * .8 * s, y + L * (u + .1) * s + k * w * .8 * c)], fill=gan, width=2)
def tranh(ten, hat, kieu):
    R = random.Random(hat); W, H = 1440, 1920; i = Image.new('RGB', (W, H), (240, 236, 227)); d = ImageDraw.Draw(i); n = 11 if kieu else 8
    T = [(W * .5 + 90 * math.sin(t / 40 * 2.4 + hat), H * .86 - t / 40 * H * .68) for t in range(41)]; d.line(T, fill=(96, 92, 66), width=11, joint='curve')
    for k in range(n):
        x, y = T[int(3 + k * 35 / n)]; f = 1 - .45 * k / n
        for s in (-1, 1):
            g = -math.pi / 2 + s * R.uniform(.75, 1.05); q = R.randint(-10, 12); m = (88 + q, 112 + q, 82 + q) if (k + (s > 0)) % 3 else (128 + q, 142 + q, 108 + q)
            la(d, x, y - R.uniform(0, 30), g, (330 if kieu else 430) * f * R.uniform(.9, 1.1), (62 if kieu else 92) * f, m, tuple(int(v * .78) for v in m))
    x, y = T[-1]; la(d, x, y, -math.pi / 2 + .1, 190, 40, (128, 142, 108), (100, 111, 84))
    i = i.filter(ImageFilter.GaussianBlur(1.2)); h = Image.effect_noise((W, H), 16).convert('RGB'); Image.blend(i, h, .045).save(ten)
def hinh_khoi(ten):   # tranh khối màu trầm: mặt trời, đồi, ba nét cỏ
    W, H = 1440, 1920; i = Image.new('RGB', (W, H), (240, 236, 227)); d = ImageDraw.Draw(i); d.ellipse((520, 430, 1010, 920), fill=(201, 143, 104))
    for y, a, p, m in ((1130, 70, .3, (214, 201, 178)), (1290, 90, 2.0, (152, 160, 132)), (1450, 60, 3.6, (92, 108, 84))): d.polygon([(200, 1640)] + [(x, y + a * math.sin(x / 1040 * 3.6 + p)) for x in range(200, 1241, 8)] + [(1240, 1640)], fill=m)
    for k in range(3): d.line([(330 + 46 * k + 60 * math.sin(t / 30 * 1.3) * (k - .6), 1500 - t * (17 - 2 * k)) for t in range(31)], fill=(70, 74, 58), width=7, joint='curve')
    i = i.filter(ImageFilter.GaussianBlur(1.4)); h = Image.effect_noise((W, H), 22).convert('RGB'); Image.blend(i, h, .06).save(ten)
if len(sys.argv) < 2: hinh_khoi('mau/tranh3.png'); sys.exit()
tranh('mau/tranh1.png', 3, 0); hinh_khoi('mau/tranh3.png')
a = Image.open(sys.argv[1]).convert('RGB'); W, H = a.size   # x từ -3 tới 5 m, y từ -1,5 tới 6 m trên tấm phông ngoài cửa
b = a.crop((int(W * .124), int(H * .034), int(W * .513), int(H * .762))).resize((2400, 2250), Image.LANCZOS).filter(ImageFilter.GaussianBlur(3.5)); b = Image.merge('RGB', [c.point([min(255, int(255 * (v / 255) ** g * k)) for v in range(256)]) for c, g, k in zip(b.split(), (.62, .70, .84), (1, 1.02, .99))]); b.save('mau/ngoai.jpg', quality=92)
