# Ghép đồ trang trí vào bộ ảnh phòng: python ghep.py <phòng> <cách> <mã cũ> <mã mới> <thư mục ra của canh.py>
import sys,OpenEXR,cv2,numpy as np;from PIL import Image;from khai import PHONG
ph,c,cu,moi,RA=sys.argv[1:6];G='../../phong-360/';R,M=PHONG[ph]
def exr(t):
    k=OpenEXR.File(f'{RA}/{ph}-{c}-{t}.exr').channels();return np.asarray(k['RGBA'].pixels,np.float32) if 'RGBA' in k else np.dstack([np.asarray(k[q].pixels,np.float32) for q in 'RGBA'])
anh=lambda k,m:np.asarray(Image.open(f'{G}{cu}-{k}.webp').convert(m)).astype(np.float32)/255
to=lambda a,w:cv2.resize(a,(w,w//2),interpolation=cv2.INTER_AREA if a.shape[1]>w else cv2.INTER_CUBIC)
sr=lambda x:np.where(x<.0031308,12.92*x,1.055*np.clip(x,1e-6,None)**(1/2.4)-.055).clip(0,1);nx=lambda c4:np.dstack([sr(c4[...,:3]/np.maximum(c4[...,3:],1e-3)),c4[...,3:].clip(0,1)])
def mat(w):   # mỗi điểm ảnh nhìn vào mặt nào của phòng
    lo,la=np.meshgrid(((np.arange(w)+.5)/w-.5)*2*np.pi,(.5-(np.arange(w//2)+.5)/(w//2))*np.pi);d=[np.sin(lo)*np.cos(la),np.sin(la),-np.cos(lo)*np.cos(la)]
    t=np.stack([np.where(d[i]>0,(R[i]-M[i]),-M[i])/np.where(abs(d[i])<1e-6,1e-6,d[i]) for i in range(3)]);k=t.argmin(0);return dict(nen=(k==1)&(d[1]<0),x0=(k==0)&(d[0]<0),z0=(k==2)&(d[2]<0),z1=(k==2)&(d[2]>0))
do=anh('do','RGBA');W=do.shape[1];sg=anh('sang2','RGB');w2=sg.shape[1];ma=mat(w2);bg=np.ones((w2//2,w2),np.float32);nen=ma['nen']
Y=sg@np.array([.2126,.7152,.0722],np.float32);trong=(to(do[...,3],w2)<.02)&nen;y0=np.median(Y[trong])
for k,m in ma.items():
    b=exr('bong-'+k);co=b[...,3]>.99;b=b[...,:3].mean(-1);v=np.where(co,b/np.median(b[mat(b.shape[1])[k]&co]),1);bg=np.where(m,to(v,w2).clip(0,1)**(1.8 if k=='nen' else .8),bg)
# thảm: sáng tối theo ánh sáng thật trên nền phòng, thêm bóng của đồ mới
t=to(exr('tham'),W);l=((to(cv2.GaussianBlur(Y,(0,0),2),W)/y0).clip(.12,1.6)**1.45*to(bg,W))[...,None];t[...,:3]*=l*1.1;t=nx(t);d=nx(to(exr('do'),W))
def tren(a,b):A=a[...,3:]+b[...,3:]*(1-a[...,3:]);return np.dstack([(a[...,:3]*a[...,3:]+b[...,:3]*b[...,3:]*(1-a[...,3:]))/np.maximum(A,1e-3),A])
th=d[...,3]+t[...,3]>.002;o=np.where((th&(do[...,3]<.999))[...,None],tren(do,tren(d,t)),do)
def ghi(k,a,q,**z):Image.fromarray((a*255+.5).clip(0,255).astype('uint8')).save(f'{G}{moi}-{k}.webp',quality=q,method=5,**z)
ghi('do',o,int(__import__('os').environ.get('CL','86')),alpha_quality=95);p=np.dstack([o[...,:3]*o[...,3:],o[...,3:]]);s=to(p,3072);s[...,:3]=np.where(s[...,3:]>.004,s[...,:3]/np.maximum(s[...,3:],.004),to(o[...,:3],3072));ghi('do-nho',s,82)
sg*=bg[...,None]**.535;ghi('sang2',sg,86);ghi('sang',to(sg,2560),80)
p=anh('phan2','RGB');w=p.shape[1]
for k,m in mat(w).items():
    s=nx(to(exr('soi-'+k),w));a=s[...,3:]*m[...,None];p=p*(1-a)+np.minimum(s[...,:3]*.92,.7)*a # chụp đèn soi trên men bóng không được chói hơn đèn thật
ghi('phan2',p,84);ghi('phan2-nho',to(p,1280),80)
