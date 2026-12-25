# Tải cây, chậu, bầu trời CC0 của Poly Haven vào /tmp/ph. Máy cloud cần mở mạng api.polyhaven.com và dl.polyhaven.org
import json,sys,os,urllib.request as u,concurrent.futures as cf
H={'User-Agent':'asset-fetch'}
def get(url): return u.urlopen(u.Request(url,headers=H),timeout=120).read()
def tai(a,res):
    f=json.loads(get('https://api.polyhaven.com/files/'+a)); b=f['blend'][res]['blend']; L=[(b['url'],f'{a}/{a}.blend')]+[(v['url'],f'{a}/{k}') for k,v in b.get('include',{}).items()]
    t=0
    for x,p in L:
        q='/tmp/ph/'+p; os.makedirs(os.path.dirname(q),exist_ok=True)
        if not os.path.exists(q): open(q,'wb').write(get(x))
        t+=os.path.getsize(q)
    return a,round(t/1e6)
def hdr(a,res):
    f=json.loads(get('https://api.polyhaven.com/files/'+a)); q=f'/tmp/ph/{a}.hdr'
    if not os.path.exists(q): open(q,'wb').write(get(f['hdri'][res]['hdr']['url']))
    return a,round(os.path.getsize(q)/1e6)
A='jacaranda_tree island_tree_01 island_tree_02 island_tree_03 tree_small_02 pachira_aquatica_01 calathea_orbifolia_01 fern_02 anthurium_botany_01 shrub_01 shrub_02 shrub_03 shrub_04 periwinkle_plant potted_plant_01 potted_plant_02 potted_plant_04 shrub_sorrel_01 grass_bermuda_01 searsia_lucida'.split()
with cf.ThreadPoolExecutor(8) as e:
    J=[e.submit(tai,a,'2k') for a in A]+[e.submit(hdr,h,'4k') for h in('kloofendal_48d_partly_cloudy_puresky','kloofendal_38d_partly_cloudy_puresky')]
    for j in cf.as_completed(J):
        try: print(*j.result(),flush=True)
        except Exception as x: print('LOI',repr(x)[:200])
