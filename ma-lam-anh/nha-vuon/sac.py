import cv2,numpy as np,OpenEXR
def doc(p):
    with OpenEXR.File(p) as f:
        c=f.channels(); k=next((x for x in ('RGB','RGBA','Combined.RGB','Combined.RGBA') if x in c),None); return np.ascontiguousarray(c[k].pixels[...,:3]).astype(np.float32)
def sac(x,k=1.0):  # tuyến tính -> sRGB, vai sáng dịu
    x=np.maximum(x*k,0); a=.62; x=np.where(x>a,a+(1.0-a)*(1-np.exp(-(x-a)/(1.0-a)/1.15)),x); return np.where(x<=.0031308,x*12.92,1.055*np.power(np.maximum(x,1e-8),1/2.4)-.055)
def tuoi_la(x):  # lá cây trong bóng lên sáng hơn (chỉ màu lá: ít xanh dương, lục không kém đỏ), tường, ngói, gạch giữ nguyên
    r, g, b = x[..., 0], np.maximum(x[..., 1], 1e-5), x[..., 2]; w = ((.72 - b / g) / .25).clip(0, 1) * ((g / np.maximum(r, 1e-5) - .85) / .15).clip(0, 1)
    return x * (1 + .5 * w)[..., None]
