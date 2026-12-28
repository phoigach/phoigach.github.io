# Ghép đồ trang trí vào bộ ảnh phòng: python ghep.py <phòng> <cách> <mã cũ> <mã mới> <thư mục ra của canh.py>
import sys,os,OpenEXR,cv2,numpy as np;from PIL import Image;from khai import PHONG
ph,c,cu,moi,RA=sys.argv[1:6];G='../../phong-360/';R,M=PHONG[ph]
def exr(t):
    k=OpenEXR.File(f'{RA}/{ph}-{c}-{t}.exr').channels();return np.asarray(k['RGBA'].pixels,np.float32) if 'RGBA' in k else np.dstack([np.asarray(k[q].pixels,np.float32) for q in 'RGBA'])
anh=lambda k,m:np.asarray(Image.open(f'{G}{cu}-{k}.webp').convert(m)).astype(np.float32)/255
to=lambda a,w:cv2.resize(a,(w,w//2),interpolation=cv2.INTER_AREA if a.shape[1]>w else cv2.INTER_CUBIC)
sr=lambda x:np.where(x<.0031308,12.92*x,1.055*np.clip(x,1e-6,None)**(1/2.4)-.055).clip(0,1);nx0=lambda c4:np.dstack([sr(c4[...,:3]/np.maximum(c4[...,3:],1e-3)),c4[...,3:].clip(0,1)])
BT=ph in('bep','tam')
def lang(A,B=None):   # ly thuỷ tinh: độ trong và màu bị lấm tấm, làm phẳng bên trong ly, giữ nguyên mép đồ đặc
    u=cv2.GaussianBlur(A,(0,0),1.6);t=((u>.08)&(u<.85)).astype(np.uint8);t=cv2.dilate(cv2.morphologyEx(t,cv2.MORPH_OPEN,np.ones((9,9),np.uint8)),np.ones((3,3)))>0;B=A if B is None else B;return np.where(t if B.ndim==2 else t[...,None],cv2.GaussianBlur(B,(0,0),3),B)
def nx(a,w=0,mep=None):   # tách màu khỏi độ trong rồi mới phóng: lan màu ra ngoài mép để viền đồ không bị răng cưa
    if mep:a=lang(a[...,3],a)
    b=nx0(a);m=((a[...,3:]>.35) if mep is None else (a[...,3:]>.97)|(cv2.erode(a[...,3],np.ones((3,3)))[...,None]>.2)).astype(np.float32);C=b[...,:3]*m;k=m
    for s in(1,2.5,6):
        u=cv2.GaussianBlur(C,(0,0),s);q=cv2.GaussianBlur(k,(0,0),s)
        q=q[...,None] if q.ndim==2 else q;C=np.where(k>0,C,np.where(q>.002,u/np.maximum(q,1e-4),0));k=np.maximum(k,(q>.002).astype(np.float32))
    if mep is not None:return np.dstack([to(C.clip(0,1),w).clip(0,1),to(lang(exr('mep-'+mep)[...,3]),w).clip(0,1)])
    o=np.dstack([C.clip(0,1),b[...,3:]]);return np.dstack([to(o[...,:3],w).clip(0,1),to(o[...,3],w).clip(0,1)]) if w and w!=o.shape[1] else o
def mat(w):   # mỗi điểm ảnh nhìn vào mặt nào của phòng
    lo,la=np.meshgrid(((np.arange(w)+.5)/w-.5)*2*np.pi,(.5-(np.arange(w//2)+.5)/(w//2))*np.pi);d=[np.sin(lo)*np.cos(la),np.sin(la),-np.cos(lo)*np.cos(la)]
    t=np.stack([np.where(d[i]>0,(R[i]-M[i]),-M[i])/np.where(abs(d[i])<1e-6,1e-6,d[i]) for i in range(3)]);k=t.argmin(0);return dict(nen=(k==1)&(d[1]<0),x0=(k==0)&(d[0]<0),z0=(k==2)&(d[2]<0),z1=(k==2)&(d[2]>0),**(dict(x1=(k==0)&(d[0]>0)) if BT else {}))
do=anh('do','RGBA');W=do.shape[1];sg=anh('sang2','RGB');w2=sg.shape[1];ma=mat(w2);bg=np.ones((w2//2,w2),np.float32);nen=ma['nen']
Y=sg@np.array([.2126,.7152,.0722],np.float32);trong=(to(do[...,3],w2)<.02)&nen;y0=np.median(Y[trong])
for k,m in ma.items():
    b=exr('bong-'+k);co=b[...,3]>.99;b=b[...,:3].mean(-1);v=np.where(co,b/np.median(b[mat(b.shape[1])[k]&co]),1);bg=np.where(m,to(v,w2).clip(0,1.35 if ph=='bep' and k!='nen' else 1)**(1.8 if k=='nen' else .8),bg)
# thảm: sáng tối theo ánh sáng thật trên nền phòng, thêm bóng của đồ mới
t=nx(exr('tham') if ph!='bep' else np.zeros((64,128,4),np.float32),W,'tham' if ph!='bep' else None);l=((to(cv2.GaussianBlur(Y,(0,0),2),W)/y0).clip(.12,1.6)**1.45*to(bg,W))[...,None];t[...,:3]=sr(np.where(t[...,:3]<.04045,t[...,:3]/12.92,((t[...,:3]+.055)/1.055)**2.4)*l*1.1);d=nx(exr('do'),W,'do')
# tắm Modern: nút xả, sen, vòi đen chìm vào tường tối, đổi sang inox (ô tính theo ảnh rộng 6144)
if ph=='tam' and c=='modern':
    for x0,y0,x1,y1 in((2824,1659,2952,1746),(3000,1870,3096,1936),(2636,1535,2806,1560),(3494,1110,3642,1880),(3390,1705,3466,1760),(3446,1150,3465,1705),(1820,1735,1916,1864)):
        q=do[y0:y1,x0:x1];L=q[...,:3]@np.array([.2126,.7152,.0722],np.float32);m=(L<.42)&(q[...,3]>.02)&(q[...,:3].max(-1)-q[...,:3].min(-1)<.06);k=np.where(m,np.clip((.42-L)/.12,0,1),0)[...,None]
        q[...,:3]=q[...,:3]*(1-k)+(np.clip(.34+1.3*L,0,.76)[...,None]*np.array([1,.995,.98],np.float32))*k
def tren(a,b):A=a[...,3:]+b[...,3:]*(1-a[...,3:]);return np.dstack([(a[...,:3]*a[...,3:]+b[...,:3]*b[...,3:]*(1-a[...,3:]))/np.maximum(A,1e-3),A])
th=d[...,3]+t[...,3]>.002;o=np.where((th&(do[...,3]<.999))[...,None],tren(do,tren(d,t)),do)
CO_TREN=os.path.exists(f'{RA}/{ph}-{c}-tren.exr') and c not in('sangam','marblekim')
if ph=='bep' and CO_TREN:   # đồ mới đặt trên mặt bếp có sẵn: bóng dưới chân đồ rồi đồ đè lên
    lo,la=np.meshgrid(((np.arange(W)+.5)/W-.5)*2*np.pi,(.5-(np.arange(W//2)+.5)/(W//2))*np.pi);u=(M[1]-.9)/np.maximum(-np.tan(la),1e-3);x=M[0]+u*np.sin(lo);z=M[2]-u*np.cos(lo);mb=(la<0)&(x>0)&(z>0)&(((x<2.66)&(z<.62))|((x<.62)&(z<3.04)));del lo,la,u,x,z
    b=exr('bong-mat')[...,:3].mean(-1);b=to((b/np.percentile(b[b>0],90)).clip(0,1),W);o[...,:3]*=np.where(mb,b,1)[...,None];v=nx(exr('tren'),W,'tren');m=v[...,3]>.002;o=np.where(m[...,None],tren(v,o),o)
if ph=='tam':   # đồ mới soi trong gương, chỉ ở phần gương đang thấy tường
    import re,json,os;s=open('../../xem-360.js',encoding='utf8').read();q=json.loads(re.search(r"'%s-%s360[ntuv]': (\[\[.*?\]\])"%(ph,c),s)[1])[0][5:9];g=Image.open(f'{G}{cu}-guong.webp').convert('RGBA');gw,gh=g.size;g=np.asarray(g).astype(np.float32)/255
    H=W//2;Y0,Y1,X0,X1=[int(round(v)) for v in(q[1]*H,(q[1]+q[3])*H,q[0]*W,(q[0]+q[2])*W)];s=nx(exr('soi-guong'),W)[Y0:Y1,X0:X1];a=s[...,3:]*cv2.resize(g[...,3],(X1-X0,Y1-Y0))[...,None];o[Y0:Y1,X0:X1,:3]=o[Y0:Y1,X0:X1,:3]*(1-a)+s[...,:3]*.94*a
    g=g.copy();g[...,3]*=1-cv2.resize(s[...,3],(gw,gh),interpolation=cv2.INTER_AREA);Image.fromarray((g*255+.5).astype('uint8')).save(f'{G}{moi}-guong.webp',quality=82,method=5,alpha_quality=95,exact=True)
# phần trong suốt sát mép đồ mới phải mang màu của đồ, không thì máy khách nội suy ra chấm đen quanh mép
for q in [d]+([v] if ph=='bep' and CO_TREN else []):
    n=(o[...,3]<.004)&(cv2.dilate((q[...,3]>.004).astype(np.uint8),np.ones((5,5)))>0);o[n,:3]=q[n,:3]
def ghi(k,a,q,**z):Image.fromarray((a*255+.5).clip(0,255).astype('uint8')).save(f'{G}{moi}-{k}.webp',quality=q,method=5,**z)
ghi('do',o,int(__import__('os').environ.get('CL','86')),alpha_quality=95,exact=True);p=np.dstack([o[...,:3]*o[...,3:],o[...,3:]]);s=to(p,3072);s[...,:3]=np.where(s[...,3:]>.004,s[...,:3]/np.maximum(s[...,3:],.004),to(o[...,:3],3072));ghi('do-nho',s,82,exact=True)
if c=='scandinavian':   # tường sáng phẳng: thêm bóng dịu dồn về góc phòng, bóng đồ đậm hơn
    bg=bg**1.5;lo,la=np.meshgrid(((np.arange(w2)+.5)/w2-.5)*2*np.pi,(.5-(np.arange(w2//2)+.5)/(w2//2))*np.pi);e=[np.sin(lo)*np.cos(la),np.sin(la),-np.cos(lo)*np.cos(la)]
    t_=np.stack([np.where(e[i]>0,(R[i]-M[i]),-M[i])/np.where(abs(e[i])<1e-6,1e-6,e[i]) for i in range(3)]);n_=t_.argmin(0);t_=t_.min(0);g_=np.ones_like(bg)
    for i in range(3):p_=M[i]+t_*e[i];g_*=np.where(n_==i,1,1-(.20 if ph=='tam' else .13)*np.exp(-np.minimum(p_,R[i]-p_).clip(0)/.38))
    sg*=g_[...,None].astype(np.float32)
sg*=bg[...,None]**.535;ghi('sang2',sg,86);ghi('sang',to(sg,2560),80)
p=anh('phan2','RGB');w=p.shape[1]
for k,m in mat(w).items():
    s=nx(exr('soi-'+k),w);a=s[...,3:]*m[...,None];p=p*(1-a)+np.minimum(s[...,:3]*.92,.7)*a # chụp đèn soi trên men bóng không được chói hơn đèn thật
ghi('phan2',p,84);ghi('phan2-nho',to(p,1280),80)
