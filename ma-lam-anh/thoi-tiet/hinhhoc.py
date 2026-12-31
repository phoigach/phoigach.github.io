import numpy as np
from PIL import Image
R=(5.6,2.8,5.6);M=(3.15,1.45,3.0)
def huong(w,h=None):
    h=h or w//2;lo,la=np.meshgrid(((np.arange(w)+.5)/w-.5)*2*np.pi,(.5-(np.arange(h)+.5)/h)*np.pi);return np.sin(lo)*np.cos(la),np.sin(la),-np.cos(lo)*np.cos(la)
def uvbien(w):   # cho nhin tren tam anh bien (u, v tinh tu tren xuong), -1 neu khong thay
    dx,dy,dz=huong(w);t=np.where(dx>1e-3,(R[0]+3-M[0])/np.maximum(dx,1e-3),-1);z=M[2]+dz*t;y=M[1]+dy*t;cb=13.8/3;yb=1.40-.445*cb
    return np.where(t>0,(z+3.7)/13.8,-1),np.where(t>0,1-(y-yb)/cb,-1)
def lay(a,u,v):  # noi suy hai chieu
    h,w=a.shape[:2];x=np.clip(u*w-.5,0,w-1.001);y=np.clip(v*h-.5,0,h-1.001);i=x.astype(int);j=y.astype(int);fx=(x-i)[...,None];fy=(y-j)[...,None]
    return (a[j,i]*(1-fx)+a[j,i+1]*fx)*(1-fy)+(a[j+1,i]*(1-fx)+a[j+1,i+1]*fx)*fy
if __name__=='__main__':
    d=Image.open('do.webp');W=d.size[0];o=(3700,1050,5450,2150);d=np.asarray(d.convert('RGB').crop(o)).astype('f4')/255;u,v=[k[o[1]:o[3],o[0]:o[2]] for k in uvbien(W)];p=lay(np.asarray(Image.open('D:/DungPhong/vuon_bien/canh-bien-yen-rong.jpg').convert('RGB')).astype('f4')/255,u,v)
    Image.fromarray((np.concatenate([d,p,np.abs(d-p)],1)*255).astype('u1')).resize((1500,314)).save('v_khop.jpg')
