// Sửa thông tin của bạn ở đây, không cần đụng tới file khác.
var CAU_HINH = {
  ten: 'Phối Gạch',
  zalo: '0942535649',        // số Zalo nhận bộ phối
  haoHut: 5,                 // % hao hụt cộng thêm khi lát thẳng
  // Google Sheet chứa mã gạch + giá niêm yết. Sửa giá, kích thước, bề mặt, màu, vân trên Sheet là app đổi theo; ghi X ở cột Ẩn để ẩn mã.
  sheet: '1aCCNp4kD3rKFIdHDl6ppc-dlLEz3f0PiTsNT1I1rj08',
  // Máy chủ nhỏ (Cloudflare) lưu ảnh góc đang xem để khung Zalo hiện đúng gạch. Để trống thì khung hiện ảnh mẫu của phòng.
  // Tài khoản được lập báo giá: khớp theo tên đăng nhập (u) hoặc tên hiển thị trên bảng tính (ten). Tài khoản quản lý luôn được.
  // sdt in ở mục Nhân viên tư vấn trên báo giá.
  baoGia: [
    { u: 'nhatlam', ten: 'Trương Nhật Lam', sdt: '0705304244' },
    { ten: 'Đoàn Cao Thạch', sdt: '0939164171' },
    // macDinh: tên và số in sẵn ở mục Nhân viên tư vấn khi tài khoản này lập báo giá (xoá được trên báo giá)
    { ten: 'Nguyễn Thị Hằng', sdt: '0966110650', macDinh: { ten: 'Trương Nhật Lam', sdt: '0705304244' } },
    // khongLuu: người liên hệ và số Zalo để trống, chọn nhanh hoặc gõ tay mỗi lần (app không nhớ)
    { u: 'yencth', khongLuu: 1 }
  ],
  link360: 'https://phoigach-link.phoigach.workers.dev',
  // Địa chỉ Apps Script của bảng tính tài khoản (riêng tư). Để trống thì dùng tai-khoan.js.
  taiKhoan: 'https://script.google.com/macros/s/AKfycby25Mg6SdCkg4dHY7M9As0EASuq46_Ea_0AAsRHtXNU7kD6YTT2jEJkP_BM2-fFLklkcg/exec'
};
