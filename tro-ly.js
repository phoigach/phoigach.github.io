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
function lienHe() { var n = nvTk(); return n ? 'nhắn Zalo ' + n.so + (n.ten ? ' (' + n.ten + ')' : '') : 'liên hệ nhân viên tư vấn đã cấp tài khoản cho bạn'; }
var HOI_DAP = [
  { id: 1, hoi: 'Bắt đầu phối gạch thế nào?', tu: ['bat dau', 'cach phoi', 'phoi gach', 'huong dan', 'su dung', 'dung app', 'lam sao', 'cach dung'],
    dap: 'Bạn làm 3 bước ở mục Phối gạch:\n1. Chọn mã gạch (nên chọn mã có ảnh thực tế).\n2. Chọn phong cách thiết kế, hoặc bỏ qua.\n3. Chọn không gian: phòng khách, phòng ngủ, bếp, phòng tắm hay mặt tiền & sân vườn.\nSau đó chạm vào nền hoặc tường trên hình phòng để đổi gạch cho chỗ đó.', lien: [2, 3, 5] },
  { id: 2, hoi: 'Đổi gạch nền, gạch tường thế nào?', tu: ['doi gach', 'gach nen', 'gach tuong', 'thay gach', 'cham', 'chon vung', 'op tuong', 'lat nen', 'vien', 'chi'],
    dap: 'Chạm thẳng vào nền hoặc tường trên hình phòng, app sẽ chọn vùng đó. Rồi bấm một mã gạch trong danh sách là vùng đó đổi theo ngay.\nPhần "Bộ gạch bạn đã chọn" ghi lại mã của từng vùng.', lien: [3, 6, 8] },
  { id: 3, hoi: 'Có những kiểu lát nào? Đổi màu ron ở đâu?', tu: ['kieu lat', 'xuong ca', 'so le', 'cheo', 'lat thang', 'ron', 'mau ron', 'mach', 'cach lat'],
    dap: 'Bấm "Kiểu lát & màu ron" ngay dưới danh sách gạch. App có 5 kiểu: Thẳng, So le 1/2, So le 1/3, Chéo 45° và Xương cá, cùng nhiều màu ron để thử.\nKiểu lát càng cầu kỳ thì hao hụt càng nhiều, app tự cộng vào khi tính tiền.', lien: [11, 10] },
  { id: 4, hoi: 'Xem phòng xoay 360° thế nào?', tu: ['360', 'xoay', '3d', 'toan canh', 'quay', 'goc nhin', 'xem phong'],
    dap: 'Trên khung hình phòng, bấm nút 360°. Kéo ngón tay (hoặc chuột) để xoay nhìn quanh phòng, dùng hai ngón để phóng to thu nhỏ.\nTrong màn 360° có nút "Gửi link 360°" để gửi cho người khác xem cùng.', lien: [15, 5] },
  { id: 5, hoi: 'Xem ảnh thực tế của mã gạch ở đâu?', tu: ['anh thuc te', 'anh that', 'cong trinh', 'hinh that', 'thuc te'],
    dap: 'Bấm nút "Ảnh thật của từng mã" trên khung hình phòng. Khi chọn gạch, bạn bật ô "Có ảnh thực tế" để chỉ hiện những mã đã có ảnh công trình thật.', lien: [17, 1] },
  { id: 6, hoi: 'Có những phòng nào để phối?', tu: ['phong khach', 'phong ngu', 'phong bep', 'bep', 'phong tam', 'nha tam', 've sinh', 'wc', 'khong gian', 'doi phong', 'mat tien', 'san vuon', 'san', 'loi di'],
    dap: 'App có phòng khách, phòng ngủ, phòng bếp, phòng tắm và Mặt tiền & sân vườn (sân trước nhà, lối đi, tường mặt tiền). Chọn ở bước 3 "Chọn không gian", hoặc bấm mũi tên hai bên hình phòng để chuyển.\nMặt tiền & sân vườn tải thêm một phần riêng ở lần đầu bấm, chờ vài giây nhé.', lien: [18, 2] },
  { id: 7, hoi: 'Phối theo phong cách có sẵn được không?', tu: ['phong cach', 'thu vien', 'mau co san', 'indochine', 'scandinavian', 'luxury', 'modern', 'tan co dien', 'bo phoi goi y', 'goi y'],
    dap: 'Được. Vào mục Thư viện, chọn phòng rồi chọn phong cách (Modern, Scandinavian, Indochine, Luxury, Tân cổ điển...), bấm "Phối gạch theo mẫu này" là app mở ngay bộ gạch đó.\nỞ mục Phối gạch cũng có phần "Bộ phối gợi ý" để thử nhanh.', lien: [1, 18] },
  { id: 8, hoi: 'Tìm một mã gạch cụ thể thế nào?', tu: ['tim ma', 'tim gach', 'ma gach', 'tra ma', 'kiem ma', 'san pham', 'tim nhanh'],
    dap: 'Vào mục Sản phẩm hoặc dùng ô "Tìm nhanh mã gạch", gõ mã (ví dụ vài số đầu của mã) là ra. Bấm "Xem thêm mẫu" để mở thêm danh sách gạch.', lien: [2, 5] },
  { id: 9, hoi: 'Giá gạch trong app là giá gì?', tu: ['gia', 'bao nhieu tien', 'gia ban', 'niem yet', 'chiet khau', 'giam gia', 're', 'mac'],
    dap: 'Giá trong app là giá bán lẻ niêm yết trên mỗi m², để tham khảo. Giá thực tế khi mua (chiết khấu, khuyến mãi, phí vận chuyển) bạn {lh} để được báo chính xác.\nMã ghi "Liên hệ" là mã chưa có giá niêm yết.', lien: [10, 16] },
  { id: 10, hoi: 'Tính tiền, tính số m² thế nào?', tu: ['tinh tien', 'chi phi', 'tam tinh', 'du toan', 'dien tich', 'm2', 'met vuong', 'tong tien', 'tinh chi phi'],
    dap: 'Mục "Tạm tính" và "Tính chi phí chi tiết" tự tính theo diện tích phòng mẫu. Bạn sửa lại số m² theo nhà mình ở ô số của từng vùng, tổng tiền đổi theo.\nTiền = m² cần mua (đã cộng hao hụt) × giá niêm yết/m². Bảng chi tiết có thêm số viên và số thùng để tham khảo khi đặt hàng.', lien: [11, 9, 12] },
  { id: 11, hoi: 'Hao hụt tính bao nhiêu %?', tu: ['hao hut', 'du', 'mua du', 'cong them', 'phan tram', 'du phong'],
    dap: 'App tự cộng hao hụt theo kiểu lát:\n• Thẳng: 5%\n• So le 1/2, So le 1/3: 7%\n• Chéo 45°: 10%\n• Xương cá: 12%\nĐây là mức tham khảo, thợ lát có thể khuyên mua dư thêm tuỳ mặt bằng nhà bạn.', lien: [10, 3] },
  { id: 12, hoi: 'Cần bao nhiêu viên, bao nhiêu thùng?', tu: ['so vien', 'bao nhieu vien', 'thung', 'hop', 'so luong', 'dat hang'],
    dap: 'Bấm "Tính chi phí chi tiết". Mỗi vùng có số viên và số thùng ước tính (đã cộng hao hụt). Sửa diện tích theo nhà mình là số viên, số thùng đổi theo.', lien: [10, 11] },
  { id: 13, hoi: 'Lưu bộ phối để xem lại thế nào?', tu: ['luu', 'bo suu tap', 'yeu thich', 'luu mau', 'xem lai', 'tim lai', 'trai tim'],
    dap: 'Bấm "Lưu bộ sưu tập" (hoặc "Lưu mẫu") để giữ cả bộ phối, xem lại ở phần "Bộ sưu tập của bạn". Bấm hình trái tim trên mã gạch để đưa vào mục Yêu thích.\nBộ sưu tập lưu ngay trên máy bạn đang dùng, đổi máy khác sẽ không thấy.', lien: [14, 15] },
  { id: 14, hoi: 'Tải ảnh phối về máy thế nào?', tu: ['tai anh', 'luu anh', 'tai xuong', 'chup', 'hinh anh', 'download'],
    dap: 'Bấm "Tải ảnh xuống" (hoặc "Tải ảnh") ở phần bộ phối. Ảnh lưu vào máy, kèm danh sách mã gạch đã chọn.', lien: [15, 13] },
  { id: 15, hoi: 'Gửi bộ phối qua Zalo thế nào?', tu: ['zalo', 'gui', 'chia se', 'share', 'gui link', 'tu van', 'gui cho'],
    dap: '• Muốn được tư vấn: bấm "Gửi Zalo tư vấn". App lưu ảnh phối và chép sẵn nội dung, Zalo mở ra thì bạn dán vào khung chat, đính kèm ảnh rồi gửi.\n• Gửi cho người nhà, bạn bè: bấm "Chia sẻ Zalo", chọn người nhận rồi làm tương tự.\n• Gửi phòng xoay 360°: mở 360° rồi bấm "Gửi link 360°".', lien: [16, 4] },
  { id: 16, hoi: 'Mua gạch, liên hệ tư vấn ở đâu?', tu: ['mua', 'lien he', 'dai ly', 'cua hang', 'dia chi', 'so dien thoai', 'sdt', 'goi', 'tu van', 'giao hang', 'van chuyen', 'xem mau'],
    dap: 'Bạn {lh} để được tư vấn, báo giá và đặt hàng. Nên gửi kèm bộ phối (nút "Gửi Zalo tư vấn") để bên mình xem đúng mã bạn chọn.', zalo: 1, lien: [15, 9] },
  { id: 17, hoi: 'Màu trên màn hình có giống gạch thật không?', tu: ['mau', 'giong that', 'khac that', 'sai mau', 'chinh xac', 'mau thuc'],
    dap: 'Màu trên màn hình có thể khác gạch thật một chút, tuỳ độ sáng và loại màn hình. Bạn xem thêm "Ảnh thật của từng mã", và tốt nhất là xem mẫu gạch thật tại đại lý trước khi mua.', lien: [5, 16] },
  { id: 18, hoi: 'Gạch nào hợp phòng tắm, sân vườn?', tu: ['chong tron', 'chong truot', 'tron', 'phong tam', 'nha tam', 'san vuon', 'ngoai troi', 'hop', 'nen chon', 'loai gach'],
    dap: 'App đã lọc sẵn cho an toàn:\n• Nền phòng tắm: chỉ gợi ý gạch men mờ hoặc chống trượt, không dùng men bóng.\n• Sân vườn, lối đi: gạch chống trượt hoặc gạch dành cho sân.\n• Tường: gạch ốp tường, không đưa gạch chỉ dùng để lát nền lên tường.\nCần tư vấn kỹ hơn, bạn {lh}.', lien: [6, 16] },
  { id: 19, hoi: 'Cài app vào điện thoại thế nào?', tu: ['cai app', 'cai dat', 'tai app', 'man hinh chinh', 'iphone', 'android', 'dien thoai', 'may tinh', 'icon'],
    dap: '• Android (Chrome): bấm dấu ba chấm, chọn "Thêm vào màn hình chính".\n• iPhone (Safari): bấm nút Chia sẻ, chọn "Thêm vào MH chính".\n• Máy tính (Chrome, Edge): bấm biểu tượng cài đặt ở cuối thanh địa chỉ.\nHoặc bấm nút "Cài app" trên thanh menu.', lien: [20] },
  { id: 20, hoi: 'Không có mạng có dùng được không?', tu: ['mat mang', 'khong co mang', 'offline', 'wifi', '4g', 'cham', 'load', 'tai lau', 'khong hien'],
    dap: 'Phần lớn app vẫn mở được khi mất mạng, gạch và ảnh đã xem rồi thì máy giữ lại. Ảnh chưa xem lần nào, màn 360° và gửi link thì cần có mạng.\nNếu app chậm hoặc hiện lỗi, bạn tắt hẳn app rồi mở lại để lấy bản mới nhất.', lien: [19] },
  { id: 21, hoi: 'Quên mật khẩu, xin tài khoản thế nào?', tu: ['mat khau', 'quen', 'tai khoan', 'dang nhap', 'dang ky', 'pass', 'doi mat khau', 'dang xuat', 'thoat'],
    dap: 'Tài khoản do quản lý cấp. Quên mật khẩu hoặc muốn xin thêm tài khoản, bạn liên hệ người đã cấp tài khoản cho bạn để được hỗ trợ.', zalo: 1, lien: [16] },
  { id: 22, hoi: 'Lập báo giá cho khách ở đâu?', tu: ['bao gia', 'phieu', 'in', 'pdf', 'lap bao gia'],
    dap: 'Nút "Báo giá" chỉ hiện với tài khoản nhân viên đã được cấp quyền. Nếu bạn là nhân viên mà chưa thấy nút này, nhắn quản lý để được mở quyền.', lien: [10, 21] }
];
var GOI_Y_DAU = [1, 4, 10, 15, 16, 19];
function goiDau() { return THEM.map(function (h) { return h.id; }).concat(GOI_Y_DAU).slice(0, 8); }

function bo(s) { return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
function khoa(h) { h.k = h.tu.map(bo).filter(Boolean).concat(bo(h.hoi).split(' ').filter(function (w) { return w.length > 3; })); }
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
    if (cu) { cu.dap = h.dap; cu.k = cu.k.concat(h.k); if (h.dau) THEM.push(cu); } else { HOI_DAP.unshift(h); if (h.dau) THEM.push(h); }
  });
}
try { nhan(JSON.parse(localStorage.getItem(LUU))); } catch (e) {}
var daNap = false;
function napSheet() {
  if (daNap || !window.CAU_HINH || !CAU_HINH.sheet || !window.fetch) return; daNap = true;
  fetch('https://docs.google.com/spreadsheets/d/' + CAU_HINH.sheet + '/gviz/tq?tqx=out:csv&sheet=HoiDap&t=' + Date.now())
    .then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
      var r = csv(t || '');
      // Chưa có trang HoiDap thì Google trả về trang đầu: chỉ nhận khi cột đầu đúng tiêu đề "Câu hỏi".
      if (!r.length || bo(r[0][0]).indexOf('cau hoi') !== 0) return;
      var ds = r.slice(1).map(function (x) { return x.slice(0, 4); });
      HOI_DAP = HOI_DAP.filter(function (h) { return h.id < 1000; });
      nhan(ds);
      try { localStorage.setItem(LUU, JSON.stringify(ds)); } catch (e) {}
    }).catch(function () {});
}
function tim(cau) {
  var c = ' ' + bo(cau) + ' ', tot = null, max = 0;
  HOI_DAP.forEach(function (h) {
    var d = 0;
    h.k.forEach(function (k) { if (c.indexOf(' ' + k + ' ') >= 0) d += k.split(' ').length * 3 + k.length / 10; else if (k.length > 4 && c.indexOf(k) >= 0) d += 1; });
    if (d > max) { max = d; tot = h; }
  });
  return max >= 3 ? tot : null;
}
// Tra mã gạch: "cho mình hình 4080snow001" -> ảnh viên gạch, kích thước, màu, bề mặt, giá niêm yết (giá theo Sheet như trong app).
function dsGach() { return window.DS_GACH || []; }
function dep(s) { s = String(s || '').replace(/_/g, ' ').toLowerCase(); return s.charAt(0).toUpperCase() + s.slice(1); }
function timMa(cau) {
  var c = bo(cau).toUpperCase(), ds = dsGach(), ra = { ma: [], co: '' }, re = /\b(\d{4,6})( ?)([A-Z]+\d*)?\b/g, k;
  function goc(g) { return g.ma.replace(/-.*$/, ''); }
  while ((k = re.exec(c))) {
    var so = k[1], t = so + (k[3] || ''), hit = [];
    if (k[3]) {
      hit = ds.filter(function (g) { return goc(g) === t; });
      if (!hit.length) hit = ds.filter(function (g) { return g.ma.indexOf(t) === 0; }).slice(0, 6);
    }
    hit.forEach(function (g) { if (ra.ma.indexOf(g) < 0) ra.ma.push(g); });
    if (hit.length) continue;
    if (k[3] && !k[2]) { ra.khong = (ra.khong || []).concat(t); continue; }
    if (!ra.co && ds.some(function (g) { return g.ma.indexOf(so) === 0 && /[A-Z]/.test(g.ma.charAt(so.length)); })) ra.co = so;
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
function tenKho(r) { var i = hang(r); return i < 99 ? (KHO[i].k || '') + ' ' + KHO[i].ten : r[0] + ' ' + (r[1] || '') + (r[4] ? ' (' + r[4] + ')' : ''); }
function tgKho(r) { var i = hang(r); return i < 99 && KHO[i].tg ? ' · ' + KHO[i].tg : ''; }
function so(n) { return (Math.round(n * 100) / 100).toLocaleString('vi-VN'); }
function tenMa(r) { var m = String(r[3]).toUpperCase().match(/\d{4,6}[A-Z]+\d*/); return m ? m[0] : r[3] || r[2]; }
function hoiTon(cau) { return /con hang|ton kho|het hang|con khong|con ko|con bao nhieu|\bton\b|\blo\b|\bkho\b|xem hang|giu hang|co hang/.test(bo(cau)); }
function soCan(cau) { var m = bo(cau).match(/(\d+(?:[.,]\d+)?) ?(m2|met|m )/); return m ? parseFloat(m[1].replace(',', '.')) : 0; }
function layTon(q) {
  var url = window.CAU_HINH && CAU_HINH.tonKho, s = null;
  try { s = JSON.parse(localStorage.getItem('pg_tk')); } catch (e) {}
  if (!url) return Promise.reject(new Error('CHUA_NOI'));
  if (!s || !s.u || !s.h) return Promise.reject(new Error('TAI_KHOAN'));
  return fetch(url, { method: 'POST', body: JSON.stringify({ u: s.u, h: s.h, q: q }) }).then(function (r) { return r.json(); })
    .then(function (k) { if (!k || !k.ok) throw new Error(k && k.loi || 'LOI'); return k; });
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
function vietTon(k, cau, maHoi) {
  var dong = (k.dong || []).filter(function (r) { return hang(r) < 99; }), can = soCan(cau), ra = [];
  if (!dong.length) return ['Hiện không thấy hàng khả dụng cho ' + maHoi.join(', ') + '.'];
  var theoMa = {}, thuTu = [];
  dong.forEach(function (r) { if (!theoMa[r[2]]) { theoMa[r[2]] = []; thuTu.push(r[2]); } theoMa[r[2]].push(r); });
  var sx = function (a, b) { return hang(a) - hang(b) || b[7] - a[7]; };
  if (thuTu.length <= 3) {
    thuTu.forEach(function (m) {
      var ds = theoMa[m].sort(sx), dv = ds[0][6], tong = ds.reduce(function (t, r) { return t + r[7]; }, 0);
      var mt = m2Thung(m, dv), dvc = donVi(dv), sl = mt ? Math.ceil(can / mt - 1e-6) : 0, canChu = so(can) + ' m²' + (mt && mt !== 1 ? ' (' + so(sl) + ' ' + dvc + ')' : '');
      var t = tenMa(ds[0]) + ' · tổng khả dụng ' + so(tong) + ' ' + dvc + (mt && mt !== 1 ? ' (khoảng ' + so(tong * mt) + ' m²)' : '');
      if (can && !mt) t += '\nMã này chưa có số viên/thùng nên mình chưa quy ' + so(can) + ' m² ra ' + dvc + ' được. Các lô hiện có:';
      else if (can) {
        var lo = chonLo(ds, sl);
        t += lo ? (lo.length === 1 ? '\nĐủ ' + canChu + ' trong 1 lô:' : '\nKhông có lô đơn nào đủ ' + canChu + '. Phải ghép ' + lo.length + ' lô cùng kho:') + lo.map(function (r) { return '\n• ' + tenKho(r) + ' · lô ' + (r[5] || '(trống)') + ': ' + so(r[7]) + ' ' + dvc + tgKho(r); }).join('')
          : '\nKhông kho nào đủ ' + canChu + ' trong 3 lô. Các lô lớn nhất:';
        if (lo) { ra.push(t); return; }
      }
      t += ds.slice(0, 6).map(function (r) { return '\n• ' + tenKho(r) + ' · lô ' + (r[5] || '(trống)') + ': ' + so(r[7]) + ' ' + dvc + tgKho(r); }).join('');
      if (ds.length > 6) t += '\n… còn ' + (ds.length - 6) + ' lô khác';
      ra.push(t);
    });
  } else {
    var tom = thuTu.map(function (m) {
      var ds = theoMa[m].sort(sx), r = ds[0];
      return { r: r, h: hang(r), tong: ds.reduce(function (t, x) { return t + x[7]; }, 0) };
    }).sort(function (a, b) { return a.h - b.h || b.tong - a.tong; });
    ra.push('Có ' + tom.length + ' mã còn hàng. Lô ưu tiên của từng mã:\n' + tom.slice(0, 20).map(function (x) {
      return '• ' + tenMa(x.r) + ': ' + so(x.r[7]) + ' ' + donVi(x.r[6]) + ' lô ' + (x.r[5] || '(trống)') + ' tại ' + tenKho(x.r) + tgKho(x.r) + ' (tổng ' + so(x.tong) + ' ' + donVi(x.r[6]) + ')';
    }).join('\n') + (tom.length > 20 ? '\n… còn ' + (tom.length - 20) + ' mã khác' : ''));
    ra.push('Hỏi riêng một mã (ví dụ "4080SNOW001 còn hàng không") để xem từng lô.');
  }
  ra.push('Đọc từ file tồn kho lúc ' + new Date(k.at).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }) + '.');
  return ra;
}
function lay(id) { for (var i = 0; i < HOI_DAP.length; i++) if (HOI_DAP[i].id === id) return HOI_DAP[i]; }

var css = '#tl-nut{position:fixed;right:12px;bottom:calc(100px + env(safe-area-inset-bottom));z-index:45;width:66px;height:66px;border:0;background:none;padding:0;cursor:pointer;transform:translateX(var(--x,0px));transition:transform 1.4s cubic-bezier(.45,0,.55,1);-webkit-tap-highlight-color:transparent}'
  + 'html:not(.da-vao) #tl-nut,html:not(.da-vao) #tl-khung{display:none!important}'
  + '#tl-nut[hidden]{display:none}'
  + '#tl-nut img{display:block;width:100%;height:100%;border-radius:50%;box-shadow:0 8px 24px rgba(0,0,0,.5),0 0 18px rgba(240,217,164,.35);animation:tl-mua 1.8s ease-in-out infinite;transform-origin:50% 100%}'
  + '#tl-nut.nhay img{animation:tl-nhay 1.4s ease-in-out}'
  + '#tl-nut.vay img{animation:tl-vay 1s ease-in-out}'
  + '#tl-nut::after{content:"";position:absolute;left:12%;right:12%;bottom:-8px;height:8px;border-radius:50%;background:rgba(0,0,0,.35);filter:blur(3px);animation:tl-bong-mua 1.8s ease-in-out infinite}'
  + '#tl-nut.nhay::after,#tl-nut.vay::after,#tl-nut.yen::after,#tl-nut.yen img{animation:none}'
  + '@keyframes tl-mua{0%,100%{transform:translate(0,0) rotate(0) scale(1.08,.92)}14%{transform:translate(-4px,-14px) rotate(-10deg) scale(.97,1.04)}28%{transform:translate(-3px,0) rotate(-4deg) scale(1.08,.92)}36%{transform:translate(3px,0) rotate(5deg) scale(1.02,.98)}43%{transform:translate(-3px,0) rotate(-5deg) scale(1.02,.98)}50%{transform:translate(0,0) rotate(0) scale(1.08,.92)}64%{transform:translate(4px,-14px) rotate(10deg) scale(.97,1.04)}78%{transform:translate(3px,0) rotate(4deg) scale(1.08,.92)}86%{transform:translate(-3px,0) rotate(-5deg) scale(1.02,.98)}93%{transform:translate(3px,0) rotate(5deg) scale(1.02,.98)}}'
  + '@keyframes tl-bong-mua{0%,28%,50%,78%,100%{transform:scale(1.06);opacity:1}14%,64%{transform:scale(.72);opacity:.6}}'
  + '@keyframes tl-nhay{0%{transform:translateY(0) scale(1,1)}8%{transform:translateY(0) scale(1.12,.86)}24%{transform:translateY(-34px) scale(.94,1.08) rotate(calc(var(--h,1) * -10deg))}42%{transform:translateY(0) scale(1.08,.9)}50%{transform:translateY(0) scale(1.1,.88)}66%{transform:translateY(-26px) scale(.95,1.06) rotate(calc(var(--h,1) * -8deg))}84%{transform:translateY(0) scale(1.1,.9)}92%{transform:translateY(-4px) scale(.98,1.02)}100%{transform:translateY(0) scale(1,1)}}'
  + '@keyframes tl-vay{0%,100%{transform:rotate(0)}20%{transform:rotate(-12deg)}40%{transform:rotate(10deg)}60%{transform:rotate(-8deg)}80%{transform:rotate(5deg)}}'
  + '.tl-bong{position:absolute;right:58px;top:-14px;white-space:nowrap;text-align:left;line-height:1.35;background:#F6EEDC;color:#10201A;font-size:13px;font-weight:600;padding:6px 11px;border-radius:14px 14px 4px 14px;box-shadow:0 6px 18px rgba(0,0,0,.35);opacity:0;transform:translateY(6px) scale(.9);transition:opacity .3s,transform .3s;pointer-events:none}'
  + '#tl-nut.noi .tl-bong{opacity:1;transform:none}'
  + '#tl-nut.trai .tl-bong{right:auto;left:58px;border-radius:14px 14px 14px 4px}'
  + '#tl-ds>*{flex-shrink:0}'
  + '.tl-the{align-self:flex-start;width:88%;background:rgba(255,255,255,.06);border:1px solid var(--ke,rgba(215,181,123,.28));border-radius:14px;overflow:hidden;font-size:13.5px}'
  + '.tl-the figure{margin:0;padding:14px;background:radial-gradient(circle at 50% 40%,#3a3d40,#1c1e20);display:grid;place-items:center}.tl-the img{display:block;max-width:100%;max-height:240px;box-shadow:0 6px 18px rgba(0,0,0,.55)}'
  + '.tl-the div{padding:9px 12px;line-height:1.5}.tl-the b{color:var(--vang-sang,#F0D9A4);font-size:15px}.tl-the em{display:block;font-style:normal;font-weight:700;color:var(--vang,#D7B57B);font-size:15px;margin-top:2px}'
  + '.tl-zalo{display:block;margin-top:8px;background:var(--zalo,#0068FF);color:#fff;border:0;border-radius:999px;padding:7px 14px;font:inherit;font-size:13.5px;font-weight:600;cursor:pointer}'
  + '#tl-khung header img{width:38px;height:38px;border-radius:50%}'
  + '@media (prefers-reduced-motion:reduce){#tl-nut img,#tl-nut::after{animation:none!important}#tl-nut{transition:none}}'
  + '#tl-khung{--chu:#EEE6D3;--mo:#A39B87;--vang:#D7B57B;--vang-sang:#F0D9A4;position:fixed;right:12px;bottom:calc(96px + env(safe-area-inset-bottom));z-index:46;width:min(380px,calc(100vw - 24px));height:min(560px,calc(100vh - 140px));background:rgba(10,21,18,.97);border:1px solid var(--ke-2,#c29a5b);border-radius:18px;box-shadow:0 18px 60px rgba(0,0,0,.6);display:flex;flex-direction:column;overflow:hidden;color:var(--chu,#EEE6D3);font:inherit;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}'
  + '#tl-khung[hidden]{display:none}'
  + '#tl-khung header{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid var(--ke,rgba(215,181,123,.28))}'
  + '#tl-khung header b{flex:1;font-size:15px;color:var(--vang-sang,#F0D9A4)}#tl-khung header small{display:block;font-weight:400;color:var(--mo,#A39B87);font-size:12px}'
  + '#tl-dong{background:none;border:0;color:var(--chu,#EEE6D3);font-size:24px;line-height:1;cursor:pointer;padding:4px 8px}'
  + '#tl-ds{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;overscroll-behavior:contain}'
  + '.tl-tin{max-width:88%;padding:9px 13px;border-radius:14px;font-size:14px;line-height:1.5;white-space:pre-line;word-wrap:break-word}'
  + '.tl-bot{align-self:flex-start;background:rgba(255,255,255,.06);border:1px solid var(--ke,rgba(215,181,123,.28));border-bottom-left-radius:4px}'
  + '.tl-ban{align-self:flex-end;background:var(--vang-2,#C29A5B);color:#10201A;border-bottom-right-radius:4px}'
  + '.tl-goi{display:flex;flex-wrap:wrap;gap:6px}'
  + '.tl-goi button{background:none;border:1px solid var(--ke-2,#c29a5b);color:var(--vang-sang,#F0D9A4);border-radius:999px;padding:6px 11px;font:inherit;font-size:13px;cursor:pointer;text-align:left}'
  + '.tl-goi a{background:var(--zalo,#0068FF);color:#fff;border-radius:999px;padding:6px 13px;font-size:13px;text-decoration:none}'
  + '#tl-f{display:flex;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));border-top:1px solid var(--ke,rgba(215,181,123,.28))}'
  + '#tl-o{flex:1;min-width:0;background:rgba(255,255,255,.06);border:1px solid var(--ke,rgba(215,181,123,.28));color:var(--chu,#EEE6D3);border-radius:12px;padding:10px 12px;font:inherit;font-size:15px}'
  + '#tl-f button{background:var(--kim,#D7B57B);border:0;border-radius:12px;padding:0 14px;color:#10201A;font:inherit;font-weight:600;cursor:pointer}'
  + '@media (max-width:520px){#tl-khung{right:0;left:0;bottom:0;width:100%;height:min(78vh,620px);border-radius:18px 18px 0 0;z-index:60}}';

function dung() {
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var nut = document.createElement('button');
  nut.id = 'tl-nut'; nut.type = 'button'; nut.setAttribute('aria-label', 'Hỏi đáp nhanh');
  nut.innerHTML = '<img src="tro-ly.webp" alt="" draggable="false"><span class="tl-bong">Hỏi mình nè,<br>mình biết nhiều lắm!</span>';
  var k = document.createElement('section');
  k.id = 'tl-khung'; k.hidden = true; k.setAttribute('aria-label', 'Hỏi đáp nhanh');
  k.innerHTML = '<header><img src="tro-ly.webp" alt=""><b>Hỏi đáp nhanh<small>Chọn câu hỏi hoặc gõ câu của bạn</small></b><button id="tl-dong" type="button" aria-label="Đóng">×</button></header>'
    + '<div id="tl-ds" aria-live="polite"></div>'
    + '<form id="tl-f"><input id="tl-o" placeholder="Ví dụ: hao hụt bao nhiêu?" autocomplete="off" enterkeyhint="send"><button type="submit">Gửi</button></form>';
  document.body.appendChild(nut); document.body.appendChild(k);
  var ds = k.querySelector('#tl-ds'), o = k.querySelector('#tl-o'), daChao = false;

  function tin(chu, ai) { var p = document.createElement('div'); p.className = 'tl-tin ' + (ai ? 'tl-ban' : 'tl-bot'); p.textContent = ai ? chu : chu.replace(/\{lh\}/g, lienHe()); ds.appendChild(p); return p; }
  function goi(ids, zalo) {
    var w = document.createElement('div'); w.className = 'tl-goi';
    var n = zalo && nvTk();
    if (n) { var a = document.createElement('a'); a.href = 'https://zalo.me/' + n.so; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Nhắn Zalo ' + n.so; w.appendChild(a); }
    ids.forEach(function (id) { var h = lay(id); if (!h) return; var b = document.createElement('button'); b.type = 'button'; b.textContent = h.hoi; b.onclick = function () { hoi(h.hoi, h); }; w.appendChild(b); });
    ds.appendChild(w);
  }
  function the(g) {
    var d = document.createElement('div'); d.className = 'tl-the';
    var a = (g.anh || [])[0];
    if (a) { var fg = document.createElement('figure'), i = document.createElement('img'); i.src = a; i.alt = g.ma; i.onload = cuon; fg.appendChild(i); d.appendChild(fg); }
    var t = document.createElement('div');
    var dong = [Math.round(g.rong / 10) + '×' + Math.round(g.dai / 10) + ' cm', g.mau && dep(g.mau), g.van && dep(g.van), g.men && 'Men ' + dep(g.men).toLowerCase()].filter(Boolean).join(' · ');
    t.innerHTML = '<b></b><br><span></span><em></em>';
    t.querySelector('b').textContent = g.ma.replace(/-.*$/, '');
    t.querySelector('span').textContent = dong + (g.sap ? ' · SAP ' + g.sap : '');
    t.querySelector('em').textContent = g.gia ? 'Giá niêm yết: ' + Math.round(g.gia).toLocaleString('vi-VN') + ' đ/m²' : 'Giá: liên hệ';
    var nz = document.createElement('button'); nz.type = 'button'; nz.className = 'tl-zalo'; nz.textContent = 'Gửi qua Zalo';
    // Vẽ sẵn hình ngay khi hiện thẻ: điện thoại chỉ cho mở bảng chia sẻ ngay lúc bấm, không chờ vẽ.
    var san = { b: null, cho: null }; san.cho = hinhGui(g, dong, a).then(function (b) { san.b = b; return b; }); san.cho.catch(function () {});
    nz.onclick = function () { guiZalo(g, san); };
    t.appendChild(nz);
    d.appendChild(t); ds.appendChild(d);
  }
  // Gửi mã cho khách qua Zalo: ghép ảnh viên gạch + thông tin thành 1 hình PNG (Zalo hay bỏ chữ khi gửi kèm ảnh).
  // Điện thoại: mở bảng chia sẻ với hình. Máy tính: chép hình rồi mở Zalo để Ctrl+V; không chép được thì tải hình về.
  function taiAnh(src) {
    return new Promise(function (ok) { if (!src) return ok(null); var i = new Image(); i.crossOrigin = 'anonymous'; i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = src; });
  }
  function hinhGui(g, dong, src) {
    var phong = document.fonts && document.fonts.ready || Promise.resolve();
    return Promise.all([taiAnh(src), phong]).then(function (r) {
      var anh = r[0], W = 1080, LE = 60, font = getComputedStyle(document.body).fontFamily || 'sans-serif';
      var c = document.createElement('canvas'), x = c.getContext('2d');
      function kieu(co, dam) { x.font = (dam || 400) + ' ' + co + 'px ' + font; }
      function ngat(chu, rong) { // xuống dòng theo bề rộng
        var ra = [], d = ''; chu.split(' ').forEach(function (t) { var thu = d ? d + ' ' + t : t; if (d && x.measureText(thu).width > rong) { ra.push(d); d = t; } else d = thu; }); if (d) ra.push(d); return ra;
      }
      var k = anh ? Math.min((W - LE * 2) / anh.naturalWidth, 820 / anh.naturalHeight) : 0;
      var aw = anh ? Math.round(anh.naturalWidth * k) : 0, ah = anh ? Math.round(anh.naturalHeight * k) : 0;
      kieu(36); var mt = ngat(dong, W - LE * 2);
      var yAnh = 40, yChu = anh ? yAnh + ah + 40 : 0; // hình chỉ có ảnh gạch + mã + thông số + giá (Yến bỏ logo, địa chỉ web, tư vấn)
      var H = yChu + 90 + 65 + mt.length * 50 + 12 + 50;
      c.width = W; c.height = H; // đổi cỡ thì canvas quên kiểu chữ, nên đặt lại ở từng dòng
      x.fillStyle = '#0E1B17'; x.fillRect(0, 0, W, H); x.textBaseline = 'alphabetic';
      if (anh) { x.fillStyle = '#25292B'; x.fillRect(0, 0, W, ah + yAnh * 2); x.drawImage(anh, Math.round((W - aw) / 2), yAnh, aw, ah); }
      var y = yChu + 90;
      x.fillStyle = '#F0D9A4'; kieu(60, 700); x.fillText(g.ma.replace(/-.*$/, ''), LE, y); y += 65;
      x.fillStyle = '#EEE6D3'; kieu(36); mt.forEach(function (d) { x.fillText(d, LE, y); y += 50; });
      x.fillStyle = '#D7B57B'; kieu(44, 700); y += 12; x.fillText(g.gia ? 'Giá niêm yết: ' + Math.round(g.gia).toLocaleString('vi-VN') + ' đ/m²' : 'Giá: liên hệ', LE, y);
      return new Promise(function (ok, loi) { c.toBlob(function (b) { b ? ok(b) : loi(new Error('PNG')); }, 'image/png'); });
    });
  }
  function guiZalo(g, san) {
    var ma = g.ma.replace(/-.*$/, ''), ten = ma + '.png', dt = /Android|iPhone|iPad/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
    var bao = function (s) { tin(s); cuon(); };
    function taiVe(b) { var l = document.createElement('a'), u = URL.createObjectURL(b); l.href = u; l.download = ten; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); bao('Đã tải hình ' + ten + ' về máy. Bạn mở Zalo chọn khách rồi gửi hình này nhé.'); }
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
  function traMa(cau) {
    var r = timMa(cau);
    if ((r.ma.length || r.co || r.khong) && hoiTon(cau)) { traTon(cau, r); return true; }
    if (r.ma.length) {
      var n = r.ma.length;
      tin(n === 1 ? 'Đây là mã ' + r.ma[0].ma.replace(/-.*$/, '') + ' nè:' : 'Mình tìm được ' + n + ' mã:');
      r.ma.slice(0, 6).forEach(the);
      if (r.khong) tin('Mình chưa có mã ' + r.khong.join(', ') + ' trong app.');
      return true;
    }
    if (r.khong) { tin('Mình chưa có mã ' + r.khong.join(', ') + ' trong app. Bạn xem lại mã, hoặc gõ phần đầu của mã (ví dụ 4080SNOW) để mình tìm gần đúng.'); goi([8], 1); return true; }
    if (r.co) {
      var ds2 = dsGach().filter(function (g) { return g.ma.indexOf(r.co) === 0; });
      tin('App có ' + ds2.length + ' mã ' + r.co + '. Bấm vào mã để xem hình và giá:');
      var w = document.createElement('div'); w.className = 'tl-goi';
      ds2.slice(0, 30).forEach(function (g) { var b = document.createElement('button'); b.type = 'button'; b.textContent = g.ma.replace(/-.*$/, ''); b.onclick = function () { hoi('Cho mình hình ' + b.textContent); }; w.appendChild(b); });
      ds.appendChild(w); return true;
    }
    return false;
  }
  function traTon(cau, r) {
    var q = r.ma.map(function (g) { return g.sap || g.ma.replace(/-.*$/, ''); }).concat(r.khong || []);
    if (r.co) q.push(r.co);
    var maHoi = r.ma.map(function (g) { return g.ma.replace(/-.*$/, ''); }).concat(r.khong || [], r.co ? ['mã ' + r.co] : []);
    var cho = tin('Đợi mình xem kho chút nha…');
    layTon(q).then(function (k) {
      cho.remove(); vietTon(k, cau, maHoi).forEach(function (t) { tin(t); });
      if (r.ma.length === 1) the(r.ma[0]);
      cuon();
    }).catch(function (e) {
      cho.remove();
      var m = String(e && e.message);
      tin(m === 'CHUA_NOI' ? 'Phần xem tồn kho mình đang được nối thêm, chưa trả lời được. Bạn ' + lienHe() + ' để hỏi hàng nhé.'
        : m === 'TAI_KHOAN' ? 'Bạn đăng nhập lại app rồi hỏi tồn kho nhé.'
        : 'Mình chưa xem được kho lúc này (' + m + '). Bạn thử lại sau ít phút nhé.');
      cuon();
    });
  }
  function cuon() { ds.scrollTop = ds.scrollHeight; }
  function hoi(cau, h) {
    var chon = !!h; tin(cau, true); h = h || tim(cau);
    setTimeout(function () {
      if (!chon && traMa(cau)) { cuon(); return; }
      if (h) { tin(h.dap); goi(h.lien || [], h.zalo); }
      else { tin('Mình chưa có sẵn câu trả lời cho câu này. Bạn thử gõ ngắn hơn (ví dụ "tính tiền", "360", "zalo"), hoặc ' + lienHe() + ' để được tư vấn trực tiếp.'); goi(goiDau().slice(0, 4), 1); }
      cuon();
    }, 250);
    cuon();
  }
  function mo() {
    napSheet();
    k.hidden = false; nut.hidden = true;
    if (!daChao) { daChao = true; tin('Chào bạn! Mình là trợ lý của app Phối Gạch. Bạn cần hỏi gì?'); goi(goiDau()); }
    if (window.matchMedia('(min-width:521px)').matches) o.focus();
    cuon();
  }
  function dong() { k.hidden = true; nut.hidden = false; }
  nut.onclick = mo;
  nhun(nut, k);
  k.querySelector('#tl-dong').onclick = dong;
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !k.hidden) dong(); });
  k.querySelector('#tl-f').onsubmit = function (e) { e.preventDefault(); var c = o.value.trim(); if (!c) return; o.value = ''; hoi(c); };
}
// Lúc đang phối (chạm, kéo, cuộn, gõ) bé đứng yên, 20 giây không thao tác mới múa lại. Bé múa tại chỗ (tl-mua), xen kẽ nhảy qua nhảy lại dọc mép dưới màn hình, thỉnh thoảng vẫy và mời hỏi.
function nhun(nut, k) {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var x = 0, lan = 0;
  function lop(c, ms) { nut.classList.remove(c); void nut.offsetWidth; nut.classList.add(c); setTimeout(function () { nut.classList.remove(c); }, ms); }
  var yen = false, cuoi = 0, hen = 0;
  function dangXem() { return !!document.querySelector('dialog[open],#x360:not([hidden]),#hop-link'); }
  function dungYen() {
    cuoi = Date.now();
    if (yen) return;
    yen = true;
    var g = getComputedStyle(hinh).transform, m = getComputedStyle(nut).transform;
    // Đang nhảy ngang thì dừng ngay tại chỗ; đang trên không thì đáp nhẹ xuống.
    if (m && m !== 'none') { x = Math.round(new DOMMatrixReadOnly(m).m41); nut.style.transition = 'none'; nut.style.setProperty('--x', x + 'px'); void nut.offsetWidth; nut.style.transition = ''; }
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
  // Hiện bong bóng; bé đứng gần mép trái thì bong bóng quay sang phải để không tràn màn hình.
  function moi_(ms) { nut.classList.toggle('trai', nut.getBoundingClientRect().left < 150); lop('noi', ms); }
  function buoc() {
    if (!yen && dangXem()) dungYen();
    if (!yen && !document.hidden && !nut.hidden && document.documentElement.classList.contains('da-vao')) {
      lan++;
      if (lan % 3 === 0) dap(function () { lop('vay', 1000); moi_(3200); });
      else dap(function () {
        var xa = Math.min(window.innerWidth * 0.55, 340);
        var moi = x < -20 ? 0 : -Math.round(xa * (0.5 + Math.random() * 0.5));
        nut.style.setProperty('--h', moi < x ? 1 : -1);
        x = moi; nut.style.setProperty('--x', x + 'px'); lop('nhay', 1400);
      });
    }
    setTimeout(buoc, 4000 + Math.random() * 2000);
  }
  // Chào khi vừa vào app (chờ đăng nhập xong nếu chưa).
  (function chao() { setTimeout(function () { if (!document.documentElement.classList.contains('da-vao')) return chao(); if (yen) return; moi_(3600); lop('vay', 1000); }, 1500); })();
  setTimeout(buoc, 6000);
}
window.TroLy = { tim: tim, HOI_DAP: HOI_DAP };
if (document.body) dung(); else document.addEventListener('DOMContentLoaded', dung);
})();
