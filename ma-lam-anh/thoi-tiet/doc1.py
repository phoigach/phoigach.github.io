import OpenImageIO as oi,numpy as np,sys
A=sys.argv[-2:];b=oi.ImageInput.open(A[0]);s=b.spec();a=b.read_image(0,0,0,s.nchannels,'float');print(a.shape,s.channelnames);T=a[...,1:2].astype('f4');print(np.percentile(T,[5,25,50,75,95,99]));np.savez(A[1],T=np.clip(T,0,1))
