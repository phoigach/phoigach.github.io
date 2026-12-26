# troi19.py <vào> <ra>: m19, làm bầu trời phía ngoài nhà (kinh 60 vòng qua 180 tới -26) thành một màu chuyển êm: bỏ quầng sáng quanh cây, vệt sáng dọc, dây điện đứt đoạn. Giữ nguyên cổng, trụ, hàng rào
import cv2,numpy as np,sys
a=cv2.imread(sys.argv[1]); PH,PW=a.shape[:2]; S=PW/360; a=np.roll(a,-int(240*S),1)  # cột 0 = kinh 60
W=int(274*S); y9=int(PH/2+2*S); z=a[:y9,:W].copy(); c0,c1,r0,r1=int(136.7*S),int(139.5*S),int(PH/2-41*S),int(PH/2-11.3*S); v=np.linspace(0,1,c1-c0)[None,:,None]; z[r0:r1,c0:c1]=z[r0:r1,c0-3:c0].mean(1,keepdims=True)*(1-v)+z[r0:r1,c1:c1+3].mean(1,keepdims=True)*v   # bỏ cột ăng ten mờ
f=z.astype(np.int16); b,g,r=f[...,0],f[...,1],f[...,2]; lum=f.sum(2)/3; el=((PH/2-np.arange(y9)-.5)/S)[:,None]; lon=(60+np.arange(W)/S)[None]
ss=lambda x,u,v:np.clip((x-u)/(v-u),0,1)
xanh=ss(b-r,14,32)*ss(b-g,2,10)*ss(lum,70,110); nhat=ss(lum,135,170)*ss(b-r,-6,2)*ss(b-g,-8,0); s=np.maximum(xanh,nhat).astype(np.float32)
day=np.interp(lon,[60,95,120,121,155,156,186,187,254,256,334],[8,8,9,12.6,12.6,14,14,12.5,12.5,12,12]); s*=ss(el,day,day+np.interp(lon,[118,122,155,186],[3,1.2,1.2,5]))
def cot(t0,t1):   # màu trời theo vĩ độ
    q=(lon[0]>=t0)&(lon[0]<t1); C={}
    for y in range(0,y9,4):
        m=(s[y,q]>.9)&(xanh[y,q]>.5)
        if m.sum()>60: C[y]=np.median(z[y,q][m],0)
    k=sorted(C); V=np.array([C[y] for y in k]); o=np.stack([np.interp(np.arange(y9),k,V[:,c]) for c in range(3)],1).astype(np.float32); p=int(8*S); o=np.pad(o,((p,p),(0,0)),'edge')[:,None]; return cv2.GaussianBlur(o,(1,0),0,sigmaY=1.6*S)[p:-p]
k=ss(lon,80,315); k=(k*k*(3-2*k))[...,None]; M=cot(62,100)*(1-k)+cot(212,250)*k
# dây điện đứt đoạn
day2=((el>18.6)&(el<23.6))&(((lon>186)&(lon<197.6))|((lon>199.2)&((lon<200.4)|((lon<253)&((el>22.1)|(lon>213.5)))))) & ~((lon>233)&(lon<237)&(el<20.4)) & ~((lon>199.2)&(lon<214)&(el<20.8)); s[day2]=1
s[(el>27)&(lon<196)]=1; s[(el>40)&(lon<258)]=1
dua=(1-s).copy()
no=cv2.GaussianBlur(np.random.default_rng(6).normal(size=(y9,W)).astype(np.float32),(0,0),7); no/=no.std(); s=np.maximum(s,ss(el+no*.7,14.2,15.2)*ss(lon,104,108)*ss(-lon,-158,-157))   # cây nhòe cạnh cổng
cong=np.zeros((y9,W),np.uint8); cv2.fillPoly(cong,[np.int32([((x-60)*S,PH/2-e*S) for x,e in [(149.9,18.1),(151.2,20),(156,22.95),(169,23.55),(184.3,23.85),(186.8,22),(190.2,19.4),(190,17),(188,16),(188,10),(153,10),(153,15.8)]])],1,cv2.LINE_AA); s[cong>0]=0
s=cv2.GaussianBlur(s,(0,0),.8)*np.minimum(ss(lon,60,66),ss(-lon,-334,-326)); R=np.random.default_rng(1); hat=cv2.GaussianBlur(R.normal(0,1.2,(y9,W)).astype(np.float32),(0,0),.7)[...,None]; s=s[...,None]
a0=z*(1-s)+(M+hat)*s
# hai cây dừa rõ nét (kinh 277..311) lật lại, đặt sau rào cạnh cổng
C=lambda d:int((d-60)*S); n=C(310.5)-C(277); u=np.arange(n)/S; e0=slice(int(PH/2-29*S),int(PH/2-11.3*S)); m=dua[e0,C(277):C(277)+n][:,::-1]*np.minimum(ss(u,.2,1.5),ss(n/S-u,.2,1.5))[None]*ss(el[e0],11.4,12.6)*ss(-el[e0],-27.5,-26.5); m=np.where(cong[e0,C(119):C(119)+n]>0,0,m)[...,None]; k0=z[e0,C(277):C(277)+n][:,::-1]; a0[e0,C(119):C(119)+n]=a0[e0,C(119):C(119)+n]*(1-m)+k0*m; z=np.uint8(np.clip(a0,0,255)); s=s*0
a[:y9,:W]=np.uint8(np.clip(z*(1-s)+(M+hat)*s,0,255)); a=np.roll(a,int(240*S),1); cv2.imwrite(sys.argv[2],a)
