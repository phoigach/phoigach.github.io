# Lấy thông số kỹ thuật các mã trên dongtamshop.com thành thong-so.json cho bé trợ lý.
# Chạy lại khi web Đồng Tâm thêm mã mới:  python kiem-tra/lay-thong-so.py   (rồi tăng BAN trong sw.js, đẩy lên)
# dongtamshop không cho trang khác gọi thẳng (CORS) nên phải chép sẵn về đây.
import json, re, html, urllib.request, datetime, os, ssl

_NC = []
def nguCanh():
    # dongtamshop.com gửi thiếu chứng chỉ trung gian: Windows tự bù, máy GitHub (Linux) thì không. Tải chứng chỉ đó theo địa chỉ ghi trong chứng chỉ của web.
    # Vẫn kiểm tra đủ tới chứng chỉ gốc của máy (tắt PARTIAL_CHAIN), nên chứng chỉ giả không lọt qua được.
    if not _NC:
        c = ssl.create_default_context(); c.verify_flags &= ~ssl.VERIFY_X509_PARTIAL_CHAIN
        try:
            la = ssl.PEM_cert_to_DER_cert(ssl.get_server_certificate(('dongtamshop.com', 443), timeout=30))
            u = re.search(rb'http://[\w./-]+?\.(?:crt|cer|der)', la)
            if u: c.load_verify_locations(cadata=urllib.request.urlopen(u[0].decode(), timeout=30).read())
        except Exception as e: print('Không lấy được chứng chỉ trung gian:', e)
        _NC.append(c)
    return _NC[0]

def tai(p):  # một trang sản phẩm
    u = 'https://dongtamshop.com/wp-json/wc/store/v1/products?per_page=100&page=%d' % p
    return json.load(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (compatible; catalog-check)'}), timeout=90, context=nguCanh()))

def chu(h): return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', h or ''))).strip()

# Thuộc tính cần giữ (tên trên web -> tên ngắn bé đọc)
GIU = ['Loại gạch', 'Kích thước', 'Độ dày', 'Bề mặt', 'Men', 'Màu sắc', 'Hoa văn', 'Tính Năng', 'Công năng', 'Không Gian', 'Số viên/thùng/m2', 'Số face', 'Độ Hút Nước', 'Bộ Sưu Tập', 'Loại ngói', 'Khối lượng', 'Màu Ngói']
# Câu trong bài viết có thông số (độ dày, hút nước, tiêu chuẩn, chịu lực...)
KT = re.compile(r'độ dày|dày \d|hút nước|thấm nước|TCVN|QCVN|ISO|uốn gãy|chống trượt|R1[0-3]\b|kháng khuẩn|xương|PEI|mài mòn', re.I)

def taiHet():
    ds, p = [], 1
    while True:
        d = tai(p)
        if not d: return ds
        ds += d; p += 1

def tach(ds):  # danh sách sản phẩm -> { mã: thông số }
    ra = {}
    for x in ds:
        ten = chu(x['name'])
        m = re.findall(r'\b(\d{3,6}[A-Z][A-Z0-9\-]*\d)\b', ten.upper().replace(' ', ' '))
        ma = (m[-1] if m else ten.split()[-1].upper())
        a = []
        for t in x.get('attributes', []):
            if t['name'] in GIU and t['terms']: a.append([t['name'].replace('Số viên/thùng/m2', 'Quy cách').replace('Tính Năng', 'Tính năng').replace('Không Gian', 'Không gian').replace('Bộ Sưu Tập', 'Bộ sưu tập').replace('Độ Hút Nước', 'Độ hút nước').replace('Màu Ngói', 'Màu ngói'), ', '.join(chu(z['name']) for z in t['terms'])])
        mo = chu(x.get('description'))
        cau = []
        for c in re.split(r'(?<=[.!;])\s+|\s[-–•+]\s', mo):
            c = c.strip(' -–•+')
            if 15 < len(c) < 260 and KT.search(c) and c not in cau and not re.search(r'trải keo|bay răng cưa|lớp keo|phối cảnh|map gạch|phối toàn|hình ảnh', c, re.I): cau.append(c)
        phoi = re.search(r'phối với mẫu\s*:?\s*([0-9A-Z\- ]{8,})', mo)
        hop = re.search(r'Phù hợp cho:?\s*([^.]{5,160})', mo)
        ra[ma] = {k: v for k, v in {
            't': ten, 'u': x['permalink'].replace('https://dongtamshop.com/san-pham/', ''), 'a': a,
            'kt': cau[:4], 'phoi': phoi and re.findall(r'\d{3,6}[A-Z]+\d+', phoi.group(1)), 'hop': hop and hop.group(1).strip()
        }.items() if v}
    return ra

def ghi(ra, ngay=None):
    f = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'thong-so.json')
    json.dump({'ngay': ngay or datetime.date.today().isoformat(), 'nguon': 'dongtamshop.com', 'ma': ra}, open(f, 'w', encoding='utf-8', newline=''), ensure_ascii=False, separators=(',', ':'))
    print(len(ra), 'mã ->', f, os.path.getsize(f) // 1024, 'KB')

if __name__ == '__main__': ghi(tach(taiHet()))
