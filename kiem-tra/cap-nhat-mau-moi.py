# Tự tìm mẫu gạch mới trên dongtamshop.com và thêm vào app. GitHub chạy tự động (.github/workflows/mau-moi.yml), cứ 3 ngày một lần.
#   python kiem-tra/cap-nhat-mau-moi.py            chạy nếu đã đủ 3 ngày từ lần trước
#   python kiem-tra/cap-nhat-mau-moi.py --ngay     chạy ngay
#   python kiem-tra/cap-nhat-mau-moi.py --thu 6060SNOW002 4040PONGOUR004   thử: coi các mã này như mẫu mới, không ghi gì vào app
# Nguyên tắc: chỉ THÊM, không xoá và không sửa mã đang có. Không tự đặt giá. Ảnh không chắc là mặt gạch thì để mã ở danh sách chờ.
# Web Đồng Tâm lỗi, đổi giao diện hoặc trả thiếu thì dừng, không ghi gì.
# Sổ theo dõi: kiem-tra/mau-moi.json { ngay, biet: mã đã xét, cho: mã chờ ảnh, them: mã đã tự thêm }
import datetime, html, importlib.util, io, json, os, re, sys, urllib.request
import numpy as np
from PIL import Image, ImageStat

try: sys.stdout.reconfigure(encoding='utf-8')
except Exception: pass
GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(GOC)
SO, SO_NGAY, NHIEU_QUA = 'kiem-tra/mau-moi.json', 3, 80
UA = {'User-Agent': 'Mozilla/5.0 (compatible; catalog-check)'}
_s = importlib.util.spec_from_file_location('lay_thong_so', 'kiem-tra/lay-thong-so.py'); TS = importlib.util.module_from_spec(_s); _s.loader.exec_module(TS)

def dung(chu): print(('::error::' if os.environ.get('GITHUB_ACTIONS') else '') + 'DỪNG, không đổi gì trong app: ' + chu); sys.exit(1)
def doc(f): return json.load(open(f, encoding='utf-8'))
def ghi(f, d, **k): open(f, 'w', encoding='utf-8', newline='\n').write(json.dumps(d, ensure_ascii=False, **k))
GON = dict(separators=(',', ':'))
def goc(ma):  # bỏ đuôi FP, H+: 60120LANGBIANG007FP-H+ -> 60120LANGBIANG007
    m = re.match(r'\d+[A-Z]{2,}\d{3}', ma.strip().upper()); return m[0] if m else re.sub(r'-.*$', '', ma.strip().upper())
MA = re.compile(r'(?<![0-9A-Z])D?(\d{3,6}[A-Z]{2,}\d{3})((?:-?FP)?(?:-?H\+?)?)(?![0-9A-Z])')
# Khổ gạch theo số đầu mã (mm). Khổ lạ thì để chờ, không đoán
KHO = {'100': (1000, 1000), '1020': (100, 200), '1530': (150, 300), '1560': (150, 600), '20120': (200, 1200), '2020': (200, 200), '2080': (200, 800), '2540': (250, 400), '3030': (300, 300),
       '3045': (300, 450), '3060': (300, 600), '4040': (400, 400), '4080': (400, 800), '6060': (600, 600), '60120': (600, 1200), '8080': (800, 800)}

def maCua(x):
    m = MA.findall(html.unescape(x['name']).upper().replace('\xa0', ' ')); return m[-1] if m else None
def khoa(x):  # tên để nhớ một sản phẩm: mã gạch, không có thì địa chỉ trang
    m = maCua(x); return m[0] if m else x['slug']
def tt(x, ten): return [html.unescape(t['name']) for a in x.get('attributes', []) if a['name'] == ten for t in a['terms']]

# ---- Chữ trên web -> nhãn của app (cùng bộ nhãn với Sheet MaGach)
def mau(l):
    c = (l[0] if l else '').lower()
    for k, v in [('nâu xám', 'NÂU_XÁM'), ('xám rêu', 'XÁM_RÊU'), ('nâu đỏ', 'ĐỎ_NÂU'), ('đỏ', 'ĐỎ_NÂU'), ('xanh dương', 'XANH_DƯƠNG'), ('xanh biển', 'XANH_DƯƠNG'), ('xanh lá', 'XANH_LÁ'), ('xanh rêu', 'XANH_LÁ')]:
        if c.startswith(k): return v
    for k in ['xám', 'kem', 'trắng', 'nâu', 'đen', 'xanh', 'vàng', 'cam', 'hồng', 'tím']:
        if c.startswith(k): return k.upper()
    return ''
def van(l):
    c = ' '.join(l).lower()
    for k, v in [('marble', 'VÂN_ĐÁ_MARBLE_CẨM_THẠCH'), ('cẩm thạch', 'VÂN_ĐÁ_MARBLE_CẨM_THẠCH'), ('travertine', 'VÂN_ĐÁ_TRAVERTINE'), ('terrazzo', 'VÂN_ĐÁ_TERRAZZO'), ('terazzo', 'VÂN_ĐÁ_TERRAZZO'),
                 ('crema', 'VÂN_ĐÁ_CREMA_MAFIL'), ('cararas', 'VÂN_ĐÁ_CARARAS'), ('onyx', 'VÂN_ĐÁ_ONYX'), ('đá cỏ', 'ĐÁ_CỎ'), ('đá sỏi', 'ĐÁ_SỎI'), ('vân gỗ', 'VÂN_GỖ'), ('vân cát', 'VÂN_CÁT'), ('vân mây', 'VÂN_MÂY'),
                 ('xi-măng', 'XI_MĂNG'), ('xi măng', 'XI_MĂNG'), ('mosaic', 'MOSAIC'), ('hoa lá', 'HOA_LÁ'), ('hình học', 'HÌNH_HỌC'), ('vải', 'VÂN_VẢI'), ('đá', 'VÂN_ĐÁ'), ('không hoa văn', 'KHÔNG_HOA_VĂN'), ('trơn', 'KHÔNG_HOA_VĂN')]:
        if k in c: return v
    return ''
def men(x, duoi):  # Yến chốt: đuôi FP là bóng
    c = ' '.join(tt(x, 'Bề mặt') + tt(x, 'Men')).lower()
    return 'BÓNG' if 'FP' in duoi or (('bóng' in c or 'full polish' in c) and 'mờ' not in c) else 'MỜ' if re.search('mờ|sần|nhám', c) else ''

# ---- Ảnh: chỉ nhận khi chắc là một mặt gạch của đúng mã
def tai(u): return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=90, context=TS.nguCanh()).read()
def catVien(im):  # bỏ viền trắng quanh viên gạch; gạch trắng thì giữ nguyên
    b = im.convert('L').point(lambda v: 255 if v < 246 else 0).getbbox()
    return im.crop(b) if b and (b[2] - b[0]) * (b[3] - b[1]) > 0.3 * im.width * im.height else im
def coRon(im):  # đường kẻ thẳng suốt ảnh = ảnh chụp sàn đã lát, không phải một viên
    a = np.asarray(im.convert('L').resize((480, 480), Image.BOX)).astype(float)
    for b in (a, a.T):
        for k in (1, 2, 3):
            d = (b[:, k:-k] - (b[:, :-2 * k] + b[:, 2 * k:]) / 2)[80:400, 24:-24]
            if max((d > .4).mean(0).max(), (d < -.4).mean(0).max()) > .9: return True
    return False
def xetAnh(x, ma, rong, dai):
    """Trả (ảnh, '') hoặc (None, lý do)."""
    if not x.get('images'): return None, 'web chưa có ảnh'
    src = x['images'][0]['src']; ten = src.split('/')[-1].upper(); ro = bool(re.search(r'FACE|-F\d', ten))
    if not re.search(re.escape(re.sub(r'^\d+', '', ma)) + r'(?!\d)', ten): return None, 'tên ảnh không ghi đúng mã'
    if re.search(r'PP|PHOI|PHỐI|-OP-', ten) or len(set(re.findall(r'\d{3,6}[A-Z]{2,}\d{3}', ten))) > 1: return None, 'ảnh đầu là ảnh phối'
    im = catVien(Image.open(io.BytesIO(tai(src))).convert('RGB')); tl = max(rong, dai) / min(rong, dai)
    if abs(max(im.size) / min(im.size) - tl) / tl > .05: return None, 'ảnh không đúng tỉ lệ viên gạch'
    if min(im.size) < 400: return None, 'ảnh quá nhỏ'
    if coRon(im): return None, 'ảnh có đường ron, không phải một viên'
    lech = np.asarray(im.resize((8, 8), Image.BOX)).astype(float).std(axis=(0, 1)).max()
    if lech > 18 and not ro: return None, 'không chắc là mặt gạch hay ảnh phòng'
    if (im.width > im.height) != (rong > dai) and rong != dai: im = im.rotate(90, expand=True)
    return im, ''

def lamGach(x, ma, duoi, thu):
    d = re.match(r'\d+', ma)[0]
    if d not in KHO: return None, 'khổ gạch lạ'
    rong, dai = KHO[d]
    loai = ' '.join(tt(x, 'Loại gạch') + [html.unescape(x['name'])]).lower()
    xuong = 'ceramic' if 'ceramic' in loai else 'porcelain' if 'porcelain' in loai else ''
    im, ly = xetAnh(x, ma, rong, dai)
    if im is None: return None, ly
    tep = 'anh-gach/%s-shop1-c.webp' % ma;  # tên riêng, không đè ảnh đang có
    net = tep.replace('anh-gach/', 'anh-gach-hd/')
    noi = '' if not thu else os.environ.get('RA', '.') + '/'
    for f, c, q in ((net, 1500, 82), (tep, 512, 86), (tep.replace('anh-gach/', 'anh-gach/nho/'), 400, 80)):
        a = im.copy(); a.thumbnail((c, c), Image.LANCZOS); os.makedirs(os.path.dirname(noi + f), exist_ok=True); a.save(noi + f, 'WEBP', quality=q, method=6)
    nho = im.resize((64, 64), Image.BOX); v = van(tt(x, 'Hoa văn')); qc = re.match(r'\s*(\d+)\s*v', ' '.join(tt(x, 'Số viên/thùng/m2')), re.I)
    khuan = 'kháng khuẩn' in (loai + ' '.join(tt(x, 'Men') + tt(x, 'Tính Năng'))).lower()
    return {'ma': ma + duoi, 'sap': '', 'rong': rong, 'dai': dai, 'xuong': xuong, 'mau': mau(tt(x, 'Màu sắc')), 'van': v, 'men': men(x, duoi),
            'congNang': 'GẠCH_GỖ' if v == 'VÂN_GỖ' and dai / rong >= 4 else 'ỐP_TƯỜNG' if xuong == 'ceramic' else 'ỐP_LÁT', 'tinhNang': 'KHÁNG_KHUẨN' if khuan else '',
            'anh': [tep], 'rgb': [round(c) for c in ImageStat.Stat(nho).mean[:3]], 'rung': round(min(30, ImageStat.Stat(nho.convert('L')).stddev[0]), 1),
            'hop': [], 'vien': int(qc[1]) if qc else 0, 'phong': [], 'hd': '1', 'nguonAnh': 'dongtamshop', 'shop': 1}, ''

def main():
    a = sys.argv[1:]; thu = {goc(m) for m in a[1:]} if a[:1] == ['--thu'] else None
    so = doc(SO); nay = datetime.date.today().isoformat()
    if thu is None and '--ngay' not in a and (datetime.date.today() - datetime.date.fromisoformat(so['ngay'])).days < SO_NGAY:
        print('Lần trước', so['ngay'], '- chưa đủ', SO_NGAY, 'ngày, bỏ qua.'); return
    try: sp = TS.taiHet(); ts = TS.tach(sp)
    except Exception as e: dung('không đọc được dongtamshop.com (%s: %s)' % (type(e).__name__, e))
    gach = sum(1 for x in sp if maCua(x))
    if len(sp) < .8 * so['soSP'] or gach < .8 * so['soGach']: dung('web trả thiếu: %d sản phẩm, %d mã gạch (lần trước %d, %d)' % (len(sp), gach, so['soSP'], so['soGach']))
    G, GUI, TSC = doc('gach.json'), doc('anh-gui.json'), doc('thong-so.json')
    co, biet = {goc(g['ma']) for g in G['gach'] + (doc('anh-phoi.json').get('them') or [])}, set(so['biet'])
    if thu: co -= thu; biet -= thu
    moi = {}
    for x in sp:
        if khoa(x) not in biet: moi.setdefault(khoa(x), x)
    if thu is None and len(moi) > NHIEU_QUA: dung('%d mẫu mới một lúc, nhiều bất thường, cần người xem' % len(moi))
    them, cho, khac = [], {}, []
    for k, x in moi.items():
        m = maCua(x)
        if not m:
            if re.search(r'\d{4}[A-Z]{2,}', html.unescape(x['name']).upper()): cho[k] = {'tu': so['cho'].get(k, {}).get('tu', nay), 'lyDo': 'mã viết kiểu lạ', 'trang': x['permalink']}
            else: khac.append(k)   # ngói, sơn, keo...: chỉ cập nhật thông số cho bé bot
            continue
        if m[0] in co: biet.add(k); continue
        try: g, ly = lamGach(x, m[0], m[1], thu)
        except Exception as e: g, ly = None, 'chưa tải được ảnh (%s)' % type(e).__name__
        if g: them.append(g); co.add(k); biet.add(k)
        else: cho[k] = {'tu': so['cho'].get(k, {}).get('tu', nay), 'lyDo': ly, 'trang': x['permalink']}
    biet |= set(khac)
    for g in them: print('THÊM ', g['ma'], g['rong'], 'x', g['dai'], g['mau'], g['van'], g['men'], g['vien'], 'viên/thùng')
    for k, c in cho.items(): print('CHỜ  ', k, '-', c['lyDo'])
    print('Tổng: %d sản phẩm trên web, thêm %d mẫu, chờ %d, sản phẩm khác %d' % (len(sp), len(them), len(cho), len(khac)))
    if thu is not None: return
    # Thông số: thêm và làm mới, mã web đã gỡ vẫn giữ
    tsMoi = {**TSC['ma'], **ts}; doi = bool(them) or tsMoi != TSC['ma']
    if tsMoi != TSC['ma']: TSC['ma'] = tsMoi
    TSC['ngay'] = nay; ghi('thong-so.json', TSC, **GON)
    if them:
        G['gach'] += them; ghi('gach.json', G, **GON)
        for g in them: GUI[g['ma']] = g['anh'][0].replace('anh-gach/', 'anh-gach-hd/')
        ghi('anh-gui.json', GUI, **GON)
    so.update(ngay=nay, soSP=len(sp), soGach=gach, biet=sorted(biet), cho=cho); so['them'] += [{'ma': g['ma'], 'ngay': nay} for g in them]
    ghi(SO, so, indent=0)
    if doi:  # app đổi thì tăng số bản để máy khách tải bản mới
        s = open('sw.js', encoding='utf-8', newline='').read(); s, n = re.subn(r"(var BAN = 'phoi-gach-)(\d+)'", lambda m: m[1] + str(int(m[2]) + 1) + "'", s)
        if n != 1: dung('không thấy số bản trong sw.js')
        open('sw.js', 'w', encoding='utf-8', newline='').write(s)
    r = os.environ.get('GITHUB_OUTPUT')
    if r: open(r, 'a', encoding='utf-8').write('chay=1\ndoi=%d\ntin=%s\n' % (doi, 'Tự thêm mẫu mới: ' + ', '.join(g['ma'] for g in them) if them else 'Tự kiểm tra mẫu mới: ' + ('cập nhật thông số' if doi else 'không có mẫu mới')))

if __name__ == '__main__':
    try: main()
    except Exception as e: import traceback; traceback.print_exc(); dung('%s: %s' % (type(e).__name__, e))
