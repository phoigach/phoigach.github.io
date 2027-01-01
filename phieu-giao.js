// Phiếu giao hàng cho tài khoản được phép báo giá: nhập khách, hàng hoá, tiền cọc rồi gửi ảnh Zalo, xuất PDF hoặc in (A4 ngang).
// Một chỗ tính tiền duy nhất (tinhPG) dùng chung cho màn hình, ảnh, PDF và bản in. Phiếu lưu trên máy và trên bảng tính riêng tư của app (qua máy chủ tài khoản), máy nào đăng nhập cùng tài khoản cũng mở lại được.
(function () {
'use strict';
var THU_VIEN = ['https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.2/jspdf.umd.min.js'];
var DVT = ['M2', 'THÙNG', 'VIÊN', 'BAO', 'KG', 'CÂY', 'CÁI', 'BỘ', 'CHUYẾN'];
var O = null, P = null, d = null;

function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function tri(x) { return String(x == null ? '' : x).trim(); }
function boDau(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D'); }
function tien(n) { return Math.round(n || 0).toLocaleString('vi-VN'); }
function sl(n) { return (+n || 0).toLocaleString('vi-VN', { maximumFractionDigits: 3 }); }
// Số lượng gõ kiểu Việt: 4,32 hoặc 4.32 đều là 4,32; 1.000 và 1.234,5 hiểu dấu chấm là hàng nghìn
function docSL(s) {
  if (typeof s === 'number') return s; s = tri(s).replace(/\s/g, ''); if (!s) return 0;
  if (s.indexOf(',') >= 0) s = s.replace(/\./g, '').replace(',', '.'); else if (/^[1-9]\d{0,2}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  var n = +s; return isFinite(n) && n > 0 ? Math.round(n * 1000) / 1000 : 0;
}
function docTien(s) { return typeof s === 'number' ? Math.round(s) : +String(s || '').replace(/\D/g, '') || 0; }

/* ---------- đọc số tiền bằng chữ ---------- */
var CS = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
function doc3(n, du) {
  var t = Math.floor(n / 100), c = Math.floor(n / 10) % 10, v = n % 10, r = [];
  if (t || du) r.push(CS[t], 'trăm');
  if (c > 1) r.push(CS[c], 'mươi'); else if (c === 1) r.push('mười'); else if (v && r.length) r.push('lẻ');
  if (v) r.push(v === 1 && c > 1 ? 'mốt' : v === 5 && c ? 'lăm' : v === 4 && c > 1 ? 'tư' : CS[v]);
  return r.join(' ');
}
function docNhom(n, du) {
  var r = [], ten = ['triệu', 'ngàn', ''], g = [Math.floor(n / 1e6), Math.floor(n / 1e3) % 1000, n % 1000];
  g.forEach(function (x, i) { if (!x) return; r.push((doc3(x, du || r.length > 0) + ' ' + ten[i]).trim()); });
  return r.join(' ');
}
function bangChu(n) {
  n = Math.round(n || 0); if (n <= 0) return 'Không đồng.';
  var ty = Math.floor(n / 1e9), le = n % 1e9, s = (ty ? docNhom(ty, false) + ' tỷ' : '') + (le ? ' ' + docNhom(le, ty > 0) : '');
  s = s.trim() + ' đồng.'; return s.charAt(0).toUpperCase() + s.slice(1);
}

/* ---------- tính toán: một chỗ duy nhất ---------- */
function coHang(x) { return !!(tri(x.ten) || docSL(x.sl) || docTien(x.gia)); }
function tinhPG(p) {
  var r = p.dong.filter(coHang).map(function (x) { var s = docSL(x.sl), g = docTien(x.gia); return { ten: tri(x.ten), dvt: tri(x.dvt), lo: tri(x.lo), sl: s, gia: g, tt: Math.round(s * g), gc: tri(x.gc) }; });
  var t = r.reduce(function (s, x) { return s + x.tt; }, 0), c = docTien(p.coc);
  return { dong: r, tong: t, coc: c, con: t - c };
}
// Gạch trong bảng giá: "GẠCH 6060VICTORIA008" hoặc gõ mỗi mã
function maTrong(ten) { return tri(ten).toUpperCase().replace(/^GẠCH\s+/, ''); }
function gach(ten) { var m = maTrong(ten); return m ? O.tim(m) : null; }
// Số thùng ghi sẵn ở cột ghi chú khi số m² chẵn viên
function ghiThung(g, m2) {
  if (!g || !g.vien || !m2) return ''; var v = m2 / (g.rong * g.dai / 1e6), n = Math.round(v); if (!n || Math.abs(v - n) > 0.03 * Math.max(1, n / 20)) return '';
  var t = Math.floor(n / g.vien), le = n % g.vien; return (t ? t + ' THÙNG' : '') + (t && le ? ' + ' : '') + (le ? le + ' VIÊN' : '');
}
function tuGhi(x) { if (x.gcTay) return; var g = gach(x.ten); x.gc = g && /^M(2|²)$/i.test(tri(x.dvt)) ? ghiThung(g, docSL(x.sl)) : ''; }

/* ---------- lưu trên máy ---------- */
function khoa(k) { return 'pg_pgh' + (k || '') + '_' + O.tk.u; }
function docLS(k, m) { try { return JSON.parse(localStorage.getItem(khoa(k))) || m; } catch (e) { return m; } }
function ghiLS(k, v) { try { if (v == null) localStorage.removeItem(khoa(k)); else localStorage.setItem(khoa(k), JSON.stringify(v)); return true; } catch (e) { return false; } }
function ds() { return docLS('', []); }
function luu(p) { p.sua = Date.now(); delete p.len; var l = ds().filter(function (x) { return x.id !== p.id; }); l.unshift(p); return ghiLS('', l.slice(0, 500)); }

/* ---------- lưu lên bảng tính ---------- */
// p.len = 1: bản này đã có trên bảng tính. Mất mạng thì phiếu nằm trên máy, lần mở Phiếu giao sau tự gửi lại.
function hoiMay(lenh, them, can) {
  var url = window.CAU_HINH && CAU_HINH.taiKhoan, tk = O.tk; if (!url || !tk.h) return Promise.resolve(null);
  var goi = fetch(url, { method: 'POST', body: JSON.stringify(Object.assign({ u: tk.u, h: tk.h, lenh: lenh }, them || {})) }).then(function (r) { return r.ok ? r.json() : null; }).then(function (k) { return k && k.ok && k[can] ? k : null; }).catch(function () { return null; });
  return Promise.race([goi, new Promise(function (ok) { setTimeout(function () { ok(null); }, 20000); })]);
}
function gui(p) {
  var sua = p.sua; return hoiMay('luuPG', { pg: Object.assign({}, p, { len: undefined }) }, 'luu').then(function (k) {
    if (!k) return false; var l = ds(), x = l.find(function (y) { return y.id === p.id; }); if (x && x.sua === sua) { x.len = 1; ghiLS('', l); } return true;
  });
}
function xoaPhieu(id) { ghiLS('', ds().filter(function (x) { return x.id !== id; })); var c = docLS('_xoa', []); if (c.indexOf(id) < 0) c.push(id); ghiLS('_xoa', c); return guiXoa(); }
function guiXoa() { return docLS('_xoa', []).reduce(function (t, id) { return t.then(function () { return hoiMay('xoaPG', { id: id }, 'xoa').then(function (k) { if (k) ghiLS('_xoa', docLS('_xoa', []).filter(function (x) { return x !== id; })); }); }); }, Promise.resolve()); }
// Gộp phiếu trên bảng tính với phiếu trên máy (bản sửa sau thắng), bỏ phiếu đã xoá ở máy khác, rồi gửi lên các phiếu chưa có.
// Trả true khi đã nối được bảng tính
var dangGop = null;
function dongBo() {
  if (dangGop) return dangGop;
  dangGop = guiXoa().then(function () { return hoiMay('dsPG', {}, 'pg'); }).then(function (k) {
    if (!k) return false; var theo = {}, cho = docLS('_xoa', []), bo = {};
    (k.xoa || []).forEach(function (x) { bo[x.id] = +x.luc || 0; }); ds().forEach(function (x) { if (!(x.id in bo) || (!x.len && x.sua > bo[x.id])) theo[x.id] = x; });
    k.pg.forEach(function (x) { if (!x || !x.id || !x.khach || !x.dong || cho.indexOf(x.id) >= 0) return; var c = theo[x.id]; if (!c || (x.sua || 0) >= (c.sua || 0)) theo[x.id] = Object.assign(x, { len: 1 }); });
    var l = Object.keys(theo).map(function (i) { return theo[i]; }).sort(function (a, b) { return (b.sua || 0) - (a.sua || 0); }); ghiLS('', l.slice(0, 500));
    return l.filter(function (x) { return !x.len; }).reduce(function (t, x) { return t.then(function (ok) { return ok && gui(x); }); }, Promise.resolve(true)).then(function () { return true; });
  }).then(function (r) { dangGop = null; return r; }, function (e) { dangGop = null; console.error(e); return false; });
  return dangGop;
}
// Hàng không phải gạch (keo, ron...) đã từng nhập: gõ lại tên là điền sẵn đơn vị, đơn giá, ghi chú lần gần nhất
function hangCu() { var r = {}; ds().forEach(function (p) { p.dong.forEach(function (x) { var t = tri(x.ten).toUpperCase(); if (t && !gach(t) && !r[t]) r[t] = x; }); }); return r; }
function homNay() { var t = new Date(); return t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2); }
function trong() { return { ten: '', dvt: 'M2', lo: '', sl: '', gia: '', gc: '' }; }
function moi() { return { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), ngay: homNay(), khach: { ten: '', sdt: '', congTy: '', diaChi: '' }, dong: [trong()], coc: '' }; }
function dongGach(ma, m2, gia) { var g = O.tim(ma), x = { ten: 'GẠCH ' + ma, dvt: 'M2', lo: '', sl: m2 ? sl(m2).replace(/\./g, '') : '', gia: gia == null ? g && g.gia || '' : gia, gc: '' }; if (gia == null) { x.ma = ma; x.giaTu = 1; } tuGhi(x); return x; }
function tuBaoGia(bg) {
  var p = moi(), k = bg.khach || {}; p.khach = { ten: tri(k.ten), sdt: tri(k.sdt), congTy: '', diaChi: tri(k.diaChi) || tri(k.congTrinh) };
  p.dong = (bg.dong || []).map(function (x) { return dongGach(x.ma, x.m2, x.gia || ''); }); if (!p.dong.length) p.dong = [trong()]; return p;
}

/* ---------- tờ phiếu (xem trước, ảnh, PDF, in) ---------- */
var R = 1120, C = 792; // A4 ngang
var CSS_TO = '.pg-to{width:' + R + 'px;min-height:' + C + 'px;background:#fff;color:#1B1B1B;font:16px/1.4 "Be Vietnam Pro","Segoe UI",Arial,sans-serif;padding:20px 44px 24px;position:relative;box-sizing:border-box}' +
  '.pg-to *{box-sizing:border-box;margin:0}.pg-to .dau{display:flex;align-items:center;height:118px;border-bottom:1.5px solid #A9A9A9}' +
  '.pg-to .logo{width:94px;height:94px;border-radius:20px;margin:0 32px 6px 40px;box-shadow:0 3px 12px rgba(90,60,20,.28);flex:none}.pg-to .doc{width:2px;height:74px;background:#B98A4A;flex:none}' +
  '.pg-to .tua{flex:1;text-align:center;padding-right:168px}.pg-to h1{font:700 42px/1.2 "Be Vietnam Pro","Segoe UI",Arial,sans-serif;color:#6B4312;letter-spacing:.5px}' +
  '.pg-to .ngay{display:flex;align-items:center;justify-content:center;gap:20px;font-size:19px;margin-top:4px;white-space:nowrap}.pg-to .ngay i{width:130px;height:2px;background:linear-gradient(90deg,rgba(201,146,46,0),#C9922E)}.pg-to .ngay i:last-child{background:linear-gradient(90deg,#C9922E,rgba(201,146,46,0))}' +
  '.pg-to .kh{display:grid;grid-template-columns:54% 2px 1fr;padding:14px 0;border-bottom:1.5px solid #A9A9A9;font-size:17.5px}.pg-to .kh p{display:grid;grid-template-columns:164px minmax(0,1fr);padding:2px 0 2px 16px}.pg-to .kh p span{overflow-wrap:anywhere;padding-right:16px}.pg-to .kh .v{background:#B98A4A}.pg-to .kh .dc{padding:4px 0 4px 40px;overflow-wrap:anywhere}.pg-to .kh .dc b{display:block;margin-bottom:6px}' +
  '.pg-to .khung{margin-top:20px;border:1.5px solid #B9A58A;border-radius:9px;overflow:hidden}.pg-to table{width:100%;border-collapse:collapse;border-spacing:0;table-layout:fixed;font-size:16.5px}' +
  '.pg-to th,.pg-to td{border:0;border-right:1.5px solid #B9A58A;border-bottom:1.5px solid #B9A58A;padding:10px 12px;vertical-align:middle;text-transform:none;letter-spacing:0;font-size:16.5px;line-height:1.3;overflow-wrap:anywhere;color:#1B1B1B}.pg-to th:last-child,.pg-to td:last-child{border-right:0}.pg-to tr:last-child td{border-bottom:0}' +
  '.pg-to th{background:#FCEEDD;font-weight:700;font-size:16.5px;text-align:center;padding:7px 4px}.pg-to th small{display:block;font-weight:400;font-size:14.5px;color:#1B1B1B}.pg-to td{text-align:center}.pg-to td.t{text-align:left;padding-left:16px}.pg-to td.s{text-align:right}.pg-to td.gc{text-align:left}.pg-to td.b{font-weight:700}' +
  '.pg-to .tc td{background:#FEF3E2;font-weight:700;font-size:18.5px}.pg-to .tc td:last-child{background:#FBDDA3;font-size:24px;text-align:left;padding-left:30px;white-space:nowrap}' +
  '.pg-to .duoi{display:grid;grid-template-columns:36% 2px 1fr;margin:15px 0 13px;font-size:17px}.pg-to .duoi p{display:grid;grid-template-columns:174px 1fr;padding:2px 0 2px 20px}.pg-to .duoi .v{background:#B98A4A}.pg-to .duoi .chu{display:grid;grid-template-columns:112px 1fr;padding:2px 0 2px 46px}.pg-to .duoi .chu em{font-style:italic;padding-top:1px}' +
  '.pg-to .nhac{background:#FEF0DA;border-radius:9px;color:#6B4312;font-weight:700;font-size:18.5px;text-align:center;padding:8px}.pg-to .nhac i{display:inline-block;width:23px;height:23px;line-height:20px;border:1.8px solid #6B4312;border-radius:50%;font:700 14px/20px Georgia,serif;margin-right:14px;vertical-align:1px}' +
  '.pg-to .ky{display:grid;grid-template-columns:repeat(3,1fr);margin-top:14px;padding-top:12px;border-top:1.5px solid #A9A9A9;text-align:center;font-size:17px}.pg-to .ky em{display:block;font-style:italic;font-size:15.5px}.pg-to .ky u{display:block;width:262px;height:70px;margin:0 auto;border-bottom:1.5px solid #333;text-decoration:none}';
function ngayChu(iso) { var m = /^(\d+)-(\d+)-(\d+)/.exec(iso || ''); return m ? 'Ngày ' + m[3] + ' Tháng ' + m[2] + ' Năm ' + m[1] : 'Ngày ..... Tháng ..... Năm .........'; }
function banTo(p) {
  var k = tinhPG(p), kh = p.khach;
  return '<div class="pg-to"><div class="dau"><img class="logo" src="icon-192.png" alt=""><div class="doc"></div><div class="tua"><h1>PHIẾU GIAO HÀNG</h1><div class="ngay"><i></i><span>' + ngayChu(p.ngay) + '</span><i></i></div></div></div>' +
    '<div class="kh"><div><p><b>Tên khách hàng:</b><span>' + esc(kh.ten) + '</span></p><p><b>Số điện thoại:</b><span>' + esc(kh.sdt) + '</span></p><p><b>Tên công ty:</b><span>' + esc(kh.congTy) + '</span></p></div><div class="v"></div><div class="dc"><b>Địa chỉ giao hàng:</b>' + esc(kh.diaChi) + '</div></div>' +
    '<div class="khung"><table><colgroup><col style="width:56px"><col><col style="width:74px"><col style="width:74px"><col style="width:96px"><col style="width:126px"><col style="width:138px"><col style="width:148px"></colgroup><tr><th>STT</th><th>Tên hàng hóa</th><th>ĐVT</th><th>Lô</th><th>Số lượng</th><th>Đơn giá<small>(Đã có VAT)</small></th><th>Thành tiền</th><th>Ghi chú</th></tr>' +
    k.dong.map(function (x, i) { return '<tr class="h"><td>' + (i + 1) + '</td><td class="t">' + esc(x.ten) + '</td><td>' + esc(x.dvt) + '</td><td>' + esc(x.lo) + '</td><td class="s">' + (x.sl ? sl(x.sl) : '') + '</td><td class="s">' + tien(x.gia) + '</td><td class="s b">' + tien(x.tt) + '</td><td class="gc">' + esc(x.gc) + '</td></tr>'; }).join('') +
    '<tr class="tc"><td colspan="6">Tổng cộng:</td><td colspan="2">' + tien(k.tong) + '</td></tr></table></div>' +
    '<div class="cuoi"><div class="duoi"><div><p><span>Số tiền đặt cọc:</span><span>' + (k.coc ? tien(k.coc) : '–') + '</span></p><p><span>Số tiền còn lại:</span><b>' + tien(k.con) + '</b></p></div><div class="v"></div><div class="chu"><b>Bằng chữ:</b><em>' + bangChu(k.tong) + '</em></div></div>' +
    '<div class="nhac"><i>i</i>Quý khách vui lòng kiểm tra kỹ thông tin trước khi thanh toán!</div>' +
    '<div class="ky"><div><b>Người giao hàng</b><em>(Ký, ghi rõ họ tên)</em><u></u></div><div><b>Khách hàng</b><em>(Ký, ghi rõ họ tên)</em><u></u></div><div><b>Người lập phiếu</b><em>(Ký, ghi rõ họ tên)</em><u></u></div></div></div></div>';
}
function tenTep(p, duoi) { return ('PhieuGiao-' + p.ngay + '-' + boDau(p.khach.ten || 'khach')).replace(/[^A-Za-z0-9-]+/g, '-').replace(/-+$/, '') + '.' + duoi; }

/* ---------- ảnh, PDF, in ---------- */
function nap() { return THU_VIEN.reduce(function (p, u) { return p.then(function () { if (document.querySelector('script[src="' + u + '"]')) return; return new Promise(function (ok, loi) { var s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = function () { s.remove(); loi(new Error('Chưa tải được thư viện, kiểm tra mạng rồi thử lại.')); }; document.head.appendChild(s); }); }); }, Promise.resolve()); }
function chup(p) {
  return nap().then(function () {
    var k = document.createElement('div'); k.style.cssText = 'position:fixed;left:-10000px;top:0;z-index:-1'; k.innerHTML = '<style>' + CSS_TO + '</style>' + banTo(p); document.body.appendChild(k);
    var to = k.querySelector('.pg-to'), im = k.querySelector('img');
    return Promise.all([document.fonts ? document.fonts.ready : 0, im.complete ? 0 : new Promise(function (ok) { im.onload = im.onerror = ok; })]).then(function () {
      var t0 = to.getBoundingClientRect().top, moc = [].slice.call(to.querySelectorAll('tr.h')).map(function (e) { return Math.floor(e.getBoundingClientRect().top - t0); }), H = to.offsetHeight;
      return html2canvas(to, { scale: 2, useCORS: true, backgroundColor: '#FFFFFF', logging: false }).then(function (cv) { k.remove(); return { cv: cv, moc: moc, H: H }; });
    }).catch(function (e) { k.remove(); throw e; });
  });
}
function xuatAnh(p) { return chup(p).then(function (r) { return new Promise(function (ok) { r.cv.toBlob(function (b) { ok(new File([b], tenTep(p, 'jpg'), { type: 'image/jpeg' })); }, 'image/jpeg', 0.92); }); }); }
function xuatPDF(p) {
  return chup(p).then(function (r) {
    // Nhiều hàng quá một trang: chỉ cắt giữa hai dòng; dòng cuối, phần tiền và chữ ký luôn nằm chung trang. Từ trang 2 chừa lề trên
    // Dư chút ít thì thu nhỏ cho vừa một trang
    if (r.H > C && r.H <= C * 1.35) { var m = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', orientation: 'landscape', compress: true }), w = 297 * C / r.H; m.addImage(r.cv.toDataURL('image/jpeg', 0.92), 'JPEG', (297 - w) / 2, 0, w, 210); return new File([m.output('blob')], tenTep(p, 'pdf'), { type: 'application/pdf' }); }
    var cat = [0], LE = 34; while (r.H - cat[cat.length - 1] > C - (cat.length > 1 ? LE : 0)) { var a = cat[cat.length - 1], ca = C - (cat.length > 1 ? LE : 0); cat.push(r.moc.filter(function (y) { return y > a && y <= a + ca; }).pop() || a + ca); }
    var pdf = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', orientation: 'landscape', compress: true }), s = r.cv.width / R;
    cat.forEach(function (y0, i) {
      var h = (i + 1 < cat.length ? cat[i + 1] : r.H) - y0, c = document.createElement('canvas'); c.width = r.cv.width; c.height = Math.round(C * s);
      var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(r.cv, 0, Math.round(y0 * s), c.width, Math.round(h * s), 0, i ? Math.round(LE * s) : 0, c.width, Math.round(h * s));
      if (i) pdf.addPage(); pdf.addImage(c.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 297, 210);
    });
    return new File([pdf.output('blob')], tenTep(p, 'pdf'), { type: 'application/pdf' });
  });
}
function trangIn(p) {
  var goc = location.href.replace(/[#?].*$/, '').replace(/[^/]*$/, '');
  return '<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><base href="' + esc(goc) + '"><title>' + esc(tenTep(p, 'pdf').slice(0, -4)) + '</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:ital,wght@0,400;0,700;1,400&display=swap"><style>@page{size:A4 landscape;margin:9mm 0 0}@page :first{margin:0}html,body{margin:0}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}' + CSS_TO + '.pg-to{min-height:0}.pg-to tr,.pg-to .cuoi{break-inside:avoid}.pg-to .tc{break-before:avoid}.pg-to{padding-bottom:0}</style></head><body>' + banTo(p) + '</body></html>';
}
function inPhieu(p) {
  var cu = document.getElementById('pg-in'); if (cu) cu.remove();
  var f = document.createElement('iframe'); f.id = 'pg-in'; f.setAttribute('aria-hidden', 'true'); f.style.cssText = 'position:fixed;left:-10000px;top:0;width:1120px;height:792px;border:0';
  f.onload = function () { var w = f.contentWindow; Promise.race([w.document.fonts ? w.document.fonts.ready : 0, new Promise(function (ok) { setTimeout(ok, 3000); })]).then(function () { var to = w.document.querySelector('.pg-to'), H = to.offsetHeight; if (H > C - 4 && H <= C * 1.35) { to.style.zoom = (C - 4) / H; to.style.margin = '0 auto'; } w.focus(); w.print(); }); };
  f.srcdoc = trangIn(p); document.body.appendChild(f);
}

/* ---------- gửi ---------- */
function laDT() { return /Android|iPhone|iPad/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1); }
function tai(f) { var a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 8000); }
function sangPng(f) { return new Promise(function (ok, hong) { var i = new Image(); i.onload = function () { var c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); URL.revokeObjectURL(i.src); c.toBlob(ok, 'image/png'); }; i.onerror = hong; i.src = URL.createObjectURL(f); }); }
// Máy tính: tải ảnh về và chép sẵn để dán vào Zalo. Phải gọi clipboard ngay lúc bấm (Safari đòi), ảnh đưa vào sau
function guiMayTinh(viec) {
  var chep = navigator.clipboard && window.ClipboardItem && window.isSecureContext, ok = null;
  if (chep) { try { var png = viec.then(sangPng); png.catch(function () {}); ok = navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]); } catch (e) { ok = null; } }
  return viec.then(function (f) {
    tai(f); return (ok || Promise.reject()).then(function () { tb('Đã chép ảnh phiếu. Mở Zalo, chọn khách, bấm Ctrl+V (MacBook: Cmd+V) rồi gửi'); }, function () { tb('Đã tải ảnh về máy, kéo ảnh vào Zalo để gửi khách'); });
  });
}
// Điện thoại: hiện tệp kèm nút gửi, bấm nút là cử chỉ mới nên máy luôn cho mở bảng chia sẻ
function hopGui(f) {
  var cu = document.getElementById('pg-anh'); if (cu) cu.remove(); var anh = f.type === 'image/jpeg', u = URL.createObjectURL(f), chia = navigator.share && navigator.canShare && navigator.canShare({ files: [f] });
  if (!anh && !chia) return tai(f);
  var h = document.createElement('div'); h.id = 'pg-anh'; h.setAttribute('role', 'dialog'); h.setAttribute('aria-label', 'Gửi phiếu giao hàng');
  h.innerHTML = '<div class="k">' + (anh ? '<img alt="Ảnh phiếu giao hàng">' : '<p>Đã tạo xong tệp<br><b>' + esc(f.name) + '</b></p>') + '</div><div class="n">' + (anh ? '<small>' + (chia ? 'Bấm Gửi qua Zalo rồi chọn Zalo. Hoặc n' : 'N') + 'hấn giữ ảnh để lưu vào máy.</small>' : '') + (chia ? '<button data-g>Gửi qua Zalo</button>' : '') + (anh ? '' : '<button data-t>Tải về máy</button>') + '<button data-d>Đóng</button></div>';
  if (anh) h.querySelector('img').src = u; document.body.appendChild(h);
  var x = function () { h.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 1000); };
  h.onclick = function (e) {
    var b = e.target.closest('button'); if (!b) return; if (b.dataset.d != null) return x(); if (b.dataset.t != null) { tai(f); return x(); }
    navigator.share({ files: [f] }).then(x, function (l) { if (l && l.name !== 'AbortError') { tb('Máy chưa cho gửi thẳng, bạn lưu về máy rồi gửi trong Zalo'); if (!anh) tai(f); } });
  };
}

/* ---------- màn hình ---------- */
var CSS = '#pgh{position:fixed;inset:0;z-index:96;background:#F4EFE6;color:#2A2218;display:flex;flex-direction:column;font:14px/1.45 "Be Vietnam Pro",system-ui,sans-serif}#pgh [hidden]{display:none!important}' +
  '#pgh header{display:flex;align-items:center;gap:10px;padding:10px 16px;background:#fff;border-bottom:1px solid #E6DCC8}#pgh header b{flex:1;font-size:17px;color:#6B4312;white-space:nowrap}#pgh .x{background:#F2ECE0;width:40px;height:40px;border-radius:50%;font:26px/1 Arial,sans-serif;color:#5A4C36;flex:none}' +
  '#pgh .tab{display:flex;gap:6px}#pgh .tab button{border:1px solid #D9CBAE;background:#fff;border-radius:999px;padding:8px 14px;color:#5A4C36;white-space:nowrap}#pgh .tab button[aria-pressed=true]{background:#8C5F1E;border-color:#8C5F1E;color:#fff}' +
  '#pgh .than{flex:1;overflow:auto;display:grid;grid-template-columns:minmax(0,600px) minmax(0,1fr);gap:18px;padding:16px;align-content:start}' +
  '#pgh fieldset{border:1px solid #E2D6BE;border-radius:14px;background:#fff;padding:12px 14px;margin:0 0 12px;min-width:0}#pgh legend{font-weight:700;color:#8C5F1E;padding:0 6px;font-size:14px}' +
  '#pgh label{display:flex;flex-direction:column;font-size:12.5px;color:#6B5D45;gap:3px;min-width:0}#pgh input{font:inherit;font-size:14px;color:#2A2218;border:1px solid #D9CBAE;border-radius:9px;padding:8px 9px;background:#FFFDF9;width:100%;box-sizing:border-box;min-width:0}#pgh input:focus-visible,#pgh button:focus-visible{outline:2px solid #B98A3A;outline-offset:1px}#pgh .loi input{border-color:#C62828}' +
  '#pgh .hai{display:grid;grid-template-columns:1fr 1fr;gap:8px 12px}#pgh .ca{grid-column:1/-1}' +
  '#pgh .mh{border:1px solid #EADFC9;border-radius:12px;padding:10px;margin-bottom:10px;background:#FFFDF9}#pgh .mh .l1{display:grid;grid-template-columns:22px minmax(0,1fr) 40px;gap:8px;align-items:center}#pgh .mh .l1 b{color:#8C5F1E;text-align:center}#pgh .mh .l2{display:grid;grid-template-columns:1fr 1fr 1.3fr 1fr 1.5fr;gap:8px;margin-top:8px}#pgh .mh .bo{height:40px;font:26px/1 Arial,sans-serif;color:#B04040}#pgh .mh .kq{margin-top:7px;display:flex;justify-content:space-between;gap:10px;font-size:12.5px;color:#7A6B52}#pgh .mh .kq b{color:#5E3E10;font-size:14px;white-space:nowrap}' +
  '#pgh .hang{display:flex;flex-wrap:wrap;gap:8px}#pgh .chip2{border:1px solid #D9CBAE;background:#FFFDF9;border-radius:999px;padding:8px 14px;font-size:13px;color:#5A4C36}' +
  '#pgh .tong{margin-top:12px;border-top:1px solid #EADFC9;padding-top:10px}#pgh .tong p{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:0 0 7px}#pgh .tong p b{font-size:16px;color:#5E3E10}#pgh .tong input{width:150px;text-align:right}#pgh .tong em{color:#7A6B52;font-size:13px}#pgh .am b{color:#C62828!important}' +
  '#pgh .xem{background:#E3DAC9;border-radius:14px;padding:12px;overflow:hidden;align-self:start;position:sticky;top:0}#pgh .xem .co{transform-origin:0 0;width:' + R + 'px}' +
  '#pgh footer{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;padding:10px 16px calc(10px + env(safe-area-inset-bottom));background:#fff;border-top:1px solid #E6DCC8}#pgh footer button{border:1px solid #D9CBAE;background:#fff;border-radius:10px;padding:10px 16px;font-weight:600;color:#5A4C36}#pgh footer .chinh{background:#8C5F1E;border-color:#8C5F1E;color:#fff}#pgh footer button:disabled{opacity:.55}#pgh .tb{margin-right:auto;align-self:center;color:#2D7A3E;font-size:13px}#pgh .tb.loi{color:#C62828}' +
  '#pgh .pg-gia{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px 12px;padding:6px 14px;font-size:13px;color:#6B5D45;background:#FBF7EF}#pgh .pg-gia.cu{background:#FFF1CC;color:#5A3B00;font-weight:600}#pgh .pg-gia button{border:1px solid #A9792E;background:#fff;color:#5A3B00;border-radius:999px;padding:6px 14px}#pgh .dbo{margin:0 0 10px;color:#6B5D45;font-size:13px}' +
  '#pgh .ls{grid-column:1/-1;max-width:860px;width:100%;margin:0 auto}#pgh .ls article{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;align-items:center;background:#fff;border:1px solid #E2D6BE;border-radius:14px;padding:12px 14px;margin-bottom:10px}#pgh .ls small{color:#7A6B52}#pgh .ls input{margin-bottom:12px}' +
  '#pg-anh{position:fixed;inset:0;z-index:300;background:rgba(20,14,6,.97);display:flex;flex-direction:column;color:#fff;font:15px/1.45 "Be Vietnam Pro",system-ui,sans-serif}#pg-anh .k{flex:1;overflow:auto;padding:14px;display:grid;align-items:center;text-align:center}#pg-anh img{width:100%;display:block;border-radius:6px}#pg-anh .n{padding:10px 14px calc(12px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:8px;text-align:center}#pg-anh button{border:1px solid rgba(255,255,255,.4);color:#fff;border-radius:12px;padding:12px;font-weight:600}#pg-anh [data-g]{background:#0068FF;border-color:#0068FF}' +
  '@media(max-width:900px){#pgh .than{grid-template-columns:minmax(0,1fr);padding:10px}#pgh .xem{position:static}#pgh footer button{flex:1 1 30%;padding:11px 8px}#pgh .tb{flex-basis:100%}#pgh .tb:empty{display:none}#pgh input{font-size:16px}}' +
  '@media(max-width:560px){#pgh .mh .kq{flex-direction:column;gap:2px}#pgh .mh .kq b{text-align:right}#pgh header{padding:8px 10px;gap:8px}#pgh header b{font-size:15px}#pgh .tab button{padding:8px 11px;font-size:13px}#pgh .mh .l2{grid-template-columns:1fr 1fr}#pgh .mh .l2 .g{grid-column:auto}#pgh .mh .l2 .n{grid-column:1/-1}#pgh .ls article{grid-template-columns:1fr}}';

// o: { tk, ds, tim(ma), timGan(ma), dongPhoi(), bg (báo giá chuyển sang, có thể không có) }
function mo(o) {
  if (d) dong(); O = o; P = docLS('_nhap', null) || moi(); if (o.bg && !hoiBo()) o.bg = null;
  if (!document.getElementById('pg-css')) { var st = document.createElement('style'); st.id = 'pg-css'; st.textContent = CSS + CSS_TO; document.head.appendChild(st); }
  d = document.createElement('div'); d.id = 'pgh'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Phiếu giao hàng');
  d.innerHTML = '<header><b>Phiếu giao hàng</b><div class="tab"><button data-v="lap">Lập phiếu</button><button data-v="ls">Đã lưu</button></div><button class="x" data-v="dong" aria-label="Đóng">×</button></header><div class="pg-gia" role="status"></div><div class="than"></div><footer></footer><datalist id="pg-hang"></datalist><datalist id="pg-dvt">' + DVT.map(function (x) { return '<option value="' + x + '">'; }).join('') + '</datalist>';
  document.body.appendChild(d); ganSK(); addEventListener('resize', xemSau);
  if (o.bg) P = tuBaoGia(o.bg); lap(); veGia(); addEventListener('pg-gia', giaMoi); dongBo();
}
function veGia() { var e = d && d.querySelector('.pg-gia'), k = DuLieu.tinhTrang(); if (!e) return; e.classList.toggle('cu', k.cu); e.innerHTML = '<span>' + esc(k.chu) + '</span>' + (k.cu && !k.cho ? '<button data-v="gia">Lấy lại giá</button>' : ''); }
// Có giá mới: chỉ đổi đơn giá app tự điền, giá người dùng gõ hoặc từ báo giá chuyển sang thì giữ nguyên
function giaMoi() {
  if (!d) return; veGia(); var n = 0;
  P.dong.forEach(function (x, i) { var g = x.giaTu && x.ma && O.tim(x.ma); if (!g || !g.gia || docTien(x.gia) === g.gia) return; x.gia = g.gia; n++; var o = d.querySelector('.mh[data-i="' + i + '"] [data-f=gia]'); if (o) o.value = tien(g.gia); });
  if (n && d.querySelector('.ds')) { capNhat(); xemSau(); tb('Đã cập nhật đơn giá mới cho ' + n + ' dòng'); }
}
function dong() { if (!d) return; giuNhap(); clearTimeout(henXem); removeEventListener('resize', xemSau); removeEventListener('pg-gia', giaMoi); d.remove(); d = null; }
function coGi() { var k = P.khach; return !!(k.ten || k.sdt || k.congTy || k.diaChi || docTien(P.coc) || P.dong.some(coHang)); }
function giuNhap() { if (P) ghiLS('_nhap', coGi() ? P : null); }
function tb(t, loi) { var e = d && d.querySelector('.tb'); if (!e) return; e.textContent = t; e.classList.toggle('loi', !!loi); clearTimeout(tb.h); tb.h = setTimeout(function () { e.textContent = ''; }, 7000); }
function o1(nhan, k, v, them) { return '<label>' + nhan + '<input data-k="' + k + '" value="' + esc(v) + '" autocomplete="off" ' + (them || '') + '></label>'; }
function tabChon(v) { d.querySelectorAll('.tab [data-v]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === v); }); }
function lap() {
  tabChon('lap'); var k = P.khach, cu = hangCu();
  d.querySelector('#pg-hang').innerHTML = Object.keys(cu).concat(O.ds.map(function (g) { return 'GẠCH ' + g.ma; })).map(function (x) { return '<option value="' + esc(x) + '">'; }).join('');
  d.querySelector('.than').innerHTML = '<div><fieldset><legend>Khách hàng</legend><div class="hai">' + o1('Tên khách hàng', 'khach.ten', k.ten) + o1('Số điện thoại', 'khach.sdt', k.sdt, 'inputmode="tel"') + o1('Tên công ty (nếu có)', 'khach.congTy', k.congTy) + o1('Ngày giao', 'ngay', P.ngay, 'type="date"') + '<div class="ca">' + o1('Địa chỉ giao hàng', 'khach.diaChi', k.diaChi) + '</div></div></fieldset>' +
    '<fieldset><legend>Hàng hóa</legend><div class="ds"></div><div class="hang"><button class="chip2" data-v="them">+ Thêm hàng</button><button class="chip2" data-v="phoi">Lấy gạch đang phối</button></div>' +
    '<div class="tong"><p><span>Tổng cộng</span><b data-r="tong"></b></p><p><label for="pg-coc" style="font-size:14px">Tiền đặt cọc</label><input id="pg-coc" data-k="coc" data-tien inputmode="numeric" placeholder="0" value="' + (docTien(P.coc) ? tien(docTien(P.coc)) : '') + '"></p><p data-r="hcon"><span>Còn lại</span><b data-r="con"></b></p><em data-r="chu"></em></div></fieldset></div><div class="xem" aria-label="Xem trước phiếu"><div class="co"></div></div>';
  d.querySelector('footer').innerHTML = '<span class="tb" aria-live="polite"></span><button data-v="moi">Phiếu mới</button><button data-v="luu">Lưu</button>' + (laDT() ? '' : '<button data-v="in">In phiếu</button>') + '<button data-v="pdf">Xuất PDF</button><button class="chinh" data-v="jpg">Gửi ảnh Zalo</button>';
  veDong(); veXem();
}
function veDong() {
  d.querySelector('.ds').innerHTML = P.dong.map(function (x, i) {
    var f = function (nhan, k, v, them, lop) { return '<label class="' + (lop || '') + '">' + nhan + '<input data-f="' + k + '" value="' + esc(v) + '" autocomplete="off" ' + (them || '') + '></label>'; };
    return '<div class="mh" data-i="' + i + '"><div class="l1"><b>' + (i + 1) + '</b><input data-f="ten" list="pg-hang" value="' + esc(x.ten) + '" placeholder="Gõ mã gạch hoặc tên hàng" aria-label="Tên hàng hóa dòng ' + (i + 1) + '" autocomplete="off"><button class="bo" data-v="bo" aria-label="Bỏ dòng ' + (i + 1) + '">×</button></div><div class="l2">' +
      f('Số lượng', 'sl', x.sl, 'inputmode="decimal" placeholder="4,32"') + f('ĐVT', 'dvt', x.dvt, 'list="pg-dvt"') + f('Đơn giá (có VAT)', 'gia', docTien(x.gia) ? tien(docTien(x.gia)) : '', 'data-tien inputmode="numeric"', 'g') + f('Lô', 'lo', x.lo) + f('Ghi chú', 'gc', x.gc, '', 'n') + '</div><div class="kq"></div></div>';
  }).join(''); capNhat();
}
// Chỉ thay chữ kết quả, không vẽ lại ô nhập để giữ con trỏ đang gõ
function capNhat() {
  d.querySelectorAll('.mh').forEach(function (r) {
    var x = P.dong[+r.dataset.i], s = docSL(x.sl), t = docTien(x.gia), g = gach(x.ten);
    r.querySelector('.kq').innerHTML = '<span>' + (g ? 'Gạch ' + g.rong / 10 + 'x' + g.dai / 10 + (g.vien ? ', ' + g.vien + ' viên/thùng' : '') + (g.gia ? ', niêm yết ' + tien(g.gia) + ' đ/m²' : '') : '') + '</span><b>' + (s && t ? sl(s) + ' × ' + tien(t) + ' = ' + tien(s * t) + ' đ' : '') + '</b>';
  });
  var k = tinhPG(P), q = function (n) { return d.querySelector('[data-r="' + n + '"]'); };
  q('tong').textContent = tien(k.tong) + ' đ'; q('con').textContent = tien(k.con) + ' đ'; q('hcon').classList.toggle('am', k.con < 0); q('chu').textContent = k.tong ? bangChu(k.tong) : '';
}
function veXem() { var x = d && d.querySelector('.xem'); if (!x) return; var co = x.querySelector('.co'), s = Math.min(1, (x.clientWidth - 24) / R); co.innerHTML = banTo(P); co.style.transform = 'scale(' + s + ')'; x.style.height = Math.ceil(co.firstChild.offsetHeight * s + 24) + 'px'; }
var henXem; function xemSau() { clearTimeout(henXem); henXem = setTimeout(function () { veXem(); giuNhap(); }, 250); }
function kiem() {
  var k = tinhPG(P); if (!tri(P.khach.ten)) return ['Nhập tên khách hàng trước.', '[data-k="khach.ten"]']; if (!k.dong.length) return ['Thêm ít nhất một mặt hàng.', '[data-f=ten]'];
  for (var i = 0; i < P.dong.length; i++) { var x = P.dong[i], r = '.mh[data-i="' + i + '"] '; if (!coHang(x)) continue; if (!tri(x.ten)) return ['Dòng ' + (i + 1) + ' chưa có tên hàng.', r + '[data-f=ten]']; if (!docSL(x.sl)) return ['Dòng ' + (i + 1) + ' chưa có số lượng.', r + '[data-f=sl]']; if (tri(x.gia) === '') return ['Dòng ' + (i + 1) + ' chưa có đơn giá (hàng tặng thì gõ 0).', r + '[data-f=gia]']; }
  if (k.con < 0) return ['Tiền đặt cọc đang lớn hơn tổng cộng.', '[data-k=coc]']; return null;
}
// Mỗi phiếu lạc đà chỉ nhảy một lần, lưu lại thì thôi
var daMung = '';
function mung(p) {
  if (!d || daMung === p.id || !window.PG || !PG.chucMung) return; daMung = p.id; var k = tinhPG(p);
  PG.chucMung({ con: 'lacda', chu: 'Giao hàng thôi!', phu: 'Đã lưu phiếu của ' + p.khach.ten, o: [['Mặt hàng', k.dong.length], ['Tổng tiền', Math.round(k.tong / 1e4) / 100, ' tr'], ['Còn thu', Math.round(k.con / 1e4) / 100, ' tr']] });
}
function luuVa(v) {
  var l = kiem(); if (l) { tb(l[0], true); var i = d.querySelector(l[1]); if (i) i.focus(); return; }
  var p = JSON.parse(JSON.stringify(P)); p.dong = p.dong.filter(coHang); p.tong = tinhPG(p).tong;
  var ok = luu(p); if (!v) tb(ok ? 'Đang lưu phiếu của ' + p.khach.ten + '…' : 'Máy không cho lưu, đang gửi lên bảng tính…', !ok);
  gui(p).then(function (len) {
    if (v) { if (!len && !ok) tb('Phiếu này chưa lưu được, đừng đóng màn hình trước khi có mạng.', true); return; }
    if (len) { tb('Đã lưu phiếu của ' + p.khach.ten + ', máy nào cũng mở lại được'); mung(p); } else tb(ok ? 'Mới lưu trên máy này. Chưa gửi lên bảng tính được, lần mở sau app tự gửi lại' : 'Chưa lưu được phiếu. Kiểm tra mạng rồi bấm Lưu lại.', !ok);
  });
  if (v) xuat(v, p);
}
function xuat(v, p) {
  if (v === 'in') return inPhieu(p);
  tb(v === 'pdf' ? 'Đang tạo tệp PDF…' : 'Đang tạo ảnh phiếu…'); var nut = d.querySelectorAll('[data-v=pdf],[data-v=jpg]'); nut.forEach(function (b) { b.disabled = true; });
  var viec = v === 'pdf' ? xuatPDF(p) : xuatAnh(p), sau = laDT() ? viec.then(function (f) { tb(''); hopGui(f); }) : v === 'jpg' ? guiMayTinh(viec) : viec.then(function (f) { tai(f); tb('Đã tải ' + f.name); });
  sau.catch(function (e) { console.error(e); tb(e && e.message || 'Chưa tạo được, bạn thử lại nhé.', true); }).then(function () { nut.forEach(function (b) { b.disabled = false; }); });
}
function lichSu() {
  giuNhap(); tabChon('ls'); d.querySelector('footer').innerHTML = '<span class="tb" aria-live="polite"></span><button class="chinh" data-v="lap">Quay lại lập phiếu</button>';
  d.querySelector('.than').innerHTML = '<div class="ls"><input type="search" placeholder="Tìm tên khách, số điện thoại, địa chỉ, mã hàng" aria-label="Tìm phiếu"><p class="dbo" role="status">Đang lấy phiếu từ bảng tính…</p><div class="kqls"></div></div>'; veLS('');
  dongBo().then(function (ok) { var e = d && d.querySelector('.dbo'); if (!e) return; e.textContent = ok ? 'Phiếu của tài khoản này, lấy từ bảng tính chung cho mọi máy.' : 'Chưa nối được bảng tính. Đang hiện phiếu lưu trên máy này.'; veLS(d.querySelector('.ls input').value); });
}
function veLS(q) {
  q = boDau(q).toLowerCase().trim(); var l = ds().filter(function (p) { return !q || boDau([p.khach.ten, p.khach.sdt, p.khach.congTy, p.khach.diaChi].concat(p.dong.map(function (x) { return x.ten; })).join(' ')).toLowerCase().indexOf(q) >= 0; });
  d.querySelector('.kqls').innerHTML = l.map(function (p) { var k = tinhPG(p); return '<article data-id="' + esc(p.id) + '"><div><b>' + esc(p.khach.ten) + '</b> <small>' + esc(p.khach.sdt) + '</small><br><small>' + esc(p.ngay.split('-').reverse().join('/')) + (p.khach.diaChi ? ' · ' + esc(p.khach.diaChi) : '') + ' · ' + k.dong.length + ' mặt hàng' + (p.len ? '' : ' · chưa lên bảng tính') + '</small><br><b style="color:#5E3E10">' + tien(k.tong) + ' đ</b>' + (k.coc ? ' <small>còn lại ' + tien(k.con) + ' đ</small>' : '') + '</div><div class="hang"><button class="chip2" data-v="mo">Mở lại</button><button class="chip2" data-v="chep">Lập phiếu giống vầy</button><button class="chip2" data-v="lpdf">PDF</button><button class="chip2" data-v="ljpg">Ảnh Zalo</button><button class="chip2" data-v="xoa" style="color:#B04040">Xoá</button></div></article>'; }).join('') || '<p>' + (q ? 'Không tìm thấy phiếu nào.' : 'Chưa có phiếu nào được lưu.') + '</p>';
}
function hoiBo() { return !coGi() || ds().some(function (x) { return x.id === P.id; }) || confirm('Phiếu giao' + (tri(P.khach.ten) ? ' của ' + tri(P.khach.ten) : ' đang nhập') + ' chưa lưu. Bỏ phiếu này?'); }
function themTrong() { P.dong.push(trong()); veDong(); var a = d.querySelectorAll('.mh [data-f=ten]'); a[a.length - 1].focus(); }
function ganSK() {
  d.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var v = b.dataset.v, a = b.closest('article'), p = a && ds().find(function (x) { return x.id === a.dataset.id; });
    if (v === 'gia') { b.disabled = true; b.textContent = 'Đang lấy…'; O.thuGia().then(veGia); } else if (v === 'dong') dong(); else if (v === 'lap') lap(); else if (v === 'ls') lichSu();
    else if (v === 'them') themTrong();
    else if (v === 'bo') { P.dong.splice(+b.closest('.mh').dataset.i, 1); if (!P.dong.length) P.dong.push(trong()); veDong(); xemSau(); }
    else if (v === 'phoi') { var l = O.dongPhoi(), co = P.dong.filter(coHang), n = 0; l.forEach(function (x) { if (co.some(function (y) { return maTrong(y.ten) === x.ma; })) return; co.push(dongGach(x.ma, x.m2)); n++; }); P.dong = co.length ? co : [trong()]; veDong(); xemSau(); tb(n ? 'Đã thêm ' + n + ' mã, bạn nhập số lượng và xem lại đơn giá' : 'Không có mã mới trong phòng đang phối'); }
    else if (v === 'moi') { if (hoiBo()) { P = moi(); lap(); giuNhap(); } }
    else if (v === 'luu') luuVa(); else if (v === 'in' || v === 'pdf' || v === 'jpg') luuVa(v);
    else if (!p) return;
    else if (v === 'mo') { if (P.id === p.id || hoiBo()) { P = p; lap(); } }
    else if (v === 'chep') { if (hoiBo()) { P = Object.assign(p, { id: moi().id, ngay: homNay(), coc: '' }); lap(); } }
    else if (v === 'lpdf') xuat('pdf', p); else if (v === 'ljpg') xuat('jpg', p);
    else if (v === 'xoa' && confirm('Xoá phiếu giao của ' + p.khach.ten + '?')) { xoaPhieu(p.id); veLS(d.querySelector('.ls input').value); }
  });
  d.addEventListener('input', function (e) {
    var i = e.target, r = i.closest('.mh'); if (i.type === 'search') return veLS(i.value);
    if (i.dataset.tien != null) { var sau = i.value.length - i.selectionEnd, so = i.value.replace(/\D/g, ''); i.value = so === '' ? '' : tien(+so); var c = Math.max(0, i.value.length - sau); i.setSelectionRange(c, c); }
    if (r) { var x = P.dong[+r.dataset.i], f = i.dataset.f; x[f] = i.value; if (f === 'gc') x.gcTay = tri(i.value) ? 1 : 0; else if (f === 'sl' || f === 'dvt') { tuGhi(x); r.querySelector('[data-f=gc]').value = x.gc; } }
    else if (i.dataset.k) { var a = i.dataset.k.split('.'); if (a[1]) P[a[0]][a[1]] = i.value; else P[a[0]] = i.value; } else return;
    capNhat(); xemSau();
  });
  // Rời ô tên hàng: nhận ra mã gạch thì điền tên, đơn vị, giá niêm yết; hàng đã từng nhập thì điền như lần trước
  d.addEventListener('change', function (e) {
    var i = e.target, r = i.closest('.mh'); if (!r || i.dataset.f !== 'ten') return; var x = P.dong[+r.dataset.i], t = tri(i.value), m = maTrong(t), g = m && (O.tim(m) || (/^\d{4}[A-Z]+\d+/.test(m) && O.timGan(m))), cu = hangCu()[t.toUpperCase()];
    var laCu = x.ma; if (g) { x.ten = 'GẠCH ' + g.ma; x.dvt = 'M2'; if (laCu !== g.ma && (x.giaTu || !docTien(x.gia))) { x.gia = g.gia || ''; x.giaTu = 1; } x.ma = g.ma; }
    else { x.ma = ''; if (cu && !docTien(x.gia)) { x.dvt = cu.dvt; x.gia = cu.gia; if (!tri(x.gc)) { x.gc = cu.gc; x.gcTay = tri(cu.gc) ? 1 : 0; } } }
    tuGhi(x); ['ten', 'dvt', 'gc'].forEach(function (f) { r.querySelector('[data-f=' + f + ']').value = x[f]; }); r.querySelector('[data-f=gia]').value = docTien(x.gia) ? tien(docTien(x.gia)) : ''; capNhat(); xemSau();
  });
  d.addEventListener('input', function (e) { if (e.target.dataset.f === 'gia') P.dong[+e.target.closest('.mh').dataset.i].giaTu = 0; });
}
window.PhieuGiao = { mo: mo, tinhPG: tinhPG, bangChu: bangChu, docSL: docSL, xuatPDF: xuatPDF, xuatAnh: xuatAnh, trangIn: trangIn };
})();
