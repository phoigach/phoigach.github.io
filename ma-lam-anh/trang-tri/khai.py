# Khai phòng, màu và hoa văn của từng phong cách cho phần đồ trang trí
import numpy as np
PHONG=dict(khach=((5.6,2.8,5.6),(3.15,1.45,3.0)),ngu=((4.6,2.8,5.6),(2.7,1.45,3.5)),bep=((4.2,2.7,3.9),(2.75,1.45,2.45)),tam=((2.8,2.6,3.2),(1.5,1.45,2.0)))
h=lambda s:tuple(((int(s[i:i+2],16)/255+.055)/1.055)**2.4 for i in(0,2,4))
VANG=(.83,.60,.30);DEN=(.035,.035,.038);MO=(.62,.60,.57)
CACH=dict(
 modern=dict(kim=DEN,go=h('4a3a2e'),vai=h('8f8a83'),mat=h('d9d5cf'),ban='kim',den='cong',tham=('soc','dcd8d0','a09a91','6b6762'),tranh=('d9d3c8','3b3a39','b9743c','8f8a83'),sach=(h('3f4a4c'),h('b9743c'),h('d8d2c6'))),
 scandinavian=dict(kim=h('d8d4cc'),go=h('b98a56'),vai=h('d9cfbd'),mat=h('efece6'),ban='go',den='bachan',tham=('thoi','e6dfd2','9c9283','c9bfae'),tranh=('efe9dd','6f8a63','c9a77c','3f4a3f'),sach=(h('7c9a72'),h('e4dac8'),h('b98a56'))),
 luxury=dict(kim=VANG,go=h('5a3d28'),vai=h('e6dccb'),mat=h('ece7de'),ban='kim',den='cong',tham=('van','e6dfd3','c4b192','6f8a84'),tranh=('ece4d6','1f4a44','c19a55','a85f2d'),sach=(h('1f4a44'),h('c19a55'),h('ece4d6'))),
 marblekim=dict(kim=VANG,go=h('5b4030'),vai=h('d8cfc2'),mat=h('efeae2'),ban='kim',den='thang',tham=('van','e6e0d7','c6baaa','a3978a'),tranh=('ece6dc','b8925a','8d8074','3e3a36'),sach=(h('8d8074'),h('efe8dc'),h('b8925a'))),
 sangam=dict(kim=VANG,go=h('6a4a33'),vai=h('d9c6ab'),mat=h('efe7da'),ban='kim',den='thang',tham=('soc','e0d3bf','b99a78','8a6a4d'),tranh=('ecdfca','a9714a','c9a56f','5d4635'),sach=(h('a9714a'),h('ecdfca'),h('5d4635'))),
 heritage=dict(kim=h('8a6a3a'),go=h('2e1c13'),vai=h('c9b48f'),mat=h('3a251a'),ban='go',den='bachan',tham=('co','9a4a38','dcc08c','3d5a4e'),tranh=('e2cf9f','23514a','a8452a','2e1c13'),sach=(h('23514a'),h('a8452a'),h('c8a467'))),
 indochine=dict(kim=h('9a7440'),go=h('35200f'),vai=h('d8c6a0'),mat=h('4a2f1c'),ban='go',den='bachan',tham=('co','3f6f5a','dcc79a','ddd0b2'),tranh=('e8dbb9','2f6b4f','c98a3a','35200f'),sach=(h('2f6b4f'),h('c98a3a'),h('e8dbb9'))),
 tancodien=dict(kim=VANG,go=h('7a5a3c'),vai=h('e2d2b8'),mat=h('4a342c'),ban='kim',den='thang',tham=('van','e4d8c6','b39a80','c9b190'),tranh=('efe6d6','b08a55','8d3f35','6b5a4a'),sach=(h('8d3f35'),h('efe6d6'),h('b08a55'))))
# Bếp, phòng tắm: màu cánh tủ, kiểu cánh (phang: trơn; khung: có khung nổi), màu tủ lạnh, độ bóng kim loại của tủ lạnh, khăn
TU=dict(
 modern=(h('7d7d7b'),'phang',h('4b4d4f'),.9,(h('8b8a88'),h('dcd8d0'))),
 scandinavian=(h('be9a66'),'go',h('e9e4d9'),0,(h('a9bd92'),h('ece6da'))),
 luxury=(h('e6ddcf'),'khung',h('b9ad9a'),.9,(h('b08d6c'),h('eee6da'))),
 indochine=(h('1f4a35'),'khung',h('2b2d2c'),.8,(h('1f5a3d'),h('e6dcc4'))),
 heritage=(h('3a2418'),'khung',h('2a2523'),.8,(h('c98f2c'),h('e6dcc4'))),
 tancodien=(h('e8dfcd'),'khung',h('c9b596'),.9,(h('a87f5a'),h('f0e8da'))),
 sangam=(h('dccbb0'),'phang',h('2b2c2e'),.8,(h('a9714a'),h('ecdfca'))),
 marblekim=(h('55331f'),'go',h('2b2c2e'),.8,(h('8d8074'),h('efe8dc'))))
# Mỗi phong cách một kiểu bày: đồ pha (caphe, tra), tường trên tủ thấp (ke1, ke2, tranh), cạnh cửa bếp (ke, ban), kệ phòng tắm (ke, tu), bình lớn, cây nhỏ
BAY=dict(
 modern=('caphe','ke1','ke','ke','ceramic_vase_03','potted_plant_04'),
 scandinavian=('caphe','ke2','ke','ke','ceramic_vase_02','potted_plant_04'),
 luxury=('caphe','tranh','ban','tu','brass_vase_01','potted_plant_04'),
 indochine=('tra','ke1','ban','ke','antique_ceramic_vase_01','potted_plant_01'),
 heritage=('tra','tranh','ke','tu','ceramic_vase_02','potted_plant_01'),
 tancodien=('tra','tranh','ban','tu','brass_vase_03','potted_plant_01'),
 sangam=('caphe','ke2','ban','ke','ceramic_vase_01','potted_plant_04'),
 marblekim=('caphe','tranh','ke','tu','ceramic_vase_04','potted_plant_04'))
def hoa_tham(T,dx,dz,tron=0):
    k,*M=T;A,B,C=[np.array(h(m),np.float32) for m in M];W,H=int(dx*420),int(dz*420);y,x=np.mgrid[0:H,0:W].astype(np.float32);x=(x+.5)/420;y=(y+.5)/420;r=np.random.default_rng(7)
    mep=np.maximum(dx/2-np.hypot(x-dx/2,y-dz/2),0) if tron else np.minimum(np.minimum(x,dx-x),np.minimum(y,dz-y));o=np.zeros((H,W,3),np.float32)+A;q=lambda m,c,t=1.:o.__setitem__(m,o[m]*(1-t)+c*t)
    if k=='soc':   # ô vuông sọc ngang, sọc dọc xen kẽ
        s=.4;i=(x//s).astype(int);j=(y//s).astype(int);t=np.where((i+j)%2==0,x%s,y%s);q((t%.05)<.022,B,.85);q(((i*3+j*5)%7==0)&((t%.05)<.022),C)
    elif k=='thoi': # lưới quả trám, tua mềm
        a=np.abs(((x+y)/.42)%1-.5);b=np.abs(((x-y)/.42)%1-.5);q((a<.035)|(b<.035),B,.8);q((a<.06)&(b<.06),C);q((mep<.07)&(mep>.05),B,.8)
    elif k=='van':  # vảy quạt thanh mảnh, viền trơn hai lớp
        g=.3;t=mep>.12
        for j in range(int(dz/g*2)+3):   # hàng dưới đè hàng trên
            yy=(j-1)*g/2;u=((x-dx/2+(j%2)*g/2+g/2)%g)-g/2;rr=np.hypot(u,y-yy);m=t&(rr<g/2)&(y>=yy-g/2)&(y<yy+.001);q(m,A)
            for e in(.98,.72,.46,.2):q(m&(np.abs(rr-e*g/2)<(.0055 if e>.9 else .0035)),B if e>.9 else C,.95 if e>.9 else .75)
        q((mep<.12),A);q((mep<.12)&(mep>.105)|(mep<.05)&(mep>.042),B)
    else:           # thảm cổ điển: viền nhiều lớp, hoa nhỏ tám cánh, màu phai nhẹ
        import cv2
        q(mep<.27,C);q((mep<.285)&(mep>.262)|(mep<.05)&(mep>.034)|(mep<.075)&(mep>.068),B)
        def hoa(u,v,c1,c2,m,k):rr=np.hypot(u,v)/k;an=np.arctan2(v,u);q(m&(rr<.62+.38*np.cos(8*an)**2),c1);q(m&(rr<.45),c2);q(m&(rr<.22),c1)
        g=.115;hoa((x%g)-g/2,(y%g)-g/2,B,A,(mep<.225)&(mep>.11),.034)
        s=.2;i=((x-dx/2)//(s/2)+(y-dz/2)//(s/2)).astype(int);t=mep>.3;u=(x-dx/2+s/2)%s-s/2;v=(y-dz/2+s/2)%s-s/2;q(t&(np.abs(np.abs(u)+np.abs(v)-s/2)<.004),B,.6);hoa(u,v,B,C,t,.045);u=(x-dx/2)%s-s/2;v=(y-dz/2)%s-s/2;hoa(u,v,C,A,t,.028)
        X,Y=(x-dx/2)/(dx*.27),(y-dz/2)/(dz*.3);e=np.abs(X)+np.abs(Y)+.05*np.cos(np.arctan2(Y,X)*16);q(e<1,C);q(np.abs(e-.94)<.025,B);q(e<.72,A);q(np.abs(e-.68)<.02,B);hoa(x-dx/2,y-dz/2,B,C,e<.7,.17)
        hoa(((x-dx/2)+.05)%.1-.05,((y-dz/2)+.05)%.1-.05,B,A,(e>.75)&(e<.9),.02);z=cv2.GaussianBlur(r.normal(0,1,(H,W)).astype(np.float32),(0,0),14);t=np.clip(.16+.1*z/z.std(),0,.45)[...,None];tb=o.mean((0,1));o[:]=o*(1-t)+(A*.6+tb*.4)*t
    return o*(1+r.normal(0,.05,(H,W,1)).astype(np.float32))
def hoa_tranh(M,so,tl):
    A,B,C,D=[np.array(h(m),np.float32) for m in M];H=700;W=int(H*tl);y,x=np.mgrid[0:H,0:W].astype(np.float32);x=(x/W-.5)*tl;y=y/H-.5;r=np.random.default_rng(40+so);o=np.zeros((H,W,3),np.float32)+A
    g=sum(np.sin(x*f*6*np.cos(a)+y*f*6*np.sin(a)+p)/f for f,a,p in zip((1,2,3.3,5,9),r.uniform(0,6.28,5),r.uniform(0,6.28,5)))
    def hinh(m,c):o[m]=c*(1+.10*g[m][...,None])
    k=min(tl,1);s=1 if so%2 else -1
    if so%2==0:   # tranh đi cặp: bức thứ hai là khung vòm lồng nhau, không lặp lại hình của bức đầu
        vom=lambda x0,r,d:(np.abs(x-x0)<r)&((y>d)|(np.hypot(x-x0,y-d)<r))
        hinh(np.hypot(x-.2*k,y+.27)<.085*k,D)
        for r_,m in((.27,C),(.205,A),(.15,B),(.09,A)):hinh(vom(-.06*k,r_*k,-.02),m)
        hinh(y>.27+.03*np.sin(x*5/k+so),D);v=np.minimum(tl/2-np.abs(x),.5-np.abs(y));o[v<.07]=np.array((.86,.84,.8));return np.clip(o*(1+r.normal(0,.035,(H,W,1)).astype(np.float32)),0,1)
    hinh(np.hypot(x-.13*s*k,y+.17)<.2*k,C);hinh(y>.08+.09*np.sin(x*4.2/k+so),B);hinh(y>.24+.07*np.sin(x*5/k+2+so),D);hinh(np.abs(np.hypot((x+.16*s*k)*1.2,y-.02)-.24*k)<.006,D)
    v=np.minimum(tl/2-np.abs(x),.5-np.abs(y));o[v<.07]=np.array((.86,.84,.8));return np.clip(o*(1+r.normal(0,.035,(H,W,1)).astype(np.float32)),0,1)
# Đồ treo cạnh cửa phòng tắm: ao (áo choàng), vong (thanh inox, khăn phẳng), non (nón lá, khăn phẳng)
TREO=dict(sangam='ao',luxury='ao',tancodien='ao',modern='vong',marblekim='vong',scandinavian='ao',indochine='non',heritage='vong')
