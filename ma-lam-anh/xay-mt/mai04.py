# Mái chưa lợp cho m04 (nhà từ ảnh chụp): dựng khung vì kèo, mè thép và tấm lót đúng phối cảnh hai mái trong ảnh, cùng thứ tự lợp từng viên. python mai04.py
import os, numpy as np; from PIL import Image, ImageFilter
S='C:/Users/Admin/AppData/Local/Temp/claude/s/982674818686/scratchpad/'; ra=S+'nha/mat-tien/'
g=np.asarray(Image.open(S+'ra/m04n.jpg').convert('RGB')).astype('f4'); M=np.asarray(Image.open(S+'ra/m04-ngoi.png').convert('L').resize((1920,1080)))>60
X0,Y0,X1,Y1=30,80,1920,336; h,w=Y1-Y0,X1-X0; N=3; xs=X0+(np.arange(w*N)+.5)/N; ys=Y0+(np.arange(h*N)+.5)/N; X,Y=np.meshgrid(xs,ys); XV,YV=665,-281   # điểm tụ chung của hai mái
def trong(P):
    o=np.zeros(X.shape,bool)
    for (a,b),(c,d) in zip(P,P[1:]+P[:1]):
        if b!=d: o^=((b>Y)!=(d>Y))&(X<(c-a)*(Y-b)/(d-b)+a)
    return o
MAI=[([(1000,158),(1037,162),(1138,132),(1907,307),(1907,311),(1150,311)],310.,23.,[i*.0272 for i in range(20)]),
     ([(686,101),(1250,225),(1250,228),(62,228),(62,226)],227.,26.,[0,.0383,.0711,.1013,.1333,.159,.1918,.2204,.25,.2756,.298,.325])]
C=np.zeros(X.shape+(3,),'f4'); co=np.zeros(X.shape,bool); tt=np.full(X.shape,.9,'f4'); bk=np.ones(X.shape,'f4'); rng=np.random.default_rng(4); van=np.asarray(Image.fromarray((rng.random((h//4,w//4))*255).astype('u1')).resize((w*N,h*N),Image.BICUBIC)).astype('f4')/255-.5
for P,YB,pit,hang in MAI:
    m=trong(P); s=(Y-YV)/(YB-YV); d=1/s-1; U=(X-XV)/s/pit; k=np.interp(d,hang,range(len(hang)),left=-.01); f=k-np.floor(k)
    pr=np.gradient(k,axis=0).clip(-1,-1e-4)*-N   # số hàng trên mỗi điểm ảnh
    me=1/N; day=.16; nen=np.array([88,90,96],'f4')*(1+.10*van[...,None])*(1.06-.16*np.minimum(f,1))[...,None]   # tấm lót tối dần về phía mè trên
    c=nen; bong=((f>day)&(f<day+.16))[...,None]; c=np.where(bong,c*.66,c); c=np.where((f<day)[...,None],np.array([176,180,188],'f4')*(1-.25*(f/day))[...,None],c)
    u4=U/4-np.floor(U/4); keo=abs(u4-.5)*4*pit*s<1.6; c=np.where(keo[...,None],np.where((f<day)[...,None],c,np.array([140,143,151],'f4')),c)
    C[m]=c[m]; co|=m
    i,j=np.floor(U),np.floor(k).clip(0); ng=np.modf(np.sin(i*12.9+j*78.2)*4375.5)[0]; n=len(hang)-1; q=(j+.75*(1-abs(U)/(abs(U[m]).max()))+.18*abs(ng))/(n+1); a=np.maximum(abs(U-i-.5)*2,abs(f-.5)*2).clip(0,1); tt[m]=(.02+.80*q.clip(0,1))[m]; bk[m]=a[m]
# ngói úp: chạy từ hai đầu mái lên đỉnh, từng viên dài 46 điểm ảnh
for (ax,ay),(bx,by) in (((1905,306),(1138,132)),((1037,160),(1138,132)),((62,224),(686,100)),((1255,222),(686,100))):
    L=np.hypot(bx-ax,by-ay); ex,ey=(bx-ax)/L,(by-ay)/L; t=(X-ax)*ex+(Y-ay)*ey; n=abs((X-ax)*-ey+(Y-ay)*ex); r=np.interp(t,[0,L],[17,9]); m=(n<r)&(t>-34)&(t<L+16)&((Y-ay)*1<30); i=np.floor(t/46); tt[m]=(.86+.13*((i+1)*46/(L+46)).clip(0,1))[m]; bk[m]=np.maximum(abs(t/46-i-.5)*2,n/r)[m]
    kx=(n<1.7)&(t>0)&(t<L); C[kx]=np.array([190,193,200]); 
nho=lambda a:np.asarray(a).reshape(h,N,w,N,-1).mean((1,3)); Cn=nho(C*co[...,None]); a=nho(co); m=M[Y0:Y1,X0:X1]
al=np.asarray(Image.fromarray((m*255).astype('u1')).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(1.1))).astype('f4').copy(); ngoai=np.asarray(Image.fromarray((m*255).astype('u1')).filter(ImageFilter.MaxFilter(9)))>0
gg=g[Y0:Y1,X0:X1]; nen=gg.copy()   # trời, cây sau ngói úp: soi từ ngay phía trên
for x in range(w):
    q=np.flatnonzero(ngoai[:,x])
    if len(q):
        t=q[0]
        for y in q[q<t+48]: nen[y,x]=gg[max(0,2*t-y-1),x]
K=(Cn+nen*(1-a)).clip(0,255); al[Y1-Y0-1:]=0
# dưới mép diềm giữ nguyên ảnh
duoi=np.zeros((h,w),bool); yy,xx=np.mgrid[Y0:Y1,X0:X1]; duoi|=(yy>=229)&(xx>64)&(xx<1176); duoi|=(yy>=312)&(xx<1890); al[duoi]=0
G=np.zeros((h,w,3),'u1'); G[...,0]=(tt[1::N,1::N]*254).round(); G[...,1]=(bk[1::N,1::N]*255).round(); G[...,2]=255; G[al<=4]=0
Image.fromarray(np.dstack([K.round().astype('u1'),al.astype('u1')])).save(ra+'m04n-tho.webp',quality=92,alpha_quality=92,method=5); Image.fromarray(G).save(ra+'m04n-thu-tu.png',optimize=True); print('o',X0/1920,round(Y0/1080,5),[os.path.getsize(ra+k)//1024 for k in ('m04n-tho.webp','m04n-thu-tu.png')])
q=Image.fromarray(gg.astype('u1')); q.paste(Image.fromarray(K.astype('u1')),(0,0),Image.fromarray(al.astype('u1'))); s=Image.new('RGB',(w,h*2)); s.paste(q,(0,0)); s.paste(Image.fromarray(G),(0,h)); s.save(S+'ra/mai-m04.png')
