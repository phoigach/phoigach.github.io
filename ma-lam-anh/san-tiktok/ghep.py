# ghep.py <thư mục khung> <từ> <đến> <bước> <ra> [--yaw]: chỉ xoay máy; giải góc từng khung, tiêu cự, méo; ghép ra ảnh toàn cảnh
import cv2,numpy as np,sys,json,os
F0,F1,MEO=float(os.environ.get('F0',842)),float(os.environ.get('F1',844)),float(os.environ.get('MEO',.041))   # khoảng tiêu cự (điểm), độ méo
from scipy.optimize import least_squares
from scipy.sparse import lil_matrix
d,a,b,st,ra=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
ids=list(range(a,b+1,st)); S=cv2.SIFT_create(4000); K=[]
for i in ids:
    g=cv2.imread(f'{d}/{i:04d}.jpg',0); K.append(S.detectAndCompute(g,None))
H,W=g.shape; n=len(ids); B=cv2.FlannBasedMatcher(dict(algorithm=1,trees=4),dict(checks=48)); PR=[]
r=np.random.default_rng(1)
for i in range(n):
    for j in range(i+1,min(n,i+6)):
        m=[x for x,y in B.knnMatch(K[i][1],K[j][1],k=2) if x.distance<.72*y.distance]
        if len(m)<30: continue
        p=np.float64([K[i][0][x.queryIdx].pt for x in m]);q=np.float64([K[j][0][x.trainIdx].pt for x in m]); ms=cv2.findHomography(p,q,cv2.RANSAC,5)[1][:,0]>0
        # ưu tiên điểm ở xa (trên nửa dưới một chút), nền gần có thị sai
        ms&=p[:,1]<H*.62
        if ms.sum()<25: continue
        k=np.where(ms)[0]; k=r.permutation(k)[:160]; PR.append((i,j,p[k],q[k]))
print(n,'khung',len(PR),'cặp')
c=np.array([W/2,H/2])
def tia(p,f,k1):
    u=(p-c)/f; r2=(u**2).sum(1,keepdims=True); u=u*(1+k1*r2); v=np.concatenate([u,np.ones((len(u),1))],1); return v/np.linalg.norm(v,axis=1,keepdims=True)
def rot(w): return cv2.Rodrigues(np.asarray(w,float))[0]
def res(x):
    f,k1=x[0]*1000,x[1]; R=[rot(w) for w in np.concatenate([[0,0,0],x[2:]]).reshape(-1,3)]
    return np.concatenate([((tia(p,f,k1)@R[i].T-tia(q,f,k1)@R[j].T)*f).ravel() for i,j,p,q in PR])
sp=lil_matrix((sum(3*len(p[2]) for p in PR),2+3*(n-1)),dtype=int); o=0
for i,j,p,q in PR:
    s=slice(o,o+3*len(p)); sp[s,0]=1; sp[s,1]=1
    for t in (i,j):
        if t: sp[s,2+3*(t-1):5+3*(t-1)]=1
    o+=3*len(p)
x0=np.zeros(2+3*(n-1)); x0[0]=(F0+F1)/2000; x0[1]=MEO
# góc đầu: từ độ dời ngang giữa các cặp liền nhau
yaw=0; ini=[0]
for i in range(n-1):
    q=[t for t in PR if t[0]==i and t[1]==i+1]; dx=np.median(q[0][2][:,0]-q[0][3][:,0]) if q else 0; yaw+=dx/800; ini.append(yaw)
for i in range(1,n): x0[2+3*(i-1)+1]=ini[i]
s=least_squares(res,x0,jac_sparsity=sp,loss='soft_l1',f_scale=2,x_scale="jac",max_nfev=40,bounds=(np.r_[F0/1000,MEO-.001,np.full(3*(n-1),-9)],np.r_[F1/1000,MEO+.001,np.full(3*(n-1),9)])); f,k1=s.x[0]*1000,s.x[1]
R=[rot(w) for w in np.concatenate([[0,0,0],s.x[2:]]).reshape(-1,3)]; e=res(s.x).reshape(-1,3); print('f',f,'k1',k1,'fov',2*np.degrees(np.arctan(W/2/f)),'sai (px) giữa',np.median(np.linalg.norm(e,axis=1)))
# trục đứng: hướng xuống của máy sao cho trục x các khung nằm ngang
X=np.array([r_[:,0] for r_ in R]); u,sv,vt=np.linalg.svd(X); up=vt[2]; up*=np.sign(up[1]) or 1  # y ảnh = xuống
z=R[n//2][:,2]; z=z-up*(z@up); z/=np.linalg.norm(z); x=np.cross(up,z); A=np.stack([x,up,z]); R=[A@r_ for r_ in R]
ys=[np.degrees(np.arctan2(r_[0,2],r_[2,2])) for r_ in R]; ps=[np.degrees(np.arcsin(-r_[1,2])) for r_ in R]; print('yaw',np.round(ys,1)); print('pitch',np.round(ps,1),'sv',sv)
json.dump(dict(d=d,ids=ids,f=f,k1=k1,R=[r_.tolist() for r_ in R]),open(ra+'.json','w'))
