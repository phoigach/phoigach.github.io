import sys,os,json,time
sys.path.insert(0,'/root')
import numpy as np,cv2,torch,onnxruntime as ort
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
from muc import P
torch.set_num_threads(1);cv2.setNumThreads(1)
D='/root/app/phong-360/';RA='/root/ra/';os.makedirs(RA,exist_ok=True)
G={'khach':([5.6,2.8,5.6],[3.15,1.45,3.0]),'ngu':([4.6,2.8,5.6],[2.7,1.45,3.5]),'bep':([4.2,2.7,3.9],[2.75,1.45,2.45]),'tam':([2.8,2.6,3.2],[1.5,1.45,2.0]),'wc':([1.4,2.6,2.2],[.84,1.42,1.93]),'vs':([1.84,2.6,2.95],[1.17,1.28,2.6])}
TR={'khach':'khach-trong360','ngu':'ngu-trong360','bep':'bep-trong360','tam':'tam-trong360','wc':'wc-gotrong360b','vs':'wc-gotrong360b'}
so=ort.SessionOptions();so.enable_cpu_mem_arena=False;so.enable_mem_pattern=False;so.intra_op_num_threads=1
enc=ort.InferenceSession('/root/ai/enc.onnx',so);dec=ort.InferenceSession('/root/ai/dec.onnx',so)
lama=torch.jit.load('/root/ai/lama.pt',map_location='cpu').eval()
doc=lambda f:np.asarray(Image.open(D+f+'.webp'))
W,H=6144,3072
def cat(a,x0,y0,x1,y1): return a[y0:y1].take(np.arange(x0,x1)%a.shape[1],axis=1)
def dat(a,x0,y0,b): a[y0:y0+b.shape[0],np.arange(x0,x0+b.shape[1])%a.shape[1]]=b
NEN=np.array([205,204,202],np.float32)
def ghep(c): a=c[...,3:4]/255.;return c[...,:3]*a+NEN*(1-a)
def khung(b,k,mi):
    x0,y0,x1,y1=[b[0]*W,b[1]*H,b[2]*W,b[3]*H];cx,cy=(x0+x1)/2,(y0+y1)/2;s=max((x1-x0),(y1-y0))*k;s=max(s,mi);s=int(s/8)*8
    X=int(cx-s/2);Y=int(np.clip(cy-s/2,0,H-s));return X,Y,X+s,Y+s
def sam(do,b,ma=''):
    f='/root/sam/%s-%s.npz'%(ma,'_'.join(map(str,b)))
    if ma and os.path.exists(f):z=np.load(f);return int(z['X']),int(z['Y']),z['m']
    X,Y,m=sam0(do,b)
    if ma:os.makedirs('/root/sam',exist_ok=True);np.savez_compressed(f,X=X,Y=Y,m=m)
    return X,Y,m
def sam0(do,b):
    X,Y,X1,Y1=khung(b,2.2,320);c=ghep(cat(do,X,Y,X1,Y1).astype(np.float32));s=X1-X;im=cv2.resize(c,(1024,1024),interpolation=cv2.INTER_AREA if s>1024 else cv2.INTER_CUBIC)
    x=((im-[123.675,116.28,103.53])/[58.395,57.12,57.375]).transpose(2,0,1)[None].astype(np.float32)
    e=enc.run(None,{'x':x})[0];k=1024/s;bx=np.array([[[b[0]*W-X,b[1]*H-Y],[b[2]*W-X,b[3]*H-Y]]],np.float32)*k
    _,q,m=dec.run(None,{'image_embeddings':e,'point_coords':bx,'point_labels':np.array([[2,3]],np.float32),'mask_input':np.zeros((1,1,256,256),np.float32),'has_mask_input':np.zeros(1,np.float32),'orig_im_size':np.array([1024,1024],np.float32)})
    m=cv2.GaussianBlur(cv2.resize(m[0,0],(s,s),interpolation=cv2.INTER_CUBIC),(0,0),max(.8,s/500))>0
    M=np.zeros((s,s),bool);M[max(0,int(b[1]*H-Y)-4):int(b[3]*H-Y)+4,max(0,int(b[0]*W-X)-4):int(b[2]*W-X)+4]=1
    return X,Y,m&M
def vaLama(do,X,Y,X1,Y1,m,giuA=False):
    c=cat(do,X,Y,X1,Y1).astype(np.float32);s=X1-X;t=min(s,768)//8*8
    im=ghep(c)/255;al=np.repeat(c[...,3:4],3,2)/255
    r=lambda a,i=cv2.INTER_AREA:cv2.resize(a,(t,t),interpolation=i) if t!=s else a
    ms=r(m.astype(np.float32))>.01;T=torch.from_numpy(np.stack([r(im),r(al)]).transpose(0,3,1,2).astype(np.float32));M=torch.from_numpy(np.stack([ms,ms])[:,None].astype(np.float32))
    with torch.inference_mode(): o=lama(T,M).numpy().transpose(0,2,3,1)
    if t!=s:o=np.stack([cv2.resize(v,(s,s),interpolation=cv2.INTER_CUBIC) for v in o])
    a=o[1].mean(2);
    if c[...,3][~m].min()>=250:a[:]=1
    lk=(c[...,3]>40)&(c[...,3]<225)&~m;kinh=lk.sum()>.1*(~m).sum()   # có kính trong mờ quanh đó thì giữ độ mờ
    if not kinh:a=np.clip((a-.12)/.76,0,1)
    if giuA:a=c[...,3]/255
    a=np.clip(a,0,1);rgb=np.where(a[...,None]>.02,(o[0]*255-NEN*(1-a[...,None]))/np.maximum(a[...,None],.02),NEN)
    f=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.2);f=np.maximum(f,0)*(cv2.dilate(m.astype(np.uint8),np.ones((5,5)))>0);f[m]=np.maximum(f[m],.85) if 0 else 1
    new=np.dstack([np.clip(rgb,0,255),a*255]);f=f[...,None]
    # pha theo màu đã nhân độ mờ
    ca=c[...,3:4];na=new[...,3:4];oa=ca*(1-f)+na*f;orgb=(c[...,:3]*ca*(1-f)+new[...,:3]*na*f)/np.maximum(oa,1e-3)
    q=np.dstack([np.where(oa>.5,orgb,c[...,:3]),oa]);return np.clip(q+.5,0,255).astype(np.uint8)
def tia(w,h):
    lo=((np.arange(w)+.5)/w-.5)*2*np.pi;la=(.5-(np.arange(h)+.5)/h)*np.pi;lo,la=np.meshgrid(lo,la);return np.dstack([np.sin(lo)*np.cos(la),np.sin(la),-np.cos(lo)*np.cos(la)])
def gap(o,d,R):
    with np.errstate(divide='ignore',invalid='ignore'):t=np.where(d>0,(R-o)/d,-o/d)
    k=t.argmin(-1);return k,np.take_along_axis(t,k[...,None],-1)
def lap(r,w):  # lấp chỗ trống bằng giá trị quanh đó, mượt dần
    r=np.where(w[...,None]>0,r,0).astype(np.float32);w=w.astype(np.float32)
    def f(r,w):
        if min(w.shape)<8: return np.full_like(r,(r.sum((0,1))/max(w.sum(),1e-6)))
        g=lambda a:cv2.resize(a,(max(1,a.shape[1]//2),max(1,a.shape[0]//2)),interpolation=cv2.INTER_AREA)
        w2=g(w);r2=g(r*w[...,None])/np.maximum(w2,1e-6)[...,None];u=f(np.where(w2[...,None]>1e-3,r2,0),(w2>1e-3).astype(np.float32)*np.minimum(1,w2*2));u=cv2.resize(cv2.GaussianBlur(u,(0,0),1),(w.shape[1],w.shape[0]),interpolation=cv2.INTER_LINEAR);return r*w[...,None]+u*(1-w[...,None])
    return f(r,w)
w,h=1280,640
def phong(ma):
    p=ma.split('-')[0];R,C=map(np.array,G[p]);do=doc(ma+'-do').copy();goc=do.copy();san=doc(ma+'-sang2').copy();pha=doc(ma+'-phan2').copy();trS=doc(TR[p]+'-sang2');trP=doc(TR[p]+'-phan2')
    d=tia(w,h);k,t=gap(C,d,R);pt=C+d*t;ok=(d[...,1]<0)|(k!=1)
    dr=d.copy();np.put_along_axis(dr,k[...,None],-np.take_along_axis(d,k[...,None],-1),-1)
    pad=lambda a:np.concatenate([a[:,-160:],a,a[:,:160]],1)
    for muc in(2,3):
        hop=[]
        mon=sorted([m for m in P[ma] if m[0]==muc],key=lambda m:'gxcsrdhmzk'.index(m[1]))
        xo=[m for m in mon if m[1]=='x']
        for _,kieu,chieu,u0,v0,u1,v1,*giu in mon:
            b=(u0,v0,u1,v1);x0,y0,x1,y1=round(u0*W),round(v0*H),round(u1*W),round(v1*H)
            if kieu in 'sr' and any(q[3]<=u0+.002 and q[4]<=v0+.002 and q[5]>=u1-.002 and q[6]>=v1-.002 for q in xo):continue
            cu=cat(do,x0,y0,x1,y1).copy();gm=np.zeros(cu.shape[:2],bool)
            if kieu=='g':
                X,Y,m=sam(do,giu,ma);m=cv2.morphologyEx(cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5))),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)));f=np.zeros((H,W),np.uint8);dat(f,X,Y,m);gm=cat(f,x0,y0,x1,y1)>0
            if kieu=='c':   # vách sọc dọc, thanh dọc: lấy tiếp từ đoạn ngay phía trên, tối dần nhẹ
                n=y1-y0;k=min(170,n+10);ng=cat(do,x0,y0-k,x1,y0).astype(np.float32);i=np.arange(n)%(2*k-2);i=np.where(i<k,i,2*k-2-i);moi=ng[k-1-i];moi[...,:3]*=np.linspace(1,.88,n)[:,None,None];dat(do,x0,y0,moi.astype(np.uint8));continue
            if kieu=='h':   # mặt bàn, mặt đá trơn: nối màu từ hai bên theo từng hàng, giữ viền cũ
                t=cat(do,x0-26,y0,x0-2,y1).astype(np.float32);p2=cat(do,x1+2,y0,x1+26,y1).astype(np.float32)
                g=lambda q:(cv2.GaussianBlur((q[...,:3]*q[...,3:4]/255).mean(1)[:,None],(1,0),0,sigmaY=5,ksize=(1,31))[:,0] if 0 else (q[...,:3]*q[...,3:4]/255).mean(1),(q[...,3]/255.).mean(1))
                (ta,tw),(pa,pw)=g(t),g(p2);k1=np.exp(-.5*(np.arange(-12,13)/5.)**2);bl=lambda v:np.apply_along_axis(lambda z:np.convolve(np.pad(z,12,'edge'),k1,'valid'),0,v)
                wt=np.where(tw>.35,1.,1e-6);wp=np.where(pw>.35,1.,1e-6);ta=bl(ta/np.maximum(tw,.05)[:,None]*wt[:,None])/bl(wt[:,None]);pa=bl(pa/np.maximum(pw,.05)[:,None]*wp[:,None])/bl(wp[:,None])
                e=np.linspace(0,1,x1-x0)[None,:,None];c1=wt[:,None,None]*(1-e);c2=wp[:,None,None]*e;moi=(ta[:,None]*c1+pa[:,None]*c2)/np.maximum(c1+c2,1e-9);rg=np.random.default_rng(1).normal(0,1,moi.shape[:2]);moi+=cv2.GaussianBlur(rg,(0,0),1.2)[...,None]*3
                hop_=np.flatnonzero((tw>.35)|(pw>.35))
                if len(hop_):moi=moi[hop_[np.abs(np.arange(y1-y0)[:,None]-hop_[None]).argmin(1)]]
                moi=np.dstack([np.clip(moi,0,255),cu[...,3]]);b1=np.clip((np.arange(y1-y0)[::-1]+1)/min(20,(y1-y0)/4),0,1)[:,None,None]
                if ma[:2]=='wc':b1=b1*np.clip(np.minimum(np.arange(x1-x0)+1,np.arange(x1-x0)[::-1]+1)/22.,0,1)[None,:,None]
                dat(do,x0,y0,np.clip(moi*b1+cu*(1-b1),0,255).astype(np.uint8));continue
            if kieu=='m':   # chân rèm bị món che: nối vải từ phía trên xuống, cắt chân theo đường dưới (trái v1, phải giu[0])
                y9=round(max(v1,giu[0])*H)+30;n=y9-y0;k=170;ng=cat(do,x0,y0-k,x1,y0).astype(np.float32);i=np.arange(n)%(2*k-2);i=np.where(i<k,i,2*k-2-i);moi=ng[k-1-i];moi[...,:3]*=np.linspace(1,.9,n)[:,None,None]
                day=np.linspace(v1,giu[0],x1-x0)*H-y0+2.5*np.sin(np.arange(x1-x0)/9.);moi[...,3]*=np.clip(day[None]-np.arange(n)[:,None],0,1);dat(do,x0,y0,moi.astype(np.uint8));continue
            if kieu=='k':cat_=np.zeros(cu.shape,np.uint8);cat_[...,3]=18;dat(do,x0,y0,cat_);continue   # mặt gương trống của wc, vs
            if kieu in 'gxz':
                moi=cu.copy();moi[~gm]=0;dat(do,x0,y0,moi);mask=(cu[...,3]>40)&~gm
            else:
                if kieu in 'rd':
                    X,Y,X1,Y1=khung(b,2.6,512);m=np.zeros((Y1-Y,X1-X),bool);m[y0-Y:y1-Y,x0-X:x1-X]=1
                else:
                    X,Y,m=sam(do,b,ma);X1,Y1=X+m.shape[1],Y+m.shape[0];tl=m.sum()/((x1-x0)*(y1-y0))
                    if tl<.12 or tl>.97:print(ma,muc,b,'SAM yếu %.2f'%tl);m[:]=0;m[y0-Y:y1-Y,x0-X:x1-X]=1
                    m=cv2.dilate(m.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(17,17)));m=cv2.dilate(m,np.ones((9,1),np.uint8),anchor=(0,8))>0
                    # bóng món đổ dưới chân (trên mặt bàn, mặt tủ) cũng phải mất theo
                    if chieu!='f' and (u1-u0)<.04:
                        yy,xx=np.nonzero(m);dy=int(np.percentile(yy,99.7));k=yy>dy-max(8,.22*(dy-yy.min()));rx=(xx[k].max()-xx[k].min())/2;e=np.zeros(m.shape,np.uint8);cv2.ellipse(e,(int((xx[k].max()+xx[k].min())/2),int(dy-rx*.12)),(int(rx*1.5+10),int(rx*.42+8)),0,0,360,1,-1);m|=e>0
                    big=khung(b,2.6,512)
                    if big!=(X,Y,X1,Y1):
                        f=np.zeros((big[3]-big[1],big[2]-big[0]),bool);yy,xx=np.nonzero(m);yy+=Y-big[1];xx+=X-big[0];q=(yy>=0)&(xx>=0)&(yy<f.shape[0])&(xx<f.shape[1]);f[yy[q],xx[q]]=1;m=f;X,Y,X1,Y1=big
                dat(do,X,Y,vaLama(do,X,Y,X1,Y1,m,kieu=='d'));mask=m[y0-Y:y1-Y,x0-X:x1-X]
            if chieu=='n' or mask.sum()<200:continue
            yy,xx=np.nonzero(mask);q=slice(None,None,max(1,len(yy)//3000));yy=yy[q]+y0;xx=xx[q]+x0
            lo=((xx+.5)/W-.5)*2*np.pi;la=(.5-(yy+.5)/H)*np.pi;dd=np.stack([np.sin(lo)*np.cos(la),np.sin(la),-np.cos(lo)*np.cos(la)],1)
            if chieu=='t':
                kk,tt=gap(C,dd,R);a=C+dd*tt;sau=.42 if (u1-u0)*(v1-v0)>.004 else .3;lui=np.where(kk[:,None]!=1,sau/np.maximum(np.abs(np.take_along_axis(dd,kk[:,None],1)),.2),0);e=C+dd*np.maximum(tt-lui,.2);a=np.concatenate([a,e])
                lo_,hi_=np.percentile(a,1,0),np.percentile(a,99,0)
            else:
                day=np.percentile(la,.5);dn=C[1]/np.tan(-day);r=dn*np.tan((np.percentile(lo,98)-np.percentile(lo,2))/2);r=min(r,.55);dt=dn+r*.8;lc=np.median(lo);cx=np.clip([C[0]+np.sin(lc)*dt,C[2]-np.cos(lc)*dt],r*.6,[R[0]-r*.6,R[2]-r*.6]);hh=C[1]+dt*np.tan(np.percentile(la,99.5))
                lo_=np.array([cx[0]-r,0,cx[1]-r]);hi_=np.array([cx[0]+r,hh,cx[1]+r])
            hop.append((lo_,hi_))
        # mẩu vụn còn sót quanh món đã bớt
        k_,l_,st,_=cv2.connectedComponentsWithStats((do[...,3]>8).astype(np.uint8),connectivity=8)
        for i in range(1,k_):
            X,Y,a,b_,n=st[i]
            if n<3500 and any(X>=q[3]*W-30 and X+a<=q[5]*W+30 and Y>=q[4]*H-30 and Y+b_<=q[6]*H+30 or q[3]<0 and X>=W+q[3]*W-30 and q[4]*H-30<=Y and Y+b_<=q[6]*H+30 for q in mon):v=l_[Y:Y+b_,X:X+a]==i;do[Y:Y+b_,X:X+a][v]=0
        S=np.zeros((h,w),np.float32);F=np.zeros((h,w),np.float32)
        for lo_,hi_ in hop:
            to=float((hi_-lo_).max());r=.22+.3*min(1,to);kc=np.linalg.norm(np.maximum(np.maximum(lo_-pt,pt-hi_),0),axis=-1);S=np.maximum(S,np.clip((r-kc)/(.45*r),0,1)*ok)
            with np.errstate(divide='ignore',invalid='ignore'):a=(lo_-.04-pt)/dr;b=(hi_+.04-pt)/dr
            n=np.minimum(a,b).max(-1);x=np.maximum(a,b).min(-1);F=np.maximum(F,((x>np.maximum(n,0))&ok).astype(np.float32));F=np.maximum(F,(kc<.03)*ok)
        S=S*S*(3-2*S);F=np.maximum(cv2.GaussianBlur(F,(0,0),2),F*1.0);F=cv2.GaussianBlur(cv2.dilate(F,np.ones((3,3))),(0,0),1.2)
        for M,anh,tr,ng in((S,san,trS,.3),(F,pha,trP,.0)):
            if M.max()<.01:continue
            A=cv2.resize(anh,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32);B=cv2.resize(tr,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32);r=np.clip((A+2)/(B+2),0,2.5);good=(M<.004)&ok&(A.mean(-1)>max(12,ng*np.median(A[ok])))
            if anh is pha:good&=(A.mean(-1)>30)
            q=lap(pad(cv2.GaussianBlur(np.where(good[...,None],r,0),(0,0),1.0)/np.maximum(cv2.GaussianBlur(good.astype(np.float32),(0,0),1.0),.05)[...,None]*good[...,None]+0),pad(good))[:,160:-160]
            h1,w1=anh.shape[:2];q=cv2.resize(q,(w1,h1));m1=cv2.resize(M,(w1,h1))[...,None];t1=cv2.resize(tr,(w1,h1),interpolation=cv2.INTER_CUBIC).astype(np.float32);v=(t1+2)*q-2
            anh[...]=np.where(m1>.002,np.clip(anh*(1-m1)+v*m1+.5,0,255),anh).astype(np.uint8)
        np.savez(RA+f'{ma}-{muc}.npz',do=do,sang=san,phan=pha)
        s=do;Image.fromarray(np.dstack([ghep(cv2.resize(s,(3072,1536),interpolation=cv2.INTER_AREA).astype(np.float32)).astype(np.uint8)])).save(RA+f'{ma}-{muc}.jpg',quality=88)
if __name__=='__main__':
    for m in sys.argv[1:]:
        if os.path.exists(RA+m+'-3.npz') and os.path.getmtime(RA+m+'-3.npz')>os.path.getmtime('/root/lam.py'):continue
        t=time.time();phong(m);print(m,round(time.time()-t),'s',flush=True)
