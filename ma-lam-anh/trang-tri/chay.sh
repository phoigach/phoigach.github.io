# chay.sh <thư mục mẫu> <thư mục ra> [phòng cách ...]: dựng đồ trang trí 16 phòng rồi ghép (từng phòng một: bốn phòng cùng lúc thì hết 16 GB bộ nhớ)
# SONG=2: dựng hai phòng cùng lúc (khoảng 7 GB bộ nhớ). Bếp, phòng tắm ra bộ tên 360v, phòng khách, ngủ ra 360t
# Mẫu đồ Poly Haven (CC0): python tai.py modern_arm_chair_01 mid_century_lounge_chair ceramic_vase_01 ceramic_vase_04 antique_ceramic_vase_01
export M=$1 RA=$2; mkdir -p $RA; T(){ r=$1;c=$2;k=n;S=t;case $r in bep|tam)S=v;;esac;[ $r$c = khachsangam ]&&k=e;A=../../phong-360/$r-${c}360$k;python3 troi.py $A-do-nho.webp $A-sang.webp $RA/$r-$c-troi.npy;nice python3 canh.py $r $c 4096 24 $M $RA >$RA/$r-$c.log 2>&1&&nice python3 ghep.py $r $c $r-${c}360$k $r-${c}360$S $RA&&echo xong $r $c; };export -f T
if [ $# -gt 2 ];then shift 2;printf "%s %s\n" "$@";else for r in khach ngu bep tam;do for c in modern scandinavian sangam luxury marblekim heritage indochine tancodien;do echo $r $c;done;done;fi|xargs -P${SONG:-1} -L1 bash -c 'T $0 $1'
