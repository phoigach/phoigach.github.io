# mep.sh <thư mục mẫu> <thư mục ra> <phòng cách ...>: dựng lại riêng mép đồ (không dựng lại màu) rồi ghép
export M=$1 RA=$2;shift 2; T(){ k=n;S=t;case $1 in bep|tam)S=v;;esac;[ $1$2 = khachsangam ]&&k=e;CHI_MEP=1 nice python3 canh.py $1 $2 4096 24 $M $RA >$RA/$1-$2-mep.log 2>&1;nice python3 ghep.py $1 $2 $1-${2}360$k $1-${2}360$S $RA&&echo mep $1 $2; };export -f T
printf "%s %s\n" "$@"|xargs -P2 -L1 bash -c 'T $0 $1'
