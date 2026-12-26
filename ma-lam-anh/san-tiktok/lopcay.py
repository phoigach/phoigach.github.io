import cv2,numpy as np
cv2.setNumThreads(4)
KHO={}
def nguon(n):
    if n not in KHO: KHO[n]=cv2.imread(f'/tmp/hd/{n}8.hdr',-1)
    return KHO[n]
def nhieu(r,sh):   # nhiễu nhiều cỡ, giống mép tán lá
    n=sum(w*z/z.std() for w,z in ((w,cv2.GaussianBlur(r.normal(size=sh).astype(np.float32),(0,0),g)) for w,g in ((.75,11),(.5,4.5),(.3,2)))); return n/n.std()
def khoilon(m,to=2500):   # bỏ các đốm lá rời
    b=(cv2.dilate((m>.35).astype(np.uint8),np.ones((5,5),np.uint8))); n,l,st,_=cv2.connectedComponentsWithStats(b); return cv2.GaussianBlur((st[:,4]>=to).astype(np.float32)[l]*b,(0,0),1.2)
def lop(n,x0,x1,sx,sy,mep,dich,PW=8192,PH=4096,sang=1.,nt=(.45,.9),lat=False,bo=(),cong=0.,khong=2050,suong=0.,deu=0.,ria=(),tuong=0):
    """Tách cây khỏi trời trong ảnh 360° chụp thật rồi đẩy ra xa: sx thu ngang, sy thu tan(góc cao).
    mep: đường chân cây trong nguồn [(x,y)]; dich(cột) -> tan góc cao của chân cây ở đích. bo: đa giác nguồn cần bỏ. Trả RGBA đã nhân alpha, linear"""
    a=nguon(n); W=a.shape[1]; xs=np.arange(x0,x1)%W; T0=200; c=np.clip(a[T0:2400][:,xs],0,60)
    m=np.median(c[...,1][1500:1850]); c=c/m*.2*sang; l=c@np.float32([.07,.72,.21]); bg=c[...,0]/(c[...,1]+1e-4); rg=c[...,2]/(c[...,1]+1e-4)
    tr=np.clip((l-nt[0])/(nt[1]-nt[0]),0,1)*np.clip((bg-.72)/.2,0,1)*np.clip((1.12-rg)/.06,0,1); tr=np.maximum(tr,np.clip((bg-1.08)/.14,0,1)*np.clip((l-.12)/.1,0,1)); tr[khong-T0:]=0
    if tuong: t=np.clip((l-.42)/.25,0,1)*np.clip((bg-.42)/.15,0,1)*np.clip((1.35-rg)/.15,0,1); tr=np.maximum(tr,cv2.dilate(t,np.ones((3,3))))   # bỏ tường trắng sau khóm trúc
    A=(1-tr).astype(np.float32); t=(tr>.97).astype(np.float32); Sk=cv2.GaussianBlur(c*t[...,None],(0,0),25)/(cv2.GaussianBlur(t,(0,0),25)[...,None]+1e-3)
    F=np.minimum(np.clip(c-Sk*(1-A)[...,None],0,None),A[...,None]*2.5)
    Ca=cv2.GaussianBlur(F,(0,0),6)/(cv2.GaussianBlur(A,(0,0),6)[...,None]+1e-2); F=np.maximum(F,.55*Ca*A[...,None])   # viền lá không bị đen
    if suong:   # bớt loá nắng
        q=cv2.resize(cv2.erode(cv2.resize(np.where(A>.9,l,9).astype(np.float32),None,fx=.25,fy=.25,interpolation=cv2.INTER_NEAREST),np.ones((25,25))),(A.shape[1],A.shape[0])); q=cv2.GaussianBlur(np.minimum(q,.6),(0,0),45); F=np.clip(F-suong*q[...,None]*A[...,None],0,None)
    if deu:   # chỗ loá nắng kéo về độ sáng chung
        lf=F@np.float32([.07,.72,.21]); g=cv2.GaussianBlur(lf,(0,0),30)/(cv2.GaussianBlur(A,(0,0),30)+.05); g=np.minimum(1,(deu/np.maximum(g,1e-3))**.85); F*=g[...,None]; gr=F.mean(-1,keepdims=True); sa=1+.35*(1-g[...,None]); F=np.clip(gr+(F-gr)*sa,0,None)
    mx,my=zip(*mep); ed=np.interp(np.arange(x0,x1),mx,my); yy=np.arange(A.shape[0])[:,None]+T0; r=np.random.default_rng(3); jit=cv2.GaussianBlur(r.normal(size=(1,x1-x0)).astype(np.float32),(0,0),14)[0]*40
    k=np.clip((ed[None]+jit[None]-yy)/5,0,1).astype(np.float32)
    for p in bo: q=np.zeros(A.shape,np.uint8); cv2.fillPoly(q,[np.int32([(x-x0,y-T0) for x,y in p])],1); k*=1-cv2.GaussianBlur(q.astype(np.float32),(0,0),6)
    for ben,rong in ria:
        if ben!='b': continue   # bỏ một mảng tán, mép lởm chởm như lá
        q=np.zeros(A.shape,np.uint8); cv2.fillPoly(q,[np.int32([(x-x0,y-T0) for x,y in rong])],1); no=nhieu(r,A.shape); k*=np.clip((.5-cv2.GaussianBlur(q.astype(np.float32),(0,0),28)+no*.16)*9+.5,0,1)
    for ben,rong in ria:   # mép
        if ben=='b': continue
        # cắt đứng đổi thành mép lá lởm chởm
        dx=np.arange(x1-x0)[None] if ben=='t' else (x1-x0-np.arange(x1-x0))[None]; no=nhieu(r,A.shape)*1.; k*=np.clip((dx/rong*2.4-1.2-no*.6)*6,0,1)
    if ria: k*=khoilon(k*A)
    R=np.dstack([F,A]).astype(np.float32)*k[...,None]
    if lat: R=R[:,::-1]; ed=ed[::-1]
    w=int((x1-x0)*sx*PW/8192); col=(np.arange(w)+.5)*(x1-x0)/w-.5; te=np.tan((2048-ed-.5)/4096*np.pi); te=np.interp(col,np.arange(len(te)),te); td=np.float32([dich(i) for i in range(w)])
    te=cv2.GaussianBlur(te.astype(np.float32)[None],(0,0),20)[0]
    ta=np.tan(np.radians((PH/2-np.arange(PH)-.5)/PW*360))[:,None]; d=(ta-td[None])/sy; e0=np.arctan(te[None]+d+cong*np.maximum(d,0)**2); ys=2048-e0/np.pi*4096-.5-T0
    k=sy*PW/8192; Rs=cv2.resize(R,(w,int(R.shape[0]*k)),interpolation=cv2.INTER_AREA); mx=np.repeat(np.arange(w,dtype=np.float32)[None],PH,0)
    o=np.clip(cv2.remap(Rs,mx,((ys+.5)*k-.5).astype(np.float32),cv2.INTER_CUBIC,borderValue=0),0,None); o[...,3]=np.clip(o[...,3],0,1); return o
def tong(o,k=1.,mau=(.80,.98,1.10),g=1.12):
    al=o[...,3]; C=np.minimum(o[...,:3]/np.maximum(al,1e-3)[...,None],3)*np.float32(mau)*k; return 255*np.clip(1-np.exp(-1.25*C**g),0,1)**(1/2.2),al
def B(d,x,y): # điểm trên ảnh xem thử hai hàng -> điểm nguồn 8192
    return (x*2.048+(4096 if d else 0),900+y*2.048)
