// Trợ lý hỏi đáp: câu trả lời soạn sẵn, không dùng AI, không tốn phí, chạy cả khi mất mạng.
// Cách thêm câu hỏi không cần sửa code: trong Google Sheet mã gạch (CAU_HINH.sheet) tạo thêm trang tên HoiDap,
// dòng 1 là tiêu đề: Câu hỏi | Từ khoá | Trả lời | Hiện đầu. Từ khoá cách nhau dấu phẩy; ghi X ở cột Hiện đầu để câu đó
// hiện thành nút ngay khi mở. Câu trùng với câu soạn sẵn dưới đây thì lấy câu trên Sheet.
// Câu soạn sẵn nằm ở mảng HOI_DAP bên dưới. Mỗi mục:
//   hoi: câu hỏi hiện trên nút gợi ý
//   tu:  các từ khoá khách hay gõ (gõ có dấu hay không dấu đều được)
//   dap: câu trả lời, xuống dòng bằng \n
//   lien: số thứ tự (id) các câu liên quan, hiện thành nút bấm dưới câu trả lời
(function () {
'use strict';
// Số Zalo để khách liên hệ: lấy theo tài khoản đang đăng nhập (danh sách nhân viên có sđt ở CAU_HINH.baoGia).
// Tài khoản không có số thì bé chỉ bảo liên hệ người đã cấp tài khoản, không đưa số nào.
function nvTk() {
  var s = null; try { s = JSON.parse(localStorage.getItem('pg_tk')); } catch (e) {}
  if (!s) return null;
  var u = String(s.u || '').toLowerCase(), t = bo(s.ten || '');
  var x = ((window.CAU_HINH && CAU_HINH.baoGia) || []).filter(function (x) { return x && typeof x === 'object' && x.sdt && ((x.u && x.u.toLowerCase() === u) || (x.ten && t && bo(x.ten) === t)); })[0];
  return x ? { ten: x.ten || '', so: String(x.sdt).replace(/\D/g, '') } : null;
}
// Câu hỏi về file doanh thu đã gửi (báo cáo, doanh số, ai mua nhiều...), không lẫn với hỏi giá, tồn kho
function hoiBC(c) {
  if (/\bbao cao\b|\bxuat (file )?(ex|excel)\b|\bdoanh (so|thu)\b|\bban chay\b/.test(c)) return true;
  // "chương trình ... thực hiện được bao nhiêu", "kết quả giỏ hàng tiềm năng"
  if (/\b(chuong trinh|khuyen mai|kich cau|gio hang|gio tiem nang|gio co ban|ctbh|ctkm)\b/.test(c) && /\bket qua\b|\bthuc hien\b|\b(ban|dat|chay|lam) (ra |duoc )+(bao nhieu|nhieu|may|toi dau)\b/.test(c) && !/\bgia\b/.test(c)) return true;
  if (/con hang|ton kho|\bcon bao nhieu|gia ban|gia niem yet|bao gia|\bsale\b|san xuat|nhap kho|phieu giao/.test(c)) return false;
  return /\bsan luong\b|\bda ban\b|\bban duoc\b|\bcung ky\b|\bhoa don (so )?\d{4,}|\b(may|bao nhieu) (hoa don|khach|dai ly|nhan vien)\b|\b(khach|khach hang|dai ly|nhan vien|nganh|khu vuc|kv)\b.*\b(mua|ban) (nhieu|it|bao nhieu|duoc)\b|\bmua (nhieu|it) nhat\b|\b(ma|gach|mau|san pham)\b.*\bban (nhieu|it) nhat\b|\bgia (binh quan|trung binh)\b.*\b(kv|khu vuc|khach|thang|nam|file)\b/.test(c);
}
function lienHe() { var n = nvTk(); return n ? 'nhắn Zalo ' + n.so + (n.ten ? ' (' + n.ten + ')' : '') : 'liên hệ nhân viên tư vấn đã cấp tài khoản cho bạn'; }
// Tài khoản khách đại lý (DangNhap.khach): bé không trả lời giá, sale, tồn kho, lịch nhập kho, báo giá (Yến 26/12/2026)
function laKhach() { return !!(window.DangNhap && DangNhap.khach()); }
// Bé bot xưng "em", gọi người dùng theo tài khoản (Yến 27/12/2026): Yến, Hằng gọi chị; Thạch, Lam gọi anh;
// daily01 và tài khoản khác gọi anh chị. Dò theo tên đăng nhập và tên hiển thị trong pg_tk.
var GOI_TEN = { yen: 'chị', hang: 'chị', thach: 'anh', lam: 'anh' };
function goiTk() {
  var s = null; try { s = JSON.parse(localStorage.getItem('pg_tk')); } catch (e) {}
  if (!s) return 'anh chị';
  var u = bo(String(s.u || '')).replace(/ /g, '');
  if (u === 'daily01') return 'anh chị';
  var t = bo(s.ten || '').split(' ').reverse().concat([u, u.replace(/[0-9]+$/, '')]);
  for (var i = 0; i < t.length; i++) if (GOI_TEN[t[i]]) return GOI_TEN[t[i]];
  return 'anh chị';
}
var CHU_VN = 'A-Za-z\u00C0-\u1EF9';
var RE_BAN = new RegExp('(^|[^' + CHU_VN + '])([Bb])ạn(?! bè)(?![' + CHU_VN + '])', 'g');
var RE_MINH = new RegExp('(^|[^' + CHU_VN + '])([Mm])ình(?![' + CHU_VN + '])', 'g');
function xung(c) {
  var g = goiTk(), G = g.charAt(0).toUpperCase() + g.slice(1);
  return String(c).split(/("[^"]*"|“[^”]*”)/).map(function (p, i) {
    if (i % 2) return p; // giữ nguyên chữ trong ngoặc kép: tên nút, câu mẫu cho người dùng gõ
    return p.replace(/nhà mình/g, 'nhà ' + g)
      .replace(RE_BAN, function (m, a, b) { return a + (b === 'B' ? G : g); })
      .replace(RE_MINH, function (m, a, b) { return a + (b === 'M' ? 'Em' : 'em'); });
  }).join('');
}
var KHACH_BO = [9, 22, 26, 27, 28, 35]; // câu soạn sẵn không dành cho khách đại lý
var KHACH_DAP = { // câu trả lời nói về tiền thì khách đại lý nhận bản này
  3: 'Bấm "Kiểu lát & màu ron" ngay dưới danh sách gạch. App có 5 kiểu: Thẳng, So le 1/2, So le 1/3, Chéo 45° và Xương cá, cùng nhiều màu ron để thử.\nKiểu lát càng cầu kỳ thì hao hụt càng nhiều, app tự cộng vào số viên, số thùng.',
  10: 'Bấm "Tính số lượng gạch". Bạn sửa số m² theo nhà mình ở ô số của từng vùng, app tự cộng hao hụt rồi tính ra số viên, số thùng.',
  12: 'Bấm "Tính số lượng gạch". Mỗi vùng có số viên và số thùng ước tính (đã cộng hao hụt). Sửa diện tích theo nhà mình là số viên, số thùng đổi theo.',
  16: 'Bạn {lh} để được tư vấn và đặt hàng. Nên gửi kèm bộ phối (nút "Gửi Zalo tư vấn") để bên mình xem đúng mã bạn chọn.',
  33: 'Diện tích tường = chu vi phòng × chiều cao ốp − diện tích cửa.\nVí dụ phòng tắm 2 × 3 m, ốp cao 2,4 m, cửa 0,8 × 2,1 m: (2 + 3) × 2 × 2,4 − 1,68 = 22,32 m².\nBạn nhập số này vào ô m² tường ở "Tính số lượng gạch", app tự cộng hao hụt.'
};
var KHACH_HOI = { 10: 'Tính số m², số lượng gạch thế nào?' };
// Câu Yến thêm trên Sheet (id từ 1000) mà nhắc tới giá, kho thì khách đại lý cũng không thấy
function choXem(h) { return !laKhach() || (h.id < 1000 ? KHACH_BO.indexOf(h.id) < 0 : !/giá|tồn kho|còn hàng|sale|khuyến mãi|chiết khấu|phiếu giao/i.test((h.hoi + ' ' + h.dap).normalize('NFC'))); }
function dapCua(h) { return laKhach() && h.id < 1000 && KHACH_DAP[h.id] || h.dap; }
function hoiCua(h) { return laKhach() && KHACH_HOI[h.id] || h.hoi; }
// Câu hỏi giá, sale, kho của khách đại lý. Chữ dễ nhầm (khó, khô, lỗ, giá đỡ...) chỉ tính khi đi kèm mã hoặc cỡ gạch
function hoiCam(cau) {
  var c = bo(cau), c1 = dungNghia(cau), ma = /\d{4}|\b(ngoi|titan|alpha|keo|ron)\b/.test(c);
  return hoiSale(cau) || / (gia|chiet khau|niem yet|bao gia|phieu giao) /.test(c1) && !/ (gia do|danh gia|gia dinh|gia vi) /.test(c1) || /bao nhieu tien|tinh tien|thanh tien|tong tien|may tien/.test(c)
    || /con hang|ton kho|het hang|co hang|xem hang|giu hang|ke hoach san xuat|lich nhap|nhap kho|\bve hang|ra hang/.test(c) || ma && hoiTon(cau);
}
var HOI_DAP = [
  { id: 1, giong: 'phong', hoi: 'Bắt đầu phối gạch thế nào?', tu: ['bat dau', 'cach phoi', 'phoi gach', 'huong dan', 'su dung', 'dung app', 'lam sao', 'cach dung'],
    dap: 'Bạn làm 3 bước ở mục Phối gạch:\n1. Chọn mã gạch (nên chọn mã có ảnh thực tế).\n2. Chọn phong cách thiết kế, hoặc bỏ qua.\n3. Chọn không gian: phòng khách, phòng ngủ, bếp, phòng tắm hay mặt tiền & sân vườn.\nSau đó chạm vào nền hoặc tường trên hình phòng để đổi gạch cho chỗ đó.', lien: [2, 3, 5], vd: 'phoi-gach' },
  { id: 2, hoi: 'Đổi gạch nền, gạch tường thế nào?', tu: ['doi gach', 'gach nen', 'gach tuong', 'thay gach', 'cham', 'chon vung', 'op tuong', 'lat nen', 'vien', 'chi'],
    dap: 'Chạm thẳng vào nền hoặc tường trên hình phòng, app sẽ chọn vùng đó. Rồi bấm một mã gạch trong danh sách là vùng đó đổi theo ngay.\nPhần "Bộ gạch bạn đã chọn" ghi lại mã của từng vùng.', lien: [3, 6, 8] },
  { id: 3, hoi: 'Có những kiểu lát nào? Đổi màu ron ở đâu?', tu: ['kieu lat', 'xuong ca', 'so le', 'cheo', 'lat thang', 'ron', 'mau ron', 'mach', 'cach lat'],
    dap: 'Bấm "Kiểu lát & màu ron" ngay dưới danh sách gạch. App có 5 kiểu: Thẳng, So le 1/2, So le 1/3, Chéo 45° và Xương cá, cùng nhiều màu ron để thử.\nKiểu lát càng cầu kỳ thì hao hụt càng nhiều, app tự cộng vào khi tính tiền.', lien: [11, 10] },
  { id: 4, hoi: 'Xem phòng xoay 360° thế nào?', tu: ['360', 'xoay', '3d', 'toan canh', 'quay', 'goc nhin', 'xem phong'],
    dap: 'Trên khung hình phòng, bấm nút 360°. Kéo ngón tay (hoặc chuột) để xoay nhìn quanh phòng, dùng hai ngón để phóng to thu nhỏ.\nTrong màn 360° có nút "Gửi link 360°" để gửi cho người khác xem cùng.', lien: [36, 15, 5], vd: 'xoay-360', vdKhach: 1 },
  { id: 36, hoi: 'Bớt đồ nội thất trong 360° thế nào?', tu: ['toi gian', 'che do toi gian', 'bot do', 'bot noi that', 'giam do', 'giam noi that', 'bo noi that', 'an noi that', 'phong trong', 'nhieu do qua', 'do noi that', 'muc toi gian', 'toi gian them', 'toi gian nhieu hon', 'toi gian toi da', 'bot them do', 'dieu chinh toi gian', 'chinh do toi gian'],
    dap: 'Vào 360° của phòng, trên đầu màn hình có hàng nút:\n• Đủ đồ: phòng đầy đủ nội thất.\n• Tối giản: bớt thảm, đèn cây, ghế phụ, tranh, kệ; giữ đồ chính như sofa, giường, bàn ăn, bồn rửa. Nhìn rõ gạch hơn. Bấm vào thì hiện thêm hàng Bớt đồ để chỉnh: Vừa, Nhiều hơn (mất bình hoa, chai lọ, khăn, đồ nhỏ), Tối đa (chỉ còn đồ chính).\n• Phòng trống: chỉ còn gạch.\nĐang ở Tối giản mà bấm "Gửi link 360°" thì người nhận mở ra cũng thấy đúng mức đó.', lien: [4, 15] },
  { id: 37, hoi: 'Xem phòng lúc trời mưa, buổi tối thế nào?', tu: ['anh sang', 'doi anh sang', 'thoi tiet', 'troi mua', 'buoi toi', 'ban dem', 'chieu vang', 'nang sang', 'bat den', 'mau gach chuan'],
    dap: 'Vào 360° phòng khách, phòng ngủ, phòng bếp hoặc phòng tắm, mẫu Sang trọng ấm, chế độ Đủ đồ, rồi bấm nút "Ánh sáng" trên đầu màn hình. Có 5 kiểu: Ban ngày, Nắng sáng, Chiều vàng, Trời mưa, Buổi tối.\nMàu gạch chuẩn là lúc Ban ngày. Các kiểu còn lại là hình minh họa ánh sáng, gạch sẽ sáng tối theo trời.', lien: [4, 36] },
  { id: 38, hoi: 'Thêm ảnh gạch mình chụp để phối thế nào?', tu: ['them anh', 'them anh gach', 'add anh', 'chup gach', 'chup anh gach', 'anh minh chup', 'gach moi chup', 'tu chup', 'gach tu chup', 'gach ngoai', 'them gach', 'them mau gach', 'gach chua co trong app', 'nhan ma', 'nhan ma gach', 'nhan dien gach', 'tai anh gach len', 'up anh'],
    dap: 'Ở mục Phối gạch, bấm nút "Thêm ảnh gạch bạn chụp" ngay dưới ô tìm mã:\n1. Chụp viên gạch hoặc chọn ảnh có sẵn. Chụp thấy đủ 4 góc, chỗ sáng đều, đừng bật flash.\n2. App tự canh 4 góc và báo tên mã liền. Đúng mã thì bấm Đúng mã này, app lát bằng mã có sẵn nên gửi link 360° cho khách được. Chưa chắc thì app hiện vài mã giống nhất để bạn chạm chọn.\n3. Mã chưa có trong app: canh lại 4 góc nếu cần, chọn gạch nền hay gạch ốp, kích thước, bề mặt rồi bấm Lưu.\nĐặt tờ giấy trắng cạnh viên gạch khi chụp thì app chỉnh màu và nhận mã đúng hơn.\nẢnh chỉ lưu trên máy bạn đang dùng, nên mẫu chưa có trong app không gửi link 360° được. Bạn bấm Tải ảnh để gửi hình.', lien: [2, 4, 14] },
  { id: 39, hinh: 1, hoi: 'Dán hình viên gạch để hỏi mã được không?', tu: ['dan hinh', 'gui hinh', 'hoi bang hinh', 'hinh nay ma gi', 'gach nay ma gi', 'vien nay ma gi', 'ma gi', 'chup hinh tim ma', 'tim ma bang hinh', 'dan anh', 'hoi ma bang hinh', 'chup man hinh'],
    dap: 'Được nha! Bạn đưa hình vào đây:\n• Máy tính: chép hình bên Zalo, bấm Ctrl+V ngay trong khung chat này.\n• Điện thoại: bấm nút kẹp giấy để chụp hoặc chọn hình.\nRồi gõ câu hỏi, ví dụ "mã gì", "giá bao nhiêu", "còn hàng không", và bấm Gửi. Mình nhận ra mã thì trả lời liền, chưa chắc thì mình đưa vài mã giống nhất để bạn chạm chọn.\nHình chụp màn hình có danh sách mã mình cũng đọc được. Hình chỉ xem ngay trên máy bạn, không gửi đi đâu.', lien: [38] },
  { id: 5, hoi: 'Xem ảnh thực tế của mã gạch ở đâu?', tu: ['anh thuc te', 'anh that', 'cong trinh', 'hinh that', 'thuc te'],
    dap: 'Bấm nút "Ảnh thật của từng mã" trên khung hình phòng. Khi chọn gạch, bạn bật ô "Có ảnh thực tế" để chỉ hiện những mã đã có ảnh công trình thật.', lien: [17, 1] },
  { id: 6, giong: 'phong', hoi: 'Có những phòng nào để phối?', tu: ['phong khach', 'phong ngu', 'phong bep', 'bep', 'phong tam', 'nha tam', 've sinh', 'wc', 'khong gian', 'doi phong', 'mat tien', 'san vuon', 'san', 'loi di'],
    dap: 'App có phòng khách, phòng ngủ, phòng bếp, phòng tắm và Mặt tiền & sân vườn (sân trước nhà, lối đi, tường mặt tiền). Chọn ở bước 3 "Chọn không gian", hoặc bấm mũi tên hai bên hình phòng để chuyển.\nMặt tiền & sân vườn tải thêm một phần riêng ở lần đầu bấm, chờ vài giây nhé.', lien: [18, 2] },
  { id: 7, hoi: 'Phối theo phong cách có sẵn được không?', tu: ['phong cach', 'thu vien', 'mau co san', 'indochine', 'scandinavian', 'luxury', 'modern', 'tan co dien', 'bo phoi goi y', 'goi y'],
    dap: 'Được. Vào mục Thư viện, chọn phòng rồi chọn phong cách (Modern, Scandinavian, Indochine, Luxury, Tân cổ điển...), bấm "Phối gạch theo mẫu này" là app mở ngay bộ gạch đó.\nỞ mục Phối gạch cũng có phần "Bộ phối gợi ý" để thử nhanh.', lien: [1, 18] },
  { id: 8, hoi: 'Tìm một mã gạch cụ thể thế nào?', tu: ['tim ma', 'tim gach', 'ma gach', 'tra ma', 'kiem ma', 'san pham', 'tim nhanh'],
    dap: 'Bấm hình kính lúp ở đầu trang, hoặc dùng ô "Tìm nhanh mã gạch", gõ mã (ví dụ vài số đầu của mã) là ra. Bấm "Xem thêm mẫu" để mở thêm danh sách gạch.', lien: [2, 5] },
  { id: 9, hoi: 'Giá gạch trong app là giá gì?', tu: ['gia', 'gia bao nhieu', 'bao nhieu tien', 'gia ban', 'niem yet', 'chiet khau', 'giam gia', 're', 'mac'],
    dap: 'Giá trong app là giá bán lẻ niêm yết trên mỗi m², đã gồm thuế GTGT {thue}%, để tham khảo. Giá thực tế khi mua (chiết khấu, khuyến mãi, phí vận chuyển) bạn {lh} để được báo chính xác.\nMã ghi "Liên hệ" hoặc "Chưa có giá" là mã chưa có giá niêm yết.', lien: [10, 16] },
  { id: 10, hoi: 'Tính tiền, tính số m² thế nào?', tu: ['tinh tien', 'chi phi', 'tam tinh', 'du toan', 'dien tich', 'm2', 'met vuong', 'tong tien', 'tinh chi phi'],
    dap: 'Mục "Tạm tính" và "Tính chi phí chi tiết" tự tính theo diện tích phòng mẫu. Bạn sửa lại số m² theo nhà mình ở ô số của từng vùng, tổng tiền đổi theo.\nTiền = m² cần mua (đã cộng hao hụt) × giá niêm yết/m². Bảng chi tiết có thêm số viên và số thùng để tham khảo khi đặt hàng.', lien: [11, 9, 12], vd: 'tinh-tien' },
  { id: 11, hoi: 'Hao hụt tính bao nhiêu %?', tu: ['hao hut', 'du', 'mua du', 'cong them', 'phan tram', 'du phong'],
    dap: 'App tự cộng hao hụt theo kiểu lát:\n• Thẳng: 5%\n• So le 1/2, So le 1/3: 7%\n• Chéo 45°: 10%\n• Xương cá: 12%\nĐây là mức tham khảo, thợ lát có thể khuyên mua dư thêm tuỳ mặt bằng nhà bạn.', lien: [10, 3] },
  { id: 12, hoi: 'Cần bao nhiêu viên, bao nhiêu thùng?', tu: ['so vien', 'bao nhieu vien', 'thung', 'hop', 'so luong', 'dat hang'],
    dap: 'Bấm "Tính chi phí chi tiết". Mỗi vùng có số viên và số thùng ước tính (đã cộng hao hụt). Sửa diện tích theo nhà mình là số viên, số thùng đổi theo.', lien: [10, 11] },
  { id: 13, hoi: 'Lưu bộ phối để xem lại thế nào?', tu: ['luu', 'bo suu tap', 'yeu thich', 'luu mau', 'xem lai', 'tim lai', 'trai tim'],
    dap: 'Bấm "Lưu bộ sưu tập" (hoặc "Lưu mẫu") để giữ cả bộ phối, xem lại ở phần "Bộ sưu tập của bạn". Bấm hình trái tim trên mã gạch để đưa vào mục Yêu thích.\nBộ sưu tập lưu ngay trên máy bạn đang dùng, đổi máy khác sẽ không thấy.', lien: [14, 15] },
  { id: 14, hoi: 'Tải ảnh phối về máy thế nào?', tu: ['tai anh', 'luu anh', 'tai xuong', 'chup', 'hinh anh', 'download'],
    dap: 'Bấm "Tải ảnh xuống" (hoặc "Tải ảnh") ở phần bộ phối. Ảnh lưu vào máy, kèm danh sách mã gạch đã chọn.', lien: [15, 13] },
  { id: 15, hoi: 'Gửi bộ phối qua Zalo thế nào?', tu: ['zalo', 'gui', 'chia se', 'share', 'gui link', 'tu van', 'gui cho'],
    dap: '• Muốn được tư vấn: bấm "Gửi Zalo tư vấn". App lưu ảnh phối và chép sẵn nội dung, Zalo mở ra thì bạn dán vào khung chat, đính kèm ảnh rồi gửi.\n• Gửi cho người nhà, bạn bè: bấm "Chia sẻ Zalo", chọn người nhận rồi làm tương tự.\n• Gửi phòng xoay 360°: mở 360° rồi bấm "Gửi link 360°".', lien: [16, 4], vd: 'gui-zalo' },
  { id: 16, hoi: 'Mua gạch, liên hệ tư vấn ở đâu?', tu: ['mua', 'lien he', 'dai ly', 'cua hang', 'dia chi', 'so dien thoai', 'sdt', 'goi', 'tu van', 'giao hang', 'van chuyen', 'xem mau'],
    dap: 'Bạn {lh} để được tư vấn, báo giá và đặt hàng. Nên gửi kèm bộ phối (nút "Gửi Zalo tư vấn") để bên mình xem đúng mã bạn chọn.', zalo: 1, lien: [15, 9] },
  { id: 17, hoi: 'Màu trên màn hình có giống gạch thật không?', tu: ['mau', 'giong that', 'khac that', 'giong hinh', 'giong anh', 'gach that co giong', 'sai mau', 'chinh xac', 'mau thuc'],
    dap: 'Màu trên màn hình có thể khác gạch thật một chút, tuỳ độ sáng và loại màn hình. Bạn xem thêm "Ảnh thật của từng mã", và tốt nhất là xem mẫu gạch thật tại đại lý trước khi mua.', lien: [5, 16] },
  { id: 18, hoi: 'Gạch nào hợp phòng tắm, sân vườn?', tu: ['chong tron', 'chong truot', 'tron', 'phong tam', 'nha tam', 'san vuon', 'ngoai troi', 'hop', 'nen chon', 'loai gach'],
    dap: 'App đã lọc sẵn cho an toàn:\n• Nền phòng tắm: chỉ gợi ý gạch men mờ hoặc chống trượt, không dùng men bóng.\n• Sân vườn, lối đi: gạch chống trượt hoặc gạch dành cho sân.\n• Tường: gạch ốp tường, không đưa gạch chỉ dùng để lát nền lên tường.\nCần tư vấn kỹ hơn, bạn {lh}.', lien: [6, 16] },
  { id: 19, hoi: 'Cài app vào điện thoại thế nào?', tu: ['cai app', 'cai dat', 'tai app', 'man hinh chinh', 'iphone', 'android', 'dien thoai', 'may tinh', 'icon'],
    dap: '• Android (Chrome): bấm dấu ba chấm, chọn "Thêm vào màn hình chính".\n• iPhone (Safari): bấm nút Chia sẻ, chọn "Thêm vào MH chính".\n• Máy tính (Chrome, Edge): bấm biểu tượng cài đặt ở cuối thanh địa chỉ.\nHoặc bấm nút "Cài app" trên thanh menu.', lien: [20], vd: 'cai-app', vdKhach: 1 },
  { id: 20, hoi: 'Không có mạng có dùng được không?', tu: ['mat mang', 'khong co mang', 'offline', 'wifi', '4g', 'app cham', 'cham qua', 'bi cham', 'chay cham', 'mo cham', 'load', 'tai lau', 'khong hien'],
    dap: 'Phần lớn app vẫn mở được khi mất mạng, gạch và ảnh đã xem rồi thì máy giữ lại. Ảnh chưa xem lần nào, màn 360° và gửi link thì cần có mạng.\nNếu app chậm hoặc hiện lỗi, bạn tắt hẳn app rồi mở lại để lấy bản mới nhất.', lien: [19] },
  { id: 21, hoi: 'Quên mật khẩu, xin tài khoản thế nào?', tu: ['mat khau', 'quen', 'tai khoan', 'dang nhap', 'dang ky', 'pass', 'doi mat khau', 'dang xuat', 'thoat'],
    dap: 'Tài khoản do quản lý cấp. Quên mật khẩu hoặc muốn xin thêm tài khoản, bạn liên hệ người đã cấp tài khoản cho bạn để được hỗ trợ.', zalo: 1, lien: [16] },
  { id: 22, hoi: 'Lập báo giá cho khách ở đâu?', tu: ['bao gia', 'phieu', 'in', 'pdf', 'lap bao gia'],
    dap: 'Nút "Báo giá" chỉ hiện với tài khoản nhân viên đã được cấp quyền. Nếu bạn là nhân viên mà chưa thấy nút này, nhắn quản lý để được mở quyền.', lien: [10, 21] },
  { id: 23, hoi: 'Gạch porcelain và ceramic khác gì? Tiêu chuẩn nào?', tu: ['porcelain', 'ceramic', 'tieu chuan', 'quy chuan', 'tcvn', 'qcvn', 'iso', 'hut nuoc', 'tham nuoc', 'xuong gach', 'granite', 'dong chat', 'thong so ky thuat'],
    dap: 'Khác nhau chủ yếu ở độ hút nước của xương gạch (theo tiêu chuẩn gạch ốp lát ISO 13006, Việt Nam áp dụng thành TCVN 13113):\n• Porcelain (granite): hút nước dưới 0,5%, cứng, chịu lực tốt, lát được nền, sân, ngoài trời.\n• Ceramic: hút nước cao hơn (gạch ốp tường thường trên 10%), nhẹ, dễ cắt, hợp ốp tường trong nhà.\nSản phẩm Đồng Tâm theo QCVN 16:2023/BXD. Muốn xem thông số một mã, bạn gõ ví dụ "thông số 3060VAMCOTAY003".', lien: [8] },
  { id: 24, hoi: 'Xem thông số kỹ thuật của gạch?', tu: ['thong so', 'ky thuat', 'thong so ky thuat', 'chat lieu', 'xuong gach', 'do day', 'quy cach'],
    dap: 'Bạn gõ "thông số" kèm mã gạch, ví dụ "thông số 3060VAMCOTAY003". Mình trả lời loại gạch (porcelain hay ceramic), kích thước, bề mặt, men, màu, hoa văn, chống trượt, quy cách thùng, nơi nên dùng, mã gợi ý phối (lấy từ dongtamshop.com), kèm nút gửi hình thông số qua Zalo cho khách. Trên thẻ mã gạch cũng có nút "Thông số kỹ thuật".', lien: [23] },
  { id: 25, hoi: 'Ai tạo ra app này?', tu: ['ai tao', 'ai lam', 'ai viet', 'ai thiet ke', 'ai lap trinh', 'tac gia', 'nguoi tao', 'tao ra ban', 'tao ra em', 'tao app', 'lam app', 'cha de', 'me de'],
    dap: 'Chị Hoàng Yến tạo ra em á.' },
  { id: 26, hoi: 'Xem kế hoạch sản xuất, lịch nhập kho?', tu: ['ke hoach san xuat', 'ke hoach', 'san xuat', 'lich nhap', 'nhap kho', 'khi nao co hang', 'bao gio co hang', 'chung nao ra hang', 'hang moi ve'],
    dap: 'Bạn gõ mã gạch kèm "khi nào có hàng", ví dụ "8080ROME003 khi nào có hàng" hoặc "kế hoạch sản xuất 3060BINHAN001". Mình báo tồn kho hiện có, rồi kế hoạch sản xuất của nhà máy: số thùng và ngày dự kiến nhập kho. Mã chưa có trong app mà có trong kế hoạch mình cũng tra được. Lịch là dự kiến, có thể đổi theo nhà máy.' },
  { id: 27, hoi: 'Xem còn đủ hàng ngay trong báo giá?', tu: ['du hang khong', 'con du hang', 'ton trong bao gia', 'kiem hang bao gia', 'bao gia con hang', 'mau tuong tu', 'mau thay the', 'ma thay the'],
    dap: 'Trong Báo giá, dưới mỗi mã gạch có dòng tồn kho: đủ hàng, thiếu bao nhiêu m², hay hết hàng. Mã thiếu hoặc hết thì có hàng "Mẫu gần giống đủ hàng", bấm là đổi.\nDòng này chỉ nhân viên thấy, không in ra tờ gửi khách. Số lấy theo cột Khả dụng, có ghi ngày xuất SAP.', lien: [22, 26] },
  { id: 28, hoi: 'Hẹn ngày gọi lại cho khách?', tu: ['hen goi', 'goi lai', 'ngay goi', 'nhac goi', 'hom nay can goi', 'cham soc khach', 'theo doi khach', 'lich su khach', 'khach cu', 'khach hang cu'],
    dap: 'Vào Báo giá, mở thẻ Lịch sử, tìm khách rồi bấm "Hẹn, ghi cuộc gọi": ghi khách nói gì, chọn ngày hẹn gọi lại, bấm Lưu.\nTới ngày, thẻ Lịch sử hiện số khách cần gọi, bấm "Cần gọi hôm nay" để xem danh sách. Khách có nhiều báo giá thì có nút "Khách này" để xem hết.', lien: [22, 27] },
  { id: 29, hoi: 'Nên chọn gạch bóng hay gạch mờ?', tu: ['bong hay mo', 'mo hay bong', 'bong va mo', 'bong voi mo', 'gach bong hay', 'nen chon gach bong', 'nen lay gach mo', 'bong kinh hay', 'bong co tron'],
    dap: '• Gạch bóng: phản sáng, phòng trông rộng và sang, dễ lau. Dính nước thì trơn, hợp phòng khách, phòng ngủ, tường.\n• Gạch mờ: ít trơn hơn, ít lộ vệt nước, dấu tay. Hợp nền phòng tắm, bếp, ban công, sân.\nNhà có người lớn tuổi, trẻ nhỏ thì nên ưu tiên gạch mờ cho nền.', lien: [18, 17] },
  { id: 30, hoi: 'Phòng nhỏ, phòng lớn nên lát gạch cỡ nào?', tu: ['co nao', 'kich thuoc nao', 'size nao', 'lat co', 'phong nho', 'phong lon', 'nha nho', 'phong hep', 'gach lon hay nho', 'nen lat gach'],
    dap: 'Gợi ý theo diện tích nền, để tham khảo:\n• Phòng tắm, ban công: 30×30, 30×60, 40×40.\n• Phòng dưới khoảng 20 m²: 60×60.\n• Phòng từ khoảng 20 m²: 80×80 trở lên.\n• Sảnh, phòng rộng thoáng: 60×120, 100×100.\nGạch lớn thì ít đường ron, nhìn rộng hơn, nhưng cắt nhiều ở phòng hẹp nên dễ hao gạch. Bạn thử ngay trên hình phòng trong app để so.', lien: [1, 11] },
  { id: 31, hoi: 'Chừa khe ron bao nhiêu?', tu: ['khe ron', 'chua ron', 'ron bao nhieu', 'ron may ly', 'ron may mm', 'duong ron', 'khe gach', 'cha ron', 'keo cha ron'],
    dap: 'Thường chừa ron khoảng 2 mm cho gạch trong nhà, ngoài trời chừa rộng hơn vì gạch giãn nở theo nắng. Không nên lát khít không chừa ron, gạch dễ bị phồng, bung.\nMàu ron gần màu gạch thì nền liền mạch, ron khác màu thì nổi viên gạch. Mức chính xác bạn hỏi thợ và xem hướng dẫn trên thùng gạch.', lien: [3, 11] },
  { id: 32, hoi: 'Lau chùi, vệ sinh gạch thế nào?', tu: ['ve sinh gach', 'lau chui', 'lau gach', 'lau nha', 'tay gach', 'vet ban', 'o gach', 'bi o', 'xi mang dinh', 'cach lau', 'chui rua', 'tay xi mang'],
    dap: 'Hằng ngày: quét bụi rồi lau bằng nước sạch hoặc nước lau sàn trung tính.\nMới lát xong: lau sạch xi măng, keo chà ron khi còn mới, để khô rất khó tẩy.\nKhông dùng chất tẩy có axit mạnh (nhất là loại chứa HF) và miếng chà kim loại, dễ hỏng mặt men. Chất tẩy lạ thì thử ở góc khuất trước.', lien: [29, 17] },
  { id: 33, hoi: 'Tính diện tích tường cần ốp thế nào?', tu: ['dien tich tuong', 'm2 tuong', 'tinh tuong', 'met vuong tuong', 'op tuong het bao nhieu', 'chu vi', 'tru cua'],
    dap: 'Diện tích tường = chu vi phòng × chiều cao ốp − diện tích cửa.\nVí dụ phòng tắm 2 × 3 m, ốp cao 2,4 m, cửa 0,8 × 2,1 m: (2 + 3) × 2 × 2,4 − 1,68 = 22,32 m².\nBạn nhập số này vào ô m² tường ở "Tính chi phí chi tiết", app tự cộng hao hụt.', lien: [10, 11] },
  { id: 34, hoi: 'Chữ FP, H+ sau mã gạch nghĩa là gì?', tu: ['fp la gi', 'h la gi', 'fp nghia la gi', 'chu fp', 'duoi fp', 'duoi h', 'ky hieu', 'ky hieu ma', 'y nghia ma', 'chu h sau ma', 'doc ma gach'],
    dap: 'Mấy số đầu là cỡ gạch theo cm: 6060 là 60×60, 60120 là 60×120, riêng 100 là 100×100.\nChữ và số tiếp theo là tên bộ và số mẫu.\n• FP: mặt bóng.\n• H+: thường là dòng men kháng khuẩn.\nVí dụ 8080STONE001-FP-H+ là gạch 80×80, bộ STONE, mẫu 001, mặt bóng, men kháng khuẩn.', lien: [24, 8] },
  { id: 35, tep: 1, hoi: 'Làm báo cáo từ file doanh thu?', tu: ['bao cao', 'lam bao cao', 'file doanh thu', 'doanh thu', 'doanh so', 'xuat excel', 'file excel', 'file sap', 'tai file', 'gui file', 'bao cao thang'],
    dap: 'Bạn bấm nút kẹp giấy cạnh ô gõ, chọn file doanh thu chi tiết hóa đơn xuất từ SAP (đuôi .xlsx). Mình đọc rồi làm 4 dạng báo cáo Excel:\n1. Doanh số theo tháng, ngành hàng, KV con.\n2. Mã gạch bán chạy.\n3. Theo khách hàng và mã hàng, gửi thêm bảng giá của thông báo thì mình phân đúng giá hay khác giá.\n4. Chương trình bán hàng.\nBạn cũng hỏi thẳng được số trong file, ví dụ "doanh thu tổng của kv27 là bao nhiêu", "khách nào mua nhiều nhất tháng 11", hoặc gõ "báo cáo mã bán chạy tháng 11". File chỉ đọc trên máy của bạn, không gửi đi đâu.', lien: [] }
];
var GOI_Y_DAU = [1, 39, 4, 35, 10, 15, 24, 26, 19]; // 26: kế hoạch sản xuất (Yến 24/12/2026)
// Yến bỏ câu 16 (mua gạch, liên hệ) khỏi gợi ý đầu, thay bằng thông số kỹ thuật (23/12/2026)
function goiDau() { return THEM.map(function (h) { return h.id; }).concat(GOI_Y_DAU).filter(function (id) { var h = lay(id); return h && choXem(h); }).slice(0, 9); }

function bo(s) { return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
// Chữ lấy từ câu hỏi mẫu (h.y) chỉ để cộng điểm. Một mình chữ chung chung như "không" thì chưa đủ để trả lời, không thì hỏi "hôm nay trời có mưa không" bé cũng đáp chuyện mất mạng.
var CHU_CHUNG = / (khong|nhieu|nhung|duoc|trong|tren|ngay|theo|khac|cach|kieu|dung|giong|gach|khach|hang|phong|that|thuc|hinh|chua|chon|nghia|tinh|lien|dien|khoan|the|nao|cho|xem|muon|minh|ban|cung|nhat|loai|nhu|voi|hoac|lam) /;
function khoa(h) { h.k = h.tu.map(bo).filter(Boolean); h.y = bo(h.hoi).split(' ').filter(function (w) { return w.length > 3; }); }
// Khách gõ có dấu thì từ khoá một chữ phải đúng nghĩa: "mưa" không phải "mua", "chị" không phải "chỉ"
var KHAC_NGHIA = { mua: 'mưa mùa múa', chi: 'chị chí chì', gia: 'già giả', mau: 'máu', goi: 'gối gội gỏi', san: 'sẵn sẳn sản', tron: 'tròn trộn trốn', hop: 'họp', re: 'rể rễ rè', du: 'đủ dù đu', mac: 'mặc', vien: 'viện', cham: 'chăm chấm chậm' };
function dungNghia(cau) {
  return ' ' + String(cau || '').toLowerCase().normalize('NFC').split(/[\s,.;:!?()"'\/]+/).filter(function (w) { var x = KHAC_NGHIA[bo(w)]; return !x || x.normalize('NFC').split(' ').indexOf(w) < 0; }).map(bo).join(' ') + ' ';
}
HOI_DAP.forEach(khoa);
// Câu hỏi thêm trên Google Sheet (trang HoiDap). Lưu lại trong máy để mất mạng vẫn dùng được.
var LUU = 'pg_hoidap', THEM = [];
function csv(t) {
  var r = [], d = [], o = '', q = false;
  for (var i = 0; i < t.length; i++) {
    var c = t[i];
    if (q) { if (c === '"' && t[i + 1] === '"') { o += '"'; i++; } else if (c === '"') q = false; else o += c; }
    else if (c === '"') q = true; else if (c === ',') { d.push(o); o = ''; } else if (c === '\n') { d.push(o); r.push(d); d = []; o = ''; } else if (c !== '\r') o += c;
  }
  if (o || d.length) { d.push(o); r.push(d); }
  return r;
}
function nhan(ds) {
  THEM = [];
  (ds || []).forEach(function (x, i) {
    if (!x || !x[0] || !x[2]) return;
    var h = { id: 1000 + i, hoi: x[0].trim(), tu: (x[1] || '').split(/[,;\n]/), dap: x[2].trim(), dau: /x/i.test(x[3] || ''), lien: [] };
    khoa(h);
    var cu = HOI_DAP.filter(function (y) { return bo(y.hoi) === bo(h.hoi); })[0];
    if (cu) { cu.dap = h.dap; cu.k = cu.k.concat(h.k); cu.y = cu.y.concat(h.y); if (h.dau) THEM.push(cu); } else { HOI_DAP.unshift(h); if (h.dau) THEM.push(h); }
  });
}
try { nhan(JSON.parse(localStorage.getItem(LUU))); } catch (e) {}
var daNap = false;
function napSheet() {
  if (daNap || !window.CAU_HINH || !CAU_HINH.sheet || !window.fetch) return; daNap = true;
  // Máy chủ tài khoản trả trang HoiDap cho người đã đăng nhập. Máy chủ bản cũ chưa có lệnh này thì đọc thẳng Sheet (chỉ được khi Sheet còn để ai có link xem được)
  (window.DuLieu ? DuLieu.hoiDap() : Promise.resolve(null)).then(function (hd) {
    return hd || fetch('https://docs.google.com/spreadsheets/d/' + CAU_HINH.sheet + '/gviz/tq?tqx=out:csv&sheet=HoiDap&t=' + Date.now()).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) { return csv(t || ''); });
  }).then(function (r) {
      // Chưa có trang HoiDap thì Google trả về trang đầu: chỉ nhận khi cột đầu đúng tiêu đề "Câu hỏi".
      if (!r.length || bo(r[0][0]).indexOf('cau hoi') !== 0) return;
      var ds = r.slice(1).map(function (x) { return x.slice(0, 4); });
      HOI_DAP = HOI_DAP.filter(function (h) { return h.id < 1000; });
      nhan(ds);
      try { localStorage.setItem(LUU, JSON.stringify(ds)); } catch (e) {}
    }).catch(function () {});
}
function tim(cau) {
  var c = ' ' + bo(cau) + ' ', c1 = dungNghia(cau), tot = null, max = 0;
  HOI_DAP.forEach(function (h) {
    if (!choXem(h)) return;
    var d = 0, chac = false, rieng = 0;
    h.k.concat(h.y).forEach(function (k, i) {
      if ((k.indexOf(' ') < 0 ? c1 : c).indexOf(' ' + k + ' ') >= 0) { d += k.split(' ').length * 3 + k.length / 10; if (i < h.k.length) chac = true; else if (!CHU_CHUNG.test(' ' + k + ' ')) rieng++; }
      else if (k.length > 4 && c.indexOf(k) >= 0) d += 1;
    });
    // Phải trúng từ khoá, hoặc 2 chữ riêng của câu hỏi mẫu (câu trên Sheet: 1 chữ), hoặc gõ y câu mẫu
    if (!chac && rieng < (h.id >= 1000 ? 1 : 2) && bo(h.hoi) !== c.trim()) return;
    if (d > max) { max = d; tot = h; }
  });
  return max >= 3 ? tot : null;
}
// Tra mã gạch: "cho mình hình 4080snow001" -> ảnh viên gạch, kích thước, màu, bề mặt, giá niêm yết (giá theo Sheet như trong app).
function dsGach() { return window.DS_GACH || []; }
function dep(s) { s = String(s || '').replace(/_/g, ' ').toLowerCase(); return s.charAt(0).toUpperCase() + s.slice(1); }
// "3060 có hàng" là hỏi cả cỡ 3060, không phải mã 3060CO…: chữ đứng rời sau cỡ gạch chỉ nhận khi giống tên dòng gạch thật.
var CHU_THUONG = /^(CO|CON|KHONG|KO|K|HANG|BAO|NHIEU|MA|MAU|LO|KHO|TON|HET|M|M2|MET|THUNG|HOP|VIEN|LOAI|GACH|NAO|GI|NHUNG|CAC|THI|LA|VA|VOI|HAY|HOAC|O|TAI|TRONG|NGOAI|CHO|XEM|GIA|HINH|ANH|DUOC|MINH|EM|ANH|CHI|BAN|NHE|NHA|A|DI|NAY|DO|CAN|LAY|MUA|TREN|DUOI|DE|LAT|OP|NEN|TUONG|BONG|MO|MEN|MATT?|NHAM|BE|MAT|POLISH|SATIN)$/;
function laTenDong(so, chu, ds) {
  if (/\d/.test(chu)) return true;
  if (CHU_THUONG.test(chu)) return false;
  return ds.some(function (g) { return g.ma.replace(/-.*$/, '').replace(/\d+$/, '') === so + chu; });
}
// Cỡ gạch khách gọi bằng nhiều cách: "60x60", "600x600", "1 mét", "1m", "100" → tiền tố mã 6060, 100. Trả về cỡ và phần câu còn lại.
function maCo(a, b) { var n = Math.min(a, b), l = Math.max(a, b); return n === 100 && l === 100 ? '100' : '' + n + l; }
function coGach(cau) {
  var t = boGiu(cau) + ' ', co = '', coMa = /(?:^|\D)\d{3,6} ?[a-z]+\d/.test(t.replace(/\d+ ?x ?\d+/g, ' ')), hoi = hoiTon(cau) || hoiSale(cau) || /\b(gach|ma|co|loai|kho|size)\b/.test(t) || /^\W*\d+ ?(m|met)?\W*$/.test(t);
  t = t.replace(/(^|[^\d.,])(\d{2,4}) ?(?:cm|mm)? ?[x×*] ?(\d{2,4})(?: ?x ?\d{1,2})?(?![\d])(?: ?(?:cm|mm)\b)?/g, function (m, d, a, b) {
    a = +a; b = +b; var l = Math.max(a, b); if (l > 180 || l > 120 && Math.min(a, b) >= 100) { a /= 10; b /= 10; }
    if (a < 5 || a % 1 || b % 1) return m; co = co || maCo(a, b); return d + ' ';
  });
  if (!co && !coMa && hoi) {
    t = t.replace(/(^|[^\d.,])1 ?(?:m|met) ?x ?1 ?(?:m|met)\b|(^|[^\d.,])1 ?(?:m|met)\b(?! ?(?:2|vuong))/, function (m, a, b) { co = '100'; return (a || b || '') + ' '; });
    if (!co) t = t.replace(/(^|[^\d.,])(100|120)(?= )(?! ?(?:m2|m |met|thung|hop|vien|trieu|ngan|nghin|k |%))/, function (m, d, n) { co = n === '100' ? '100' : '120120'; return d + ' '; });
  }
  return { co: co, con: t };
}
function tenCo(co) { return co === '100' ? '100×100 (1 mét)' : co.length === 4 ? co.slice(0, 2) + '×' + co.slice(2) : co.length === 5 ? co.slice(0, 2) + '×' + co.slice(2) : co.slice(0, 3) + '×' + co.slice(3); }
// Bề mặt khách hỏi. Dữ liệu chỉ có bóng và mờ; nhám, chống trượt thì xem nhóm mờ (kèm lời nhắc).
function beMat(cau) {
  var c = ' ' + bo(cau) + ' ', tho = String(cau).toLowerCase().normalize('NFC');
  if (/ (ban bong|satin|semi) /.test(c)) return { be: '', nhac: 'Dữ liệu chưa ghi riêng loại bán bóng nên mình chưa lọc được theo loại này.' };
  if (/ (nham|san|chong tron|chong truot) /.test(c) && !/sân|sàn|sẵn|sản/.test(tho)) return { be: 'mờ', nhac: 'Dữ liệu chưa ghi riêng loại nhám, chống trượt; dưới đây là nhóm men mờ.' };
  var b = / (bong|polish|polished|glossy) /.test(c), m = / (mo|mat|matt|matte) /.test(c) && !/mở|mặt|mát|mất/.test(tho.replace(/bề mặt/g, '')) || /mờ/.test(tho);
  return { be: b === m ? '' : b ? 'bóng' : 'mờ', hai: b && m, nhac: '' };
}
var MEN = { 'BÓNG': 'bóng', 'MỜ': 'mờ' };
function duoiFP(m) { return /FP/.test(String(m).toUpperCase().replace(/^.*?\d{3,6}[A-Z]+\d*/, function (k) { return /FP$/.test(k) ? 'FP' : ''; })); }
// Bề mặt của một mã trong kho: theo app trước; ngoài app thì theo ký hiệu SAP (porcelain có FP là mài bóng, không có là mờ),
// còn lại theo dòng cùng tên trong app nếu cả dòng một kiểu. Không chắc thì để trống.
// Mẫu trong app của một dòng kho: theo mã SAP, không có thì theo tên mã (cùng có hoặc cùng không có FP).
function gachTon(r) { var ten = tenMa(r), fp = duoiFP(r[3]); return gachSap(r[2]) || dsGach().filter(function (x) { return x.ma.replace(/-.*$/, '').toUpperCase() === ten && duoiFP(x.ma) === fp; })[0]; }
function beKho(r) {
  var ten = tenMa(r), fp = duoiFP(r[3]), ds = dsGach(), g = gachTon(r), loai = String(r[3]).slice(0, 3).toUpperCase();
  if (g) return MEN[g.men] || (fp ? 'bóng' : '');
  if (loai === 'POR' && fp) return 'bóng';
  if (loai !== 'POR' && loai !== 'CER') return '';
  var dongTen = ten.replace(/^\d+/, '').replace(/\d+$/, ''), kieu = {}, n = 0, men = loai === 'CER';
  ds.forEach(function (x) { if (/ceramic/i.test(x.xuong || '') === men && !duoiFP(x.ma) && x.ma.replace(/^\d+([A-Z]+).*$/, '$1') === dongTen) { kieu[MEN[x.men] || '?'] = 1; n++; } });
  kieu = Object.keys(kieu);
  if (n > 1) return kieu.length === 1 && kieu[0] !== '?' ? kieu[0] : '';
  return loai === 'POR' && !kieu[0] && /^\d{3,6}[A-Z]{2,}/.test(ten) ? 'mờ' : '';
}
// Không hiểu câu nhưng có số giống cỡ gạch: đoán vài cỡ để hỏi lại.
function doanCo(cau) {
  var ra = [], so = {};
  (boGiu(cau).match(/\d+/g) || []).forEach(function (n) { so[n.length > 2 && /0$/.test(n) && +n >= 150 ? String(n / 10) : n] = 1; });
  dsGach().forEach(function (g) { var a = g.rong / 10, b = g.dai / 10, c = maCo(a, b); if ((so[a] || so[b]) && ra.indexOf(c) < 0) ra.push(c); });
  return ra.sort(function (x, y) { var v = function (c) { return c === '100' || c.slice(0, 2) === c.slice(2) ? 0 : 1; }; return v(x) - v(y); }).slice(0, 4);
}
function timMa(cau) {
  var cg = coGach(cau), c = bo(cg.con.replace(SO_LUONG, ' ')).toUpperCase(), ds = dsGach(), ra = { ma: [], co: cg.co }, re = /\b(100(?= ?[A-Z])|\d{4,6})( ?)([A-Z]+\d*)?\b/g, k;
  function goc(g) { return g.ma.replace(/-.*$/, ''); }
  while ((k = re.exec(c))) {
    if (k[2] && k[3] && !laTenDong(k[1], k[3], ds)) { re.lastIndex = k.index + k[1].length; k[2] = ''; k[3] = undefined; }
    var so = k[1], t = so + (k[3] || ''), hit = [];
    if (k[3]) {
      hit = ds.filter(function (g) { return goc(g) === t; });
      if (!hit.length) hit = ds.filter(function (g) { return g.ma.indexOf(t) === 0; }).slice(0, 6);
    }
    hit.forEach(function (g) { if (ra.ma.indexOf(g) < 0) ra.ma.push(g); });
    if (hit.length) continue;
    if (k[3] && !k[2]) { ra.khong = (ra.khong || []).concat(t); continue; }
    if (!ra.co && so !== '100' && ds.some(function (g) { return g.ma.indexOf(so) === 0 && /[A-Z]/.test(g.ma.charAt(so.length)); })) ra.co = so;
  }
  return ra;
}
// ===== Tồn kho (chỉ người đã đăng nhập; máy chủ kiểm tra lại tài khoản). Địa chỉ ở CAU_HINH.tonKho =====
// Thứ tự ưu tiên xem hàng Yến chốt 21/12/2026 (tối): lấy 1 lô, ưu tiên kho gần trước.
// Chỉ báo các kho trong danh sách này; kho khác (miền Bắc...) bỏ hẳn, kể cả trong tổng. Sửa ở đây thì sửa cả KHO trong be-bot-ton-kho.gs.
// k: plant hoặc plant-kho con; re: nhận theo tên kho khi mã khác; ten: tên ngắn; tg: thời gian về hàng.
var KHO = [
  // Kho gần
  { k: '2300', ten: 'Dota' },
  { k: '2400', ten: 'BMP' },
  { k: '1100-TG04', ten: 'Dota (TG04)' },
  { k: '1100-TG03', ten: 'BMP (TG03)' },
  { k: '1100-TG05', ten: 'Kho ngói (TG05)' }, // ngói xi măng chủ yếu nằm ở đây (Yến chốt 23/12/2026: nhóm kho gần, sau TG03)
  { k: '1121', ten: 'Cần Thơ' },
  { k: '1101', ten: 'Long An' },
  { k: '1120', ten: 'Đồng Tháp' },
  { k: '1118', ten: 'Tân Kiên' },
  { k: '1125', ten: 'Bình Dương', tg: 'điều chuyển 2-3 ngày' },
  { k: '1115', ten: 'Đồng Nai', tg: 'điều chuyển 2-3 ngày' },
  // Kho xa
  { k: '2200', ten: 'NM Miền Trung', tg: 'đi tàu theo lịch' },
  { k: '1100-TG02', ten: 'MN Miền Trung (TG02)' },
  { k: '1110', re: /quang nam|tam ky/, ten: 'Quảng Nam', tg: 'đi tàu theo lịch' },
  { k: '1111', re: /binh dinh|quy nhon/, ten: 'Bình Định', tg: '7 ngày' },
  { k: '1112', re: /nha trang|khanh hoa/, ten: 'Nha Trang', tg: '7 ngày' },
  { k: '1113', re: /dak ?lak|buon ma/, ten: 'Daklak', tg: '14 ngày' }
];
// dòng máy chủ trả: [plant, tên kho, mã vật tư, mô tả, kho con, lô, ĐVT, khả dụng]
function hang(r) {
  for (var i = 0; i < KHO.length; i++) {
    var k = KHO[i];
    if (k.k === r[0] || k.k === r[0] + '-' + String(r[4]).toUpperCase() || (k.re && k.re.test(bo(r[1])))) return i;
  }
  return 99;
}
// Câu hỏi nêu kho ("kho 1121", "Cần Thơ", "TG04", "BMP"): trả các vị trí trong KHO. Dota/BMP gồm cả kho con TG04/TG03.
function khoHoi(cau) {
  var c = ' ' + bo(cau) + ' ', ra = [];
  KHO.forEach(function (k, i) {
    var ma = k.k.toLowerCase().replace('-', ' '), con = (k.k.split('-')[1] || '').toLowerCase(), ten = bo(k.ten.replace(/\(.*\)/, ''));
    if (c.indexOf(' ' + ma + ' ') >= 0 || con && c.indexOf(' ' + con + ' ') >= 0 || !con && ten.length > 2 && !/^(nm|mn) /.test(ten) && c.indexOf(' ' + ten + ' ') >= 0 || k.re && k.re.test(c)) ra.push(i);
  });
  // "Dota", "BMP" gồm cả kho con TG04/TG03 cùng tên
  ra.slice().forEach(function (i) { var t = bo(KHO[i].ten.replace(/\(.*\)/, '')); KHO.forEach(function (k, j) { if (ra.indexOf(j) < 0 && /\(/.test(k.ten) && bo(k.ten.replace(/\(.*\)/, '')) === t && c.indexOf(' ' + (k.k.split('-')[1] || '#').toLowerCase() + ' ') < 0 && !/tg\d/.test(c)) ra.push(j); }); });
  return ra;
}
// Bỏ số kho khỏi câu trước khi tìm mã, để "kho 1121", "2300" không bị hiểu là cỡ gạch.
function boSoKho(cau) { return String(cau).replace(/\b1100[ -]?tg0\d\b/gi, ' ').replace(/\btg0\d\b/gi, ' ').replace(new RegExp('\\b(' + KHO.map(function (k) { return k.k.split('-')[0]; }).join('|') + ')\\b', 'g'), ' '); }
function tenKho(r) { var i = hang(r); return i < 99 ? (KHO[i].k || '') + ' ' + KHO[i].ten : r[0] + ' ' + (r[1] || '') + (r[4] ? ' (' + r[4] + ')' : ''); }
function tgKho(r) { var i = hang(r); return i < 99 && KHO[i].tg ? ' · ' + KHO[i].tg : ''; }
function so(n) { return (Math.round(n * 100) / 100).toLocaleString('vi-VN'); }
function tenMa(r) {
  if (laNgoiR(r)) return tenNgoi(r);
 var m = String(r[3]).toUpperCase().match(/\d{3,6}[A-Z]{2,}\d*/); return m ? m[0] : (String(r[3]).split(',')[1] || '').trim() || r[3] || r[2]; }
function hoiKH(cau) { return /ke hoach|san xuat|lich nhap|lich ve|lich ra|(khi|chung|bao gio|may gio|luc|hom|ngay) nao|bao gio|may gio|\bra hang|\bve hang|nhap hang|nhap kho|co hang lai|co lai|dot hang moi|hang moi ve|du kien/.test(bo(cau)); }
function hoiTon(cau) { return hoiKH(cau) || /con hang|ton kho|het hang|con khong|con ko|con bao nhieu|\bton\b|\blo\b|\bkho\b|xem hang|giu hang|co hang|nao con\b|con nao\b|\d ?(?:thung|hop)\b/.test(bo(cau)); }
// Số lượng khách nói rõ: m², thùng hoặc viên. Không nói thì null.
function boGiu(s) { return String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd'); }
var SO_LUONG = /(?:^|[^\d.,])(\d[\d.,]*) ?(m2|m(?:et)? vuong|met\b|m |thung\b|hop\b)|(?:^|[^\d.,])(\d{1,3}(?:[.,]\d{3})*) ?(vien\b)/; // "4080 viền" là cỡ gạch, không phải 4080 viên
function soCan(cau) {
  var m = coGach(cau).con.match(SO_LUONG);
  if (!m) return null;
  m = [0, m[1] || m[3], m[2] || m[4]];
  var t = m[1].replace(/[.,]$/, ''), n = parseFloat(/^\d{1,3}([.,]\d{3})+$/.test(t) ? t.replace(/[.,]/g, '') : t.replace(',', '.'));
  return n > 0 ? { n: n, dv: /thung|hop/.test(m[2]) ? 'thung' : m[2] === 'vien' ? 'vien' : 'm2' } : null;
}
// Ngày số liệu, không phải giờ đọc Sheet. k.sap.tep: biết đúng giờ xuất SAP (theo tệp XLSX); không thì là lúc nội dung bảng tồn kho đổi.
// Bảng vừa đổi sau lần máy chủ đọc (nhớ tạm 10 phút) thì chưa ghi ngày mới cho số liệu cũ
function chuNgaySap(k) {
  if (!k.sap || new Date(k.at) < k.sap.len) return 'Đọc bảng tồn kho lúc ' + new Date(k.at).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }) + '. Chưa rõ ngày xuất SAP.';
  var d = new Date(k.sap.sap), hai = function (n) { return ('0' + n).slice(-2); }, n = 0, i = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1), nay = new Date();
  for (; i <= nay && n < 60; i.setDate(i.getDate() + 1)) if (i.getDay()) n++; // số ngày làm việc đã qua, không tính Chủ nhật
  return 'Hàng khả dụng, ' + (k.sap.tep ? 'xuất SAP' : 'bảng tồn kho cập nhật') + ' lúc ' + hai(d.getHours()) + ':' + hai(d.getMinutes()) + ' ngày ' + hai(d.getDate()) + '/' + hai(d.getMonth() + 1) + '/' + d.getFullYear() + '.' + (n >= 2 ? ' Số liệu đã ' + n + ' ngày làm việc chưa cập nhật, bạn hỏi lại kho trước khi hứa giao.' : '');
}
function goiKho(gui) {
  if (laKhach() && !gui.chuaHieu) return Promise.reject(new Error('KHACH')); // chặn cuối: khách đại lý không bao giờ hỏi kho, sale
  var url = window.CAU_HINH && CAU_HINH.tonKho, s = null;
  try { s = JSON.parse(localStorage.getItem('pg_tk')); } catch (e) {}
  if (!url) return Promise.reject(new Error('CHUA_NOI'));
  if (!s || !s.u || !s.h) return Promise.reject(new Error('TAI_KHOAN'));
  return fetch(url, { method: 'POST', body: JSON.stringify(Object.assign({ u: s.u, h: s.h }, gui)) }).then(function (r) { return r.json(); })
    .then(function (k) { if (!k || !k.ok) throw new Error(k && k.loi || 'LOI'); return k; });
}
// ===== Kế hoạch sản xuất và nhập kho (Yến 24/12/2026): trang KeHoachSX trong Sheet sale riêng tư, máy chủ chỉ trả cho người đã đăng nhập.
// Mã ERP "418080CATANIA003-FP" = 2 số đầu (nhóm hàng) + mã gạch; "41DTD8080NAPOLEON004" có thêm DTD. So với mã app bỏ đuôi -H+.
var KH = null, KH_MA = {}, KH_TEN = {}, KH_XONG = 0;
// Câu có mã dạng 3060BINHAN001 mà app chưa có mã đó
function maLa(cau) { var m = bo(cau).replace(/\s+(?=\d{3}\b)|(\d{4,6})\s+(?=[a-z])/g, '$1').match(/\b\d{4,6}[a-z]{3,}\d{3}\b/g) || []; return m.some(function (t) { return !dsGach().some(function (g) { return g.ma.replace(/-.*$/, '').toLowerCase() === t; }); }); }
function layKH() {
  if (KH && Date.now() - KH.luc < 600000) return KH.cho;
  var m = KH = { luc: Date.now(), cho: goiKho({ keHoach: 1 }).then(function (k) {
    // Mã chỉ có trong kế hoạch (chưa có trong app, vd 3060BINHAN001): ghi nhớ để phần sửa lỗi gõ không đổi thành mã khác
    (k.kh || []).forEach(function (r) { var e = maERP(r[1]).toLowerCase(), t = e.match(/^\d{4,6}([a-z]+)/); KH_MA[e.replace(/-.*$/, '')] = 1; if (t) KH_TEN[t[1]] = 1; });
    KH_XONG = 1; return k.kh || []; }) };
  m.cho.catch(function () { if (KH === m) KH = null; }); return m.cho;
}
function maGon(ma) { return String(ma || '').toUpperCase().replace(/\s+/g, '').replace(/-H\+?$|\+$/, ''); }
// Hỏi đầu số của mã (Yến 27/12/2026): "6060TRUONGSON005 là 41DTD, 44 hay 45". Chỉ trả theo mã đầy đủ ghi trong kế hoạch sản xuất, không đoán.
function hoiDauSo(cau) { var c = bo(cau); return /\d{4,6} ?[a-z]{3,} ?\d{3}/.test(c) && /dau so|dau ma|ma day du|ma erp|ma (nha may|nhom)|\b(41|44|45) ?(dtd)?\b.*\b(hay|hoac|khong|ko|chua|a|ha)\b|\bla (41|44|45)\b/.test(c); }
function dauSo(ma) { var m = maGon(ma).match(/^(\d{2}(?:DTD)?)(?=\d{4})/); return m ? m[1] : ''; }
function maERP(ma) { return maGon(ma).replace(/^\d{2}(DTD)?(?=\d{4})/, ''); }
function ngayKH(t) { var m = String(t || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/g) || []; return m.map(function (x) { var p = x.split('/'); return new Date((p[2].length === 2 ? 2000 + +p[2] : +p[2]), p[1] - 1, +p[0]); }); }
function soKH(t) { return +String(t || '').replace(/\D/g, '') || 0; }
// Các dòng kế hoạch còn hiệu lực của những mã khách hỏi: nhập xong trước hôm nay 2 ngày thì bỏ.
function dongKH(kh, mas) {
  var can = mas.map(maGon), hom = new Date(); hom.setHours(0, 0, 0, 0); hom.setDate(hom.getDate() - 2);
  return kh.filter(function (r) { var d = ngayKH(r[4]), het = d[1] || d[0]; return can.indexOf(maERP(r[1])) >= 0 && (!het || het >= hom); });
}
function vietKH(r) {
  var d = ngayKH(r[4]), f = function (x) { return ('0' + x.getDate()).slice(-2) + '/' + ('0' + (x.getMonth() + 1)).slice(-2); }, sl = soKH(r[3]), da = soKH(r[5]);
  var lich = d.length > 1 ? 'từ ' + f(d[0]) + ' đến ' + f(d[1]) + '/' + d[1].getFullYear() : d.length ? 'ngày ' + f(d[0]) + '/' + d[0].getFullYear() : r[4];
  return '• ' + maERP(r[1]) + (r[0] ? ' (nhà máy ' + r[0] + ')' : '') + ': kế hoạch ' + sl.toLocaleString('vi-VN') + ' thùng, dự kiến nhập kho ' + lich + (da ? ', đã nhập ' + da.toLocaleString('vi-VN') + ' thùng' : '') + '.';
}
// Câu bé chưa hiểu: gửi về trang CauChuaHieu trong Sheet sale riêng tư của Yến (máy chủ be-bot-ton-kho.gs ghi), mỗi tuần Yến xem rồi thêm câu trả lời vào trang HoiDap.
// Chỉ tài khoản đã đăng nhập, mỗi câu gửi 1 lần, lỗi mạng thì bỏ qua.
var DA_GHI = {};
function ghiChuaHieu(c) { c = String(c || '').trim().slice(0, 300); if (!c || DA_GHI[c]) return; DA_GHI[c] = 1; goiKho({ chuaHieu: c }).catch(function () {}); }
// Bộ đệm 3 phút theo nhóm cỡ: hỏi lại cùng cỡ thì trả ngay, không gọi máy chủ nữa.
var TON = {};
function layTon(q) {
  var key = [].concat(q).join(','), c = TON[key];
  if (c && Date.now() - c.luc < 180000) return c.cho;
  // Lưu kết quả trong máy 8 phút (máy chủ cũng chỉ đọc lại file tồn kho mỗi 10 phút): mở lại app hỏi cùng cỡ là có ngay, không chờ máy chủ thức dậy
  try { var lu = JSON.parse(localStorage.getItem('pg_ton') || 'null'); if (lu && lu.u === tkTon() && lu.k[key] && Date.now() - lu.k[key].luc < 480000) { var d0 = lu.k[key].d; TON[key] = { luc: lu.k[key].luc, cho: Promise.resolve(d0) }; return TON[key].cho; } } catch (e) {}
  var m = TON[key] = { luc: Date.now(), cho: Promise.all([goiKho({ q: q }), window.DuLieu ? DuLieu.ngaySap() : null]).then(function (r) { r[0].sap = r[1]; return r[0]; }) };
  // Kết quả rỗng (máy chủ đang bận, Sheet đang cập nhật) thì không giữ, lần hỏi sau gọi lại.
  m.cho.then(function (k) { if ((!k || !k.dong || !k.dong.length) && TON[key] === m) delete TON[key]; else luuTon(key, k); }, function () { if (TON[key] === m) delete TON[key]; });
  return m.cho;
}
function tkTon() { try { return (JSON.parse(localStorage.getItem('pg_tk')) || {}).u || ''; } catch (e) { return ''; } }
function luuTon(key, k) {
  try {
    var lu = JSON.parse(localStorage.getItem('pg_ton') || 'null'), n = Date.now();
    if (!lu || lu.u !== tkTon()) lu = { u: tkTon(), k: {} };
    Object.keys(lu.k).forEach(function (x) { if (n - lu.k[x].luc > 480000) delete lu.k[x]; });
    lu.k[key] = { luc: n, d: k }; var t = JSON.stringify(lu);
    if (t.length > 2e6) { lu.k = {}; lu.k[key] = { luc: n, d: k }; t = JSON.stringify(lu); }
    if (t.length <= 2e6) localStorage.setItem('pg_ton', t);
  } catch (e) { try { localStorage.removeItem('pg_ton'); } catch (e2) {} }
}
// Mở khung hỏi đáp là đánh thức máy chủ và lấy sẵn sale + cỡ hay hỏi, để lúc gõ xong câu hỏi đã có dữ liệu.
function hamNong() {
  if (laKhach()) return;
  var s = null; try { s = JSON.parse(localStorage.getItem('pg_tk')); } catch (e) {}
  if (!s || !s.u || !window.CAU_HINH || !CAU_HINH.tonKho) return;
  laySale().catch(function () {}); layTon(['6060']).catch(function () {}); layKH().catch(function () {});
}
// ===== Hàng sale: bảng nằm ở Google Sheet riêng tư, máy chủ chỉ trả cho người đã đăng nhập và tự bỏ khi hết hạn. Không ghi giá sale vào mã web. =====
// Ai xem giá nào do máy chủ quyết theo tài khoản (trang Quyen của Sheet sale): xem = 'C2' giá đại lý, 'LE' giá khách lẻ, 'CA2' cả hai.
// Dòng: [mã SAP, mã gạch, ngành, cỡ, giỏ, lẻ/m², lẻ/thùng, C2 thường: nhận/m², nhận/thùng, giao/m², giao/thùng, C2 vét kho: 4 giá như trên, TB lẻ, TB C2, từ, đến (yyyymmdd), loại]
var SALE = null;
function laySale() {
  if (SALE && Date.now() - SALE.luc < 600000) return SALE.cho;
  var m = SALE = { luc: Date.now(), cho: goiKho({ sale: 1 }).then(function (x) { return x.sale === undefined ? { sale: null } : dangChay(x); }) };
  m.cho.catch(function () { if (SALE === m) SALE = null; });
  return m.cho;
}
// Bảng sale dán sớm: dòng chưa tới ngày bắt đầu thì chưa tính là đang sale, chỉ nhắc ngày bắt đầu (k.sap)
var SALE_MA = {}; // mã có trong bảng sale, để không bị sửa nhầm sang mã khác gần giống (2560WOOD001 khác 2080WOOD001)
function dangChay(x) {
  if (!x.sale) return x;
  x.sale.forEach(function (r) { SALE_MA[chuanTen(r[1]).toLowerCase()] = 1; });
  var nay = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10).replace(/-/g, ''), sap = x.sale.filter(function (r) { return r[17] && String(r[17]) > nay; });
  return Object.assign({}, x, { sale: x.sale.filter(function (r) { return !(r[17] && String(r[17]) > nay) && !(r[18] && String(r[18]) < nay); }), sap: sap });
}
function hoiSoTB(cau) { var c = bo(cau); return /\b(tb|thong bao)\b/.test(c) && /\b(so may|may|nao|so bao nhieu|so gi|la gi|so)\b/.test(c); }
// Gom số thông báo theo loại khách. Tài khoản chỉ xem giá khách lẻ thì máy chủ đã xoá cột TB C2, nên không lộ TB C2.
function traSoTB(cau, ds, xem) {
  var c = bo(cau), hoiC2 = /\b(c ?2|dai ly)\b/.test(c), hoiLe = /\b(khach le|le|cong trinh|du an|showroom)\b/.test(c);
  function gom(i) { var m = {}; ds.forEach(function (r) { var t = r[i]; if (!t) return; var x = m[t] || (m[t] = { tb: t, n: 0, tu: r[17], den: r[18], gio: {} }); x.n++; if (r[4]) x.gio[r[4]] = 1; if (r[17] && (!x.tu || r[17] < x.tu)) x.tu = r[17]; if (r[18] > x.den) x.den = r[18]; }); return Object.keys(m).map(function (k) { return m[k]; }).sort(function (a, b) { return String(b.tu).localeCompare(String(a.tu)) || (a.tb < b.tb ? -1 : 1); }); }
  function viet(ds) { return ds.map(function (x) { var g = Object.keys(x.gio); return '• ' + x.tb + ': ' + x.n + ' mã' + (g.length ? ' giỏ ' + g.join(', ') : '') + (x.tu ? ', từ ' + ngayVN(String(x.tu)) : '') + (x.den ? ' đến hết ' + ngayVN(String(x.den)) : ''); }).join('\n'); }
  var c2 = gom(16), le = gom(15), ra = [];
  if (hoiC2 || !hoiLe) { if (c2.length) ra.push('Thông báo sale cho đại lý C2:\n' + viet(c2)); else if (hoiC2) ra.push(xem === 'LE' ? 'Tài khoản này chỉ xem được giá khách lẻ, công trình nên mình không báo thông báo của đại lý C2.' : 'Bảng sale chưa ghi số thông báo cho đại lý C2.'); }
  if ((hoiLe || !hoiC2) && le.length) ra.push('Thông báo sale cho khách lẻ, công trình:\n' + viet(le));
  return ra.join('\n\n') || 'Bảng sale đang chạy chưa ghi số thông báo.';
}
function hoiSale(cau) { var c = bo(cau); return hoiSoTB(cau) && /\b(c ?2|dai ly|khach le|kich cau|chuong trinh)\b/.test(c) || /\b(sale|sales|khuyen mai|kich cau|vet kho)\b|\bgia (ban )?(cho )?(dai ly|c ?2)\b/.test(c) || /\bgiam gia\b/.test(c) && /\d{4}/.test(c); }
function chuanTen(m) { return String(m).toUpperCase().replace(/\s+/g, '').replace(/-H\+$/, '').replace(/-?FP$/, '').replace(/^(DTD|DTS|CT|D)(?=\d)/, ''); }
function saleCua(g, ds) { var ten = chuanTen(g.ma), fp = duoiFP(g.ma); return ds.filter(function (r) { return g.sap && r[0] === String(g.sap) || chuanTen(r[1]) === ten && duoiFP(r[1]) === fp; }); }
function tien(n) { return Math.round(n).toLocaleString('vi-VN'); }
function ngayVN(d) { return d.slice(6) + '/' + d.slice(4, 6) + '/' + d.slice(0, 4); }
function tenSale(r) { return r[1].replace(/-H\+$/, '').replace(/-?FP$/, '') + (r[19] && r[19] !== 'AA' ? ' (loại ' + r[19] + ')' : ''); }
function vetKho(r) { return /co ban/.test(bo(r[4])); }
// Giá niêm yết chỉ ghi khi đúng mã SAP trong app, để không so nhầm loại.
function vietSale(r, xem) {
  var g = gachSap(r[0]), ny = g && g.gia, vet = vetKho(r), hai = xem === 'CA2', ra = tenSale(r) + ' · CÓ SALE' + (xem === 'C2' ? ' · giá đại lý C2' : xem === 'LE' ? ' · giá khách lẻ, công trình' : '');
  function gia(i) { return tien(r[i]) + ' đ/m²' + (ny ? ' (giảm ' + Math.round((1 - r[i] / ny) * 100) + '%)' : '') + ', ' + tien(r[i + 1]) + ' đ/thùng'; }
  if (ny) ra += '\nNiêm yết: ' + tien(ny) + ' đ/m²' + (g.ngoaiBang ? ' (giá cũ đổi thuế, mã không có trong bảng giá từ ' + g.ngoaiBang + ')' : '');
  if (xem !== 'C2') ra += (hai ? '\n\nKHÁCH LẺ, CÔNG TRÌNH' : '') + '\nGiá' + (vet ? ' khi mua vét kho' : ' sale') + ', đã gồm giao hàng: ' + gia(5);
  if (xem !== 'LE') {
    if (hai) ra += '\n\nĐẠI LÝ C2';
    var giao = function (i) { return +r[i] ? '\n• Giao hàng: ' + gia(i) : ''; };
    if (+r[11]) ra += '\nMua vét kho:\n• Nhận tại kho: ' + gia(11) + giao(13) + '\nKhông vét kho:';
    ra += '\n• Nhận tại kho: ' + gia(7) + giao(9);
    if (!+r[9]) ra += '\nChương trình này chỉ có giá nhận tại kho, nhà máy; chưa có giá giao hàng.';
  }
  return ra + (hai ? '\n' : '') + (vet ? '\nVét kho là lấy hết hàng của mã này trong miền.' : '\nMua bao nhiêu cũng được, bán theo thùng.');
}
function dieuKien(ds) {
  var tb = [], den = '';
  ds.forEach(function (r) { [r[15], r[16]].forEach(function (x) { if (x && tb.indexOf(x) < 0) tb.push(x); }); if (!den || r[18] < den) den = r[18]; });
  return 'Trả tiền trước, không đổi trả, không chừa hàng. Giá đã gồm thuế GTGT.\nTheo ' + tb.sort().join(', ') + ', đến hết ' + ngayVN(den) + '.';
}
// Chọn lô cho số lượng cần: theo thứ tự kho, ưu tiên 1 lô đủ; không có mới ghép 2 lô, rồi 3 lô trong cùng kho.
function chonLo(dong, can) {
  var theoKho = {};
  dong.forEach(function (r) { var k = hang(r) + '|' + r[0] + '|' + r[4]; (theoKho[k] = theoKho[k] || []).push(r); });
  var khoa = Object.keys(theoKho).sort(function (a, b) { return parseInt(a, 10) - parseInt(b, 10); });
  for (var n = 1; n <= 3; n++) for (var i = 0; i < khoa.length; i++) {
    var lo = theoKho[khoa[i]].slice().sort(function (a, b) { return b[7] - a[7]; }).slice(0, n);
    if (lo.length === n && lo.reduce(function (t, r) { return t + r[7]; }, 0) >= can) return lo;
  }
  return null;
}
// Đơn vị tính của SAP viết ra chữ; mã lạ thì giữ nguyên
var DVT = { TH: 'thùng', M2: 'm²', VIE: 'viên', M: 'm', PAC: 'gói', BAG: 'bao', EA: 'cái', L: 'lít', SOI: 'sợi' };
function donVi(d) { return DVT[String(d || '').toUpperCase()] || d || ''; }
// Kho tính theo thùng (TH), khách hỏi theo m²: m² mỗi thùng = số viên/thùng × cỡ viên của mã đó. Không có số viên/thùng thì trả 0.
function m2Thung(sap, dv) {
  if (/^m2$/i.test(dv)) return 1;
  var g = dv === 'TH' && dsGach().filter(function (x) { return String(x.sap || '') === String(sap); })[0];
  return g && g.vien ? g.vien * g.rong * g.dai / 1e6 : 0;
}
// Hỏi chung "còn hàng không": chỉ tính lô từ 50 thùng trở lên. Khách nói rõ số lượng thì căn cứ đúng số lượng đó.
var CON_HANG = 50;
function gachSap(sap) { return dsGach().filter(function (x) { return String(x.sap || '') === String(sap); })[0]; }
function nguong(sap, dv) { if (NGOI_SAP[sap]) return NGOI_NGUONG; var g = dv === 'VIE' && gachSap(sap); return g && g.vien ? CON_HANG * g.vien : CON_HANG; }
// Đổi số lượng khách cần ra đơn vị của kho; không đủ dữ liệu để đổi thì trả 0.
function canKho(can, sap, dv) {
  var g, mt;
  if (can.dv === 'thung') { if (dv === 'TH') return can.n; g = dv === 'VIE' && gachSap(sap); return g && g.vien ? can.n * g.vien : 0; }
  if (can.dv === 'vien') { if (dv === 'VIE') return can.n; g = dv === 'TH' && gachSap(sap); return g && g.vien ? Math.ceil(can.n / g.vien - 1e-6) : 0; }
  mt = m2Thung(sap, dv); return mt === 1 ? can.n : mt ? Math.ceil(can.n / mt - 1e-6) : 0;
}
function tongLo(ds) { return ds.reduce(function (t, r) { return t + r[7]; }, 0); }
// Hỏi không nêu cỡ: gom theo cỡ, mỗi cỡ 3 mã nhiều hàng nhất.
function nhomCo(tom) {
  var nhom = {}, co = [];
  tom.forEach(function (x) { var c = (String(x.r[3]).match(/(\d{3,4})x(\d{3,4})/i) || [0, 0, 0]), k = c[1] ? maCo(c[1] / 10, c[2] / 10) : '?'; if (!nhom[k]) { nhom[k] = []; co.push(k); } nhom[k].push(x); });
  return co.sort(function (a, b) { return nhom[b].length - nhom[a].length; }).map(function (k) {
    return '\nCỡ ' + (k === '?' ? 'khác' : tenCo(k)) + ': ' + nhom[k].length + ' mã\n' + nhom[k].sort(function (a, b) { return b.tong - a.tong; }).slice(0, 3).map(function (x) { return '• ' + tenMa(x.r) + ': ' + so(x.tong) + ' ' + donVi(x.r[6]) + ', gần nhất ' + tenKho(x.r); }).join('\n');
  }).join('');
}
function sxLo(a, b) { return hang(a) - hang(b) || b[7] - a[7]; }
// Gom dòng kho theo mã, bỏ kho không dùng, lọc bóng/mờ nếu có hỏi.
function gomMa(k, be) {
  var g = { theoMa: {}, thuTu: [], chuaRo: 0 };
  (k.dong || []).forEach(function (r) { if (hang(r) >= 99) return; if (!g.theoMa[r[2]]) { g.theoMa[r[2]] = []; g.thuTu.push(r[2]); } g.theoMa[r[2]].push(r); });
  g.co = g.thuTu.length;
  if (be) g.thuTu = g.thuTu.filter(function (m) {
    var b = beKho(g.theoMa[m][0]);
    if (!b && g.theoMa[m].some(function (r) { return r[7] >= nguong(m, r[6]); })) g.chuaRo++;
    return b === be;
  });
  return g;
}
// Mã còn hàng: có lô từ 50 thùng, hoặc đủ số lượng khách nói.
function maCon(g, can) {
  var ra = { tom: [], chuaDoi: 0 };
  g.thuTu.forEach(function (m) {
    var ds = g.theoMa[m].sort(sxLo), dv = ds[0][6], muc = can ? canKho(can, m, dv) : nguong(m, dv);
    if (!muc) { ra.chuaDoi++; return; }
    var lon = ds.filter(function (r) { return r[7] >= muc; });
    if (lon.length) ra.tom.push({ r: lon[0], h: hang(lon[0]), tong: tongLo(lon) });
  });
  ra.tom.sort(function (a, b) { return a.h - b.h || b.tong - a.tong; });
  return ra;
}
// Hỏi tồn theo vân, màu (Yến 30/12/2026: "8080 đá màu vàng kem nào có hàng"). Lấy vân, màu từ gach.json theo mã SAP. Gõ thiếu dấu, "đã" thay "đá" vẫn hiểu.
var VAN_HOI = [[/\bvan da\b|\bda (?=(mau|marble|cam thach|vang|kem|xam|trang|den|nau|xanh|bong|mo|nao|loai|con|co)\b)|\bgach da\b|\bda$/, 'van da', 'vân đá'], [/\bmarble\b|\bcam thach\b/, 'marble', 'vân đá marble'], [/\bvan go\b|\bgo (?=(mau|nao|con|co)\b)|\bgo$/, 'van go', 'vân gỗ'], [/\bvan cat\b/, 'van cat', 'vân cát'], [/\bxi mang\b/, 'xi mang', 'xi măng'], [/\bterrazzo\b/, 'terrazzo', 'terrazzo'], [/\btravertine\b/, 'travertine', 'travertine'], [/\bhoa la\b|\bhoa van\b/, 'hoa la', 'hoa lá'], [/\bmuoi tieu\b/, 'muoi tieu', 'muối tiêu'], [/\bvan may\b/, 'van may', 'vân mây']];
var MAU_HOI = [[/\bvang kem\b|\bkem vang\b/, ['kem', 'vang'], 'kem hoặc vàng'], [/\bkem\b/, ['kem'], 'kem'], [/\bvang\b/, ['vang'], 'vàng'], [/\bxam\b|\bghi\b/, ['xam'], 'xám'], [/\btrang\b/, ['trang'], 'trắng'], [/\bden\b/, ['den'], 'đen'], [/\bnau\b/, ['nau'], 'nâu'], [/\bxanh\b/, ['xanh'], 'xanh'], [/\bcam\b(?! thach)/, ['cam'], 'cam'], [/\bdo\b(?= ?$| nao| con| co)/, ['do'], 'đỏ']];
function locMau(cau) {
  var c = bo(cau), van = [], mau = [], chu = [], tm = [];
  VAN_HOI.forEach(function (v) { if (v[0].test(c)) { van.push(v[1]); chu.push(v[2]); } });
  if (van.length > 1 && van.indexOf('marble') >= 0) { van = ['marble']; chu = ['vân đá marble']; }
  var c2 = c;
  MAU_HOI.forEach(function (x) { if (x[0].test(c2)) { c2 = c2.replace(x[0], ' '); x[1].forEach(function (y) { if (mau.indexOf(y) < 0) mau.push(y); }); tm.push(x[2]); } });
  if (!van.length && !mau.length) return null;
  var tenMau = tm.length ? 'màu ' + tm.join(' hoặc ') : '';
  return {
    chu: chu.concat(tenMau ? [tenMau] : []).join(', '),
    hop: function (g) {
      var gv = bo(String(g.van || '').replace(/_/g, ' ')), gm = bo(String(g.mau || '').replace(/_/g, ' ')).split(' ');
      return (!van.length || van.some(function (v) { return gv.indexOf(v) >= 0; })) && (!mau.length || mau.some(function (x) { return gm.indexOf(x) >= 0; }));
    }
  };
}
function vietTon(k, cau, maHoi, moiCo, ep) {
  var bm = beMat(cau), be = ep || bm.be, can = soCan(cau), ra = [], g = gomMa(k, be), theoMa = g.theoMa, thuTu = g.thuTu, chuaRo = g.chuaRo;
  if (!g.co) return ['Hiện không thấy hàng khả dụng cho ' + maHoi.join(', ') + '.'];
  var chuCan = can && so(can.n) + ' ' + { m2: 'm²', thung: 'thùng', vien: 'viên' }[can.dv];
  var dongLo = function (r) { return '\n• ' + tenKho(r) + ' · lô ' + (r[5] || '(trống)') + ': ' + so(r[7]) + ' ' + donVi(r[6]) + tgKho(r); };
  var lietKe = function (ds) { return ds.slice(0, 6).map(dongLo).join('') + (ds.length > 6 ? '\n… còn ' + (ds.length - 6) + ' lô khác' : ''); };
  if (bm.nhac) ra.push(bm.nhac);
  if (thuTu.length <= 3 && !be) {
    thuTu.forEach(function (m) {
      var ds = theoMa[m].sort(sxLo), dv = ds[0][6], dvc = donVi(dv), tong = tongLo(ds), mt = m2Thung(m, dv), ten = tenMa(ds[0]);
      var m2 = function (n) { return mt && mt !== 1 ? ' (khoảng ' + so(n * mt) + ' m²)' : ''; };
      if (can) {
        var sl = canKho(can, m, dv), t = ten + ' · tổng khả dụng ' + so(tong) + ' ' + dvc + m2(tong);
        if (!sl) { ra.push(t + '\nMã này chưa có số viên/thùng nên mình chưa quy ' + chuCan + ' ra ' + dvc + ' được. Các lô hiện có:' + lietKe(ds)); return; }
        var canChu = chuCan + (chuCan === so(sl) + ' ' + dvc ? '' : ' (' + so(sl) + ' ' + dvc + ')'), lo = chonLo(ds, sl);
        ra.push(t + (lo ? (lo.length === 1 ? '\nĐủ ' + canChu + ' trong 1 lô:' : '\nKhông có lô đơn nào đủ ' + canChu + '. Phải ghép ' + lo.length + ' lô cùng kho:') + lo.map(dongLo).join('')
          : '\nKhông kho nào đủ ' + canChu + ' trong 3 lô. Các lô lớn nhất:' + lietKe(ds.slice().sort(function (a, b) { return b[7] - a[7]; }))));
        return;
      }
      var ng = nguong(m, dv), lon = ds.filter(function (r) { return r[7] >= ng; }), tl = tongLo(lon), le = tong - tl;
      if (!lon.length) { ra.push(ten + ' · chỉ còn lô lẻ dưới ' + so(ng) + ' ' + dvc + ' (tổng ' + so(tong) + ' ' + dvc + '), coi như không đủ hàng.\nNếu cần ít, bạn hỏi kèm số lượng, ví dụ "' + (dv === 'VIE' ? '20 viên ' : '20 thùng ') + ten + ' còn không".'); return; }
      ra.push(ten + ' · còn hàng: ' + so(tl) + ' ' + dvc + m2(tl) + ' trong các lô từ ' + so(ng) + ' ' + dvc + ' trở lên' + lietKe(lon) + (le > 0.005 ? '\nLô lẻ dưới ' + so(ng) + ' ' + dvc + ' chưa tính: ' + so(le) + ' ' + dvc : ''));
    });
  } else {
    var mc = maCon(g, can), tom = mc.tom, chuaDoi = mc.chuaDoi;
    var chuBe = be ? (moiCo ? '' : ' ' + maHoi.join(', ')) + ' ' + be : '';
    var dk = can ? 'có lô đủ ' + chuCan : 'còn hàng (có lô từ ' + CON_HANG + ' thùng trở lên)', con = thuTu.length - tom.length - chuaDoi;
    ra.push((tom.length ? 'Có ' + tom.length + ' mã' + chuBe + ' ' + dk + (moiCo ? ', nhiều nhất từng cỡ:' : '. Lô ưu tiên của từng mã:\n') : 'Không có mã' + chuBe + ' nào ' + dk + '.') + (moiCo ? nhomCo(tom) : tom.slice(0, 20).map(function (x) {
      return '• ' + tenMa(x.r) + ': ' + so(x.r[7]) + ' ' + donVi(x.r[6]) + ' lô ' + (x.r[5] || '(trống)') + ' tại ' + tenKho(x.r) + tgKho(x.r) + ' (tổng ' + so(x.tong) + ' ' + donVi(x.r[6]) + ')';
    }).join('\n')) + (tom.length > 20 && !moiCo ? '\n… còn ' + (tom.length - 20) + ' mã khác' : '')
      + (con ? '\n' + con + ' mã khác chỉ còn lô nhỏ hơn mức này.' : '') + (chuaDoi ? '\n' + chuaDoi + ' mã chưa quy đổi được vì thiếu số viên/thùng.' : '')
      + (chuaRo ? '\n' + chuaRo + ' mã còn hàng chưa rõ bóng hay mờ nên không đưa vào.' : ''));
    ra.push('Hỏi riêng một mã (ví dụ "4080FAME005 còn hàng không") để xem từng lô.');
  }
  ra.push(chuNgaySap(k));
  return ra;
}
// ===== Ngói xi măng (NGM) và ngói tráng men (NTM): cùng file tồn kho, đơn vị viên. Không có trong gach.json nên không có hình, giá. =====
// Mã SAP mô tả: "NGM, NLLS206, AA" (loại NLL, màu S206) hoặc "NTM NLL, ALPHA001, AA" (loại NLL, dòng ALPHA001).
var NGOI_NGUONG = 100; // hỏi chung "còn hàng": ngói tính lô từ 100 viên (Yến chốt 23/12/2026)
var NGOI_SAP = {};
var LOAI_NGOI = ['NLL', 'NNG', 'NRK', 'CCN', 'CCR', 'CBK', 'CBY', 'CTK', 'NCT', 'OCR', 'NPG', 'NTG', 'NDK', 'NLP', 'NLT', 'NLN', 'CTA', 'LLA', 'NAG'];
// Tên loại ngói Yến dặn 23/12/2026 (xi măng và tráng men dùng chung): NLL lợp (ngói chính), NNG nóc, NRK rìa, NTG nóc trái, NPG nóc phải, CBK chạc ba.
var TEN_NGOI = { NLL: 'lợp', NNG: 'nóc', NRK: 'rìa', NTG: 'nóc trái', NPG: 'nóc phải', CBK: 'chạc ba', CBY: 'chạc ba' };
function loaiR(r) { var p = String(r[3]).toUpperCase().split(',').map(function (x) { return x.trim(); }); return p[0].indexOf('NTM') === 0 ? p[0].slice(4, 7) : (p[1] || '').slice(0, 3); }
function tenNgoi(r) {
  var p = String(r[3]).split(',').map(function (x) { return x.trim(); }), men = p[0].toUpperCase().indexOf('NTM') === 0, l = loaiR(r), t = TEN_NGOI[l];
  var ma = men ? p[1] : (p[1] || '').slice(3);
  return 'Ngói ' + (t ? t + ' ' : '') + (men ? 'men ' : 'xi măng ') + ma + ' (' + (men ? l + ' ' + p[1] : p[1]) + ')' + (p[2] && p[2] !== 'AA' ? ' loại ' + p[2] : '');
}
// Loại ngói khách nói bằng chữ: lợp/chính, nóc (trái, phải), rìa, chạc ba; "phụ kiện" = mọi loại trừ ngói lợp
function loaiNoi(cau) {
  var c = bo(cau), l = [];
  if (/\b(lop|chinh)\b/.test(c)) l.push('NLL');
  if (/\bnoc trai\b/.test(c)) l.push('NTG');
  if (/\bnoc phai\b/.test(c)) l.push('NPG');
  if (/\bnoc\b(?! (trai|phai))/.test(c)) l.push('NNG');
  if (/\bria\b/.test(c)) l.push('NRK');
  if (/\bchac ba\b/.test(c)) l.push('CBK', 'CBY');
  LOAI_NGOI.forEach(function (x) { if (new RegExp('\\b' + x + '\\b').test(c.toUpperCase()) && l.indexOf(x) < 0) l.push(x); });
  return { l: l, phu: /\bphu kien\b/.test(c) };
}
function laNgoiR(r) { return /^\s*(NGM|NTM)\b/.test(String(r[3]).toUpperCase()); }
function hoiNgoi(cau) { var c = bo(cau); return /\bngoi\b/.test(c) || /\b(ntm|ngm)\b/.test(c) || /\b(alpha|titan) ?\d/.test(c); }
function loaiNgoi(cau) {
  var c = bo(cau), men = /trang men|\bmen\b|alpha|titan|\bntm\b/.test(c), xm = /xi mang|ngoi mau|\bngm\b/.test(c);
  return men && !xm ? 'NTM' : xm && !men ? 'NGM' : '';
}
// Chữ trong câu để lọc: dòng ALPHA/TITAN, mã màu xi măng (S206 hoặc 206), loại ngói (NLL, CBK...)
function lamNgoi(cau) {
  var c = bo(cau).toUpperCase(), tk = [], m, re = /\b(ALPHA|TITAN) ?(\d{1,3})( ?LA)?\b/g;
  while ((m = re.exec(c))) tk.push(m[1] + ('00' + m[2]).slice(-3) + (m[3] ? 'LA' : ''));
  if (!tk.length) { var d = c.match(/\b(ALPHA|TITAN)\b/); if (d) tk.push(d[1]); }
  var bo3 = c.replace(/\b\d[\d.,]* ?(VIEN|THUNG|HOP|M2|MET|M)\b/g, ' ');
  re = /\b([A-Z]{3})? ?S? ?(\d{3})\b/g;
  while ((m = re.exec(bo3))) if (!/ALPHA|TITAN/.test(bo3.slice(Math.max(0, m.index - 6), m.index + 1))) tk.push('S' + m[2]);
  return tk;
}
function locNgoi(dong, loai, tk, ln) {
  return (dong || []).filter(function (r) {
    if (!laNgoiR(r)) return false;
    var lr = loaiR(r);
    if (ln && ln.l.length && ln.l.indexOf(lr) < 0) return false;
    if (ln && ln.phu && !ln.l.length && lr === 'NLL') return false;
    var mt = String(r[3]).toUpperCase().replace(/\s+/g, '');
    if (loai && mt.indexOf(loai) !== 0) return false;
    return tk.every(function (t) { return mt.indexOf(t) >= 0; });
  });
}
function qNgoi(loai) { var q = []; if (loai !== 'NTM') q.push('NGM,'); if (loai !== 'NGM') ['NLL', 'NNG', 'NRK', 'CCN', 'CCR', 'CBK', 'CBY', 'CTK', 'NCT', 'OCR', 'NPG', 'NTG'].forEach(function (l) { q.push('NTM' + l); }); return q; }
function lay(id) { for (var i = 0; i < HOI_DAP.length; i++) if (HOI_DAP[i].id === id) return HOI_DAP[i]; }

var css = '#tl-nut{position:fixed;--cao:22px;right:24px;bottom:16px;z-index:45;width:76px;height:76px;border:0;background:none;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}'
  + 'html:not(.da-vao) #tl-nut,html:not(.da-vao) #tl-khung{display:none!important}'
  + '#tl-nut[hidden]{display:none}'
  + '#tl-nut img{display:block;width:100%;height:100%;border-radius:50%;box-shadow:0 8px 24px rgba(0,0,0,.5),0 0 18px rgba(240,217,164,.35);animation:tl-mua 1.8s ease-in-out infinite;transform-origin:50% 100%}'
  + '#tl-nut.nhay img{animation:tl-nhay 1.4s ease-in-out}'
  + '#tl-chuc{--cao:22px;position:fixed;right:18px;bottom:18px;z-index:2147483000;display:flex;align-items:flex-end;gap:8px;cursor:pointer;animation:tl-chuc-vao .5s cubic-bezier(.3,1.6,.5,1)}#tl-chuc.di{opacity:0;transform:translateY(30px);transition:.35s}'
  + '#tl-chuc img{width:84px;height:84px;border-radius:50%;box-shadow:0 8px 24px rgba(0,0,0,.5),0 0 18px rgba(240,217,164,.45);animation:tl-nhay 1.4s ease-in-out 2;transform-origin:50% 100%}'
  + '#tl-chuc .tl-loi{max-width:230px;margin-bottom:46px;background:#fff;color:#3A2A10;font:600 15px/1.4 "Be Vietnam Pro",system-ui,sans-serif;padding:11px 15px;border-radius:16px 16px 4px 16px;box-shadow:0 8px 24px rgba(0,0,0,.35)}'
  + '@keyframes tl-chuc-vao{from{opacity:0;transform:translateY(60px) scale(.6)}to{opacity:1;transform:none}}'
  + '#tl-nut.vay img{animation:tl-vay 1s ease-in-out}'
  + '#tl-nut::after{content:"";position:absolute;left:12%;right:12%;bottom:-8px;height:8px;border-radius:50%;background:rgba(0,0,0,.35);filter:blur(3px);animation:tl-bong-mua 1.8s ease-in-out infinite}'
  + '#tl-nut.nhay::after,#tl-nut.vay::after,#tl-nut.yen::after,#tl-nut.yen img{animation:none}'
  + '@keyframes tl-mua{0%,100%{transform:translate(0,0) rotate(0) scale(1.08,.92)}14%{transform:translate(calc(var(--ng,1) * -4px),calc(var(--cao) * -.8)) rotate(calc(var(--ng,1) * -10deg)) scale(.97,1.04)}28%{transform:translate(calc(var(--ng,1) * -3px),0) rotate(calc(var(--ng,1) * -4deg)) scale(1.08,.92)}36%{transform:translate(calc(var(--ng,1) * 3px),0) rotate(calc(var(--ng,1) * 5deg)) scale(1.02,.98)}43%{transform:translate(calc(var(--ng,1) * -3px),0) rotate(calc(var(--ng,1) * -5deg)) scale(1.02,.98)}50%{transform:translate(0,0) rotate(0) scale(1.08,.92)}64%{transform:translate(calc(var(--ng,1) * 4px),calc(var(--cao) * -.8)) rotate(calc(var(--ng,1) * 10deg)) scale(.97,1.04)}78%{transform:translate(calc(var(--ng,1) * 3px),0) rotate(calc(var(--ng,1) * 4deg)) scale(1.08,.92)}86%{transform:translate(calc(var(--ng,1) * -3px),0) rotate(calc(var(--ng,1) * -5deg)) scale(1.02,.98)}93%{transform:translate(calc(var(--ng,1) * 3px),0) rotate(calc(var(--ng,1) * 5deg)) scale(1.02,.98)}}'
  + '@keyframes tl-bong-mua{0%,28%,50%,78%,100%{transform:scale(1.06);opacity:1}14%,64%{transform:scale(.72);opacity:.6}}'
  + '@keyframes tl-nhay{0%{transform:translateY(0) scale(1,1)}8%{transform:translateY(0) scale(1.12,.86)}24%{transform:translateY(calc(var(--cao) * -1)) scale(.94,1.08) rotate(calc(var(--h,1) * var(--ng,1) * -10deg))}42%{transform:translateY(0) scale(1.08,.9)}50%{transform:translateY(0) scale(1.1,.88)}66%{transform:translateY(calc(var(--cao) * -.8)) scale(.95,1.06) rotate(calc(var(--h,1) * var(--ng,1) * -8deg))}84%{transform:translateY(0) scale(1.1,.9)}92%{transform:translateY(-4px) scale(.98,1.02)}100%{transform:translateY(0) scale(1,1)}}'
  + '@keyframes tl-vay{0%,100%{transform:rotate(0)}20%{transform:rotate(-12deg)}40%{transform:rotate(10deg)}60%{transform:rotate(-8deg)}80%{transform:rotate(5deg)}}'
  + '.tl-bong{position:absolute;right:86px;bottom:14px;white-space:nowrap;text-align:left;line-height:1.35;background:#F6EEDC;color:#10201A;font-size:13px;font-weight:600;padding:6px 11px;border-radius:14px 14px 4px 14px;box-shadow:0 6px 18px rgba(0,0,0,.35);opacity:0;transform:translateY(6px) scale(.9);transition:opacity .3s,transform .3s;pointer-events:none}'
  + '#tl-nut.noi .tl-bong{opacity:1;transform:none}'
  + '#tl-ds>*{flex-shrink:0}'
  + '.tl-the{align-self:flex-start;width:88%;background:rgba(255,255,255,.06);border:1px solid var(--ke,rgba(215,181,123,.28));border-radius:14px;overflow:hidden;font-size:13.5px}'
  + '.tl-the figure{margin:0;padding:14px;background:radial-gradient(circle at 50% 40%,#3a3d40,#1c1e20);display:grid;place-items:center}.tl-the img{display:block;max-width:100%;max-height:240px;box-shadow:0 6px 18px rgba(0,0,0,.55)}'
  + '.tl-the div{padding:9px 12px;line-height:1.5}.tl-the b{color:var(--vang-sang,#F0D9A4);font-size:15px}.tl-the em{display:block;font-style:normal;font-weight:700;color:var(--vang,#D7B57B);font-size:15px;margin-top:2px}'
  + '.tl-zalo{display:block;margin-top:8px;background:var(--zalo,#0068FF);color:#fff;border:0;border-radius:999px;padding:7px 14px;font:inherit;font-size:13.5px;font-weight:600;cursor:pointer}'
  + '#tl-khung header img{width:38px;height:38px;border-radius:50%}'
  + '@media (prefers-reduced-motion:reduce){#tl-nut img,#tl-nut::after{animation:none!important}}'
  // Bé có chỗ đứng riêng, không đè lên bảng nào: máy tính đứng dưới cột bên phải, điện thoại đứng cuối thanh dưới.
  + '@media (min-width:1100px){html.da-vao.cao-cap #ben-phai{margin-bottom:124px}}'
  // Màn rộng: bé to hơn hẳn.
  + '@media (min-width:1300px) and (min-height:860px){html.da-vao.cao-cap #ben-phai{margin-bottom:162px}#tl-nut{--cao:24px;width:104px;height:104px;right:28px;bottom:24px}#tl-nut::after{height:11px;bottom:-11px}#tl-nut .tl-bong{right:114px;bottom:26px;font-size:15px;padding:9px 13px;border-radius:16px 16px 4px 16px}}'
  + '@media (max-width:1099px){html.da-vao #day{padding-right:70px}#tl-nut{--cao:7px;--ng:.5;right:9px;bottom:calc(7px + env(safe-area-inset-bottom));width:48px;height:48px}#tl-nut img{box-shadow:0 2px 8px rgba(0,0,0,.35)}#tl-nut::after{bottom:-4px;height:4px}#tl-nut .tl-bong{right:0;bottom:calc(100% + 20px);border-radius:14px 14px 4px 14px}}'
  + '@media (max-width:560px){html.da-vao #day #nut-ct{white-space:normal;line-height:1.2;min-width:0;padding:0 10px}}'
  + '#tl-khung{--chu:#EEE6D3;--mo:#A39B87;--vang:#D7B57B;--vang-sang:#F0D9A4;position:fixed;right:12px;bottom:calc(96px + env(safe-area-inset-bottom));z-index:46;width:min(380px,calc(100vw - 24px));height:min(560px,calc(100vh - 140px));background:rgba(10,21,18,.97);border:1px solid var(--ke-2,#c29a5b);border-radius:18px;box-shadow:0 18px 60px rgba(0,0,0,.6);display:flex;flex-direction:column;overflow:hidden;color:var(--chu,#EEE6D3);font:inherit;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}'
  + '#tl-khung[hidden]{display:none}'
  + '#tl-khung header{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid var(--ke,rgba(215,181,123,.28))}'
  + '#tl-khung header b{flex:1;font-size:15px;color:var(--vang-sang,#F0D9A4)}#tl-khung header small{display:block;font-weight:400;color:var(--mo,#A39B87);font-size:12px}'
  + '#tl-dong{background:none;border:0;color:var(--chu,#EEE6D3);font-size:24px;line-height:1;cursor:pointer;padding:4px 8px}'
  + '#tl-ds{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;overscroll-behavior:contain}'
  + '.tl-tin{max-width:88%;padding:9px 13px;border-radius:14px;font-size:14px;line-height:1.5;white-space:pre-line;word-wrap:break-word}'
  + '.tl-bot{align-self:flex-start;background:rgba(255,255,255,.06);border:1px solid var(--ke,rgba(215,181,123,.28));border-bottom-left-radius:4px}'
  + '.tl-ban{align-self:flex-end;background:var(--vang-2,#C29A5B);color:#10201A;border-bottom-right-radius:4px}'
  + '.tl-the .tl-sale{display:block;color:#ff9d7a}'
  + '.tl-goi{display:flex;flex-wrap:wrap;gap:6px}'
  + '.tl-vd{position:relative;align-self:flex-start;width:min(240px,72%);padding:0;border:1px solid var(--ke,rgba(215,181,123,.4));border-radius:14px;overflow:hidden;background:#000;cursor:pointer}.tl-vd img{display:block;width:100%;height:auto}.tl-vd span{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);padding:8px 14px;border-radius:999px;background:rgba(20,22,26,.85);color:#F0D9A4;font:600 13.5px/1.3 inherit;white-space:nowrap}.tl-vd.dang{cursor:default}'
  + '.tl-goi button{background:none;border:1px solid var(--ke-2,#c29a5b);color:var(--vang-sang,#F0D9A4);border-radius:999px;padding:6px 11px;font:inherit;font-size:13px;cursor:pointer;text-align:left}'
  + '.tl-goi button.tl-zalo{margin:0;background:var(--zalo,#0068FF);color:#fff;border-color:transparent;font-weight:600}.tl-goi button:disabled{opacity:.5}'
  + '.tl-the .tl-ts{background:transparent;color:var(--vang-sang,#F0D9A4);border:1px solid var(--ke,rgba(215,181,123,.45))}'
  + '.tl-goi a{background:var(--zalo,#0068FF);color:#fff;border-radius:999px;padding:6px 13px;font-size:13px;text-decoration:none}'
  + '#tl-f{display:flex;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));border-top:1px solid var(--ke,rgba(215,181,123,.28))}'
  + '#tl-o{flex:1;min-width:0;background:rgba(255,255,255,.06);border:1px solid var(--ke,rgba(215,181,123,.28));color:var(--chu,#EEE6D3);border-radius:12px;padding:10px 12px;font:inherit;font-size:15px}'
  + '#tl-f button{background:var(--kim,#D7B57B);border:0;border-radius:12px;padding:0 14px;color:#10201A;font:inherit;font-weight:600;cursor:pointer}'
  + '#tl-f #tl-mic,#tl-f #tl-tep{background:none;border:1px solid var(--ke-2,#c29a5b);color:var(--vang-sang,#F0D9A4);padding:0 11px;font-size:20px;min-width:44px;min-height:44px;line-height:1}#tl-f #tl-mic[hidden],#tl-f #tl-tep[hidden]{display:none}'
  + '.bc-o{flex-direction:column;align-items:flex-start;font-size:13.5px}.bc-o label{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.bc-o select,.bc-o input[type=date]{max-width:100%;background:rgba(255,255,255,.06);border:1px solid var(--ke,rgba(215,181,123,.45));color:inherit;border-radius:10px;padding:8px 10px;font:inherit}.bc-o option{color:#10201A;background:#fff}.bc-nv{max-height:240px;overflow-y:auto;flex-wrap:nowrap}.bc-nv label{min-height:32px;flex:none}.bc-nv input{width:18px;height:18px}.bc-nv button{position:sticky;bottom:0;flex:none}'
  + '#tl-dinh{display:flex;align-items:center;gap:10px;padding:8px 12px 0}#tl-dinh[hidden]{display:none}#tl-dinh img{width:52px;height:52px;object-fit:cover;border-radius:10px;border:1px solid var(--ke-2,#c29a5b)}#tl-dinh span{flex:1;font-size:13px;line-height:1.4;color:var(--mo,#A39B87)}#tl-dinh button{background:none;border:0;color:inherit;font-size:22px;min-width:44px;min-height:44px;cursor:pointer}'
  + '.tl-tin.tl-hinh{padding:5px}.tl-hinh img{display:block;max-width:190px;max-height:190px;border-radius:10px}.tl-hinh span{display:block;padding:6px 8px 3px}'
  + '.tl-giong{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;align-self:stretch}.tl-giong button{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;min-width:0;padding:5px 5px 7px;background:rgba(255,255,255,.06);border:1px solid var(--ke,rgba(215,181,123,.45));border-radius:12px;color:inherit;font:inherit;cursor:pointer;text-align:center}.tl-giong img{display:block;width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px;margin-bottom:5px}.tl-giong b{display:block;font-size:11.5px;line-height:1.25;overflow-wrap:anywhere;color:var(--vang-sang,#F0D9A4)}.tl-giong small{display:block;margin-top:2px;font-size:11.5px;color:var(--mo,#A39B87)}'
  + '#tl-mic.nghe{background:#c0392b;border-color:#c0392b;color:#fff;animation:tl-nghe 1s ease-in-out infinite}@keyframes tl-nghe{50%{box-shadow:0 0 0 6px rgba(192,57,43,.25)}}'
  + '#tl-loa{background:none;border:0;color:var(--chu,#EEE6D3);font-size:18px;line-height:1;cursor:pointer;padding:4px 6px;opacity:.55}#tl-loa.bat{opacity:1}#tl-loa[hidden]{display:none}'
  // Mở khóa trợ lý đặc biệt (mo-khoa.js): ổ khóa ở đầu khung chat, ô mật khẩu, khung viền vàng khi đang mở
  + '#tl-khoa{background:none;border:0;color:var(--chu,#EEE6D3);font-size:18px;line-height:1;cursor:pointer;min-width:40px;min-height:40px;padding:0}#tl-khoa[hidden]{display:none}'
  + '#tl-khung.dac-biet{border-color:#F0D9A4;box-shadow:0 18px 60px rgba(0,0,0,.6),0 0 0 1px #F0D9A4}#tl-khung.dac-biet header{background:linear-gradient(90deg,rgba(215,181,123,.32),rgba(215,181,123,.08))}'
  + '.tl-mk{align-self:stretch;padding:12px 13px;border:1px solid var(--ke-2,#c29a5b);border-radius:14px;background:rgba(215,181,123,.1);font-size:14px;line-height:1.45}.tl-mk label{display:block;margin-bottom:8px}.tl-mk div{display:flex;gap:8px}.tl-mk input{flex:1;min-width:0;min-height:44px;box-sizing:border-box;background:rgba(255,255,255,.06);border:1px solid var(--ke,rgba(215,181,123,.45));color:inherit;border-radius:12px;padding:0 12px;font:inherit;font-size:16px}.tl-mk button{min-height:44px;background:var(--kim,#D7B57B);border:0;border-radius:12px;padding:0 14px;color:#10201A;font:inherit;font-weight:600;cursor:pointer}.tl-mk button:disabled{opacity:.5}.tl-mk p{margin:8px 0 0;color:#F0D9A4}.tl-mk p:empty{display:none}'
  + '@media (max-width:520px){#tl-khung{right:0;left:0;bottom:0;width:100%;height:min(78vh,620px);border-radius:18px 18px 0 0;z-index:60}}';

function dung() {
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var nut = document.createElement('button');
  nut.id = 'tl-nut'; nut.type = 'button'; nut.setAttribute('aria-label', 'Hỏi đáp nhanh');
  nut.innerHTML = '<img src="tro-ly.webp" alt="" draggable="false"><span class="tl-bong">Hỏi mình nè,<br>mình biết nhiều lắm!</span>';
  var k = document.createElement('section');
  k.id = 'tl-khung'; k.hidden = true; k.setAttribute('aria-label', 'Hỏi đáp nhanh');
  k.innerHTML = '<header><img src="tro-ly.webp" alt=""><b>Hỏi đáp nhanh<small>Chọn câu hỏi hoặc gõ câu của bạn</small></b><button id="tl-loa" type="button" hidden aria-label="Bé đọc câu trả lời" title="Bé đọc câu trả lời">🔈</button><button id="tl-khoa" type="button" hidden>🔒</button><button id="tl-dong" type="button" aria-label="Đóng">×</button></header>'
    + '<div id="tl-ds" aria-live="polite"></div>'
    + '<div id="tl-dinh" hidden><img alt=""><span></span><button type="button" aria-label="Bỏ hình">×</button></div><form id="tl-f"><input id="tl-o" placeholder="Ví dụ: hao hụt bao nhiêu?" autocomplete="off" enterkeyhint="send"><button id="tl-tep" type="button" hidden aria-label="Gửi hình" title="Gửi hình">📎</button><button id="tl-mic" type="button" hidden aria-label="Hỏi bằng giọng nói" title="Bấm rồi nói câu hỏi">🎤</button><button type="submit">Gửi</button></form>';
  document.body.appendChild(nut); document.body.appendChild(k);
  var ds = k.querySelector('#tl-ds'), o = k.querySelector('#tl-o'), daChao = false, giong = null;
  // Dán đơn nhiều dòng (chép từ Zalo): ô một dòng nuốt mất dấu xuống dòng, đổi thành dấu phẩy để các mã không dính nhau
  o.addEventListener('paste', function (e) { var s = e.clipboardData && e.clipboardData.getData('text'); if (!s || !/\S[ \t]*\r?\n\s*\S/.test(s)) return; e.preventDefault(); o.setRangeText(s.trim().replace(/[,;]?\s*\r?\n\s*/g, ', '), o.selectionStart, o.selectionEnd, 'end'); o.dispatchEvent(new Event('input', { bubbles: true })); });

  function tin(chu, ai, thu) { var p = document.createElement('div'); p.className = 'tl-tin ' + (ai ? 'tl-ban' : 'tl-bot'); p.textContent = ai ? chu : xung(chu.replace(/\{lh\}/g, lienHe()).replace(/\{thue\}/g, DuLieu.mucThue())); ds.appendChild(p); if (!ai && giong) { if (thu) giong.phat(thu, p.textContent); else giong.doc(p.textContent); } return p; }
  // Báo cáo từ file doanh thu (Yến 27/12/2026): chọn file bằng nút kẹp giấy hoặc kéo thả vào khung chat. Phần đọc và làm Excel ở bao-cao.js, chỉ tải khi có file.
  function viet(chu, ai) { var p = document.createElement('div'); p.className = 'tl-tin ' + (ai ? 'tl-ban' : 'tl-bot'); p.textContent = chu; ds.appendChild(p); return p; } // bảng số liệu: giữ nguyên chữ, không đọc thành tiếng
  function chonTep(tep) { var i = document.createElement('input'); i.type = 'file'; i.id = 'tl-chon'; i.hidden = true; i.accept = 'image/*' + (laKhach() || tep ? '' : ',.xlsx,.xlsm,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'); var cu = document.getElementById('tl-chon'); if (cu) cu.remove(); document.body.appendChild(i); i.onchange = function () { nhanTep(i.files[0]); i.remove(); }; i.click(); }
  function nhanTep(f) {
    if (f && laHinh(f)) { nhanHinh(f); return; } if (!f || laKhach()) return; daHoi = true; if (giong) giong.im();
    moBaoCao(function (c) { BaoCao.nhan(f, c); }, function () { tin('Mạng chập chờn nên mình chưa mở được phần báo cáo, bạn gửi lại file nha.'); cuon(); });
  }
  // Hỏi bằng hình (Yến 02/01/2027): dán, kéo thả hoặc chọn hình, hình nằm chờ trên ô chat, bấm Gửi thì hỏi cùng câu đang gõ. Nhận mã và đọc chữ ở hinh-be.js, chạy trên máy, không gửi hình đi đâu.
  var DINH = null, HINH = null;
  function laHinh(f) { return /^image\//.test(f.type) || /\.(jpe?g|png|webp|bmp|gif|hei[cf])$/i.test(f.name || ''); }
  function nhanHinh(f) {
    if (giong) giong.im(); GachRieng.docAnh(f).then(function (cv) {
      var k = Math.min(1, 420 / Math.max(cv.width, cv.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(cv.width * k)); c.height = Math.max(1, Math.round(cv.height * k)); c.getContext('2d').drawImage(cv, 0, 0, c.width, c.height);
      veDinh(DINH = { cv: cv, url: c.toDataURL('image/jpeg', .85), luc: Date.now() }); var H = DINH; H.kq = GachRieng.hoiMa(cv); H.kq.catch(function () { H.kq = null; }); if (matchMedia('(min-width:521px)').matches) o.focus();
    }).catch(function (e) { tin(e && e.message || 'Không mở được hình này.'); cuon(); });
  }
  function veDinh(H) { var w = k.querySelector('#tl-dinh'); w.hidden = !H; o.placeholder = H ? 'Ví dụ: mã gì, giá bao nhiêu?' : 'Ví dụ: hao hụt bao nhiêu?'; if (H) { w.querySelector('img').src = H.url; w.querySelector('span').textContent = 'Gõ câu hỏi về hình này, hoặc bấm Gửi để hỏi mã gì.'; w.querySelector('button').onclick = function () { DINH = null; veDinh(null); }; cuon(); } }
  function hoiHinh(H, cau) {
    daHoi = true; daNoiCuoi = false; HINH = H; H.luc = Date.now(); H.chon = 0; var c = { tin: tin, hang: hangNut, nut: nutBam, cuon: cuon, bo: bo, them: function (e) { ds.appendChild(e); }, hoi: function (t) { hoi(t, null, true); } };
    var lam = function () { HinhBe.traLoi(H, cau, c); }; if (window.HinhBe) { lam(); return; }
    var s = document.createElement('script'); s.src = 'hinh-be.js'; s.onload = lam; s.onerror = function () { s.remove(); tin('Mạng yếu nên mình chưa xem được hình. Bạn thử lại nha.'); nutBam(hangNut(), 'Xem lại hình', function () { hoiHinh(H, cau); }); cuon(); }; document.head.appendChild(s);
  }
  function guiHinh(cau) { var H = DINH, p = document.createElement('div'), i = document.createElement('img'); DINH = null; veDinh(null); if (giong) giong.im(); p.className = 'tl-tin tl-ban tl-hinh'; i.src = H.url; i.alt = 'Hình bạn gửi'; i.onload = cuon; p.appendChild(i); if (cau) { var s = document.createElement('span'); s.textContent = cau; p.appendChild(s); } ds.appendChild(p); hoiHinh(H, cau); cuon(); }
  // Vừa gửi hình rồi hỏi tiếp "mã gì", hoặc hỏi giá, tồn kho khi chưa chọn mã nào trong các mã giống nhất
  function hoiTiepHinh(cau) {
    if (!HINH || Date.now() - HINH.luc > 900000) return false; var c = bo(cau), r = timMa(boSoKho(cau)); if (r.ma.length || r.co || r.khong || c.split(' ').length > 8 || doanCo(cau).length) return false;
    return /\b(ma|ten|gach) (so |hang |gach )?(gi|nao)\b/.test(c) || !HINH.chon && (hoiTon(cau) || hoiSale(cau) || /\b(gia|thong so|quy cach|bao nhieu tien)\b/.test(c));
  }
  function nutHinh() {
    var w = hangNut(); nutBam(w, 'Chụp hoặc chọn hình', function () { chonTep(1); });
    if (navigator.clipboard && navigator.clipboard.read) nutBam(w, 'Dán hình vừa chép', function () { navigator.clipboard.read().then(function (l) { var x = null; l.forEach(function (i) { var t = i.types.filter(function (t) { return /^image\//.test(t); })[0]; if (t && !x) x = i.getType(t); }); if (!x) { tin('Mình chưa thấy hình nào vừa chép. Bạn chép hình bên Zalo rồi bấm lại nha.'); cuon(); return; } return x.then(nhanHinh); }).catch(function () { tin('Máy chưa cho mình lấy hình vừa chép. Bạn bấm "Chụp hoặc chọn hình" nha.'); cuon(); }); }, 1);
  }
  function moBaoCao(xong, hong) {
    var c = { tin: tin, viet: viet, hang: hangNut, nut: nutBam, cuon: cuon, taiTep: taiTep, laDT: laDT, chon: function () { chonTep(); }, ve: hoiBC, may: goiKho, ctR: function (cau) { return window.MoKhoa && MoKhoa.dang() ? MoKhoa.ctBC(cau) : []; } };
    if (window.BaoCao) { xong(c); return; }
    var s = document.createElement('script'); s.src = 'bao-cao.js'; s.onload = function () { xong(c); }; s.onerror = function () { s.remove(); hong(); }; document.head.appendChild(s);
  }
  // Mở khóa trợ lý đặc biệt và quy cách đóng gói: phần trả lời ở mo-khoa.js, chỉ tải khi cần. Khách đại lý không có phần mở khóa.
  var MK_CHO = null;
  function coTheMK() { try { var t = JSON.parse(localStorage.getItem('pg_mk')); return !laKhach() && !!t && !!t.t && t.u === tkTon(); } catch (e) { return false; } }
  function moMK() {
    if (MK_CHO) return MK_CHO;
    var c = { tin: tin, viet: viet, hang: hangNut, nut: nutBam, cuon: cuon, goiKho: goiKho, laySale: laySale, ve: hoiBC, taiTep: taiTep, bo: bo, boGiu: boGiu, hoi: function (t) { hoi(t); }, hoiTon: hoiTon, tk: tkTon, khach: laKhach, khung: k, ds: ds };
    MK_CHO = new Promise(function (ok, loi) {
      if (window.MoKhoa) { ok(MoKhoa.nap(c)); return; }
      var s = document.createElement('script'); s.src = 'mo-khoa.js'; s.onload = function () { ok(MoKhoa.nap(c)); }; s.onerror = function () { s.remove(); MK_CHO = null; loi(new Error('MANG')); }; document.head.appendChild(s);
    });
    return MK_CHO;
  }
  function moForm() { moMK().then(function (m) { m.form(); }, function () { tin('Mạng chập chờn nên mình chưa mở được, bạn thử lại nha.'); cuon(); }); }
  // Hỏi quy cách đóng gói: trả lời theo quy-cach.json, mã nào không có thì về cách trả lời cũ
  function traDG(cau, cu) { moMK().then(function (m) { return m.quyCach(CAU_GOC || cau, cau); }).then(function (co) { if (!co) { cu(); cuon(); } }, function () { cu(); cuon(); }); }
  function hoiDG(cau) { var c = bo(cau); return !hoiKH(cau) && !/con hang|ton kho|\bcon (bao nhieu|khong|may)|\bton\b|thong so|ky thuat/.test(c) && /quy cach|dong goi|dong thung|\b(may|bao nhieu) (vien|m2|met vuong|m vuong|kg|ky|ki|can)\b|\bnang (bao nhieu|may|khong)|khoi luong|trong luong|can nang/.test(c) && /\d{3}|ngoi|keo|ron|gach bong|gach kinh|\bson\b|bon cau|lavabo/.test(c); }
  // Video hướng dẫn quay trên app (Yến 27/12/2026): hiện ảnh bìa nhẹ, bấm mới tải video (ảnh động WebP, không tiếng)
  function video(ten) {
    var w = document.createElement('button'); w.type = 'button'; w.className = 'tl-vd'; w.setAttribute('aria-label', 'Xem video hướng dẫn');
    w.innerHTML = '<img src="huong-dan/' + ten + '-bia.webp" alt="" loading="lazy"><span>▶ Xem video hướng dẫn</span>';
    w.onclick = function () { if (w.classList.contains('dang')) return; w.classList.add('dang'); var im = w.querySelector('img'); w.querySelector('span').textContent = 'Đang mở…'; var v = new Image(); v.onload = function () { im.src = v.src; w.querySelector('span').remove(); }; v.src = 'huong-dan/' + ten + '.webp'; };
    ds.appendChild(w); return w;
  }
  function goi(ids, zalo) {
    var w = document.createElement('div'); w.className = 'tl-goi';
    var n = zalo && nvTk();
    if (n) { var a = document.createElement('a'); a.href = 'https://zalo.me/' + n.so; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Nhắn Zalo ' + n.so; w.appendChild(a); }
    ids.forEach(function (id) { var h = lay(id); if (!h || !choXem(h)) return; var b = document.createElement('button'); b.type = 'button'; b.textContent = hoiCua(h); b.onclick = function () { hoi(hoiCua(h), h); }; w.appendChild(b); });
    ds.appendChild(w);
  }
  function dongTin(g) { return [Math.round(g.rong / 10) + '×' + Math.round(g.dai / 10) + ' cm', g.mau && dep(g.mau), g.van && dep(g.van), g.men && 'Men ' + dep(g.men).toLowerCase()].filter(Boolean).join(' · '); }
  // ngan: hình gửi khách chỉ ghi giá đang áp dụng, không kèm lời nhắc nội bộ
  function giaTin(g, ngan) { return laKhach() ? '' : g.gia ? 'Giá niêm yết: ' + Math.round(g.gia).toLocaleString('vi-VN') + ' đ/m²' + (ngan ? '' : g.giaSau ? ', từ ' + g.giaSau.ngay + ': ' + Math.round(g.giaSau.gia).toLocaleString('vi-VN') + ' đ/m²' : g.ngoaiBang ? ' (giá cũ đổi thuế, mã không có trong bảng giá từ ' + g.ngoaiBang + ', hỏi lại trước khi báo)' : '') : g.shop ? 'Chưa có giá' : g.giaSau && !ngan ? 'Giá niêm yết từ ' + g.giaSau.ngay + ': ' + Math.round(g.giaSau.gia).toLocaleString('vi-VN') + ' đ/m²' : 'Giá: liên hệ'; }
  function the(g) {
    MA_CUOI = { g: g, luc: Date.now() };
    var d = document.createElement('div'); d.className = 'tl-the';
    var a = (g.anh || [])[0];
    if (a) { var fg = document.createElement('figure'), i = document.createElement('img'); i.src = a; i.alt = g.ma; i.onload = cuon; fg.appendChild(i); d.appendChild(fg); }
    var t = document.createElement('div');
    var dong = dongTin(g);
    t.innerHTML = '<b></b><br><span></span><em></em>';
    t.querySelector('b').textContent = g.ma.replace(/-.*$/, '');
    t.querySelector('span').textContent = dong + (g.sap ? ' · SAP ' + g.sap : '');
    t.querySelector('em').textContent = giaTin(g);
    laySale().then(function (k) {
      if (!k.sale) return;
      saleCua(g, k.sale).slice(0, 2).forEach(function (r) {
        var vet = vetKho(r), them = function (chu, gia) { var e = document.createElement('em'); e.className = 'tl-sale'; e.textContent = chu + (r[19] && r[19] !== 'AA' ? ' loại ' + r[19] : '') + (vet ? ' vét kho' : '') + ': ' + gia + ' đ/m²'; t.insertBefore(e, t.querySelector('.tl-zalo')); };
        if (k.xem !== 'C2') them('Sale khách lẻ', tien(r[5]));
        if (k.xem !== 'LE') them('Sale C2', 'nhận ' + tien(r[vet ? 11 : 7]) + (+r[vet ? 13 : 9] ? ', giao ' + tien(r[vet ? 13 : 9]) : ''));
      });
      cuon();
    }).catch(function () {});
    var nz = document.createElement('button'); nz.type = 'button'; nz.className = 'tl-zalo'; nz.textContent = 'Gửi qua Zalo';
    // Vẽ sẵn hình ngay khi hiện thẻ: điện thoại chỉ cho mở bảng chia sẻ ngay lúc bấm, không chờ vẽ.
    var san = { b: null, cho: null }; san.cho = anhGui(g).then(function (u) { return hinhGui(g, dong, u); }).then(function (b) { san.b = b; return b; }); san.cho.catch(function () {});
    nz.onclick = function () { guiZalo(g, san); };
    t.appendChild(nz);
    var nt = document.createElement('button'); nt.type = 'button'; nt.className = 'tl-zalo tl-ts'; nt.textContent = 'Thông số kỹ thuật'; nt.onclick = function () { hoi('Thông số ' + g.ma.replace(/-.*$/, '')); }; t.appendChild(nt);
    d.appendChild(t); ds.appendChild(d);
  }
  // Gửi mã cho khách qua Zalo: ghép ảnh viên gạch + thông tin thành 1 hình PNG (Zalo hay bỏ chữ khi gửi kèm ảnh).
  // Điện thoại: mở bảng chia sẻ với hình. Máy tính: chép hình rồi mở Zalo để Ctrl+V; không chép được thì tải hình về.
  function taiMot(src) {
    return new Promise(function (ok) { if (!src) return ok(null); var i = new Image(); i.crossOrigin = 'anonymous'; i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = src; });
  }
  // Hình gửi khách: ảnh nét (anh-gach-hd/) lỗi thì lùi về ảnh thường cùng tên
  function taiAnh0(src) {
    if (!src || src.indexOf('anh-gach-hd/') < 0) return taiMot(src);
    return taiMot(src).then(function (i) { return i || taiMot(src.replace('anh-gach-hd/', 'anh-gach/')); });
  }
  // Tải trước: khi vẽ hình thứ i thì đã tải song song sẵn 6 hình kế tiếp (trước đây tải lần lượt từng hình nên gửi nhiều mã rất lâu).
  // Mỗi ảnh tải trước chỉ dùng một lần rồi bỏ khỏi bộ nhớ, máy yếu không bị đầy.
  var TRUOC = {};
  function taiAnh(src) { var p = TRUOC[src]; if (p) { delete TRUOC[src]; return p; } return taiAnh0(src); }
  function taiTruoc(ds) { ds.forEach(function (g) { anhGui(g).then(function (src) { if (src && !TRUOC[src]) TRUOC[src] = taiAnh0(src); }); }); }
  // Ảnh face nét nhất của từng mã (chọn sẵn giữa ảnh gốc web và ảnh công ty, anh-gui.json); mã không có trong bảng thì dùng ảnh đầu.
  var GUI = null;
  function bangGui() { if (!GUI) GUI = fetch('anh-gui.json').then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }); return GUI; }
  function anhGui(g) { return bangGui().then(function (m) { return m[g.ma] || g.anh[0]; }); }
  function net(x) { x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; }
  function hinhGui(g, dong, src, jpg) {
    var phong = document.fonts && document.fonts.ready || Promise.resolve();
    return Promise.all([taiAnh(src), phong]).then(function (r) {
      var anh = r[0], W = 1440, LE = 80, font = getComputedStyle(document.body).fontFamily || 'sans-serif';
      var c = document.createElement('canvas'), x = c.getContext('2d');
      function kieu(co, dam) { x.font = (dam || 400) + ' ' + co + 'px ' + font; }
      function ngat(chu, rong) { // xuống dòng theo bề rộng
        var ra = [], d = ''; chu.split(' ').forEach(function (t) { var thu = d ? d + ' ' + t : t; if (d && x.measureText(thu).width > rong) { ra.push(d); d = t; } else d = thu; }); if (d) ra.push(d); return ra;
      }
      var k = anh ? Math.min((W - LE * 2) / anh.naturalWidth, 1100 / anh.naturalHeight) : 0;
      var aw = anh ? Math.round(anh.naturalWidth * k) : 0, ah = anh ? Math.round(anh.naturalHeight * k) : 0;
      kieu(48); var mt = ngat(dong, W - LE * 2);
      var yAnh = 54, yChu = anh ? yAnh + ah + 54 : 0; // hình chỉ có ảnh gạch + mã + thông số + giá (Yến bỏ logo, địa chỉ web, tư vấn)
      var H = yChu + 120 + 87 + mt.length * 67 + (giaTin(g, 1) ? 16 + 67 : 0);
      c.width = W; c.height = H; // đổi cỡ thì canvas quên kiểu chữ, nên đặt lại ở từng dòng
      x.fillStyle = '#0E1B17'; x.fillRect(0, 0, W, H); x.textBaseline = 'alphabetic';
      if (anh) { net(x); x.fillStyle = '#25292B'; x.fillRect(0, 0, W, ah + yAnh * 2); x.drawImage(anh, Math.round((W - aw) / 2), yAnh, aw, ah); }
      var y = yChu + 120;
      x.fillStyle = '#F0D9A4'; kieu(80, 700); x.fillText(g.ma.replace(/-.*$/, ''), LE, y); y += 87;
      x.fillStyle = '#EEE6D3'; kieu(48); mt.forEach(function (d) { x.fillText(d, LE, y); y += 67; });
      x.fillStyle = '#D7B57B'; kieu(58, 700); y += 16; x.fillText(giaTin(g, 1), LE, y);
      return new Promise(function (ok, loi) { c.toBlob(function (b) { c.width = 1; b ? ok(b) : loi(new Error('PNG')); }, jpg ? 'image/jpeg' : 'image/png', 0.95); });
    });
  }
  // Hình thông số kỹ thuật: ảnh viên gạch (nếu app có) + mã + từng dòng "Nhãn: giá trị", cùng kiểu hình gửi mã gạch
  function hinhTS(ma, dongs, src) {
    var phong = document.fonts && document.fonts.ready || Promise.resolve();
    return Promise.all([src ? taiAnh(src) : null, phong]).then(function (r) {
      var anh = r[0], W = 1440, LE = 80, font = getComputedStyle(document.body).fontFamily || 'sans-serif';
      var c = document.createElement('canvas'), x = c.getContext('2d');
      function kieu(co, dam) { x.font = (dam || 400) + ' ' + co + 'px ' + font; }
      function ngat(chu, rong, dau) { var ra = [], d = '', r0 = rong - (dau || 0); chu.split(' ').forEach(function (t) { var thu = d ? d + ' ' + t : t; if (d && x.measureText(thu).width > (ra.length ? rong : r0)) { ra.push(d); d = t; } else d = thu; }); if (d) ra.push(d); return ra; }
      var k = anh ? Math.min((W - LE * 2) / anh.naturalWidth, 760 / anh.naturalHeight) : 0, aw = anh ? Math.round(anh.naturalWidth * k) : 0, ah = anh ? Math.round(anh.naturalHeight * k) : 0;
      // đo trước để biết chiều cao
      var khoi = dongs.map(function (d) { kieu(44, 700); var nw = d[0] ? x.measureText(d[0] + ': ').width : 0; kieu(44); return { n: d[0], nw: nw, l: ngat(d[1], W - LE * 2, nw) }; });
      var yAnh = 54, y0 = anh ? yAnh * 2 + ah : 0, H = y0 + 110 + 80 + khoi.reduce(function (s, b) { return s + b.l.length * 60 + 12; }, 0) + 50;
      c.width = W; c.height = H;
      x.fillStyle = '#0E1B17'; x.fillRect(0, 0, W, H); x.textBaseline = 'alphabetic';
      if (anh) { net(x); x.fillStyle = '#25292B'; x.fillRect(0, 0, W, y0); x.drawImage(anh, Math.round((W - aw) / 2), yAnh, aw, ah); }
      var y = y0 + 110;
      x.fillStyle = '#F0D9A4'; kieu(76, 700); x.fillText(ma, LE, y); y += 80;
      x.fillStyle = '#D7B57B'; kieu(40, 600); x.fillText('THÔNG SỐ KỸ THUẬT', LE, y - 20); y += 40;
      khoi.forEach(function (b) {
        b.l.forEach(function (t, i) {
          var xx = LE;
          if (!i && b.n) { x.fillStyle = '#D7B57B'; kieu(44, 700); x.fillText(b.n + ': ', LE, y); xx = LE + b.nw; }
          x.fillStyle = '#EEE6D3'; kieu(44); x.fillText(t, xx, y); y += 60;
        });
        y += 12;
      });
      return new Promise(function (ok, loi) { c.toBlob(function (b) { c.width = 1; b ? ok(b) : loi(new Error('PNG')); }, 'image/png'); });
    });
  }
  function laDT() { return /Android|iPhone|iPad/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent)); }
  function taiTep(b, ten) { var l = document.createElement('a'), u = URL.createObjectURL(b); l.href = u; l.download = ten; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); }
  function guiZalo(g, san) {
    var ma = g.ma.replace(/-.*$/, ''), ten = (g.tep || ma) + '.png', dt = laDT();
    var bao = function (s) { tin(s); cuon(); };
    function taiVe(b) { taiTep(b, ten); bao('Đã tải hình ' + ten + ' về máy. Bạn mở Zalo chọn khách rồi gửi hình này nhé.'); }
    if (!san.b) { san.cho.then(function () { bao('Hình vừa vẽ xong, bạn bấm "Gửi qua Zalo" lần nữa nhé.'); }, function () { bao('Chưa vẽ được hình của mã này, bạn thử hỏi lại mã nhé.'); }); return; }
    var b = san.b;
    if (dt) {
      var f = new File([b], ten, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).catch(function (e) { if (!e || e.name !== 'AbortError') taiVe(b); });
      else taiVe(b);
      return;
    }
    if (!(window.ClipboardItem && navigator.clipboard && navigator.clipboard.write)) { taiVe(b); return; }
    navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]).then(function () {
      bao('Đã chép hình mã ' + ma + '. Trong Zalo chọn khách rồi bấm Ctrl+V để dán.');
      window.open('https://chat.zalo.me/', '_blank', 'noopener');
    }, function () { taiVe(b); });
  }
  // ===== Gửi nhiều hình qua Zalo: "gửi hết hình mã 6060 còn hàng qua zalo", "6060 bóng qua zalo" =====
  // Web không tự gửi vào Zalo được, người dùng phải bấm nút rồi chọn người nhận. Chrome trên điện thoại nhận tối đa 10 tệp mỗi lần chia sẻ.
  var MOI_LAN = 10, MOI_TAM = 12;
  function goc(g) { return g.ma.replace(/-.*$/, ''); }
  function nutBam(w, chu, f, phu) { var b = document.createElement('button'); b.type = 'button'; b.textContent = chu; if (!phu) b.className = 'tl-zalo'; b.onclick = f; w.appendChild(b); return b; }
  function hangNut() { var w = document.createElement('div'); w.className = 'tl-goi'; ds.appendChild(w); return w; }
  function guiNhieu(cau) {
    var c = bo(cau);
    // "gửi hình tất cả mã 6060 có hàng" (không nói Zalo) cũng là gửi nhiều hình
    var guiHinh = /\b(gui|goi|chia se|xuat)\b/.test(c) && /\b(hinh|anh)\b/.test(c) && /\b(tat ca|het|toan bo|nhung ma|cac ma|nhung|cac|co hang|con hang|nao)\b/.test(c);
    if (!guiHinh && (!/\bzalo\b/.test(c) || !/\b(gui|goi|chia se|qua|hinh|anh)\b/.test(c))) return false;
    // "gửi 10 ảnh 6060 có hàng": khách nói số ảnh thì chỉ gửi đúng số đó (Yến dặn 23/12/2026)
    var soAnh = (c.match(/\b(\d{1,3}) ?(anh|hinh|ma|tam|mau)\b/) || [])[1]; soAnh = soAnh ? +soAnh : 0;
    if (soAnh) cau = cau.replace(/\b\d{1,3} ?(ảnh|anh|hình|hinh|mã|ma|tấm|tam|mẫu|mau)/i, ' $1');
    var r = timMa(cau), bm = beMat(cau), be = bm.be, chuBe = be ? ' ' + be : '';
    if (r.ma.length === 1 && !r.co) return false; // một mã: thẻ mã đã có nút Gửi qua Zalo
    if (r.ma.length > 1 && !r.co) { chuanBi(soAnh ? r.ma.slice(0, soAnh) : r.ma, r.ma.length + ' mã', 'gach'); return true; }
    if (!r.co) {
      if (!be && !hoiTon(cau) && !/\b(het|tat ca|toan bo)\b/.test(c)) return false;
      tin('Bạn muốn gửi hình cỡ nào? Gửi theo từng cỡ để khách dễ xem.');
      var w = hangNut(); ['6060', '3060', '4080', '8080', '60120', '100'].forEach(function (co) { nutBam(w, tenCo(co).replace(/ \(.*/, '') + chuBe, function () { hoi('Gửi hình ' + (co === '100' ? '1 mét' : co) + chuBe + (laKhach() ? '' : ' còn hàng') + ' qua Zalo'); }, 1); });
      return true;
    }
    if (bm.nhac) tin(bm.nhac);
    var ten = 'cỡ ' + tenCo(r.co) + chuBe, tep = 'gach-' + r.co + (be ? '-' + bo(be) : ''), can = soCan(cau), cho = tin('Đợi mình xem kho chút nha…', 0, 'cho');
    if (laKhach()) { // không tra kho: gửi hình mọi mã app có của cỡ này
      cho.remove(); var lm = dsGach().filter(function (g) { return g.ma.indexOf(r.co) === 0 && (!be || MEN[g.men] === be); });
      if (lm.length) chuanBi(soAnh ? lm.slice(0, soAnh) : lm, ten, tep); else tin('Trong app chưa có mẫu ' + ten + '.');
      cuon(); return true;
    }
    var sl = hoiSale(cau);
    if (sl) ten += ' đang sale';
    Promise.all([layTon([r.co === '100' ? '1000X1000' : r.co]), sl ? laySale() : null]).then(function (kq) {
      cho.remove();
      var k = kq[0], g = gomMa(k, be), tom = maCon(g, can).tom, co = [], thieu = [];
      if (sl) { if (!kq[1].sale) { tin('Bảng giá sale đang được nối thêm, chưa lọc được mã sale.'); cuon(); return; } var masale = {}; kq[1].sale.forEach(function (y) { masale[y[0]] = 1; }); tom = tom.filter(function (x) { return masale[x.r[2]]; }); }
      tom.forEach(function (x) { var t = gachTon(x.r); if (t && (t.anh || [])[0]) { if (co.indexOf(t) < 0) co.push(t); } else if (thieu.indexOf(tenMa(x.r)) < 0) thieu.push(tenMa(x.r)); });
      if (!tom.length) { tin('Không có mã ' + ten + ' nào ' + (can ? 'đủ số lượng này' : 'còn hàng (lô từ ' + CON_HANG + ' thùng)') + ' để gửi.'); cuon(); return; }
      tin('Có ' + tom.length + ' mã ' + ten + (can ? ' đủ số lượng bạn cần.' : ' còn hàng (có lô từ ' + CON_HANG + ' thùng trở lên).')
        + (thieu.length && !(soAnh && co.length >= soAnh) ? '\n' + thieu.length + ' mã app chưa có hình nên không gửi được: ' + thieu.slice(0, 8).join(', ') + (thieu.length > 8 ? '…' : '') : '')
        + (g.chuaRo ? '\n' + g.chuaRo + ' mã còn hàng chưa rõ bóng hay mờ nên không đưa vào.' : ''));
      if (soAnh && co.length > soAnh) { tin('Bạn cần ' + soAnh + ' hình nên mình chọn ' + soAnh + ' mã ở kho gần nhất, nhiều hàng nhất.'); co = co.slice(0, soAnh); }
      if (co.length) chuanBi(co, ten, tep);
      cuon();
    }).catch(function (e) { cho.remove(); loiKho(e); });
    return true;
  }
  // Từ 10 mã trở xuống: mỗi mã một hình. Nhiều hơn: ghép thành tấm, mỗi tấm 12 mã, để Zalo nhận gọn.
  function chuanBi(ma, ten, tep) {
    ma = ma.filter(function (g) { return (g.anh || [])[0]; }).sort(function (a, b) { return a.ma < b.ma ? -1 : 1; });
    if (!ma.length) { tin('Các mã này chưa có hình trong app.'); return; }
    tin(ma.length + ' mã sẽ gửi: ' + ma.slice(0, 12).map(goc).join(', ') + (ma.length > 12 ? '… và ' + (ma.length - 12) + ' mã nữa' : '') + '.');
    veRieng(ma, ten, tep); // mỗi mã một hình rõ nét (Yến chốt 23/12/2026), gửi từng đợt 10 hình; muốn gọn thì bấm Ghép thành tấm
  }
  function tienTrinh(tong) { var p = tin(''); return function (n) { p.textContent = 'Đang chuẩn bị ' + n + '/' + tong + ' hình…'; if (n === tong) p.remove(); }; }
  function veRieng(ma, ten, tep) {
    var bao = tienTrinh(ma.length), ra = [];
    bao(0); cuon();
    var ts = layTS().then(function (k) { return k.ma; }, function () { return {}; });
    // Vẽ 3 hình cùng lúc (máy nén JPG ở luồng riêng nên chạy song song được), tải trước ảnh của các mã kế tiếp; giữ đúng thứ tự mã
    var tiep = 0, xong = 0, LUONG = Math.min(3, ma.length);
    var mot = function (i) { var g = ma[i]; taiTruoc(ma.slice(i + LUONG, i + LUONG + 1)); return Promise.all([anhGui(g), ts]).then(function (r) { var x = r[1][goc(g)], loai = x && (x.a || []).filter(function (a) { return a[0] === 'Loại gạch'; })[0]; return hinhGui(g, (loai ? loai[1] + ' · ' : '') + dongTin(g), r[0], true); }).then(function (b) { ra[i] = { b: b, ten: goc(g) + '.jpg' }; bao(++xong); }); };
    var chay = function () { if (tiep >= ma.length) return Promise.resolve(); var i = tiep++; return mot(i).then(chay); };
    taiTruoc(ma.slice(0, LUONG + 3)); var tat = []; for (var l = 0; l < LUONG; l++) tat.push(chay());
    Promise.all(tat)
      .then(function () { moiGui(ra, ten, tep, 'hình', ma.length > 1 && function () { veTam(ma, ten, tep); }, 'Ghép thành tấm'); }).catch(function () { bao(ma.length); loiVe(); });
  }
  function loiVe() { tin('Mình chưa vẽ xong hình được. Bạn thử lại, hoặc gửi theo nhóm nhỏ hơn (thêm bóng, mờ) nhé.'); cuon(); }
  function veTam(ma, ten, tep) {
    var bao = tienTrinh(ma.length), ra = [], tam = [], xong = 0;
    for (var i = 0; i < ma.length; i += MOI_TAM) tam.push(ma.slice(i, i + MOI_TAM));
    bao(0); cuon();
    tam.reduce(function (p, nhom, i) {
      return p.then(function () { return hinhTam(nhom, 'Gạch ' + ten + (tam.length > 1 ? ' · ' + (i + 1) + '/' + tam.length : ''), function () { bao(++xong); }); })
        .then(function (b) { ra.push({ b: b, ten: tep + '-' + (i + 1) + '.jpg' }); });
    }, Promise.resolve()).then(function () { moiGui(ra, ma.length + ' mã ' + ten, tep, 'tấm', function () { veRieng(ma, ten, tep); }, 'Gửi từng hình riêng'); }).catch(function () { bao(ma.length); loiVe(); });
  }
  // Một tấm: lưới 3 cột, mỗi ô có ảnh gạch, mã, cỡ + bề mặt, giá niêm yết. Không ghi tồn kho, logo hay địa chỉ web.
  function hinhTam(nhom, tua, moi) {
    var W = 1620, LE = 45, KH = 36, COT = Math.min(3, nhom.length), O = Math.floor((W - LE * 2 - KH * 2) / 3), CAO = O + 213, DAU = 156;
    var c = document.createElement('canvas'), x = c.getContext('2d'), font = getComputedStyle(document.body).fontFamily || 'sans-serif';
    W = LE * 2 + COT * O + (COT - 1) * KH; if (W < 1080) W = 1080;
    c.width = W; c.height = DAU + Math.ceil(nhom.length / COT) * CAO + 16;
    function chu(t, co, dam, mau, X, Y, rong) { do { x.font = dam + ' ' + co + 'px ' + font; co -= 1; } while (x.measureText(t).width > rong && co > 14); x.fillStyle = mau; x.fillText(t, X, Y); }
    x.fillStyle = '#0E1B17'; x.fillRect(0, 0, c.width, c.height); net(x);
    return (document.fonts && document.fonts.ready || Promise.resolve()).then(function () {
      chu(tua, 66, 700, '#F0D9A4', LE, 102, W - LE * 2 - 315); x.textAlign = 'right'; chu(laKhach() ? '' : 'Giá niêm yết', 42, 400, '#EEE6D3', W - LE, 99, 300); x.textAlign = 'left';
      taiTruoc(nhom.slice(0, 6));
      return nhom.reduce(function (p, g, i) {
        return p.then(function () { taiTruoc(nhom.slice(i + 6, i + 7)); return anhGui(g).then(taiAnh); }).then(function (a) {
          var X = LE + (i % COT) * (O + KH), Y = DAU + Math.floor(i / COT) * CAO;
          x.fillStyle = '#25292B'; x.fillRect(X, Y, O, O);
          if (a) { var k = Math.min(O / a.naturalWidth, O / a.naturalHeight), w = a.naturalWidth * k, h = a.naturalHeight * k; x.drawImage(a, X + (O - w) / 2, Y + (O - h) / 2, w, h); a.src = ''; }
          else chu('Chưa tải được hình', 36, 400, '#EEE6D3', X + 60, Y + O / 2, O - 90);
          chu(goc(g), 48, 700, '#F0D9A4', X, Y + O + 57, O);
          chu([Math.round(g.rong / 10) + '×' + Math.round(g.dai / 10) + ' cm', g.men && 'Men ' + dep(g.men).toLowerCase()].filter(Boolean).join(' · '), 38, 400, '#EEE6D3', X, Y + O + 111, O);
          chu(laKhach() ? '' : g.gia ? Math.round(g.gia).toLocaleString('vi-VN') + ' đ/m²' : g.shop ? 'Chưa có giá' : 'Giá: liên hệ', 42, 700, '#D7B57B', X, Y + O + 165, O);
          moi();
        });
      }, Promise.resolve());
    }).then(function () { return new Promise(function (ok, loi) { c.toBlob(function (b) { c.width = 1; b ? ok(b) : loi(new Error('JPG')); }, 'image/jpeg', 0.95); }); });
  }
  // Hình đã vẽ sẵn hết rồi mới hiện nút, vì điện thoại chỉ cho mở bảng chia sẻ ngay lúc bấm.
  function moiGui(hinh, ten, tep, loai, khac, chuKhac) {
    var files = hinh.map(function (h) { return new File([h.b], h.ten, { type: 'image/jpeg' }); }), w, i;
    var chiaDuoc = laDT() && navigator.canShare && navigator.canShare({ files: files.slice(0, 1) });
    if (chiaDuoc) {
      tin('Xong ' + hinh.length + ' ' + loai + '. Bạn bấm nút, chọn Zalo rồi chọn người nhận (app không tự gửi thẳng vào Zalo được).' + (hinh.length > MOI_LAN ? ' Máy chỉ nhận ' + MOI_LAN + ' hình mỗi lần nên mình chia thành từng đợt.' : ''), 0, 'xong');
      w = hangNut();
      for (i = 0; i < files.length; i += MOI_LAN) (function (tu, lo) {
        nutBam(w, files.length > MOI_LAN ? 'Gửi hình ' + (tu + 1) + '-' + (tu + lo.length) + ' qua Zalo' : 'Gửi ' + lo.length + ' ' + loai + ' qua Zalo', function () {
          navigator.share({ files: lo }).catch(function (e) { if (e && e.name === 'AbortError') return; taiHet(hinh, tep); });
        });
      })(i, files.slice(i, i + MOI_LAN));
    } else {
      var chep = window.ClipboardItem && navigator.clipboard && navigator.clipboard.write && !laDT();
      tin('Xong ' + hinh.length + ' ' + loai + '. ' + (chep && hinh.length <= 12 ? 'Bấm chép từng ' + loai + ' rồi sang Zalo chọn khách, bấm Ctrl+V. ' : '') + 'Hoặc bấm tải từng đợt 10 hình, rồi kéo thả cả 10 hình vào khung chat Zalo.', 0, 'xong');
      w = hangNut();
      if (chep && hinh.length <= 12) hinh.forEach(function (h, n) {
        var b = nutBam(w, 'Chép ' + (loai === 'tấm' ? 'tấm ' + (n + 1) : h.ten.replace('.jpg', '')), function () {
          navigator.clipboard.write([new ClipboardItem({ 'image/png': raPng(h.b) })]).then(function () { b.textContent = '✓ Đã chép, sang Zalo Ctrl+V'; setTimeout(function () { b.textContent = 'Chép lại ' + (loai === 'tấm' ? 'tấm ' + (n + 1) : h.ten.replace('.jpg', '')); }, 6000); }, function () { taiTep(h.b, h.ten); });
        });
      });
      // Máy tính: tải từng đợt 10 hình thành 10 tệp JPG rời (không nén), vì hình trong file zip thì Zalo không dán/kéo được (Yến báo 23/12/2026)
      if (hinh.length > 1) for (i = 0; i < hinh.length; i += MOI_LAN) (function (lo, tu) { var b = nutBam(w, 'Tải ' + loai + ' ' + (tu + 1) + '-' + (tu + lo.length), function () { taiRoi(lo, b); }, 1); })(hinh.slice(i, i + MOI_LAN), i);
      nutBam(w, hinh.length > 1 ? 'Tải hết ' + hinh.length + ' ' + loai + ' (file nén)' : 'Tải hình về máy', function () { taiHet(hinh, tep); }, 1);
      var l = document.createElement('a'); l.href = 'https://chat.zalo.me/'; l.target = '_blank'; l.rel = 'noopener'; l.textContent = 'Mở Zalo'; w.appendChild(l);
    }
    if (khac) { var kb = nutBam(w, chuKhac, function () { kb.disabled = true; khac(); }, 1); }
    cuon();
  }
  function raPng(b) { return createImageBitmap(b).then(function (m) { var c = document.createElement('canvas'); c.width = m.width; c.height = m.height; c.getContext('2d').drawImage(m, 0, 0); return new Promise(function (ok, loi) { c.toBlob(function (p) { p ? ok(p) : loi(new Error('PNG')); }, 'image/png'); }); }); }
  function taiRoi(lo, b) {
    lo.forEach(function (h, i) { setTimeout(function () { taiTep(h.b, h.ten); }, i * 350); });
    setTimeout(function () {
      if (b) b.textContent = '✓ Đã tải ' + lo.length + ' hình';
      tin('Đã tải ' + lo.length + ' hình về thư mục Tải về (Downloads). Mở thư mục đó, chọn ' + lo.length + ' hình mới nhất, kéo thả vào khung chat Zalo (hoặc Ctrl+C rồi sang Zalo bấm Ctrl+V). Nếu trình duyệt hỏi "tải nhiều tệp", bạn bấm Cho phép.'); cuon();
    }, lo.length * 350 + 200);
  }
  function taiHet(hinh, tep) {
    if (hinh.length === 1) { taiTep(hinh[0].b, hinh[0].ten); return; }
    goiZip(hinh).then(function (z) { taiTep(z, tep + '.zip'); tin('Đã tải ' + tep + '.zip về máy.'); cuon(); }, loiVe);
  }
  // Tệp zip không nén (ảnh JPG đã nén sẵn), tên tệp chỉ gồm chữ không dấu.
  function goiZip(hinh) {
    var bang = [], i, j, n; for (i = 0; i < 256; i++) { n = i; for (j = 0; j < 8; j++) n = n & 1 ? n >>> 1 ^ 0xEDB88320 : n >>> 1; bang[i] = n >>> 0; }
    return Promise.all(hinh.map(function (h) { return h.b.arrayBuffer(); })).then(function (ds) {
      var khuc = [], muc = [], vt = 0, d = new Date(), gio = d.getHours() << 11 | d.getMinutes() << 5, ngay = d.getFullYear() - 1980 << 9 | d.getMonth() + 1 << 5 | d.getDate();
      ds.forEach(function (buf, i) {
        var u = new Uint8Array(buf), crc = -1, t = new TextEncoder().encode(hinh[i].ten), k;
        for (k = 0; k < u.length; k++) crc = bang[(crc ^ u[k]) & 255] ^ crc >>> 8;
        crc = (crc ^ -1) >>> 0;
        function dau(trungTam) {
          var a = new DataView(new ArrayBuffer(trungTam ? 46 : 30)), o = trungTam ? 6 : 4;
          a.setUint32(0, trungTam ? 0x02014b50 : 0x04034b50, true); if (trungTam) a.setUint16(4, 20, true);
          a.setUint16(o, 20, true); a.setUint16(o + 6, gio, true); a.setUint16(o + 8, ngay, true); a.setUint32(o + 10, crc, true);
          a.setUint32(o + 14, u.length, true); a.setUint32(o + 18, u.length, true); a.setUint16(o + 22, t.length, true);
          if (trungTam) a.setUint32(42, vt, true);
          return a.buffer;
        }
        muc.push(dau(true), t); khuc.push(dau(false), t, u); vt += 30 + t.length + u.length;
      });
      var cuoi = new DataView(new ArrayBuffer(22)), dai = muc.reduce(function (s, m) { return s + m.byteLength; }, 0);
      cuoi.setUint32(0, 0x06054b50, true); cuoi.setUint16(8, ds.length, true); cuoi.setUint16(10, ds.length, true); cuoi.setUint32(12, dai, true); cuoi.setUint32(16, vt, true);
      return new Blob(khuc.concat(muc, [cuoi.buffer]), { type: 'application/zip' });
    });
  }
  function loiKho(e, gi) {
    var m = String(e && e.message);
    tin(m === 'CHUA_NOI' ? 'Phần xem tồn kho mình đang được nối thêm, chưa trả lời được. Bạn ' + lienHe() + ' để hỏi hàng nhé.'
      : m === 'TAI_KHOAN' ? 'Bạn đăng nhập lại app rồi hỏi lại nhé.'
      // Nguồn dữ liệu hỏng thì nói rõ cho người dùng biết phải báo ai, không đưa câu lỗi máy khó hiểu
      : /thiếu cột/i.test(m) ? 'Bảng tồn kho vừa đổi cột nên mình chưa đọc được (' + m.replace(/^.*thiếu cột:?\s*/i, 'thiếu cột ') + '). Bạn báo chị Yến kiểm tra lại file tồn kho giúp mình nhé.'
      : /permission|quyền|not found|không tìm thấy|missing|Exception: (Unexpected|Bad)/i.test(m) ? 'File ' + (gi === 'bảng sale' ? 'bảng sale' : 'tồn kho') + ' đang không mở được (có thể vừa ngừng chia sẻ hoặc đổi chỗ). Bạn báo chị Yến kiểm tra giúp mình nhé.'
      : /failed to fetch|networkerror|load failed|network/i.test(m) ? 'Mạng đang chập chờn nên mình chưa hỏi được kho. Bạn kiểm tra mạng rồi hỏi lại nhé.'
      : 'Mình chưa xem được ' + (gi || 'kho') + ' lúc này (' + m + '). Bạn thử lại sau ít phút nhé.');
    cuon();
  }
  function traSale(cau) {
    var r = timMa(cau), bm = beMat(cau), cho = tin('Đợi mình xem bảng sale chút nha…', 0, 'cho');
    var hoiMa = r.ma.map(goc).concat(r.khong || []), kem = hoiTon(cau);
    Promise.all([laySale(), kem && r.co ? layTon([r.co === '100' ? '1000X1000' : r.co]) : null]).then(function (kq) {
      cho.remove();
      var k = kq[0], ds2 = k.sale, xem = k.xem, c2 = xem === 'C2', hai = xem === 'CA2', chuGia = c2 ? 'giá đại lý C2' : hai ? 'giá khách lẻ và giá đại lý C2' : 'giá khách lẻ, công trình';
      if (!ds2) { tin('Bảng giá sale đang được nối thêm, mình chưa trả lời được. Bạn thử lại sau nhé.'); cuon(); return; }
      var sapTxt = k.sap && k.sap.length ? 'Chương trình sale mới chạy từ ' + ngayVN(String(k.sap.map(function (y) { return y[17]; }).sort()[0])) + ', có ' + k.sap.length + ' mã. Tới ngày đó bạn hỏi lại mình nhé.' : '';
      if (!ds2.length) { tin(k.het ? 'Chương trình sale gần nhất đã hết hạn ngày ' + ngayVN(k.het) + '. ' + (sapTxt || 'Mình chưa có bảng sale mới.') : 'Hiện chưa có chương trình sale nào đang chạy.' + (sapTxt ? ' ' + sapTxt : '')); cuon(); return; }
      // Hỏi số thông báo ("thông báo sale cho c2 mới là tb số mấy", Yến 01/01/2027): đọc cột TB khách lẻ, TB đại lý C2 của bảng sale
      if (!hoiMa.length && hoiSoTB(cau)) { var tbTxt = traSoTB(cau, ds2.concat(k.sap || []), xem); tin(tbTxt); TB_CUOI = { luc: Date.now(), t: tbTxt }; cuon(); return; }
      if (hoiMa.length) {
        var co = [], khong = [];
        r.ma.forEach(function (g) { var x = saleCua(g, ds2); if (x.length) x.forEach(function (y) { if (co.indexOf(y) < 0) co.push(y); }); else khong.push(goc(g)); });
        (r.khong || []).forEach(function (m) { var x = ds2.filter(function (y) { return y[0] === m || chuanTen(y[1]).indexOf(chuanTen(m)) === 0; }); if (x.length) co = co.concat(x); else khong.push(m); });
        co.slice(0, 6).forEach(function (x) { tin(vietSale(x, xem)); });
        if (co.length > 6) tin('… còn ' + (co.length - 6) + ' mã khác, bạn gõ đủ mã để xem nhé.');
        if (khong.length) tin(khong.join(', ') + ': không có trong chương trình sale đang chạy.');
        if (co.length) tin(dieuKien(co));
        if (kem) traTon(cau, r); else if (r.ma.length === 1) the(r.ma[0]);
        cuon(); return;
      }
      var gia = function (y) { return [0, 0, y[0], (y[2] === 'CERAMIC' ? 'CER ' : 'POR ') + y[3] + ', ' + y[1] + ', AA']; }, coCua = function (y) { var c = y[3].split('x'); return maCo(c[0] / 10, c[1] / 10); };
      if (!r.co) {
        var dem = {}; ds2.forEach(function (y) { var c = coCua(y); dem[c] = (dem[c] || 0) + 1; });
        var vet = ds2.filter(vetKho).length;
        tin('Đang sale ' + ds2.length + ' mã: ' + (ds2.length - vet) + ' mã giỏ Tiềm năng (mua bao nhiêu cũng được) và ' + vet + ' mã giỏ Cơ bản (giá tốt nhất khi mua vét kho). Bạn muốn xem cỡ nào?');
        var w = hangNut(); Object.keys(dem).sort(function (a, b) { return dem[b] - dem[a]; }).slice(0, 10).forEach(function (c) { nutBam(w, tenCo(c).replace(/ \(.*/, '') + ' (' + dem[c] + ')', function () { hoi('Mã ' + (c === '100' ? 'gạch 1 mét' : 'cỡ ' + c.replace(/^(\d\d+)(\d\d|\d{3})$/, function (m) { return tenCo(m).replace('×', 'x'); })) + ' sale'); }, 1); });
        cuon(); return;
      }
      var loc = ds2.filter(function (y) { return coCua(y) === r.co; }), ro = 0, con = null;
      if (bm.nhac) tin(bm.nhac);
      if (bm.be) loc = loc.filter(function (y) { var b = beKho(gia(y)); if (!b) ro++; return b === bm.be; });
      if (kq[1]) { con = {}; maCon(gomMa(kq[1], ''), soCan(cau)).tom.forEach(function (x) { con[x.r[2]] = x; }); loc = loc.filter(function (y) { return con[y[0]]; }); }
      var chu = 'cỡ ' + tenCo(r.co) + (bm.be ? ' ' + bm.be : '') + ' đang sale' + (con ? (soCan(cau) ? ' và đủ số lượng bạn cần' : ' và còn hàng (lô từ ' + CON_HANG + ' thùng)') : '');
      if (!loc.length) { tin('Không có mã ' + chu + '.' + (ro ? '\n' + ro + ' mã chưa rõ bóng hay mờ.' : '')); cuon(); return; }
      var tn = loc.filter(function (y) { return !vetKho(y); }), cb = loc.filter(vetKho);
      tin('Có ' + loc.length + ' mã ' + chu + ', ' + chuGia + ' (đ/m²).' + (ro ? '\n' + ro + ' mã chưa rõ bóng hay mờ nên không đưa vào.' : ''));
      var le = function (y) { return tien(y[5]); }, coGiao = loc.some(function (y) { return +y[9]; }), cap = function (y, i, j) { return tien(y[i]) + (coGiao ? ' / ' + (+y[j] ? tien(y[j]) : 'chưa có') : ''); }, thuong = function (y) { return cap(y, 7, 9); }, vetC2 = function (y) { return cap(y, 11, 13) + ' (' + thuong(y) + ')'; };
      var ca = function (f) { return c2 ? f : hai ? function (y) { return 'lẻ ' + le(y) + '; C2 ' + f(y); } : le; }, chuC2 = coGiao ? ' Giá C2 ghi: nhận tại kho / giao hàng' : ' Giá C2 là giá nhận tại kho, nhà máy';
      if (tn.length) keBang(tn, 'Giỏ Tiềm năng, mua bao nhiêu cũng được.' + (c2 || hai ? chuC2 + '.' : ' Giá đã gồm giao hàng.'), ca(thuong));
      if (cb.length) keBang(cb, 'Giỏ Cơ bản, giá khi mua vét kho (lấy hết hàng của mã trong miền).' + (c2 || hai ? chuC2 + '; trong ngoặc là giá không vét kho.' : ' Giá đã gồm giao hàng.'), ca(vetC2));
      tin(dieuKien(loc)); cuon();
    }).catch(function (e) { cho.remove(); loiKho(e, 'bảng sale'); });
  }
  // Mỗi lần kể 15 mã, bấm để xem tiếp ngay dưới.
  function keBang(ds2, tua, gia) {
    ds2 = ds2.slice().sort(function (a, b) { return a[1] < b[1] ? -1 : 1; });
    var p = tin(tua), n = 0, w = null;
    function them() {
      p.textContent += ds2.slice(n, n + 15).map(function (y) { return '\n• ' + tenSale(y) + ': ' + gia(y); }).join(''); n += 15;
      if (n >= ds2.length) { if (w) w.remove(); return; }
      if (!w) { w = hangNut(); nutBam(w, '', them, 1); }
      w.firstChild.textContent = 'Xem thêm ' + (ds2.length - n) + ' mã';
    }
    them();
  }
  // Khách xin mẫu phối đẹp của một mã: ảnh phối thực tế trong app (anh-phoi.json) và mẫu đã lưu trong bộ sưu tập có mã đó (Yến 23/12/2026)
  var AP = null;
  function hoiPhoi(cau) { return /mau phoi|hinh phoi|anh phoi|phoi dep|phoi san|anh thuc te|hinh thuc te|anh cong trinh|hinh cong trinh|anh thi cong|da luu|bo suu tap|goi y phoi|de xuat/.test(bo(cau)); }
  function traPhoi(g) {
    var goc = g.ma.replace(/-.*$/, '');
    (AP || (AP = fetch('anh-phoi.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function (e) { AP = null; throw e; }))).then(function (k) {
      var e = (k.bo || []).filter(function (x) { return x.ma === g.ma || x.ma === goc; })[0], anh = e ? e.anh.filter(function (a) { return !a.mat; }).slice(0, 4) : [];
      var luu = []; try { luu = (JSON.parse(localStorage.getItem('pg_luu')) || []).filter(function (d) { return d.anh && JSON.stringify(d.b || {}).indexOf('"' + g.ma + '"') >= 0; }).slice(0, 3); } catch (er) {}
      if (!anh.length && !luu.length) { tin('Mã ' + g.ma + ' chưa có ảnh phối thực tế trong app. Bạn chọn mã này trong phòng 3D rồi bấm "Lưu mẫu", lần sau mình gửi được mẫu đó nha.'); cuon(); return; }
      if (anh.length) { tin('Ảnh phối thực tế của mã ' + g.ma + ':'); anh.forEach(function (a, i) { thePhoi('anh-phoi/' + a.f, g.ma + ' · ảnh phối ' + (i + 1), g.ma + '-phoi-' + (i + 1), g); }); }
      if (luu.length) { tin('Mẫu bạn đã lưu có mã ' + g.ma + ':'); luu.forEach(function (d, i) { thePhoi(d.anh, g.ma + ' · mẫu đã lưu ' + (i + 1), g.ma + '-mau-luu-' + (i + 1), g); }); }
      cuon();
    }).catch(function () { tin('Mình chưa mở được thư viện ảnh phối. Bạn thử lại sau nha.'); cuon(); });
  }
  function thePhoi(src, chu, tep, g) {
    var d = document.createElement('div'); d.className = 'tl-the';
    var fg = document.createElement('figure'), i = document.createElement('img'); i.src = src; i.alt = chu; i.onload = cuon; fg.appendChild(i); d.appendChild(fg);
    var t = document.createElement('div'); t.innerHTML = '<b></b>'; t.querySelector('b').textContent = chu;
    var san = { b: null, cho: null }; san.cho = new Promise(function (ok, loi) { var im = new Image(); im.onload = function () { var c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0); c.toBlob(function (b) { b ? ok(b) : loi(new Error('PNG')); }, 'image/png'); }; im.onerror = loi; im.src = src; }).then(function (b) { san.b = b; return b; }); san.cho.catch(function () {});
    nutBam(t, 'Gửi qua Zalo', function () { guiZalo({ ma: g.ma, tep: tep }, san); });
    d.appendChild(t); ds.appendChild(d);
  }
  function traMa(cau, boDG) {
    if (!boDG && hoiDG(noiTiep(cau)) && !(laKhach() && /\b(gia|tien)\b/.test(bo(cau)))) { var cauDG = noiTiep(cau); CAU_GOC = noiTiep(CAU_GOC || cau); traDG(cauDG, function () { if (!traMa(cauDG, true)) traTS(cauDG); }); return true; }
    if (laKhach() && hoiCam(cau)) { tin('Tài khoản đại lý của bạn dùng để phối gạch, nên mình không có thông tin giá và tồn kho. Bạn {lh} để hỏi nhé.\nMình giúp được: tìm mã, gửi hình gạch, thông số kỹ thuật, cách phối và tính số lượng.'); goi([1, 8, 24, 12], 1); return true; }
    cau = noiTiep(cau);
    if (guiNhieu(cau)) return true;
    if (!laKhach() && hoiDauSo(cau)) { traDauSo(cau); return true; }
    if (hoiPhoi(cau) && !hoiTon(cau)) { var rp = timMa(cau); if (rp.ma.length) { traPhoi(rp.ma[0]); return true; } }
    if (hoiPK(cau) && !hoiTon(cau)) { traPK(cau); return true; }
    if (hoiTS(cau) && !hoiTon(cau)) { traTS(cau); return true; }
    if (hoiNgoi(cau)) { if (laKhach()) traPK(cau); else traNgoi(cau); return true; }
    if (hoiSale(cau)) { traSale(cau); return true; }
    var r = timMa(boSoKho(cau));
    if (!r.ma.length && !r.co && !r.khong && beMat(cau).be && hoiTon(cau)) { traTon(cau, r, true); return true; }
    if (!laKhach() && !r.ma.length && !r.co && !r.khong && hoiTon(cau) && locMau(cau)) { traTon(cau, r, true); return true; } // không ghi cỡ mà có vân, màu: lọc mọi cỡ (Yến 30/12)
    if (!laKhach() && (r.ma.length || r.co || r.khong) && (hoiTon(cau) || (r.ma.length || r.co) && soCan(cau) && !/gia|tien|tinh|hinh|anh/.test(bo(cau)))) { traTon(cau, r); return true; }
    if (r.ma.length) {
      var n = r.ma.length;
      tin(n === 1 ? 'Đây là mã ' + r.ma[0].ma.replace(/-.*$/, '') + ' nè:' : 'Mình tìm được ' + n + ' mã:', 0, n === 1 ? 'dep' : 0);
      r.ma.slice(0, 6).forEach(the);
      if (r.khong) tin('Mình chưa có mã ' + r.khong.join(', ') + ' trong app.');
      return true;
    }
    // Mã chưa có trong app nhưng có trong kế hoạch sản xuất: hỏi gì cũng báo tồn kho và lịch nhập
    if (!laKhach() && r.khong && r.khong.some(function (t) { return KH_MA[maERP(t).toLowerCase().replace(/-.*$/, '')]; })) { traTon(cau, r); return true; }
    if (!laKhach() && r.khong && r.khong.some(function (t) { return SALE_MA[chuanTen(t).toLowerCase()]; })) { traSale(cau); return true; } // mã không có trong app nhưng đang sale
    if (r.khong) { tin('Mình chưa có mã ' + r.khong.join(', ') + ' trong app. Bạn xem lại mã, hoặc gõ phần đầu của mã (ví dụ 4080SNOW) để mình tìm gần đúng.'); goi([8], 1); return true; }
    if (r.co) {
      var ds2 = dsGach().filter(function (g) { return g.ma.indexOf(r.co) === 0 && (!beMat(cau).be || MEN[g.men] === beMat(cau).be); });
      if (!ds2.length) { tin('Trong app chưa có mẫu cỡ ' + tenCo(r.co) + '.' + (laKhach() ? '' : ' Muốn xem kho, bạn gõ "cỡ ' + tenCo(r.co) + ' còn hàng không".')); return true; }
      tin('App có ' + ds2.length + ' mã ' + r.co + (beMat(cau).be ? ' ' + beMat(cau).be : '') + '. Bấm vào mã để xem hình' + (laKhach() ? '' : ' và giá') + ':');
      var w = document.createElement('div'); w.className = 'tl-goi';
      ds2.slice(0, 30).forEach(function (g) { var b = document.createElement('button'); b.type = 'button'; b.textContent = g.ma.replace(/-.*$/, ''); b.onclick = function () { hoi('Cho mình hình ' + b.textContent); }; w.appendChild(b); });
      ds.appendChild(w); return true;
    }
    return false;
  }
  function traNgoi(cau) {
    var loai = loaiNgoi(cau), tk = lamNgoi(cau), ln = loaiNoi(cau), tenLoai = 'ngói' + (ln.l.length ? ' ' + ln.l.map(function (x) { return TEN_NGOI[x] || x; }).filter(function (x, i, a) { return a.indexOf(x) === i; }).join(', ') : ln.phu ? ' phụ kiện' : '') + (loai === 'NTM' ? ' tráng men' : loai === 'NGM' ? ' xi măng' : '');
    if (!tk.length && !loai && !ln.l.length && !ln.phu && !hoiTon(cau)) {
      tin('Mình xem được tồn kho ngói xi măng và ngói tráng men. Bạn hỏi ví dụ:\n• "Ngói ALPHA001 còn hàng không"\n• "Ngói tráng men nào còn hàng"\n• "Ngói xi măng màu 206 còn không"\n• "Cần 2000 viên ngói TITAN003"\n• "Giá ngói TITAN005" (giá niêm yết ngói tráng men)');
      return;
    }
    var cho = tin('Đợi mình xem kho ngói chút nha…', 0, 'cho');
    layTon(qNgoi(loai)).then(function (k) {
      cho.remove();
      var dong = locNgoi(k.dong, loai, tk, ln);
      dong.forEach(function (r) { NGOI_SAP[r[2]] = 1; });
      var maHoi = [tenLoai + (tk.length ? ' ' + tk.join(' ') : '')];
      if (!dong.filter(function (r) { return hang(r) < 99; }).length) { tin('Hiện không thấy ' + maHoi[0] + ' khả dụng ở các kho mình xem. ' + (tk.length ? 'Bạn xem lại mã, ví dụ ALPHA001, TITAN003LA, S206.' : '')); cuon(); return; }
      // "2000 viên": bé gạch bỏ qua số 4 chữ số trước "viên" (dễ nhầm cỡ 4080), với ngói thì là số lượng
      var cau2 = cau.replace(/(\d{4,7}) ?(viên|vien)/gi, function (x, n, v) { return (+n).toLocaleString('vi-VN') + ' ' + v; });
      vietTon({ at: k.at, sap: k.sap, dong: dong }, cau2, maHoi, false, '').forEach(function (t) {
        tin(t.replace('(có lô từ ' + CON_HANG + ' thùng trở lên)', '(có lô từ ' + so(NGOI_NGUONG) + ' viên trở lên)').replace(/ví dụ "4080FAME005 còn hàng không"/, 'ví dụ "ngói lợp ALPHA001 còn hàng không"'));
      });
      cuon();
    }).catch(function (e) { cho.remove(); loiKho(e); });
  }
  // Gắn sau câu trả lời tồn kho: mã nào có kế hoạch thì báo lịch nhập. Hỏi thẳng kế hoạch mà không có thì nói chưa có.
  function baoKH(mas, hoiThang) {
    if (!mas.length) return;
    layKH().then(function (kh) {
      var r = dongKH(kh, mas);
      if (r.length) tin('📅 Kế hoạch sản xuất và nhập kho:\n' + r.map(vietKH).join('\n') + '\nLịch có thể đổi theo nhà máy, bạn báo khách là "dự kiến" nha.');
      else if (hoiThang) tin('Mình chưa thấy ' + (mas.length > 1 ? 'các mã này' : 'mã ' + maGon(mas[0])) + ' trong kế hoạch sản xuất mới nhất. Bạn {lh} để biết thêm nha.');
      cuon();
    }).catch(function () { if (hoiThang) tin('Mình chưa mở được kế hoạch sản xuất, bạn thử lại sau nha.'); });
  }
  var CAU_GOC = '';
  var TB_CUOI = null; // câu trả lời số thông báo sale gần nhất, để hỏi tiếp ngày áp dụng
  // Mã vừa nói tới (thẻ mã, hoặc hỏi tồn kho đúng 1 mã): câu hỏi nối tiếp không ghi mã ("kho 1121 có không", "giá sao", "còn không") hiểu là hỏi mã này, trong 15 phút.
  var MA_CUOI = null;
  function noiTiep(cau) {
    if (!MA_CUOI || Date.now() - MA_CUOI.luc > 900000) return cau;
    if (hoiPK(cau)) return cau; // hỏi keo, ron, gạch kính, ngói: không phải hỏi tiếp mã gạch
    var c = bo(cau), r = timMa(boSoKho(cau));
    if (r.ma.length || r.co || (r.khong || []).length || /\b\d{4}\b/.test(bo(boSoKho(cau)))) return cau;
    var hoiMa = /\b(ma nay|ma do|ma tren|mau nay|cai nay|loai nay|no)\b/.test(c), ngan = c.split(' ').length <= 8;
    if (!(hoiMa || ngan)) return cau;
    if (!(khoHoi(cau).length || hoiTon(cau) || hoiSale(cau) || soCan(cau) || /\b(gia|bao nhieu tien|thong so|ky thuat|hinh|anh|zalo|con khong|co khong|con ko|co ko|het chua|mau gi|kich thuoc|quy cach|dong goi|may vien|bao nhieu vien|may kg|bao nhieu kg|nang bao nhieu|giao bao nhieu|gia giao)\b/.test(c))) return cau;
    return cau + ' ' + MA_CUOI.g.ma.replace(/-.*$/, '');
  }
  function traDauSo(cau) {
    var goc = bo(CAU_GOC).replace(/\s+/g, '').toUpperCase();
    var r = timMa(cau), mas = r.ma.map(function (g) { return g.ma; }).concat(r.khong || []);
    (bo(cau).replace(/(\d{4,6}) (?=[a-z])|([a-z]) (?=\d{3}\b)/g, '$1$2').match(/\b\d{4,6}[a-z]{3,}\d{3}\b/g) || []).forEach(function (t) { mas.push(t); });
    var seen = {}; mas = mas.map(function (m) { return maERP(m).replace(/-.*$/, ''); }).filter(function (m) { return m && !seen[m] && (seen[m] = 1); }).slice(0, 4);
    if (!mas.length) return;
    var cho = tin('Đợi mình xem kế hoạch sản xuất chút nha…', 0, 'cho');
    layKH().then(function (kh) {
      cho.remove();
      mas.forEach(function (m) {
        if (goc && goc.indexOf(m) < 0) tin('Mình hiểu là mã ' + m + ', nếu không phải thì bạn gõ lại đúng mã nha.');
        var dau = {}; kh.forEach(function (row) { if (maERP(row[1]).replace(/-.*$/, '') === m) { var d = dauSo(row[1]); if (d) dau[d] = maGon(row[1]); } });
        var ds = Object.keys(dau);
        if (ds.length === 1) tin('Mã ' + m + ' trong kế hoạch sản xuất ghi đầu ' + ds[0] + ' (mã đầy đủ ' + dau[ds[0]] + ').');
        else if (ds.length) tin('Mã ' + m + ' trong kế hoạch sản xuất có ' + ds.length + ' đầu số: ' + ds.map(function (d) { return dau[d]; }).join(', ') + '.');
        else tin('Mình chưa thấy đầu số của mã ' + m + ': kế hoạch sản xuất chưa có mã này, bảng tồn kho thì không ghi đầu số. Mình không đoán 41, 44 hay 45 được, bạn {lh} để hỏi chính xác nha.');
      });
      cuon();
    }).catch(function () { cho.remove(); tin('Mình chưa mở được kế hoạch sản xuất, bạn thử lại sau nha.'); cuon(); });
  }
  function traTon(cau, r, moiCo) {
    var q = r.ma.map(function (g) { return g.sap || g.ma.replace(/-.*$/, ''); }).concat(r.khong || []);
    if (r.co) q.push(r.co === '100' ? '1000X1000' : r.co); // máy chủ chỉ nhận từ 4 ký tự, mô tả SAP ghi cỡ 1000x1000
    var maHoi = r.ma.map(function (g) { return g.ma.replace(/-.*$/, ''); }).concat(r.khong || [], r.co ? ['cỡ ' + tenCo(r.co)] : []);
    var cho = tin('Đợi mình xem kho chút nha…', 0, 'cho');
    // Hỏi mọi cỡ thì chia thành vài lượt, vì máy chủ trả tối đa 3.000 dòng mỗi lượt.
    var lay4 = moiCo ? Promise.all([['6060'], ['3060'], ['8080', '1000X1000', '60120'], ['4080', '4040', '3030', '2020', '1530', '1020', '2080', '20120', '3045', '1560']].map(layTon)).then(function (ks) {
      return { at: ks[0].at, sap: ks[0].sap, dong: ks.reduce(function (t, x) { return t.concat(x.dong); }, []) };
    }) : layTon(q);
    if (r.ma.length === 1 && !r.co) MA_CUOI = { g: r.ma[0], luc: Date.now() };
    var kh = khoHoi(cau);
    lay4.then(function (k) {
      cho.remove();
      // Hỏi riêng một kho: chỉ báo hàng ở kho đó; kho đó không có thì nói rõ rồi báo các kho khác.
      if (kh.length) {
        var tenK = kh.map(function (i) { return KHO[i].k + ' ' + KHO[i].ten; }).join(', ');
        var rieng = Object.assign({}, k, { dong: k.dong.filter(function (x) { return kh.indexOf(hang(x)) >= 0; }) });
        if (rieng.dong.length) { tin('Kho ' + tenK + ':'); k = rieng; }
        else tin('Kho ' + tenK + ' hiện không có hàng khả dụng cho ' + maHoi.join(', ') + '. Các kho khác:');
      }
      var nhieu = r.co && !r.ma.length && !(r.khong || []).length, bm = beMat(cau);
      var lm = !r.ma.length && !(r.khong || []).length && (r.co || moiCo) ? locMau(cau) : null;
      if (lm) {
        var chuaRoMau = {}, coMau = {};
        k = Object.assign({}, k, { dong: k.dong.filter(function (x) { var g = gachSap(x[2]); if (!g) { chuaRoMau[x[2]] = 1; return false; } if (lm.hop(g)) { coMau[x[2]] = 1; return true; } return false; }) });
        maHoi = maHoi.concat([lm.chu]);
        var nChua = Object.keys(chuaRoMau).length;
        tin('Mình lọc ' + (r.co ? 'cỡ ' + tenCo(r.co) + ', ' : '') + lm.chu + ' (theo vân, màu ghi trong danh mục app).' + (nChua ? ' Có ' + nChua + ' mã trong kho chưa có trong danh mục nên chưa biết vân, màu, mình không đưa vào.' : ''));
      }
      // Hỏi cả bóng lẫn mờ trong một câu: trả hai danh sách riêng.
      if (nhieu && bm.hai) tin(vietTon(k, cau, maHoi, moiCo, 'bóng')[0]);
      vietTon(k, cau, maHoi, moiCo, nhieu && bm.hai ? 'mờ' : '').forEach(function (t) { tin(t, 0, r.ma.length + (r.khong || []).length === 1 && !r.co && / · còn hàng: /.test(t) ? 'con-hang+' : 0); }); // một mã thật sự còn hàng: giọng Yến "mẫu này còn hàng" rồi giọng máy đọc lô
      if (nhieu && !bm.hai && !bm.be && !bm.nhac && !soCan(cau)) {
        var w = hangNut(), ten = r.co === '100' ? 'Gạch 1 mét' : 'Mã ' + tenCo(r.co).replace('×', 'x'); if (lm) ten += ' ' + lm.chu;
        ['bóng', 'mờ'].forEach(function (b) { nutBam(w, ten + ' ' + b + ' nào có hàng?', function () { hoi(ten + ' ' + b + ' nào có hàng?'); }, 1); });
      }
      if (r.ma.length === 1) the(r.ma[0]);
      cuon();
      baoKH(r.ma.map(function (g) { return g.ma; }).concat(r.khong || []), hoiKH(cau));
    }).catch(function (e) {
      cho.remove(); loiKho(e);
    });
  }
  function cuon() { ds.scrollTop = ds.scrollHeight; }
  // ===== Keo dán gạch, bột chà ron, gạch kính: tên, giá niêm yết, hình (phu-kien.json, lấy từ app Linh 23/12/2026) =====
  // Giá C2 KHÔNG để ở đây (mã nguồn công khai). Yến thôi phần giá C2 nhận kho (23/12/2026).
  var PK = null;
  function layPK() { return PK || (PK = fetch('phu-kien.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function (e) { PK = null; throw e; })); }
  function hoiPK(cau) { var c = bo(cau); if (/(mau|khe|chua|duong|doi) ron|ron (bao nhieu (ly|mm|li)|may (ly|mm|li))/.test(c) && !/\b(bot|keo|gia|mua|bao|kg|groutex)\b(?! nhieu)/.test(c)) return false; return (/\bkeo\b|cha ron|\bron\b|groutex|gach kinh|\b950\d\d\b/.test(c) || /\bngoi\b|\btitan\b|\balpha\b|\b(titan|alpha) ?\d/.test(c) && /\bgia\b|tien|bang gia|niem yet|hinh|\banh\b|quy cach|kich thuoc|mau gi|mau nao|may mau|bao nhieu mau/.test(c) && !soCan(cau)) && !/\b\d{4,6}[a-z]{3,}\d{3}\b/.test(c); }
  // Ngói (giá niêm yết từ app Linh 23/12/2026): lọc theo dòng TITAN/ALPHA, mã màu, tên màu, loại viên (lợp, rìa, nóc, chạc...)
  var LOAI_NGOI = [[/chan cuoi ria/, 'chặn cuối rìa'], [/chan cuoi noc/, 'chặn cuối nóc'], [/chac ba|cbk|cby/, 'chạc ba'], [/chu t\b|chac t\b/, 'chữ T'], [/chac tu/, 'chạc tư'], [/\bnoc\b/, 'nóc có gờ'], [/\bria\b/, 'Ngói rìa'], [/\blop\b/, 'lợp']];
  function locGiaNgoi(c, ds) { // tên khác locNgoi (lọc tồn kho) ở trên: trùng tên thì mọi câu hỏi tồn kho ngói đều báo lỗi
    if (/xi mang/.test(c)) return [];
    var r = ds.filter(function (x) { return x.loai === 'ngoi'; }), m = c.match(/\b(titan|alpha) ?0*(\d{1,3})\b/);
    if (m) { var ma = m[1].toUpperCase() + ('00' + m[2]).slice(-3); r = r.filter(function (x) { return x.ten.indexOf(ma) >= 0; }); }
    else { if (/titan/.test(c)) r = r.filter(function (x) { return /TITAN/.test(x.ten); }); if (/alpha/.test(c)) r = r.filter(function (x) { return /ALPHA/.test(x.ten); });
      var mau = r.filter(function (x) { return x.mau && (' ' + c + ' ').indexOf(' ' + bo(x.mau) + ' ') >= 0; }); if (mau.length) { var dai = Math.max.apply(null, mau.map(function (x) { return x.mau.length; })); r = mau.filter(function (x) { return x.mau.length === dai; }); } }
    var lo = LOAI_NGOI.filter(function (t) { return t[0].test(c); })[0];
    r = r.filter(function (x) { return !lo || x.ten.indexOf(lo[1]) >= 0 && (lo[1] !== 'nóc có gờ' || !/chặn/.test(x.ten)) && (lo[1] !== 'Ngói rìa' || !/chặn/.test(x.ten)); });
    if (!lo && !m) { var lop = r.filter(function (x) { return /lợp/.test(x.ten); }); if (lop.length && !/phu kien|tat ca|cac loai/.test(c)) r = lop; }
    return r;
  }
  function locPK(cau, ds) {
    var c = bo(cau), l = [];
    if (/\bngoi\b|\btitan\b|\balpha\b|\b(titan|alpha) ?\d/.test(c) && !/\bkeo\b|cha ron|gach kinh/.test(c)) return locGiaNgoi(c, ds);
    if (/\bkeo\b/.test(c)) l.push('keo'); if (/cha ron|\bron\b|groutex/.test(c)) l.push('ron'); if (/gach kinh|\b950\d\d\b/.test(c)) l.push('kinh');
    var r = ds.filter(function (x) { return x.loai !== 'ngoi' && (!l.length || l.indexOf(x.loai) >= 0); });
    var ten = [[/\b(tuong|wall|op)\b/, 'WALL'], [/\b(san|nen|floor|lat)\b/, 'FLOOR'], [/\bpro\b|cao cap|moi be mat/, 'PRO'], [/super|sieu ben|ho boi/, 'SUPER'], [/\b1 ?kg\b/, '1kg'], [/\b5 ?kg\b/, '5kg']];
    var m = (c.match(/\b950\d\d\b/) || [])[0];
    var hep = r.filter(function (x) { return (m ? x.ten.indexOf(m) >= 0 : true) && ten.every(function (t) { return !t[0].test(c) || x.ten.indexOf(t[1]) >= 0 || x.loai === 'kinh'; }); });
    return hep.length ? hep : r;
  }
  function traPK(cau) {
    layPK().then(function (k) {
      var r = locPK(cau, k.sp.map(function (x) { return Object.assign({}, x, { le: DuLieu.giaPK(x, k.thue) }); })); // k.thue: mức thuế đã nằm trong giá của tệp
      if (laKhach() && !r.length) { tin('Mình chưa có hình loại ngói đó. App có ngói tráng men TITAN và ALPHA, bạn ghi giúp mình dòng và màu, ví dụ: ngói TITAN005, ngói ALPHA xanh lá.'); cuon(); return; }
      if (!r.length && /xi mang/.test(bo(cau))) { tin('Bảng giá niêm yết mình có hiện chỉ có ngói tráng men TITAN và ALPHA. Ngói xi măng thì bạn hỏi "ngói xi măng còn hàng không" để mình xem tồn kho, giá thì liên hệ {lh} nha.'); cuon(); return; }
      if (!r.length) { tin('Mình chưa thấy mã ngói đó. Bạn ghi giúp mình dòng (TITAN hay ALPHA) và màu, ví dụ: ngói TITAN005, ngói ALPHA xanh lá.'); cuon(); return; }
      if (r[0].loai === 'ngoi' && r.length > 9) { tomNgoi(r); cuon(); return; }
      tin(r.length === 1 ? 'Đây nè:' : 'Có ' + r.length + ' mã:');
      r.slice(0, 9).forEach(thePK);
      if (!laKhach()) tin('Giá trên là giá niêm yết, đã gồm thuế GTGT {thue}%' + (r[0].loai === 'ngoi' ? ', tính theo viên.' : '.'));
      cuon();
    }).catch(function () { tin('Mình chưa mở được bảng keo, ron, gạch kính. Bạn thử lại sau nha.'); cuon(); });
  }
  // Nhiều mã ngói: gom theo loại viên + dòng, báo giá và các màu, khách chọn màu thì bé gửi thẻ từng mã
  function tomNgoi(r) {
    var nhom = {}, thu = [];
    r.forEach(function (x) { var k = x.ten.replace(/\s*(TITAN|ALPHA)\s?\d+.*$/, '') + ' ' + (/TITAN/.test(x.ten) ? 'TITAN' : 'ALPHA'); if (!nhom[k]) { nhom[k] = { le: x.le, qc: x.qc, mau: [] }; thu.push(k); } nhom[k].mau.push((x.ten.match(/(TITAN|ALPHA)\s?\d+/) || [''])[0].replace(/\s/g, '') + (x.mau ? ' ' + x.mau.toLowerCase() : '')); });
    tin((laKhach() ? 'Các loại ngói Đồng Tâm:\n' : 'Giá niêm yết ngói Đồng Tâm (tính theo viên):\n') + thu.map(function (k) { var n = nhom[k]; return '• ' + k + (laKhach() ? '' : ': ' + Math.round(n.le).toLocaleString('vi-VN') + ' đ/viên') + ' (' + n.qc + ')\n   Màu: ' + n.mau.join(', '); }).join('\n'));
    tin('Bạn ghi mã màu (ví dụ ' + ((r[0].ten.match(/(TITAN|ALPHA)\s?\d+/) || ['TITAN005'])[0].replace(/\s/g, '')) + ') hoặc tên màu, mình gửi ' + (laKhach() ? 'thẻ ngói' : 'hình và thẻ giá để chuyển Zalo cho khách') + ' nha.');
  }
  function dvPK(x) { return /thung/i.test(bo(x.dv)) ? 'thùng' : x.dv || 'bao'; }
  function thePK(x) {
    var d = document.createElement('div'); d.className = 'tl-the';
    if (x.anh) { var fg = document.createElement('figure'), i = document.createElement('img'); i.src = x.anh; i.alt = x.ten; i.onload = cuon; fg.appendChild(i); d.appendChild(fg); }
    var t = document.createElement('div'), dong = [x.qc, x.mau ? 'Màu ' + x.mau.toLowerCase() : '', x.dv && x.dv !== 'bao' && x.loai !== 'ngoi' ? x.dv : '', 'SAP ' + x.ma].filter(Boolean).join(' · ');
    t.innerHTML = '<b></b><br><span></span><em></em>';
    t.querySelector('b').textContent = x.ten; t.querySelector('span').textContent = dong;
    t.querySelector('em').textContent = laKhach() ? '' : 'Giá niêm yết: ' + Math.round(x.le).toLocaleString('vi-VN') + ' đ/' + dvPK(x);
    var san = { b: null, cho: null }; san.cho = hinhPK(x, dong).then(function (b) { san.b = b; return b; }); san.cho.catch(function () {});
    nutBam(t, 'Gửi qua Zalo', function () { guiZalo({ ma: x.ma, tep: bo(x.ten).replace(/ /g, '-') }, san); });
    d.appendChild(t); ds.appendChild(d);
  }
  function hinhPK(x, dong) {
    return Promise.all([x.anh ? taiAnh(x.anh) : null, document.fonts && document.fonts.ready]).then(function (r) {
      var anh = r[0], W = 1200, LE = 70, font = getComputedStyle(document.body).fontFamily || 'sans-serif', c = document.createElement('canvas'), g = c.getContext('2d');
      function kieu(co, dam) { g.font = (dam || 400) + ' ' + co + 'px ' + font; }
      var k = anh ? Math.min((W - 2 * LE) / anh.naturalWidth, 900 / anh.naturalHeight) : 0, aw = anh ? anh.naturalWidth * k : 0, ah = anh ? anh.naturalHeight * k : 0, y0 = anh ? ah + 100 : 0;
      c.width = W; c.height = y0 + (laKhach() ? 220 : 300);
      g.fillStyle = '#0E1B17'; g.fillRect(0, 0, W, c.height);
      if (anh) { net(g); g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, W, y0); g.drawImage(anh, (W - aw) / 2, 50, aw, ah); }
      var y = y0 + 100; g.fillStyle = '#F0D9A4'; kieu(64, 700); g.fillText(x.ten, LE, y, W - 2 * LE);
      y += 70; g.fillStyle = '#EEE6D3'; kieu(42); g.fillText(dong, LE, y, W - 2 * LE);
      if (!laKhach()) y += 80, g.fillStyle = '#D7B57B', kieu(54, 700), g.fillText('Giá niêm yết: ' + Math.round(x.le).toLocaleString('vi-VN') + ' đ/' + dvPK(x), LE, y, W - 2 * LE);
      return new Promise(function (ok, loi) { c.toBlob(function (b) { c.width = 1; b ? ok(b) : loi(new Error('PNG')); }, 'image/png'); });
    });
  }
  // ===== Thông số kỹ thuật: chép sẵn từ dongtamshop.com vào thong-so.json (chạy kiem-tra/lay-thong-so.py khi web có mã mới) =====
  var TS = null;
  function layTS() { return TS || (TS = fetch('thong-so.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function (e) { TS = null; throw e; })); }
  function hoiTS(cau) { var c = bo(cau); if (/xuong ca|^\W*(gach )?(chong truot|chong tron)( nao)?\W*$/.test(c)) return false; return /thong so|ky thuat|chat lieu|\bxuong\b|men gi|men (bong|mo) (hay|khong)|be mat|do day|day bao nhieu|hut nuoc|tham nuoc|quy cach|bao nhieu vien|may vien|cong nang|lat (nen|san) duoc|op tuong duoc|dung (o|cho) (dau|phong)|khong gian|tinh nang|chong truot|khang khuan|bo suu tap|thuoc bst|tieu chuan|quy chuan|phoi voi ma|khoi luong|nang bao nhieu/.test(bo(cau)); }
  function maTS(cau, d) {
    var ra = [], c = bo(cau).toUpperCase().replace(/(\d{3,6}) ([A-Z]{3,}) ?(\d{3})\b/g, '$1$2$3');
    (c.match(/\b(\d{3,6}[A-Z]+\d+|(ALPHA|TITAN)\d{3}(LA)?)\b/g) || []).forEach(function (m) { if (d[m] && ra.indexOf(m) < 0) ra.push(m); });
    if (!ra.length) timMa(cau).ma.forEach(function (g) { var m = g.ma.replace(/-.*$/, ''); if (d[m] && ra.indexOf(m) < 0) ra.push(m); });
    return ra;
  }
  var THU_TU = ['Loại gạch', 'Loại ngói', 'Kích thước', 'Độ dày', 'Bề mặt', 'Men', 'Màu sắc', 'Màu ngói', 'Hoa văn', 'Tính năng', 'Công năng', 'Quy cách', 'Khối lượng', 'Độ hút nước', 'Số face', 'Bộ sưu tập', 'Không gian'];
  function traTS(cau) {
    var cho = tin('Đợi mình tra thông số chút nha…', 0, 'cho');
    layTS().then(function (k) {
      cho.remove();
      var ma = maTS(cau, k.ma);
      if (!ma.length) {
        var r = timMa(cau), kh = (r.khong || []).concat(r.ma.map(function (g) { return g.ma.replace(/-.*$/, ''); }));
        if (kh.length) tin('Mình chưa thấy thông số mã ' + kh.join(', ') + ' trên dongtamshop.com. Bạn {lh} để hỏi giúp nha.');
        else { var h = lay(/porcelain|ceramic|tieu chuan|quy chuan|hut nuoc|tham nuoc|granite/.test(bo(cau)) ? 23 : 24); tin(h.dap); }
        cuon(); return;
      }
      ma.slice(0, 3).forEach(function (m) {
        var x = k.ma[m], a = (x.a || []).slice().sort(function (p, q) { return THU_TU.indexOf(p[0]) - THU_TU.indexOf(q[0]); });
        var t = 'Thông số ' + m + ' (theo dongtamshop.com):\n' + a.map(function (p) { return '• ' + p[0] + ': ' + p[1]; }).join('\n');
        if (x.kt) t += '\n' + x.kt.slice(0, 3).map(function (c) { return '• ' + c; }).join('\n');
        if (x.hop) t += '\n• Phù hợp cho: ' + x.hop;
        if (x.phoi) t += '\n• Gợi ý phối với: ' + x.phoi.join(', ');
        tin(t);
        var w = hangNut();
        // Hình thông số để gửi Zalo cho khách (vẽ sẵn ngay, điện thoại chỉ mở bảng chia sẻ lúc bấm)
        var g = dsGach().filter(function (y) { return y.ma.replace(/-.*$/, '') === m; })[0], dongs = a.map(function (p) { return [p[0], p[1]]; }).concat(x.kt ? x.kt.slice(0, 2).map(function (c) { return ['', c]; }) : []);
        var san = { b: null, cho: null }; san.cho = (g ? anhGui(g) : Promise.resolve(null)).then(function (u) { return hinhTS(m, dongs, u); }).then(function (b) { san.b = b; return b; }); san.cho.catch(function () {});
        nutBam(w, 'Gửi thông số qua Zalo', function () { guiZalo({ ma: m, tep: m + '-thong-so' }, san); });
        var l = document.createElement('a'); l.href = 'https://dongtamshop.com/san-pham/' + x.u; l.target = '_blank'; l.rel = 'noopener'; l.textContent = 'Xem trang ' + m + ' trên dongtamshop'; w.appendChild(l);
      });
      tin('Bảng thông số chép từ dongtamshop.com ngày ' + k.ngay.split('-').reverse().join('/') + '.');
      cuon();
    }).catch(function () { cho.remove(); tin('Mình chưa mở được bảng thông số, bạn thử lại sau nha.'); });
  }
  function hoi(cau, h, daIn, boQua) {
    // "mở khóa": hiện ô mật khẩu, không in câu vừa gõ (phòng khi gõ luôn mật khẩu phía sau)
    if (!h && /^(em |be |bot )?mo khoa\b/.test(bo(cau)) && !/360|tai khoan/.test(bo(cau))) { if (laKhach()) { tin('Mình chưa hỗ trợ phần này cho tài khoản của bạn.'); cuon(); } else moForm(); return; }
    if (!daIn) { if (giong) giong.im(); tin(cau, true); }
    if (!h && !daIn && hoiTiepHinh(cau)) { hoiHinh(HINH, cau); return; }
    // Mã chưa có trong app (vd 3060BINHAN001): đợi đọc xong kế hoạch sản xuất (tối đa 5 giây) để phần sửa lỗi gõ không đổi thành mã khác
    if (!h && !laKhach() && !KH_XONG && maLa(cau)) { Promise.race([layKH().catch(function () {}), new Promise(function (r) { setTimeout(r, 5000); })]).then(function () { KH_XONG = 1; hoi(cau, h, true); }); return; }
    // Hỏi tiếp sau câu số thông báo: "bắt đầu từ ngày mấy", "tới ngày nào" (trong 15 phút)
    if (!h && TB_CUOI && Date.now() - TB_CUOI.luc < 900000 && bo(cau).split(' ').length <= 10 && /\b(bat dau|tu ngay|den ngay|toi ngay|het han|het ngay|keo dai|ngay nao|ngay may|bao lau|ap dung)\b/.test(bo(cau))) {
      tin('Thời gian áp dụng theo bảng sale:\n' + TB_CUOI.t.replace(/^Thông báo sale cho /gm, 'Cho ')); cuon(); return;
    }
    // Đang mở khóa: giá đại lý, chính sách, giá giao trả lời trước. Mới mở app thì đợi tải bảng giá (tối đa 15 giây)
    var themGia = null;
    if (!h && !boQua && coTheMK()) {
      if (!(window.MoKhoa && MoKhoa.dang())) {
        if (!hoi.daDoi) {
          var choMK = tin('Đợi mình mở bảng giá chút nha…', 0, 'cho'); cuon(); hoi.daDoi = 1;
          Promise.race([moMK().then(function (m) { return m.lay(); }), new Promise(function (r, l) { setTimeout(function () { l(new Error('LAU')); }, 15000); })]).then(null, function (e) { tin(/HET_HAN|DAI_LY|CHUA_DAT/.test(e.message) ? 'Mật khẩu mở khóa đã đổi, bạn bấm hình ổ khóa nhập lại giúp mình nha.' : 'Mình chưa tải được bảng giá đại lý, trước mắt trả lời phần thường nha.'); }).then(function () { choMK.remove(); hoi(cau, h, true); setTimeout(function () { hoi.daDoi = 0; }, 200); });
          return;
        }
      } else {
        var cauSua = suaGo(cau), daTra = MoKhoa.truoc(cau, cauSua, noiTiep); daHoi = true; daNoiCuoi = false;
        if (daTra === 1) { cuon(); return; }
        if (!daTra) themGia = function () { MoKhoa.sau(cau, noiTiep(cauSua)); };
      }
    }
    // Hỏi báo cáo, doanh số: có file đã gửi (hôm nay hay lần trước, bé nhớ theo tài khoản) thì làm luôn, chưa có thì trả lời cách gửi file
    if (!boQua && !laKhach() && (h ? h.tep : hoiBC(bo(cau)))) {
      var tiep = function () { hoi(cau, h, true, true); };
      moBaoCao(function (c) { Promise.all([BaoCao.nhoLai(c), window.MoKhoa && MoKhoa.dang() && /\b(chuong trinh|khuyen mai|giam gia|sale|kich cau|gio|ctbh|ctkm|tb ?\d+|thong bao)\b/.test(bo(cau)) ? MoKhoa.sanGio() : 0]).then(function (x) { var co = x[0]; if (!co) tiep(); else if (h) { tin('Bạn cần báo cáo nào?'); BaoCao.chon(); } else if (!BaoCao.hoi(cau)) tiep(); }, tiep); }, tiep); cuon(); return;
    }
    var chon = !!h, cauGoc = cau; CAU_GOC = cau; daHoi = true; daNoiCuoi = false; if (!chon) cau = suaGo(cau); h = h || tim(cau);
    setTimeout(function () {
      if (!chon && laChaoCuoi(cau)) { daNoiCuoi = true; tin(CHAO_CUOI, 0, 'cam-on'); cuon(); return; }
      if (!chon && traMa(cau)) { if (themGia) themGia(); cuon(); return; }
      if (h) { tin(dapCua(h), 0, h.giong); if (h.vd && (!laKhach() || h.vdKhach)) video(h.vd); /* video có hiện giá thì không chiếu cho tài khoản khách */ if (h.tep) nutBam(hangNut(), 'Chọn file doanh thu', function () { chonTep(); }); if (h.hinh) nutHinh(); goi(h.lien || [], h.zalo); }
      else if (doanCo(cau).length) {
        var dc = doanCo(cau), w = document.createElement('div'); w.className = 'tl-goi';
        tin(dc.length === 1 ? 'Bạn muốn xem cỡ ' + tenCo(dc[0]) + ' phải không?' : 'Bạn muốn xem cỡ nào?');
        dc.forEach(function (c) { var b = document.createElement('button'), t = laKhach() ? 'Mã cỡ ' + tenCo(c).replace('×', 'x') : 'Cỡ ' + tenCo(c) + ' còn hàng không?'; b.type = 'button'; b.textContent = t; b.onclick = function () { hoi(t); }; w.appendChild(b); });
        ds.appendChild(w);
      }
      else { ghiChuaHieu(cauGoc); tin('Mình chưa có sẵn câu trả lời cho câu này. Bạn thử gõ ngắn hơn (ví dụ ' + (laKhach() ? '"số thùng"' : '"tính tiền"') + ', "360", "zalo"), hoặc ' + lienHe() + ' để được tư vấn trực tiếp.'); goi(goiDau().slice(0, 4), 1); }
      cuon();
    }, 30);
    cuon();
  }
  function mo() {
    napSheet(); hamNong(); k.querySelector('#tl-khoa').hidden = laKhach(); k.querySelector('#tl-khoa').textContent = coTheMK() ? '🔓' : '🔒';
    if (coTheMK()) moMK().then(function (m) { return m.lay(); }).catch(function () {}); var nk = k.querySelector('#tl-tep'); nk.hidden = false; nk.title = laKhach() ? 'Gửi hình để hỏi mã gạch' : 'Gửi hình để hỏi mã gạch, hoặc file doanh thu để làm báo cáo'; nk.setAttribute('aria-label', nk.title);
    k.hidden = false; nut.hidden = true;
    if (!daChao) { daChao = true; tin('Chào bạn! Mình là trợ lý của app Phối Gạch. Bạn cần hỏi gì?'); /* câu chào: giọng máy (Yến 27/12) */ goi(goiDau()); }
    else if (giong) giong.phat('nghe', ''); // mở lại khung chat: "Dạ, em nghe nè!" (giọng Yến)
    if (window.matchMedia('(min-width:521px)').matches) o.focus();
    cuon();
  }
  var daHoi = false, daNoiCuoi = false;
  function dong() { k.hidden = true; nut.hidden = false; giong.im(); if (daHoi && !daNoiCuoi) { daNoiCuoi = true; daHoi = false; beNoi(CHAO_CUOI, 5000); } }
  nut.onclick = mo;
  // Đánh thức máy chủ tồn kho ngay khi chuột/ngón tay chạm tới nút bé, và 4 giây sau khi app mở (đã đăng nhập): câu hỏi đầu tiên trả lời nhanh hơn
  nut.addEventListener('pointerenter', hamNong, { once: true }); nut.addEventListener('pointerdown', hamNong, { once: true });
  setTimeout(function () { if (document.documentElement.classList.contains('da-vao')) hamNong(); }, 4000);
  nhun(nut, k);
  k.querySelector('#tl-dong').onclick = dong; k.querySelector('#tl-tep').onclick = function () { chonTep(); }; k.querySelector('#tl-khoa').onclick = moForm; k.querySelector('#tl-khoa').setAttribute('aria-label', 'Mở khóa trợ lý đặc biệt'); k.querySelector('#tl-khoa').title = 'Mở khóa trợ lý đặc biệt';
  k.addEventListener('dragover', function (e) { e.preventDefault(); }); k.addEventListener('drop', function (e) { if (!e.dataTransfer.files.length) return; e.preventDefault(); nhanTep(e.dataTransfer.files[0]); });
  // Ctrl+V hình khi khung chat đang mở, không cần bấm vào ô chữ trước. Chép từ Excel có cả chữ lẫn hình thì lấy chữ
  document.addEventListener('paste', function (e) { var d = e.clipboardData; if (k.hidden || !d || document.querySelector('dialog[open]') || e.target !== o && /^(INPUT|TEXTAREA)$/.test(e.target.tagName || '') || /\S/.test(d.getData('text') || '')) return; var f = [].find.call(d.files || [], laHinh); if (!f) return; e.preventDefault(); nhanHinh(f); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !k.hidden) dong(); });
  k.querySelector('#tl-f').onsubmit = function (e) { e.preventDefault(); var c = o.value.trim(); if (!c && !DINH) return; o.value = ''; giong.go(); if (DINH) guiHinh(c); else hoi(c); };
  giong = Giong(k, o, function (c) { hoi(c); });
}
// Tên mã nói thành nhiều chữ hoặc nghe sai ("3060 vàm cỏ tây 002", "4080 phêm 005", "an pha 001"): bỏ dấu, ghép chữ,
// so với tên các mã trong app (và dòng ngói ALPHA, TITAN), gần đúng thì đổi thành mã thật: 3060VAMCOTAY002.
function khoangCach(a, b) {
  var d = [], i, j;
  for (i = 0; i <= a.length; i++) { d[i] = [i]; }
  for (j = 1; j <= b.length; j++) d[0][j] = j;
  for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
// Bộ xương phụ âm để so cách đọc: "PHEM" và "FAME" cùng là "FM"
function xuong(s) { return s.replace(/PH/g, 'F').replace(/[QC]/g, 'K').replace(/Y/g, 'I').replace(/[AEIOU]/g, '').replace(/(.)\1+/g, '$1'); }
function tenMaApp() {
  var ra = [{ co: '', ten: 'ALPHA', so: '' }, { co: '', ten: 'TITAN', so: '' }];
  dsGach().forEach(function (g) { var m = g.ma.replace(/-.*$/, '').match(/^(\d{3,6})([A-Z]+)(\d*)$/); if (m) ra.push({ co: m[1], ten: m[2], so: m[3] }); });
  return ra;
}
function khopTen(t) {
  var w = t.split(' '), ds = null, ra = [], i = 0;
  while (i < w.length) {
    var co = /^\d{3,6}$/.test(w[i]) ? w[i] : '', j = i + (co ? 1 : 0), chu = [];
    while (j < w.length && chu.length < 5 && /^[a-zA-ZÀ-ỹđĐ]+$/.test(w[j])) { chu.push(bo(w[j]).toUpperCase()); j++; }
    var so = j < w.length && /^\d{1,3}$/.test(w[j]) ? w[j] : '', ten = chu.join('');
    // chỉ thử khi có cỡ đứng trước hoặc số đuôi đứng sau, để không đổi nhầm câu nói thường
    if (ten.length >= 3 && (co || so.length === 3)) {
      ds = ds || tenMaApp();
      var tot = null, kc = 99;
      // thử bớt dần chữ cuối: "3060 vàm cỏ tây còn không" chỉ lấy phần tên
      for (var n = chu.length; n >= 1 && !tot; n--) {
        var tn = chu.slice(0, n).join(''); if (tn.length < 3) break;
        ds.forEach(function (x) {
          if (co && x.co && x.co !== co) return;
          var k = Math.min(kc2(tn, x.ten), xuong(tn).length >= 2 && xuong(tn) === xuong(x.ten) ? 1 : 99) + (so && x.so && ('00' + so).slice(-3) !== x.so ? 0.5 : 0);
          if (k < kc && k <= Math.max(1, Math.floor(x.ten.length * 0.34))) { kc = k; tot = { x: x, n: n }; }
        });
      }
      if (tot) {
        var conSo = tot.n === chu.length && so;
        ra.push((co || tot.x.co) + tot.x.ten + (conSo ? ('00' + so).slice(-3) : ''));
        i = (co ? i + 1 : i) + tot.n + (conSo ? 1 : 0);
        continue;
      }
    }
    ra.push(w[i]); i++;
  }
  return ra.join(' ');
}
// ===== Gõ nhanh sai chính tả, viết tắt: sửa trước khi bé đọc câu (khách vẫn thấy câu mình gõ) =====
// Chữ tắt hay gặp khi nhắn tin
var TAT = { ko: 'khong', k: 'khong', kh: 'khong', hk: 'khong', hok: 'khong', khg: 'khong', dc: 'duoc', dk: 'duoc', j: 'gi', bn: 'bao nhieu', bnh: 'bao nhieu', bnhiu: 'bao nhieu', bnhieu: 'bao nhieu', nhiu: 'nhieu', ntn: 'nhu the nao', mk: 'minh', mik: 'minh', mn: 'moi nguoi', cx: 'cung', r: 'roi', nx: 'nua', trc: 'truoc', vs: 'voi', ng: 'nguoi', sp: 'san pham', ms: 'moi', ts: 'thong so', tskt: 'thong so ky thuat', ck: 'chiet khau', sl: 'so luong', tk: 'tai khoan', hnay: 'hom nay', bh: 'bay gio' };
// Từ khoá bé cần hiểu (gõ sai 1-2 chữ thì sửa về đây)
var TU_KHOA = 'con hang ton kho thong so ky thuat chat lieu xuong gia bao nhieu hinh anh ngoi lop noc trai phai ria chac men trang xi mang gach khong duoc thung vien sale khuyen mai phoi phong bep tam khach ngu san vuon mat tien zalo tinh tien tuong nen bong nham chong truot porcelain ceramic kich thuoc mau nhung loai alpha titan giao hang dieu chuyen bao gia dang nhap tai khoan mat khau xoay hoac giup minh xem dung huong dan quy cach tieu chuan chuan keo dan ron groutex gecko kinh'.split(' ');
var TU_BIET = null;
function tuBiet() {
  if (TU_BIET) return TU_BIET;
  TU_BIET = {};
  TU_KHOA.forEach(function (w) { TU_BIET[w] = 2; });
  HOI_DAP.forEach(function (h) { [h.hoi, h.dap].concat(h.tu || []).forEach(function (t) { bo(t).split(' ').forEach(function (w) { if (w && !/\d/.test(w)) TU_BIET[w] = TU_BIET[w] || 1; }); }); (h.tu || []).forEach(function (t) { bo(t).split(' ').forEach(function (w) { if (w.length >= 3) TU_BIET[w] = 2; }); }); });
  return TU_BIET;
}
function kc2(a, b) { // khoảng cách gõ: thêm, bớt, sai, đảo 2 chữ cạnh nhau
  var d = [], i, j;
  for (i = 0; i <= a.length; i++) { d[i] = [i]; }
  for (j = 1; j <= b.length; j++) d[0][j] = j;
  for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
// Chữ không dấu nhưng đúng là một tiếng Việt (hong, thanh...) thì giữ, chỉ sửa chữ gõ lộn (hnag, tein, thogn)
var VAN = /^(a|e|i|o|u|y|ai|ao|au|ay|eo|eu|ia|ie|iu|oa|oe|oi|oo|ua|ue|ui|uo|uu|uy|ye|ieu|yeu|oai|oay|oeo|uay|uoi|uya|uye|uou|uyu|uyen|ươu)$/;
function laTieng(w) { var m = w.match(/^(ngh|ng|nh|ch|gh|gi|kh|ph|th|tr|qu|[bcdghklmnpqrstvx])?([aeiouy]+)(ng|nh|ch|[cmnpt])?$/); return !!m && VAN.test(m[2]) && !(m[3] && /^(ai|ao|au|ay|eo|eu|iu|oi|ui|uu|ia|ieu|yeu|oai|oay|oeo|uay|uoi|uou|uyu)$/.test(m[2])); }
function suaGo(cau) {
  var biet = tuBiet();
  var w = String(cau).trim().split(/\s+/).map(function (t) {
    var b = bo(t);
    if (!b) return t;
    if (TAT.hasOwnProperty(b) && !/[\u00C0-\u1EF9]/i.test(t.replace(/đ/gi, ''))) return TAT[b];
    // mã gõ liền mà sai: 4080snwo001 → tách ra để khopTen sửa
    var m = b.match(/^(\d{3,6})([a-z]{3,})(\d{1,3})?$/);
    if (KH_MA[b] || SALE_MA[b]) return t;
    if (m && !dsGach().some(function (g) { return g.ma.replace(/-.*$/, '').toLowerCase() === b; })) { return m[1] + ' ' + m[2] + (m[3] ? ' ' + m[3] : ''); }
    var m2 = b.match(/^([a-z]{4,})(\d{3})$/); if (m2) return m2[1] + ' ' + m2[2]; // alpah001 → alpah 001
    if (/\d/.test(b) || b.length < 4 || biet[b] || KH_TEN[b] || b.indexOf(' ') >= 0 || (laTieng(b) && !/[a-z]{9,}/.test(b))) return t;
    var tot = null, kc = b.length >= 7 ? 2 : 1;
    Object.keys(biet).forEach(function (x) { if (biet[x] < 2 || Math.abs(x.length - b.length) > kc) return; var k = kc2(b, x); if (k <= kc && (!tot || k < tot.k)) tot = { x: x, k: k }; });
    if (tot) return tot.x;
    return t;
  });
  return khopTen(w.join(' '));
}
// ===== Giọng nói: hỏi bằng micro (nhận tiếng Việt của trình duyệt) và bé đọc câu trả lời (giọng tiếng Việt có sẵn trong máy). =====
// Hỏi bằng giọng nói thì bé tự đọc câu trả lời; gõ chữ thì chỉ đọc khi bật loa 🔊 ở đầu khung. Máy không hỗ trợ thì ẩn nút.
function Giong(k, o, hoi) {
  var mic = k.querySelector('#tl-mic'), loa = k.querySelector('#tl-loa'), tts = window.speechSynthesis, Nhan = window.SpeechRecognition || window.webkitSpeechRecognition;
  var bat = localStorage.getItem('pg_tl_doc') === '1', lanNay = false, viet = null, nghe = null;
  // Giọng bé: ưu tiên giọng nữ tiếng Việt (Google, HoaiMy, Linh), tránh giọng nam (An, NamMinh)
  function diem(x) { return /hoaimy.*(natural|online)/i.test(x.name) ? 3 : /hoaimy|linh|google/i.test(x.name) ? 2 : /\ban\b|namminh|male/i.test(x.name) ? 0 : 1; }
  function chonGiong() { var v = tts && tts.getVoices() || []; viet = v.filter(function (x) { return /^vi/i.test(String(x.lang).replace('_', '-')); }).sort(function (a, b) { return diem(b) - diem(a); })[0] || null; }
  loa.hidden = !tts; // máy chưa báo giọng tiếng Việt vẫn thử đọc bằng lang vi-VN
  if (tts) { chonGiong(); if (tts.addEventListener) tts.addEventListener('voiceschanged', chonGiong); else tts.onvoiceschanged = chonGiong; }
  function veLoa() { loa.classList.toggle('bat', bat); loa.textContent = bat ? '🔊' : '🔈'; loa.setAttribute('aria-pressed', bat); }
  veLoa();
  loa.onclick = function () { bat = !bat; localStorage.setItem('pg_tl_doc', bat ? '1' : '0'); veLoa(); im(); if (bat) moi(); };
  var am = null;
  function im() { if (tts) tts.cancel(); if (am) { am.dung = true; am.pause(); am = null; } }
  // Câu Yến thu sẵn (giong-yen/*.wav, Yến 27/12/2026). Tên có dấu + thì phát xong đọc tiếp chữ bằng giọng máy.
  // Không phát được (mất mạng, máy chặn) thì đọc chữ bằng giọng máy như cũ. Câu đến sau thì chờ phát xong mới đọc.
  // Câu Yến thu đã duyệt (27/12/2026). Câu chưa có tên ở đây thì đọc giọng máy.
  // Yến 27/12: bỏ hết giọng thu, mọi câu đọc giọng máy cho đồng nhất.
  var GIONG_YEN = {};
  function phat(ten, t) {
    if (!(bat || lanNay)) return;
    if (!GIONG_YEN[ten.replace(/\+$/, '')]) { if (t) doc(t); return; }
    var tiep = /\+$/.test(ten), a; ten = ten.replace(/\+$/, ''); im();
    try { a = new Audio('giong-yen/' + ten + '.wav'); } catch (e) { doc(t); return; }
    am = a; a.cho = [];
    var xong = false, sau = function () { if (xong || a.dung) return; xong = true; if (am === a) am = null; if (tiep) doc(t); a.cho.forEach(function (f) { f(); }); };
    var loi = function () { tiep = true; sau(); };
    a.onended = sau; a.onerror = loi;
    var p = a.play(); if (p && p.catch) p.catch(loi);
  }
  var ds = k.querySelector('#tl-ds'), daBao = false;
  function bao(t) { if (daBao) return; daBao = true; var p = document.createElement('div'); p.className = 'tl-tin tl-bot'; p.textContent = xung(t); ds.appendChild(p); ds.scrollTop = ds.scrollHeight; }
  // Viết lại cho dễ nghe: đơn vị đọc thành chữ, bỏ ký hiệu; câu dài chỉ đọc phần đầu.
  // Đọc tên mã gạch và nhà máy cho đúng (Yến 26/12/2026). Chữ trên màn hình giữ nguyên, chỉ đổi lúc đọc.
  // Tên bộ sưu tập có dấu lấy theo dongtamshop.com; tên viết theo cách đọc (Datanla, Pongour, Fansipan).
  var TEN_DOC = { BANYAN: 'Ban-y-an', BINHTHUAN: 'Bình Thuận', DATANLA: 'Đa Tan La', DONGVAN: 'Đồng Văn', FANSIPAN: 'Phan Xi Păng', HAIVAN: 'Hải Vân',
    HOABINH: 'Hòa Bình', HOANGLIENSON: 'Hoàng Liên Sơn', HONKHOAI: 'Hòn Khoai', LANGBIANG: 'Lang Biang', LYSON: 'Lý Sơn', PHUQUY: 'Phú Quý',
    PONGOUR: 'Pông Gua', SAPA: 'Sa Pa', THIENTHACH: 'Thiên Thạch', THUTHIEM: 'Thủ Thiêm', TRANGAN: 'Tràng An', TRUONGSON: 'Trường Sơn',
    VAMCODONG: 'Vàm Cỏ Đông', VAMCOTAY: 'Vàm Cỏ Tây', YALY: 'Ya Ly', HOANGSA: 'Hoàng Sa', TAMDAO: 'Tam Đảo', THACHDONG: 'Thạch Động',
    TIENSA: 'Tiên Sa', TRUONGTHACH: 'Trường Thạch',
    HOAMY: 'Hoa Mỹ', NAPOLEON: 'Na pô lê ông', BINHAN: 'Bình An', DAM: 'dự án M' }; // ba tên cuối Yến chốt 26/12/2026
  function docKho(t) {
    return t.replace(/\b(?:nhà máy\s+|NM\s+)?(?:Dota|DOTA|Đô Ta)(?:\s*\(TG04\))?/g, 'nhà máy Đô Ta').replace(/\b(?:nhà máy\s+|NM\s+)?BMP(?:\s*\(TG03\))?/g, 'nhà máy B M P')
      .replace(/(?:nhà máy\s+|NM\s+|MN\s+)?Miền Trung(?:\s*\(TG02\))?/g, 'nhà máy Miền Trung').replace(/(?:nhà máy\s+)?ĐTMT\b/g, 'nhà máy Miền Trung')
      .replace(/\s*\(TG05\)/g, '').replace(/\bTG04\b/g, 'nhà máy Đô Ta').replace(/\bTG03\b/g, 'nhà máy B M P').replace(/\bTG02\b/g, 'nhà máy Miền Trung')
      .replace(/nhà máy\s+nhà máy/g, 'nhà máy');
  }
  function docCo(c) { // 3060 -> 30 60, 60120 -> 60 120, 100100 -> 100 100
    var n = c.length, i = n === 4 ? 2 : n === 6 ? 3 : n === 5 ? (c[0] === '1' ? 3 : 2) : 0;
    return i ? c.slice(0, i) + ' ' + c.slice(i) : c;
  }
  function docMa(t) {
    return t.replace(/\b(?:DTD)?(\d{3,6})([A-Za-z]{2,})(\d{2,3})(?:-[A-Za-z0-9]+\+?)*\+?/g, function (m, co, ten, so) {
      var T = ten.toUpperCase(), goi = TEN_DOC[T] || (!/[AEIOUY]/.test(T) || /^(MNDA|CLG|DTD)$/.test(T) ? T.split('').join(' ') : T.charAt(0) + T.slice(1).toLowerCase());
      return docCo(co) + ' ' + goi + ' ' + so.split('').join(' ');
    });
  }
  // Đọc gọn câu tồn kho (Yến 26/12/2026): mã, số thùng, lô (chữ số thứ 2-3), tại nhà máy / kho. Bỏ tổng, mã kho, ngoặc; danh sách dài đọc 3 dòng đầu.
  var KHO_DOC = /(tại|•|,)\s+(Cần Thơ|Long An|Đồng Tháp|Tân Kiên|Bình Dương|Đồng Nai|Quảng Nam|Bình Định|Nha Trang|Daklak)(?=[\s,.:]|$)/g;
  function gonDoc(t) {
    if (/^(Đọc bảng tồn kho lúc|Hỏi riêng một mã)/.test(t)) return '';
    t = t.replace(/\s*\((tổng|khoảng|có lô từ)[^)]*\)/g, '').replace(/\.?\s*Lô ưu tiên của từng mã:/g, ':').replace(/\s*·\s*(điều chuyển[^,\n]*|đi tàu theo lịch|\d+ ngày)/g, '')
      .replace(/\blô (\d)(\d\d)\d{4,}/g, 'lô $2').replace(/\s*·?\s*lô \(trống\)/g, '').replace(/(^|[\s•])\d{4}(?:-TG\d\d)?\s+(?=[A-ZĐ])/gm, '$1')
      .replace(/ · /g, ', ').replace(/^• ([^:\n]+): /gm, '• $1, ').replace(/ tại /g, ', tại ').replace(KHO_DOC, '$1 kho $2').replace(/^… còn.*$/gm, '');
    var n = 0, ra = [];
    t.split('\n').forEach(function (d) { if (/^\s*•/.test(d)) { n++; if (n === 4) ra.push('Còn các mã khác bạn xem trên màn hình nha.'); if (n > 3) return; } ra.push(d); });
    return ra.join('\n');
  }
  function deNghe(t) {
    t = docMa(docKho(gonDoc(String(t)))).replace(/đ\/m²/g, ' đồng một mét vuông').replace(/đ\/thùng/g, ' đồng một thùng').replace(/m²/g, ' mét vuông').replace(/(\d)\s*[×x]\s*(\d)/g, '$1 nhân $2')
      .replace(/(\d+)\s*%/g, '$1 phần trăm').replace(/[•·→|*#]/g, ', ').replace(/\(\s*/g, ', ').replace(/\s*\)/g, ', ').replace(/https?:\/\/\S+/g, '');
    var dong = t.split(/\n+/).map(function (d) { return d.replace(/\s*,\s*(,\s*)+/g, ', ').replace(/^[\s,.:]+|[\s,:]+$/g, ''); }).filter(Boolean), ra = '';
    for (var i = 0; i < dong.length; i++) { if (ra.length + dong[i].length > 320 && ra) { ra += '. Chi tiết mình để trên màn hình nha.'; break; } ra += (ra ? '. ' : '') + dong[i]; }
    ra = ra.replace(/\s*,\s*(,\s*)+/g, ', ').replace(/\s+/g, ' ').replace(/nhé(?=[\s.!?,]|$)/g, 'nha');
    return !ra || /^(dạ|chào|xin chào)(?=[\s,.!]|$)/i.test(ra) ? ra : 'Dạ, ' + ra; // lời kiểu con gái miền Tây: mở đầu "Dạ", cuối câu "nha"
  }
  // Android cắt câu dài và hay kẹt hàng đợi: chia từng đoạn ngắn, gọi resume trước khi đọc. Không đọc được thì báo một lần cách cài giọng.
  var daNoi = false;
  function doc(t) {
    if (!(bat || lanNay)) return;
    if (am) { am.cho.push(function () { doc(t); }); return; }
    if (!tts) { bao('Máy này chưa cho trang web đọc thành tiếng. Bạn mở app bằng Chrome (Android) hoặc Safari (iPhone) để nghe bé nói nhé.'); return; }
    var c = deNghe(t); if (!c) return;
    var doan = c.match(/[^.!?]+[.!?]*/g) || [c], gom = [], d = '';
    doan.forEach(function (x) { if (d && (d + x).length > 180) { gom.push(d); d = x; } else d += x; }); if (d) gom.push(d);
    try { tts.resume(); } catch (e) {}
    gom.forEach(function (x) {
      var u = new SpeechSynthesisUtterance(x.trim()); u.lang = viet ? viet.lang : 'vi-VN'; if (viet) u.voice = viet; u.rate = 0.95; u.pitch = 1.2; // chậm rãi, cao vừa cho ngọt (giọng cao quá nghe chói, Yến 26/12/2026)
      u.onstart = function () { daNoi = true; };
      tts.speak(u);
    });
    if (!daNoi) setTimeout(function () { if (!daNoi && !tts.speaking) bao('Bé chưa nói được trên máy này vì máy chưa có giọng đọc tiếng Việt. Android: Cài đặt → Quản lý chung → Chuyển văn bản thành giọng nói → chọn Google, tải tiếng Việt. iPhone: Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → Tiếng Việt, tải giọng Linh. Xong mở lại app.'); }, 3000);
  }
  // Giọng nói hay nhận sai số: "sáu không sáu không", "sáu mươi sáu mươi", "60 x 60" đều đổi thành 6060; "một trăm nhân một trăm" thành 1 mét.
  var SO = { khong: 0, mot: 1, hai: 2, ba: 3, bon: 4, tu: 4, nam: 5, lam: 5, sau: 6, bay: 7, tam: 8, chin: 9 };
  function laSo(w) { return /^\d+$/.test(w) || w in SO || w === 'muoi' || w === 'tram'; }
  function docSo(ds) { // ds: các từ số liền nhau -> danh sách số
    var ra = [], i = 0, cu = null;
    while (i < ds.length) {
      var w = ds[i];
      if (/^\d+$/.test(w)) { ra.push(w); i++; continue; }
      if (w === 'muoi') { var y = SO[ds[i + 1]]; ra.push(10 + (y > 0 ? y : 0)); i += y > 0 ? 2 : 1; continue; }
      var x = SO[w];
      if (ds[i + 1] === 'muoi') { var z = SO[ds[i + 2]]; ra.push(x * 10 + (z > 0 && ds[i + 3] !== 'muoi' ? z : 0)); i += z > 0 && ds[i + 3] !== 'muoi' ? 3 : 2; continue; }
      if (ds[i + 1] === 'tram') { ra.push(x * 100); i += 2; continue; }
      ra.push(x); i++;
    }
    // các chữ số đơn liền nhau ghép thành một số: 6 0 6 0 -> 6060
    var gop = [];
    ra.forEach(function (n) { var v = String(n), t = gop[gop.length - 1]; if (v.length === 1 && t && t.don) { t.s += v; } else gop.push({ s: v, don: v.length === 1 }); });
    return gop.map(function (g) { return g.s; });
  }
  function chuanNoi(t) {
    var w = String(t).trim().split(/\s+/), k = w.map(function (x) { return bo(x); }), ra = [], i = 0;
    while (i < w.length) {
      if (!laSo(k[i]) || (!/^\d+$/.test(k[i]) && !laSo(k[i + 1] || '') && !/^(x|nhan|tren)$/.test(k[i + 1] || ''))) { ra.push(w[i]); i++; continue; }
      var j = i, ds = [];
      while (j < w.length && (laSo(k[j]) || (/^(x|nhan|tren)$/.test(k[j]) && laSo(k[j + 1] || '') && ds.length))) { if (laSo(k[j])) ds.push(k[j]); j++; }
      var so = docSo(ds), s = so.join('');
      if (so.length === 2 && so[0].length === 2 && so[1].length === 2) s = so[0] + so[1];
      if (so.length === 2 && so[0] === '100' && so[1] === '100' || s === '100100' || s === '10001000') s = '100';
      if (s === '1' && /^(met|m)$/.test(k[j] || '')) s = '1';
      ra.push(s); i = j;
    }
    // "4080 fame 005" -> 4080FAME005
    return khopTen(ra.join(' ').replace(/\s+/g, ' ').trim()).replace(/\b(\d{3,6}) ?([a-zA-Z]{2,12}) ?(\d{3})\b/g, function (m, a, b, c) { return (a + b + c).toUpperCase(); });
  }
  function diemCau(c) { var b = bo(c), d = 0; if (/\b\d{4,6}\b|\b\d{3,6}[a-z]{2,}/.test(b)) d += 2; if (tim(c)) d += 1; try { if (doanCo(c).length) d += 1; } catch (e) {} return d; }
  if (Nhan) {
    mic.hidden = false;
    mic.onclick = function () {
      if (nghe) { nghe.stop(); return; }
      im(); moi();
      var r = nghe = new Nhan(), cuoi = '';
      r.lang = 'vi-VN'; r.interimResults = true; r.maxAlternatives = 5; r.continuous = false;
      mic.classList.add('nghe'); o.placeholder = 'Mình đang nghe, bạn nói đi...';
      // Câu cuối: trong các cách nghe máy đưa ra, chọn câu có mã/cỡ gạch hoặc khớp câu hỏi có sẵn.
      r.onresult = function (e) {
        var t = '';
        for (var i = 0; i < e.results.length; i++) {
          var kq = e.results[i], tot = chuanNoi(kq[0].transcript), dt = diemCau(tot);
          if (kq.isFinal) for (var a = 1; a < kq.length; a++) { var c = chuanNoi(kq[a].transcript), dc = diemCau(c); if (dc > dt) { tot = c; dt = dc; } }
          t += (t ? ' ' : '') + tot;
        }
        o.value = t; cuoi = t;
      };
      r.onerror = function (e) {
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') alert('Bạn cho phép app dùng micro (trong cài đặt trình duyệt hoặc điện thoại) để hỏi bằng giọng nói nhé.');
        else if (e.error === 'network') alert('Hỏi bằng giọng nói cần có mạng. Bạn kiểm tra mạng rồi thử lại nhé.');
      };
      r.onend = function () {
        nghe = null; mic.classList.remove('nghe'); o.placeholder = 'Ví dụ: hao hụt bao nhiêu?';
        var c = cuoi.trim(); if (!c) return;
        o.value = ''; lanNay = true; hoi(c);
      };
      try { r.start(); } catch (e) { nghe = null; mic.classList.remove('nghe'); }
    };
  }
  return { doc: doc, phat: phat, im: im, go: function () { lanNay = false; im(); } };
}
// Lúc đang phối (chạm, kéo, cuộn, gõ) bé đứng yên, 20 giây không thao tác mới múa lại. Bé múa và nhảy lên xuống tại chỗ (không nhảy ngang để khỏi che màn hình), thỉnh thoảng vẫy và mời hỏi.
// Tạo báo giá xong (bao-gia.js phát 'pg-bao-gia-xong'): bé hiện lên trên cả màn báo giá, chúc chốt đơn. Mỗi báo giá chúc 1 lần.
var DA_CHUC = {};
function beNoi(chu, ms) {
  var cu = document.getElementById('tl-chuc'); if (cu) cu.remove();
  var c = document.createElement('div'); c.id = 'tl-chuc'; c.setAttribute('role', 'status');
  c.innerHTML = '<div class="tl-loi"></div><img src="tro-ly.webp" alt="">'; c.firstChild.textContent = chu;
  document.body.appendChild(c);
  var nut = document.getElementById('tl-nut'); if (nut) nut.style.visibility = 'hidden'; // không để 2 bé chồng lên nhau
  var tat = function () { if (c.classList.contains('di')) return; c.classList.add('di'); setTimeout(function () { c.remove(); if (nut && !document.getElementById('tl-chuc')) nut.style.visibility = ''; }, 400); };
  c.onclick = tat; setTimeout(tat, ms || 6000);
}
addEventListener('pg-bao-gia-xong', function (e) {
  var so = e.detail && e.detail.so || ''; if (so && DA_CHUC[so]) return; DA_CHUC[so] = 1;
  beNoi('Chúc bạn chốt đơn thành công, cố lên! 💪');
});
// Câu chào cuối Yến dặn 23/12/2026: nói khi khách cảm ơn/chào, hoặc khi đóng khung chat sau khi đã hỏi
var CHAO_CUOI = 'Mình rất vui khi được trợ giúp bạn, chúc bạn một ngày thật may mắn <3';
function laChaoCuoi(cau) { var c = bo(cau); return c.split(' ').length <= 8 && /\b(cam on|camon|thank|thanks|thanku|tks|tam biet|bye|bai bai|pp|ok roi|okela|xong roi|het roi|vay thoi|duoc roi)\b/.test(c); }
function nhun(nut, k) {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var lan = 0;
  function lop(c, ms) { nut.classList.remove(c); void nut.offsetWidth; nut.classList.add(c); setTimeout(function () { nut.classList.remove(c); }, ms); }
  var yen = false, cuoi = 0, hen = 0;
  function dangXem() { return !!document.querySelector('dialog[open],#x360:not([hidden]),#hop-link'); }
  function dungYen() {
    cuoi = Date.now();
    if (yen) return;
    yen = true;
    var g = getComputedStyle(hinh).transform;
    // Đang trên không thì đáp nhẹ xuống.
    nut.classList.remove('nhay', 'vay', 'noi'); nut.classList.add('yen');
    if (g && g !== 'none' && hinh.animate) hinh.animate([{ transform: g }, { transform: 'none' }], { duration: 220, easing: 'ease-out' });
    clearTimeout(hen); hen = setTimeout(thucDay, 20000);
  }
  function thucDay() {
    var con = 20000 - (Date.now() - cuoi);
    if (dangXem()) { cuoi = Date.now(); con = 20000; }
    if (con > 0) { hen = setTimeout(thucDay, con); return; }
    yen = false; nut.classList.remove('yen');
  }
  function thaoTac(e) {
    if (e.type === 'pointermove' && !e.buttons) return;
    if (!document.documentElement.classList.contains('da-vao')) return;
    if (e.target instanceof Node && (nut.contains(e.target) || k.contains(e.target))) return;
    dungYen();
  }
  ['pointerdown', 'pointermove', 'touchmove', 'wheel', 'keydown'].forEach(function (t) { window.addEventListener(t, thaoTac, { capture: true, passive: true }); });
  // Đợi bé đáp xuống hết một nhịp múa rồi mới đổi động tác, để không giật giữa chừng.
  var hinh = nut.querySelector('img');
  function dap(f) {
    var xong = false;
    function lam() { if (xong) return; xong = true; hinh.removeEventListener('animationiteration', lam); if (!nut.hidden && !yen) f(); }
    hinh.addEventListener('animationiteration', lam); setTimeout(lam, 2000);
  }
  // Chỉ hiện bong bóng khi chỗ đó không có nút hay ô nào (điện thoại chật, bong bóng nằm trên thanh dưới).
  function moi_(ms) {
    var b = nut.querySelector('.tl-bong').getBoundingClientRect(), i, j, e;
    for (i = 0; i <= 6; i++) for (j = 0; j <= 4; j++) {
      e = document.elementFromPoint(b.left + b.width * i / 6, b.top + b.height * j / 4);
      if (e && !nut.contains(e) && (e.closest('button,a,input,select,textarea,label,summary,[role=tab]') || getComputedStyle(e).cursor === 'pointer')) return;
    }
    lop('noi', ms);
  }
  function buoc() {
    if (!yen && dangXem()) dungYen();
    if (!yen && !document.hidden && !nut.hidden && document.documentElement.classList.contains('da-vao')) {
      lan++;
      if (lan % 3 === 0) dap(function () { lop('vay', 1000); moi_(3200); });
      else dap(function () { nut.style.setProperty('--h', lan % 2 ? 1 : -1); lop('nhay', 1400); });
    }
    setTimeout(buoc, 4000 + Math.random() * 2000);
  }
  // Chào khi vừa vào app (chờ đăng nhập xong nếu chưa).
  (function chao() { setTimeout(function () { if (!document.documentElement.classList.contains('da-vao')) return chao(); if (yen) return; moi_(3600); lop('vay', 1000); }, 1500); })();
  setTimeout(buoc, 6000);
}
// ===== Tồn kho cho màn Báo giá (bao-gia.js): cùng nguồn, cùng thứ tự kho với bé trợ lý =====
// Lấy các dòng kho của nhiều mẫu trong một lượt gọi. Trả { theo: { mã app: [dòng] }, ngay: chữ ngày số liệu }
function khoCua(ds) {
  ds = ds.filter(Boolean); if (!ds.length) return Promise.resolve({ theo: {}, ngay: '' });
  var nhom = []; for (var i = 0; i < ds.length; i += 20) nhom.push(ds.slice(i, i + 20)); // máy chủ nhận tối đa 20 mã mỗi lượt
  return Promise.all(nhom.map(function (n) { return layTon(n.map(function (g) { return String(g.sap || g.ma.replace(/-.*$/, '')); }).sort()); })).then(function (ks) {
    var theo = {}; ds.forEach(function (g) { theo[g.ma] = g.sap || /[A-Z]{2}/i.test(g.ma) ? [] : null; }); // mã chỉ có số (484, 25400): máy chủ không tìm theo tên được
    ks.forEach(function (k) { (k.dong || []).forEach(function (r) {
      if (hang(r) >= 99) return;
      var ten = loai1(r) && tenGon(String(r[3]).split(',')[1]);
      ds.forEach(function (g) { if (theo[g.ma] && (g.sap ? String(g.sap) === String(r[2]) : tenGon(g.ma) === ten)) theo[g.ma].push(r); }); // hai mã trong app có thể cùng là một mã SAP
    }); });
    return { theo: theo, ngay: chuNgaySap(ks[0]) };
  });
}
// So tên khi mã trong app chưa có mã SAP: SAP viết 60120LANGBIANG002FP-H+, app viết 60120LANGBIANG002-FP-H+; gạch bông SAP thêm S ở cuối
function tenGon(m) { return String(m || '').toUpperCase().replace(/\s+/g, '').replace(/-H\+$/, '').replace(/^(G[BK]\d+Q\d+)S$/, '$1').replace(/[^A-Z0-9]/g, ''); }
function loai1(r) { var l = String(r[3]).split(',')[2]; return !l || l.replace(/[\s.]/g, '') === 'AA'; } // giá báo là giá loại 1, không tính hàng loại D
// So một mẫu với số m² khách cần. tt: du (1 lô đủ), ghep (phải ghép lô), rai (đủ nhưng nằm nhiều kho), thieu, het, le (chưa nhập m², chỉ còn lô lẻ), con (chưa nhập m²), ro (không quy đổi được), la (không tra được)
function xetKho(g, dong, m2) {
  if (!dong) return { tt: 'la' };
  if (!dong.length) return { tt: 'het' };
  var dv = dong[0][6], ds = dong.filter(function (r) { return r[6] === dv; }).sort(sxLo), v1 = g.rong * g.dai / 1e6, mt = /^m2$/i.test(dv) ? 1 : dv === 'VIE' ? v1 : dv === 'TH' && g.vien ? g.vien * v1 : 0;
  var k = { m2: mt ? tongLo(ds) * mt : 0, sl: tongLo(ds), dv: donVi(dv) }, viet = function (r) { return { kho: tenKho(r).replace(/^\S+ /, ''), tg: tgKho(r).replace(/^ · /, ''), lo: r[5] || '(trống)', m2: mt ? r[7] * mt : 0, sl: r[7] }; };
  if (!mt) { k.tt = 'ro'; return k; }
  if (!(m2 > 0)) { var ng = dv === 'VIE' ? CON_HANG * (g.vien || 1) : CON_HANG; k.tt = ds.some(function (r) { return r[7] >= ng; }) ? 'con' : 'le'; return k; }
  var can = mt === 1 ? m2 : Math.ceil(m2 / mt - 1e-6), lo = chonLo(ds, can);
  if (lo) { k.tt = lo.length === 1 ? 'du' : 'ghep'; k.lo = lo.map(viet); } else { k.tt = k.sl >= can ? 'rai' : 'thieu'; k.thieu = Math.max(0, (can - k.sl) * mt); }
  return k;
}
// Đợt nhập kho dự kiến của một mẫu, câu ngắn cho dòng báo giá
function lichNhap(g) {
  return layKH().then(function (kh) { return dongKH(kh, [g.ma]).map(function (r) {
    var n = ngayKH(r[4]), f = function (x) { return ('0' + x.getDate()).slice(-2) + '/' + ('0' + (x.getMonth() + 1)).slice(-2); }, sl = soKH(r[3]);
    return (n.length > 1 ? f(n[0]) + ' đến ' + f(n[1]) : n.length ? f(n[0]) : r[4]) + (sl ? ' (' + so(sl) + ' thùng)' : '');
  }); });
}
window.TroLy = { kho: { cua: khoCua, xet: xetKho, nhap: lichNhap }, soZalo: function () { var n = nvTk(); return n && n.so; }, tim: tim, HOI_DAP: HOI_DAP, khopTen: khopTen, suaGo: suaGo };
if (document.body) dung(); else document.addEventListener('DOMContentLoaded', dung);
})();
