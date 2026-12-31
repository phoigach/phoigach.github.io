
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-angle=d3d11','--ignore-gpu-blocklist'])
    for m in sys.argv[1:]:
        c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=1.5,has_touch=True,is_mobile=True); g=c.new_page(); loi=[]; g.on('pageerror',lambda e:loi.append(str(e)[:150]))
        g.goto('http://127.0.0.1:8791/xay-mt.html#'+m,wait_until='commit'); g.wait_for_function('window.XAY',timeout=40000); r=[]
        for i,f in enumerate((0,.3,.6,.85,1)):
            g.evaluate('f=>scrollTo(0,f*(document.querySelector("#duong").offsetHeight-innerHeight))',f); g.wait_for_timeout(1300); r.append((g.evaluate("(document.querySelector('.loi-bao.hien')||{innerText:''}).innerText.split('\\n').slice(0,3).join('|')")))
            g.screenshot(path=f'ra/dt-{m}-{i}.png')
        print(m,r,loi,flush=True); c.close()
    b.close()
