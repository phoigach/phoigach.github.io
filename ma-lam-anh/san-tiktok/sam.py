import onnxruntime as ort,cv2,numpy as np
E=D=None
class Sam:
    def __init__(s,im):  # im BGR
        global E,D; E=E or ort.InferenceSession('/home/user/mo/vit_b-encoder-quant.onnx'); D=D or ort.InferenceSession('/home/user/mo/vit_b-decoder-quant.onnx')
        s.h,s.w=im.shape[:2]; assert s.h<=s.w*.668,"ảnh phải rộng hơn 3:2"; s.k=1024/max(s.h,s.w); q=cv2.resize(im,None,fx=s.k,fy=s.k,interpolation=cv2.INTER_AREA)[...,::-1].astype(np.float32); i=E.get_inputs()[0]
        s.inp=(i.name,i.shape); 
        if len(i.shape)==3: s.e=E.run(None,{i.name:q})[0]
        else:
            q=(q-[123.675,116.28,103.53])/[58.395,57.12,57.375]; z=np.zeros((1024,1024,3),np.float32); z[:q.shape[0],:q.shape[1]]=q; s.e=E.run(None,{i.name:z.transpose(2,0,1)[None].astype(np.float32)})[0]
    def __call__(s,pos=(),neg=(),box=None):
        P=[*pos,*neg]; L=[1]*len(pos)+[0]*len(neg)
        if box: P+=[box[:2],box[2:]]; L+=[2,3]
        else: P+=[(0,0)]; L+=[-1]
        P=np.float32(P)[None]*s.k; r=D.run(None,{'image_embeddings':s.e,'point_coords':P,'point_labels':np.float32(L)[None],'mask_input':np.zeros((1,1,256,256),np.float32),'has_mask_input':np.zeros(1,np.float32),'orig_im_size':np.float32([1024,1024])})
        m=cv2.resize(r[0][0,0][:round(s.h*s.k*1024/684),:round(s.w*s.k)],(s.w,s.h),interpolation=cv2.INTER_CUBIC); s.L=m; return m>0
