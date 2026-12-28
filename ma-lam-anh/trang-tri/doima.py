# Đổi app sang bộ ảnh mới: python doima.py <mã cũ> <mã mới>
import sys,os,shutil;a,b=sys.argv[1:];f='../../xem-360.js';s=open(f,encoding='utf8',newline='').read();n=s.count(f"'{a}'");assert n;open(f,'w',encoding='utf8',newline='').write(s.replace(f"'{a}'",f"'{b}'"));g=f'../../phong-360/{a}-guong.webp'
if os.path.exists(g) and not os.path.exists(g.replace(a,b)):shutil.copy(g,g.replace(a,b))
print(a,b,n)
