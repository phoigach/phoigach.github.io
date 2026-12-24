// Sửa thông tin của bạn ở đây, không cần đụng tới file khác.
var CAU_HINH = {
  ten: 'Phối Gạch',
  // Địa chỉ dự phòng (chuyen-app.js). App ở phoigach.github.io có sẵn thanh vàng mời chuyển sang đây, mang theo dữ liệu trong máy.
  // appMoiHien: 'hong' = ẩn, tự hiện khi link cũ không mở được mà link dự phòng mở được; 'luon' = mọi người luôn thấy; '' = tắt.
  appMoi: 'https://phoigach.pages.dev/',
  appMoiHien: 'hong',
  // Thuế GTGT (công văn 20931/BTC-CST ngày 22/12/2026): giá trên Sheet MaGach và phu-kien.json đang gồm thuế 8%.
  // Từ 0 giờ ngày `tu` (giờ Việt Nam) app tự tính lại = giá ÷ 1,08 × 1,10, làm tròn 100 đ. Không cần sửa Sheet.
  // Khi dán bảng giá mới đã gồm 10%: đổi tên cột giá trên Sheet thành "Giá niêm yết VAT 10% (đ/m²)" thì app thôi tự cộng.
  thue: { tu: '2027-01-01', cu: 8, moi: 10 },
  haoHut: 5,                 // % hao hụt cộng thêm khi lát thẳng
  // Google Sheet chứa mã gạch + giá niêm yết. Sheet là nguồn duy nhất: thêm dòng là app có thêm mã, xoá dòng hoặc ghi X ở cột Ẩn là mã không hiện.
  // Muốn mã mới tính được số thùng thì thêm cột "Viên/thùng" ở cuối bảng (không bắt buộc).
  sheet: '1aCCNp4kD3rKFIdHDl6ppc-dlLEz3f0PiTsNT1I1rj08',
  // Máy chủ nhỏ (Cloudflare) lưu ảnh góc đang xem để khung Zalo hiện đúng gạch. Để trống thì khung hiện ảnh mẫu của phòng.
  // Tài khoản được lập báo giá: khớp theo tên đăng nhập (u) hoặc tên hiển thị trên bảng tính (ten). Tài khoản quản lý luôn được.
  // Số điện thoại in trên báo giá nằm ở trang NhanVien của bảng tính tài khoản (riêng tư), không ghi vào đây vì tệp này ai cũng đọc được.
  baoGia: [
    { u: 'nhatlam', ten: 'Trương Nhật Lam' },
    { ten: 'Đoàn Cao Thạch' },
    { ten: 'Nguyễn Thị Hằng' },
    // khongLuu: người liên hệ và số Zalo để trống, chọn nhanh hoặc gõ tay mỗi lần (app không nhớ)
    { u: 'yencth', khongLuu: 1 }
  ],
  // Máy chủ đọc tồn kho cho bé trợ lý (Apps Script be-bot-ton-kho.gs). Để trống thì bé báo chưa nối.
  tonKho: 'https://script.google.com/macros/s/AKfycbya58sfFGSEHL7ZT6wcPivnnVKcFq0qPqJyUXM-g-5u0RrA1UKF-Z0mAMmochi1wLSgQg/exec',
  link360: 'https://phoigach-link.phoigach.workers.dev',
  // Địa chỉ Apps Script của bảng tính tài khoản (riêng tư). Để trống thì dùng tai-khoan.js.
  taiKhoan: 'https://script.google.com/macros/s/AKfycby25Mg6SdCkg4dHY7M9As0EASuq46_Ea_0AAsRHtXNU7kD6YTT2jEJkP_BM2-fFLklkcg/exec'
};
