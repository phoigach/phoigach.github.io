# Dựng lại nhà vệ sinh tủ gỗ (phòng 'vs'), chạy trong thư mục này: pip install bpy opencv-python-headless OpenEXR pillow
#   bash chay.sh net 6144 3072 48 40 && python lop.py net vs-tugo360 ../../phong-360
# <tên> <rộng lớp đồ vật> <rộng lớp ánh sáng, phản chiếu> <mẫu lớp đồ vật> <mẫu hai lớp kia>; khoảng 30 phút trên máy 4 nhân
set -e; mkdir -p ra
python dung.py mo $2 24 ra/$1-mo.exr
python dung.py do $2 $4 ra/$1-do.exr
python dung.py sang $3 $5 ra/$1-sang.exr
python dung.py phan $3 $5 ra/$1-phan.exr
