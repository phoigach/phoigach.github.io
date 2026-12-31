# Canh ngoai cua cho tung kieu troi, lam tu chinh anh bien Yen chon (cung bai bien, cung goc nhin)
import numpy as np
from PIL import Image,ImageFilter
G='D:/DungPhong/vuon_bien/canh-bien-yen-rong.jpg'
lin=lambda s:np.where(s<=.04045,s/12.92,((s+.055)/1.055)**2.4)
srgb=lambda x:np.where(x<=.0031308,x*12.92,1.055*np.maximum(x,1e-9)**(1/2.4)-.055)
LW=np.array([.2126,.7152,.0722],'f4')
def mo(a,r):   # lam mo gan Gauss: ba lan trung binh hop bang tong don, nhanh
    a=np.asarray(a,'f4');q=a.astype('f8');n=max(1,int(round(r*.97)))
    for _ in range(3):
        for x in(0,1):
            p=[(0,0)]*q.ndim;p[x]=(n+1,n);c=np.cumsum(np.pad(q,p,'edge'),x);k=2*n+1;t=lambda i,j:tuple(slice(i,j) if y==x else slice(None) for y in range(q.ndim));q=(c[t(k,None)]-c[t(None,-k)])/k
    return q.astype('f4')
def em(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def tao():
    s=np.asarray(Image.open(G).convert('RGB')).astype('f4')/255;h,w=s.shape[:2];yy,xx=np.mgrid[0:h,0:w].astype('f4');hz=.5475*h;x0=.4785*w
    X=xx/w;troi=1-em(hz-1.5,hz+1.5,yy);R,Gr,B=[s[...,k] for k in range(3)]
    # vet nang duoi mat troi: ha ve muc hai ben cua chinh hang do
    L=s@LW;ben=((X>.36)&(X<.41))|((X>.56)&(X<.61));nen=(L*ben).sum(1,keepdims=True)/ben.sum(1,keepdims=True);Lm=mo(L,14);vet=np.exp(-((xx-x0)/(.035*w+.12*np.maximum(yy-hz,0)))**4)*(1-troi);Lf=L-vet*np.maximum(Lm-nen,0)
    trai=em(.38,.34,X);cay=np.clip(em(.02,.10,Gr-B)*em(.66,.50,L)*trai+em(.30,.20,L)*em(.42,.36,X),0,1)*troi
    ho=((R-Gr>.22)&(B-Gr>.05)&(X<.14)).astype('f4');thap=np.clip((em(.03,.10,Gr-B)*em(.55,.45,L)+em(.26,.18,L))*em(.20,.14,X)*(1-troi)+ho+cay*(1-troi),0,1)
    vat=np.clip(np.maximum(cay,thap),0,1)[...,None]                       # cay, hoa: giu mau that cua no
    dao=(em(.30,.22,mo(L,1))*(yy>.50*h)*(yy<hz+2)*(X>.12)*(X<.46)*.0+((yy>.518*h)&(yy<hz)).astype('f4')*em(.02,.06,mo(L,40)-L)*(X>.12)*(X<.45))   # dao xa
    bo=np.interp(X[0],[0,.09,.15,.25,.36,.5,.7,.85,1],[.56,.60,.68,.76,.812,.848,.84,.82,.79])*h;cat=em(-6,10,yy-bo-0*xx)
    nm=np.where(yy<hz+4,0,1);bot=em(.03,.15,Lf-mo(Lf,24))*(1-troi)*em(hz+6,hz+40,yy)*(1-cat*.8);ct=Lf-mo(Lf,50)
    am=R-B;may=np.clip(mo(np.abs(L-mo(L,45))*5+np.clip(am-mo(am,70),0,1)*2.2,1.2),0,1);t=np.clip(yy/hz,0,1)[...,None];u=np.clip((yy-hz)/(h-hz),0,1)[...,None];k=lambda *v:np.array(v,'f4');gh=lambda a,b,m:a*(1-m)+b*m
    def ghep(tr,nuoc,ca,cy,mdao):
        o=gh(gh(nuoc,ca,cat[...,None]),gh(tr,mdao,dao[...,None]),troi[...,None]);return np.clip(gh(o,cy,vat),0,1).astype('f4')
    r={'chieu':np.clip(srgb(lin(s)*k(1.10,.97,.80)),0,1)}
    tr=gh(k(.30,.53,.80),k(.76,.87,.94),1-(1-t)**1.25);c=np.clip(.90+.9*(L-mo(L,30)),.70,1)[...,None]*k(1,.995,.985);m=(may*em(1.02,.80,yy/hz)*(1-cay))[...,None]*.85
    nuoc=gh(k(.15,.42,.58),k(.45,.70,.72),1-(1-u)**1.6)+ct[...,None]*.85;nuoc=gh(nuoc,np.broadcast_to(k(.96,.975,.98),nuoc.shape),bot[...,None]*.85);ca=k(.86,.79,.69)*np.clip(.98+ct*1.3,.55,1.13)[...,None]
    r['nang']=ghep(gh(tr,c,m),nuoc,ca,np.clip(s*k(1.0,1.10,1.12)*1.12,0,1),k(.46,.58,.68)*1.)
    mt=mo(L,5)-mo(L,60);tr=gh(k(.47,.51,.55),k(.70,.73,.745),t**1.5)+(mt*.55*(1-cay))[...,None];suong=np.exp(-(yy-hz)/(.10*h))[...,None]*(1-troi[...,None])
    nuoc=gh(k(.36,.43,.45),k(.50,.55,.55),u)+ct[...,None]*.6;nuoc=gh(nuoc,np.broadcast_to(k(.80,.82,.82),nuoc.shape),bot[...,None]*.7);nuoc=gh(nuoc,k(.68,.71,.725),suong*.85);ca=k(.53,.50,.455)*np.clip(1+ct*1.1,.6,1.2)[...,None]
    g=(s@LW)[...,None];r['mua']=ghep(tr,nuoc,ca,gh(np.broadcast_to(g,s.shape),s,.55)*k(.80,.86,.84)*.85+.05,k(.60,.64,.66)*1.)
    tr=gh(k(.030,.045,.085),k(.085,.115,.165),t**2.2)+np.clip(mt*.10*(1-cay),-.03,.05)[...,None]*k(.8,.9,1.1);nuoc=gh(k(.045,.065,.10),k(.055,.075,.105),u)+ct[...,None]*.10*k(.8,.95,1.15);nuoc=gh(nuoc,np.broadcast_to(k(.22,.26,.32),nuoc.shape),bot[...,None]*.6);ca=k(.105,.105,.115)*np.clip(1+ct*1.2,.6,1.3)[...,None]
    r['toi']=ghep(tr,nuoc,ca,g*k(.10,.13,.13)+.012,k(.035,.047,.075)*1.)
    return r
if __name__=='__main__':
    r=tao();np.savez('ngoai.npz',**r);W=Image.new('RGB',(1100,4*370));[W.paste(Image.fromarray((np.clip(r[k],0,1)*255).astype('u1')).resize((1100,367)),(0,i*370)) for i,k in enumerate(r)];W.save('v_ngoai.jpg')
