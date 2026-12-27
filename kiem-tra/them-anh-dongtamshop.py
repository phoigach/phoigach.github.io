# Thêm ảnh mặt gạch cho các mã có trên bảng giá (Sheet MaGach) nhưng app chưa có ảnh, lấy ảnh từ dongtamshop.com.
# App vẫn tự hiện những mã này (ô màu trơn); chạy công cụ này để có ảnh thật cho 3D, thẻ gạch và bé bot gửi Zalo.
#   python kiem-tra/them-anh-dongtamshop.py              (mọi mã trên Sheet chưa có ảnh)
#   python kiem-tra/them-anh-dongtamshop.py 6060SNOW002  (chỉ vài mã)
# Rồi tăng BAN trong sw.js, chạy kiem-tra/truoc-khi-day.py, đẩy lên.
# Chỉ lấy ảnh nhìn thẳng mặt gạch: tên tệp có chữ FACE, hoặc ảnh có tỉ lệ đúng tỉ lệ viên gạch. Ảnh phối cảnh phòng thì bỏ qua (mã giữ ô màu).
import csv, io, json, os, re, sys, html, urllib.request
from PIL import Image, ImageStat

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(GOC)
try: sys.stdout.reconfigure(encoding='utf-8')
except Exception: pass
UA = {'User-Agent': 'phoigach'}
def tai(u, t=90): return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=t).read()

# Sheet MaGach để riêng tư thì tải về máy trước: mở trang MaGach > Tệp > Tải xuống > CSV, rồi thêm tên tệp đó vào lệnh. Đừng chép tệp này vào thư mục mã nguồn (có giá)
tep_csv = next((a for a in sys.argv[1:] if a.lower().endswith('.csv')), None)
if tep_csv: chu = open(tep_csv, encoding='utf-8-sig').read()
else:
    sheet = re.search(r"sheet: '([^']+)'", open('cau-hinh.js', encoding='utf-8').read()).group(1)
    try: chu = tai('https://docs.google.com/spreadsheets/d/%s/gviz/tq?tqx=out:csv&sheet=MaGach' % sheet).decode('utf-8')
    except Exception: sys.exit('Không đọc được Sheet MaGach (đang để riêng tư). Tải trang MaGach về dạng CSV rồi chạy: python kiem-tra/them-anh-dongtamshop.py "đường dẫn tệp.csv"')
    if not chu.startswith('"M'): sys.exit('Sheet MaGach đang để riêng tư. Tải trang MaGach về dạng CSV rồi thêm đường dẫn tệp vào lệnh.')
rows = list(csv.reader(io.StringIO(chu)))[1:]
G = json.load(open('gach.json', encoding='utf-8'))
co = {re.sub(r'-.*$', '', g['ma']) for g in G['gach']}
muon = set(a.upper() for a in sys.argv[1:] if a != tep_csv)
can = []
for r in rows:
    ma = (r[0] or '').strip(); goc = re.sub(r'-.*$', '', ma)
    if not ma or goc in co or (len(r) > 8 and 'x' in r[8].lower()) or (muon and goc not in muon): continue
    if not (r[2].strip().isdigit() and r[3].strip().isdigit()): continue
    can.append(r); co.add(goc)
print('Mã cần ảnh:', len(can))

# Danh sách sản phẩm dongtamshop (Store API)
sp, p = [], 1
while True:
    d = json.loads(tai('https://dongtamshop.com/wp-json/wc/store/v1/products?per_page=100&page=%d' % p))
    if not d: break
    sp += d; p += 1
def timSP(goc):
    for x in sp:
        if re.search(r'(?<![0-9])' + goc + r'(?![0-9])', html.unescape(x['name']).upper().replace(' ', '')): return x

gon = lambda s: (s or '').strip().replace(' ', '_')
def catVien(im):
    # bỏ viền trắng quanh viên gạch (ảnh sản phẩm đặt trên nền trắng); gạch trắng thì giữ nguyên
    g = im.convert('L').point(lambda v: 255 if v < 246 else 0); b = g.getbbox()
    if b and (b[2] - b[0]) * (b[3] - b[1]) > 0.3 * im.width * im.height: return im.crop(b)
    return im
them, bo = [], []
for r in can:
    ma, goc = r[0].strip(), re.sub(r'-.*$', '', r[0].strip()); rong, dai = int(r[2]), int(r[3]); tl = max(rong, dai) / min(rong, dai)
    x = timSP(goc)
    if not x: bo.append(goc + ' (không có trên dongtamshop)'); continue
    anh = None
    ds = sorted(x.get('images', []), key=lambda i: 0 if 'FACE' in i['src'].upper() else 1)
    for i in ds[:4]:
        try: im = Image.open(io.BytesIO(tai(i['src'], 60))).convert('RGB')
        except Exception: continue
        im = catVien(im); a = max(im.size) / min(im.size)
        if 'FACE' in i['src'].upper() or abs(a - tl) / tl < 0.08: anh = im; break
    if not anh: bo.append(goc + ' (chỉ có ảnh phối cảnh)'); continue
    if (anh.width > anh.height) != (rong > dai) and anh.width != anh.height: anh = anh.rotate(90, expand=True)  # ảnh đứng: ngang = rộng, cao = dài, như ảnh có sẵn của app
    anh.thumbnail((512, 512), Image.LANCZOS)
    tep = 'anh-gach/%s-f1-c.webp' % goc; anh.save(tep, 'WEBP', quality=86, method=6); nho = anh.copy(); nho.thumbnail((400, 400)); nho.save(tep.replace('anh-gach/', 'anh-gach/nho/'), 'WEBP', quality=80, method=6)
    rgb = [round(v) for v in ImageStat.Stat(anh.resize((64, 64))).mean[:3]]
    xuong = r[7].strip(); van = gon(r[6])
    them.append({'ma': ma, 'sap': '', 'rong': rong, 'dai': dai, 'xuong': xuong, 'mau': gon(r[5]), 'van': van, 'men': gon(r[4]),
                 'congNang': 'GẠCH_GỖ' if van == 'VÂN_GỖ' and dai / rong >= 4 else ('ỐP_TƯỜNG' if xuong == 'ceramic' else 'ỐP_LÁT'),
                 'tinhNang': '', 'anh': [tep], 'rgb': rgb, 'rung': 1, 'hop': [], 'vien': 0, 'phong': [], 'nguonAnh': 'dongtamshop'})
G['gach'] += them
if 'thieuAnh' in G: G['thieuAnh'] = [m for m in G['thieuAnh'] if re.sub(r'-.*$', '', m) not in {re.sub(r'-.*$', '', t['ma']) for t in them}]
json.dump(G, open('gach.json', 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, separators=(',', ':'))
print('Đã thêm ảnh:', len(them)); print('Chưa thêm được:', len(bo)); [print('  -', b) for b in bo]
