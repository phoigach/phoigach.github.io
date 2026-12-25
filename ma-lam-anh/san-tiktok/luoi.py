# luoi.py <anh> <ra> y0 y1 e0 e1 rong : cắt kèm lưới độ
import cv2,sys
a=cv2.imread(sys.argv[1]);S=a.shape[1]/360;y0,y1,e0,e1=map(float,sys.argv[3:7]);r=int(sys.argv[7]);k=r/(y1-y0)
c=a[int(a.shape[0]/2-e1*S):int(a.shape[0]/2-e0*S),int((y0+180)*S):int((y1+180)*S)];c=cv2.resize(c,(r,int((e1-e0)*k)),interpolation=cv2.INTER_CUBIC)
b=2 if y1-y0<50 else 5
x=int(y0//b*b)
while x<=y1:
    if x>=y0: X=int((x-y0)*k); cv2.line(c,(X,0),(X,c.shape[0]),(0,255,255),1); cv2.putText(c,str(x),(X+2,12),0,.42,(0,0,255),1)
    x+=b
for e in range(int(e0),int(e1)+1): Y=int((e1-e)*k); cv2.line(c,(0,Y),(r,Y),(255,255,0) if e%5 else (0,0,255),1); cv2.putText(c,str(e),(2,Y),0,.4,(255,0,255),1)
cv2.imwrite(sys.argv[2],c)
