# cat.py <anh> <ra> yaw0 yaw1 el0 el1 rong
import cv2,sys
a=cv2.imread(sys.argv[1]);S=a.shape[1]/360;y0,y1,e0,e1=map(float,sys.argv[3:7]);r=int(sys.argv[7])
c=a[int(a.shape[0]/2-e1*S):int(a.shape[0]/2-e0*S),int((y0+180)*S):int((y1+180)*S)]
cv2.imwrite(sys.argv[2],cv2.resize(c,(r,int(r*c.shape[0]/c.shape[1])),interpolation=cv2.INTER_AREA if c.shape[1]>r else cv2.INTER_CUBIC))
