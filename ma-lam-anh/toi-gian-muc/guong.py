import re,json,numpy as np,cv2
from PIL import Image
D='/root/app/phong-360/';s=open('/root/app/xem-360.js').read();dg=re.search(r'^var GUONG_360 = .*$',s,re.M).group(0)
for c in['luxury','indochine','scandinavian','heritage','modern','tancodien']:
    ma='tam-'+c+'360n';g=None
    for v in('v','u','t'):
        k=re.search(r"'tam-%s360%s': \[\[([^\]]*)\]\]"%(c,v),dg)
        if k:g=[float(x) for x in k.group(1).split(',')];break
    u0,v0,du,dv=g[5:9];a0=np.asarray(Image.open(D+ma+'-guong.webp').convert('RGBA'));h,w=a0.shape[:2]
    for muc,b in((2,(.3003,.509,.309,.5238)),(3,(.2895,.505,.3135,.545))):
        a=a0.copy();hull=np.zeros((h,w),np.uint8);cs,_=cv2.findContours((a0[...,3]>200).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);hull=cv2.fillConvexPoly(hull,cv2.convexHull(np.concatenate(cs)),1);hull=cv2.erode(hull,np.ones((3,3)))>0;x0,x1=[int(round((u-u0)/du*w)) for u in(b[0],b[2])];y0,y1=[int(round((v-v0)/dv*h)) for v in(b[1],b[3])]
        m=np.zeros((h,w),np.uint8);m[y0:y1,x0:x1]=255;m[~hull]=0;trong=((a[...,3]<200)*255).astype(np.uint8);r=a[...,:3].copy();mm=cv2.dilate(cv2.bitwise_or(m,trong),np.ones((3,3)))
        # màu trong ô lấy theo từng hàng, nối thẳng giữa hai bên (mặt tường phẳng)
        q=r.astype(np.float32);ok=(mm==0)&hull;pad=24
        q0=np.where(ok[...,None],q,0);w0=np.where(ok,1.,0).astype(np.float32);q=None
        for sg in(90,40,14):   # chỗ trống rộng thì mượn màu từ xa hơn
            W=cv2.GaussianBlur(w0,(0,0),sg);z=cv2.GaussianBlur(q0,(0,0),sg)/np.maximum(W,1e-6)[...,None];t=np.clip(W/.08,0,1)[...,None];q=z if q is None else z*t+q*(1-t)
        f=cv2.GaussianBlur(m,(0,0),2)[...,None]/255.;k=m>0;a[...,:3]=(r*(1-f)+q*f).astype(np.uint8);a[k,:3]=q[k];a[k,3]=255
        Image.fromarray(a).save(D+f'{ma}-va{muc}-guong.webp',quality=88,method=6,exact=True)
