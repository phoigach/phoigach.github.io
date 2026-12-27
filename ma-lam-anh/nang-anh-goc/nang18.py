# Nâng cảnh m18 từ ảnh gốc: giữ nguyên trời, cây, xe, tường, trụ đá; lát lại sân, lối đi, tường cuối theo đúng phối cảnh ảnh, lấy lại ánh sáng và phản chiếu
import sys,os,json,urllib.request,numpy as np
from PIL import Image,ImageDraw,ImageFilter
SP='http://localhost:8871/';G={x['ma']:x for x in json.load(open('D:/pg-net/repo/gach.json',encoding='utf-8'))['gach']}
goc=np.asarray(Image.open('../ra/g-m18.jpg').convert('RGB')).astype('f4');H,W=goc.shape[:2]
F,CX,HO,CAO=900.,800.,359.3,1.5185;BAC=.13;S2=2**.5
def mask(ps,lo=()):
    m=Image.new('L',(W*4,H*4),0);d=ImageDraw.Draw(m)
    for p in ps:d.polygon([(x*4,y*4) for x,y in p],fill=255)
    for p in lo:d.polygon([(x*4,y*4) for x,y in p],fill=0)
    return np.asarray(m.resize((W,H),Image.BOX)).astype('f4')/255
DEN=[[(861,583),(885,580),(934,583),(932,590),(921,593),(918,700),(927,710),(904,723),(866,709),(872,702),(873,590)],
 [(997,541),(1015,537),(1058,543),(1057,547),(1047,551),(1043,642),(1050,647),(1035,656),(998,646),(1005,640),(1008,548)],
 [(1091,513),(1110,510),(1144,515),(1140,520),(1136,522),(1131,600),(1135,603),(1128,609),(1091,603),(1097,598),(1101,519)],
 [(1162,492),(1172,489),(1207,494),(1203,499),(1198,500),(1194,567),(1199,569),(1193,575),(1160,568),(1165,565),(1169,498)]]
LOI=[(699,783),(740,797),(800,828),(900,876),(1000,924),(1060,956),(1110,977),(1160,1001),(1601,1001),(1601,549),(1313,517),(1262,546),(1251,549),(1207,545)]
TUONG=[(1337,249),(1601,232),(1601,549),(1313,517)]
_M=[(699,783),(740,797),(800,828),(900,876),(1000,924),(1060,956),(1110,977),(1160,1001)];CO=_M+[(1130,1001)]+[(x,y+F*.088/(F*(CAO-BAC)/(y-HO))) for x,y in _M[::-1]]
na=np.asarray(Image.open('../ra/g-m18-na.png').convert('RGB'))[...,0]>5
nam=Image.fromarray((na*255).astype('u1')).filter(ImageFilter.GaussianBlur(1.1));mS=np.clip((np.asarray(nam).astype('f4')/255-.25)*2,0,1)*(1-mask([LOI,CO]))*(1-mask(DEN))
mL=mask([LOI],DEN);mT=mask([TUONG])
def tai(ma):
    r=[]
    for u in G[ma]['anh']:
        for v in(u.replace('anh-gach/','anh-gach-hd/'),u):
            p='../ra/gt/'+v.replace('/','_')
            try:
                if not os.path.exists(p): urllib.request.urlretrieve(SP+v,p)
                a=Image.open(p).convert('RGB');break
            except Exception: a=None
        w,h=G[ma]['rong'],G[ma]['dai'];k=1.0 if 1 else 1
        if (a.width>a.height)!=(w>h) and w!=h:a=a.rotate(90,expand=True)
        a=a.resize((int(w*1.2),int(h*1.2)),Image.LANCZOS);r.append(a)
    # khớp màu theo ảnh chuẩn đầu
    return r
_tai=tai
def tai(ma):   # khớp màu từng mặt gạch theo ảnh chuẩn của mã
    B=[]
    for a,u in zip(_tai(ma),G[ma]['anh']):
        p='../ra/gt/chuan_'+u.replace('/','_')
        if not os.path.exists(p):urllib.request.urlretrieve(SP+u,p)
        f=lambda i:np.asarray(i.convert('RGB').resize((256,256),Image.BOX)).astype('f4').reshape(-1,3).mean(0);x,y=f(a),f(Image.open(p));g=np.log(np.maximum(y,1)/255)/np.log(np.maximum(x,1)/255);print(ma,x.round(),y.round())
        B.append(a.point([round(255*(i/255)**g[c]) for c in range(3) for i in range(256)]))
    return B
def lat(ma,u,v,px,ngang=False,sole=0,ron=2.,mron=.62,seed=3):   # u,v mm ở lưới nhỏ; px: mm mỗi điểm ảnh (chọn bậc mờ)
    A=tai(ma);w,h=G[ma]['rong'],G[ma]['dai']
    if ngang:A=[a.rotate(90,expand=True) for a in A];w,h=h,w
    tb=np.stack([np.asarray(a).reshape(-1,3).mean(0) for a in A]).mean(0)
    j=np.floor(v/h);uu=u+j*sole*w;i=np.floor(uu/w);fu=uu-i*w;fv=v-j*h
    n=((i*73856093+j*19349663+seed*83492791).astype('i8')&0x7fffffff);n=(n*1103515245+12345)&0x7fffffff;LE=1+(((n>>4)%1000)/1000-.5)*DEU;q=(n>>8)%len(A);qu=(n>>16)&1
    fu=np.where(qu,w-fu,fu);fv=np.where(qu,h-fv,fv);bac=np.clip(np.round(np.log2(np.maximum(px*1.2/2,1))),0,6).astype(int)
    o=np.zeros(u.shape+(3,),'f4')
    for t in range(len(A)):
        for b in range(7):
            m=(q==t)&(bac==b)
            if not m.any():continue
            a=np.asarray(A[t].resize((max(4,A[t].width>>b),max(4,A[t].height>>b)),Image.BOX)).astype('f4')
            o[m]=a[np.clip(fv[m]/h*a.shape[0],0,a.shape[0]-1).astype(int),np.clip(fu[m]/w*a.shape[1],0,a.shape[1]-1).astype(int)]
    g=np.minimum(np.minimum(fu,w-fu),np.minimum(fv,h-fv));r=np.clip((ron/2+px*.12-g)/np.maximum(px*.25,.3)+.5,0,1)*np.minimum(1,ron/np.maximum(px*.5,ron*.9));o=o*(1-r[...,None])+tb*mron*r[...,None]
    return o*LE[...,None],tb
DEU=0.
K=4;TL=2
def up(a):   # phóng bản sáng tối êm lên cỡ ra
    f=lambda b:np.asarray(Image.fromarray(b.astype('f4')).resize((W*TL,H*TL),Image.BICUBIC));return f(a) if a.ndim==2 else np.dstack([f(a[...,i]) for i in range(a.shape[2])])
def luoi():
    s=(np.arange(K)+.5)/K;return s
def nen(ma,cao,m,**z):
    ys,xs=np.where(m>0);y0,y1=ys.min(),ys.max()+1;x0,x1=xs.min(),xs.max()+1;Y=(np.arange(y0*K,y1*K)+.5)/K;X=(np.arange(x0*K,x1*K)+.5)/K;X,Y=np.meshgrid(X,Y)
    Zz=F*cao/np.maximum(Y-HO,1);Xx=(X-CX)*Zz/F;Xc,Zc=(699-CX)*(F*(CAO-BAC)/(783-HO))/F,F*(CAO-BAC)/(783-HO)
    c,s=np.cos(np.radians(47.9)),np.sin(np.radians(47.9));a=(Xx-Xc)*s+(Zz-Zc)*c   # dọc mép lối đi (đi xa)
    a=((Xx-Xc)*.6705+(Zz-Zc)*.7419);b=((Xx-Xc)*.7419-(Zz-Zc)*.6705)
    o,tb=lat(ma,a*1000,b*1000,Zz*1000/F/TL,**z);k=K//TL;o=o.reshape((y1-y0)*TL,k,(x1-x0)*TL,k,3).mean((1,3));r=np.zeros((H*TL,W*TL,3),'f4');r[y0*TL:y1*TL,x0*TL:x1*TL]=o;return r,tb
def tuong(ma,m,**z):
    ys,xs=np.where(m>0);y0,y1=ys.min(),ys.max()+1;x0,x1=xs.min(),xs.max()+1;Y=(np.arange(y0*K,y1*K)+.5)/K;X=(np.arange(x0*K,x1*K)+.5)/K;X,Y=np.meshgrid(X,Y)
    h=CAO-BAC;P=lambda x,y:np.array([(x-CX)*(h/(y-HO)),F*h/(y-HO)]);p=P(1313,517);q=P(1600,549);d=(q-p)/np.hypot(*(q-p))
    t=(X-CX)/F;s=(p[0]-t*p[1])/(t*d[1]-d[0]);Zz=p[1]+s*d[1];cao=h-(Y-HO)*Zz/F
    o,tb=lat(ma,s*1000,(2.4-cao)*1000,Zz*1000/F/TL,**z);k=K//TL;o=o.reshape((y1-y0)*TL,k,(x1-x0)*TL,k,3).mean((1,3));r=np.zeros((H*TL,W*TL,3),'f4');r[y0*TL:y1*TL,x0*TL:x1*TL]=o;return r,tb
def bac(ma,m,**z):
    ys,xs=np.where(m>0);y0,y1=ys.min(),ys.max()+1;x0,x1=xs.min(),xs.max()+1;Y=(np.arange(y0*K,y1*K)+.5)/K;X=(np.arange(x0*K,x1*K)+.5)/K;X,Y=np.meshgrid(X,Y);h=CAO-BAC
    P=lambda x,y:np.array([(x-CX)*(h/(y-HO)),F*h/(y-HO)]);p=P(699,783);q=P(1150,1000);d=(q-p)/np.hypot(*(q-p));t=(X-CX)/F;s=(p[0]-t*p[1])/(t*d[1]-d[0]);Zz=p[1]+s*d[1];cao=h-(Y-HO)*Zz/F
    o,tb=lat(ma,s*1000,-cao*1000+0,Zz*1000/F/TL,**z);k=K//TL;o=o.reshape((y1-y0)*TL,k,(x1-x0)*TL,k,3).mean((1,3));r=np.zeros((H*TL,W*TL,3),'f4');r[y0*TL:y1*TL,x0*TL:x1*TL]=o;return r,tb
lum=lambda a:a@np.array([.2126,.7152,.0722],'f4')
def anhsang(m,bac=2):   # mặt sáng tối êm, khớp từ ảnh gốc
    ys,xs=np.where(m>.98);k=slice(None,None,7);L=np.log(np.maximum(lum(goc[ys[k],xs[k]]),8));f=lambda x,y:np.stack([x**i*y**j for i in range(bac+1) for j in range(bac+1-i)],-1)
    q=np.linalg.lstsq(f(xs[k]/800-1,ys[k]/500-1),L,rcond=None)[0];Y,X=np.mgrid[0:H,0:W];r=np.exp(f(X/800-1,Y/500-1)@q);return r/np.median(r[m>.98])
def hop(a,r,k):
    a=np.moveaxis(a,k,0);n=a.shape[0];c=np.cumsum(np.concatenate([np.repeat(a[:1],r+1,0),a,np.repeat(a[-1:],r,0)]).astype('f8'),0);return np.moveaxis(((c[2*r+1:]-c[:-2*r-1])/(2*r+1)).astype('f4'),0,k)
def mo(a,s):
    r=max(1,round((s*s*4+1)**.5/2))
    for _ in range(3):a=hop(hop(a,r,0),r,1)
    return a
def soi(goc):   # hình soi trên lối đi: lật từng vật quanh chân của nó
    Y,X=np.mgrid[0:H,0:W].astype('f4');R=np.full((H,W,3),(58,46,36),'f4');yl=(2*HO-Y).clip(0,H-1).astype(int);R=.55*R+.45*mo(goc[yl,X.astype(int)],30)
    yb=517+(X-1313)*32/287;yt=249-(X-1337)*17/264;ys=2*yb-Y;m=(X>=1313)&(ys>yt)&(ys<yb);t=goc[np.clip(ys,0,H-1).astype(int),X.astype(int)];xa=np.clip((yb-ys)/np.maximum(yb-yt,1),0,1)[...,None];moi=np.array([104,88,68]);q=(1-xa)**1.1*.62;R=np.where(m[...,None],t*q+moi*(1-q),R);tren=(X>=1313)&(ys<=yt);R[tren]=moi
    tr=(X>=1207)&(X<=1313);yb=np.where(X<1251,545+(X-1207)*.1,549-(X-1251)*.53);ys=2*yb-Y;m=tr&(ys>60)&(ys<yb);t=goc[np.clip(ys,0,H-1).astype(int),X.astype(int)];R[m]=t[m]
    k_=np.exp(-((X-1212)/26)**2)[...,None]*(Y>545)[...,None]*.35;R=R*(1-k_)+np.array([92,74,54])*k_;g_=np.clip((Y-560)/420,0,1)[...,None];R=mo(R,3)*(1-g_)+mo(R,15)*g_
    for p in DEN[::-1]:
        p=np.array(p);y0=p[:,1].max()-7;q=[(x,2*y0-y) for x,y in p];mm=mo(mask([q]),1.6);ys=np.clip(2*y0-Y,0,H-1).astype(int);t=mo(goc[ys,X.astype(int)]*1.0,1.6);R=R*(1-mm[...,None])+t*mm[...,None]
    return R
def tre(O):   # bụi tre góc trái: chỗ video nén vỡ thành đốm trắng đen, dọn về nền trời rồi vẽ lại từng lá, cùng màu với phần tre còn rõ bên dưới
    Y,X=np.mgrid[0:H,0:W].astype('f4');bot=262+X*.045
    st=np.stack([np.percentile(goc[max(0,y-6):y+7,196:262].reshape(-1,3),70,0) for y in range(300)]);st=mo(np.repeat(st[:,None],8,1).astype('f4'),6)[:,4]
    tr=np.array([-8,-3,3]);T=np.zeros((H,W,3),'f4');T[:300]=st[:,None]+tr*np.clip((200-X[:300,:,None])/200,0,1)
    w=np.clip((168-X)/18,0,1)*np.clip((Y-112)/18,0,1)*np.clip((bot-1-Y)/2.5,0,1);O=O*(1-w[...,None])+T*w[...,None]
    k=4;L=Image.new('RGBA',(240*k,330*k),(70,74,44,0));d=ImageDraw.Draw(L);r=np.random.default_rng(11);V=[]
    d.line([(k*a,k*b) for a,b in((128,120),(137,133),(146,143),(155,151),(163,158))],fill=(30,27,28,255),width=int(1.8*k),joint='curve')
    for _ in range(13):   # thân
        x0=r.uniform(-15,75);dx=r.uniform(-30,85);yt=r.uniform(112,215);p=[(x0+dx*t**2.2,300-(300-yt)*(1-(1-t)**1.25)) for t in np.linspace(0,1,30)];d.line([(a*k,b*k) for a,b in p],fill=(58,52,28,255),width=int(1.1*k));V.append(p)
    LA=[]
    for p in V:
        for t in range(4,30):
            for _ in range(1+(r.random()<.35)):
                x,y=p[t];nh=r.uniform(2,17);g=r.uniform(-.5,3.6);bx,by=x+nh*np.cos(g),y+nh*.55*np.sin(g)-2
                for c in range(r.integers(2,5)):LA.append((bx,by,r.normal(1.25,.7),r.uniform(9,19),r.uniform(.9,1.7),r.random()))
    r.shuffle(LA)
    for bx,by,g,l,w_,m in LA:
        if by>288:continue
        c,s_=np.cos(g),np.sin(g);q=[]
        for t,f in((0,0),(.18,.75),(.42,1),(.7,.7),(1,0)):q.append((bx+c*l*t-s_*w_*f,by+s_*l*t+c*w_*f+2*t*t))
        for t,f in((.7,.7),(.42,1),(.18,.75)):q.append((bx+c*l*t+s_*w_*f,by+s_*l*t-c*w_*f+2*t*t))
        e=.55+.75*m**1.6;d.polygon([(a*k,b*k) for a,b in q],fill=(int(76*e),int(74*e),int(36*e),255))
    A=np.asarray(L.resize((240,330),Image.BOX)).astype('f4');al=A[...,3:]/255*.96;al=al*np.clip((300-Y[:330,:240,None])/30,0,1);rg=np.where(al>0,A[...,:3],0);O[:330,:240]=O[:330,:240]*(1-al)+rg*al;return O
def net(t): return (t+(t-mo(t,5))*.30).clip(0,255)*(t.sum(-1,keepdims=True)>0)
def ra(san,loi,tg,sangS=.92,sangL=.86,sangT=.84,ten='x'):
    O=tre(goc.copy());O=np.asarray(Image.fromarray(O.clip(0,255).astype('u1')).resize((W*TL,H*TL),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6,60,2))).astype('f4');Y,X=np.mgrid[0:H,0:W].astype('f4');am=np.array([1.03,1.0,.94])
    den=np.zeros((H,W),'f4')
    for p in DEN:
        p=np.array(p);bx,by=p[:,0].mean(),p[:,1].max()-8;rr=(p[:,1].max()-p[:,1].min());den+=np.exp(-(((X-bx)/(rr*1.5))**2+((Y-by)/(rr*.62))**2))
    amd=np.array([1.,.88,.70])
    # tường cuối
    t,tb=tuong(tg,mT,**z_t);A=anhsang(mT,1)*sangT;ao=1-.35*mo(mask([[(1313,505),(1600,538),(1600,552),(1313,520)]]),9)-.4*mo(mask([[(1310,100),(1352,100),(1318,517),(1300,517)]]),16)-.35*mo(mask([[(1335,235),(1600,215),(1600,250),(1335,262)]]),14);C=net(t)*up(A*ao)[...,None]*am
    # trụ đá đứng trước tường: giữ
    m2=up(mT).clip(0,1)[...,None];O=O*(1-m2)+C*m2
    G1=np.asarray(Image.fromarray(O.clip(0,255).astype('u1')).resize((W,H),Image.BOX)).astype('f4')
    # sân
    t,tb=nen(san,CAO,mS,**z_s);A=anhsang(mS)**.95*sangS
    vat=np.clip(1-mS-mL*0-mask([[(0,0),(W,0),(W,440),(0,440)]]),0,1);co=mask([LOI,CO]);ao=1-.50*mo(np.roll(co,(6,-8),(0,1)),9)-.18*mo(co,28)
    chau=mask([[(46,740),(160,745),(163,775),(130,800),(75,806),(45,790)],[(0,690),(85,680),(80,740),(0,745)]]);ao*=1-.55*mo(np.roll(chau,(5,4),(0,1)),10)-.25*mo(chau,30)
    for p in DEN:q=mask([p[-5:]+[p[-5]]]);
    xe=mask([[(400,478),(715,462),(712,474),(400,494)]]);ao*=1-.5*mo(xe,5);tn=mask([[(600,440),(1175,505),(1210,545),(1165,566),(900,478),(690,462)]]);ao*=1-.12*mo(tn,14)
    far=np.clip((Y-HO)/250,0,1);C=net(t)*(up(A*ao)[...,None]*am+up(den)[...,None]*amd*HAT);Fs=(.02+.17*np.clip(1-(Y-HO)/330,0,1)**2)[...,None]*BS;C=C*(1-up(Fs))+np.array([205,196,190])*up(Fs*ao[...,None]);O=O*(1-up(mS)[...,None])+C*up(mS)[...,None]
    # lối đi
    t,tb=nen(loi,CAO-BAC,mL,**z_l);A=anhsang(mL,2)**.8*sangL;ao=np.ones((H,W),'f4')
    for p in DEN:q=mask([[(x,y) for x,y in p if y>max(b for a,b in p)-28]]);ao*=1-.5*mo(np.roll(q,3,0),4)
    ao*=1-.4*mo(mask([[(1207,535),(1251,540),(1262,537),(1311,507),(1600,540),(1600,551),(1313,519),(1262,548),(1251,551),(1207,547)]]),6)
    dist=F*(CAO-BAC)/np.maximum(Y-HO,1);cos=(CAO-BAC)/np.sqrt(dist**2*(1+((X-CX)/F)**2)+(CAO-BAC)**2);Fr=np.minimum(BONG*(.045+.6*(1-cos)**3.2),.5)[...,None];R=soi(G1)
    C=net(t)*(up(A*ao)[...,None]*am+up(den)[...,None]*amd*HAT);Fr=up(Fr);C=np.sqrt(np.maximum(C,0)**2*(1-Fr)+up(R)**2*1.7*Fr);m2=up(mL).clip(0,1)[...,None];O=O*(1-m2)+C*m2
    # mặt đứng bậc
    BA=CO;mB=mask([BA])
    t,tb=bac(loi,mB,**z_b);yy=np.interp(X[0],[699,800,900,1000,1060,1110,1160],[783,828,876,924,956,977,1001]);gd=np.clip((Y-yy)/40,0,1);C=net(t)*up((.50-.20*gd)*np.where(Y<yy+1.6,1.5,1))[...,None]*am;m2=up(mB).clip(0,1)[...,None]*np.clip(1-up(mL),0,1)[...,None];O=O*(1-m2)+C*m2
    return O
z_s=dict(ngang=False,sole=0,ron=3,mron=.62);z_l=dict(ngang=False,sole=0,ron=2,mron=.7,seed=5);z_b=dict(ngang=False,sole=0,ron=2,mron=.6,seed=5);z_t=dict(ngang=True,sole=.5,ron=2,mron=.66,seed=9);BONG=2.3;BS=1.;HAT=.16
if __name__=='__main__' and sys.argv[1]=='tre':
    O=tre(goc.copy());Image.fromarray(O.clip(0,255).astype('u1')).crop((0,0,500,500)).resize((1000,1000),3).save('../ra/gg.png')
elif __name__=='__main__':
    O=ra(*sys.argv[1:4]);Image.fromarray(O.clip(0,255).astype('u1')).save('../ra/gg.png')
