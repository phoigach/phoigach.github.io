# Dựng đủ lớp cho một chỗ đứng: bash chay.sh <cong|san> <x,y,z> <rộng do> <mẫu do> <rộng sang, phan> <mẫu> ; đặt PY = python có bpy
set -e; export PHANG=1; PY=${PY:-python}; R=${RA:-/tmp/w/ra}; mkdir -p $R
for l in do sang phan ngoi; do case $l in do) w=$3; n=$4;; ngoi) w=$5; n=8;; *) w=$5; n=$6;; esac
  [ -f $R/$1-$l.exr ] || { $PY lop360.py $l $w $n $R/$1-$l.tam.exr $2 | grep xong; mv $R/$1-$l.tam.exr $R/$1-$l.exr; }; done
