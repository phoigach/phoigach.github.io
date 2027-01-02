# Làm van-gach.json: đặc điểm vân và màu của từng mặt gạch, để gach-nhan.js nhận mã từ ảnh chụp.
#   python kiem-tra/van-gach.py            làm lại hết
#   python kiem-tra/van-gach.py --thieu    chỉ làm thêm mã mới, bỏ mã không còn
# Cần Pillow, numpy. Ảnh không có trên máy thì lấy từ web. Cách tính phải giống hàm dacDiem trong gach-nhan.js.
import base64, concurrent.futures as cf, io, json, os, sys, urllib.parse, urllib.request
import numpy as np
from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
N, TEP = 16, 'van-gach.json'
doc = lambda f: json.load(open(f, encoding='utf-8'))

def phang(Y):
    n = Y.shape[0]; u = (np.arange(n) + .5) / n * 2 - 1; U, V = np.meshgrid(u, u)
    A = np.stack([np.ones_like(U), U, V, U * U, U * V, V * V], -1).reshape(-1, 6); L = np.log(np.maximum(Y, 4)).ravel()
    return (L - A @ np.linalg.lstsq(A, L, rcond=None)[0]).reshape(n, n)

def mat(a):
    kho = os.environ.get('KHO_ANH', '.') + '/' + a
    b = open(kho, 'rb').read() if os.path.exists(kho) else urllib.request.urlopen('https://phoigach.github.io/' + urllib.parse.quote(a), timeout=30).read()
    im = Image.open(io.BytesIO(b)).convert('RGB')
    if im.width > im.height * 1.02: im = im.rotate(90, expand=True)
    w, h = im.size; im = im.crop((round(w * .06), round(h * .06), round(w * .94), round(h * .94))); sang = [.2126, .7152, .0722]
    o = np.asarray(im.resize((N, N), Image.BOX), float); L = phang(o @ sang); s = L.std(); d = (L - L.mean()) / (s + 1e-6)
    b = phang(np.asarray(im.resize((96, 96), Image.BOX), float) @ sang); t = []
    for k in (1, 2, 4, 8):
        x = b.reshape(96 // k, k, 96 // k, k).mean((1, 3)); t += [np.abs(np.diff(x, axis=0)).mean(), np.abs(np.diff(x, axis=1)).mean()]
    t = np.log(np.array(t) + .004)
    r = np.concatenate([d.ravel() * 32 + 128, [s * 800], (t + 6) / 6 * 255, o.mean((0, 1))])
    return np.clip(np.round(r), 0, 255).astype('uint8').tobytes()

gach = doc('gach.json')['gach'] + (doc('anh-phoi.json').get('them') or [])
cu = doc(TEP)['ma'] if '--thieu' in sys.argv and os.path.exists(TEP) else {}
can = [(g['ma'], a) for g in gach if g['ma'] not in cu for a in g.get('anh') or []]
with cf.ThreadPoolExecutor(8) as x: ra = list(x.map(lambda c: mat(c[1]), can))
moi = {}
for (ma, _), b in zip(can, ra): moi[ma] = moi.get(ma, b'') + b
ma = {g['ma']: cu.get(g['ma']) or base64.b64encode(moi[g['ma']]).decode() for g in gach if g['ma'] in cu or g['ma'] in moi}
open(TEP, 'w', encoding='utf-8', newline='\n').write(json.dumps({'ma': ma}, ensure_ascii=False, separators=(',', ':')) + '\n')
print(f'{TEP}: {len(ma)} mã, làm mới {len(moi)} mã, {os.path.getsize(TEP) // 1024} KB')
