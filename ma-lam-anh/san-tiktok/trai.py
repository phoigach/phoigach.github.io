# trai.py <json> <rộng 360> <ra.png>: chiếu các khung ra toàn cảnh, đường nối tối ưu, trộn nhiều dải
import cv2,numpy as np,sys,json,os
J=json.load(open(sys.argv[1])); PW=int(sys.argv[2]); PH=PW//2; f,k1=J['f'],J['k1']; n=len(J['ids']); W,H=1080,1920
P=J.get('W',W); lo=(np.arange(PW)+.5)/PW*2*np.pi-np.pi; la=np.pi/2-(np.arange(PH)+.5)/PH*np.pi
def chieu(i,s=1):
    R=np.array(J['R'][i]); c=np.cos(la)[:,None]; D=np.stack([np.sin(lo)[None]*c,np.repeat(-np.sin(la)[:,None],PW,1),np.cos(lo)[None]*c],-1).astype(np.float32); v=D@R.astype(np.float32)
    z=v[...,2]; ok=z>.25; u=np.where(ok[...,None],v[...,:2]/np.maximum(z,.25)[...,None],9); r2=(u**2).sum(-1); r=np.sqrt(r2); t=r.copy()
    for _ in range(6): t=r/(1+k1*t*t)   # ngược hàm méo
    q=u*(t/np.maximum(r,1e-6))[...,None]*f
    p=f"/home/user/vid/{J['d']}s/{J['ids'][i]:04d}.jpg"; z2=2 if os.path.exists(p) else 1; im=cv2.imread(p if z2==2 else p.replace('s/','/')); h,w=im.shape[:2]; x,y=q[...,0]*z2+w/2,q[...,1]*z2+h/2; m=ok&(x>8)&(x<w-9)&(y>8)&(y<h-9)
    # mép khung mờ dần: khoảng cách tới mép, để chọn đường nối gần giữa khung
    g=np.minimum(np.minimum(x,w-x)/w,.5)
    return cv2.remap(im,x.astype(np.float32),y.astype(np.float32),cv2.INTER_LANCZOS4),m,g
yaws=[np.arctan2(np.array(r)[0,2],np.array(r)[2,2]) for r in J['R']]; od=np.argsort(yaws); G=[]
ims=[];ms=[]
# cân sáng theo chồng lấn ở ảnh nhỏ
best=np.zeros((PH,PW),np.float32)-1; idx=np.full((PH,PW),-1); 
for t,i in enumerate(od):
    a,m,g=chieu(i); ims.append(a); ms.append(m); w=np.where(m,g,-1); k=w>best; best[k]=w[k]; idx[k]=t
gain=np.ones((n,3)); s=8
for t in range(1,n):
    o=(ms[t]&ms[t-1])[::s,::s]
    if o.sum()>50: A=ims[t-1][::s,::s][o].astype(float); Bb=ims[t][::s,::s][o].astype(float); gain[t]=gain[t-1]*np.median((A+8)/(Bb+8),0)
gain/=np.exp(np.log(gain).mean(0))
# đường nối: cắt giữa hai khung liền nhau theo quy hoạch động
cho=idx.copy(); acc=None
co=(best>=0).astype(np.uint8)*255
seam=[None]*n; cur=ims[0].astype(np.float32)*gain[0].astype(np.float32); cm=ms[0].copy(); L=np.zeros((PH,PW),np.int16); L[~cm]=-1
for t in range(1,n):
    b=ims[t].astype(np.float32)*gain[t].astype(np.float32); o=cm&ms[t]; ys,xs=np.where(o)
    new=ms[t]&~cm
    if len(xs):
        x0,x1=xs.min(),xs.max()+1; e=np.abs(cur[:,x0:x1]-b[:,x0:x1]).sum(-1); e=cv2.GaussianBlur(e,(0,0),2)+ .3
        c0=.5*(yaws[od[t-1]]+yaws[od[t]]); cx=(c0+np.pi)/2/np.pi*PW-x0; e+= .0006*np.abs(np.arange(x1-x0)-cx)[None]*6
        e[~o[:,x0:x1]]=300; C=e.copy(); wd=C.shape[1]
        for y in range(1,PH): p=C[y-1]; q=np.minimum(p,np.minimum(np.r_[1e9,p[:-1]],np.r_[p[1:],1e9])); C[y]+=q
        path=np.zeros(PH,int); path[-1]=C[-1].argmin()
        for y in range(PH-2,-1,-1): a=max(0,path[y+1]-1); path[y]=a+C[y,a:path[y+1]+2].argmin()
        phai=np.arange(wd)[None]>path[:,None]; k=np.zeros_like(o); k[:,x0:x1]=phai; k&=ms[t]; new|=k&o
    cur[new]=b[new]; L[new]=t; cm|=ms[t]
# trộn nhiều dải theo nhãn
bl=cv2.detail_MultiBandBlender(0,5); bl.prepare((0,0,PW,PH))
for t in range(n):
    k=(L==t).astype(np.uint8)*255
    if k.any(): bl.feed(np.clip(ims[t]*gain[t],0,255).astype(np.int16),k,(0,0))
r,m=bl.blend(None,None); r=np.clip(r,0,255).astype(np.uint8); cv2.imwrite(sys.argv[3],np.dstack([r,(cm*255).astype(np.uint8)])); print('xong',sys.argv[3])
