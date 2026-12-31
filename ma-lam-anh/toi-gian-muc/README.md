# Mức Tối giản trong 360° (Vừa, Nhiều hơn, Tối đa)

- `muc.py`: bảng món bớt của từng phòng theo mức. Muốn bớt thêm món thì thêm một dòng ở đây.
- `lam.py <mã>`: từ ảnh Tối giản của phòng, xoá món, vá chỗ trống, sửa bóng và hình soi. Ra `/root/ra/<mã>-2.npz`, `-3.npz`.
- `guong.py`: sửa phần soi trong gương của 6 phòng tắm.
- `goi.py [mã]`: gói phần khác biệt thành tệp vá nhỏ `phong-360/<mã>-va2-*`, `-va3-*` và `phong-360/va-muc-1.json`.

Cần: Python có torch, onnxruntime, opencv; mô hình LaMa (`~/ai/lama.pt`), SAM ViT-B (`~/ai/enc.onnx`, `~/ai/dec.onnx`). Đường dẫn ghi thẳng trong tệp.
Đổi ảnh Tối giản của phòng nào thì chạy lại `lam.py` và `goi.py` cho phòng đó. Đổi `va-muc-1.json` sau khi đã lên web thì đổi tên tệp để máy khách không giữ bản cũ.
