# Lớp mái chưa lợp và bản đồ thứ tự lợp ngói, dùng chung cho mọi nhà có cảnh dựng. python mai2.py m17|m19 n|d   (cần các lớp của nha.sh; lớp tt cho thứ tự từng viên)
import sys, os, io, subprocess, numpy as np; from PIL import Image, ImageFilter
S='C:/Users/Admin/AppData/Local/Temp/claude/s/982674818686/scratchpad/'; sys.path.insert(0,S+'mla/nha-mai-do'); from ghep_mau import *
m,v=sys.argv[1:3]; ra=S+'nha/mat-tien/'; doc=lambda p: np.load(p).astype('f4'); R=S+f'r/{m}/'
O={'m17':(.23,.08,.94,.44),'m19':(.165,.18,.835,.435)}; NEN={'m17':'m17f','m19':'m19h'}
if v=='n': W,H=1600,1000; o=O[m]; V=f'D:/pg-net/ren/{m}/ph/'; do,sg=doc(V+'do.npy'),doc(V+'sang.npy'); ng=doc(V+'ngoi.npy')[...,1]; t=doc(R+'tN.npy'); li=doc(R+'lN.npy')[...,:3]; lm=doc(R+'lNm.npy')[...,1]; ten=NEN[m]
else: W,H=1200,2134; o=(0,.15,1,.55); do,sg=doc(R+'dDo.npy'),doc(R+'dA.npy'); n0=doc(R+'dNg.npy')[...,1]; t=doc(R+'tD.npy'); li=doc(R+'lD.npy')[...,:3]; lm=doc(R+'lDm.npy')[...,1]; ten=m+'x'
h,w=li.shape[:2]; x0,y0=int(o[0]*W+.5),int(o[1]*H+.5)
tuoi=lambda c:(lambda s:np.clip((s@Y3)[...,None]+(s-(s@Y3)[...,None])*1.16,0,1))(c+.55*c*(1-c)*(c-.42)*2)
la=do[...,3]<.5; K=.92/(np.percentile((sg[...,:3]@Y3)[la],85)/.45); C=tuoi(len_mau(li,K*1.08))
loc=lambda a,*k: np.asarray(__import__('functools').reduce(lambda i,f:i.filter(f),k,Image.fromarray((a*255).astype('u1'))))
mt=loc((t[...,1]>.8)&(t[...,0]<=1.01),ImageFilter.MedianFilter(3),ImageFilter.MedianFilter(3))>127
gan=loc(mt,ImageFilter.MinFilter(3),ImageFilter.MaxFilter(3),ImageFilter.MaxFilter(13))>0   # đèn trong cửa sổ cũng sáng như ngói: bỏ mọi chỗ không gần viên ngói nào
if v=='d': n0=n0*gan; ng=np.zeros((H,W),'f4'); ng[y0:y0+h,x0:x0+w]=n0; np.save(R+'dN.npy',np.dstack([ng]*4))
M=(sachNgoi(ng)[y0:y0+h,x0:x0+w]>.05)&gan
# chỉ giữ ngói thật: vùng mặt nạ ngói, nới 3 điểm
al=loc(M,ImageFilter.MaxFilter(7),ImageFilter.GaussianBlur(1.1)).copy(); mt&=loc(M,ImageFilter.MaxFilter(5))>0
# mọi điểm quanh ngói lấy thứ tự của điểm ngói gần nhất
tt,bk=t[...,0].clip(0,1).copy(),t[...,2].clip(0,1).copy(); co=mt.copy()
for _ in range(12):
    for d in ((0,1),(0,-1),(1,0),(-1,0)):
        n=np.roll(co,d,(0,1))&~co; tt[n]=np.roll(tt,d,(0,1))[n]; bk[n]=np.roll(bk,d,(0,1))[n]; co|=n
tt[~co]=.86; bk[~co]=1
g=np.asarray(Image.open(io.BytesIO(subprocess.check_output(['git','-C',S+'nha','show','HEAD:mat-tien/'+ten+'.jpg']))).convert('RGB')).astype('f4')[y0:y0+h,x0:x0+w]/255 if v=='n' else tuoi(len_mau(sg[y0:y0+h,x0:x0+w,:3],K*1.08))
xa=(al==0)&(loc(M,ImageFilter.MaxFilter(15))>0); print(m,v,'lệch màu quanh mái',(C-g)[xa].mean(0).round(3),abs(C-g)[xa].mean().round(3),'ngói',M.mean().round(3),'có thứ tự',(co&(al>4)).sum()/(al>4).sum(),'tt',np.percentile(tt[mt],[0,5,50,95,100]).round(2))
G=np.zeros((h,w,3),'u1'); G[...,0]=(tt*254).round(); G[...,1]=(bk*255).round(); G[...,2]=255; G[al<=4]=0
Image.fromarray(np.dstack([(C*255+.5).clip(0,255).astype('u1'),al])).save(ra+ten+'-tho.webp',quality=90,alpha_quality=92,method=5); Image.fromarray(G).save(ra+ten+'-thu-tu.png',optimize=True)
print('  o',[round(x0/W,5),round(y0/H,5)],[os.path.getsize(ra+ten+k)//1024 for k in ('-tho.webp','-thu-tu.png')],'KB')
A=Image.fromarray((g*255+.5).clip(0,255).astype('u1')); q=A.copy(); q.paste(Image.fromarray((C*255).astype('u1')),(0,0),Image.fromarray(al)); s=Image.new('RGB',(w,h*3)); s.paste(A,(0,0)); s.paste(q,(0,h)); s.paste(Image.fromarray(G),(0,2*h)); s.save(S+f'ra/mai-{m}-{v}.png')
