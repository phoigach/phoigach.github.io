# Lớp mái chưa lợp và bản đồ thứ tự lợp ngói cho hiệu ứng tự lát nhà. python mai.py n|d
import sys, os, numpy as np; from PIL import Image, ImageFilter
S='C:/Users/Admin/AppData/Local/Temp/claude/s/982674818686/scratchpad/'; sys.path.insert(0,S+'mla/nha-mai-do'); from ghep_mau import *
v=sys.argv[1]; ra=S+'nha/mat-tien/'; doc=lambda p: np.load(p).astype('f4')
if v=='n': W,H,pi_,gg=1600,1000,5,76; o=(.17,.19,.83,.49); V='D:/pg-net/ren/m16n/ph/'; do,sg=doc(V+'do.npy'),doc(V+'sang.npy'); ng=doc(V+'ngoi.npy')[...,1]; li=doc(S+'r/lN.npy')[...,:3]; ten='m16g'
else: W,H,pi_,gg=1200,2134,-4,99; o=(.08,.28,.92,.48); R=S+'r/'; do,sg=doc(R+'dDo.npy'),doc(R+'dA.npy'); n0=doc(R+'dNg.npy')[...,1]; li=doc(R+'lD.npy')[...,:3]; ten='m16x'
x0,y0=round(o[0]*W),round(o[1]*H); h,w=li.shape[:2]
if v=='d': ng=np.zeros((H,W),'f4'); ng[y0:y0+h,x0:x0+w]=n0; np.save(S+'r/dN.npy',np.dstack([ng]*4))
tuoi=lambda c:(lambda s:np.clip((s@Y3)[...,None]+(s-(s@Y3)[...,None])*1.16,0,1))(c+.55*c*(1-c)*(c-.42)*2)
la=do[...,3]<.5; Yl=sg[...,:3]@Y3; K=.92/(np.percentile(Yl[la],85)/.45); print('gạch',la.mean(),'K',K,'ô',x0,y0,w,h)
C=tuoi(len_mau(li,K*1.08)); M=sachNgoi(ng)[y0:y0+h,x0:x0+w]
m=Image.fromarray(((M>.05)*255).astype('u1')).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(1.1)); al=np.asarray(m).copy()
# bản đồ: tia nhìn cắt mái trước và hai ô văng
ZE,NX,NY,OV,DY=3.8,6.2,9.0,.75,14.6; T=np.tan(np.radians(31)); c,s=np.cos(np.radians(31)),np.sin(np.radians(31)); B,L=.30,.345; EX=NX+OV; EY0,ZT=-OV+DY,ZE+.10; HM=(NY+2*OV)/2; dd=HM/c
b=np.radians(pi_); f=np.array([0,np.cos(b),np.sin(b)]); r=np.array([1,0,0.]); u=np.cross(r,f); F=max(W,H)/2/np.tan(np.radians(gg)/2)
X,Y=np.meshgrid(np.arange(x0,x0+w)+.5,np.arange(y0,y0+h)+.5); D=f+((X-W/2)/F)[...,None]*r+((H/2-Y)/F)[...,None]*u; may=np.array([0,0,1.5])
def cat(g):   # u theo x, v theo chiều dốc
    n=np.array([0,-s,c]); t=((g-may)@n)/(D@n); P=may+D*t[...,None]; return t,P[...,0],(P-g)@np.array([0,c,s])
tt=np.full((h,w),.86,'f4'); bk=np.zeros((h,w),'f4')
def vien(ma,U,Vv,j0,j1,a0,a1,rong):
    i,j=np.floor(U/B),np.clip(np.floor(Vv/L),0,None); rd=np.maximum(abs(U/B-i-.5)*2,np.where(Vv<0,0,abs(Vv/L-j-.5)*2)).clip(0,1); ngau=np.modf(np.sin(i*12.9+j*78.2)*4375.5)[0]
    q=(j-j0+.75*(1-abs(i*B)/rong)+.18*abs(ngau))/(j1-j0+1); tt[ma]=(a0+(a1-a0)*q.clip(0,1))[ma]; bk[ma]=rd[ma]
t1,U,Vv=cat(np.array([0,EY0,ZT])); mt=(Vv>-.32)&(Vv<dd-.10)&(abs(U)<EX-Vv*c-.10)
# phần mái chính bị mái hiên che: mép hiên nằm trước, tính là ngói úp
HX=2.35+.55; TH=np.tan(np.radians(33)); yh=-2.45-.62+DY+.0; P=may+D*((yh-may[1])/D[...,1])[...,None]; hien=(P[...,2]>ZT-.3)&(P[...,2]<ZT+(HX-abs(P[...,0]))*TH+.15)&(abs(P[...,0])<HX+.02)
vien(mt&~hien,U,Vv,0,np.floor(dd/L),.10,.84,EX)
t2,U2,V2=cat(np.array([0,-.62+DY,3.16])); ov=np.zeros_like(mt)
z2=(may+D*t2[...,None])[...,2]
for a in ((-5.05,-3.15),(3.15,5.05)): ov|=(U2>a[0]-.6)&(U2<a[1]+.6)&(V2>-.4)&(V2<1.0)&(z2<3.75)
ov&=~(mt&~hien)
vien(ov,U2,V2,0,2,0,.14,6)
up=~(mt&~hien)&~ov; k=np.floor((ZT+3.4-(may+D*(14/D[...,1])[...,None])[...,2])/.17); tt[up]=(.86+.14*(1-k/k[up].max()).clip(0,1))[up]
if v=='n':   # nền trời, cây lộ ra chỗ gờ ngói cũ: soi từ ngay phía trên của ảnh đang dùng, cây của lần dựng mới không khớp từng lá
    g0=np.asarray(Image.open(ra+'m16g.jpg').convert('RGB')).astype('f4')[y0:y0+h,x0:x0+w]/255; nen=(al>0)&~((Vv<dd)&(abs(U)<EX-Vv*c+.02))&~((P[...,2]<ZT+(HX-abs(P[...,0]))*TH+.05)&(abs(P[...,0])<HX+.06))&~ov
    for x in np.flatnonzero(nen.any(0)):
        q=np.flatnonzero(al[:,x]>0); q=q[q<235]
        if not len(q): continue
        for yy in np.flatnonzero(nen[:235,x]): C[yy,x]=g0[max(0,2*q[0]-yy-1),x]
G=np.zeros((h,w,3),'u1'); G[...,0]=(tt*254).round(); G[...,1]=(bk*255).round(); G[...,2]=np.where(al>4,255,0); G[al<=4]=0
Image.fromarray(np.dstack([(C*255+.5).clip(0,255).astype('u1'),al])).save(ra+ten+'-tho.webp',quality=90,alpha_quality=92,method=5); Image.fromarray(G).save(ra+ten+'-thu-tu.png',optimize=True)
Image.fromarray(G).save(S+f'ra/map-{v}.png'); print([round(a,5) for a in (x0/W,y0/H,(x0+w)/W,(y0+h)/H)],[os.path.getsize(ra+ten+k)//1024 for k in ('-tho.webp','-thu-tu.png')])
g=Image.open(ra+'m16g.jpg').convert('RGB').crop((x0,y0,x0+w,y0+h)) if v=='n' else Image.fromarray((tuoi(len_mau(sg[y0:y0+h,x0:x0+w,:3],K*1.08))*255).astype('u1')); q=g.copy(); q.paste(Image.fromarray((C*255).astype('u1')),(0,0),Image.fromarray(al)); s_=Image.new('RGB',(w,h*3)); s_.paste(g,(0,0)); s_.paste(q,(0,h)); s_.paste(Image.fromarray(G),(0,2*h)); s_.save(S+f'ra/mai-{v}.png')
