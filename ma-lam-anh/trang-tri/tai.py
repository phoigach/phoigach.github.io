import json,urllib.request,os,sys
from concurrent.futures import ThreadPoolExecutor as T
def lay(u): return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'curl/8'}),timeout=60).read()
def ghi(u,f):
    os.makedirs(os.path.dirname(f),exist_ok=True)
    if not os.path.exists(f): d=lay(u);open(f,'wb').write(d)
def mau(a):
    try:
        d=json.loads(lay('https://api.polyhaven.com/files/'+a))
        if 'gltf' not in d: return a+' khong gltf'
        g=d['gltf']['2k']['gltf'];r=f'mau/{a}/';ghi(g['url'],r+a+'.gltf')
        for k,v in g['include'].items(): ghi(v['url'],r+k)
        return a+' ok'
    except Exception as e: return a+' '+repr(e)
with T(8) as p: print(*p.map(mau,sys.argv[1:]),sep='\n')
