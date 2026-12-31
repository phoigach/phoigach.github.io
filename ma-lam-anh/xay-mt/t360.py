
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-angle=d3d11','--ignore-gpu-blocklist'])
    for m in sys.argv[1:]:
        g=b.new_page(viewport={'width':1000,'height':640}); loi=[]; g.on('pageerror',lambda e:loi.append(str(e)[:150]))
        g.goto('http://127.0.0.1:8791/xay-mt.html#'+m,wait_until='commit'); g.wait_for_function('window.XAY',timeout=40000); g.evaluate('scrollTo(0,99999)'); g.wait_for_timeout(1500); g.click('#vao')
        try: g.wait_for_function('window.Xem360&&Xem360.dang()',timeout=20000); g.wait_for_timeout(3500); k='mo'
        except Exception: k='HONG '+g.inner_text('#noi')
        g.screenshot(path=f'ra/t360-{m}.jpg',type='jpeg'); print(m,k,loi,flush=True); g.close()
    b.close()
