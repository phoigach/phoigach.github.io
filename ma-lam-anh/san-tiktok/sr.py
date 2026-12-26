# realesr-general-x4v3 (BSD) đổi sang ONNX, không cần torch
import zipfile,pickle,io,numpy as np,onnx,sys,collections
from onnx import helper as h,numpy_helper as nh,TensorProto as T
def nap(p):
    z=zipfile.ZipFile(p); g=[n for n in z.namelist() if n.endswith('data.pkl')][0]; root=g[:-8]
    class U(pickle.Unpickler):
        def find_class(s,m,n):
            if n=='_rebuild_tensor_v2': return lambda st,o,sz,sd,*a: np.lib.stride_tricks.as_strided(st[o:],sz,[x*4 for x in sd]).copy()
            if n=='FloatStorage': return 'f'
            if n=='OrderedDict': return collections.OrderedDict
            raise Exception((m,n))
        def persistent_load(s,i): return np.frombuffer(z.read(root+'data/'+i[2]),np.float32)
    return U(io.BytesIO(z.read(g))).load()
a=nap('/home/user/mo/realesr-general-x4v3.pth')['params']; b=nap('/home/user/mo/realesr-general-wdn-x4v3.pth')['params']; k=float(sys.argv[1]) if len(sys.argv)>1 else .5
P={n:(a[n]*k+b[n]*(1-k)).astype(np.float32) for n in a}; N=[];I=[];x='x'; n=max(int(q.split('.')[1]) for q in P)
for i in range(n+1):
    w=P.get(f'body.{i}.weight')
    if w is None: continue
    if w.ndim==4: I+=[nh.from_array(w,f'w{i}'),nh.from_array(P[f'body.{i}.bias'],f'b{i}')]; N.append(h.make_node('Conv',[x,f'w{i}',f'b{i}'],[f'o{i}'],pads=[1]*4))
    else: I.append(nh.from_array(w.reshape(-1,1,1),f'w{i}')); N.append(h.make_node('PRelu',[x,f'w{i}'],[f'o{i}']))
    x=f'o{i}'
N+=[h.make_node('DepthToSpace',[x],['ps'],blocksize=4,mode='CRD'),h.make_node('Resize',['x','','s'],['up'],mode='nearest',coordinate_transformation_mode='asymmetric',nearest_mode='floor'),h.make_node('Add',['ps','up'],['y'])]; I.append(nh.from_array(np.float32([1,1,4,4]),'s'))
g=h.make_graph(N,'g',[h.make_tensor_value_info('x',T.FLOAT,[1,3,None,None])],[h.make_tensor_value_info('y',T.FLOAT,[1,3,None,None])],I); m=h.make_model(g,opset_imports=[h.make_opsetid('',16)]); m.ir_version=8; onnx.save(m,'/home/user/mo/sr.onnx'); print('ok')
