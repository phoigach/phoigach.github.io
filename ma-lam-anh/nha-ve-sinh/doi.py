# Đổi ảnh .exr Blender dựng ra sang .npy cho net.py: python3 doi.py <thư mục>...
import sys, glob, numpy as np
from sac import doc
for d in sys.argv[1:]:
    for f in glob.glob(d + '/*.exr'): np.save(f[:-3] + 'npy', doc(f))
