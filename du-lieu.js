// Dữ liệu mã gạch: Google Sheet là nguồn duy nhất cho danh sách mã, giá, kích thước, bề mặt, màu, vân.
// Giá và số điện thoại nhân viên không nằm trong tệp web: máy chủ tài khoản (Apps Script) chỉ trả cho người đã đăng nhập.
// gach.json và anh-phoi.json chỉ giữ phần Sheet không có: ảnh, số viên/thùng, loại dùng, mã SAP.
// Mã có trên Sheet mà app chưa có ảnh: vẫn hiện, tạm dùng ô màu theo cột Màu. Mã không còn trên Sheet: không hiện nữa.
(function () {
'use strict';
var CU_SAU = 30 * 60000; // giá lấy từ Sheet quá 30 phút thì coi là cần lấy lại
var NV = []; // nhân viên tư vấn { u, ten, sdt }, máy chủ chỉ trả cho người đã đăng nhập
var TT = { luc: 0, mat: false }, THEM = {}, dangTai = null;
var MAU = { 'XÁM': [210, 210, 206], 'KEM': [235, 228, 215], 'NÂU_XÁM': [200, 190, 180], 'TRẮNG': [246, 246, 243], 'NÂU': [176, 151, 125], 'ĐEN': [70, 71, 66], 'XANH': [157, 162, 164], 'XANH_DƯƠNG': [82, 119, 185], 'VÀNG': [240, 232, 205], 'CAM': [198, 134, 88], 'XANH_LÁ': [118, 126, 107], 'XANH_NÂU': [126, 122, 72], 'XÁM_RÊU': [149, 151, 139], 'ĐỎ_NÂU': [162, 81, 49], 'HỒNG': [218, 190, 185], 'TÍM': [160, 140, 175] };

function docCsv(t) {
  var hang = [], o = [''], q = false, i, c;
  for (i = 0; i < t.length; i++) {
    c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { o[o.length - 1] += '"'; i++; } else q = false; } else o[o.length - 1] += c; }
    else if (c === '"') q = true; else if (c === ',') o.push(''); else if (c === '\n') { hang.push(o); o = ['']; } else if (c !== '\r') o[o.length - 1] += c;
  }
  if (o.length > 1 || o[0]) hang.push(o); return hang;
}
// Bản lưu trên máy: { ma: các dòng của bảng, nv: nhân viên, luc }. pg_sheet là bản lưu kiểu cũ (trước bản 105), không có giờ
function luuCu() {
  try { var k = JSON.parse(localStorage.getItem('pg_gia')); if (k && k.ma) { NV = k.nv || []; return { t: k.ma, luc: +k.luc || 0 }; } } catch (e) {}
  try { var c = localStorage.getItem('pg_sheet'); if (c) return { t: docCsv(c), luc: 0 }; } catch (e) {}
  return { t: null, luc: 0 };
}
// Hỏi máy chủ tài khoản bằng phiên đang đăng nhập. Trả null khi không gọi được
function hoiTk(lenh) {
  var s = null; try { s = JSON.parse(localStorage.getItem('pg_tk')); } catch (e) {}
  if (!(window.CAU_HINH && CAU_HINH.taiKhoan) || !s || !s.u || !s.h) return Promise.resolve(null);
  return fetch(CAU_HINH.taiKhoan, { method: 'POST', body: JSON.stringify({ u: s.u, h: s.h, lenh: lenh }) }).then(function (r) { return r.ok ? r.json() : null; }).then(function (k) { return k && k.ok ? k : null; }).catch(function () { return null; });
}
// Hỏi Sheet. Được thì trả nội dung và ghi giờ, không được thì trả null
function hoi() {
  if (!window.CAU_HINH || !window.fetch) return Promise.resolve(null);
  if (dangTai) return dangTai;
  var u = 'https://docs.google.com/spreadsheets/d/' + CAU_HINH.sheet + '/gviz/tq?tqx=out:csv&sheet=MaGach&t=' + Date.now();
  var het = new Promise(function (ok) { setTimeout(function () { ok(null); }, 30000); });
  // Máy chủ tài khoản kiểm tra đăng nhập rồi mới trả giá. Máy chủ chưa dán đoạn mã mới thì đọc thẳng Sheet (chỉ được khi Sheet còn để ai có link xem được)
  var thang = function () {
    return CAU_HINH.sheet ? fetch(u).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) { if (!/^"?M/.test(t) || t.length < 200) throw 0; return docCsv(t); }) : null;
  };
  var may = hoiTk('dsMa').then(function (k) {
    if (!k || !k.ma || !k.ma.length) return null; NV = k.nv || []; return k.ma.map(function (r) { return r.map(String); });
  });
  var goi = may.then(function (h) { return h || thang(); }).catch(function () { return null; });
  dangTai = Promise.race([goi, het]).then(function (t) { dangTai = null; TT.mat = !t; return khongGia(t); });
  return dangTai;
}
// Khách đại lý: bỏ cột giá ngay khi nhận, giá không lưu vào máy và không tới màn nào
function khongGia(t) {
  if (t && window.DangNhap && DangNhap.khach()) { var co = (t[0] || []).map(function (x, i) { return i === 1 || /^giá/i.test(String(x).trim().normalize('NFC')); }); t.forEach(function (r, i) { if (i) co.forEach(function (c, j) { if (c && j < r.length) r[j] = ''; }); }); }
  return t;
}
function ghiLuc(t) { TT.luc = Date.now(); try { localStorage.setItem('pg_gia', JSON.stringify({ ma: t, nv: NV, luc: TT.luc })); localStorage.removeItem('pg_sheet'); } catch (e) {} }
// Mở app: trả ngay bản lưu trên máy (hoặc null khi máy chưa có) để vẽ phòng liền, không chờ mạng. Bảng giá tải phía sau, xong thì gọi xong(dòng hoặc null)
function moDau(xong) { var cu = luuCu(); TT.luc = cu.luc; TT.may = !!cu.t; hoi().then(xong); return khongGia(cu.t); }
// Ngày số liệu tồn kho: { sap, tep, len }, hoặc null khi không hỏi được
function ngaySap() {
  return Promise.race([hoiTk('ngaySap'), new Promise(function (ok) { setTimeout(function () { ok(null); }, 8000); })]).then(function (k) { return k && k.sap ? k : null; });
}
function oMau(g) { // ô màu trơn thay ảnh mặt gạch, đúng tỉ lệ viên
  try { var c = document.createElement('canvas'); c.width = Math.max(8, Math.round(g.rong / 10)); c.height = Math.max(8, Math.round(g.dai / 10)); var x = c.getContext('2d'); x.fillStyle = 'rgb(' + g.rgb + ')'; x.fillRect(0, 0, c.width, c.height); return c.toDataURL('image/png'); } catch (e) { return ''; }
}
function gachMoi(ma, r) {
  var rong = +r.rong, dai = +r.dai; if (!(rong > 0 && dai > 0)) return null;
  var g = { ma: ma, sap: '', rong: rong, dai: dai, xuong: r.xuong || '', gia: 0, mau: r.mau, van: r.van, men: r.men, tinhNang: '', rgb: MAU[r.mau] || [200, 197, 190], rung: 0, hop: [], vien: 0, phong: [], chuaAnh: 1,
    congNang: r.van === 'VÂN_GỖ' && dai / rong >= 4 ? 'GẠCH_GỖ' : r.xuong === 'ceramic' ? 'ỐP_TƯỜNG' : 'ỐP_LÁT' };
  g.anh = [oMau(g)]; return g;
}
// Thuế GTGT đổi mức theo ngày (CAU_HINH.thue). Tính theo giờ Việt Nam, không theo múi giờ của máy
function mocThue() { var c = window.CAU_HINH && CAU_HINH.thue; return c ? Date.parse(c.tu + 'T00:00:00+07:00') : Infinity; }
function mucThue() { var c = window.CAU_HINH && CAU_HINH.thue; return c ? Date.now() >= mocThue() ? c.moi : c.cu : 0; }
// gia đang gồm thuế mức cũ → giá theo mức thuế hôm nay. mucGoc: mức thuế đã nằm trong gia, nếu khác mức cũ
function theoThue(gia, mucGoc) { var c = window.CAU_HINH && CAU_HINH.thue, m = mucThue(), g = mucGoc || (c ? c.cu : 0); return !gia || !m || m === g ? gia : Math.round(gia * (100 + m) / (100 + g) / 100) * 100; }
// Tên cột giá trên Sheet có ghi mức thuế ("VAT 10%") thì theo mức đó, không ghi thì là mức cũ
// Cột giá có ngày áp dụng: "Giá niêm yết từ 01/01/2027, VAT 10% (đ/m²)". Tới ngày (giờ Việt Nam) thì dùng cột này thay cột B.
// Dòng để trống ở cột này: mã không có trong bảng giá mới, vẫn hiện giá cũ đổi thuế và đánh dấu g.ngoaiBang để bé bot nói rõ.
function cotMoi(dau) {
  var k = null;
  dau.forEach(function (x, i) { var m = i > 1 && /^giá niêm yết từ (\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(x.normalize('NFC')); if (m) { var t = Date.parse(m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2) + 'T00:00:00+07:00'); if (!k || t > k.t) k = { i: i, t: t, ngay: ('0' + m[1]).slice(-2) + '/' + ('0' + m[2]).slice(-2) + '/' + m[3], muc: mucCot(x) }; } });
  return k;
}
function mucCot(ten) { var m = /(\d+)\s*%/.exec(ten || ''); return m ? +m[1] : 0; }
// goc: mọi mã app đã có ảnh. Trả { ds, an: mã đang ẩn, thieu: mã trên Sheet chưa đủ kích thước }, hoặc null khi nội dung Sheet không đọc được
function ap(goc, t) {
  var h = t || [], theo = {}, ds = [], an = {}, thieu = {}, co = {}, n = 0, gon = function (x) { return (x || '').trim().replace(/\s+/g, '_'); };
  var mucSheet = mucCot((h[0] || [])[1]), dau = (h[0] || []).map(function (x) { return x.trim().toLowerCase(); }), cV = dau.findIndex(function (x) { return /^(số )?viên ?\/ ?thùng/.test(x); });
  var moi = cotMoi(dau), toi = moi && Date.now() >= moi.t, soTien = function (x) { return +String(x || '').replace(/[^\d]/g, '') || 0; };
  goc.forEach(function (g) { theo[g.ma] = g; });
  // Mẫu mới tự lấy từ web Đồng Tâm (g.shop, xem kiem-tra/cap-nhat-mau-moi.py): chưa có trên Sheet vẫn hiện, ghi "Chưa có giá".
  // Khi Yến thêm mã đó vào Sheet (đuôi -FP, -H+ có thể khác) thì theo Sheet.
  var cat = function (m) { m = m.toUpperCase(); return (m.match(/^\d+[A-Z]{2,}\d{3}/) || [m.replace(/-.*$/, '')])[0]; }, shop = {}, coSheet = {}, nGoc = 0;
  goc.forEach(function (g) { if (g.shop) shop[cat(g.ma)] = g; else nGoc++; });
  h.slice(1).forEach(function (r) { var g = theo[(r[0] || '').trim()]; if (g && !g.shop) n++; });
  if (n < nGoc / 2) return null; // Sheet bị lọc, bị xoá nhầm hoặc trả thiếu dòng: không dùng, tránh mất mã hàng loạt
  h.slice(1).forEach(function (r) {
    var ma = (r[0] || '').trim(); if (!ma || co[ma]) return; co[ma] = 1; coSheet[cat(ma)] = 1;
    if (/x/i.test(r[8] || '')) { an[ma.toUpperCase()] = 1; return; }
    var c = { rong: +r[2], dai: +r[3], men: gon(r[4]), mau: gon(r[5]), van: gon(r[6]), xuong: (r[7] || '').trim() };
    var s = shop[cat(ma)]; if (!theo[ma] && s && !co[s.ma]) { delete theo[s.ma]; s.ma = ma; theo[ma] = s; }
    var g = theo[ma] || THEM[ma] || (THEM[ma] = gachMoi(ma, c)); if (!g) { delete THEM[ma]; thieu[ma.toUpperCase()] = 1; return; }
    var gMoi = moi ? soTien(r[moi.i]) : 0;
    g.gia = toi && gMoi ? theoThue(gMoi, moi.muc) : theoThue(soTien(r[1]), mucSheet);
    g.giaSau = moi && !toi && gMoi ? { gia: gMoi, ngay: moi.ngay } : null; g.ngoaiBang = toi && !gMoi && g.gia ? moi.ngay : '';
    if (c.rong > 0) g.rong = c.rong; if (c.dai > 0) g.dai = c.dai;
    if (r[4] !== undefined) g.men = c.men; if (r[5] !== undefined) g.mau = c.mau; if (r[6] !== undefined) g.van = c.van; if (c.xuong) g.xuong = c.xuong;
    if (cV >= 0 && +r[cV] > 0) g.vien = +r[cV];
    ds.push(g);
  });
  goc.forEach(function (g) { if (g.shop && !coSheet[cat(g.ma)]) { g.gia = 0; ds.push(g); } });
  return { ds: ds, an: an, thieu: thieu };
}
function gio(l) { var d = new Date(l), n = new Date(), h = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); return h + (d.toDateString() === n.toDateString() ? ' hôm nay' : ' ngày ' + ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2)); }
function moi() { return TT.luc && Date.now() - TT.luc < CU_SAU && !TT.may; }
// Dòng chữ về giá đang dùng: { cu: true/false, chu }
function tinhTrang() {
  if (moi()) return { cu: false, chu: 'Giá lấy từ bảng giá lúc ' + gio(TT.luc) + '.' };
  if (dangTai) return { cu: true, cho: true, chu: 'Đang lấy bảng giá mới…' + (TT.luc ? ' Tạm dùng giá lưu lúc ' + gio(TT.luc) + '.' : '') };
  if (TT.luc) return { cu: true, chu: 'Chưa lấy được bảng giá mới. Đang dùng giá lưu lúc ' + gio(TT.luc) + ', có thể đã cũ.' };
  return { cu: true, chu: 'Chưa lấy được bảng giá mới. ' + (TT.may ? 'Đang dùng giá lưu trong máy, không rõ ngày, có thể đã cũ.' : 'Các mã tạm ghi giá Liên hệ.') };
}
// Phụ kiện (phu-kien.json): moi = giá niêm yết theo bảng giá có hiệu lực từ ngày đổi thuế, khi khác số tự đổi
function giaPK(x, goc) { return x.moi && Date.now() >= mocThue() ? x.moi : theoThue(x.le, goc); }
window.DuLieu = { giaPK: giaPK, mucThue: mucThue, mocThue: mocThue, theoThue: theoThue, moDau: moDau, ngaySap: ngaySap, hoiDap: function () { return hoiTk('dsHD').then(function (k) { return k && k.hd || null; }); }, dangTai: function () { return dangTai; }, hoi: hoi, ap: ap, nhanMoi: function (t) { TT.may = false; ghiLuc(t); }, tinhTrang: tinhTrang, moi: moi, nv: function () { return NV; } };
})();
