# Ghi thẻ nạp trước vào các trang xem/<phòng>-<phong cách>.html: trình duyệt tải 3 ảnh phòng và danh mục gạch ngay, không chờ tải xong mã.
# Đổi tên ảnh phòng trong xem-360.js thì chạy lại: python kiem-tra/nap-truoc.py  (thêm --xem để chỉ kiểm tra, sai thì báo lỗi)
import re, json, sys, os, subprocess
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
js = open('xem-360.js', encoding='utf-8').read()
def bang(ten): return json.loads(re.search(r'var ' + ten + r' = (\{.*?\});', js).group(1).replace("'", '"'))
DOI, DO, NET = bang('DOI_TEP_360'), bang('DO_MOI_360'), bang('NET_360'); sai = 0; dem = 0
for f in subprocess.run(['git', 'ls-files', 'xem'], capture_output=True, text=True).stdout.split():
    m = re.fullmatch(r'xem/(khach|ngu|bep|tam)-([a-z]+)\.html', f)
    if not m: continue
    t = open(f, encoding='utf-8', newline='').read() if os.path.exists(f) else subprocess.run(['git', 'show', 'HEAD:' + f], capture_output=True).stdout.decode('utf-8')
    ma = m[1] + '-' + m[2] + '360'; ma = DOI.get(ma, ma); g = 'phong-360/' + ma + '-'
    anh = [g + 'sang.webp', g + ('phan2-nho.webp' if NET.get(ma, 0) & 1 else 'phan.webp'), g + ('do%d' % (DO[ma] + 1) if ma in DO else 'do') + '-nho.webp']
    # mã trước, ảnh sau: có mã sớm thì ảnh mặt gạch được gọi sớm, tải song song với ảnh phòng
    the = ''.join('<link rel="preload" as="script" href="%s" fetchpriority="high">' % a for a in ('ve-phong.js', 'dai-vien.js', 'xem-360.js')) + '<link rel="preload" as="style" href="bo-chon.css" fetchpriority="high">' + ''.join('<link rel="preload" as="image" href="%s">' % a for a in anh) + '<link rel="preload" as="fetch" href="gach.json" crossorigin><link rel="preload" as="fetch" href="anh-phoi.json" crossorigin>'
    moi = re.sub(r'<!--nap-->.*?<!--/nap-->\n', '', t, flags=re.S); assert moi.count('<link rel="stylesheet" href="bo-chon.css">') == 1, f
    moi = moi.replace('<base href="../">\n', '<base href="../">\n<!--nap-->' + the + '<!--/nap-->\n', 1); assert '<!--nap-->' in moi, f
    dem += 1
    if moi != t:
        sai += 1
        if '--xem' not in sys.argv: os.makedirs('xem', exist_ok=True); open(f, 'w', encoding='utf-8', newline='').write(moi)
print(dem, 'trang,', sai, 'trang', 'chưa đúng' if '--xem' in sys.argv else 'đã sửa'); sys.exit(1 if sai and '--xem' in sys.argv else 0)
