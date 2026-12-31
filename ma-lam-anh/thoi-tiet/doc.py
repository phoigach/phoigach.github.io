import OpenImageIO as oi,numpy as np,sys
A=sys.argv[sys.argv.index('--')+1:]
for f in A[1:]:
    b=oi.ImageInput.open(A[0]+f+'.exr');D={};i=0
    while b.seek_subimage(i,0):
        s=b.spec();a=b.read_image(i,0,0,s.nchannels,'float');
        for k,n in enumerate(s.channelnames):D.setdefault(n if '.' in n else (s.getattribute('name') or '')+'.'+n,a[...,k])
        i+=1
    ten=sorted({n.rsplit('.',1)[0] for n in D});print(f,ten,flush=True)
    np.savez(A[0]+f+'.npz',**{t.split('.')[0]:np.dstack([D[t+'.'+c] for c in 'RGBA' if t+'.'+c in D]).astype('f4') for t in ten})
