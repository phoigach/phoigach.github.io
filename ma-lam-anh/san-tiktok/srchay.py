import onnxruntime as ort,cv2,numpy as np
S=None
def sr(im,o=320):
    global S; S=S or ort.InferenceSession('/home/user/mo/sr.onnx'); H,W=im.shape[:2]; r=np.zeros((H*4,W*4,3),np.uint8); p=12
    for y in range(0,H,o):
        for x in range(0,W,o):
            y0,x0=max(0,y-p),max(0,x-p); t=im[y0:y+o+p,x0:x+o+p]; q=S.run(None,{'x':(t[...,::-1].transpose(2,0,1)[None]/255).astype(np.float32)})[0][0].transpose(1,2,0)[...,::-1]
            h,w=min(o,H-y),min(o,W-x); r[y*4:(y+h)*4,x*4:(x+w)*4]=np.clip(q[(y-y0)*4:(y-y0+h)*4,(x-x0)*4:(x-x0+w)*4]*255+.5,0,255)
    return r
