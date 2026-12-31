import os,numpy as np
from PIL import Image
PHG=os.environ.get('PHG','khach')
R,M={'khach':((5.6,2.8,5.6),(3.15,1.45,3.0)),'ngu':((4.6,2.8,5.6),(2.7,1.45,3.5)),'bep':((4.2,2.7,3.9),(2.75,1.45,2.45)),'tam':((2.8,2.6,3.2),(1.5,1.45,2.0))}[PHG]
ANH='D:/DungPhong/vuon_bien/'+('canh-dalat-bep-yen.jpg' if PHG in('bep','tam') else 'canh-bien-yen-rong.jpg')
AW,AH=Image.open(ANH).size
KHUNG={'khach':(3700,1050,5450,2150),'ngu':(3640,1040,5120,2200),'bep':(1100,1150,1960,2080),'tam':(2480,1080,3200,1380)}[PHG]   # khung cua so tren ban 6144
def huong(w,h=None):
    h=h or w//2;lo,la=np.meshgrid(((np.arange(w)+.5)/w-.5)*2*np.pi,(.5-(np.arange(h)+.5)/h)*np.pi);return np.sin(lo)*np.cos(la),np.sin(la),-np.cos(lo)*np.cos(la)
def guong(v):v=np.abs(v);return np.clip(np.where(v>1,2-v,v),1e-4,1-1e-4)   # ngoai mep anh thi lap guong nhu khi dung
def uvtru(w):   # phong ngu: anh bien uon thanh cung tron quanh may quay (pc_ngoai.py), rong 130 do
    dx,dy,dz=huong(w);a=np.degrees(np.arctan2(dx,-dz));t0,t1=[np.degrees(np.arctan2(R[0]+.05-M[0],-(z-M[2]))) for z in(.9,4.6)];BW=130.;CB=np.radians(BW)*AH/AW
    return np.where((a>-10)&(a<178),.53+(a-(t0+t1)/2)/BW,-1),np.where((a>-10)&(a<178),guong(.5-dy/np.maximum(np.hypot(dx,dz),1e-3)/CB),-1)
def uvbien(w):   # cho nhin tren tam anh bien (u, v tinh tu tren xuong), -1 neu khong thay
    if PHG=='ngu':return uvtru(w)
    if PHG=='bep':   # tam anh Da Lat phang o x=-3, rong 12 m
        dx,dy,dz=huong(w);t=np.where(dx<-1e-3,(-3-M[0])/np.minimum(dx,-1e-3),-1);return np.where(t>0,(8.1-M[2]-dz*t)/12,-1),np.where(t>0,1-(M[1]+dy*t+.54)/4,-1)
    if PHG=='tam':   # tam anh Da Lat phang o z=-1.5, rong 4.2 m, be ngang duoi 1.995 m
        dx,dy,dz=huong(w);t=np.where(dz<-1e-3,(-1.5-M[2])/np.minimum(dz,-1e-3),-1);return np.where(t>0,(M[0]+dx*t+1.65)/4.2,-1),np.where(t>0,1-(M[1]+dy*t-1.995)/1.4,-1)
    dx,dy,dz=huong(w);t=np.where(dx>1e-3,(R[0]+3-M[0])/np.maximum(dx,1e-3),-1);z=M[2]+dz*t;y=M[1]+dy*t;cb=13.8/3;yb=1.40-.445*cb
    return np.where(t>0,(z+3.7)/13.8,-1),np.where(t>0,1-(y-yb)/cb,-1)
def lay(a,u,v):  # noi suy hai chieu
    h,w=a.shape[:2];x=np.clip(u*w-.5,0,w-1.001);y=np.clip(v*h-.5,0,h-1.001);i=x.astype(int);j=y.astype(int);fx=(x-i)[...,None];fy=(y-j)[...,None]
    return (a[j,i]*(1-fx)+a[j,i+1]*fx)*(1-fy)+(a[j+1,i]*(1-fx)+a[j+1,i+1]*fx)*fy
if __name__=='__main__':
    d=Image.open(os.environ.get('S','')+'do.webp');o=KHUNG;d=np.asarray(d.convert('RGB').crop(o)).astype('f4')/255;u,v=[k[o[1]:o[3],o[0]:o[2]] for k in uvbien(6144)];p=lay(np.asarray(Image.open(ANH).convert('RGB')).astype('f4')/255,u,v)
    Image.fromarray((np.concatenate([d,p,np.abs(d-p)],1)*255).astype('u1')).resize((1800,round(600*(o[3]-o[1])/(o[2]-o[0])/3))).save('v_khop.jpg')
