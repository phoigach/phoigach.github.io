# Đưa bản mới lên web, chỉ khi mọi kiểm tra đều đạt:
#   python kiem-tra/len-web.py thu   đưa lên nhánh thu: GitHub dùng thử app, chưa ai thấy bản mới
#   python kiem-tra/len-web.py       đưa lên nhánh thu, chờ GitHub kiểm tra xong, ĐẠT mới đưa lên main (web thật)
# Chỉ chạy lệnh thứ hai khi chủ app đã đồng ý. Phải commit trước khi chạy.
import json, subprocess, sys, time, urllib.request
try: sys.stdout.reconfigure(encoding='utf-8')
except Exception: pass
KHO = 'phoigach/phoigach.github.io'

def git(*a):
    r = subprocess.run(['git', *a], capture_output=True, text=True, encoding='utf-8')
    if r.returncode: sys.exit('git ' + ' '.join(a) + ':\n' + r.stderr)
    return r.stdout.strip()

if git('status', '--porcelain'): sys.exit('Còn tệp sửa mà chưa commit.')
noi = next((l.split()[0] for l in git('remote', '-v').splitlines() if KHO in l), None)
if not noi: sys.exit('Thư mục này chưa nối với ' + KHO)
git('fetch', noi, 'main')
if git('rev-list', '--count', 'HEAD..FETCH_HEAD') != '0': sys.exit('Web vừa có bản khác. Kéo main về, ghép vào rồi chạy lại.')
if subprocess.run([sys.executable, 'kiem-tra/truoc-khi-day.py']).returncode or subprocess.run(['node', 'kiem-tra/du-lieu.js']).returncode: sys.exit('CHƯA ĐẠT, chưa đưa lên.')

ma = git('rev-parse', 'HEAD')
git('push', '--force', noi, 'HEAD:refs/heads/thu')
print('Đã lên nhánh thu. GitHub đang dùng thử app, khoảng 2 đến 4 phút…')
for _ in range(40):
    time.sleep(20)
    try: ds = json.load(urllib.request.urlopen(f'https://api.github.com/repos/{KHO}/actions/runs?head_sha={ma}&branch=thu', timeout=20))['workflow_runs']
    except Exception: continue
    k = next((x for x in ds if x['name'] == 'Kiểm tra app' and x['status'] == 'completed'), None)
    if not k: continue
    if k['conclusion'] != 'success': sys.exit('CHƯA ĐẠT, web giữ nguyên bản cũ. Xem lỗi: ' + k['html_url'])
    print('GitHub kiểm tra: ĐẠT.')
    if 'thu' in sys.argv[1:]: sys.exit(0)
    git('push', noi, 'HEAD:main'); print('Đã đưa lên web. Khoảng 1 đến 3 phút nữa web đổi.'); sys.exit(0)
sys.exit('Chờ quá 13 phút chưa có kết quả, web giữ nguyên bản cũ. Xem: https://github.com/' + KHO + '/actions')
