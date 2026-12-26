# Nửa trái cây thiết mộc lan (E 34..53°) tách khỏi nền, để lật làm nửa phải
import cv2,numpy as np,sys
from sam import Sam
def tach(E,S,PH):
    x0,x1=int((33+180)*S),int((53+180)*S); y0,y1=int(PH/2-26*S),int(PH/2+42*S); im=E[y0:y1,x0:x1,:3]; q=S/11.378; H,W=im.shape[:2]
    f=im.astype(int); B,G,R=f[...,0],f[...,1],f[...,2]; la=((G-B>24)&(G>=R-1))|((G-R>4)&(G>B+4))|((G-B>85)&(G>=R-22))   # lá
    do=(R-G>45)&(R-B>40)&(np.arange(H)[:,None]>H*.55)                                               # chậu đỏ
    X=lambda d:(d-33)*S; Y=lambda e:(26-e)*S
    m=la|do
    # đường bao tay (độ): chỉ lấy lá, chậu của cây trước, bỏ cây trong bồn sát tường
    bao=[(53,23),(47,24.5),(43.5,21.5),(40.6,21),(38.5,18),(40.5,16),(37,13.8),(37,12),(42,11.5),(38.5,9.5),(36.5,6),(36,-2),(35.3,-8),(34.4,-10.5),(34.6,-13.5),(35.8,-16),(36.2,-18.8),(38,-22.5),(38.6,-26.5),(40.5,-31),(43.5,-36),(46,-39.5),(53,-41)]
    k=np.zeros((H,W),np.uint8); cv2.fillPoly(k,[np.int32([(X(a),Y(b)) for a,b in bao])],1); 
    out=[]
    for (a0,a1,e0,e1) in ((33,53,13,26),(33,53,0,13),(33,53,-13,0),(33,53,-26,-13),(33,53,-42,-28)):
        c=im[int(Y(e1)):int(Y(e0)),:]; out.append(c)
    m=(m&(k>0)); 
    n=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(3*q)|1,)*2)); n=cv2.morphologyEx(n,cv2.MORPH_OPEN,np.ones((int(2*q)|1,)*2,np.uint8))
    # phần dưới (chậu, cỏ): lấp kín trong đường bao
    yy=np.arange(H)[:,None]; kin=(yy>Y(-14.5)); nen=(abs(R-G)<20)&(abs(G-B)<22)&(R+G+B>270); nen=cv2.morphologyEx(cv2.morphologyEx(nen.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((int(9*q)|1,)*2)),cv2.MORPH_OPEN,np.ones((int(7*q)|1,)*2))>0; n=np.where(kin&(k>0),~nen,n).astype(np.uint8)
    ct,lab,st,_=cv2.connectedComponentsWithStats(n); g=[i for i in range(1,ct) if st[i,4]>60*q*q]; n=np.isin(lab,g).astype(np.float32); return im,cv2.GaussianBlur(n,(0,0),.7*q),(x0,y0)
def lat(im,a,S):   # nửa phải: lật rồi thu thấp, rũ xuống và xoay từng cụm lá để cây không đối xứng
    im=im[:,::-1].astype(np.float32); a=a[:,::-1]; H,W=a.shape; W2=int(W*1.1); X,Y=np.meshgrid(np.arange(W2,dtype=np.float32),np.arange(H,dtype=np.float32)); t=X/W2; e=26-Y/S
    k=np.clip(t*5,0,1); k=k*k*(3-2*k); tr=np.clip((e+17)/6,0,1)    # phần chậu dưới giữ nguyên
    my=Y-tr*k*S*(3.2+3.4*t+1.1*np.sin(X/S*.62+e*.16)); mx=X/1.1*(1+tr*.10*np.clip((e-2)/8,0,1))+tr*k*S*(.9*np.sin(e*.37+.6)+.35*np.sin(X/S*1.1+e*.5)); f=lambda z:cv2.remap(z,mx.astype(np.float32),my.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); r=f(a); r[(mx>W-2)|(my<1)]=0; g=(1-.13*tr*k*np.clip(.5+.5*np.sin(X/S*.8+e*.3),0,1))[...,None]; return f(im)*g,np.clip(r,0,1)
if __name__=='__main__':
    E=cv2.imread('E.png'); im,a,_=tach(E,4096/360,2048); z=a[...,None]; o=im*z+np.uint8([200,120,60])*(1-z); cv2.imwrite('t.jpg',cv2.resize(np.hstack([im,o]).astype(np.uint8),None,fx=2.5,fy=2.5))
