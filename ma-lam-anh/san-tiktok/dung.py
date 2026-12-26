# dung.py <json> <ra.json> [yaw0 yaw1]: chỉnh trục đứng theo các nét thẳng đứng (cột, trụ rào) trong khung hình
import cv2,numpy as np,sys,json
J=json.load(open(sys.argv[1])); f,k1=J['f'],J['k1']; N=[];Lw=[]
bo=set(map(int,sys.argv[3].split(','))) if len(sys.argv)>3 and sys.argv[3] else set(); ke=[i for i,t in enumerate(J['ids']) if t not in bo]; J['ids']=[J['ids'][i] for i in ke]; J['R']=[J['R'][i] for i in ke]
D=cv2.createLineSegmentDetector()
for t,R in zip(J['ids'],J['R']):
    g=cv2.imread(f"/home/user/vid/{J['d']}/{t:04d}.jpg",0); H,W=g.shape; L=D.detect(g)[0].reshape(-1,4); R=np.array(R)
    def tia(p): u=(p-[W/2,H/2])/f; u=u*(1+k1*(u**2).sum(1,keepdims=True)); v=np.c_[u,np.ones(len(u))]; return v/np.linalg.norm(v,axis=1,keepdims=True)@R.T
    l=np.hypot(L[:,0]-L[:,2],L[:,1]-L[:,3]); L=L[l>45]; l=l[l>45]; a,b=tia(L[:,:2]),tia(L[:,2:]); n=np.cross(a,b); n/=np.linalg.norm(n,axis=1,keepdims=True); k=abs(n[:,1])<.22; N.append(n[k]); Lw.append(l[k])
N=np.concatenate(N); Lw=np.concatenate(Lw); up=np.array([0,1.,0])
for s in [.12]*5+[.05]*10+[.02]*20+[.01]*20:
    w=Lw*np.exp(-(N@up)**2/(2*s*s)); u,q,vt=np.linalg.svd((N*w[:,None]).T@N); up=vt[2]*np.sign(vt[2][1])
print(sys.argv[1],'nét',int((abs(N@up)<.015).sum()),'/',len(N),'nghiêng cũ x,z (độ)',np.degrees(up[0]).round(2),np.degrees(up[2]).round(2),'riêng',(q/q.sum()).round(4))
z=np.array([0,0,1.])-up*up[2]; z/=np.linalg.norm(z); A=np.stack([np.cross(up,z),up,z]); J['R']=[(A@np.array(r)).tolist() for r in J['R']]; json.dump(J,open(sys.argv[2],'w'))
