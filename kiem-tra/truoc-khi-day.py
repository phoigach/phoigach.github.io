# Kiểm tra nhanh trước mỗi lần đẩy lên web (chạy trên laptop, không cần cài thêm gì):
#   python kiem-tra/truoc-khi-day.py
# Báo "ĐẠT" thì mới đẩy. Kiểm tra: cú pháp mọi tệp .js (bằng Chrome/Edge chạy ẩn), các tệp .json đọc được,
# số bản trong sw.js đã tăng so với web, đủ tệp trong danh sách lưu của sw.js, xuống dòng kiểu LF,
# không còn tệp thử, không lộ số điện thoại riêng.
import glob, json, os, re, subprocess, sys, tempfile, urllib.request, http.server, threading, functools

try: sys.stdout.reconfigure(encoding='utf-8')
except Exception: pass
GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(GOC)
loi, ok = [], []

# 1. JSON đọc được
for f in glob.glob('*.json'):
    try: json.load(open(f, encoding='utf-8'))
    except Exception as e: loi.append(f'{f}: không đọc được JSON ({e})')
ok.append('các tệp .json đọc được')
# Thông số kỹ thuật chép từ dongtamshop.com: quá 35 ngày thì nhắc chạy lại công cụ lấy thông số
import datetime
try:
    ngay = datetime.date.fromisoformat(json.load(open('thong-so.json', encoding='utf-8'))['ngay'])
    cu = (datetime.date.today() - ngay).days
    ok.append(f'thông số kỹ thuật lấy ngày {ngay:%d/%m/%Y}' + (f'  ⚠ đã {cu} ngày, nên chạy lại: python kiem-tra/lay-thong-so.py' if cu > 35 else ''))
except Exception as e: loi.append(f'thong-so.json: thiếu ngày lấy dữ liệu ({e})')

# 2. sw.js: số bản và danh sách tệp
sw = open('sw.js', encoding='utf-8').read()
ban = int(re.search(r"phoi-gach-(\d+)'", sw).group(1))
try:
    web = urllib.request.urlopen('https://phoigach.github.io/sw.js?x=' + str(os.getpid()), timeout=15).read().decode('utf-8')
    ban_web = int(re.search(r"phoi-gach-(\d+)'", web).group(1))
    if ban <= ban_web: loi.append(f'sw.js: số bản {ban} chưa lớn hơn bản trên web {ban_web}, khách sẽ giữ tệp cũ')
    else: ok.append(f'số bản {ban} > bản trên web {ban_web}')
except Exception as e: ok.append(f'(không hỏi được web để so số bản: {e})')
tep = re.findall(r"'([^']+)'", re.search(r'var TEP = \[(.*?)\];', sw, re.S).group(1))
for t in tep:
    if t != './' and not os.path.exists(t): loi.append(f'sw.js liệt kê {t} nhưng không có tệp này')

# 3. Xuống dòng LF, tệp thử, số điện thoại riêng
for f in glob.glob('*.js') + glob.glob('*.html') + glob.glob('*.css'):
    b = open(f, 'rb').read()
    if b'\r\n' in b: loi.append(f'{f}: có xuống dòng kiểu Windows (CRLF)')
    if re.search(rb'0942\.?535\.?649|942535649', b): loi.append(f'{f}: có số điện thoại riêng của Yến')
for f in ['_ton_thu.json']:
    if os.path.exists(f): loi.append(f'còn tệp thử {f}, xoá trước khi đẩy')

# 4. Cú pháp JS: mở một trang ẩn trong Chrome/Edge, dịch thử từng tệp
js = sorted(glob.glob('*.js'))
trinh = next((p for p in [r'C:\Program Files\Google\Chrome\Application\chrome.exe', r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe', r'C:\Program Files\Microsoft\Edge\Application\msedge.exe', '/usr/bin/google-chrome', '/usr/bin/chromium'] if os.path.exists(p)), None)
if not trinh: loi.append('không tìm thấy Chrome hay Edge để kiểm tra cú pháp')
else:
    trang = '<!doctype html><meta charset=utf-8><pre id=o></pre><script>var o=[];var ds=' + json.dumps(js) + ';Promise.all(ds.map(function(f){return fetch(f).then(function(r){return r.text()}).then(function(t){try{new Function(t)}catch(e){o.push(f+": "+e.message)}})})).then(function(){document.getElementById("o").textContent="KQ:"+JSON.stringify(o)})</script>'
    open('_kt.html', 'w', encoding='utf-8').write(trang)
    class Im(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    may = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Im, directory=GOC))
    threading.Thread(target=may.serve_forever, daemon=True).start()
    try:
        ra = subprocess.run([trinh, '--headless=new', '--disable-gpu', '--virtual-time-budget=8000', '--user-data-dir=' + tempfile.mkdtemp(), '--dump-dom', f'http://127.0.0.1:{may.server_address[1]}/_kt.html'], capture_output=True, text=True, encoding='utf-8', timeout=90).stdout
        m = re.search(r'KQ:(\[.*?\])', ra)
        if not m: loi.append('chưa đọc được kết quả kiểm tra cú pháp JS')
        else:
            for x in json.loads(m.group(1).replace('&quot;', '"')): loi.append('lỗi cú pháp ' + x)
            ok.append(f'cú pháp {len(js)} tệp .js')
    finally:
        may.shutdown(); os.remove('_kt.html')

for x in ok: print('  ✓', x)
for x in loi: print('  ✗', x)
print('ĐẠT, đẩy được.' if not loi else f'CHƯA ĐẠT: {len(loi)} lỗi, sửa rồi chạy lại.')
sys.exit(1 if loi else 0)
