# ngoi.py <m17|m19>: tách mái ngói để app đổi màu ngói. Vẽ tay dải quanh mái (điểm ảnh trên vòng 7168x3584), trong dải lấy phần tối hơn trời và diềm trắng.
# Ra phong-360/<LOP>-ngoi.png (3584x1792) và mat-tien/<TEN>-ngoi.png (1600x1000, cắt cùng góc với phang.py). Chạy ở gốc kho mã, PYTHONPATH trỏ tới thư mục này. m18 không có mái ngói.
import cv2,numpy as np,sys,importlib
ma=sys.argv[1]; CF=importlib.import_module(ma); L,T=CF.LOP,CF.TEN; a=cv2.imread(f'phong-360/{L}-do.webp',-1); H,W=a.shape[:2]
# mỗi dải: (đa giác, gốc x, gốc y, ngưỡng sáng: dưới mức đầu chắc là ngói, trên mức sau chắc không phải)
DAI={'m17':[([[262,120],[284,124],[628,290],[672,356],[652,356],[598,303],[272,142],[238,172],[36,438],[18,440],[18,430]],3220,940,150,185),
            ([[722,10],[740,14],[846,64],[826,70],[720,29],[640,82],[470,208],[462,204]],3220,940,150,185),
            ([[914,18],[934,20],[1040,70],[1160,134],[1290,226],[1390,304],[1386,322],[1364,322],[922,46],[584,264],[566,260],[570,250],[760,120]],3220,940,150,185),
            ([[738,412],[1098,408],[1101,464],[728,466]],3220,940,176,206)],
     'm19':[([[84,20],[130,26],[330,72],[640,190],[950,344],[1030,416],[1022,430],[925,376],[934,366],[600,208],[300,94],[118,56],[78,56]],3200,950,96,122),
            ([[-2,60],[30,60],[60,76],[40,136],[-2,136]],3200,950,96,122),
            ([[664, 444], [687, 423], [713, 414], [748, 416], [747, 432], [731, 436], [731, 444], [667, 447]],3200,950,70,95), ([[818, 415], [847, 426], [904, 447], [976, 477], [971, 484], [867, 447], [850, 445], [840, 442], [822, 431]],3200,950,70,95),   # mái nhỏ trên cửa sổ bên
            ([[0,140],[118,46],[690,30],[806,122],[800,172],[780,172],[776,130],[0,156]],-600,1280,142,172)]}[ma]
m=np.zeros((H,W),np.float32); bgr=a[...,:3].astype(np.float32)
for p,x,y,t0,t1 in DAI:
    q=np.array(p)+[x%W,y]; x0,y0=q.min(0)-8; x1,y1=q.max(0)+8; w=np.zeros((y1-y0,x1-x0),np.uint8); cv2.fillPoly(w,[(q-[x0,y0]).astype(np.int32)],255,cv2.LINE_AA)
    ix=np.arange(x0,x1)%W; c=bgr[y0:y1][:,ix]; l=c@np.array([.114,.587,.299],np.float32); k=np.clip((t1-l)/(t1-t0),0,1); k=k*k*(3-2*k)
    if ma=='m17': k*=np.clip((c[...,2]/(c[...,1]+4)-1.1)/.12,0,1)      # ngói đỏ nâu; bỏ trời xanh và bóng vàng xám dưới diềm
    if ma=='m19': k*=np.clip((c[...,0]*1.12-c[...,1])/10,0,1)*np.clip((c[...,0]/(c[...,2]+2)-1.1)/.12,0,1)      # bỏ lá cây trước mái và bóng xám trên diềm
    if ma=='m19' and x>=0: s=np.zeros_like(k); s[:-4]=k[4:]; w=np.uint8(w*(s>.45))      # bỏ vệt sáng sát diềm dưới mái
    k=k*w/255; s=cv2.morphologyEx((k>.5).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)).astype(np.float32); k=np.maximum(k,cv2.erode(s,np.ones((3,3)))*w/255*(l<t1+12))
    m[y0:y1][:,ix]; v=m[y0:y1]; v[:,ix]=np.maximum(v[:,ix],k)
m=cv2.GaussianBlur(m,(0,0),.7)*(a[...,3]/255.); m[m<.04]=0; g=np.uint8(m*255+.5)
cv2.imwrite(f'phong-360/{L}-ngoi.png',cv2.resize(g,(W//2,H//2),interpolation=cv2.INTER_AREA),[9+7,9])
yaw,pit,hf,_=CF.PHANG; w,h=1600,1000; f=w/2/np.tan(np.radians(hf/2)); k=2; cp,sp=np.cos(np.radians(pit)),np.sin(np.radians(pit))
u,v=np.meshgrid((np.arange(w*k)+.5)/k-w/2,(np.arange(h*k)+.5)/k-h/2); x,y,z=u/f,-v/f,np.ones_like(u); y,z=y*cp+z*sp,z*cp-y*sp; lo=np.arctan2(x,z)+np.radians(yaw); la=np.arctan2(y,np.hypot(x,z))
n=cv2.resize(cv2.remap(g,((lo/(2*np.pi)+.5)%1*W-.5).astype(np.float32),((.5-la/np.pi)*H-.5).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP),(w,h),interpolation=cv2.INTER_AREA); n[n<8]=0
cv2.imwrite(f'mat-tien/{T}-ngoi.png',n,[16,9]); print(ma,'360:',round(m.mean()*100,2),'% phẳng:',round(n.mean()/2.55,2),'%')
if len(sys.argv)>2:   # ảnh soi: tô lục phần đã tách
    def soi(b,s): r=b[...,:3].astype(np.float32); s=(s/255.)[...,None]; return np.uint8(r*(1-s)+(r.mean(2,keepdims=True)*np.array([.2,1.6,.2])).clip(0,255)*s)
    r=np.roll(soi(a,g),600,1); cv2.imwrite(sys.argv[2]+f'{ma}.png',r[900:1440,3780:5260]); cv2.imwrite(sys.argv[2]+f'{ma}-cong.png',r[1270:1470,0:850]); cv2.imwrite(sys.argv[2]+f'{ma}-phang.jpg',soi(cv2.imread(f'mat-tien/{T}.jpg'),n))
