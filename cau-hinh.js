// Sửa thông tin của bạn ở đây, không cần đụng tới file khác.
var CAU_HINH = {
  ten: 'Phối Gạch',
  // Địa chỉ app mới. App cũ (phoigach.github.io) hiện thanh vàng mời chuyển sang đây (chuyen-app.js). Để trống thì thanh vàng tắt.
  appMoi: 'https://phoigach.pages.dev/',
  // Ai thấy thanh vàng: tên đăng nhập, hoặc 'quan-ly' cho mọi tài khoản quản lý. Để [] thì mọi người đều thấy.
  appMoiCho: ['quan-ly', 'yen', 'yencth'],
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
