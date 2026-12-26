# Dựng lại đồ vật m17 (bản 195), chạy ở gốc kho mã. $1 = python có bpy, cv2; $2 = thư mục có moi.png (ảnh vòng cũ 8192x4096), nen0.npy (GHINEN=... lop.py), hd/troi.png (ảnh trước khi dán cây, từ troi17.py)
# Cần mô hình CC0 của Poly Haven ở /tmp/ph: tea_set_01, periwinkle_plant, grass_bermuda_01
P=$1; W=$2; D=ma-lam-anh/san-tiktok; export PYTHONPATH=$D
$P $D/canh17.py $W/hd $W/moi.png 8192 64 ban tue cay sau nho tan
$P $D/canh17.py $W $W/moi.png 4096 40 bong && $P $D/bong17.py $W && cp $W/bong.npy $W/hd/
$P $D/ghep17.py $W/moi.png $W/nen0.npy $W/hd $W/moi3.png $W/nen3.npy
$P $D/lop.py $W/moi3.png $W/nen3.npy m17 m17-anh4 phong-360 $W/bong.npy; rm -f xemlop.jpg
$P $D/phang.py $W/moi3.png m17 m17 phong-360; $P $D/ngoi.py m17 /tmp/soi-
