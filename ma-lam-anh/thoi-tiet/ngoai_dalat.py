# Canh ngoai cua bep cho tung kieu troi, lam tu chinh anh doi thong bien may Da Lat Yen chon
import numpy as np
from PIL import Image
from ngoai import lin,srgb,mo,em,LW
G='D:/DungPhong/vuon_bien/canh-dalat-bep-yen.jpg'
k=lambda *v:np.array(v,'f4');gh=lambda a,b,m:a*(1-m)+b*m
def tao():
    s=np.asarray(Image.open(G).convert('RGB')).astype('f4')/255;h,w=s.shape[:2];yy,xx=np.mgrid[0:h,0:w].astype('f4');X=xx/w;Y=yy/h;L=s@LW;R,Gr,B=[s[...,i] for i in range(3)]
    hz=.508;troi=1-em(hz-.004,hz+.004,Y);bao=np.maximum(np.maximum(R,Gr),B)
    # cay thong tren nen troi: toi han vung troi quanh no; nui xa: xanh nhat sat chan troi
    nen=mo(np.where(L>.55,L,0),40)/np.maximum(mo((L>.55).astype('f4'),40),.05)
    cay=np.clip(em(.74,.58,L/np.maximum(nen,.3)),0,1)*em(.53,.47,X)*troi;nui=em(.435,.47,Y)*em(.90,.80,L/np.maximum(nen,.3))*troi*(1-cay)
    la=em(-.02,.06,np.minimum(Gr-B,Gr*.9-R*.55));suong=np.clip(em(.42,.62,L)*(1-em(.05,.16,Gr-(R+B)/2)),0,1)*(1-troi)*(Y<.80);hoa=em(-.02,.05,B-Gr*.99)*em(.35,.5,L)*(X<.40)*(Y>.6);suong=suong*(1-hoa)*em(.33,.38,X)
    suong=np.maximum(suong,em(.36,.50,mo(L,1))*(1-troi)*em(.575,.545,Y)*em(.30,.35,X))
    vat=np.clip(cay,0,1)[...,None];sg=suong[...,None];t3=troi[...,None];n3=nui[...,None];t=np.clip(Y/hz,0,1)[...,None]
    am=R-B;ct=L-mo(L,28);may=np.clip(mo(np.clip(am-mo(am,60),0,1)*3+np.clip(ct,0,1)*3,1.5),0,1)*(1-cay)
    # mat troi gan chan troi: xoa vung chay sang trong lop chi tiet
    mt=np.exp(-(((X-.583)/.05)**2+((Y-.45)/.09)**2));may=may*(1-mt);ct=ct*(1-mt)
    def ghep(tr,mn,sm,dat,cy,ho):
        d=gh(dat,sm,sg);d=gh(d,ho,hoa[...,None]);tt=gh(tr,mn,n3);o=gh(d,gh(tt,cy,vat),t3);return np.clip(o,0,1).astype('f4')
    g=L[...,None];ls=lin(s);r={'chieu':np.clip(srgb(ls*k(1.10,.96,.80)),0,1)}
    # nang sang: troi xanh, may trang, suong trang, cay sang mau la
    trung=np.clip(srgb(ls*k(.80,1.02,1.30)*1.45),0,1);tr=gh(k(.33,.56,.84),k(.80,.89,.95),t**1.4);tr=gh(tr,k(.98,.985,.99),(may*.75)[...,None]);S1=np.clip(.93+ct*.9,.6,1)[...,None]*k(.97,.985,1)
    r['nang']=ghep(tr,gh(k(.42,.56,.70),k(.70,.80,.88),.35)+ct[...,None]*.5,S1,trung,np.clip(srgb(ls*k(.85,1.05,1.12)*1.5),0,1),np.clip(srgb(ls*k(.9,1,1.1)*1.35),0,1))
    # mua: may xam thap, suong day, mau bot ruc
    tr=gh(k(.50,.53,.565),k(.72,.745,.76),t**1.3)+((mo(L,6)-mo(L,70))*.45*(1-cay)*(1-mt))[...,None];xam=lambda q,m:gh((q@LW)[...,None],q,m);dat=xam(np.clip(srgb(ls*k(.72,.92,1.15)*.62),0,1),.55);xa=np.clip(em(.86,.52,Y),0,1)[...,None]*(1-t3)*em(.33,.38,X)[...,None];dat=gh(dat,k(.70,.725,.74),xa*.55)
    r['mua']=ghep(tr,k(.62,.655,.68)*1.,np.clip(.74+ct*.5,.5,.85)[...,None]*k(.97,1,1.015),dat,xam(np.clip(srgb(ls*k(.75,.92,1.05)*.55),0,1),.55)+.04,xam(np.clip(srgb(ls*.42),0,1),.55))
    # toi: troi xanh tham, suong mo duoi trang, vai nha kinh trong thung lung con den vang
    tr=gh(k(.030,.045,.088),k(.095,.125,.18),t**2)+np.clip((mo(L,5)-mo(L,60))*.10*(1-cay)*(1-mt),-.02,.04)[...,None]*k(.8,.9,1.1);dat=g*k(.10,.13,.145)+.010
    o=ghep(tr,k(.045,.06,.092)*1.,np.clip(.165+ct*.35,.08,.30)[...,None]*k(.80,.95,1.18),dat,g*k(.07,.085,.09)+.008,g*k(.20,.24,.34)+.01)
    nk=np.clip(em(.60,.80,mo(L,1))*(1-em(.03,.12,np.abs(R-B)))*(Y>.735)*(Y<.86)*(X>.38)*(1-hoa),0,1);o=np.clip(o+lin(np.zeros(1))+(nk*.10+mo(nk,7)*.12)[...,None]*k(1,.74,.40),0,1).astype('f4')
    r['toi']=o;return r
if __name__=='__main__':
    r=tao();np.savez('ngoai_dalat.npz',**r);W=Image.new('RGB',(1100,4*370));[W.paste(Image.fromarray((np.clip(r[q],0,1)*255).astype('u1')).crop((500,0,1500,724)).resize((511,370)) if 0 else Image.fromarray((np.clip(r[q],0,1)*255).astype('u1')).crop((540,0,1640,370+354)).resize((562,370)),((i%2)*550,(i//2)*370)) for i,q in enumerate(r)];W.crop((0,0,1100,740)).save('bep/v_dl.jpg')
