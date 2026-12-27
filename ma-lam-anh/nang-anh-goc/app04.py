# Tách ảnh n4 thành hai lớp cho app: nền (gạch đen) và hệ số nhân gạch; kết quả = nền + gạch × hệ số
import re,sys
MA_=open('nang04.py',encoding='utf-8').read().split("if __name__=='__main__'")[0];exec(MA_)
from concurrent.futures import ThreadPoolExecutor
mo=lambda a,s_:a;net=lambda t:t;nen_=lambda c:c
TB={'8080DONGVAN007-FP-H+':(234,223,202),'60120STONE004-FP-H+':(112,74,47),'3060DATANLA001':(134,134,133)};HE=1.
def phu(ma,m,uv,**z):
    r=np.zeros((H,W,3),'f4');r[m>0]=np.array(TB[ma])*HE;return r,None
def chay(h):
    global HE;HE=h;return ra('8080DONGVAN007-FP-H+','60120STONE004-FP-H+','3060DATANLA001','8080DONGVAN007-FP-H+')
exec(MA_[MA_.index('\ndef ra('):MA_.index('REF=np.array')].replace('.clip(0,255)\n','\n'),globals())
A=chay(.8);B=chay(1.2);kc=1-cay
V=[('tuong',mask(TUONG,CS)+mask([[(762.5,293),(860,293),(860,309),(762.5,309)],[(1075,293),(1178,293),(1178.3,309),(1075,309)]],CS),TB['8080DONGVAN007-FP-H+']),('nhan',mask(CHAN,CS),TB['60120STONE004-FP-H+']),('c1',mask(COT[:2],DEN),TB['60120STONE004-FP-H+']),('c2',mask(COT[2:],DEN),TB['60120STONE004-FP-H+']),('h',mask(HONG),TB['60120STONE004-FP-H+']),('via',mask(MAT,[COT[1],COT[3],HONG[1]]),TB['8080DONGVAN007-FP-H+']),('b1',mask(BAC1),TB['60120STONE004-FP-H+']),('b2',mask(BAC2),TB['60120STONE004-FP-H+']),('san',mask(SAN),TB['3060DATANLA001'])]
S_=np.stack([v[1] for v in V]);k=S_.argmax(0);co=S_.max(0)>.02;tb=np.array([v[2] for v in V],'f4')[k]*co[...,None]
Gx=np.where(co[...,None],(B-A)/np.maximum(tb*.4,1),0).clip(0,1.99);N=(A-Gx*tb*.8).clip(0,255);print('G max',Gx.max(),'p99.9',np.percentile(Gx,99.9))
W1,H1=1920,1080;co_=lambda a:np.dstack([np.asarray(Image.fromarray(a[...,i].astype('f4')).resize((W1,H1),Image.LANCZOS)) for i in range(3)])
N1=co_(N);N1=(N1+(N1-np.asarray(Image.fromarray(N1.clip(0,255).astype('u1')).filter(ImageFilter.GaussianBlur(1))).astype('f4'))*.3).clip(0,255)*1.
G1=co_(Gx).clip(0,1.99);kk=np.asarray(Image.fromarray(((k+1)*co).astype('u1')).resize((W1,H1),Image.NEAREST));na=np.zeros((H1,W1,3),'u1');na[...,0]=kk*10
R='D:/pg-net/repo/mat-tien/';sv=lambda a,p:Image.fromarray((a+.5).clip(0,255).astype('u1')).save(R+p,quality=93,subsampling=0)
sv(N1,'m04n.jpg');sv(G1*128,'m04n-sang.jpg');Image.fromarray(na).save(R+'m04n-na.png',optimize=True)
C=Image.open('../ra/m04-n4.png').convert('RGB');C.resize((216,122),3).crop((0,0,216,122)).resize((216,135),3).save(R+'nho/m04n.jpg',quality=88)
import os;print([os.path.getsize(R+f)//1024 for f in('m04n.jpg','m04n-sang.jpg','m04n-na.png')])
T1=np.array([v[2] for v in V],'f4')[np.maximum(kk.astype(int)-1,0)]*(kk>0)[...,None];Image.fromarray((N1+T1*G1).clip(0,255).astype('u1')).save('../ra/gg2.png')
