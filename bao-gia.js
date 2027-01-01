// Báo giá cho tài khoản được phép (CAU_HINH.baoGia, và tài khoản quản lý).
// Một dữ liệu duy nhất (tinhBG) dùng chung cho màn hình, PDF và Excel nên không lệch giá.
// Lịch sử lưu trên máy và trên bảng tính riêng tư của app (Apps Script), máy nào đăng nhập cùng tài khoản cũng thấy.
(function () {
'use strict';
var THU_VIEN = {
  pdf: ['https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.2/jspdf.umd.min.js'],
  xls: ['https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js']
};
var GHI_CHU = 'Đơn giá đã bao gồm VAT.\nGiá trên chỉ có giá trị trong thời hạn báo giá.\nSố lượng thực tế có thể điều chỉnh theo khối lượng thi công.\nVui lòng liên hệ nhân viên tư vấn để được hỗ trợ chi tiết.';
var O = null, BG = null, d = null;

function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function so(n) { return Math.round(n || 0).toLocaleString('vi-VN'); }
function ngayVN(iso) { var t = new Date(iso); return ('0' + t.getDate()).slice(-2) + '/' + ('0' + (t.getMonth() + 1)).slice(-2) + '/' + t.getFullYear(); }
function boDau(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D'); }
function nap(ds) { return ds.reduce(function (p, u) { return p.then(function () { if (document.querySelector('script[src="' + u + '"]')) return; return new Promise(function (ok, loi) { var s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = function () { s.remove(); loi(new Error('Chưa tải được thư viện, kiểm tra mạng rồi thử lại.')); }; document.head.appendChild(s); }); }); }, Promise.resolve()); }
function khoa() { return 'pg_bg_' + O.tk.u; }
function dsMay() { try { return JSON.parse(localStorage.getItem(khoa())) || []; } catch (e) { return []; } }
function ghiMay(l) { try { localStorage.setItem(khoa(), JSON.stringify(l.slice(0, 300))); return true; } catch (e) { return false; } }
function nho(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem('pg_bgc_' + O.tk.u))[k]; var x = JSON.parse(localStorage.getItem('pg_bgc_' + O.tk.u) || '{}'); x[k] = v; localStorage.setItem('pg_bgc_' + O.tk.u, JSON.stringify(x)); } catch (e) {} }

/* ---------- tính toán: một chỗ duy nhất ---------- */
// Báo giá tính theo m²: giá niêm yết đ/m², số lượng m², giá sau giảm đ/m² = giá niêm yết × (1 − % giảm), làm tròn đồng
function lam2(n) { return Math.round((+n || 0) * 100) / 100; }
function soM2(n) { return (+n || 0).toLocaleString('vi-VN', { maximumFractionDigits: 2 }); }
function dongTu(g) {
  var vt = g.vien || 0, m2v = g.rong * g.dai / 1e6;
  return { ma: g.ma, ten: O.tenSP(g), qc: g.rong + ' x ' + g.dai + ' mm' + (vt ? ' (' + vt + ' viên/thùng)' : ''), vt: vt, m2v: m2v, gia: g.gia || 0, dv: 'm2', anh: g.anh && g.anh[0] || '' };
}
// Dòng cũ theo thùng (báo giá đã lưu trước đây, hoặc gạch đang phối đưa sang theo thùng) → đổi sang m²
function doiCu(x) {
  if (!x || x.dv === 'm2' || (x.gia == null && x.thung == null && x.le == null)) return x;
  var y = Object.assign({}, x), vt, m2v;
  if (x.gia != null) { vt = x.vt || 0; m2v = x.m2v || 0; y.gia = vt && m2v ? Math.round(x.gia / (vt * m2v)) : 0; y.dv = 'm2'; }
  else { var g = O.tim(x.ma); vt = g ? g.vien || 0 : 0; m2v = g ? g.rong * g.dai / 1e6 : 0; }
  if (y.m2 == null || y.m2 === '') y.m2 = (x.thung === '' || x.thung == null) && !x.le ? '' : lam2(((+x.thung || 0) * vt + (+x.le || 0)) * m2v);
  delete y.thung; delete y.le; return y;
}
function tinhBG(bg) {
  var r = bg.dong.filter(function (x) { return x.ma; }).map(function (x) {
    x = doiCu(x);
    var g = x.gia == null ? O.tim(x.ma) : null, z = g ? dongTu(g) : x.gia != null ? x : null;
    if (!z) return { ma: x.ma, thieu: true, m2: lam2(x.m2), ck: +x.ck || 0, gia: 0, giaSau: 0, niemYet: 0, thanhTien: 0 };
    var m2 = Math.max(0, lam2(x.m2)), ck = Math.max(0, Math.min(100, +x.ck || 0)), giaSau = Math.round(z.gia * (1 - ck / 100));
    return Object.assign({}, z, { m2: m2, ck: ck, giaSau: giaSau, niemYet: Math.round(z.gia * m2), thanhTien: Math.round(giaSau * m2) });
  });
  var ny = r.reduce(function (s, x) { return s + x.niemYet; }, 0), tt = r.reduce(function (s, x) { return s + x.thanhTien; }, 0);
  return { dong: r, niemYet: ny, giam: ny - tt, tong: tt };
}
// Khi lưu: chốt giá, tên, quy cách vào từng dòng để xem lại sau vẫn đúng như lúc báo
function chot(bg) { var k = tinhBG(bg); bg.dong = k.dong.filter(function (x) { return !x.thieu; }).map(function (x) { return { ma: x.ma, ten: x.ten, qc: x.qc, vt: x.vt, m2v: x.m2v, gia: x.gia, dv: 'm2', anh: x.anh, m2: x.m2, ck: x.ck }; }); bg.tong = k.tong; return bg; }

/* ---------- lưu lịch sử ---------- */
function hoiMay(lenh, them, can) {
  var url = window.CAU_HINH && CAU_HINH.taiKhoan; if (!url || !O.tk.h) return Promise.resolve(null);
  var goi = fetch(url, { method: 'POST', body: JSON.stringify(Object.assign({ u: O.tk.u, h: O.tk.h, lenh: lenh }, them || {})) }).then(function (r) { return r.ok ? r.json() : null; }).then(function (k) { return k && k[can || 'bg'] ? k : null; }).catch(function () { return null; });
  return Promise.race([goi, new Promise(function (ok) { setTimeout(function () { ok(null); }, 15000); })]);
}
// Bảng tính giới hạn 50.000 ký tự một ô: gửi ảnh phối thu nhỏ
function goiMay(bg) { var x = Object.assign({}, bg); if (!x.anh || x.anh.length < 30000) return Promise.resolve(x); return anhJpg(x.anh, 560, 350, 0.6).then(function (a) { x.anh = a && a.length < 34000 ? a : ''; return x; }); }
// Mỗi báo giá nhận ra bằng lúc tạo (tao), không bằng số: báo giá cũ ở hai máy có thể trùng số. Báo giá rất cũ không có tao thì dùng số
function ma(x) { return String(x.tao || x.so); }
// len = 1: đã có trên bảng tính. Chưa gửi được thì lần mở Lịch sử sau tự gửi lại
function guiLen(bg) {
  var sua = bg.sua; return goiMay(bg).then(function (x) { x = Object.assign({}, x); delete x.len; return hoiMay('luuBG', { bg: x }, 'luu'); }).then(function (k) {
    if (!k) return false; var l = dsMay(), y = l.find(function (z) { return ma(z) === ma(bg); }); if (y && y.sua === sua) { y.len = 1; ghiMay(l); } return true;
  });
}
function dsXoa(l) { var k = khoa() + '_xoa'; try { if (l) localStorage.setItem(k, JSON.stringify(l)); return JSON.parse(localStorage.getItem(k)) || []; } catch (e) { return []; } }
function guiXoa() { return dsXoa().reduce(function (t, id) { return t.then(function () { return hoiMay('xoaBG', { id: id }, 'xoa').then(function (k) { if (k) dsXoa(dsXoa().filter(function (x) { return x !== id; })); }); }); }, Promise.resolve()); }
function luu(bg) {
  bg.sua = Date.now(); delete bg.len; var l = dsMay().filter(function (x) { return ma(x) !== ma(bg); }); l.unshift(bg);
  var ok = ghiMay(l); if (!ok) { l.forEach(function (x, i) { if (i > 20) x.anh = ''; }); ok = ghiMay(l); }
  if (window.ThongKe) ThongKe.baoGia(bg);
  guiLen(bg);
  return ok;
}
// Tình trạng báo giá cho trang thống kê: gui = lúc xuất ảnh/PDF/Excel lần đầu, tt = 'chot' | 'mat' | '' (đang chờ)
function daGui(bg) { if (bg.gui) return; bg.gui = Date.now(); if (BG && BG.tao === bg.tao) BG.gui = bg.gui; luu(bg); }
function datTT(bg, tt) {
  bg.tt = tt; bg.ttNgay = tt ? Date.now() : 0; if (tt && !bg.gui) bg.gui = Date.parse(bg.ngay) || Date.now(); // đã có kết quả thì chắc chắn đã gửi
  if (BG && BG.tao === bg.tao) { BG.tt = bg.tt; BG.ttNgay = bg.ttNgay; BG.gui = bg.gui; } luu(bg);
}
function lichSu() {
  var l = dsMay();
  return guiXoa().then(function () { return hoiMay('dsBG'); }).then(function (k) {
    if (!k) return { l: l, may: false };
    var theo = {}, bo = {}, cho = dsXoa(); (k.xoa || []).forEach(function (x) { bo[x.id] = +x.luc || 0; });
    l = dsMay(); l.forEach(function (x) { if (!(ma(x) in bo) || (!x.len && (x.sua || 0) > bo[ma(x)])) theo[ma(x)] = x; });
    k.bg.forEach(function (x) { if (!x || !x.khach || !x.dong || cho.indexOf(ma(x)) >= 0) return; var c = theo[ma(x)]; if (!c || (x.sua || 0) >= (c.sua || 0)) theo[ma(x)] = Object.assign({}, x, { len: 1, anh: c && c.sua === x.sua && c.anh || x.anh || (c && c.anh) || '' }); });
    var gop = Object.keys(theo).map(function (s) { return theo[s]; }).sort(function (a, b) { return (b.sua || 0) - (a.sua || 0); }); ghiMay(gop);
    gop.filter(function (x) { return !x.len; }).reduce(function (t, x) { return t.then(function (ok) { return ok && guiLen(x); }); }, Promise.resolve(true));
    return { l: gop, may: true };
  });
}
// Số báo giá do máy chủ cấp lúc lưu lần đầu (BG-2026-0001, đếm chung mọi máy, mọi tài khoản; 4 chữ số nên không đụng số cũ 3 chữ số).
// Không gọi được máy chủ thì dùng số tạm có chữ T theo giờ phút giây, không trùng với số nào
function capSo(bg) {
  if (tri(bg.so)) return Promise.resolve(false);
  return hoiMay('soBG', { id: bg.tao }, 'so').then(function (k) {
    var tam = !(k && /^BG-\d{4}-\d+$/.test(k.so)); bg.so = tam ? 'BG-' + new Date().getFullYear() + '-T' + Date.now().toString(36).toUpperCase() : k.so; return tam;
  });
}
// Số gõ tay trùng với một báo giá khác đã lưu
function trungSo(bg) { return tri(bg.so) && dsMay().some(function (x) { return x.so === tri(bg.so) && ma(x) !== ma(bg); }); }

/* ---------- bản báo giá (dùng cho xem trước và PDF) ---------- */
var CSS_TO = '.bg-to{width:794px;background:#FBF7EF;color:#2A2218;font:13px/1.4 "Be Vietnam Pro","Segoe UI",Arial,sans-serif;position:relative;overflow:hidden}' +
  '.bg-to *{box-sizing:border-box;margin:0}.bg-to th,.bg-to td{text-transform:none;letter-spacing:0;line-height:1.3}.bg-to ul{padding-left:18px;margin:0}.bg-to li{list-style:disc;padding-left:2px}.bg-to table{border-spacing:0}' +
  '.bg-dau{position:relative;height:196px;background:linear-gradient(100deg,#FFFDF8 0%,#FBF4E6 55%,rgba(251,244,230,0) 100%)}' +
  '.bg-dau .nen{position:absolute;right:0;top:0;width:46%;height:100%;background-size:cover;background-position:center;opacity:.9}' +
  '.bg-dau .phu{position:absolute;inset:0;background:linear-gradient(90deg,#FFFDF8 0%,#FFFDF8 48%,rgba(255,253,248,.55) 70%,rgba(255,253,248,0) 100%)}' +
  '.bg-dau .logo{position:absolute;left:36px;top:24px;width:74px;height:74px;border-radius:18px;background:#fff center/62px no-repeat;box-shadow:0 4px 14px rgba(120,86,30,.25)}' +
  '.bg-dau h1{position:absolute;left:0;right:0;top:104px;text-align:center;font:700 44px/1 "Playfair Display",Georgia,serif;color:#9A6B1F;letter-spacing:1px;text-shadow:0 2px 0 #F1DFB6}' +
  '.bg-dau .gach{position:absolute;left:220px;right:220px;top:160px;height:2px;background:linear-gradient(90deg,rgba(201,162,75,0),#C9A24B,rgba(201,162,75,0))}' +
  '.bg-meta{display:flex;justify-content:center;gap:0;margin:4px 28px 12px;font-size:13px;color:#4A3E2C}.bg-meta span{padding:0 18px;border-left:1px solid #D8C49A}.bg-meta span:first-child{border:0}.bg-meta b{font-weight:600;margin-left:6px}' +
  '.bg-muc{display:inline-block;margin:6px 0 0 24px;padding:6px 36px 6px 16px;background:linear-gradient(90deg,#B98A3A,#D9B467);color:#fff;font-weight:700;font-size:15px;letter-spacing:.3px;border-radius:10px 4px 18px 4px}' +
  '.bg-hop{margin:-2px 24px 10px;border:1.5px solid #D9BC82;border-radius:12px;background:#FFFDF9;padding:10px 18px}' +
  '.bg-kh{display:grid;grid-template-columns:1fr 1fr;gap:4px 24px}.bg-kh div{display:flex;gap:8px}.bg-kh i{font-style:normal;width:92px;color:#5A4C36}.bg-kh b{font-weight:600}' +
  '.bg-bang{width:100%;border-collapse:collapse;font-size:12px}.bg-bang th{background:linear-gradient(180deg,#A9792E,#8C5F1E);color:#fff;font-weight:600;font-size:11px;padding:6px 4px;text-align:center;line-height:1.25;border-right:1px solid rgba(255,255,255,.25)}' +
  '.bg-bang td{border-bottom:1px solid #E8DABB;border-right:1px solid #F0E6D0;padding:5px 5px;text-align:center;vertical-align:middle}.bg-bang td.t{text-align:left;font-size:11.5px}.bg-bang{table-layout:fixed}.bg-bang td.m{font-weight:700;color:#8C5F1E;font-size:11px;overflow-wrap:anywhere}.bg-bang td.s{text-align:right;white-space:nowrap}' +
  '.bg-bang .h{width:104px;height:46px;border-radius:4px;background-size:cover;background-position:center;margin:auto;border:1px solid #E5D7B8}.bg-bang .ck{display:inline-block;background:#FBE7B5;color:#7A5214;border-radius:6px;padding:2px 8px;font-weight:700}.bg-bang .tt{font-weight:700;color:#5E3E10;font-size:13px}' +
  '.bg-duoi{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:12px 24px 10px}' +
  '.bg-phoi{position:relative;border-radius:12px;min-height:200px;background:#EFE6D4 center/cover;border:1px solid #E1CFA6}.bg-phoi span{position:absolute;left:10px;bottom:10px;background:rgba(255,248,230,.92);color:#6B4A14;font-weight:700;font-style:italic;font-size:10.5px;padding:3px 10px;border-radius:10px}' +
  '.bg-tong{border:1.5px solid #D9BC82;border-radius:12px;background:#FFFDF9;overflow:hidden}.bg-tong p{display:flex;justify-content:space-between;padding:7px 16px;border-bottom:1px solid #EFE3C8}.bg-tong p b{font-weight:700}.bg-tong .giam b{color:#C62828}' +
  '.bg-tong .cuoi{display:flex;justify-content:space-between;align-items:center;padding:10px 16px;background:linear-gradient(90deg,#EBD19A,#C9A24B);color:#3E2A08}.bg-tong .cuoi i{font-style:normal;font-weight:700;font-size:15px}.bg-tong .cuoi b{font-size:21px;font-weight:700}' +
  '.bg-ghi{margin-top:10px;border:1.5px solid #E6CF9D;border-radius:12px;background:#FFFBF2;padding:8px 14px 8px 16px;font-size:11.5px}.bg-ghi h4{color:#9A6B1F;font-size:13px;margin-bottom:3px}.bg-ghi ul{padding-left:18px}' +
  '.bg-nv{display:block;margin:4px 24px 0;border:1.5px solid #E1CFA6;border-radius:12px;background:#FFFDF9;padding:10px 18px}.bg-nv h4{color:#9A6B1F;font-size:15px;margin-bottom:3px}.bg-nv i{font-style:normal;display:inline-block;min-width:100px;margin-right:6px;white-space:nowrap;color:#5A4C36}.bg-nv .lh{border-left:1px solid #E1CFA6;padding-left:18px;display:flex;flex-direction:column;justify-content:center}' +
  '.bg-cam{text-align:center;font:italic 600 18px "Playfair Display",Georgia,serif;color:#8C5F1E;padding:14px 0 26px;background:linear-gradient(0deg,rgba(201,162,75,.18),rgba(201,162,75,0))}';
function banTo(bg, k) {
  return '<div class="bg-to"><div class="bg-dau">' + (bg.anh ? '<div class="nen" style="background-image:url(' + bg.anh + ')"></div><div class="phu"></div>' : '') + '<div class="logo" style="background-image:url(icon-192.png)"></div><h1>BẢNG BÁO GIÁ</h1><div class="gach"></div></div>' +
    '<div class="bg-meta"><span>Số báo giá:<b>' + (esc(bg.so) || 'cấp khi lưu') + '</b></span><span>Ngày báo giá:<b>' + ngayVN(bg.ngay) + '</b></span><span>Hiệu lực:<b>' + esc(bg.hieuLuc) + ' ngày</b></span></div>' +
    '<div class="bg-muc">THÔNG TIN KHÁCH HÀNG</div><div class="bg-hop bg-kh"><div><i>Khách hàng</i>: <b>' + esc(bg.khach.ten) + '</b></div><div><i>Công trình</i>: ' + esc(bg.khach.congTrinh) + '</div><div><i>Điện thoại</i>: ' + esc(bg.khach.sdt) + '</div><div><i>Địa chỉ</i>: ' + esc(bg.khach.diaChi) + '</div></div>' +
    '<div class="bg-muc">CHI TIẾT BÁO GIÁ</div><div class="bg-hop" style="padding:0;overflow:hidden"><table class="bg-bang"><colgroup><col style="width:34px"><col style="width:112px"><col style="width:142px"><col><col style="width:84px"><col style="width:62px"><col style="width:96px"><col style="width:104px"></colgroup><tr><th>STT</th><th>HÌNH SẢN PHẨM</th><th>MÃ GẠCH</th><th>TÊN / QUY CÁCH</th><th>GIÁ NIÊM YẾT<br>(đ/m²)</th><th>SỐ LƯỢNG<br>(m²)</th><th>GIÁ SAU GIẢM<br>(đ/m²)</th><th>THÀNH TIỀN<br>(đ)</th></tr>' +
    k.dong.map(function (x, i) { return '<tr><td>' + (i + 1) + '</td><td><div class="h" style="background-image:url(' + esc(x.anh) + ')"></div></td><td class="m">' + esc(x.ma) + '</td><td class="t">' + esc(x.ten) + '<br>' + esc(x.qc) + '</td><td class="s">' + (x.gia ? so(x.gia) : 'Liên hệ') + '</td><td>' + soM2(x.m2) + '</td><td><span class="ck">' + (x.gia ? so(x.giaSau) : 'Liên hệ') + '</span></td><td class="s tt">' + so(x.thanhTien) + '</td></tr>'; }).join('') + '</table></div>' +
    '<div class="bg-duoi">' + (bg.anh ? '<div class="bg-phoi" style="background-image:url(' + bg.anh + ')"><span>ẢNH PHỐI GẠCH (THAM KHẢO)</span></div>' : '<div></div>') +
    '<div><div class="bg-tong"><p><span>Tổng tiền niêm yết</span><b>' + so(k.niemYet) + ' đ</b></p><p class="giam"><span>Giảm giá chung</span><b>- ' + so(k.giam) + ' đ</b></p><div class="cuoi"><i>TỔNG THANH TOÁN</i><b>' + so(k.tong) + ' đ</b></div></div>' +
    (bg.ghiChu ? '<div class="bg-ghi"><h4>Ghi chú:</h4><ul>' + bg.ghiChu.split('\n').filter(Boolean).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>' : '') + '</div></div>' +
    (coNV(bg) ? '<div class="bg-nv"><h4>NHÂN VIÊN TƯ VẤN</h4><div style="display:flex;gap:48px">' + (tri(bg.nv.ten) ? '<div><i>Họ và tên</i>: <b>' + esc(bg.nv.ten) + '</b></div>' : '') + (tri(bg.nv.sdt) ? '<div><i>Zalo / Điện thoại</i>: <b>' + esc(bg.nv.sdt) + '</b></div>' : '') + '</div></div>' : '') +
    '<div class="bg-cam">Cảm ơn Quý khách đã tin tưởng lựa chọn!</div></div>';
}
function tenTep(bg, duoi) { return ('BaoGia-' + bg.so + '-' + boDau(bg.khach.ten || 'khach')).replace(/[^A-Za-z0-9-]+/g, '-').replace(/-+$/, '') + '.' + duoi; }

/* ---------- xuất PDF ---------- */
function xuatPDF(bg) {
  return nap(THU_VIEN.pdf).then(function () {
    var k = tinhBG(bg), khung = document.createElement('div'); khung.style.cssText = 'position:fixed;left:-10000px;top:0;z-index:-1';
    khung.innerHTML = '<style>' + CSS_TO + '</style>' + banTo(bg, k); document.body.appendChild(khung);
    var to = khung.querySelector('.bg-to'), cao = 1123, cat = [0];
    // Chỗ cắt trang: chỉ cắt giữa các dòng bảng hoặc giữa các khối, không cắt ngang một dòng
    var t0 = to.getBoundingClientRect().top, moc = [].slice.call(to.querySelectorAll('.bg-bang tr, .bg-muc, .bg-hop, .bg-duoi, .bg-nv, .bg-cam')).map(function (e) { return Math.floor(e.getBoundingClientRect().top - t0); });
    var H = to.offsetHeight; while (H - cat[cat.length - 1] > cao) { var dau = cat[cat.length - 1], c = moc.filter(function (y) { return y > dau + 200 && y <= dau + cao; }).pop() || dau + cao; cat.push(c); }
    return (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () { return Promise.all([].slice.call(khung.querySelectorAll('[style*="background-image"]')).map(function (e) { return new Promise(function (ok) { var i = new Image(); i.onload = i.onerror = ok; i.src = e.style.backgroundImage.slice(5, -2); }); })); })
      .then(function () { return html2canvas(to, { scale: 2, useCORS: true, backgroundColor: '#FBF7EF', logging: false }); })
      .then(function (cv) {
        khung.remove(); var pdf = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true }), s = cv.width / 794;
        cat.forEach(function (y0, i) {
          var y1 = i + 1 < cat.length ? cat[i + 1] : H, h = Math.min(cao, y1 - y0), c = document.createElement('canvas'); c.width = cv.width; c.height = Math.round(cao * s);
          var x = c.getContext('2d'); x.fillStyle = '#FBF7EF'; x.fillRect(0, 0, c.width, c.height); x.drawImage(cv, 0, Math.round(y0 * s), cv.width, Math.round(h * s), 0, 0, cv.width, Math.round(h * s));
          if (i) pdf.addPage(); pdf.addImage(c.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, 210, 297);
        });
        return new File([pdf.output('blob')], tenTep(bg, 'pdf'), { type: 'application/pdf' });
      }, function (e) { khung.remove(); throw e; });
  });
}

/* ---------- xuất ảnh JPG cả bảng báo giá (gửi Zalo nhanh), cùng nội dung với PDF ---------- */
function xuatAnh(bg) {
  return nap(THU_VIEN.pdf).then(function () {
    var k = tinhBG(bg), khung = document.createElement('div'); khung.style.cssText = 'position:fixed;left:-10000px;top:0;z-index:-1';
    khung.innerHTML = '<style>' + CSS_TO + '</style>' + banTo(bg, k); document.body.appendChild(khung); var to = khung.querySelector('.bg-to');
    return (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () { return Promise.all([].slice.call(khung.querySelectorAll('[style*="background-image"]')).map(function (e) { return new Promise(function (ok) { var i = new Image(); i.onload = i.onerror = ok; i.src = e.style.backgroundImage.slice(5, -2); }); })); })
      .then(function () { return html2canvas(to, { scale: 2, useCORS: true, backgroundColor: '#FBF7EF', logging: false }); })
      .then(function (cv) { khung.remove(); return new Promise(function (ok) { cv.toBlob(function (b) { ok(new File([b], tenTep(bg, 'jpg'), { type: 'image/jpeg' })); }, 'image/jpeg', 0.9); }); }, function (e) { khung.remove(); throw e; });
  });
}

/* ---------- xuất Excel: cùng tinhBG, thành tiền bằng công thức ROUND cho khớp từng đồng ---------- */
function anhJpg(u, w, h, q) {
  return new Promise(function (ok) {
    if (!u) return ok(null); var i = new Image(); i.onload = function () { try { var c = document.createElement('canvas'), s = Math.max(w / i.width, h / i.height), a = w / s, b = h / s; c.width = w; c.height = h; c.getContext('2d').drawImage(i, (i.width - a) / 2, (i.height - b) / 2, a, b, 0, 0, w, h); ok(c.toDataURL('image/jpeg', q || 0.85)); } catch (e) { ok(null); } }; i.onerror = function () { ok(null); }; i.src = u;
  });
}
function xuatExcel(bg) {
  return nap(THU_VIEN.xls).then(function () {
    var k = tinhBG(bg);
    return Promise.all([anhJpg('icon-192.png', 192, 192), anhJpg(bg.anh, 900, 560)].concat(k.dong.map(function (x) { return anhJpg(x.anh, 240, 110); }))).then(function (A) {
      var wb = new ExcelJS.Workbook(); wb.creator = 'Phối Gạch'; var ws = wb.addWorksheet('Báo giá', { pageSetup: { paperSize: 9, orientation: 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 0, margins: { left: 0.3, right: 0.3, top: 0.4, bottom: 0.4, header: 0.2, footer: 0.2 } }, views: [{ showGridLines: false }] });
      ws.columns = [6, 17, 20, 34, 15, 11, 15, 17].map(function (w) { return { width: w }; });
      var VANG = 'FF9A6B1F', NAU = 'FF8C5F1E', KEM = 'FFFBF7EF', VIEN = { style: 'thin', color: { argb: 'FFE2CFA4' } }, khung = { top: VIEN, left: VIEN, bottom: VIEN, right: VIEN };
      var F = function (c, o) { Object.assign(c, o); return c; }, so0 = '#,##0', r = 1;
      var anh = function (d, tl, br) { if (!d) return; var id = wb.addImage({ base64: d, extension: 'jpeg' }); ws.addImage(id, { tl: tl, br: br, editAs: 'oneCell' }); };
      ws.getRow(1).height = 30; ws.getRow(2).height = 30; anh(A[0], { col: 0.15, row: 0.15 }, { col: 1.9, row: 1.95 });
      ws.mergeCells('C1:H2'); F(ws.getCell('C1'), { value: 'BẢNG BÁO GIÁ', font: { name: 'Times New Roman', size: 26, bold: true, color: { argb: VANG } }, alignment: { horizontal: 'center', vertical: 'middle' } });
      ws.mergeCells('A3:H3'); F(ws.getCell('A3'), { value: 'Số báo giá: ' + bg.so + '     |     Ngày báo giá: ' + ngayVN(bg.ngay) + '     |     Hiệu lực: ' + bg.hieuLuc + ' ngày', alignment: { horizontal: 'center' }, font: { size: 11, color: { argb: 'FF4A3E2C' } } });
      var muc = function (row, t) { ws.mergeCells('A' + row + ':D' + row); F(ws.getCell('A' + row), { value: t, font: { bold: true, size: 12, color: { argb: 'FFFFFFFF' } }, fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFB98A3A' } }, alignment: { vertical: 'middle', indent: 1 } }); ws.getRow(row).height = 20; };
      muc(5, 'THÔNG TIN KHÁCH HÀNG');
      [['Khách hàng', bg.khach.ten, 'Công trình', bg.khach.congTrinh], ['Điện thoại', bg.khach.sdt, 'Địa chỉ', bg.khach.diaChi]].forEach(function (a, i) {
        var row = 6 + i; F(ws.getCell('A' + row), { value: a[0], font: { color: { argb: 'FF5A4C36' } } }); ws.mergeCells('A' + row + ':B' + row);
        ws.mergeCells('C' + row + ':D' + row); F(ws.getCell('C' + row), { value: ': ' + (a[1] || ''), font: { bold: i === 0 } });
        F(ws.getCell('E' + row), { value: a[2], font: { color: { argb: 'FF5A4C36' } } }); ws.mergeCells('F' + row + ':H' + row); F(ws.getCell('F' + row), { value: ': ' + (a[3] || ''), alignment: { wrapText: true } });
      });
      muc(9, 'CHI TIẾT BÁO GIÁ'); r = 10;
      var dau = ws.getRow(r); dau.values = ['STT', 'HÌNH SẢN PHẨM', 'MÃ GẠCH', 'TÊN / QUY CÁCH', 'GIÁ NIÊM YẾT (đ/m²)', 'SỐ LƯỢNG (m²)', 'GIÁ SAU GIẢM (đ/m²)', 'THÀNH TIỀN (đ)']; dau.height = 32;
      dau.eachCell(function (c) { F(c, { font: { bold: true, size: 9.5, color: { argb: 'FFFFFFFF' } }, fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: NAU } }, alignment: { horizontal: 'center', vertical: 'middle', wrapText: true }, border: khung }); });
      var r0 = r + 1;
      k.dong.forEach(function (x, i) {
        r++; var row = ws.getRow(r); row.height = 48;
        row.values = [i + 1, '', x.ma, x.ten + '\n' + x.qc, x.gia, x.m2, x.giaSau, { formula: 'ROUND(F' + r + '*G' + r + ',0)', result: x.thanhTien }];
        row.eachCell({ includeEmpty: true }, function (c, n) { if (n > 8) return; F(c, { border: khung, alignment: { vertical: 'middle', horizontal: n === 4 ? 'left' : n === 5 || n === 7 || n === 8 ? 'right' : 'center', wrapText: n === 4 } }); });
        F(row.getCell(3), { font: { bold: true, color: { argb: NAU } } }); row.getCell(4).font = { size: 9.5 };
        row.getCell(5).numFmt = so0; row.getCell(6).numFmt = '#,##0.00'; row.getCell(7).numFmt = so0; F(row.getCell(8), { numFmt: so0, font: { bold: true, color: { argb: 'FF5E3E10' } } });
        row.getCell(7).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFBE7B5' } };
        anh(A[2 + i], { col: 1.08, row: r - 1 + 0.08 }, { col: 1.92, row: r - 0.08 });
      });
      var r1 = r; r += 2;
      var tong = [['Tổng tiền niêm yết', { formula: 'SUMPRODUCT(E' + r0 + ':E' + r1 + ',F' + r0 + ':F' + r1 + ')', result: k.niemYet }], ['Giảm giá chung', { formula: '-(SUMPRODUCT(E' + r0 + ':E' + r1 + ',F' + r0 + ':F' + r1 + ')-SUM(H' + r0 + ':H' + r1 + '))', result: -k.giam }], ['TỔNG THANH TOÁN', { formula: 'SUM(H' + r0 + ':H' + r1 + ')', result: k.tong }]];
      var rt = r; tong.forEach(function (t, i) {
        ws.mergeCells('E' + r + ':G' + r); var cu = i === 2;
        F(ws.getCell('E' + r), { value: t[0], font: { bold: cu, size: cu ? 12 : 11 }, alignment: { vertical: 'middle' }, fill: cu ? { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE3C47F' } } : undefined, border: khung });
        F(ws.getCell('H' + r), { value: t[1], numFmt: so0 + ' "đ"', font: { bold: true, size: cu ? 13 : 11, color: { argb: i === 1 ? 'FFC62828' : 'FF3E2A08' } }, alignment: { horizontal: 'right', vertical: 'middle' }, fill: cu ? { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE3C47F' } } : undefined, border: khung });
        ws.getRow(r).height = cu ? 26 : 20; r++;
      });
      r++; var gc = (bg.ghiChu || '').split('\n').filter(Boolean);
      if (gc.length) { ws.mergeCells('F' + r + ':H' + r); F(ws.getCell('F' + r), { value: 'Ghi chú:', font: { bold: true, color: { argb: VANG } } }); r++; gc.forEach(function (t) { ws.mergeCells('F' + r + ':H' + r); F(ws.getCell('F' + r), { value: '• ' + t, font: { size: 9.5 }, alignment: { wrapText: true, vertical: 'top' } }); ws.getRow(r).height = t.length > 60 ? 26 : 15; r++; }); }
      if (A[1]) { anh(A[1], { col: 0.1, row: rt - 1 + 0.1 }, { col: 4, row: Math.max(r, rt + 10) - 1 }); F(ws.getCell('A' + Math.max(r, rt + 10)), { value: 'Ảnh phối gạch (tham khảo)', font: { italic: true, size: 9, color: { argb: 'FF6B4A14' } } }); }
      r = Math.max(r, rt + 10) + 2;
      if (coNV(bg)) {
      ws.mergeCells('A' + r + ':D' + r); F(ws.getCell('A' + r), { value: 'NHÂN VIÊN TƯ VẤN', font: { bold: true, size: 12, color: { argb: VANG } } });
      ws.mergeCells('A' + (r + 1) + ':B' + (r + 1)); ws.getCell('A' + (r + 1)).value = 'Họ và tên'; ws.mergeCells('C' + (r + 1) + ':D' + (r + 1)); F(ws.getCell('C' + (r + 1)), { value: ': ' + (bg.nv.ten || ''), font: { bold: true } });
      if (tri(bg.nv.sdt)) { F(ws.getCell('E' + (r + 1)), { value: 'Zalo / Điện thoại' }); ws.mergeCells('F' + (r + 1) + ':H' + (r + 1)); F(ws.getCell('F' + (r + 1)), { value: ': ' + (bg.nv.sdt || ''), font: { bold: true } }); }
      if (!tri(bg.nv.ten)) { ws.getCell('A' + (r + 1)).value = ''; ws.getCell('C' + (r + 1)).value = ''; }
      r += 3; }
      ws.mergeCells('A' + r + ':H' + r); F(ws.getCell('A' + r), { value: 'Cảm ơn Quý khách đã tin tưởng lựa chọn!', font: { name: 'Times New Roman', italic: true, bold: true, size: 14, color: { argb: NAU } }, alignment: { horizontal: 'center' } });
      for (var i = 1; i <= r; i++) for (var j = 1; j <= 8; j++) { var c = ws.getCell(i, j); if (!c.fill || !c.fill.fgColor) c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: KEM } }; }
      return wb.xlsx.writeBuffer().then(function (b) { return new File([b], tenTep(bg, 'xlsx'), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }); });
    });
  });
}
// Máy tính: chép ảnh vào bộ nhớ để dán thẳng vào Zalo (Ctrl+V). Phải gọi ngay lúc bấm (Safari đòi), ảnh đưa vào sau khi tạo xong
var danCho = null;
function moDan() {
  if (danCho) { danCho.hong(new Error('bo')); danCho = null; }
  if (laDT() || !navigator.clipboard || !window.ClipboardItem || !window.isSecureContext) return;
  var c = {}; var p = new Promise(function (a, b) { c.xong = a; c.hong = b; }); p.catch(function () {});
  try { navigator.clipboard.write([new ClipboardItem({ 'image/png': p })]).then(function () { c.ok = 1; tb('Đã chép ảnh báo giá. Mở Zalo, chọn khách, bấm Ctrl+V (MacBook: Cmd+V) để dán rồi gửi'); }, function () { if (c.dung) tb('Đã tải ảnh về máy, kéo ảnh vào Zalo để gửi khách'); }); danCho = c; } catch (e) {}
}
function boDan() { if (danCho) { danCho.hong(new Error('bo')); danCho = null; } }
function sangPng(f) { return new Promise(function (ok, hong) { var i = new Image(); i.onload = function () { var c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); URL.revokeObjectURL(i.src); c.toBlob(ok, 'image/png'); }; i.onerror = hong; i.src = URL.createObjectURL(f); }); }
function giao(f) {
  if (f.type === 'image/jpeg' && danCho) { var c = danCho; danCho = null; c.dung = 1; tai(f); sangPng(f).then(c.xong, c.hong); setTimeout(function () { if (!c.ok) tb('Đang chép ảnh…'); }, 50); return; }
  if (f.type === 'image/jpeg' && laDT()) return hopAnh(f);
  var dt = laDT() && navigator.canShare && navigator.canShare({ files: [f] });
  if (!dt) { tai(f); if (f.type === 'image/jpeg') setTimeout(function () { tb('Đã tải ảnh về máy, kéo ảnh vào Zalo để gửi khách'); }, 50); return; }
  var gui = function () { return navigator.share({ files: [f] }); };
  // Điện thoại: mở bảng chia sẻ (chọn Zalo). Nếu máy đòi bấm lại vì chờ tạo tệp lâu thì hiện nút gửi
  return gui().catch(function (e) {
    if (e && e.name === 'AbortError') return;
    if (e && e.name === 'NotAllowedError' && d) { var ft = d.querySelector('footer'), b = document.createElement('button'); b.className = 'chinh'; b.textContent = 'Bấm để gửi ' + (f.type === 'image/jpeg' ? 'ảnh' : 'tệp') + ' qua Zalo'; b.style.flexBasis = '100%'; b.onclick = function () { b.remove(); gui().catch(function (x) { if (x && x.name !== 'AbortError') tai(f); }); }; ft.insertBefore(b, ft.children[1] || null); return; }
    tai(f);
  });
}
function laDT() { return /Android|iPhone|iPad/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1); }
// Điện thoại: hiện ảnh báo giá kèm nút Gửi qua Zalo (bấm mới là cử chỉ mới nên máy luôn cho mở bảng chia sẻ).
// Trình duyệt không chia sẻ được (vd mở trong Zalo) thì nhấn giữ ảnh để lưu hoặc chia sẻ.
function hopAnh(f) {
  var cu = document.getElementById('bg-anh'); if (cu) cu.remove();
  var u = URL.createObjectURL(f), chia = navigator.share && navigator.canShare && navigator.canShare({ files: [f] });
  var h = document.createElement('div'); h.id = 'bg-anh'; h.setAttribute('role', 'dialog'); h.setAttribute('aria-label', 'Ảnh báo giá');
  h.style.cssText = 'position:fixed;inset:0;z-index:300;background:rgba(20,14,6,.97);display:flex;flex-direction:column;font:15px/1.45 "Be Vietnam Pro",system-ui,sans-serif;color:#fff';
  h.innerHTML = '<div style="flex:1;overflow:auto;padding:14px 14px 0;-webkit-overflow-scrolling:touch"><img alt="Ảnh bảng báo giá" style="width:100%;display:block;border-radius:8px;-webkit-touch-callout:default"></div>' +
    '<div style="padding:10px 14px calc(12px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:8px"><small style="text-align:center;color:#E8DCC4">' + (chia ? 'Bấm Gửi qua Zalo rồi chọn Zalo. ' : '') + 'Hoặc nhấn giữ ảnh để lưu vào máy rồi gửi trong Zalo.</small>' +
    (chia ? '<button data-g style="border:0;background:#0068FF;color:#fff;border-radius:12px;padding:13px;font:inherit;font-weight:700">Gửi qua Zalo</button>' : '') +
    '<button data-d style="border:1px solid rgba(255,255,255,.4);background:transparent;color:#fff;border-radius:12px;padding:11px;font:inherit;font-weight:600">Đóng</button></div>';
  h.querySelector('img').src = u; document.body.appendChild(h);
  var dong = function () { h.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 1000); };
  h.querySelector('[data-d]').onclick = dong;
  var g = h.querySelector('[data-g]'); if (g) g.onclick = function () { navigator.share({ files: [f] }).then(dong, function (e) { if (e && e.name !== 'AbortError') tb('Máy chưa cho gửi, nhấn giữ ảnh để lưu rồi gửi trong Zalo'); }); };
}
function tai(f) { var a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 8000); }

/* ---------- màn hình ---------- */
var CSS = '#bg{position:fixed;inset:0;z-index:95;background:#F4EFE6;color:#2A2218;display:flex;flex-direction:column;font:14px/1.45 "Be Vietnam Pro",system-ui,sans-serif}' +
  '#bg header{display:flex;align-items:center;gap:10px;padding:10px 16px;background:#fff;border-bottom:1px solid #E6DCC8}#bg header b{flex:1;font-size:17px;color:#7A5214}#bg header small{display:block;font-weight:400;color:#8A7B62;font-size:12px}' +
  '#bg .bg-x{border:0;background:#F2ECE0;width:38px;height:38px;border-radius:50%;font-size:22px;cursor:pointer;color:#5A4C36}' +
  '#bg .bg-tab{display:flex;gap:6px}#bg .bg-tab button{border:1px solid #D9CBAE;background:#fff;border-radius:999px;padding:6px 14px;cursor:pointer;font:inherit;color:#5A4C36}#bg .bg-tab button[aria-pressed=true]{background:#8C5F1E;border-color:#8C5F1E;color:#fff}' +
  '#bg .bg-than{flex:1;overflow:auto;display:grid;grid-template-columns:minmax(0,600px) minmax(0,1fr);gap:18px;padding:16px}' +
  '#bg .bg-form{max-width:640px;width:100%}#bg fieldset{border:1px solid #E2D6BE;border-radius:14px;background:#fff;padding:12px 14px;margin:0 0 12px}#bg legend{font-weight:700;color:#8C5F1E;padding:0 6px;font-size:13px;text-transform:uppercase;letter-spacing:.03em}' +
  '#bg label{display:flex;flex-direction:column;font-size:12.5px;color:#6B5D45;gap:3px}#bg input,#bg textarea{font:inherit;color:#2A2218;border:1px solid #D9CBAE;border-radius:9px;padding:7px 9px;background:#FFFDF9;width:100%;box-sizing:border-box}#bg textarea{min-height:84px;resize:vertical}' +
  '#bg .bg-2{display:grid;grid-template-columns:1fr 1fr;gap:8px 12px}' +
  '#bg .bg-dong{display:grid;grid-template-columns:52px minmax(0,1fr) 92px 74px 30px;gap:6px;align-items:center;padding:7px 0;border-bottom:1px dashed #E8DCC4}#bg .bg-dong .h{width:52px;height:40px;border-radius:6px;background:#EEE6D6 center/cover}' +
  '#bg .bg-dong .tt{font-size:12px;color:#7A6B52;grid-column:2/6}#bg .bg-dong .tt b{color:#5E3E10}#bg .bg-dong .tt.loi{color:#C62828}#bg .bg-bo{border:0;background:none;font-size:20px;color:#B04040;cursor:pointer}' +
  '#bg .bg-dong input[type=number]{padding-left:8px;padding-right:6px;-moz-appearance:textfield;appearance:textfield}#bg .bg-dong input[type=number]::-webkit-inner-spin-button,#bg .bg-dong input[type=number]::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}' +
  '#bg .bg-dong .tt em{font-style:normal;color:#2D7A3E}' +
  '#bg .bg-kho{grid-column:2/6;font-size:12.5px;line-height:1.5;color:#5A4C36;border-left:3px solid #CDBF9F;padding-left:8px}#bg .bg-kho:empty{display:none}#bg .bg-kho b{color:#5A4C36}#bg .bg-kho.tot{border-color:#3C8C52}#bg .bg-kho.tot b{color:#24693A}#bg .bg-kho.vua{border-color:#C98A12}#bg .bg-kho.vua b{color:#7A4F00}#bg .bg-kho.xau{border-color:#C23B3B}#bg .bg-kho.xau b{color:#A32626}' +
  '#bg .bg-thay{display:flex;flex-wrap:wrap;gap:6px;margin-top:5px;align-items:center}#bg .bg-thay button{display:flex;align-items:center;gap:7px;border:1px solid #D9CBAE;background:#fff;border-radius:9px;padding:4px 10px 4px 4px;min-height:44px;font:inherit;font-size:12.5px;line-height:1.3;text-align:left;color:#2A2218;cursor:pointer}#bg .bg-thay i{width:34px;height:34px;border-radius:6px;background:#EEE6D6 center/cover;flex:none}#bg .bg-thay small{color:#6B5D45;font-size:12px}#bg .bg-ngaykho{font-size:12px;color:#6B5D45;margin-top:8px}#bg .bg-ngaykho:empty{display:none}#bg .bg-ngaykho.cu{color:#7A4F00;font-weight:600}#bg .bg-ngaykho button{border:0;background:none;padding:6px;font:inherit;color:#7A5214;text-decoration:underline;cursor:pointer}' +
  '#bg .bg-cot{display:grid;grid-template-columns:52px minmax(0,1fr) 92px 74px 30px;gap:6px;font-size:11.5px;color:#8A7B62;padding-bottom:2px}' +
  '#bg .bg-hang{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;align-items:center}#bg .chip2{border:1px solid #D9CBAE;background:#FFFDF9;border-radius:999px;padding:6px 12px;cursor:pointer;font:inherit;font-size:13px;color:#5A4C36}' +
  '#bg .bg-sum{display:flex;justify-content:space-between;font-weight:700;margin-top:10px;color:#5E3E10;font-size:15px}' +
  '#bg .bg-xem{background:#E9E1D2;border-radius:14px;padding:12px;overflow:hidden;align-self:start;position:sticky;top:0}#bg .bg-xem .co{transform-origin:0 0}' +
  '#bg .bg-goiy{margin-top:4px;background:#fff;border:1px solid #D9CBAE;border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.15);overflow:hidden}#bg .bg-goiy button{display:block;width:100%;text-align:left;border:0;background:#fff;padding:9px 12px;font:inherit;color:#2A2218;cursor:pointer}#bg .bg-goiy button:hover{background:#F6EFE2}#bg .bg-goiy small{color:#8A7B62;margin-left:6px}#bg .bg-goiy[hidden]{display:none}' +
  '#bg footer{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;padding:10px 16px;background:#fff;border-top:1px solid #E6DCC8}#bg footer button{border:1px solid #D9CBAE;background:#fff;border-radius:10px;padding:9px 16px;cursor:pointer;font:inherit;font-weight:600;color:#5A4C36}#bg footer .chinh{background:#8C5F1E;border-color:#8C5F1E;color:#fff}#bg footer .tb{margin-right:auto;align-self:center;color:#2D7A3E;font-size:13px}' +
  '#bg .bg-ls{grid-column:1/-1;max-width:900px;margin:0 auto;width:100%}#bg .bg-ls article{display:grid;grid-template-columns:96px minmax(0,1fr) minmax(0,440px);gap:12px;align-items:center;background:#fff;border:1px solid #E2D6BE;border-radius:14px;padding:10px;margin-bottom:10px}#bg .bg-ls .h{width:96px;height:64px;border-radius:8px;background:#EEE6D6 center/cover}#bg .bg-ls small{color:#8A7B62}#bg .bg-ls .n{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end}' +
  '#bg .bg-so{display:inline-block;min-width:20px;padding:0 5px;border-radius:10px;background:#C23B3B;color:#fff;font-style:normal;font-size:12px;font-weight:700;line-height:20px;text-align:center}#bg .bg-loc{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px}#bg .bg-loc input{flex:1 1 220px;width:auto;border-radius:999px;padding:8px 14px}#bg .chip2[aria-pressed=true],#bg .chip2.luu{background:#8C5F1E;border-color:#8C5F1E;color:#fff}#bg .bg-nho{color:#6B5D45;font-size:12.5px;margin:0 0 10px}' +
  '#bg a.chip2{text-decoration:none;display:inline-flex;align-items:center}#bg .bg-hen{color:#6B5D45;font-size:13px}#bg .bg-hen.den{color:#A32626}#bg .bg-goi{grid-column:1/-1;display:grid;grid-template-columns:minmax(0,1fr) 180px;gap:8px 12px;border-top:1px dashed #E8DCC4;padding-top:10px}#bg .bg-goi .bg-hang{grid-column:1/-1;margin:0}#bg .bg-nk{margin:4px 0 0;padding-left:18px;font-size:13px;color:#5A4C36}' +
  '#bg .bg-tt{font:inherit;font-size:13px;font-weight:600;min-height:36px;border:1px solid #D9CBAE;border-radius:999px;background:#FFFDF9;color:#5A4C36;padding:0 10px}#bg .bg-tt.chot{background:#E6F2E8;border-color:#9CC7A6;color:#24693A}#bg .bg-tt.mat{background:#FAEAEA;border-color:#E0B4B4;color:#A83232}' +
  '#bg datalist{display:none}#bg .bg-gia{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px 12px;padding:6px 14px;font-size:13px;color:#6B5D45;background:#FBF7EF}#bg .bg-gia.cu{background:#FFF1CC;color:#5A3B00;font-weight:600}#bg .bg-gia button{border:1px solid #A9792E;background:#fff;color:#5A3B00;border-radius:999px;padding:6px 14px;font:inherit;cursor:pointer}' +
  '@media(max-width:600px){#bg .bg-tt{min-height:44px;font-size:16px}#bg header{flex-wrap:wrap}#bg .bg-tab{order:3;flex:1 0 100%}#bg .bg-tab button{flex:1;padding:8px 4px;white-space:nowrap}#bg .bg-cot{display:none}#bg .bg-dong{grid-template-columns:44px 1fr 1fr 30px}#bg .bg-dong .h{grid-area:1/1/3/2;align-self:start;width:44px}#bg .bg-dong [data-f=ma]{grid-area:1/2/2/4}#bg .bg-dong [data-f=m2]{grid-area:2/2/3/3}#bg .bg-dong [data-f=ck]{grid-area:2/3/3/4}#bg .bg-dong .bg-bo{grid-area:1/4/2/5}#bg .bg-dong>span{display:none}#bg .bg-dong .tt{grid-area:3/1/4/5}#bg .bg-dong .bg-kho{grid-area:4/1/5/5}}' +
  '@media(max-width:900px){#bg .bg-than{grid-template-columns:minmax(0,1fr);padding:10px}#bg .bg-xem{position:static}#bg .bg-2{grid-template-columns:1fr}#bg footer button{flex:1 1 40%}#bg footer .tb{flex-basis:100%}#bg .bg-ls article{grid-template-columns:72px minmax(0,1fr)}#bg .bg-ls .h{width:72px;height:52px}#bg .bg-ls .n{grid-column:1/-1;justify-content:flex-start}}@media(max-width:600px){#bg .bg-ls .chip2{min-height:44px}#bg .bg-loc input{flex-basis:100%;min-height:44px;font-size:16px}#bg .bg-goi{grid-template-columns:minmax(0,1fr)}#bg .bg-goi input{font-size:16px;min-height:44px}#bg footer{padding-right:16px}}';

// Tài khoản khongLuu: người liên hệ để trống, tự chọn hoặc gõ mỗi lần, app không nhớ. Lưu và lịch sử vẫn như các tài khoản khác
function rieng() { return !!(O.nv && O.nv.khongLuu); }
// Mở báo giá: chỉ điền sẵn mã khách đã chọn, chưa nhập diện tích thì ô m² để trống. trong = 1: báo giá mới hoàn toàn
function moi(trong) {
  return { so: '', ngay: new Date().toISOString(), hieuLuc: nho('hieuLuc') || 7, khach: { ten: '', sdt: '', congTrinh: '', diaChi: '' }, dong: (trong ? [] : O.dongPhoi(true)).map(function (x) { return { ma: x.ma, m2: x.m2, ck: nho('ck') || 0 }; }).concat([{ ma: '', m2: '', ck: nho('ck') || 0 }]),
    ghiChu: nho('ghiChu') != null ? nho('ghiChu') : GHI_CHU, nv: rieng() ? { ten: '', sdt: '' } : { ten: nho('nvTen') || (O.nv && O.nv.ten) || O.tk.ten || O.tk.u, sdt: nho('sdt') || (O.nv && O.nv.sdt) || '' }, anh: '', phoi: O.phoi(), u: O.tk.u, tao: Date.now() };
}
function mo(o) {
  if (document.getElementById('bg')) return; O = o;
  if (!document.getElementById('bg-css')) { var st = document.createElement('style'); st.id = 'bg-css'; st.textContent = CSS + CSS_TO; document.head.appendChild(st); }
  d = document.createElement('div'); d.id = 'bg'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Báo giá');
  d.innerHTML = '<header><b>Báo giá<small>' + esc(O.tk.ten || O.tk.u) + '</small></b><div class="bg-tab"><button data-tab="lap" aria-pressed="true">Lập báo giá</button><button data-tab="ls" aria-pressed="false">Lịch sử</button>' + (O.thongKe ? '<button data-tk="1">Thống kê</button>' : '') + '</div><button class="bg-x" aria-label="Đóng">×</button></header><div class="bg-gia" role="status"></div><div class="bg-than"></div><footer></footer><datalist id="bg-ma"></datalist>';
  document.body.appendChild(d);
  d.querySelector('#bg-ma').innerHTML = O.ds.map(function (g) { return '<option value="' + esc(g.ma) + '">'; }).join('');
  BG = moi(); lap(); ganSuKien(); damBaoAnh(true); veGia(); demHen(); addEventListener('pg-gia', giaMoi);
}
function dong() { if (d) d.remove(); d = null; removeEventListener('pg-gia', giaMoi); }
// Dòng "Giá lấy lúc…" đầu màn hình, đổi màu và có nút lấy lại khi đang dùng giá cũ
function veGia() { var e = d && d.querySelector('.bg-gia'), k = DuLieu.tinhTrang(); if (!e) return; e.classList.toggle('cu', k.cu); e.innerHTML = '<span>' + esc(k.chu) + '</span>' + (k.cu && !k.cho ? '<button data-gia="1">Lấy lại giá</button>' : ''); }
// Có giá mới trong lúc đang lập: tính lại các dòng chưa chốt, danh sách gợi ý mã cũng đổi theo
function giaMoi() {
  if (!d) return; veGia(); O.ds = (window.DS_GACH || []).filter(function (g) { return g.gia; });
  d.querySelector('#bg-ma').innerHTML = O.ds.map(function (g) { return '<option value="' + esc(g.ma) + '">'; }).join('');
  if (d.querySelector('.bg-ds')) { capNhatDong(); xemSau(); }
}
function tb(t) { var e = d && d.querySelector('footer .tb'); if (e) { e.textContent = t; clearTimeout(tb.h); tb.h = setTimeout(function () { if (e) e.textContent = ''; }, 5000); } }
function lap() {
  d.querySelectorAll('[data-tab]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.tab === 'lap'); });
  var kh = BG.khach;
  d.querySelector('.bg-than').innerHTML = '<div class="bg-form">' +
    '<fieldset><legend>Thông tin khách hàng</legend><div class="bg-2"><label>Tên khách<input data-k="khach.ten" value="' + esc(kh.ten) + '" autocomplete="off"></label><label>Điện thoại<input data-k="khach.sdt" value="' + esc(kh.sdt) + '" inputmode="tel"></label><label>Công trình<input data-k="khach.congTrinh" value="' + esc(kh.congTrinh) + '" placeholder="Nhà ở gia đình"></label><label>Địa chỉ<input data-k="khach.diaChi" value="' + esc(kh.diaChi) + '"></label><label>Hẹn gọi lại (khách không thấy)<input type="date" data-k="hen" value="' + esc(BG.hen || '') + '"></label></div></fieldset>' +
    '<fieldset><legend>Mã gạch</legend><div class="bg-cot"><span></span><span>Mã gạch</span><span>Số m²</span><span>% giảm</span><span></span></div><div class="bg-ds"></div><div class="bg-ngaykho" role="status"></div>' +
    '<div class="bg-hang"><button class="chip2" data-them="1">+ Thêm mã</button><button class="chip2" data-phoi="1">Lấy gạch đang phối</button><label style="flex-direction:row;align-items:center;gap:6px">Giảm tất cả <input type="number" min="0" max="100" step="0.5" data-ckall style="width:70px">%</label></div><div class="bg-sum"><span>Tổng thanh toán</span><span class="bg-tongtien"></span></div></fieldset>' +
    '<fieldset><legend>Ảnh phối và ghi chú</legend><div class="bg-hang" style="margin:0 0 8px"><label style="flex-direction:row;align-items:center;gap:6px"><input type="checkbox" data-anh style="width:auto"' + (BG.anh || BG.khongAnh !== 1 ? ' checked' : '') + '> Kèm ảnh phối (tự lát theo các mã báo giá)</label><button class="chip2" data-chupl="1">Dựng lại ảnh phối</button></div><label>Ghi chú (mỗi dòng một ý)<textarea data-k="ghiChu">' + esc(BG.ghiChu) + '</textarea></label><div class="bg-2" style="margin-top:8px"><label>Số báo giá<input data-k="so" value="' + esc(BG.so) + '" placeholder="Tự cấp khi lưu" autocomplete="off"></label><label>Hiệu lực (ngày)<input type="number" min="1" max="90" data-k="hieuLuc" value="' + esc(BG.hieuLuc) + '"></label></div></fieldset>' +
    '<fieldset><legend>Nhân viên tư vấn</legend><div class="bg-2"><label style="position:relative">Họ và tên<input data-k="nv.ten" value="' + esc(BG.nv.ten) + '" autocomplete="off" placeholder="Gõ tên, ví dụ Lam"><div class="bg-goiy" hidden></div></label><label>Zalo / Điện thoại<input data-k="nv.sdt" value="' + esc(BG.nv.sdt) + '" inputmode="tel"></label></div></fieldset></div>' +
    '<div class="bg-xem"><div class="co"></div></div>';
  d.querySelector('footer').innerHTML = '<span class="tb" aria-live="polite"></span><button data-luu="1">Lưu</button><button data-moi="1">Báo giá mới</button><button data-pgh="1">Lập phiếu giao</button><button data-xls="1">Xuất Excel</button><button data-pdf="1">Xuất PDF</button><button class="chinh" data-jpg="1">Gửi ảnh Zalo</button>';
  veDong(); veXem();
}
// Chữ dưới mỗi dòng. Mã không khớp: báo mã đang ẩn, hoặc mã đúng khi chỉ khác đuôi (-H+, -FP); rời ô là app tự đổi
function chuDong(x, z) {
  if (!z) return '';
  if (!z.thieu) return (x.tu ? '<em>Đã đổi từ ' + esc(x.tu) + ' sang mã đúng ' + esc(z.ma) + '</em><br>' : '') + esc(z.ten) + ' · ' + esc(z.qc) + '<br>' + (z.gia ? so(z.gia) + ' đ/m²' + (z.ck ? ' → ' + so(z.giaSau) + ' đ/m²' : '') : 'Giá liên hệ') + ' · ' + soM2(z.m2) + ' m²' + (z.vt && z.m2v && z.m2 ? ' (≈ ' + soM2(z.m2 / (z.vt * z.m2v)) + ' thùng)' : '') + ' · <b>' + so(z.thanhTien) + ' đ</b>';
  if (O.maAn(z.ma)) return 'Mã này đang ẩn khỏi app';
  if (O.maThieu(z.ma)) return 'Mã này trên bảng giá chưa điền Rộng, Dài';
  var l = O.timDuoi(z.ma);
  return l.length ? '<em>Mã đúng: ' + esc(l[0].ma) + (l[0].gia ? ' · ' + so(l[0].gia) + ' đ/m²' : '') + '</em>' : 'Không có mã này trong bảng giá';
}
/* ---------- tồn kho dưới từng dòng: chỉ nhân viên thấy, không in ra báo giá ---------- */
var KHO = { luc: 0, theo: {}, nhap: {}, thay: {}, ngay: '', loi: '' }, henKho = 0, luotKho = 0;
function khoSau() { clearTimeout(henKho); henKho = setTimeout(layKho, 500); }
function gachBG() { var co = {}; return BG.dong.map(function (x) { return x.ma && O.tim(x.ma); }).filter(function (g) { return g && !co[g.ma] && (co[g.ma] = 1); }); }
function layKho() {
  var T = window.TroLy && TroLy.kho; if (!d || !d.querySelector('.bg-ds')) return;
  if (!T) { clearTimeout(henKho); henKho = setTimeout(layKho, 1000); return; } // bé trợ lý nạp sau cùng
  if (Date.now() - KHO.luc > 5 * 6e4) KHO = { luc: Date.now(), theo: {}, nhap: {}, thay: {}, ngay: '', loi: '' }; // số liệu quá 5 phút thì hỏi lại
  var K = KHO, moi = gachBG().filter(function (g) { return !(g.ma in K.theo); }), l = ++luotKho;
  if (!moi.length) { veKho(); return timThay(); }
  K.loi = ''; K.cho = 1; veKho();
  var han = new Promise(function (ok, hong) { setTimeout(function () { hong(new Error('CHAM')); }, 30000); });
  Promise.race([T.cua(moi), han]).then(function (k) { Object.assign(K.theo, k.theo); K.ngay = k.ngay; }, function (e) { K.loi = e && e.message === 'TAI_KHOAN' ? 'Tài khoản này chưa xem được tồn kho.' : 'Chưa lấy được tồn kho.'; })
    .then(function () { if (l === luotKho) K.cho = 0; if (K === KHO) { veKho(); timThay(); } });
}
function can(ma) { return BG.dong.reduce(function (t, x) { return x.ma === ma ? t + lam2(x.m2) : t; }, 0); } // cùng mã ở nhiều dòng thì cộng lại
// Mã thiếu hoặc hết hàng: xem lịch nhập và tìm mẫu gần giống (cùng cỡ, cùng bề mặt) còn đủ hàng
function timThay() {
  var K = KHO, T = TroLy.kho;
  gachBG().forEach(function (g) {
    if (!(g.ma in K.theo)) return; var m2 = can(g.ma), x = T.xet(g, K.theo[g.ma], m2); if (['thieu', 'het', 'le'].indexOf(x.tt) < 0) return;
    if (!K.nhap[g.ma]) { K.nhap[g.ma] = { cho: 1, l: [] }; T.nhap(g).then(function (l) { K.nhap[g.ma] = { l: l }; }, function () { K.nhap[g.ma] = { l: [], loi: 1 }; }).then(function () { if (K === KHO) veKho(); }); }
    if (!K.thay[g.ma]) { K.thay[g.ma] = { cho: 1, l: [] }; var ds = O.tuongTu ? O.tuongTu(g) : []; T.cua(ds).then(function (k) { Object.assign(K.theo, k.theo); K.thay[g.ma] = { l: ds.map(function (y) { return { g: y, dong: k.theo[y.ma] }; }) }; }, function () { K.thay[g.ma] = { l: [] }; }).then(function () { if (K === KHO) veKho(); }); }
  });
}
function chuKho(g) {
  var K = KHO, T = window.TroLy && TroLy.kho, m2 = can(g.ma), r = K.theo[g.ma]; if (!T) return ['', ''];
  if (r === undefined) return ['', K.loi ? '' : K.cho ? 'Đang xem kho…' : ''];
  var x = T.xet(g, r, m2), con = x.m2 ? soM2(Math.floor(x.m2)) + ' m²' : '', lo = function (y) { return esc(y.kho) + ', lô ' + esc(y.lo) + ' (' + soM2(Math.floor(y.m2)) + ' m²)' + (y.tg ? ', ' + esc(y.tg) : ''); };
  if (x.tt === 'du') return ['tot', '<b>Đủ hàng</b> · ' + lo(x.lo[0])];
  if (x.tt === 'con') return ['tot', '<b>Còn hàng</b> · tổng ' + con + '. Nhập số m² để xem có đủ không'];
  if (x.tt === 'ghep') return ['vua', '<b>Đủ nhưng phải ghép ' + x.lo.length + ' lô</b>, màu có thể lệch nhẹ · ' + x.lo.map(lo).join(' + ')];
  if (x.tt === 'rai') return ['vua', '<b>Hàng nằm rải nhiều lô</b> · tổng ' + con + ', không kho nào gom đủ trong 3 lô'];
  if (x.tt === 'la') return ['', 'Chưa tra được tồn kho của mã này'];
  if (x.tt === 'ro') return ['', 'Kho còn ' + soM2(x.sl) + ' ' + esc(x.dv) + '. Mã này thiếu số viên/thùng nên chưa đổi ra m²'];
  var h = x.tt === 'het' ? '<b>Hết hàng</b>' : x.tt === 'le' ? '<b>Chỉ còn lô lẻ</b> · tổng ' + con : '<b>Thiếu ' + soM2(Math.ceil(x.thieu)) + ' m²</b> · kho còn ' + con;
  var n = K.nhap[g.ma], th = K.thay[g.ma];
  if (n && !n.cho) h += '<br>' + (n.loi ? 'Chưa xem được lịch nhập hàng' : n.l.length ? 'Dự kiến nhập kho: ' + esc(n.l.slice(0, 3).join('; ')) : 'Chưa có lịch nhập hàng');
  var l = th ? th.l.filter(function (y) { var t = T.xet(y.g, y.dong, m2).tt; return t === 'du' || t === 'con'; }).slice(0, 3) : [];
  if (l.length) h += '<div class="bg-thay"><span>Mẫu gần giống đủ hàng, bấm để đổi:</span>' + l.map(function (y) { return '<button type="button" data-thay="' + esc(y.g.ma) + '"><i style="background-image:url(' + esc(dongTu(y.g).anh) + ')"></i><span>' + esc(y.g.ma) + '<br><small>' + so(y.g.gia) + ' đ/m²</small></span></button>'; }).join('') + '</div>';
  return [x.tt === 'het' || x.tt === 'thieu' ? 'xau' : 'vua', h];
}
function veKho() {
  if (!d || !d.querySelector('.bg-ds')) return; var co = 0;
  d.querySelectorAll('.bg-dong').forEach(function (r) {
    var y = BG.dong[+r.dataset.i], g = y && y.ma && O.tim(y.ma), c = g ? chuKho(g) : ['', ''], e = r.querySelector('.bg-kho'); if (g) co = 1;
    if (e.dataset.c === c.join('|')) return; e.dataset.c = c.join('|'); e.className = 'bg-kho ' + c[0]; e.innerHTML = c[1];
  });
  var n = d.querySelector('.bg-ngaykho'); n.classList.toggle('cu', /chưa cập nhật/.test(KHO.ngay)); n.innerHTML = !co ? '' : KHO.loi ? esc(KHO.loi) + ' <button type="button" data-lkho="1">Thử lại</button>' : esc(KHO.ngay);
}
// Đổi mã của một dòng, giữ số m² và % giảm. tu = mã người dùng đã gõ, khi app tự đổi đuôi
function doiMa(n, ma, tu) { var y = BG.dong[n]; BG.dong[n] = { ma: ma, m2: doiCu(y).m2, ck: y.ck }; if (tu) BG.dong[n].tu = tu; }
function veDong() {
  var k = tinhBG(BG), i = 0;
  d.querySelector('.bg-ds').innerHTML = BG.dong.map(function (x, n) {
    var z = x.ma ? k.dong[i++] : null, ok = z && !z.thieu;
    return '<div class="bg-dong" data-i="' + n + '"><div class="h" style="' + (ok ? 'background-image:url(' + esc(z.anh) + ')' : '') + '"></div><input list="bg-ma" data-f="ma" value="' + esc(x.ma) + '" placeholder="Gõ mã gạch" autocomplete="off" autocapitalize="characters"><input type="number" min="0" step="0.01" data-f="m2" value="' + esc(x.m2 == null ? '' : x.m2) + '" inputmode="decimal" placeholder="Số m²" aria-label="Số m²"><input type="number" min="0" max="100" step="0.5" data-f="ck" value="' + esc(x.ck) + '" inputmode="decimal" placeholder="% giảm" aria-label="% giảm giá"><button class="bg-bo" data-bo="' + n + '" aria-label="Bỏ dòng">×</button>' +
      '<span></span><div class="tt' + (z && z.thieu ? ' loi' : '') + '">' + chuDong(x, z) + '</div><span></span><div class="bg-kho"></div></div>';
  }).join('');
  d.querySelector('.bg-tongtien').textContent = so(k.tong) + ' đ'; veKho(); khoSau();
}
function veXem() {
  var x = d && d.querySelector('.bg-xem'); if (!x) return; var co = x.querySelector('.co'), w = x.clientWidth - 24 || 360, s = Math.min(1, w / 794);
  var bg = Object.assign({}, BG, { anh: d.querySelector('[data-anh]') && !d.querySelector('[data-anh]').checked ? '' : BG.anh });
  co.innerHTML = banTo(bg, tinhBG(bg)); co.style.transform = 'scale(' + s + ')'; co.style.width = '794px'; x.style.height = Math.ceil(co.firstChild.offsetHeight * s + 24) + 'px';
}
var henXem; function xemSau() { clearTimeout(henXem); henXem = setTimeout(veXem, 250); }
function banLuu() { var bg = JSON.parse(JSON.stringify(BG)); var c = d.querySelector('[data-anh]'); if (c && !c.checked) { bg.anh = ''; bg.khongAnh = 1; } bg.dong = bg.dong.filter(function (x) { return x.ma; }); return chot(bg); }
function kiemTra() { var k = tinhBG(BG); if (!BG.khach.ten.trim()) return 'Nhập tên khách trước đã.'; if (!k.dong.length) return 'Thêm ít nhất một mã gạch.'; var t = k.dong.find(function (x) { return x.thieu; }); if (t) return 'Mã ' + t.ma + (O.maAn(t.ma) ? ' đang ẩn khỏi app.' : O.maThieu(t.ma) ? ' chưa điền Rộng, Dài trên bảng giá.' : ' không có trong bảng giá.'); var kt = k.dong.find(function (x) { return !x.m2; }); if (kt) return 'Mã ' + kt.ma + ' chưa có số m².'; if (trungSo(BG)) return 'Số ' + BG.so + ' đã dùng cho báo giá khác. Xoá ô số để app tự cấp.'; return ''; }
// Ảnh phối phải đúng các mã đang báo giá: mã đổi thì lát lại phòng theo các mã này rồi chụp
function maHienTai() { return tinhBG(BG).dong.filter(function (x) { return !x.thieu; }).map(function (x) { return x.ma; }); }
function damBaoAnh(ep) {
  var c = d && d.querySelector('[data-anh]'), m = maHienTai(), k = m.slice().sort().join('|');
  if ((c && !c.checked) || !m.length || (!ep && k === BG.maAnh && BG.anh)) return Promise.resolve();
  tb('Đang dựng ảnh phối theo mã báo giá…');
  return O.anhTheoMa(m).then(function (r) { if (r) { BG.anh = r.anh; BG.phoi = r.phoi; BG.maAnh = k; tb(''); } else { BG.anh = ''; BG.maAnh = k; tb('Các mã này không lát được trong phòng mẫu nên báo giá không kèm ảnh phối.'); } veXem(); }, function () { tb(''); });
}
var henAnh; function anhSau() { clearTimeout(henAnh); henAnh = setTimeout(function () { damBaoAnh(); }, 900); }
function luuVa(xuat) {
  var loi = kiemTra(); if (loi) { boDan(); return tb(loi); }
  if (dangLuu) return; dangLuu = 1;
  // Mở báo giá cũ rồi đổi số: thành báo giá mới, bản cũ giữ nguyên
  if (dsMay().some(function (x) { return ma(x) === ma(BG) && x.so !== tri(BG.so); })) { BG.tao = Date.now(); delete BG.gui; delete BG.tt; delete BG.ttNgay; delete BG.nk; }
  if (!tri(BG.so)) tb('Đang cấp số báo giá…'); var bg = BG;
  return damBaoAnh().then(function () { return capSo(bg); }).then(function (tam) {
    dangLuu = 0; if (!d || BG !== bg) return boDan(); var o = d.querySelector('[data-k=so]'); if (o) o.value = BG.so; veXem(); luuVa2(xuat, tam);
  }, function (e) { dangLuu = 0; boDan(); console.error(e); tb('Chưa lưu được, thử lại giúp mình.'); });
}
var dangLuu = 0, daMung = '';
function luuVa2(xuat, tam) {
  var bg = banLuu(); if (!rieng()) { nho('sdt', BG.nv.sdt); nho('nvTen', BG.nv.ten); } nho('ghiChu', BG.ghiChu); nho('hieuLuc', BG.hieuLuc);
  if (!luu(bg)) tb('Máy không cho lưu lịch sử (chế độ ẩn danh?).');
  if (!xuat) {
    tb('Đã lưu báo giá ' + bg.so + (tam ? '. Chưa gọi được máy chủ nên dùng số tạm' : ''));
    // Mỗi báo giá mèo chỉ nhảy một lần, lưu lại thì thôi
    if (!tam && daMung !== bg.so && window.PG && PG.chucMung) { daMung = bg.so; var k = tinhBG(bg), co = k.dong.filter(function (x) { return !x.thieu; }); PG.chucMung({ con: 'meo', chu: 'Báo giá xong rồi!', phu: 'Đã lưu báo giá ' + bg.so, o: [['Số mã', co.length], ['Diện tích', lam2(co.reduce(function (s, x) { return s + x.m2; }, 0)), ' m²'], ['Tổng tiền', lam2(k.tong / 1e6), ' tr']] }); }
    return;
  }
  tb(xuat === 'jpg' ? 'Đang tạo ảnh báo giá…' : 'Đang tạo tệp ' + (xuat === 'pdf' ? 'PDF' : 'Excel') + '…');
  (xuat === 'pdf' ? xuatPDF(bg) : xuat === 'jpg' ? xuatAnh(bg) : xuatExcel(bg)).then(function (f) { tb('Đã tạo ' + f.name); daGui(bg); try { dispatchEvent(new CustomEvent('pg-bao-gia-xong', { detail: { so: bg.so } })); } catch (e) {} return giao(f); }, function (e) { boDan(); console.error(e); tb(e && e.message ? e.message : 'Chưa tạo được tệp, thử lại giúp mình.'); });
}
// Chuyển khách, mã gạch, số m² và giá sau giảm sang phiếu giao hàng (phieu-giao.js), không phải nhập lại
function phieuGiao(bg) { O.phieuGiao({ khach: bg.khach, dong: tinhBG(bg).dong.filter(function (x) { return !x.thieu; }).map(function (x) { return { ma: x.ma, m2: x.m2, gia: x.giaSau }; }) }); }
/* ---------- theo khách: hẹn gọi lại (bg.hen = 'yyyy-mm-dd'), nhật ký gọi (bg.nk = [{ t, chu }]), lưu chung trong báo giá ---------- */
function homNay(them) { var t = new Date(); t.setDate(t.getDate() + (them || 0)); return t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2); }
function ngayHen(h) { var p = h.split('-'); return new Date(+p[0], p[1] - 1, +p[2]); }
function canGoi(x) { return !x.tt && /^\d{4}-\d\d-\d\d$/.test(x.hen || '') && x.hen <= homNay(); }
function chuHen(h) {
  if (!/^\d{4}-\d\d-\d\d$/.test(h || '')) return ''; var n = Math.round((ngayHen(h) - ngayHen(homNay())) / 864e5);
  return n < 0 ? 'Trễ hẹn gọi ' + -n + ' ngày' : n === 0 ? 'Hẹn gọi hôm nay' : n === 1 ? 'Hẹn gọi ngày mai' : 'Hẹn gọi ' + ngayVN(ngayHen(h).toISOString());
}
function theoKhach(bg, hen, chu) {
  if (chu) bg.nk = (bg.nk || []).concat({ t: Date.now(), chu: String(chu).slice(0, 300) }).slice(-50);
  bg.hen = hen || ''; if (BG && BG.tao === bg.tao) { BG.hen = bg.hen; BG.nk = bg.nk; }
  luu(bg); demHen();
}
// Số khách cần gọi hiện trên nút Lịch sử
function demHen() { var b = d && d.querySelector('[data-tab=ls]'), n = dsMay().filter(canGoi).length; if (b) b.innerHTML = 'Lịch sử' + (n ? ' <i class="bg-so" aria-label="' + n + ' khách cần gọi">' + n + '</i>' : ''); }
// Cùng khách: trùng số điện thoại; báo giá không ghi số thì so tên
function soDT(x) { return String(x.khach.sdt || '').replace(/\D/g, '').replace(/^84(?=\d{9}$)/, '0'); }
function tenKH(x) { return boDau(x.khach.ten).toLowerCase().replace(/\s+/g, ' ').trim(); }
function cungKhach(a, b) { var p = soDT(a), q = soDT(b); return p && q ? p === q : tenKH(a) === tenKH(b) && !!tenKH(a); }
function lichSuVe() {
  d.querySelectorAll('[data-tab]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.tab === 'ls'); });
  d.querySelector('footer').innerHTML = '<span class="tb" aria-live="polite"></span><button class="chinh" data-tab="lap">Quay lại lập báo giá</button>';
  var th = d.querySelector('.bg-than'); th.innerHTML = '<div class="bg-ls"><p>Đang tải lịch sử…</p></div>';
  var l = [], may = true, loc = '', tim = '', khach = null, mo1 = null;
  function hien() {
    var q = boDau(tim).toLowerCase().trim(), qs = q.replace(/\D/g, '');
    return l.filter(function (x) {
      if (khach) return cungKhach(x, khach);
      if (loc === 'goi' && !canGoi(x) || loc === 'cho' && x.tt) return false;
      return !q || (tenKH(x) + ' ' + boDau([x.so, x.khach.diaChi, x.khach.congTrinh].concat(x.dong.map(function (y) { return y.ma; })).join(' ')).toLowerCase()).indexOf(q) >= 0 || qs.length >= 3 && soDT(x).indexOf(qs) >= 0;
    }).sort(function (a, b) { return loc === 'goi' ? (a.hen < b.hen ? -1 : a.hen > b.hen ? 1 : 0) : 0; });
  }
  function the(x) {
    var i = l.indexOf(x), sdt = soDT(x), h = !x.tt && chuHen(x.hen), nk = x.nk || [], cuoi = nk[nk.length - 1], n = khach ? 0 : l.filter(function (y) { return cungKhach(y, x); }).length;
    return '<article data-the="' + i + '"><div class="h" style="' + (x.anh ? 'background-image:url(' + x.anh + ')' : '') + '"></div><div><b>' + esc(x.so) + ' · ' + esc(x.khach.ten) + '</b><br><small>' + ngayVN(x.ngay) + (x.khach.diaChi ? ' · ' + esc(x.khach.diaChi) : '') + ' · ' + x.dong.length + ' mã' + (x.gui ? ' · Gửi ' + ngayVN(x.gui) : ' · Chưa gửi') + '</small><br><b style="color:#5E3E10">' + so(x.tong) + ' đ</b>' +
      (h ? '<br><b class="bg-hen' + (canGoi(x) ? ' den' : '') + '">' + h + '</b>' : '') + (cuoi && !khach ? '<br><small>Lần gọi gần nhất ' + ngayVN(cuoi.t) + ': ' + esc(cuoi.chu) + '</small>' : '') +
      (khach && nk.length ? '<ul class="bg-nk">' + nk.slice().reverse().map(function (y) { return '<li>' + ngayVN(y.t) + ': ' + esc(y.chu) + '</li>'; }).join('') + '</ul>' : '') + '</div><div class="n">' +
      '<select class="bg-tt ' + (x.tt || '') + '" data-tt="' + i + '" aria-label="Tình trạng đơn">' + [['', 'Đang chờ'], ['chot', 'Đã chốt'], ['mat', 'Không chốt']].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === (x.tt || '') ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>' +
      (sdt ? '<a class="chip2" href="tel:' + sdt + '">Gọi ' + esc(x.khach.sdt) + '</a>' : '') + '<button class="chip2" data-goi="' + i + '" aria-expanded="' + (mo1 === x) + '">Hẹn, ghi cuộc gọi</button>' + (n > 1 ? '<button class="chip2" data-kh="' + i + '">Khách này: ' + n + ' báo giá</button>' : '') +
      '<button class="chip2" data-mo="' + i + '">Mở lại</button>' + (x.phoi ? '<button class="chip2" data-mophoi="' + i + '">Xem phối</button>' : '') + '<button class="chip2" data-lpdf="' + i + '">PDF</button><button class="chip2" data-lxls="' + i + '">Excel</button><button class="chip2" data-ljpg="' + i + '">Ảnh Zalo</button><button class="chip2" data-lpgh="' + i + '">Phiếu giao</button><button class="chip2" data-xoa="' + i + '" style="color:#B04040">Xoá</button></div>' +
      (mo1 === x ? '<div class="bg-goi"><label>Khách nói gì (nếu vừa gọi)<input data-nk maxlength="300" placeholder="Ví dụ: chờ hỏi vợ, đang so giá"></label><label>Hẹn gọi lại<input type="date" data-henlai min="' + homNay() + '" value="' + esc(x.hen && x.hen >= homNay() ? x.hen : '') + '"></label><div class="bg-hang"><button class="chip2" data-sau="1">Mai</button><button class="chip2" data-sau="3">3 ngày nữa</button><button class="chip2" data-sau="7">1 tuần nữa</button><button class="chip2 luu" data-luugoi="' + i + '">Lưu</button></div></div>' : '') + '</article>';
  }
  function ve() {
    if (!d) return; var r = hien(), g = l.filter(canGoi).length, cho = l.filter(function (x) { return !x.tt; }).length;
    th.innerHTML = '<div class="bg-ls">' + (may ? '' : '<p class="bg-nho">Đang hiện lịch sử lưu trên máy này.</p>') +
      (khach ? '<div class="bg-loc"><button class="chip2" data-hetkh="1">‹ Tất cả khách</button><b>' + esc(khach.khach.ten) + '</b><span>' + r.length + ' báo giá, đã chốt ' + so(r.reduce(function (t, x) { return t + (x.tt === 'chot' ? x.tong || 0 : 0); }, 0)) + ' đ</span></div>'
        : '<div class="bg-loc">' + [['', 'Tất cả', l.length], ['goi', 'Cần gọi hôm nay', g], ['cho', 'Đang chờ', cho]].map(function (o) { return '<button class="chip2" data-loc="' + o[0] + '" aria-pressed="' + (loc === o[0]) + '">' + o[1] + ' (' + o[2] + ')</button>'; }).join('') + '<input type="search" data-tim placeholder="Tìm tên, số điện thoại, mã gạch" aria-label="Tìm báo giá" value="' + esc(tim) + '"></div>') +
      '<div class="bg-kq">' + kq(r) + '</div></div>';
  }
  function kq(r) { return r.map(the).join('') || '<p>' + (!l.length ? 'Chưa có báo giá nào.' : loc === 'goi' ? 'Hôm nay không có khách nào cần gọi. Đặt ngày ở nút "Hẹn, ghi cuộc gọi" của từng báo giá.' : 'Không tìm thấy báo giá nào.') + '</p>'; }
  th.oninput = function (e) { if (e.target.dataset.tim != null) { tim = e.target.value; th.querySelector('.bg-kq').innerHTML = kq(hien()); } };
  th.onchange = function (e) { var s = e.target; if (s.dataset.tt == null) return; var x = l[+s.dataset.tt]; datTT(x, s.value); demHen(); ve(); tb(x.so + ': ' + s.options[s.selectedIndex].text.toLowerCase()); };
  th.onclick = function (e) {
    var b = e.target.closest('button'), t = b && b.dataset; if (!b) return;
    if (t.loc != null) { loc = t.loc; mo1 = null; return ve(); }
    if (t.hetkh) { khach = null; return ve(); }
    if (t.sau) { th.querySelector('[data-henlai]').value = homNay(+t.sau); return; }
    var x = l[+(t.mo || t.mophoi || t.lpdf || t.lxls || t.ljpg || t.lpgh || t.xoa || t.goi || t.kh || t.luugoi)]; if (!x) return;
    if (t.kh != null) { khach = x; ve(); th.scrollTop = 0; }
    else if (t.goi != null) { mo1 = mo1 === x ? null : x; ve(); if (mo1) th.querySelector('[data-nk]').scrollIntoView({ block: 'center' }); }
    else if (t.luugoi != null) {
      var chu = tri(th.querySelector('[data-nk]').value), h = th.querySelector('[data-henlai]').value;
      if (!chu && !h && !x.hen) return tb('Ghi khách nói gì hoặc chọn ngày hẹn trước đã.');
      theoKhach(x, h, chu); mo1 = null; ve(); tb(h ? 'Đã lưu. ' + chuHen(h) : 'Đã lưu, không hẹn gọi lại');
    }
    else if (t.mo != null) { BG = JSON.parse(JSON.stringify(x)); BG.dong = BG.dong.map(doiCu); BG.dong.push({ ma: '', m2: '', ck: 0 }); th.onclick = th.oninput = th.onchange = null; lap(); }
    else if (t.mophoi != null) { O.moPhoi(x.phoi); dong(); }
    else if (t.lpdf != null || t.lxls != null || t.ljpg != null) { if (t.ljpg != null) moDan(); tb('Đang tạo tệp…'); (t.lpdf != null ? xuatPDF(x) : t.ljpg != null ? xuatAnh(x) : xuatExcel(x)).then(function (f) { tb('Đã tạo ' + f.name); daGui(x); return giao(f); }, function (e) { boDan(); tb(e && e.message || 'Chưa tạo được tệp.'); }); }
    else if (t.lpgh != null) { if (!x.tt) { datTT(x, 'chot'); demHen(); ve(); tb('Đã đánh dấu ' + x.so + ' là đã chốt vì có phiếu giao'); } phieuGiao(x); }
    else if (t.xoa != null && confirm('Xoá báo giá ' + x.so + ' của ' + x.khach.ten + '?')) { if (window.ThongKe) ThongKe.xoaBG(x); ghiMay(dsMay().filter(function (y) { return ma(y) !== ma(x); })); dsXoa(dsXoa().concat(ma(x))); guiXoa(); l.splice(l.indexOf(x), 1); demHen(); ve(); }
  };
  lichSu().then(function (r) { if (!d || !d.querySelector('.bg-ls')) return; l = r.l; may = r.may; if (l.some(canGoi)) loc = 'goi'; demHen(); ve(); });
}
// Gõ tên người báo giá: chỉ hiện gợi ý khi đã gõ chữ, khớp đầu tên hoặc bất kỳ chữ nào trong tên (không dấu)
function goiY(i) {
  var h = i.parentNode.querySelector('.bg-goiy'), q = boDau(i.value).toLowerCase().trim();
  var l = !q ? [] : dsNV().filter(function (x) { var t = boDau(x.ten).toLowerCase(); return t.indexOf(q) === 0 || t.split(/\s+/).some(function (w) { return w.indexOf(q) === 0; }) || t.indexOf(q) >= 0 && q.length > 2; }).filter(function (x) { return x.ten !== i.value; });
  if (!l.length) { h.hidden = true; h.innerHTML = ''; return; }
  h.innerHTML = l.map(function (x) { return '<button type="button" data-nvgoi="' + esc(x.ten) + '" data-nvsdt="' + esc(x.sdt || '') + '">' + esc(x.ten) + (x.sdt ? ' <small>' + esc(x.sdt) + '</small>' : '') + '</button>'; }).join(''); h.hidden = false;
}
function tri(x) { return String(x || '').trim(); }
function coNV(bg) { return !!(bg.nv && (tri(bg.nv.ten) || tri(bg.nv.sdt))); }
function dsNV() { return ((window.CAU_HINH && CAU_HINH.baoGia) || []).filter(function (x) { return x && x.ten; }); }
function datGT(path, v) { var a = path.split('.'), o = BG; while (a.length > 1) o = o[a.shift()]; o[a[0]] = v; }
function ganSuKien() {
  d.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('bg-x')) return dong();
    if (b.dataset.tab === 'lap') { var th = d.querySelector('.bg-than'); th.onclick = th.oninput = th.onchange = null; return lap(); }
    if (b.dataset.tab === 'ls') return lichSuVe();
    if (b.dataset.tk) return O.thongKe();
    if (b.dataset.gia) { b.disabled = true; b.textContent = 'Đang lấy…'; O.thuGia().then(veGia); }
    else if (b.dataset.them) { BG.dong.push({ ma: '', m2: '', ck: nho('ck') || 0 }); veDong(); var ip = d.querySelectorAll('.bg-dong input[data-f=ma]'); ip[ip.length - 1].focus(); }
    else if (b.dataset.bo != null) { BG.dong.splice(+b.dataset.bo, 1); if (!BG.dong.length) BG.dong.push({ ma: '', m2: '', ck: 0 }); veDong(); xemSau(); anhSau(); }
    else if (b.dataset.phoi) { var co = BG.dong.filter(function (x) { return x.ma; }); O.dongPhoi().forEach(function (x) { if (!co.some(function (y) { return y.ma === x.ma; })) co.push({ ma: x.ma, m2: x.m2, ck: nho('ck') || 0 }); }); co.push({ ma: '', m2: '', ck: nho('ck') || 0 }); BG.dong = co; veDong(); xemSau(); anhSau(); if (co.some(function (x) { return x.ma && !+x.m2; })) tb('Nhập số m² cho từng mã trước khi gửi khách.'); }
    else if (b.dataset.chupl) { d.querySelector('[data-anh]').checked = true; damBaoAnh(true); }
    else if (b.dataset.pgh) phieuGiao(BG);
    else if (b.dataset.lkho) { KHO.luc = 0; layKho(); }
    else if (b.dataset.thay) { doiMa(+b.closest('.bg-dong').dataset.i, b.dataset.thay); veDong(); xemSau(); anhSau(); }
    else if (b.dataset.luu) luuVa();
    else if (b.dataset.pdf) luuVa('pdf');
    else if (b.dataset.xls) luuVa('xls');
    else if (b.dataset.jpg) { moDan(); luuVa('jpg'); }
    else if (b.dataset.moi) { BG = moi(1); lap(); }
  });
  d.addEventListener('input', function (e) {
    var i = e.target, r = i.closest('.bg-dong');
    if (r && i.dataset.f) { var x = BG.dong[+r.dataset.i]; if (i.dataset.f === 'ma' && x.gia != null) x = BG.dong[+r.dataset.i] = { ma: x.ma, m2: doiCu(x).m2, ck: x.ck }; x[i.dataset.f] = i.dataset.f === 'ma' ? i.value.trim().toUpperCase() : i.value; if (i.dataset.f === 'ma') delete x.tu; if (i.dataset.f === 'ck') nho('ck', +i.value || 0); capNhatDong(); xemSau(); return; }
    if (i.dataset.ckall != null) { var v = +i.value || 0; BG.dong.forEach(function (x) { x.ck = v; }); nho('ck', v); d.querySelectorAll('.bg-dong input[data-f=ck]').forEach(function (n) { n.value = v; }); capNhatDong(); xemSau(); return; }
    if (i.dataset.k) { datGT(i.dataset.k, i.dataset.k === 'hieuLuc' ? +i.value || 7 : i.value); xemSau(); if (i.dataset.k === 'nv.ten') goiY(i); }
    if (i.dataset.anh != null) xemSau();
  });
  d.addEventListener('mousedown', function (e) { var b = e.target.closest && e.target.closest('[data-nvgoi]'); if (!b) return; e.preventDefault(); BG.nv.ten = b.dataset.nvgoi; BG.nv.sdt = b.dataset.nvsdt; d.querySelector('[data-k="nv.ten"]').value = BG.nv.ten; d.querySelector('[data-k="nv.sdt"]').value = BG.nv.sdt; b.parentNode.hidden = true; xemSau(); });
  d.addEventListener('focusout', function (e) { if (e.target.dataset && e.target.dataset.k === 'nv.ten') setTimeout(function () { var h = d && d.querySelector('.bg-goiy'); if (h) h.hidden = true; }, 150); });
  d.addEventListener('change', function (e) { var i = e.target; if (i.dataset && i.dataset.f === 'ma') { var m = i.value.trim().toUpperCase(), n = +i.closest('.bg-dong').dataset.i, g = O.tim(m), l;
      if (g) { if (BG.dong[n].ma !== g.ma) doiMa(n, g.ma); }
      else if (m && !O.maAn(m)) { l = O.timDuoi(m); if (l.length) doiMa(n, l[0].ma, m); else if (g = O.timGan(m)) doiMa(n, g.ma); }
      // Chỉ thay chữ trong ô, không vẽ lại dòng: vẽ lại làm mất con trỏ khi vừa bấm sang ô Số m²
      i.value = BG.dong[n].ma; var o2 = i.closest('.bg-dong').querySelector('[data-f=m2]'), m2 = BG.dong[n].m2; o2.value = m2 == null ? '' : m2;
      capNhatDong(); xemSau(); anhSau(); } if (i.dataset && i.dataset.anh != null) { veXem(); if (i.checked) damBaoAnh(); } });
  addEventListener('resize', xemSau);
}
// Cập nhật chữ dưới từng dòng mà không vẽ lại ô nhập (giữ con trỏ đang gõ)
function capNhatDong() {
  var k = tinhBG(BG), i = 0;
  d.querySelectorAll('.bg-dong').forEach(function (r) {
    var x = BG.dong[+r.dataset.i], z = x.ma ? k.dong[i++] : null, ok = z && !z.thieu, tt = r.querySelector('.tt');
    r.querySelector('.h').style.backgroundImage = ok ? 'url(' + z.anh + ')' : ''; tt.className = 'tt' + (z && z.thieu ? ' loi' : '');
    tt.innerHTML = chuDong(x, z);
  });
  d.querySelector('.bg-tongtien').textContent = so(k.tong) + ' đ'; veKho(); khoSau();
}
window.BaoGia = { mo: mo, tinhBG: tinhBG, xuatPDF: xuatPDF, xuatExcel: xuatExcel, xuatAnh: xuatAnh };
})();
