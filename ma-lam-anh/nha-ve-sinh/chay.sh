# Dựng hai nhà vệ sinh, chạy trong thư mục này: pip install bpy numpy pillow opencv-python-headless OpenEXR
#   bash chay.sh canh    vs-tugo360d    vs4 -0.82,-0.52,-0.22     # nhà vệ sinh tủ gỗ (phòng 'vs')
#   bash chay.sh canh_wc wc-go360b      wc3 -0.52,-0.22,0.08      # nhà vệ sinh nhỏ (phòng 'wc')
#   TRONG=1 bash chay.sh canh_wc wc-gotrong360b x              # cũng phòng đó, không đồ đạc (nút Phòng trống); bản Tối giản: python toi_gian.py
# Lần đầu phải có thư mục mau/ (không lưu trong kho, đều là mẫu CC0 của Poly Haven, dl.polyhaven.org):
#   go_diff.jpg, go_nor_gl.jpg, go_rough.jpg = oak_veneer_01 cỡ 2k; giỏ mây: python3 ../trang-tri/tai.py wicker_basket_02 rồi chép vào mau/
#   tranh lá và cảnh vườn ngoài cửa sổ: python3 hinh.py <ảnh JPG bầu trời noon_grass>
# <cảnh> <mã ảnh 360°> <khoá ảnh trang Phối gạch> <ba góc đứng yên, trùng PHONG trong ve-phong.js>
# Mỗi phòng khoảng 40 phút trên máy 4 nhân. Đổi hình thì đổi mã, máy khách mới lấy ảnh mới.
set -e; export CANH=$1; R=ra/$2; mkdir -p $R
python3 dung.py mo 6144 16 $R/mo.exr; python3 dung.py do 6144 48 $R/do.exr
python3 dung.py sang 3072 40 $R/sang.exr; python3 dung.py phan 3072 40 $R/phan.exr
if [ -n "$4" ]; then export GOC=$4
  python3 dung.py mo 2400 16 $R/mo.exr; python3 dung.py do 2400 48 $R/do.exr
  python3 dung.py sang 1200 40 $R/sang.exr; python3 dung.py phan 1200 40 $R/phan.exr
fi
python3 doi.py $R; python3 net.py $R $2 $3 ../..
