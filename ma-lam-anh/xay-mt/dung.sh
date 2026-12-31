# ghép khung hình đứng: phang.py -> ảnh, sáng, vùng, ngói; ghep_phang.py -> ngói phẳng; mai.py d -> mái chưa lợp
cd /c/Users/Admin/AppData/Local/Temp/claude/s/982674818686/scratchpad; export PYTHONUTF8=1; mkdir -p r/ph ra2/nho; python lam/mai.py d || exit 1
cp r/dA.npy r/ph/anh.npy; cp r/dA.npy r/ph/sang.npy; cp r/dDo.npy r/ph/do.npy; cp r/dN.npy r/ph/ngoi.npy
S="C:/Users/Admin/AppData/Local/Temp/claude/s/982674818686/scratchpad"; python mla/nha-mai-do/phang.py $S/r/ph/ 0,-4,99 $S/r/mat.json $S/ra2 m16x -8.6,2.9,17.2,14 > ra2/mat.txt; head -1 ra2/mat.txt; cat ra2/mat.txt | cut -c1-150
if [ -f r/dPn.npy ]; then cp r/dPh.npy r/ph/anhA.npy; cp r/dPn.npy r/ph/ngoiA.npy; echo ".08,.28,.92,.48" > r/ph/oA.txt; python mla/nha-mai-do/ghep_phang.py $S/r/ph m16x $S/ra2 ph; fi
cp ra2/m16x* nha/mat-tien/; ls -la nha/mat-tien
