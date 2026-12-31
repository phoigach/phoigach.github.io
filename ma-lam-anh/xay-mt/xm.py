# Mặt xi măng cho lúc nhà chưa ốp lát (hiệu ứng tự lát nhà): 3 ô nền 3 x 3 m, 1 mảng tường tô 13 x 13 m. Tự tính, không lấy ảnh ngoài
import numpy as np; from PIL import Image, ImageFilter
ra='C:/Users/Admin/AppData/Local/Temp/claude/s/982674818686/scratchpad/nha/mat-tien/'
def nh(n,mu,g,seed):   # nhiễu tuần hoàn, phổ f^-mu, bỏ sóng dài hơn 1/g khung
    r=np.random.default_rng(seed); f=np.hypot(*np.meshgrid(np.fft.fftfreq(n)*n,np.fft.fftfreq(n)*n)); f[0,0]=1
    a=np.fft.ifft2(np.fft.fft2(r.normal(size=(n,n)))*np.where(f<g,0,f**-mu)).real; return a/a.std()
def vet(n,so,seed,dai,day):   # vệt bay thép: cung tròn mờ
    from PIL import ImageDraw
    r=np.random.default_rng(seed); o=np.zeros((n,n),'f4')
    for k in range(4):
        im=Image.new('L',(n,n),0); d=ImageDraw.Draw(im)
        for _ in range(so//4):
            x,y=r.uniform(-.1,1.1,2)*n; R=r.uniform(.5,1)*dai; a=r.uniform(0,360); d.arc([x-R,y-R,x+R,y+R],a,a+r.uniform(25,70),fill=int(r.uniform(60,255)),width=int(r.uniform(1,day)))
        o+=np.asarray(im.filter(ImageFilter.GaussianBlur(1.2)),'f4')/255*(1 if k%2 else -1)
    return o
def ra_(ten,n,mau,l1,l2,l3,lv,seed,vt):
    a=nh(n,1.7,1.5,seed); b=nh(n,1.0,8,seed+1); c=nh(n,.35,60,seed+2); m=l1*a+l2*b+l3*c+lv*vt; t=nh(n,1.9,1.2,seed+3)
    o=np.array(mau)[None,None]*(1+m[...,None])*(1+np.array([.004,0,-.006])*t[...,None])
    lo=(nh(n,.4,90,seed+5)>3.1); o[lo]*=.8   # rỗ khí
    Image.fromarray(o.clip(0,255).astype('u1')).save(ra+ten,quality=74); print(ten,o.mean((0,1)).round())
for i in range(3): ra_(f'xm-san{i+1}.jpg',1024,(186,182,175),.034,.024,.030,.034,20+i*9,vet(1024,260,i,210,5))
ra_('xm-tuong.jpg',2048,(172,169,162),.032,.022,.026,.036,77,vet(2048,1500,9,95,4))
ims=[Image.open(ra+f'xm-san{i+1}.jpg').resize((500,500)) for i in range(3)]+[Image.open(ra+'xm-tuong.jpg').crop((0,0,500,500))]
s=Image.new('RGB',(2000,500)); [s.paste(im,(i*500,0)) for i,im in enumerate(ims)]; s.save('C:/Users/Admin/AppData/Local/Temp/claude/s/982674818686/scratchpad/ra/xm.png')
