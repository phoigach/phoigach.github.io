# bong1.exr / bong0.exr -> bong.npy (tỉ lệ sáng của sân có đồ vật so với sân trống)
import bpy,sys,numpy as np
d=sys.argv[1]; g=[]
for i in(1,0): m=bpy.data.images.load(f'{d}/bong{i}.exr'); w,h=m.size; x=np.empty(w*h*4,'f'); m.pixels.foreach_get(x); g.append(x.reshape(h,w,4)[::-1,:,:3].mean(2))
r=np.where(g[1]>1e-4,g[0]/np.maximum(g[1],1e-4),1).clip(0,1); np.save(f'{d}/bong.npy',r.astype('f')); print(r.shape,r.min())
