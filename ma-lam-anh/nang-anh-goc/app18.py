# Tách ảnh n7 của sân giàn gỗ thành nền + hệ số nhân gạch cho app (kết quả = nền + gạch × hệ số)
MA_=open('nang18.py',encoding='utf-8').read();exec(MA_.split("if __name__=='__main__'")[0])
TB={'3060DATANLA001':(134,134,133),'60120STONE003-FP-H+':(226,217,201),'6060PHARAON003-H+':(230,217,193)};HE=1.
net=lambda t:t
def phang_(ma,m):
    k=up(np.maximum(m,mo(m,1.5)*2).clip(0,1))>.0;r=np.zeros((H*TL,W*TL,3),'f4');r[:]=np.array(TB[ma])*HE;return r,None
nen=lambda ma,cao,m,**z:phang_(ma,m)
tuong=bac=lambda ma,m,**z:phang_(ma,m)
S3=('3060DATANLA001','60120STONE003-FP-H+','6060PHARAON003-H+')
HE=.45;A=ra(*S3);HE=.95;B=ra(*S3)
mB=mask([CO]);V=[('san',mS),('via',mL),('bac',np.clip(mB-mL,0,1)),('tuong',mT)];tbs=[TB[S3[0]],TB[S3[1]],TB[S3[1]],TB[S3[2]]]
S_=np.stack([v[1] for v in V]);k=S_.argmax(0);co=(S_.max(0)>.004);K2=np.asarray(Image.fromarray(((k+1)*co).astype('u1')).resize((W*TL,H*TL),0))
co2=np.asarray(Image.fromarray(K2).filter(ImageFilter.MaxFilter(5)));K2=np.where(K2>0,K2,co2);t=np.array([(0,0,0)]+tbs,'f4')[K2];c=K2[...,None]>0
G_=np.where(c,(B-A)/np.maximum(t*.5,1),0).clip(0,1.99);N=(A-G_*t*.45).clip(0,255);print('G',np.percentile(G_,99.9),G_.max(),'am',(A-G_*t*.45).min())
W1,H1=1920,1200;ha=lambda a:np.dstack([np.asarray(Image.fromarray(a[...,i].astype('f4')).resize((W1,H1),Image.LANCZOS)) for i in range(3)])
N1=ha(N).clip(0,255);G1=ha(G_).clip(0,1.99);kk=np.asarray(Image.fromarray(K2.astype('u1')).resize((W1,H1),0));na=np.zeros((H1,W1,3),'u1');na[...,0]=kk*10
R='D:/pg-net/repo/mat-tien/';sv=lambda a,p:Image.fromarray((a+.5).clip(0,255).astype('u1')).save(R+p,quality=93,subsampling=0);sv(N1,'m18n.jpg');sv(G1*128,'m18n-sang.jpg');Image.fromarray(na).save(R+'m18n-na.png',optimize=True)
C=Image.open('../ra/m18-n7.png').convert('RGB');C.resize((216,135),3).save(R+'nho/m18n.jpg',quality=88);print([os.path.getsize(R+f)//1024 for f in('m18n.jpg','m18n-sang.jpg','m18n-na.png')])
T1=np.array([(0,0,0)]+tbs,'f4')[kk];Image.fromarray((N1+T1*G1).clip(0,255).astype('u1')).save('../ra/gg3.png')
# bảng mặt cho mat-tien-canh.js
q=1.2;P=lambda ps:'['+', '.join('['+', '.join('[%g, %g]'%(round(x*q,1),round(y*q,1)) for x,y in p)+']' for p in ps)+']';h=CAO-BAC
Xc,Zc=(699-CX)*(F*h/(783-HO))/F,F*h/(783-HO)
def san_(cao):
    def f(a,b):a/=1000;b/=1000;x=Xc+.6705*a+.7419*b;z=Zc+.7419*a-.6705*b;return (CX+F*x/z,HO+F*cao/z)
    return f
def dung(p,qq,v0):
    g=lambda x,y:np.array([(x-CX)*(h/(y-HO)),F*h/(y-HO)]);p=g(*p);qq=g(*qq);d=(qq-p)/np.hypot(*(qq-p))
    def f(u,v):a=p+d*u/1000;return (CX+F*a[0]/a[1],HO+F*(h-(v0-v)/1000)/a[1])
    return f
O_=lambda f,u0,v0,w,hh:[f(u0,v0),f(u0+w,v0),f(u0+w,v0+hh),f(u0,v0+hh)]
sanp=[(0,1000),(0,800),(230,520),(720,460),(1165,510),(1160,560),(699,783),(1160,1000)]
L=[('san',O_(san_(CAO),0,-1200,3000,1200),(3000,1200),[sanp],', ngang: false, dt: 60'),('via',O_(san_(h),0,-1200,2400,1200),(2400,1200),[LOI],', ngang: false, rieng: 1'),('bac',O_(dung((699,783),(1150,1000),0),0,0,1200,1200),(1200,1200),[CO],', ngang: false'),('tuong',O_(dung((1313,517),(1600,549),2400),0,0,2400,2400),(2400,2400),[TUONG],', lech: true')]
print(",\n".join("  { vung: '%s', na: %d, q: %s, kt: [%d, %d], poly: %s%s }"%(v,(i+1)*10,P([a])[1:-1],b[0],b[1],P(c_),z) for i,(v,a,b,c_,z) in enumerate(L)))
