# Ghép các mảng ảnh thật thành vòng 360°. python vong.py <rộng> <cấu hình>; ra vong-<tên>-<rộng>.png
import cv2,numpy as np,sys,importlib
PW=int(sys.argv[1]); CF=importlib.import_module(sys.argv[2]); S=PW/360; PH=PW//2; q=PW/4096
def nap(k): return cv2.imread(f'{k}-{PW}.png' if PW>4096 else f'{k}.png',cv2.IMREAD_UNCHANGED)
yaw=(np.arange(PW)+.5)/S-180; el=(PH/2-(np.arange(PH)+.5))/S
def dat(g):
    # g: ten,k nguồn, a,b (độ nguồn), d (độ đích trái), z ngang, vz = [(t,zoom đứng)], thua trái/phải
    src=nap(g['k']); src=CF.sua(g['k'],src,S,PH) if hasattr(CF,'sua') else src; a,b,zx=g['a'],g['b'],g['z']; L=abs(b-a)*zx; m0,m1=g.get('m',(3,3)); u=(yaw-g['d']+m0)%360-m0; ok=(u<L+m1); t=u/L; sx=a+(u/zx)*(1 if b>a else -1)
    vz=g.get('vz') or [(0,zx),(1,zx)]; zy=np.interp(t,[p[0] for p in vz],[p[1] for p in vz]); dy=np.interp(t,*zip(*g['dy'])) if 'dy' in g else 0*t
    my=(PH/2-((el[:,None]-dy[None])/zy[None])*S-.5).astype(np.float32); mx=np.repeat(((sx+180)*S-.5)[None],PH,0).astype(np.float32); mx[:,~ok]=-99
    o=cv2.remap(src,mx,my,cv2.INTER_CUBIC,borderValue=0); m=o[...,3]>250; m=cv2.erode(np.pad(m.astype(np.uint8),((0,0),(64,64)),mode='wrap'),np.ones((3,3),np.uint8),iterations=int(4*q),borderValue=0)[:,64:-64]>0
    for p in g.get('bo',[]):  # bỏ đa giác (độ nguồn)
        k=np.zeros(m.shape,np.uint8); pts=[]
        for x,y in p: tx=(x-a)*(1 if b>a else -1)*zx; i=g['d']+tx; pts.append([((i+180)%360)*S,PH/2-(y*np.interp(tx/L,[w[0] for w in vz],[w[1] for w in vz]))*S])
        cv2.fillPoly(k,[np.int32(pts)],1); m&=k==0
    return o[...,:3],m,u,L
def noi(ds):
    # nối lần lượt từ trái sang phải, đường nối theo quy hoạch động trong phần chồng; khép vòng ở cuối
    n=len(ds); D=[dat(g) for g in ds]; L=np.full((PH,PW),-1,np.int16)
    for i,(im,m,u,w) in enumerate(D):
        c=(u>=0)&(u<w); L[:,c]=np.where(m[:,c],i,L[:,c])
    for i,(im,m,u,w) in enumerate(D): L[(L<0)&m]=i
    for i in range(n):
        j=(i+1)%n; A,ma,ua,wa=D[i]; B,mb,ub,wb=D[j]; wr=ds[j].get('noi',2.6); r=int(wr*S); x0=int(((ds[j]['d']+180)%360)*S); xs=(np.arange(x0-r,x0+r))%PW
        a,b=A[:,xs].astype(np.float32),B[:,xs].astype(np.float32); o=ma[:,xs]&mb[:,xs]; e=cv2.GaussianBlur(np.abs(a-b).sum(-1),(0,0),1.5*q)+3; e[~o]=400; e+=np.abs(np.arange(2*r)-r)/r*6
        C=e.copy()
        for y in range(1,PH): p=C[y-1]; C[y]+=np.minimum(p,np.minimum(np.r_[1e9,p[:-1]],np.r_[p[1:],1e9]))
        path=np.zeros(PH,int); path[-1]=C[-1].argmin()
        for y in range(PH-2,-1,-1): s=max(0,path[y+1]-1); path[y]=s+C[y,s:path[y+1]+2].argmin()
        ph=np.arange(2*r)[None]>path[:,None]; lab=np.where(ph,np.where(mb[:,xs],j,np.where(ma[:,xs],i,-1)),np.where(ma[:,xs],i,np.where(mb[:,xs],j,-1))); L[:,xs]=lab
    ho=L<0
    # trộn nhiều dải, thêm lề vòng để khép kín
    P=256*max(1,int(q)); W2=PW+2*P; bl=cv2.detail_MultiBandBlender(0,5); bl.prepare((0,0,W2,PH)); wrap=lambda x:np.concatenate([x[:,-P:],x,x[:,:P]],1)
    for i in range(n):
        im,m,u,w=D[i]; im=dien(im,m); g=np.float32(ds[i].get('mau',(1,1,1))); k=wrap(((L==i)*255).astype(np.uint8)); bl.feed(np.clip(wrap(im)*g,0,255).astype(np.int16),k,(0,0))
    r,_=bl.blend(None,None); r=np.clip(r[:,P:P+PW],0,255).astype(np.uint8); return r,ho,L
def dien(im,m):  # chỗ trống lấy màu lân cận để mép trộn không bị đen
    a=im.astype(np.float32)*m[...,None]; w=m.astype(np.float32); Ls=[]
    while min(a.shape[:2])>8: Ls.append((a,w)); a=cv2.resize(a,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA); w=cv2.resize(w,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)
    r=a/np.maximum(w,1e-3)[...,None]
    for a,w in Ls[::-1]: r=cv2.resize(r,(a.shape[1],a.shape[0]),interpolation=cv2.INTER_LINEAR); k=np.clip(w*4,0,1)[...,None]; r=np.where(w[...,None]>1e-3,a/np.maximum(w,1e-3)[...,None],0)*k+r*(1-k)
    r[m]=im[m]; return np.clip(r,0,255).astype(np.uint8)
if __name__=='__main__':
    r,ho,L=noi(CF.SEG); cv2.imwrite(f'vong-{CF.TEN}-{PW}.png',np.dstack([r,(~ho*255).astype(np.uint8)])); np.save(f'nhan-{CF.TEN}-{PW}.npy',L)
