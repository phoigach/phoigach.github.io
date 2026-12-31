import sys
from playwright.sync_api import sync_playwright
m,ten,w,h=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-angle=d3d11','--ignore-gpu-blocklist']); g=b.new_page(viewport={'width':390,'height':844} if h>w else {'width':1280,'height':720}); g.goto('http://127.0.0.1:8791/xay-mt.html?chup=1#'+m,wait_until='commit'); g.wait_for_function('window.XAY',timeout=40000)
    g.add_script_tag(url='quay.js'); print(g.evaluate('a=>quay(...a)',[ten,w,h])); b.close()
