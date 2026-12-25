# Ghép các lớp dựng thành tệp ảnh cho app: python lop.py <tên dựng> <mã phòng> <thư mục ra>
import sys; from sac import *; from PIL import Image
t,ma,ra=sys.argv[1:4]; K=.80; do,mo,sg,ph=[doc(f'ra/{t}-{k}.exr') for k in ('do','mo','sang','phan')]; T=np.clip(mo[...,1],0,1); A=1-T
def dien(D,w):  # màu dưới chỗ trong suốt lấy từ đồ vật lân cận, mép không viền đen
    L=[]; a=D*w[...,None]
    while min(a.shape[:2])>4: L.append((a,w)); a=cv2.pyrDown(a); w=cv2.pyrDown(w)
    r=a/np.maximum(w,1e-4)[...,None]
    for a,w in L[::-1]: r=cv2.pyrUp(r,dstsize=(a.shape[1],a.shape[0])); k=np.clip(w,0,1)[...,None]; r=np.where(k>1e-3,a/np.maximum(w,1e-3)[...,None],0)*k+r*(1-k)
    return r
# cân trắng: gạch trong app giữ đúng màu viên nên đồ vật cũng phải bỏ bớt sắc vàng của đèn, sứ trắng mới ra trắng
h=cv2.resize(T,(sg.shape[1],sg.shape[0]),interpolation=cv2.INTER_AREA)>.99; v=np.cos((.5-(np.arange(sg.shape[0])+.5)/sg.shape[0])*np.pi)[:,None]*h; m=(sg*v[...,None]).sum((0,1))/v.sum()/np.array([.56,.55,.535]); g_=(m[1]/m)**.75; print('cân trắng',g_); do=(do*g_).astype(np.float32)
gu=(A<.09)&(A>.05)  # trong gương chỗ thấy gạch: chỉ làm tối nhẹ
C=sac(do/np.maximum(A,.02)[...,None],K); C[A<.12]=0; w=np.where(A<.12,0,A).astype(np.float32); F=dien(C.astype(np.float32),w); C=np.where((A<.12)[...,None],F,C); C=np.where(gu[...,None],0,C)
a8=(A*255+.5).clip(0,255).astype('uint8'); a8[A<.02]=0; o=np.dstack([(C*255+.5).clip(0,255).astype('uint8'),a8])
def ghi(k,a,q,**z): Image.fromarray(a).save(f'{ra}/{ma}-{k}.webp',quality=q,method=6,**z); import os; print(k,a.shape,os.path.getsize(f'{ra}/{ma}-{k}.webp')//1024,'KB')
ghi('do',o,88,alpha_quality=100)
W=min(3072,o.shape[1]); f=o.astype(np.float32); q=f[...,3:]/255; g=cv2.resize(np.dstack([f[...,:3]*q,f[...,3]]),(W,W//2),interpolation=cv2.INTER_AREA); al=g[...,3:]/255; rgb=np.where(al>.004,g[...,:3]/np.maximum(al,.004),cv2.resize(o[...,:3],(W,W//2)).astype(np.float32)); ghi('do-nho',np.dstack([rgb,g[...,3:]]).clip(0,255).astype('uint8'),83,alpha_quality=95)
# bóng đổ, góc khuất sâu hơn; chỗ sát đèn, sát cửa sổ dịu lại để vân gạch sáng màu không bị cháy
Y=(sg@np.array([.2126,.7152,.0722],np.float32)); y0=np.exp((np.log(np.maximum(Y,1e-3))*v).sum()/v.sum()); r_=np.maximum(Y,1e-3)/y0; sg=sg*np.where(r_<1,r_**.42,r_**-.45)[...,None].astype(np.float32)
s8=(sac(sg,.8)*255).clip(0,255).astype('uint8'); W=min(4096,s8.shape[1]); ghi('sang2',cv2.resize(s8,(W,W//2),interpolation=cv2.INTER_AREA),90); ghi('sang',cv2.resize(s8,(2048,1024),interpolation=cv2.INTER_AREA),88)
p8=(sac(ph,K)*255).clip(0,255).astype('uint8'); W=min(3000,p8.shape[1]); ghi('phan2',cv2.resize(p8,(W,W//2),interpolation=cv2.INTER_AREA),86); ghi('phan2-nho',cv2.resize(p8,(1536,768),interpolation=cv2.INTER_AREA),82)
cv2.imwrite(f'ra/{t}-xem.jpg',cv2.resize(np.dstack([(C*A[...,None]+ .55*T[...,None])*255]).clip(0,255).astype('uint8')[...,::-1],(2000,1000),interpolation=cv2.INTER_AREA))
