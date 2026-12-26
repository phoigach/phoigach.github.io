import cv2,json,sys,os,numpy as np; from srchay import sr
CAT=float(os.environ.get('CAT',1))   # chỉ làm nét phần trên khung (dưới là nền gạch, sẽ thay)
for k in sys.argv[1:]:
    J=json.load(open(k+'.json')); d=J['d'].rstrip('/')+'s'; d=d if d[0]=='/' else '/home/user/vid/'+d; os.makedirs(d,exist_ok=True)
    for i in J['ids']:
        f=f'{d}/{i:04d}.jpg'
        if os.path.exists(f): continue
        s='/home/user/vid/'+J['d']+f'/{i:04d}.jpg'; g=cv2.imread(s); h,w=g.shape[:2]; n=int(h*CAT); o=cv2.resize(g,(2*w,2*h),interpolation=cv2.INTER_CUBIC); r=cv2.resize(sr(g[:n]),(2*w,2*n),interpolation=cv2.INTER_AREA); k=np.clip((2*n-np.arange(2*n))/80,0,1)[:,None,None]; o[:2*n]=r*k+o[:2*n]*(1-k); cv2.imwrite(f,o,[1,95]); print(f,flush=True)
