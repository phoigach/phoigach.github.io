# nha.sh <mã> <thư mục cảnh> <góc ngang> <ô mái ngang> <góc đứng> <ô mái đứng>: mọi lớp cho hiệu ứng tự lát
S="C:/Users/Admin/AppData/Local/Temp/claude/s/982674818686/scratchpad"; m=$1; h=$2; a="1600|1000"; d="1200|2134"; D="$S/r/$m"; cd $S/r
NGOI=thutu bash x.sh $h $D $m/t.log "tN|$a|1|$3|$4|tt" "tD|$d|1|$5|$6|tt"
NGOI=lito bash x.sh $h $D $m/l.log "lN|$a|28|$3|$4|anh" "lD|$d|28|$5|$6|anh" "lNm|$a|4|$3|$4|ngoi" "lDm|$d|4|$5|$6|ngoi"
bash x.sh $h $D $m/a.log "dA|$d|28|$5|-|anh" "dDo|$d|16|$5|-|do" "dNg|$d|4|$5|$6|ngoi"
NGOI=phang bash x.sh $h $D $m/p.log "dPh|$d|28|$5|$6|anh" "dPn|$d|4|$5|$6|ngoi"
echo XONG $m > $m/xong
