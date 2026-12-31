import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-angle=d3d11','--ignore-gpu-blocklist'])
    for m in sys.argv[1:]:
        m,_,dg=m.partition(':'); doc=dg=='d'
        g=b.new_page(viewport={'width':390,'height':844} if doc else {'width':1280,'height':800}); loi=[]; g.on('pageerror',lambda e:loi.append(str(e)[:200])); g.goto(f'http://127.0.0.1:8791/xay-mt.html?chup=1#{m}',wait_until='commit')
        try: g.wait_for_function('window.XAY',timeout=20000)
        except Exception: print(m,'TREO',g.inner_text('#cho'),loi); g.close(); continue
        g.evaluate("""async(n)=>{for(var k of [0,.5,1,1.5,2.5,4]){XAY.ve(k);var b=await new Promise(o=>XAY.cv.toBlob(o,'image/jpeg',.9));await fetch('/luu/'+n+'-'+k+'.jpg',{method:'POST',body:b})}}""",'n-'+m+dg); print(m+dg,'ok',loi); g.close()
    b.close()
