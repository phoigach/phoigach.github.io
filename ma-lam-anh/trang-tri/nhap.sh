# nhap.sh: dựng nháp cách bày của 16 phòng (nhỏ, ít mẫu), 4 phòng một lượt
export OMP_NUM_THREADS=1; T(){ r=$1;c=$2;k=n;[ $r$c = khachsangam ]&&k=e;A=../../phong-360/$r-${c}360$k;mkdir -p /tmp/bp/nh;python3 troi.py $A-do-nho.webp $A-sang.webp /tmp/bp/nh/$r-$c-troi.npy;NHAP=1 python3 canh.py $r $c 1400 6 /tmp/bp/mau /tmp/bp/nh 2>&1|grep -A3 -E "rror:|Traceback"; };export -f T
for r in khach ngu;do for c in sangam marblekim heritage luxury modern scandinavian indochine tancodien;do echo $r $c;done;done|xargs -P4 -L1 bash -c 'T $0 $1'
