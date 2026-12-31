# ghep.py <thu muc npz/> <rong lop do> <thu muc ra> [kieu,kieu] : nhan ti le anh sang moi / mac dinh len anh net dang co
import sys,os,numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as TP
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from ngoai import mo,em,lin,srgb
from hinhhoc import uvbien,lay,huong,M,R,PHG,KHUNG,ANH
V,W,RA=sys.argv[1],int(sys.argv[2]),sys.argv[3];os.makedirs(RA,exist_ok=True)
LW=np.array([.2126,.7152,.0722],'f4');K=lambda *v:np.array(v,'f4')
NH=['ngay','nang','tran','chum','roi','ban','bien']
CAY=(.32,{'khach':5.25,'ngu':5.2}.get(PHG,5.2))
KIEU={ # trong so tung nhom den; pho = phoi sang; nen = gio 'bien' tinh bang canh ngoai
 'nang':dict(ngay=K(1.12,1.14,1.18),nang=K(4,3.8,3.44),tran=.15,chum=.12,roi=.35,ban=0,bien=K(.9,1,1.15),pho=1.08,ngoai=1.0),
 'chieu':dict(ngay=K(.44,.35,.27),nang=K(4,2.56,1.34),tran=.55,chum=.6,roi=1,ban=K(1.6,1.28,.92),bien=1,pho=1.0,ngoai=1.0,sac=.62,cay=.55),
 'mua':dict(ngay=K(.42,.46,.50),nang=0,tran=.40,chum=.45,roi=.7,ban=K(1.7,1.38,1.0),bien=K(.6,.65,.7),pho=1.0,ngoai=.92,sac=.8,cay=.7,soi=.035),
 'toi':dict(ngay=K(.010,.014,.022),nang=0,tran=.78,chum=.75,roi=3,ban=K(4,3.2,2.3),bien=.03,pho=1.08,ngoai=1.7,sac=.55,cay=1,soi=.07)}
if PHG=='ngu':KIEU={   # phong ngu: nang goc manh hon, den hat tran sang hon phong khach
 'nang':dict(ngay=K(1.58,1.60,1.64),nang=K(1.25,1.19,1.08),tran=.26,chum=.16,roi=.4,ban=.5,bien=K(.9,1,1.15),pho=1.22,ngoai=1.0),
 'chieu':dict(ngay=K(.50,.40,.31),nang=K(1.7,1.09,.57),tran=.50,chum=.35,roi=1,ban=K(3,2.4,1.7),bien=1,pho=1.2,ngoai=1.0,sac=.62,cay=.55),
 'mua':dict(ngay=K(.50,.545,.59),nang=0,tran=.32,chum=.30,roi=.9,ban=K(5,4,2.9),bien=K(.6,.65,.7),pho=1.4,ngoai=.92,sac=.8,cay=.7,soi=.035),
 'toi':dict(ngay=K(.006,.0085,.0135),nang=0,tran=.62,chum=.35,roi=3,ban=K(14,11,8),bien=.03,pho=1.35,ngoai=1.7,sac=.55,cay=1,soi=.07)}
if PHG=='bep':KIEU={   # phong bep: khong co den chum, den cay; 'ban' la hai den tha va den ban
 'nang':dict(ngay=K(2.05,2.08,2.13),nang=K(2.2,2.09,1.9),tran=.28,chum=0,roi=.4,ban=.5,bien=0,pho=1.12,ngoai=1.0,cay=0),
 'chieu':dict(ngay=K(.72,.575,.44),nang=K(2.6,1.67,.87),tran=.48,chum=0,roi=1,ban=K(1.7,1.4,1.05),bien=0,pho=1.05,ngoai=1.0,sac=.62,cay=0),
 'mua':dict(ngay=K(.72,.785,.85),nang=0,tran=.34,chum=0,roi=1,ban=K(2.2,1.8,1.35),bien=0,pho=1.15,ngoai=.92,sac=.8,cay=0,soi=.035),
 'toi':dict(ngay=K(.008,.0113,.018),nang=0,tran=.50,chum=0,roi=2.6,ban=K(4,3.2,2.4),bien=0,pho=1.12,ngoai=1.7,sac=.55,cay=0,soi=.06)}
if PHG=='tam':KIEU={   # phong tam: 'nang' = sang troi qua o cua cao, 'ban' = sang hat chung trong phong, 'chum' = vien den guong
 'nang':dict(ngay=1,nang=K(3.9,3.8,3.62),tran=.36,chum=.8,roi=.4,ban=K(.56,.60,.66),bien=0,pho=1.1,ngoai=1.0,cay=0),
 'chieu':dict(ngay=1,nang=K(2.7,1.85,1.1),tran=.66,chum=1.2,roi=1,ban=K(.42,.37,.32),bien=0,pho=1.05,ngoai=1.0,sac=.75,cay=0),
 'mua':dict(ngay=.6,nang=K(1.15,1.28,1.42),tran=.62,chum=1.5,roi=1.1,ban=K(.34,.375,.42),bien=0,pho=1.1,ngoai=.92,sac=.85,cay=0,soi=.03),
 'toi':dict(ngay=0,nang=0,tran=.82,chum=2.2,roi=1.7,ban=.10,bien=0,pho=1.1,ngoai=1.7,sac=.6,cay=0,soi=.05)}
# duong cong xam cua lop1.py, bang tra xuoi nguoc
_x=np.concatenate([[0],np.geomspace(1e-4,12,8000)]);_f=np.where(_x<.45,_x,.45+.55*(1-np.exp(-(np.maximum(_x,.45)-.45)/.62)));_s=srgb(_f);_t=_s*_s*(3-2*_s);_y=np.clip(_s+(_t-_s)*.45+.012*(1-_s)**4,0,1);_y[0]=0;_y=np.maximum.accumulate(_y)+np.arange(len(_x))*1e-9
g=lambda x:np.interp(x,_x,_y).astype('f4');gi=lambda y:np.interp(y,_y,_x).astype('f4')
def nap(f):
    d=np.load(V+f+'.npz');return{k:np.maximum(np.nan_to_num(d[k][...,:3]),0) for k in NH},(d['goc'][...,3:] if d['goc'].shape[2]>3 else None)
def tron(D,k):return sum(D[n]*np.asarray(KIEU[k][n],'f4') for n in NH)*KIEU[k]['pho']
def bv(x,k):l=(x@LW)[...,None];return l+(x-l)*k
def tile(a,b,k=1.,r=6):   # ti le muot, cho trong thi lay tu quanh
    a,b=bv(a,k),bv(b,k);e=.004;na,nb=mo(a,r),mo(b,r);fa,fb=mo(a,r*8)+1e-5,mo(b,r*8)+1e-5
    na=na+fa*.02;nb=nb+fb*.02;return ((a+na*.02)/(b+nb*.02)).astype('f4')
def sac(r,k):l=(r@LW)[...,None];return np.maximum(l+(r-l)*KIEU[k].get('sac',1),0)
def cham(w):   # tia nhin cham mat nao cua phong
    d=[a.astype('f4') for a in huong(w)];t=np.full(d[0].shape,9e9,'f4');ax=np.zeros(d[0].shape,'i1')
    for a in range(3):
        with np.errstate(divide='ignore',invalid='ignore'):s=np.where(d[a]>0,(R[a]-M[a])/d[a],-M[a]/d[a])
        c=s<t;t=np.where(c,s,t);ax=np.where(c,a,ax)
    return d,[M[a]+d[a]*t for a in range(3)],ax
def den_cay(w):   # quang sang den cay (.32, 5.25), chup o cao 1.5 m: len tran, xuong san, vai den toa nhe
    d,P,ax=cham(w);q=[P[0]-CAY[0],P[1]-1.5,P[2]-CAY[1]];r2=q[0]**2+q[1]**2+q[2]**2;r=np.sqrt(r2);n=np.where(ax==0,np.abs(q[0]),np.where(ax==1,np.abs(q[1]),np.abs(q[2])))/r;c=np.abs(q[1])/r
    e=n/(r2+.05)*(.30+1.5*em(.50,.86,c));return (e[...,None]*.052*K(1.0,.80,.56)).astype('f4')
def to(a,w,h=None,o=None):  # phong to theo kinh do vong tron
    h=h or w//2;n=8;H0,W0=a.shape[:2];q=np.concatenate([a[:,-n:],a,a[:,:n]],1);c=[np.asarray(Image.fromarray(q[...,i]).resize((round(w*(W0+2*n)/W0),h),Image.BICUBIC)) for i in range(a.shape[2])]
    m=round(w*n/W0);return np.dstack(c)[:,m:m+w]
def ap(y0,r):   # y0 anh sRGB 0..1
    o=np.empty_like(y0);B=128
    def f(i):   # cho gan chay sang: tranh nhieu mau bi khuech dai
        a=y0[i:i+B];b=np.minimum(a,.965);q=np.maximum(r[i:i+B],0);o[i:i+B]=np.minimum(g(gi(b)*q)+(a-b)*np.clip(q,0,1)**2,1)
    with TP(4) as t:list(t.map(f,range(0,y0.shape[0],B)))
    return o
def anh(f,w=None):
    i=Image.open(f);i=i.resize((w,w//2),Image.LANCZOS) if w and i.size[0]!=w else i;return np.asarray(i).astype('f4')/255
def luu(a,f,q=84):Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')).save(RA+f,'WEBP',quality=q,method=4)
S=os.environ.get('S','')   # noi de lop goc
def cua(w):   # T: do trong cua kinh, rem; dat vao khung w
    import json
    q=np.load(S+'ren/cua.npz')['T'];k=w/6144;h,b=q.shape[:2];return np.dstack([np.asarray(Image.fromarray(q[...,i]).resize((round(b*k),round(h*k)),Image.BICUBIC)) for i in range(q.shape[2])]),round(KHUNG[0]*k),round(KHUNG[1]*k)
def mua_kinh(w,h,mau=7):  # giot nuoc tren kinh: ban do lech tia va do sang
    r=np.random.default_rng(mau);H=np.zeros((h,w),'f4')
    def giot(x,y,a,b):
        x0,x1,y0,y1=int(max(x-a-1,0)),int(min(x+a+2,w)),int(max(y-b-1,0)),int(min(y+b+2,h))
        if x1<=x0 or y1<=y0:return
        yy,xx=np.mgrid[y0:y1,x0:x1];d=1-((xx-x)/a)**2-((yy-y)/b)**2;H[y0:y1,x0:x1]=np.maximum(H[y0:y1,x0:x1],np.sqrt(np.maximum(d,0))*a)
    k=w/1750
    for _ in range(2600):s=(.7+r.pareto(2.6)*.9)*k;s=min(s,5.2*k);giot(r.uniform(0,w),r.uniform(0,h),s*r.uniform(.85,1.1),s*r.uniform(.95,1.35))
    for _ in range(26):   # vet nuoc chay
        x,y=r.uniform(0,w),r.uniform(0,h*.7);n=r.uniform(.08,.3)*h;s=r.uniform(1.6,2.8)*k
        for t in np.arange(0,n,s*.9):x+=r.normal(0,.22*k);giot(x,y+t,s*(.35+.25*r.random()),s*.9)
        giot(x,y+n,s*1.5,s*2)
    return H
def san_moi(k,Sg,s0,co,al):   # anh sang tren gach: lay thang ban dung (bong khung cua mat khi het nang), can theo ban dang co
    w=s0.shape[1];a=bv(tron(Sg,k)+den_cay(Sg['ngay'].shape[1])*KIEU[k].get('cay',0),.35);b=bv(sum(Sg.values()),.35);w1=512;x0=gi(np.minimum(s0,.985));nho=lambda q:np.dstack([np.asarray(Image.fromarray(q[...,i]).resize((w1,w1//2),Image.BOX)) for i in range(3)])
    C=mo(nho(x0.astype('f4')),9)/mo(nho(b.astype('f4')),9);C=(C@LW)[...,None]*np.array([1,1,1],'f4')*.0+C;y=np.maximum(to(a,w)*to(C,w),0)
    if co is not None and np.ndim(KIEU[k]['nang']):   # bong tiep xuc cua tham, den cay (them sau, khong co trong ban dung)
        W2=2048;th=np.asarray(Image.fromarray(al[...,0]).resize((W2,W2//2),Image.BOX))-np.asarray(Image.fromarray(np.clip(co[...,0],0,1).astype('f4')).resize((W2,W2//2),Image.BOX));m=np.clip(mo(np.clip(mo(th,2)-.25,0,1),14)*5,0,1)[...,None];det=np.clip((x0@LW)/np.maximum((to(b,w)*to(C,w))@LW,1e-3),.35,1)[...,None];y=y*(1+(det-1)*to(m,w))
    return g(y)
def S0(w):return anh(S+'sang.webp',w)
def lam_do(k,D,co,Sg,ng,do):
    w=W;h=w//2;y0,al=do[...,:3],do[...,3:]
    r=to(sac(tile(tron(D,k),sum(D.values()),1,1.5),k),w);rs=to(sac(tile(tron(Sg,k)+den_cay(Sg['ngay'].shape[1])*KIEU[k].get('cay',0),sum(Sg.values()),.8,2),k),w)
    # tham, den cay them sau: khong co trong canh dung -> theo anh sang cua san, tuong
    if PHG in('bep','tam'):   # quay, ke them sau dung truoc tuong: lay sang tuong da lam muot, khong de vet nang cua tuong in lam len mat quay
        Q=Sg['ngay'].shape[1];kn=((Sg['tran']@LW)>.004).astype('f4');sg=.03*Q
        lm=lambda L:np.dstack([mo(L[...,i]*kn,sg) for i in range(3)]);A,Bm=lm(tron(Sg,k)),lm(sum(Sg.values()));kv=float((Bm@LW).mean())*.05;rs=to(sac((A+kv*.6)/(Bm+kv),k).astype('f4'),w)
    if co is not None:c=to(co,w);c=np.clip(c,0,1);r=r*c+rs*(1-c)
    y=ap(y0,r)
    if PHG=='bep' and np.ndim(KIEU[k]['nang'])==0:   # vet nang loa tren mat ban (1515, 1950 o co 6144) khi khong con nang: lay mau mat da quanh do
        f=w/6144;a,b,c2,d2=[round(q*f) for q in(1340,1820,1700,2080)];yy,xx=np.mgrid[b:d2,a:c2];d=np.hypot((xx/f-1516)/44,(yy/f-1951)/25);m=em(1.35,.85,d)[...,None].astype('f4');o=y[b:d2,a:c2];g2=((d>1.4)&(d<2.6)&(xx/f>1500)&(yy/f>1915)&(yy/f<1995)&(al[b:d2,a:c2,0]>.9))[...,None].astype('f4');bu=np.dstack([mo((o*g2)[...,i],34*f) for i in range(3)])/np.maximum(mo(g2[...,0],34*f),1e-3)[...,None];dx2=round(120*f);van=y[b:d2,a+dx2:c2+dx2];van=van-np.dstack([mo(van[...,i],10*f) for i in range(3)])
        y[b:d2,a:c2]=o*(1-m)+np.clip(bu+van*.8,0,1)*m
    if PHG=='tam':   # bong o cua so soi trong vach kinh tam (o co 6144): doi theo troi ben ngoai
        f=w/6144;xa,xb,ya,yb=[round(q*f) for q in(3330,3475,1150,1315)];yy,xx=np.mgrid[ya:yb,xa:xb]/f;q=(xx-3339)/127
        m=em(3338,3340,xx)*em(3467,3465,xx);m1=m*em(1181,1183,yy-11*q)*em(1297,1295,yy-11*q);h1={'nang':K(1.25,1.3,1.32),'chieu':K(1.35,.95,.62),'mua':K(.72,.76,.78),'toi':K(.05,.06,.09)}[k]
        o=y[ya:yb,xa:xb];y[ya:yb,xa:xb]=o*(1-m1[...,None])+g(np.clip(gi(y0[ya:yb,xa:xb])*h1,0,1))*m1[...,None]
    if k=='nang' and PHG!='khach':   # khe den hat tran da chay sang: mau tung kenh lech nhau thanh vet cau vong khi ha sang -> lay sac mau tu ban dung
        t=tron(D,k)*np.array([.94,1,1.14],'f4');t=np.dstack([mo(t[...,i],2) for i in range(3)])+1e-4;ct=to(t/(t@LW)[...,None],w);n=h//2;e=gi(np.minimum(y[:n],.999));q=em(.74,.92,y0[:n].max(-1))*(al[:n,:,0]>.5)*(c[:n,:,0]>.5 if co is not None else 1);q=mo(q,3*w/6144)[...,None]
        y[:n]=y[:n]*(1-q)+g((e@LW)[...,None]*ct[:n])*q
    T,x0,yt=cua(w);bh,bw=T.shape[:2];sl=(slice(yt,yt+bh),slice(x0,x0+bw));u,v=[a[sl] for a in UV];cg=((u>0)&(u<1)&(v>0)&(v<1))[...,None]
    Tm=np.clip(T/.90,0,1)*cg;u2,v2=u,v
    if k=='mua':
        H=mua_kinh(bw,bh);gy,gx=np.gradient(H);lt=(H>0)*np.clip(T[...,0]/.8,0,1);f=.055;u2=np.clip(u+gx*f*lt,0,1);v2=np.clip(v+gy*f*1.6*lt,0,.98)
    B1=lay(ng[k],u2,v2);B0=lay(ng['goc'],u,v)
    if k=='mua':B1=B1*(1-.22*em(.4,1.5,np.hypot(gx,gy))*lt)[...,None]+(.16*np.clip(-(gx*.5+gy),0,1.2)*lt)[...,None]
    E0=gi(y0[sl]);b0=lin(B0)*T*BS;b1=lin(np.clip(B1,0,1))*T*BS*KIEU[k]['ngoai']
    du=np.maximum(E0-b0*cg,0)
    if PHG=='bep':   # chao den thuy tinh ho phach: phan sang rieng cua chao giu mau ho phach, tru canh sau lung khong duoc lech mau
        hp=np.array([1.42,.93,.50],'f4');hp/=hp@LW;kt=em(.04,.12,T.max(-1))*em(.93,.86,T.min(-1))*(T.max(-1)-T.min(-1)>.12);kt=mo(kt.astype('f4'),1.2*w/6144)[...,None];du=du*(1-kt)+(du@LW)[...,None]*hp*kt
    kk=em(.55,.88,T.min(-1))[...,None];khung=du*r[sl]*(1-kk)+kk*np.clip(E0-b0,0,.03)*np.minimum(r[sl],1.5)
    if KIEU[k].get('soi'):   # kinh soi mo lai can phong: ban soi guong cua nua phong doi dien
        lat=np.asarray(Image.fromarray((np.clip(y*al+(1-al)*g(gi(S0(w))*rs*.55),0,1)*255).astype('u1')).resize((w//2,h//2),Image.LANCZOS)).astype('f4')/255
        lat2=mo(lat,2*w/6144);xx=(np.arange(x0,x0+bw)*-1+w-1+w)%w;so=gi(lat2[(np.arange(yt,yt+bh)//2)[:,None],(xx//2)[None]]);b1=b1+so*KIEU[k]['soi']*np.clip(T/.85,0,1)
    y[sl]=np.where(cg,g(khung+b1),y[sl]);return np.concatenate([y,al],-1)
def dich(ng,k,w):  # ti le canh ngoai moi / cu nhin qua phan chieu tren gach (san, tuong)
    if PHG!='khach':return np.ones(3,'f4')   # anh bien cua phong ngu khong soi len gach
    d,P,ax=cham(w);q=[np.where(ax==a,-d[a],d[a]) for a in range(3)];s=np.where(q[0]>1e-3,(R[0]+3-P[0])/np.maximum(q[0],1e-3),-1)
    z=P[2]+q[2]*s;y=P[1]+q[1]*s;cb=13.8/3;u=(z+3.7)/13.8;v=1-(y-(1.40-.445*cb))/cb;co=(s>0)&(u>0)&(u<1)&(v>0)&(v<1)
    a,b=[mo(lin(np.clip(ng[n],0,1)),6) for n in(k,'goc')];q=(lay(a,u,v)+.004)/(lay(b,u,v)+.004)*KIEU[k]['ngoai'];tb=a.mean((0,1))/b.mean((0,1));return np.where(co[...,None],q,tb).astype('f4')
if __name__=='__main__':
    ks=sys.argv[4].split(',') if len(sys.argv)>4 else list(KIEU);import time;t0=time.time();ng=dict(np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','ngoai_dalat.npz' if PHG in('bep','tam') else 'ngoai.npz')));ng['goc']=np.asarray(Image.open(ANH).convert('RGB')).astype('f4')/255
    D,co=nap('do');Sg,_=nap('sang');Ph=nap('phan')[0] if os.path.exists(V+'phan.npz') else None
    UV=[a.astype('f4') for a in uvbien(W)];do=anh(S+'do.webp',W)
    T,x0,yt=cua(W);bh,bw=T.shape[:2];sl=(slice(yt,yt+bh),slice(x0,x0+bw));b0=lin(lay(ng['goc'],UV[0][sl],UV[1][sl]))*T;m=(T[...,0]>.8)&(b0[...,1]>.08)&(b0[...,1]<.4)&(UV[1][sl]<.98)&(UV[1][sl]>.02);BS=float(np.nanmedian((gi(do[sl][...,:3])[m]/b0[m])));print('BS',BS,m.mean(),flush=True)
    N=PHG+('-sangam360v-' if PHG in('bep','tam') else '-sangam360t-');s0,p0,gu=anh(S+'sang2.webp',min(4096,W)),anh(S+'phan2.webp',min(3072,W)),anh(S+'guong.webp') if os.path.exists(S+'guong.webp') and os.path.getsize(S+'guong.webp') else None
    LP=os.environ.get('LOP','do,sang,phan')
    for k in ks:
        if 'do' in LP:
            y=lam_do(k,D,co,Sg,ng,do);luu(y,N+k+'-do.webp',82)
            i=Image.fromarray((np.clip(y,0,1)*255+.5).astype('u1'))
            if W>3072:i.resize((3072,1536),Image.LANCZOS).save(RA+N+k+'-do-nho.webp','WEBP',quality=80,method=4)
        rs=tile(tron(Sg,k)+den_cay(Sg['ngay'].shape[1])*KIEU[k].get('cay',0),sum(Sg.values()),.35,1);s=san_moi(k,Sg,s0,co,do[...,3:]) if 'sang' in LP else s0;'sang' in LP and luu(s,N+k+'-sang2.webp',84);'sang' in LP and luu(np.asarray(Image.fromarray((s*255).astype('u1')).resize((2560,1280),Image.LANCZOS)).astype('f4')/255,N+k+'-sang.webp',82)
        if Ph is not None and 'phan' in LP:
            b=sum(Ph.values());w1=b.shape[1];K1=KIEU[k];a=(sum(Ph[n]*np.asarray(K1[n],'f4') for n in NH if n!='bien')+Ph['bien']*dich(ng,k,w1))*K1['pho'];p=ap(p0,to(tile(a,b,.7,1),p0.shape[1]))
            luu(p,N+k+'-phan2.webp',84);Image.fromarray((p*255).astype('u1')).resize((1280,640),Image.LANCZOS).save(RA+N+k+'-phan2-nho.webp','WEBP',quality=80)
        rg=np.median(rs[int(.35*rs.shape[0]):int(.55*rs.shape[0])],(0,1));
        if gu is not None:gu2=gu.copy();gu2[...,:3]=ap(gu[...,:3],np.broadcast_to(rg.astype('f4'),gu[...,:3].shape));
        if gu is not None and PHG=='tam':   # ma tuong trong o cua soi trong guong: toi troi thi het sang
            yy,xx=np.mgrid[:gu.shape[0],:gu.shape[1]];q=(xx-557)/32;m=(em(556,558,xx)*em(54,56,yy+10*q)*em(146,144,yy+8*q))[...,None];gu2[...,:3]=g(gi(gu2[...,:3])*(1-m*{'toi':.86,'mua':.25}.get(k,0)))
        if gu is not None:luu(gu2,N+k+'-guong.webp',88)
        print(k,'san',np.median(rs[int(.7*rs.shape[0]):],(0,1)).round(2),'tuong',rg.round(2),round(time.time()-t0),'s',flush=True)
