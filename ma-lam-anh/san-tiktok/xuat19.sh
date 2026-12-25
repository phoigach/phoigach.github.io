P=/home/user/ve/bin/python; cd /home/user/w; $P va.py ghep-m19-8192.png m19 v19.png && $P datcay.py v19.png /tmp/c1.png m19 ghep-m19-va.png && $P -c "
import numpy as np;k=np.load('ghep-m19-va.png.npy');np.save('nen-m19.npy',(k<120).astype(np.uint8))" && $P lop.py ghep-m19-va.png nen-m19.npy m19 m19-anh1 ra
