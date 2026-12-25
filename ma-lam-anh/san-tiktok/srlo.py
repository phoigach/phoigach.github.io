import cv2,json,sys,os; from srchay import sr
for k in sys.argv[1:]:
    J=json.load(open(k+'.json')); d=J['d'].rstrip('/')+'s'; d=d if d[0]=='/' else '/home/user/vid/'+d; os.makedirs(d,exist_ok=True)
    for i in J['ids']:
        f=f'{d}/{i:04d}.jpg'
        if os.path.exists(f): continue
        s='/home/user/vid/'+J['d']+f'/{i:04d}.jpg'; r=sr(cv2.imread(s)); cv2.imwrite(f,cv2.resize(r,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA),[1,95]); print(f,flush=True)
