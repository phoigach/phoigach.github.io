# Gói phần khác của mức 2, 3 so với mức Vừa thành tệp vá nhỏ: <mã>-va<mức>-{do,sang,phan}.webp + va-muc-1.json
import sys,os,json,re;sys.path.insert(0,'/root')
import numpy as np,cv2
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
D='/root/app/phong-360/';RA='/root/ra/'
doc=lambda f:np.asarray(Image.open(D+f+'.webp'))
def o_khac(a,b,ng):
    n=a.shape[1]//128;d=np.abs(a.astype(np.int16)-b.astype(np.int16)).max(-1)
    if a.shape[2]==4:
        p=lambda v:(v[...,:3].astype(np.float32)*(v[...,3:]/255.));d=np.maximum(np.abs(p(a)-p(b)).max(-1),np.abs(a[...,3].astype(np.int16)-b[...,3]))
    m=(d.reshape(64,n,128,n)>ng).sum((1,3))>3
    k,l,st,_=cv2.connectedComponentsWithStats(m.astype(np.uint8),connectivity=8);B=[[int(v) for v in s[:4]] for s in st[1:]]
    doi=1
    while doi:
        doi=0
        for i in range(len(B)):
            for j in range(i+1,len(B)):
                p,q=B[i],B[j];x0=min(p[0],q[0]);y0=min(p[1],q[1]);x1=max(p[0]+p[2],q[0]+q[2]);y1=max(p[1]+p[3],q[1]+q[3])
                if (x1-x0)*(y1-y0)<=1.15*(p[2]*p[3]+q[2]*q[3]):B[i]=[x0,y0,x1-x0,y1-y0];B.pop(j);doi=1;break
            if doi:break
    return B
def xep(B):   # mỗi ô chừa viền 1 ô quanh nó (chép ảnh liền kề) để nén không lem màu ô bên cạnh
    B=[[b[0],b[1],b[2]+2,b[3]+2] for b in B]
    B=sorted(B,key=lambda b:-b[3]);r=max(max(b[2] for b in B),int(np.ceil(sum(b[2]*b[3] for b in B)**.5*1.1)));x=y=h=0;O=[]
    for b in B:
        if x+b[2]>r:x=0;y+=h;h=0
        O.append([b[0],b[1],b[2]-2,b[3]-2,x+1,y+1]);x+=b[2];h=max(h,b[3])
    return r,y+h,O
def goi(ma):
    R={}
    for muc in(2,3):
        z=np.load(RA+f'{ma}-{muc}.npz');R[muc]={}
        for l,g,ng,q in(('do','do',5,90),('sang','sang2',3,86),('phan','phan2',4,84)):
            a=doc(ma+'-'+g);b=z[l];n=a.shape[1]//128;B=o_khac(a,b,ng)
            if not B:continue
            r,h,O=xep(B);im=np.zeros((h*n,r*n,a.shape[2]),np.uint8)
            for x,y,w,c,X,Y in O:im[(Y-1)*n:(Y+c+1)*n,(X-1)*n:(X+w+1)*n]=b[np.clip(np.arange((y-1)*n,(y+c+1)*n),0,b.shape[0]-1)].take(np.arange((x-1)*n,(x+w+1)*n)%b.shape[1],axis=1)
            if l=='do':im[im[...,3]==0]=0
            Image.fromarray(im).save(D+f'{ma}-va{muc}-{l}.webp',quality=q,method=6 if l!='do' else 5,alpha_quality=100 if l=='do' else 100);R[muc][l]={'r':r,'o':O}
    return R
G=json.load(open('/root/g.json'))  # số gương của từng mã
if __name__=='__main__':
    T=json.load(open('/root/va.json')) if os.path.exists('/root/va.json') else {}
    from multiprocessing import Pool
    ds=sys.argv[1:] or [l.strip() for l in open('/root/ds.txt')]
    with Pool(3) as p:
        for m,r in zip(ds,p.imap(goi,ds)):
            for muc in(2,3):
                n=G.get(m,0)
                if n:r[muc]['g']={'con':[] if m.startswith('khach') or (m.startswith('ngu') and muc==3) else list(range(n))}
                if os.path.exists(D+f'{m}-va{muc}-guong.webp'):r[muc]['g']['tep']=1
            T[m]={str(k):v for k,v in r.items()}
    json.dump(T,open('/root/va.json','w'));open(D+'va-muc-1.json','w').write(json.dumps(T,separators=(',',':'),sort_keys=True))
