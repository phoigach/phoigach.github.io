# m18 360°: trời sạch, bỏ mảnh mái cũ, vẽ lại cành khô thật nét theo đúng dáng cây cũ (cây trái, soi gương cho cây phải)
import numpy as np,sys
from PIL import Image,ImageDraw,ImageFilter
P='D:/pg-net/ra/t18/';RG=np.random.default_rng(7)
a=np.asarray(Image.open(P+'do.webp').convert('RGBA')).astype('f4');H,W=a.shape[:2];X0,Y0,WW,HH=1830,860,1020,950
KHUNG=[ # (điểm, bán kính đầu, cuối) toạ độ ô c1 (gốc 1830,1050)
([(353,745),(350,700),(346,650),(345,590),(344,520),(334,450),(325,400),(318,340)],8.2,6),
([(318,340),(300,300),(272,255),(235,220),(207,190),(192,155),(196,122)],5,1),([(272,255),(279,205),(263,155),(268,105),(258,62)],3,.7),([(235,220),(222,175),(232,130),(226,96)],1.8,.6),
([(318,340),(335,300),(353,255),(357,205),(374,150),(390,98),(396,58)],4.8,.8),([(353,255),(385,243),(415,220),(450,188),(472,158)],2.6,.7),([(335,300),(322,232),(316,180),(326,118),(320,70)],2.2,.7),([(357,205),(340,150),(348,92),(342,48)],2,.6),
([(322,405),(270,392),(215,375),(170,345),(135,318),(118,300)],4.6,.8),([(215,375),(200,330),(207,280),(202,245)],1.8,.6),([(270,392),(215,405),(165,400),(125,385)],2.2,.6),
([(338,450),(365,442),(385,400),(410,355),(434,318)],2.8,.7),([(365,442),(410,450),(440,425),(462,396)],1.9,.6),
([(345,602),(310,578),(260,565),(225,535),(200,490),(185,450),(188,415)],4.2,.8),([(260,565),(205,555),(160,545)],1.7,.6),([(334,488),(290,505),(255,498),(222,476)],2.4,.6),
([(394,742),(413,712),(441,680),(461,648),(480,590),(490,510)],7.8,5),([(490,510),(500,470),(522,445),(560,425),(590,390),(618,335)],4.4,.7),([(490,510),(494,440),(489,380),(501,322),(494,282)],3.2,.7),([(560,425),(567,380),(576,345),(572,312)],1.7,.6),([(522,445),(530,395),(522,350),(534,310)],1.8,.6),
([(474,612),(452,575),(441,530),(446,495)],2,.6),([(478,600),(520,583),(540,548),(536,515)],2.2,.6),([(458,640),(530,634),(580,632),(640,612)],2,.6),([(345,655),(395,640),(440,622)],2.6,1.2)]
def cr(p,n=14):
    p=np.array(p,'f8');q=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]);o=[]
    for i in range(1,len(q)-2):
        t=np.linspace(0,1,n,endpoint=False)[:,None];o.append(.5*(2*q[i]+(q[i+1]-q[i-1])*t+(2*q[i-1]-5*q[i]+4*q[i+1]-q[i+2])*t*t+(3*q[i]-q[i-1]-3*q[i+1]+q[i+2])*t**3))
    return np.vstack(o+[p[-1:]])
def nen_canh():
    global im,dr
    im=Image.new('L',(WW*S,HH*S),0);dr=ImageDraw.Draw(im)
S=4;im=Image.new('L',(WW*S,HH*S),0);dr=ImageDraw.Draw(im);DX,DY=0,190
def net(q,r):
    q=q+[DX,DY]
    for i in range(len(q)-1):
        r0,r1=r[i]*S,r[i+1]*S;d=q[i+1]-q[i];n=np.array([-d[1],d[0]])/max(np.hypot(*d),1e-6);A,B=q[i]*S,q[i+1]*S;dr.polygon([tuple(A+n*r0),tuple(B+n*r1),tuple(B-n*r1),tuple(A-n*r0)],fill=255);dr.ellipse([*(B-r1),*(B+r1)],fill=255)
dem=0
def moc(p,g,l,r,c):
    global dem;dem+=1;n=max(5,int(l/5));q=[np.array(p)];cong=RG.normal(0,.03)
    for i in range(n):
        tt=((-np.pi/2-g+np.pi)%(2*np.pi))-np.pi;g+=cong+RG.normal(0,.075)+.035*np.sign(tt)*min(abs(tt),1);q.append(q[-1]+l/n*np.array([np.cos(g),np.sin(g)]))
    q=np.array(q);rr=np.linspace(r,max(.17,r*.3),len(q));net(q,rr)
    if c<=0 or l<9:return
    k=int(RG.integers(2,5));b=RG.choice([-1,1])
    for i in range(k):
        t=.18+.72*(i+RG.random()*.8)/k;j=min(int(t*n),n-1);b=-b;gg=np.arctan2(*(q[j+1]-q[j])[::-1])+b*RG.uniform(.28,.72);moc(q[j],gg,l*RG.uniform(.35,.8)*(1.15-.5*t),max(.2,rr[j]*.6),c-1)
def ve_canh(K,ty=1.,dich=(0,190),day=628):
    global DX,DY;DX,DY=dich
    for p,r0,r1 in K:
        q=cr(p);n=len(q);q[1:-1]+=RG.normal(0,.35,(n-2,2));rr=r0+(r1-r0)*np.linspace(0,1,n)**.8;net(q,rr)
        dl=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];L=dl[-1];s=L*(.25 if r0<6 else .45);b=RG.choice([-1,1])
        while s<L*.97:
            j=min(int(np.searchsorted(dl,s)),n-2);g=np.arctan2(*(q[j+1]-q[j])[::-1]);b=-b;con=ty*max(20,min(74,(L-s)*.5+18))*RG.uniform(.6,1.25)
            if q[j][1]<day:moc(q[j],g+b*RG.uniform(.4,.85),con,max(.34,min(1.1,rr[j]*.4)),2 if con>30 else 1)
            s+=ty*RG.uniform(12,30)
        if r1<1.3:moc(q[-1],np.arctan2(*(q[-1]-q[-3])[::-1]),ty*RG.uniform(26,44),r1*.8,2)
ve_canh(KHUNG)
C=np.asarray(im.resize((WW,HH),Image.BOX)).astype('f4')/255;print('nhánh',dem)
np.save(P+'canh.npy',C)
yy,xx=np.mgrid[0:HH,0:WW].astype('f4');gx=np.interp(yy[:,0],[0,70,130,190,250,330,425,520,610,712,713],[330,290,250,214,187,152,112,77,52,28,-50]) # mép ngoài nẹp mái
tuong=np.interp(xx[0],[0,230,400,520,640,780,840,1020],[646+190,648+190,650+190,655+190,660+190,664+190,660+190,650+190])
def ve_tre():
    R3=np.random.default_rng(11);A=Image.new('RGBA',(WW*S,HH*S),(0,0,0,0));d=ImageDraw.Draw(A);kq=[]
    for x0,x1,y1 in((132,112,548),(150,140,528),(168,188,540),(120,82,585),(180,214,578),(146,164,556)):
        t=np.linspace(0,1,40);X=x0+(x1-x0)*t**1.7;Y=700+(y1-700)*t;p=np.stack([X,Y+190],1)*S
        for i in range(39):d.line([tuple(p[i]),tuple(p[i+1])],fill=(74,78,38,255),width=max(1,int(S*(1.5-.95*t[i]))))
        for i in range(5,40):
            for h in(-1,1):
                if R3.random()<.62:
                    g0=R3.uniform(.05,.7);l0=R3.uniform(8,24)*(1.1-.35*t[i]);q=p[i]/S+np.array([h*l0*np.cos(g0),l0*(.35-g0*.6)]);d.line([tuple(p[i]),tuple(q*S)],fill=(78,84,42,255),width=2)
                    for _ in range(int(R3.integers(2,5))):kq.append((q+R3.normal(0,1.6,2),h,R3.uniform(.05,1.25),R3.uniform(9,18)))
    R3.shuffle(kq) if 0 else None
    for q,h,g,l in kq:
        u=np.array([h*np.cos(g),np.sin(g)]);v=np.array([-u[1],u[0]]);w=l*R3.uniform(.06,.1);c=np.array([76,80,36])*R3.uniform(.5,1.2)+R3.normal(0,5,3)
        T_=[(0,0),(.18,.8),(.4,1),(.7,.6),(1,0)];P1=[q+u*l*a_+v*w*b_+np.array([0,l*.12*a_*a_]) for a_,b_ in T_]+[q+u*l*a_-v*w*b_+np.array([0,l*.12*a_*a_]) for a_,b_ in T_[::-1]];d.polygon([tuple(z*S) for z in P1],fill=tuple(int(z) for z in c.clip(20,190))+(255,))
    z=np.asarray(A).astype('f4');al=z[...,3:]/255;pm=np.dstack([z[...,:3]*al,al*255]);pm=np.dstack([np.asarray(Image.fromarray(pm[...,i]).resize((WW,HH),Image.BOX)) for i in range(4)]);al=pm[...,3:]/255;return pm[...,:3]/np.maximum(al,1e-3),al
TC,TA=ve_tre()
def doc(k):
    b=a[Y0:Y0+HH,(X0 if k==0 else W-X0-WW):(X0+WW if k==0 else W-X0),:3];return b if k==0 else b[:,::-1]
def mo(m,r):return np.asarray(Image.fromarray((m.clip(0,1)*255).astype('u1')).filter(ImageFilter.GaussianBlur(r))).astype('f4')/255
def lam(k):
    b=doc(k).copy();o=b.copy();L=b@[.3,.59,.11];lam_=(b[...,2]>b[...,0]-14)&(L>150);x_=xx/WW;y_=yy/HH
    vung=(xx>gx[:,None]+40)&(yy<tuong[None]-14);F=np.stack([x_**i*y_**j for i in range(3) for j in range(5) if i+j<6],-1);ok=vung&lam_&(L>185)
    for it in range(4):
        co=np.stack([np.linalg.lstsq(F[ok][::7],b[ok][::7][:,c],rcond=None)[0] for c in range(3)],1);T=F@co;e=(b-T)@[.3,.59,.11];ok=vung&lam_&(e>-3)&(e<8)
    0 and print(k,'trời lệch',float(np.std(e[ok])))
    T=T+RG.normal(0,.6,T.shape)
    # vùng được thay: ngoài nẹp mái, trên tường, trừ dầm giàn; ra tới mép ô thì hoà dần vào trời cũ
    m=((xx>gx[:,None]+1)&(yy<tuong[None]-1)).astype('f4');m=mo(m,1.0)
    dam=((L<120)&(xx>690)).astype('f4');dam=np.asarray(Image.fromarray((dam*255).astype('u1')).filter(ImageFilter.MinFilter(7)).filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.GaussianBlur(1.2))).astype('f4')/255;m*=1-dam
    m*=np.clip((WW-xx-6)/160,0,1)*np.clip((yy-4)/110,0,1)
    g_=np.zeros((HH,WW),'f4')
    if k==1: # bụi cây trước tường: giữ lá, chỉ thay khe trời
        g=((b[...,1]>b[...,2]+4)&(L<140)&(yy>560+190)&(xx>250)).astype('f4');g_=mo(np.asarray(Image.fromarray((g*255).astype('u1')).filter(ImageFilter.MaxFilter(3))).astype('f4')/255,.6);m*=1-g_
    tre=mo(((xx>50)&(xx<235)&(yy>520+190)).astype('f4'),6) # bụi tre: giữ dáng lá, màu xanh rêu, viền sạch
    al=np.clip((1-L/(T@[.3,.59,.11]).clip(1))/.8,0,1);at=np.clip((al-.16)/.5,0,1)[...,None];mt=np.array([62,68,34.])
    nen=T*(1-TA)+TC*TA
    than=np.array([22,17,15.])+(yy/HH)[...,None]*np.array([-2,-3,-5.]);c=C[...,None];moi=nen*(1-c)+than*c
    bui=1-g_[...,None];cw=c*(yy[...,None]>620+190)*np.clip((742+190-yy[...,None])/45,0,1)*bui;o=b*(1-m[...,None])+moi*m[...,None];return o*(1-cw)+than*cw
R=a.copy()
for k in(0,1):
    o=lam(k).clip(0,255);
    if k==0:R[Y0:Y0+HH,X0:X0+WW,:3]=o
    else:R[Y0:Y0+HH,W-X0-WW:W-X0,:3]=o[:,::-1]
np.save(P+'do-moi.npy',R.astype('u1'));k=lambda k,n:Image.fromarray(k.clip(0,255).astype('u1')).save(P+n)
k(R[1050:1960,1830:2650,:3],'d1.png');k(R[1050:1960,W-2650:W-1830,:3],'d2.png')

# cây nhỏ hai bên cột đá: dọn quầng mờ quanh cành, cành đậm lại
def nho(x0,x1,y0,y1):
    b=R[y0:y1,x0:x1,:3].copy();L=b@[.3,.59,.11];h,w=L.shape;Y,X=np.mgrid[0:h,0:w].astype('f4');x_,y_=X/w,Y/h;F=np.stack([x_**i*y_**j for i in range(3) for j in range(3)],-1);ok=(L>195)&(b[...,2]>b[...,0]-22)
    for _ in range(4):
        co=np.stack([np.linalg.lstsq(F[ok][::3],b[ok][::3][:,c],rcond=None)[0] for c in range(3)],1);T=F@co;e=(b-T)@[.3,.59,.11];ok=(L>195)&(b[...,2]>b[...,0]-22)&(abs(e)<5)
    al=np.clip((1-L/(T@[.3,.59,.11]))/.85,0,1);at=np.clip((al-.10)/.62,0,1)[...,None]**.9;m=np.minimum.reduce([X/40,(w-1-X)/40,Y/30,(h-1-Y)/16]).clip(0,1)[...,None]
    return b,T,at,m,np.array([24,18,15.])
NHO=[([(234,392),(232,330),(230,290),(240,215),(243,150),(244,105),(238,76)],4.6,1),([(208,392),(205,340),(196,300),(195,265),(180,220),(150,185),(122,165)],3.4,.6),([(195,265),(215,225),(207,170),(189,125),(192,92)],2,.5),([(240,215),(268,190),(285,160),(293,132)],1.9,.5),
([(245,97),(228,86),(205,76)],1.5,.5),([(240,212),(262,228),(296,221)],1.4,.5),([(196,268),(165,255),(138,250)],1.4,.5),([(243,150),(262,120),(270,88)],1.4,.5),([(180,220),(170,180),(176,140)],1.3,.5),([(231,300),(262,285),(300,262)],1.4,.5)]
nen_canh();ve_canh(NHO,.55,(0,0),292);C2=np.asarray(im.resize((WW,HH),Image.BOX)).astype('f4')/255
if 1:
    for x0,x1 in((2935,3245),(W-3245,W-2935)):
        b,T,at,m,t_=nho(x0,x1,1375,1632);d=(b@[.3,.59,.11])<150;dd=np.asarray(Image.fromarray((d*255).astype('u1')).filter(ImageFilter.MinFilter(13)).filter(ImageFilter.MaxFilter(17)).filter(ImageFilter.GaussianBlur(1))).astype('f4')[...,None]/255
        m=m*(1-dd);cc=C2[45:302,85:395];cc=(cc if x0<W/2 else cc[:,::-1])[...,None];yw=np.arange(1375,1632)[:,None,None];w_=np.clip((1602-yw)/14,0,1);at=at*(1-w_);R[1375:1632,x0:x1,:3]=(b*(1-m)+(T*(1-at)+t_*at)*m)*(1-cc*(1-dd))+t_*cc*(1-dd)
k(R[1330:1750,2850:4350,:3],'d3.png')
R8=np.dstack([R[...,:3].clip(0,255),a[...,3]]).astype('u1');np.save(P+'do-moi.npy',R8)
