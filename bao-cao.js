// Bé bot làm báo cáo Excel từ file doanh thu (Yến 27/12/2026): người dùng bấm kẹp giấy trong khung chat của bé (tro-ly.js), chọn file SAP .xlsx,
// bé đọc ngay trên máy (bao-cao-tinh.js, chạy trong Worker), nói tóm tắt trong chat rồi xuất Excel theo mẫu của Yến. File không gửi đi đâu.
// Tài khoản khách đại lý không có tính năng này. Tệp này chỉ tải khi người dùng gửi file đầu tiên.
(function () {
'use strict';
var may = null, cho = {}, soLan = 0, C = null, F = null, DM = null, KY = null, tepCu = null, dang = false, CHU = '', LUC = 0;
function bo(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9/.\-]+/g, ' ').trim(); }
function nho(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} return null; }
function so(n) { return Math.round(n).toLocaleString('vi-VN'); }
function tienGon(n) { var a = Math.abs(n); return a >= 1e9 ? (n / 1e9).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' tỷ' : a >= 1e6 ? (n / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' triệu' : so(n) + ' đ'; }
function goi(lenh, y, bao) {
  if (!may) {
    may = new Worker('bao-cao-tinh.js');
    may.onmessage = function (e) { var d = e.data, c = cho[d.id]; if (!c) return; if (d.bao) { if (c.bao) c.bao(d.bao); return; } delete cho[d.id]; d.loi ? c.loi(new Error(d.loi)) : c.ok(d.k); };
    may.onerror = function (e) { if (e.preventDefault) e.preventDefault(); var ds = cho; cho = {}; may = null; F = null; Object.keys(ds).forEach(function (i) { ds[i].loi(new Error('Máy không đủ bộ nhớ hoặc mạng chập chờn nên mình chưa đọc được. Bạn đóng bớt ứng dụng khác rồi gửi lại file nha.')); }); };
  }
  return new Promise(function (ok, loi) { var id = ++soLan, g = { id: id, lenh: lenh }; Object.keys(y).forEach(function (k) { g[k] = y[k]; }); cho[id] = { ok: ok, loi: loi, bao: bao }; may.postMessage(g); });
}
// Nhớ file đã gửi (Yến 27/12/2026): cất ngay trong máy (IndexedDB), riêng từng tài khoản, lần sau hỏi là bé đọc lại, khỏi tải file. Không gửi lên mạng.
function taiKhoan() { var s = nho('pg_tk'); return s && s.u ? String(s.u).toLowerCase() : ''; }
function kho(ghi, f) {
  return new Promise(function (ok, loi) {
    var m = indexedDB.open('pg_bao_cao', 1); m.onupgradeneeded = function () { m.result.createObjectStore('tep'); }; m.onerror = function () { loi(m.error); };
    m.onsuccess = function () { var d = m.result, t = d.transaction('tep', ghi ? 'readwrite' : 'readonly'), y = f(t.objectStore('tep')); t.oncomplete = function () { d.close(); ok(y && y.result); }; t.onerror = t.onabort = function () { d.close(); loi(t.error); }; };
  });
}
function cat(loai, tep) { var u = taiKhoan(); return u ? kho(true, function (s) { s.put({ tep: tep, ten: tep.name, luc: Date.now() }, u + '|' + loai); }).then(function () { return true; }, function () { return false; }) : Promise.resolve(false); }
function daCat(loai) { var u = taiKhoan(); return u && window.indexedDB ? kho(false, function (s) { return s.get(u + '|' + loai); }).catch(function () { return null; }) : Promise.resolve(null); }
function quen() { var u = taiKhoan(); F = DM = KY = null; if (may) { may.terminate(); may = null; } kho(true, function (s) { s.delete(u + '|so'); s.delete(u + '|gia'); }).then(function () { C.tin('Mình đã xoá file trên máy này rồi. Lần sau bạn gửi file mới nha.'); C.cuon(); }, function () { C.tin('Mình chưa xoá được, bạn thử lại nha.'); C.cuon(); }); }
// Mở lại file lần trước của tài khoản này. Trả true khi đã có file sẵn sàng để làm báo cáo.
function nhoLai(c) {
  C = c; if (khach()) return Promise.resolve(false);
  if (CHU !== taiKhoan()) { F = DM = KY = null; } if (F) return Promise.resolve(true); if (dang) return Promise.resolve(false);
  return daCat('so').then(function (x) { return x && x.nguon !== 'may' ? x : layMay(x).then(function (m) { return m || x; }); }).then(function (x) {
    if (!x) return false; dang = true; var chu = taiKhoan(), p = C.viet(x.nguon === 'may' ? 'Đang mở dữ liệu bán hàng…' : 'Đang mở lại file ' + x.ten + '…'), ep = nho('pg_bc_cot') || {}, tep = new File([x.tep], x.ten); C.cuon();
    return goi('mo', { tep: tep, ep: ep }).then(function (k) {
      if (k.loai !== 'doanhthu' || k.thieu.length) return false; F = k; CHU = chu; tepCu = tep; LUC = x.luc;
      return daCat('gia').then(function (g) { return g ? goi('mo', { tep: new File([g.tep], g.ten), ep: ep }).then(function (d) { if (d.loai === 'danhsach') DM = d; }, function () {}) : 0; }).then(function () { return true; });
    }).catch(function () { return false; }).then(function (co) { dang = false; p.remove(); if (co && x.nguon !== 'may') C.viet('Dùng file đã nhớ: ' + F.ten + ' (gửi ngày ' + vn(Math.floor((LUC + 252e5) / 864e5) + 25569) + ', số liệu ' + F.ky + ')'); C.cuon(); return co; });
  });
}
// Dữ liệu bán hàng Yến tải sẵn (31/12/2026): file nằm trên Drive riêng của Yến, máy chủ chỉ gửi cho tài khoản được xem doanh số (Yến, Lam).
// Bé cất lại trong máy như file tự gửi; mỗi lần mở app hỏi lại một lần, file trên Drive có bản mới thì tải bản mới. File người dùng tự gửi thì ưu tiên file đó.
var MAY_DA = {};
function layMay(x) {
  var u = taiKhoan(); if (!u || !C.may || MAY_DA[u]) return Promise.resolve(null); MAY_DA[u] = 1;
  var p = x ? null : C.viet('Đang tải dữ liệu bán hàng…'); if (p) C.cuon();
  return C.may({ banHang: 1, luc: x && x.mayLuc || 0 }).then(function (k) {
    if (p) p.remove();
    // Báo rõ vì sao chưa có dữ liệu, để Yến biết sửa chỗ nào (máy chủ cũ không biết banHang nên không trả luc, khong)
    if (!x && k.khong && k.ly === 'quyen') C.viet('Tài khoản ' + (k.tk || u) + (k.ten ? ' (tên hiển thị "' + k.ten + '")' : '') + ' chưa có trong danh sách được xem dữ liệu bán hàng trên máy chủ.');
    else if (!x && k.khong && k.ly === 'chuaco') C.viet('Máy chủ của bé chưa có link file dữ liệu bán hàng (BAN_HANG_ID).');
    else if (!x && !k.khong && !('luc' in k)) C.viet('Máy chủ của bé chưa chạy bản mới có dữ liệu bán hàng (cần Triển khai → Phiên bản mới).');
    if (!k.b64) return null;
    var bin = atob(k.b64), a = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
    var tep = new File([a], k.ten || 'ban-hang.xlsx'), m = { tep: tep, ten: tep.name, luc: Date.now(), nguon: 'may', mayLuc: k.luc };
    return kho(true, function (s) { s.put(m, u + '|so'); }).then(function () { return m; }, function () { return m; });
  }).catch(function (e) { if (p) p.remove(); if (!x && e && e.message !== 'KHACH') C.viet('Chưa tải được dữ liệu bán hàng (' + e.message + ').'); return null; });
}
function khach() { return !!(window.DangNhap && DangNhap.khach()); }

/* ---------- nhận file ---------- */
function nhan(tep, c, ep) {
  C = c; if (khach() || !tep) return; if (dang) { C.tin('Mình đang làm dở một file, bạn đợi chút xíu nha.'); C.cuon(); return; }
  var chu = taiKhoan(); dang = true; tepCu = tep; if (!ep) C.viet('📎 ' + tep.name, true); var p = C.viet('Đang đọc file, đợi chút nha…'); C.cuon();
  goi('mo', { tep: tep, ep: ep || nho('pg_bc_cot') || {} }, function (t) { p.textContent = t; }).then(function (k) {
    dang = false; p.remove();
    if (CHU !== chu) { F = DM = null; CHU = chu; }
    if (k.loai === 'danhsach') { DM = k; cat('gia', tep); nhanDS(k); } else if (k.thieu.length) hoiCot(k, ep || {});
    else { F = k; KY = null; LUC = Date.now(); tomTat(); cat('so', tep).then(function (ok) { if (ok) C.viet('Bé nhớ file này trên máy của tài khoản đang dùng, lần sau hỏi khỏi tải lại.'); C.cuon(); }); }
    C.cuon();
  }, hong(p));
}
function hong(p) { return function (e) { dang = false; p.remove(); C.tin(e.message); C.cuon(); }; }
function nhanDS(k) {
  C.tin('Mình nhận danh sách ' + k.so + ' mã' + (k.coGia ? ' kèm giá thông báo' : '') + '.' + (F ? '' : ' Giờ bạn gửi file doanh thu để mình đối chiếu nha.'));
  if (F) nutBaoCao();
}
// File có tên cột lạ: người dùng chỉ cột nào là ngày, cột nào là doanh thu; lần sau nhớ luôn
function hoiCot(k, ep) {
  C.tin('File này mình chưa nhận ra cột ' + k.thieu.map(function (x) { return '"' + k.tenCot[x] + '"'; }).join(' và ') + '. Bạn chọn giúp mình nha. Nếu file là bảng tổng hợp không có ngày hóa đơn thì bạn xuất lại bản chi tiết từng hóa đơn từ SAP.');
  var w = C.hang(), o = {}; w.classList.add('bc-o');
  k.thieu.forEach(function (x) { var l = document.createElement('label'), s = document.createElement('select'); l.textContent = k.tenCot[x]; s.appendChild(new Option('Chọn cột…', '')); k.tieuDe.forEach(function (t) { s.appendChild(new Option(t, t)); }); l.appendChild(s); w.appendChild(l); o[x] = s; });
  C.nut(w, 'Đọc lại file', function () { var e = {}, thieu = 0; Object.keys(ep).forEach(function (x) { e[x] = ep[x]; }); k.thieu.forEach(function (x) { if (o[x].value) e[x] = o[x].value; else thieu = 1; }); if (thieu) return; nho('pg_bc_cot', e); w.remove(); nhan(tepCu, C, e); });
}
function boNV() { var ds = nho('pg_bc_bo') || []; return F ? F.nv.map(function (x) { return x[0]; }).filter(function (n) { return ds.indexOf(n) >= 0; }) : []; }
function tomTat() {
  C.tin('Mình đọc xong file rồi. Bạn cần báo cáo nào?');
  var d = ['Trang "' + F.trang + '": ' + so(F.soDong) + ' dòng hóa đơn' + (F.kv ? ', ' + F.kv : ''), 'Từ ' + F.ky, 'Tổng doanh thu trước thuế: ' + so(F.tong) + ' đ (' + tienGon(F.tong) + ')'];
  if (F.boQua) d.push('Có ' + F.boQua + ' dòng không có ngày hóa đơn (thường là dòng tổng) nên không cộng vào');
  C.viet(d.join('\n')); nutBaoCao();
}
function nutBaoCao() {
  var w = C.hang(), b = boNV(), theoGia = DM && DM.coGia;
  if (theoGia) C.nut(w, 'Theo ' + (DM.tb || 'danh sách giá vừa gửi'), function () { lam({ kieu: 'khach', theoTB: 1 }); });
  C.nut(w, 'Doanh số theo tháng, ngành, KV', function () { lam({ kieu: 'doanhso' }); });
  C.nut(w, 'Mã gạch bán chạy', function () { lam({ kieu: 'banchay' }); });
  C.nut(w, 'Theo khách hàng và mã hàng', function () { lam({ kieu: 'khach' }); });
  if (F.ct.length || C.ctR && C.ctR().length) C.nut(w, 'Chương trình bán hàng', chonCT);
  C.nut(w, KY ? 'Kỳ: ' + KY.ten : 'Chọn kỳ báo cáo', chonKy, 1);
  C.nut(w, b.length ? 'Đang loại trừ ' + b.length + ' nhân viên' : 'Loại trừ nhân viên', chonNV, 1);
  C.nut(w, 'Gửi file khác', C.chon, 1); C.nut(w, 'Quên file này', quen, 1); C.cuon();
}
// Danh sách mã đã gửi có dùng được cho chương trình này không (danh sách của TB17 thì không ghép vào TB18)
function hopDM(khoa) { return DM && (!DM.tb || khoa.indexOf(DM.tb.toLowerCase().split('/')[0]) === 0) ? 1 : 0; }
function chonCT() {
  var moKhoa = C.ctR && C.ctR().length; C.tin('Bạn chọn chương trình nha.' + (moKhoa === 0 ? ' Chương trình theo thông báo đại lý C2 thì bạn gõ "mở khóa" trước rồi hỏi lại mình.' : '') + (DM ? '' : ' Muốn báo cáo đủ cả mã chưa bán thì gửi thêm file danh sách mã của chương trình trước.'));
  var w = C.hang(), ds = C.ctR ? C.ctR() : []; ds.forEach(function (x) { C.nut(w, x.ten, function () { C.viet(x.ten, true); hoiCT(x, ''); }, 1); }); F.ct.slice(0, 12).forEach(function (x) { C.nut(w, x.ten + (x.mo ? ' ' + x.mo : '') + ' (' + so(x.so) + ' dòng)', function () { lam({ kieu: 'ct', ct: x.khoa, dungDM: hopDM(x.khoa) }); }, 1); }); C.cuon();
}

// Doanh số theo chương trình khuyến mãi (Yến 02/01/2027): mọi chương trình đang chạy và chương trình sau này.
// Hai nguồn: chương trình hóa đơn có ghi số thông báo (F.ct, đọc từ file), và chương trình do phần mở khóa đưa sang (C.ctR: danh mục, ngày, số thùng; giỏ hàng lấy theo số thông báo trong bảng sale).
var CT_CUOI = null, LA_CT = /\b(chuong trinh|ctbh|ctkm|khuyen mai|kich cau|gio hang|gio tiem nang|gio co ban)\b/;
// "doanh số hàng sale"; "sale" đứng riêng hay kèm tên người là nhân viên sale
var LA_SALE = /\b(hang|gach|ma|mau|ban|san pham) (dang )?(ban )?(sale|sales|giam gia)\b|\bdoanh (so|thu) (sale|sales|giam gia)(?= (thang|quy|nam|tuan|ngay|tu|hom|cua|o|kv|khu vuc|t\d)\b|$)/;
function tuFile(f) { return { ten: f.ten + (f.mo ? ' ' + f.mo : ''), tb: f.ten, ct: f.khoa, khoa: [], tu: f.tu, den: f.den, toiThieu: 0, sap: [], ghiChu: 1 }; }
function gopCT(rieng, file) { var co = rieng.map(function (x) { return bo(x.tb).replace(/ /g, ''); }); return rieng.concat(file.filter(function (f) { return !rieng.some(function (x, i) { return (f.khoa.split('/')[0] === co[i] || f.khoa.indexOf('ld ') === 0 && x.khoa.some(function (t) { return new RegExp('\\b' + t + '\\b').test(f.khoa); })) && f.den >= x.tu && f.tu <= x.den; }); }).map(tuFile)); }
// Chương trình được nhắc trong câu: số thông báo, hoặc tên (từ 3 chữ liền nhau; 2 chữ nếu câu có chữ "chương trình", "khuyến mãi")
function timCTF(c) {
  var m = c.match(/\b(?:tb|thong bao) ?(\d{1,3})\b(?: ?[\/.-] ?(20\d\d))?/), ds;
  if (m) { ds = F.ct.filter(function (f) { return f.khoa.split('/')[0] === 'tb' + +m[1] && (!m[2] || f.khoa.split('/')[1] === m[2]); }); return { so: m[1], ds: ds.slice(0, 1), cum: [] }; }
  var can = LA_CT.test(c) ? 2 : 3, dai = 0, cum = {}, diem = F.ct.map(function (f) {
    var w = bo(f.mo || f.ten).replace(/\b(ctbh|ctkm|chuong trinh|khuyen mai)\b/g, ' ').trim().split(/ +/), hay = 0, ca = bo(f.ten); if (ca.length > 5 && (' ' + c + ' ').indexOf(' ' + ca + ' ') >= 0) { hay = 9; cum[ca] = 1; }
    for (var i = 0; i < w.length; i++) for (var j = w.length; j - i >= can && j - i > hay; j--) { var t = w.slice(i, j).join(' '); if ((' ' + c + ' ').indexOf(' ' + t + ' ') >= 0) { hay = j - i; cum[t] = 1; } }
    if (hay > dai) dai = hay; return hay;
  });
  return { ds: dai ? F.ct.filter(function (f, i) { return diem[i] === dai; }) : [], cum: Object.keys(cum) };
}
function boTenCT(cau, ds, cum) {
  var q = bo(cau).replace(/\b(tb|thong bao) ?\d{1,3}( ?[\/.-] ?20\d\d)?\b/g, ' ');
  ds.forEach(function (x) { x.khoa.forEach(function (k) { q = q.replace(new RegExp('\\b' + k + '\\b( 20\\d\\d)?', 'g'), ' '); }); }); (cum || []).sort(function (a, b) { return b.length - a.length; }).forEach(function (k) { q = (' ' + q + ' ').split(' ' + k + ' ').join('  '); });
  return q.replace(LA_SALE, ' ').replace(/\b(chuong trinh|ctbh|ctkm|khuyen mai|kich cau|gio hang|dang (trien khai|chay|ap dung|dien ra)|thuc hien)\b/g, ' ').replace(/ +/g, ' ').trim();
}
// Trả true khi câu hỏi về chương trình và đã nhận trả lời
function hoiCTs(cau, c) {
  var rieng = C.ctR ? C.ctR(cau) : [], f = timCTF(c); if (!rieng.length && !f.ds.length && !LA_CT.test(c) && !LA_SALE.test(c) && !f.so) return false;
  var ds = gopCT(rieng, f.ds), q = boTenCT(cau, ds, f.cum), k = kyTrong(q);
  if (!ds.length && !f.so && LA_SALE.test(c) && !/\b(cac|tung|moi|nhung) chuong trinh\b|\bchuong trinh nao\b/.test(c)) { var s = hangSale(k); if (s) { hoiCT(s, q); return true; } C.tin('Kỳ này hóa đơn không có dòng nào ghi giỏ hàng hay Kích cầu, nên em chưa tính được hàng sale. Các chương trình có ghi trên hóa đơn:'); }
  if (ds.length === 1) { hoiCT(ds[0], q); return true; }
  if (!ds.length) {
    if (f.so) C.tin('Dữ liệu bán hàng chưa có hóa đơn nào ghi TB ' + f.so + '. Đây là các chương trình có số:');
    else if (C.ctR && !C.ctR().length) C.viet('Chương trình theo thông báo đại lý C2 thì gõ "mở khóa" trước rồi hỏi lại.');
    // Không nói kỳ: chương trình đang chạy hôm nay, cộng chương trình còn hóa đơn trong tháng cuối của dữ liệu
    var t = new Date((F.den - 25569) * 864e5), dauThang = soN(t.getUTCFullYear(), t.getUTCMonth() + 1, 1), nay = Math.floor((Date.now() + 252e5) / 864e5) + 25569;
    ds = gopCT((C.ctR ? C.ctR() : []).filter(function (x) { return k || x.tu <= nay && x.den >= nay; }), F.ct.filter(function (x) { return k || x.den >= dauThang; }));
    if (!ds.length) { C.tin('Trong file không có cột ghi chú nào nhắc tới chương trình bán hàng nên mình chưa lọc được.'); C.cuon(); return true; }
  } else if (!k && ds.length > 2) { var nam = Math.max.apply(0, ds.map(function (x) { return x.den; })) - 200; ds = ds.filter(function (x) { return x.den >= nam; }); }
  if (dang) return true; dang = true; var p = C.viet('Đang tính…'); C.cuon();
  goi('hoi', { y: { cau: q, kys: k ? [k] : [], nhieu: ds } }).then(function (r) {
    dang = false; p.remove(); C.tin(r.dau); if (r.chu.length) C.viet(r.chu.join('\n')); CT_CUOI = null;
    if (r.chon && r.chon.length) { var w = C.hang(); r.chon.forEach(function (i) { C.nut(w, ds[i].ten, function () { C.viet(ds[i].ten, true); hoiCT(ds[i], q); }, 1); }); } C.cuon();
  }, hong(p));
  return true;
}
// Hàng sale (Yến chốt 02/01/2027): giỏ hàng và Kích cầu; dòng chỉ có chương trình khác thì không tính. Không nói kỳ thì lấy tháng cuối của dữ liệu
function hangSale(k) {
  var t = new Date((F.den - 25569) * 864e5), tu = k ? k.tu : soN(t.getUTCFullYear(), t.getUTCMonth() + 1, 1), den = k ? k.den : F.den, ds = gopCT(C.ctR ? C.ctR() : [], F.ct).filter(function (x) { return x.tu <= den && x.den >= tu; });
  var la = function (x) { return /\b(gio hang|kich cau)\b/.test(bo(x.ten)); }, khac = ds.filter(function (x) { return !la(x); }); ds = ds.filter(la);
  return ds.length ? { ten: 'Hàng sale', tb: '', khoa: [], tu: tu, den: den, toiThieu: 0, sap: [], gop: ds, khac: khac } : null;
}
// Một chương trình: số chi tiết kèm nút xuất Excel. q: câu đã bỏ tên chương trình, còn kỳ, khu vực, khách
function hoiCT(x, q) {
  if (dang) return; dang = true; var k = kyTrong(q), p = C.viet('Đang tính…'); C.cuon();
  var y = { kieu: 'ct', ctR: x, cau: q, tu: k ? k.tu : 0, den: k ? k.den : 0, thang: k ? k.thang : null }; if (x.ct) y.dungDM = hopDM(x.ct);
  if (/\bxuat\b|\bexcel\b/.test(q)) { dang = false; p.remove(); lam(y, 1); return; }
  goi('hoi', { y: { cau: q, kys: k ? [k] : [], ctR: x } }).then(function (r) {
    dang = false; p.remove(); C.tin(r.dau); if (r.chu.length) C.viet(r.chu.join('\n')); CT_CUOI = r.kieu ? { y: y, luc: Date.now() } : null;
    if (r.kieu) { var w = C.hang(); C.nut(w, 'Xuất Excel', function () { lam(Object.assign({}, y), 1); }); C.nut(w, 'Làm báo cáo khác', nutBaoCao, 1); } C.cuon();
  }, hong(p));
}

/* ---------- kỳ báo cáo ---------- */
function soN(y, m, d) { return Date.UTC(y, m - 1, d) / 864e5 + 25569; }
function vn(n) { var t = new Date((n - 25569) * 864e5); return ('0' + t.getUTCDate()).slice(-2) + '/' + ('0' + (t.getUTCMonth() + 1)).slice(-2) + '/' + t.getUTCFullYear(); }
function thangKy(y, a, b, ten) { return { tu: soN(y, a, 1), den: soN(y, b + 1, 1) - 1, ten: ten || (a === b ? 'tháng ' + a + '/' + y : 'tháng ' + a + ' đến tháng ' + b + '/' + y) }; }
function chonKy() {
  C.tin('Bạn muốn làm báo cáo cho kỳ nào? Có thể gõ luôn, ví dụ "báo cáo mã bán chạy tháng 11" hoặc "báo cáo doanh số từ 1/7 đến 3/8".');
  var w = C.hang(), cuoi = new Date((F.den - 25569) * 864e5), y = cuoi.getUTCFullYear(), m = cuoi.getUTCMonth() + 1, dat = function (k) { return function () { KY = k; C.viet(k ? 'Kỳ báo cáo: ' + k.ten : 'Kỳ báo cáo: cả file', true); nutBaoCao(); }; };
  C.nut(w, 'Cả file', dat(null), 1); F.nam.slice(-4).reverse().forEach(function (n) { C.nut(w, 'Năm ' + n, dat(thangKy(n, 1, 12, 'năm ' + n)), 1); });
  C.nut(w, 'Tháng ' + m + '/' + y, dat(thangKy(y, m, m)), 1); if (m > 1) C.nut(w, 'Tháng ' + (m - 1) + '/' + y, dat(thangKy(y, m - 1, m - 1)), 1);
  var o = C.hang(), a = document.createElement('input'), b = document.createElement('input'); o.classList.add('bc-o'); [[a, 'Từ ngày', F.tu], [b, 'Đến ngày', F.den]].forEach(function (x) { var l = document.createElement('label'); l.textContent = x[1]; x[0].type = 'date'; x[0].value = new Date((x[2] - 25569) * 864e5).toISOString().slice(0, 10); l.appendChild(x[0]); o.appendChild(l); });
  C.nut(o, 'Lấy khoảng ngày này', function () { if (!a.value || !b.value) return; var t = Date.parse(a.value) / 864e5 + 25569, d = Date.parse(b.value) / 864e5 + 25569; if (t > d) { var z = t; t = d; d = z; } dat({ tu: t, den: d, ten: vn(t) + ' - ' + vn(d) })(); }); C.cuon();
}
// Kỳ trong câu gõ: "tháng 11", "tháng 1 đến tháng 10/2025", "quý 3", "năm 2025", "từ 1/7 đến 3/8"
function kyTrong(cau) {
  var c = bo(String(cau).replace(/[,+&]/g, ' va ')).replace(/\b(kv|khu vuc|tb|thong bao) ?\d+([ .\/-]*\d+)?/g, ' ').replace(/\b\d{2,4} ?x ?\d{2,4}\b/g, ' '), nay = new Date(), y = +(c.match(/\b(20\d\d)\b/) || [])[1] || new Date((F.den - 25569) * 864e5).getUTCFullYear(), m, re = /\b(\d{1,2})[/.\-](\d{1,2})(?:[/.\-](20\d\d))?\b/g, n = [];
  while ((m = re.exec(c.replace(/thang \d{1,2}[/.\-]\d{1,2}(?!\d)/g, '')))) if (+m[2] <= 12 && +m[1] <= 31) n.push(m);
  if (n.length > 1) { var y2 = +n[1][3] || y, a = soN(+n[0][3] || y2, +n[0][2], +n[0][1]), b = soN(y2, +n[1][2], +n[1][1]); if (a <= b) return { tu: a, den: b, ten: vn(a) + ' - ' + vn(b) }; }
  if ((m = c.match(/\b(?:thang|t) ?(\d{1,2})(?:[/.\-](?:20\d\d))? ?(?:den|toi|-|–) ?(?:het )?(?:thang|t)? ?(\d{1,2})\b/)) && +m[1] >= 1 && +m[1] <= +m[2] && +m[2] <= 12) return thangKy(y, +m[1], +m[2]);
  if ((m = c.match(/\bthang \d{1,2}(?: (?:va|cong|voi)(?: va| cong| voi| thang)* \d{1,2}(?![\d/]))+/))) { var ts = m[0].match(/\d+/g).map(Number).filter(function (t) { return t > 0 && t < 13; }).sort(function (a, b) { return a - b; }); if (ts.length > 1) { var kt = thangKy(y, ts[0], ts[ts.length - 1], 'tháng ' + ts.join(', ') + '/' + y); kt.thang = ts; return kt; } }
  if ((m = c.match(/\b(\d{1,2}) thang (dau|cuoi)( nam)?\b/)) && +m[1] > 0 && +m[1] < 13) return m[2] === 'dau' ? thangKy(y, 1, +m[1], m[1] + ' tháng đầu năm ' + y) : thangKy(y, 13 - m[1], 12, m[1] + ' tháng cuối năm ' + y);
  if ((m = c.match(/\b(?:thang ?|t)(\d{1,2})\b/)) && +m[1] >= 1 && +m[1] <= 12) return thangKy(y, +m[1], +m[1]);
  if ((m = c.match(/\bquy ?([1-4])\b/))) return thangKy(y, m[1] * 3 - 2, m[1] * 3, 'quý ' + m[1] + '/' + y);
  if (n.length === 1 && !/thang/.test(c)) { var y1 = +n[0][3] || y, d1 = soN(y1, +n[0][2], +n[0][1]); return { tu: d1, den: d1, ten: 'ngày ' + vn(d1) }; }
  if (/\bthang (nay|truoc)\b/.test(c)) { var t1 = new Date(nay.getFullYear(), nay.getMonth() - (/thang truoc/.test(c) ? 1 : 0), 1); return thangKy(t1.getFullYear(), t1.getMonth() + 1, t1.getMonth() + 1); }
  if (/\bnam (nay|truoc|ngoai)\b/.test(c) && !/so voi (cung ky )?nam (truoc|ngoai)|cung ky nam/.test(c)) { y = nay.getFullYear() - (/nam nay/.test(c) ? 0 : 1); return thangKy(y, 1, 12, 'năm ' + y); }
  if (/\b(nam )?(20\d\d)\b/.test(c)) return thangKy(y, 1, 12, 'năm ' + y); // "doanh thu 2026": chỉ năm đó (Yến 31/12/2026)
  return null;
}
// Câu gõ có chữ "báo cáo": làm luôn dạng được nhắc tới. Trả true là bé đã nhận câu này.
var VE = { test: function (c) { return C.ve(c); } }; // câu nào là hỏi báo cáo, hỏi số trong file: hoiBC trong tro-ly.js
function hoi(cau) {
  var c = bo(cau); if (khach() || !F || !C || CHU !== taiKhoan() || !VE.test(c)) return false;
  if (CT_CUOI && Date.now() - CT_CUOI.luc < 6e5 && /\bxuat\b|\bexcel\b/.test(c) && c.split(' ').length < 6 && !/doanh|ban chay|khach|thang|nam|quy/.test(c)) { lam(Object.assign({}, CT_CUOI.y), 1); return true; }
  CT_CUOI = null; var tb = c.match(/\b(?:tb|thong bao) ?(\d{1,3})\b/);
  if (!(DM && DM.coGia && /\bbao cao\b/.test(c) && (tb ? !DM.tb || DM.tb.indexOf('TB' + tb[1]) === 0 : /thong bao/.test(c))) && hoiCTs(cau, c)) return true;
  if (!/\bbao cao\b|\bxuat\b|\bexcel\b/.test(c)) { hoiSo(cau); return true; }
  var k = kyTrong(cau); if (k) KY = k; else if (/\b(ca file|tat ca|toan bo)\b/.test(c)) KY = null;
  if (DM && DM.coGia && (tb ? !DM.tb || DM.tb.indexOf('TB' + tb[1]) === 0 : /thong bao/.test(c))) lam({ kieu: 'khach', theoTB: 1 });
  else if (/ban chay|ma gach|xep hang|\btop\b/.test(c)) lam({ kieu: 'banchay', cau: cau });
  else if (/khach|dai ly|ma hang/.test(c)) lam({ kieu: 'khach', cau: cau });
  else if (/doanh so|doanh thu|nganh|khu vuc|\bkv\b/.test(c)) lam({ kieu: 'doanhso', cau: cau });
  else { C.tin('Bạn chọn dạng báo cáo nha.'); nutBaoCao(); }
  return true;
}
// Hỏi số: "doanh thu tổng của kv27 là bao nhiêu". Câu so sánh hai kỳ ("tháng 11 so với tháng 10") thì tách đôi.
function hoiSo(cau) {
  if (dang) return; dang = true; var p = C.viet('Đang tính…'), hai = cau.split(/so với|so voi|so sánh với/i), k = [kyTrong(hai[0])]; C.cuon();
  if (hai.length === 2 && k[0]) { var k2 = kyTrong(hai[1]); if (k2 && k2.tu !== k[0].tu) k.push(k2); }
  goi('hoi', { y: { cau: cau, kys: k.filter(Boolean) } }).then(function (r) {
    dang = false; p.remove(); /(^|\s)(bạn|mình)(\s|$)/i.test(r.dau) ? C.viet(r.dau) : C.tin(r.dau); if (r.chu.length) C.viet(r.chu.join('\n'));
    if (r.kieu) { var w = C.hang(); C.nut(w, 'Xuất Excel', function () { KY = k[0]; lam({ kieu: r.kieu, cau: cau }); }); C.nut(w, 'Làm báo cáo khác', nutBaoCao, 1); } C.cuon();
  }, hong(p));
}
function chonNV() {
  C.tin('Bạn chọn nhân viên cần loại khỏi báo cáo doanh số. Máy này nhớ lựa chọn cho lần sau.');
  var w = C.hang(), da = boNV(), ds = []; w.classList.add('bc-o', 'bc-nv');
  F.nv.forEach(function (x) { var l = document.createElement('label'), i = document.createElement('input'); i.type = 'checkbox'; i.checked = da.indexOf(x[0]) >= 0; l.appendChild(i); l.appendChild(document.createTextNode(x[0] + ' (' + tienGon(x[1]) + ')')); w.appendChild(l); ds.push([i, x[0]]); });
  C.nut(w, 'Lưu', function () { nho('pg_bc_bo', ds.filter(function (x) { return x[0].checked; }).map(function (x) { return x[1]; })); w.remove(); var b = boNV(); C.viet(b.length ? 'Đã loại trừ: ' + b.join(', ') : 'Không loại trừ ai'); nutBaoCao(); }); C.cuon();
}

/* ---------- lập báo cáo, giao file ---------- */
function lam(y, riengKy) {
  if (dang) return; dang = true;
  var p = C.viet('Đang làm báo cáo…'), t = window.CAU_HINH && CAU_HINH.thue; C.cuon();
  if (KY && !riengKy) { y.tu = KY.tu; y.den = KY.den; y.thang = KY.thang; } if (y.kieu === 'doanhso') y.boNV = boNV(); y.tenDT = F.cot.dt; if (t) y.thue = { tu: Date.parse(t.tu) / 864e5 + 25569, cu: t.cu, moi: t.moi };
  goi('lap', { y: y }).then(function (k) {
    dang = false; p.remove(); C.tin(k.lech ? 'Báo cáo xong nhưng tổng còn lệch, bạn kiểm tra lại trước khi dùng nha.' : 'Mình làm xong báo cáo rồi, số đã khớp với file.');
    C.viet(k.tua + '\n\n' + (k.lech ? 'Lệch với file: ' + so(k.lech) + ' đ\n' : '') + k.chu.map(function (x) { return '• ' + x.replace(/: 1\. /, ':\n   1. ').replace(/; (\d\. )/g, '\n   $1'); }).join('\n') + (k.kyGon ? '\n\nFile có nhiều năm nên báo cáo lấy kỳ mới nhất (' + k.kyGon + '). Bấm "Chọn kỳ báo cáo" nếu cần kỳ khác.' : ''));
    giao(k, y); C.cuon();
  }, hong(p));
}
function giao(k, y) {
  var w = C.hang(), f = new File([k.b], k.tep, { type: k.b.type }), chiaSe = C.laDT() && navigator.canShare && navigator.canShare({ files: [f] });
  if (chiaSe) C.nut(w, 'Gửi Excel qua Zalo', function () { navigator.share({ files: [f] }).catch(function (e) { if (!e || e.name !== 'AbortError') C.taiTep(k.b, k.tep); }); });
  C.nut(w, 'Tải file Excel', function () { C.taiTep(k.b, k.tep); C.viet('Đã tải ' + k.tep + ' về máy.'); C.cuon(); });
  if (y.kieu === 'banchay' && !y.moiCo) C.nut(w, 'Mã bán chạy, đủ mọi cỡ', function () { lam({ kieu: 'banchay', moiCo: 1 }); }, 1);
  C.nut(w, 'Làm báo cáo khác', nutBaoCao, 1);
}
window.BaoCao = { kyTrong: kyTrong, nhan: nhan, hoi: hoi, nhoLai: nhoLai, chon: nutBaoCao };
})();
