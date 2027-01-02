// Bé bot mở khóa (Yến 01/01/2027): nhập đúng mật khẩu thì bé thành trợ lý đặc biệt, trả lời thêm giá đại lý, chính sách và tính giá giao.
// Tệp này KHÔNG có giá, tỷ lệ hay nội dung thông báo: mọi số liệu do máy chủ (be-bot-ton-kho.gs) gửi về sau khi đúng mật khẩu, chỉ giữ trong bộ nhớ,
// đóng app là hết. Trên máy chỉ lưu thẻ mở khóa gắn với tài khoản (pg_mk), không lưu mật khẩu. Tài khoản đại lý không có phần này.
// Riêng quy cách đóng gói (quy-cach.json) không có giá nên ai hỏi bé cũng trả lời.
(function () {
'use strict';
var C = null, D = null, QC = null, CHO = null, QCHO = null, BANG = {};
function bo(s) { return C.bo(s); }
function so(n) { return (Math.round(n * 100) / 100).toLocaleString('vi-VN'); }
function tien(n) { return Math.round(n).toLocaleString('vi-VN'); }
function thuong(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

// ===== Thẻ mở khóa và dữ liệu =====
function the() { try { var t = JSON.parse(localStorage.getItem('pg_mk')); return t && t.u === C.tk() && !C.khach() ? t.t : ''; } catch (e) { return ''; } }
function boThe() { D = null; CHO = null; delete BANG.d; try { localStorage.removeItem('pg_mk'); } catch (e) {} ve(); }
function nhan(k) { if (!k.c2) throw new Error('CHUA_CAP_NHAT'); D = k.c2; delete BANG.d; ve(); layGio(); return D; }
function lay() {
  if (D) return Promise.resolve(D);
  if (!the()) return Promise.resolve(null);
  if (!CHO) { CHO = C.goiKho({ theKhoa: the() }).then(nhan); CHO.catch(function (e) { CHO = null; if (/HET_HAN|DAI_LY|CHUA_DAT/.test(e.message)) boThe(); }); }
  return CHO;
}
function ve() {
  var k = C.khung, n = k.querySelector('#tl-khoa'), mo = !!the(), b = k.querySelector('header b');
  k.classList.toggle('dac-biet', mo); n.hidden = C.khach(); n.textContent = mo ? '🔓' : '🔒';
  n.title = mo ? 'Đang mở khóa. Bấm để khóa lại' : 'Nhập mật khẩu để mở khóa'; n.setAttribute('aria-label', n.title);
  if (mo) b.innerHTML = 'Trợ lý đặc biệt của Hoàng Yến<small>Đã mở khóa: giá đại lý, chính sách, giá giao</small>';
  else b.innerHTML = 'Hỏi đáp nhanh<small>Chọn câu hỏi hoặc gõ câu của bạn</small>';
}
var LOI = { SAI_MK: 'Mật khẩu chưa đúng, thử lại nha.', CHO: 'Nhập sai nhiều lần quá, đợi 10 phút rồi thử lại nha.', CHUA_DAT: 'Chưa có mật khẩu: chị Yến gõ vào ô B1, trang MoKhoa của Sheet sale (từ 6 ký tự).', DAI_LY: 'Tài khoản này không mở khóa được.',
  TAI_KHOAN: 'Phiên đăng nhập đã cũ, đăng xuất rồi đăng nhập lại giúp em nha.', CHUA_CAP_NHAT: 'Máy chủ của bé chưa cập nhật phần mở khóa.' };
function form() {
  if (C.khach()) return;
  if (the()) { C.tin('Bé đang mở khóa rồi nè. Bạn muốn khóa lại không?'); var h = C.hang(); C.nut(h, 'Khóa lại', khoa); C.cuon(); return; }
  var cu = C.khung.querySelector('.tl-mk'); if (cu) cu.remove();
  var f = document.createElement('form'); f.className = 'tl-mk';
  f.innerHTML = '<label for="tl-mk-o">Nhập mật khẩu để mở khóa trợ lý đặc biệt</label><div><input id="tl-mk-o" type="password" autocomplete="off" maxlength="60" enterkeyhint="go"><button type="submit">Mở khóa</button></div><p role="alert"></p>';
  var o = f.querySelector('input'), n = f.querySelector('button'), p = f.querySelector('p');
  f.onsubmit = function (e) {
    e.preventDefault(); var mk = o.value.trim(); if (!mk || n.disabled) return;
    n.disabled = true; p.textContent = 'Đợi em kiểm tra chút nha…';
    C.goiKho({ moKhoa: mk }).then(function (k) {
      if (!k.c2) throw new Error('CHUA_CAP_NHAT');
      try { localStorage.setItem('pg_mk', JSON.stringify({ u: C.tk(), t: k.the })); } catch (e) {}
      f.remove(); nhan(k); chao();
    }).catch(function (e) { n.disabled = false; o.value = ''; p.textContent = LOI[e.message] || 'Chưa kết nối được máy chủ, thử lại sau chút nha.'; o.focus(); });
  };
  C.ds.appendChild(f); C.cuon(); o.focus();
}
function chao() {
  C.tin('Mở khóa rồi nè! Từ giờ em là trợ lý đặc biệt của Hoàng Yến. Hỏi em giá đại lý C2, giá sơn C1, chính sách năm nay, hoặc cho em mã với số lượng để em tính giá giao tận nơi.');
  goiY(['Giá 6060SNOW002', '6060SNOW002 50 thùng giao bao nhiêu', 'Chính sách giao hàng', 'Thưởng quý 250 triệu được bao nhiêu', 'Đại lý Vĩnh Long nhận hàng ở kho nào', 'Giá ngói TITAN005']);
}
function goiY(ds) { var w = C.hang(); ds.forEach(function (t) { C.nut(w, t, function () { C.hoi(t); }, 1); }); C.cuon(); }
function khoa() { boThe(); C.tin('Khóa lại rồi nha. Muốn mở lại thì bấm hình ổ khóa ở trên rồi nhập mật khẩu.'); C.cuon(); }

// ===== Nhận ra mặt hàng và số lượng trong câu =====
function boDuoi(m) { return m.toUpperCase().replace(/-?H\+?$/, ''); }
var DAU = /^(DTD|DTS|CT|VD|D|L)(?=\d)/;
// Bảng dò mã gạch: mã đủ, mã bỏ FP, mã bỏ chữ đầu. kieu 'd' = bảng giá đã mở khóa, 'q' = quy cách đóng gói
function bang(kieu) {
  if (BANG[kieu]) return BANG[kieu];
  var nguon = kieu === 'd' ? D : QC, t = {};
  nguon.gach.forEach(function (r) {
    r[0].split(' ').forEach(function (ma) {
      var x = { ma: ma, v: kieu === 'd' ? r[3] : r[1], m2: kieu === 'd' ? r[4] : r[2], kg: kieu === 'd' ? r[5] : r[3], r: r }, a = boDuoi(ma), b = a.replace(/-?FP$/, '');
      [a, b, a.replace(DAU, ''), b.replace(DAU, '')].forEach(function (k, i, ds) { if (ds.indexOf(k) === i) (t[k] = t[k] || []).push(x); });
    });
  });
  return (BANG[kieu] = t);
}
function doMa(t, kieu) { t = boDuoi(t.replace(/\s+/g, '')); var b = bang(kieu), x = b.hasOwnProperty(t) && b[t]; if (!x && /[A-Z]FP$|\dFP$/.test(t)) { t = t.replace(/FP$/, '-FP'); x = b.hasOwnProperty(t) && b[t]; } if (x && x.length > 1) { var dung = x.filter(function (y) { return boDuoi(y.ma) === t; }); if (dung.length) x = dung; } return x || null; } // gõ trúng mã nào thì chỉ lấy mã đó (Yến 02/01/2027)
var RE_MA = /(?:^|[^a-z0-9])((?:dtd|dts|ct|vd|d|l)?\d{3,6} ?[a-z][a-z_]+ ?\d{2,3}(?:qn|la)?(?:[- ]?fp)?)(?![a-z0-9])/g;
var RE_SL = /(^|[^\d.,a-z])(\d[\d.,]*) ?(thung|hop|m2|m vuong|met vuong|vien|bao|bo|cai|lon)(?![a-z0-9])/g;
function soDoc(t) { t = t.replace(/[.,]$/, ''); return parseFloat(/^\d{1,3}([.,]\d{3})+$/.test(t) ? t.replace(/[.,]/g, '') : t.replace(',', '.')); }
// Một câu kể nhiều món liền nhau, không có dấu phẩy ("mã 50 thùng mã 30 thùng 40kg ron 10 bao keo"): chèn dấu ; giữa các món. Chỉ cần khi có ron, keo, ngói, sơn
var RE_MON = /\b(ron|groutex|keo|gecko|ngoi|(?:titan|alpha)(?: ?\d{3})?|son|sealer|bot tret|chong tham|gach bong|gach kinh|patchwork)\b/g;
function tachMon(d, kieu) {
  var v = [], k, re = new RegExp(RE_KG.source, 'g'); RE_MON.lastIndex = RE_MA.lastIndex = RE_SL.lastIndex = 0;
  while ((k = RE_MA.exec(d))) { var o = k.index + k[0].length - k[1].length; if (doMa(k[1], kieu)) v.push({ i: o, e: o + k[1].length, mon: 1 }); else RE_MA.lastIndex = o + 1; }
  while ((k = RE_MON.exec(d))) if (!v.some(function (x) { return k.index >= x.i && k.index < x.e; })) v.push({ i: k.index, mon: 2 });
  if (!v.some(function (x) { return x.mon === 2; })) return d;
  while ((k = RE_SL.exec(d))) v.push({ i: k.index + k[1].length, sl: 1 });
  while ((k = re.exec(d))) v.push({ i: k.index + k[1].length, sl: 2 });
  v.sort(function (a, b) { return a.i - b.i; });
  v = v.filter(function (x, i) { return !(x.mon === 2 && i && v[i - 1].mon === 2); }); // "keo gecko", "bột chà ron groutex" là một món
  var cat = [], mon = 0, sl = 0;
  v.forEach(function (x, i) {
    if (mon && sl && (x.mon || v[i + 1] && v[i + 1].mon && !(mon === 2 && sl === 2 && v[i - 1].sl))) { cat.push(x.i); mon = sl = 0; }
    if (x.mon) mon = x.mon; else sl = x.sl;
  });
  cat.reverse().forEach(function (i) { d = d.slice(0, i) + ' ; ' + d.slice(i); });
  return d;
}
// Mã gạch ghi số lượng tắt: "50t", "50 th", "x 50", ": 50" là số thùng
function slTat(t, kieu) {
  var gia = /\bgia\b|\bgiao\b|\btinh\b|\bdon\b|\bchanh\b|\btien\b/.test(t) && !/\bkho \d/.test(t);
  return t.replace(RE_MA, function (m, ma, vt) { return doMa(ma, kieu) ? m + '\u0001' : m; })
    .replace(/\u0001(\s*[:x*=]\s*|\s+)(\d{1,4})( ?(?:t|th|thg))?(?=\s*(?:$|[,;+\n\u0001])|\s+(?:[a-z]|\d{3,6} ?[a-z]))(?! ?(?:thung|hop|m2|m |met|vien|bao|kg|x ?\d))/g, function (m, a, n, dv) { return dv || /[:x*=]/.test(a) || gia && n.length < 4 ? ' ' + n + ' thung ' : m; }).replace(/\u0001/g, '');
}
function doc(cau, kieu) {
  var t = C.boGiu(cau).replace(/[“”"]/g, ' ');
  if (kieu === 'd') t = t.replace(/(^|\D)(1[05]00\d{4})(?!\d)/g, function (m, a, s) { var x = D.sap[s]; return x ? a + C.boGiu(x) : m; }); // mã SAP
  t = t.replace(/(^|[^a-z0-9.,])(\d[\d.,]*) ?(v|th|thg|b)(?![a-z0-9])/g, function (m, a, n, v) { return a + n + (v === 'v' ? ' vien' : v === 'b' ? ' bao' : ' thung'); }); // 13v, 10th, 2b
  t = slTat(t, kieu); var ra = [];
  t.split(/;|\n|\+(?!$)|,(?!\d)| va | voi /).map(function (d) { return tachMon(d, kieu); }).join(';').split(';').forEach(function (d) {
    var vt = [], k; RE_MA.lastIndex = 0; RE_SL.lastIndex = 0;
    while ((k = RE_MA.exec(d))) { var x = doMa(k[1], kieu); if (x) vt.push({ i: k.index + k[0].length - k[1].length, g: x }); else RE_MA.lastIndex = k.index + 1 + (k[0].length - k[1].length); }
    while ((k = RE_SL.exec(d))) { var n = soDoc(k[2]); if (n > 0) vt.push({ i: k.index, n: n, dv: /thung|hop/.test(k[3]) ? 'thung' : /^m/.test(k[3]) ? 'm2' : k[3] }); }
    vt.sort(function (a, b) { return a.i - b.i; });
    var gs = vt.filter(function (v) { return v.g; }), sl = vt.filter(function (v) { return v.n; });
    if (!gs.length) {
      var kh = nhomKhac(d, kieu, cau);
      if (kh) { ra.push({ nhom: kh.x, ds: kh.ds, r: kh.ds[0], cau: d, sl: sl[0] || slKg(d, kh, cau) }); return; }
      if (sl[0] && ra.length && !ra[ra.length - 1].sl) ra[ra.length - 1].sl = sl[0]; // "mã, 50 thùng"
      return;
    }
    if (/\b(ron|keo|ngoi|son)\b/.test(d)) ra.sot = 1;
    var truoc = vt[0].n && vt.length > 1, chung = sl.length === 1 && gs.length > 1;
    gs.forEach(function (v) { var i = vt.indexOf(v), q = chung ? sl[0] : vt[truoc ? i - 1 : i + 1]; ra.push({ g: v.g, sl: q && q.n ? q : null }); });
  });
  if (/\bmoi (ma|loai|mau|thu|cai|mon)\b/.test(t)) { var ga = ra.filter(function (x) { return x.g; }), cs = ga.filter(function (x) { return x.sl; }); if (cs.length === 1) ga.forEach(function (x) { x.sl = cs[0].sl; }); } // "mỗi mã 50 thùng"
  return ra;
}
// Số lượng ghi bằng kg ("40kg ron", "1 tấn keo"): chỉ với hàng đóng bao theo kg. "ron 05 5kg", "bột trét 40kg" là cỡ bao, trừ khi hỏi giá giao
var RE_KG = /(^|[^\d.,a-z])(\d[\d.,]*) ?(kg|ky|ki|kilo|tan)(?![a-z0-9])/;
function baoKg(r) { var m = /^(\d+) kg/.exec(r[3]); return m ? +m[1] : 0; }
function slKg(d, kh, cau) {
  var m = RE_KG.exec(d); if (!m || !baoKg(kh.ds[0])) return null;
  var n = soDoc(m[2]) * (m[3] === 'tan' ? 1000 : 1), co = kh.x.r.some(function (r) { return baoKg(r) === n; });
  return n > 0 && (!co || /\bgiao\b|\bship|\btinh\b|\btong\b|het bao/.test(bo(cau))) ? { n: n, dv: 'kg' } : null;
}
// Bột chà ron: không nói mã thì chỉ trả lời 01A (GRO0001A, bao 1 kg; Yến dặn 01/01/2027). Nói mã, cỡ 5 kg hoặc kháng khuẩn thì theo đúng loại đó
function timRon(x, goc, kieu) {
  if (!x) return null;
  var t = goc.replace(RE_SL, ' ').replace(RE_KG, ' '), m = /(?:^| )(?:gro)?0*(\d{1,2}) ?([ah])?(?= |$)/.exec(t), so = m ? +m[1] : 1, kk = /khang khuan/.test(goc), nam = m && m[2] === 'h' || /(^| )5 ?kg /.test(goc) && !/\bgiao\b|\bship/.test(goc);
  var ma = (so < 10 ? '0' : '') + so, ds = x.r.filter(function (r) { return /khang khuan/.test(bo(r[0])) === kk && (' ' + bo(r[1]) + ' ').indexOf(' ' + ma + ' ') >= 0; });
  if (!ds.length) return null;
  if (kieu === 'd') ds = ds.filter(function (r) { return baoKg(r) === (nam ? 5 : 1); });
  return { x: x, ds: ds.map(function (r) { r = r.slice(); r[0] = r[0] + ' ' + ma + (kk || so !== 1 ? '' : baoKg(r) === 5 ? 'H' : 'A'); r[1] = kk || so !== 1 ? '' : 'GRO0001' + (baoKg(r) === 5 ? 'H' : 'A'); return r; }) };
}
// Hàng không phải gạch ốp lát: chọn bảng theo từ khoá, chọn dòng trúng nhiều chữ nhất
var MAU_NGOI = /\b(103|206|503|509|605|607|608|706|905|906)\b/;
function nhomKhac(d, kieu, cauGoc) {
  var goc = ' ' + bo(d).replace(/\b(titan|alpha) ?(\d{3})/g, '$1 $2').replace(/\bs(\d{3})\b/g, '$1').replace(/(\d+) ?(kg|lit|l)\b/g, function (m, n, u) { return n + ' ' + (u === 'l' ? 'lit' : u); }).replace(/\b(ma so|so|ma|mau) (\d)\b/g, '$1 0$2') + ' ', lien = goc.replace(/ /g, '');
  var nguon = (kieu === 'd' ? D : QC).khac, ten = '', i, j, thay = [];
  for (i = 0; i < nguon.length; i++) for (j = 0; j < nguon[i].r.length; j++) { var m = bo(nguon[i].r[j][1]).replace(/ /g, ''); if (m.length > 5 && /^[a-z]*\d+[a-z]/.test(m) && !/titan|alpha|maso/.test(m) && lien.indexOf(m) >= 0) thay.push([nguon[i], nguon[i].r[j]]); }
  if (thay.length) { thay.sort(function (a, b) { return b[1][1].length - a[1][1].length; }); return { x: thay[0][0], ds: [thay[0][1]] }; }
  var bong = /gạch bông|patchwork/i.test(String(cauGoc).normalize('NFC')) || /gach bong.*(vuong|luc giac|bat giac|chu nhat|chu thap|hinh|vay ca|long den|trai bi)/.test(goc);
  if (/patchwork/.test(goc)) ten = 'patch'; else if (bong && /bong/.test(goc)) ten = 'bong';
  else if (/gach kinh|\b(95001|95005|95021)\b/.test(goc)) ten = /\bcont\b|container/.test(goc) ? 'cont' : 'kinh';
  else if (/\bson ngoi\b/.test(goc)) ten = 'sonngoi';
  else if (/\b(titan|alpha)\b|ngoi (trang )?men/.test(goc)) ten = 'men';
  else if (/ngoi xi mang/.test(goc) || /\bngoi\b/.test(goc) && MAU_NGOI.test(goc)) ten = 'xm';
  else if (/\bngoi (lop|ria|noc|chac|duoi|chu t|op)/.test(goc)) ten = 'men xm';
  else if (/cha ron|groutex|bot ron|\bron\b/.test(goc)) ten = 'ron';
  else if (/\bkeo\b|gecko/.test(goc)) ten = 'keo';
  else if (/sealer|assure|aquaseal|bot tret|chong tham|son lot/.test(goc)) ten = 'lot';
  else if (/\bson (?!la\b|tay\b)|sunshine/.test(goc)) ten = /\bbase (0?[1-4])\b/.test(goc) ? 'base' : /trang|base 00/.test(goc) ? 'trang' : 'base trang';
  else if (/bon cau|lavabo|bon tieu|tieu (nam|nu)\b|\bnap (ck|cau|bon)|ve sinh pearl/.test(goc)) ten = 'vs';
  if (!ten) return null;
  if (ten === 'ron') return timRon(nguon.filter(function (x) { return x.k === 'ron'; })[0], goc, kieu);
  ten = ten.split(' ');
  var CHUNG = / (gia|mau|co|cai|loai|ma|so|mot|cho|bao|nhieu|thung|hop|vien|m2|tat|ca|giao|di|tien|nha|ngoi|gach|dong|tam|nhan|hang|bo|den|dung|voi) /, chu = goc.replace(RE_SL, ' ').replace(RE_KG, function (m, a, n) { return nguon.some(function (x) { return ten.indexOf(x.k) >= 0 && x.r.some(function (r) { return baoKg(r) === soDoc(n); }); }) ? m : ' '; }).trim().split(' ').filter(function (w) { return w && !CHUNG.test(' ' + w + ' '); });
  var tot = -99, ds = [], nh = null;
  nguon.forEach(function (x) {
    if (ten.indexOf(x.k) < 0) return;
    x.r.forEach(function (r) {
      var v = ' ' + bo([r[0], r[1], r[2], r[3].replace(/\(.*/, '')].join(' ').replace(/(\d)x(?=\d)/g, '$1 x ')).replace(/\b(titan|alpha)(\d{3})/g, '$1 $2') + ' ', dt = 0, tenR = ' ' + bo(r[0]) + ' ', thua = 0;
      chu.forEach(function (w) { if (v.indexOf(' ' + w + ' ') >= 0) dt += tenR.indexOf(' ' + w + ' ') >= 0 ? 1.6 : 1; }); // trúng tên hàng nặng hơn trúng màu, cỡ
      tenR.trim().split(' ').forEach(function (w) { if (!CHUNG.test(' ' + w + ' ') && chu.indexOf(w) < 0) thua++; });
      if (/ lop /.test(tenR) && !/ (ria|noc|chac|duoi|chu t|op|chan) /.test(goc)) thua -= 3; // không nói loại ngói thì hiểu là ngói lợp
      (goc.match(/ (lop|ria|noc|chac|duoi|chan|op)(?= )/g) || []).forEach(function (w) { if (tenR.indexOf(w + ' ') < 0) dt -= 3; }); // đã nói loại ngói thì không lấy loại khác
      if (/ mau /.test(tenR) && !/ mau /.test(goc)) thua += 5;
      dt = Math.round(dt * 100) / 100;
      if (dt > tot) { tot = dt; ds = []; nh = x; } if (dt === tot) ds.push({ r: r, x: x, thua: thua });
    });
  });
  nh = ds[0].x; ds = ds.filter(function (y) { return y.x === nh; }); ds.sort(function (a, b) { return a.thua - b.thua; });
  if (/^(men|xm)$/.test(nh.k)) { // không nói loại thì là ngói lợp; tấm chặn, ốp cuối, giá gắn ống phải nói mới lấy
    var coLoai = / (ria|noc|chac|duoi|chan|op|chu t) /.test(goc), giu = ds.filter(function (y) { var t = ' ' + bo(y.r[0]) + ' '; return (coLoai || / lop /.test(t)) && (/ (chan|op|cuoi) /.test(goc) || !/ (chan|op) /.test(t)) && (/ (ong|gan) /.test(goc) || !/ gan ong /.test(t)); });
    if (giu.length) ds = giu;
    var mau = (/\b(\d{3})\b(?! ?(?:vien|thung|bao|kg|lit|m2|x))/.exec(goc.replace(/ x \d+/g, ' ')) || [])[1]; // số màu trùng số đo (206 và 428x206): chỉ giữ dòng có màu đó
    if (mau) { giu = ds.filter(function (y) { return y.r[1].indexOf(mau) >= 0; }); if (giu.length) ds = giu; }
  }
  return { x: nh, ds: ds.map(function (y) { return dungMau(y.r, nh.k, goc); }) };
}
// "TITAN và ALPHA 006, 010-014" có gồm màu đang hỏi không; tên không kèm số là mọi màu
function trungMau(dau, hang, mau) {
  if (/màu khác/.test(dau)) return true;
  var ds = dau.match(/TITAN|ALPHA|\d{3}-\d{3}|\d{3}/g) || [], h = '', co = {}, trung = false;
  ds.forEach(function (v) { if (/^[TA]/.test(v)) { h = v.toLowerCase(); co[h] = co[h] || []; } else (co[h] = co[h] || []).push(v.split('-')); });
  Object.keys(co).forEach(function (k) { if (k && k !== hang) return; if (!co[k].length || co[k].some(function (d) { return +mau >= +d[0] && +mau <= +(d[1] || d[0]); })) trung = true; });
  return trung;
}
// Hỏi TITAN 006 thì chỉ ghi TITAN 006, không kể các màu khác và số kg của màu khác
function dungMau(r, k, goc) {
  if (!/^(men|xm|sonngoi)$/.test(k)) return r;
  var m = /(?:\b(titan|alpha) )?\b(\d{3})\b(?! ?(?:vien|thung|bao|kg|lit|m2|x))/.exec(goc), ten, n; if (!m) return r;
  ten = (m[1] ? m[1].toUpperCase() + ' ' : '') + m[2]; r = r.slice();
  if (k === 'sonngoi') { if (bo(r[1]).replace(/ /g, '').indexOf((m[1] || '') + m[2]) >= 0) r[1] = ten; return r; }
  if (/\d{3}/.test(r[1]) && !/đến/.test(r[1]) && r[1].indexOf(m[2]) < 0) { r.la = ten; return r; } // màu không có trong bảng
  r[0] = r[0].replace(/ (TITAN|ALPHA)$/, '') + ' ' + ten; r[1] = '';
  if (r[7] && (n = /^(\d+) viên(\/[^\s,]+)?/.exec(r[3]))) r[3] = n[0] + ', ' + so(Math.round(+n[1] * kgDv(r, r[7], goc) * 100) / 100) + ' kg';
  else if (!r[7] && (n = /^(.*?) \((.*)\)$/.exec(r[3]))) { // bảng quy cách: lấy đúng số kg của màu
    var x = n[2].split('; ').filter(function (g) { return trungMau(g.split(':')[0], m[1] || '', m[2]); })[0];
    if (x) r[3] = n[1].replace(/, [\d.,]+ kg$/, '') + ', ' + x.split(': ')[1]; else if (/ kg$/.test(n[1])) r[3] = n[1];
  }
  return r;
}
// kg của một đơn vị tính; ngói có loại nặng nhẹ theo màu
function kgDv(r, kg, cau) {
  if (!kg || typeof kg === 'number') return kg || 0;
  var c = bo(cau).replace(/(titan|alpha) /g, '$1').toUpperCase(), a = (c.match(/TITAN|ALPHA/) || [''])[0], m = (c.match(/(?:TITAN|ALPHA|\b)(\d{3})\b/) || [])[1] || '';
  return kg[a + m] || kg[m] || kg[a] || kg['*'] || 0;
}
function tron(x) { return Math.ceil(x - 1e-6); }

// ===== Quy cách đóng gói (không cần mở khóa) =====
function hoiDG(cau) { var c = bo(cau); return !/con hang|ton kho|\bcon (bao nhieu|khong|may)|\bton\b/.test(c) && /quy cach|dong goi|dong thung|\b(may|bao nhieu) (vien|m2|met vuong|m vuong|kg|ky|ki|can)\b|\bnang (bao nhieu|may|khong)|khoi luong|trong luong|can nang/.test(c); }
function layQC() { return QCHO || (QCHO = fetch('quy-cach.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (k) { QC = k; }).catch(function (e) { QCHO = null; throw e; })); }
function quyCach(cau, cau0) {
  return layQC().then(function () {
    var ds = doc(/\bchu t\b/.test(bo(cau)) ? cau : cau0 || cau, 'q'); if (!ds.length) ds = doc(cau, 'q');
    var t = [];
    ds.slice(0, 8).forEach(function (x) {
      if (x.g) { x.g.forEach(function (g) {
        var s = '• ' + g.ma + ': ' + g.v + ' viên/thùng, ' + so(g.m2) + ' m²/thùng' + (g.kg ? ', ' + so(g.kg) + ' kg/thùng' : ' (bảng chưa ghi số kg)');
        if (x.sl && !(x.sl.n === 1 && x.sl.dv === 'thung')) { var th = soThung(g, x.sl); s += '\n  ' + doiThung(x.sl, th) + ' = ' + so(th * g.m2) + ' m², ' + so(th * g.v) + ' viên' + (g.kg ? ', ' + so(th * g.kg) + ' kg' : ''); }
        t.push(s);
      }); return; }
      x.ds.slice(0, 10).forEach(function (r) { t.push('• ' + r[0] + (r[1] ? ' (' + r[1] + ')' : '') + (r[2] ? ', ' + r[2] + ' mm' : '') + ': ' + r[3]); });
      if (x.ds.length > 10) t.push('Còn ' + (x.ds.length - 10) + ' loại nữa, bạn ghi rõ tên hơn giúp em nha.');
    });
    if (!t.length) return false;
    C.viet('Quy cách đóng gói:\n' + t.join('\n')); C.cuon(); return true;
  });
}
function soThung(g, sl) { return sl.dv === 'm2' ? tron(sl.n / g.m2) : sl.dv === 'vien' ? tron(sl.n / g.v) : tron(sl.n); }
function doiThung(sl, th) { return sl.dv === 'thung' ? so(th) + ' thùng' : so(sl.n) + (sl.dv === 'm2' ? ' m²' : ' viên') + ' làm tròn lên ' + so(th) + ' thùng'; }

// ===== Giá đại lý =====
var LA_SON = { base: 1, trang: 1, lot: 1, sonngoi: 1 };
function capGia(cau) { var c = ' ' + bo(cau) + ' '; return / c1 /.test(c) ? / c2 /.test(c) ? '' : 'C1' : / c2 /.test(c) ? 'C2' : ''; }
function tenTB(cap) { return cap === 'C1' ? 'đại lý C1 (TB 233, ngành sơn)' : 'đại lý C2 (TB 235)'; }
function vietGia(gs) { C.viet('Giá ' + tenTB('C2') + ', nhận tại kho, gồm VAT ' + D.vat + '%\n\n' + giaGach(gs)); bangMa(gs); nutXls(); }
function giaGach(gs) {
  return gs.map(function (g) {
    var r = g.r;
return g.ma + '\n• Trả trước: ' + tien(r[6]) + ' đ/m², ' + tien(r[7]) + ' đ/thùng\n• Trả sau: ' + tien(r[8]) + ' đ/m², ' + tien(r[9]) + ' đ/thùng' + dongKM(g);
  }).join('\n\n');
}
function mucKg(m, i) { var t = D.giao.muc[i - 1]; return m[0] === null ? 'Trên ' + t[0] + ' kg' : i ? 'Từ ' + t[0] + ' đến ' + m[0] + ' kg' : 'Dưới ' + m[0] + ' kg'; }
function giaoGach(gs) {
  return gs.map(function (g) { return 'Giao tận nơi ' + g.ma + ' (trả trước | trả sau):\n' + D.giao.muc.map(function (m, i) { var p = g.r[11] * m[1] / 100; return '• ' + mucKg(m, i) + ':\n  ' + tien(g.r[6] + p) + ' | ' + tien(g.r[8] + p) + ' đ/m²\n  ' + tien(g.r[7] + p * g.m2) + ' | ' + tien(g.r[9] + p * g.m2) + ' đ/thùng'; }).join('\n'); }).join('\n\n') + '\n' + dongChanh() + '\nCho em số lượng là em tính ra tổng tiền liền.';
}
// ===== Chương trình khuyến mãi của một mã (Yến 02/01/2027) =====
// Giá giỏ hàng (Tiềm năng, Cơ bản) lấy từ bảng sale của máy chủ, chương trình giảm thêm trên giá niêm yết lấy từ D.km. k.chong: chương trình được trừ chồng lên giá giỏ hàng.
var GIO = null;
function layGio() { return C.laySale().then(function (x) { GIO = x; return x; }); }
function homNay() { return new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10).replace(/-/g, ''); }
function ngay(d) { d = String(d); return d.slice(6) + '/' + d.slice(4, 6) + '/' + d.slice(0, 4); }
function chuanFP(m) { return boDuoi(m).replace(/-?FP$/, 'FP'); }
function sapCua(ma) { var k = chuanFP(ma); return Object.keys(D.sap).filter(function (s) { return chuanFP(D.sap[s]) === k; }); }
function gioCua(g) { var sap = sapCua(g.ma); return (GIO && GIO.sale || []).filter(function (r) { return sap.indexOf(String(r[0])) >= 0 && +r[7] > 0; }); }
function kmCua(g) { var sap = sapCua(g.ma), nay = homNay(), ra = []; (D.km || []).forEach(function (k) { k.nhom.forEach(function (n) { if (nay >= k.tu && nay <= k.den && n.sap.some(function (s) { return sap.indexOf(s) >= 0; })) ra.push({ k: k, n: n }); }); }); return ra; }
function laCoBan(r) { return /co ban/.test(bo(r[4])); }
function tenGio(r) { return 'Giỏ hàng ' + (laCoBan(r) ? 'Cơ bản' : 'Tiềm năng') + (r[19] && r[19] !== 'AA' ? ', loại ' + r[19] : ''); }
function tenGon(k) { return k.ten.replace(/ đón .*| \d{4}$/, ''); }
function dongKM(g) { // một dòng nhắc trong câu trả lời giá thường
  var km = kmCua(g), gio = gioCua(g);
  function gia(q, p) { return (+q[11] ? 'vét kho ' + tien(q[11] - p) + ' đ/m²; không vét ' : '') + tien(q[7] - p) + ' đ/m²'; }
  function tu(x) { return ' (từ ' + x.k.toiThieu + ' thùng)'; }
  return gio.map(function (q) { return '\n• TB sale giá: ' + gia(q, 0); }).join('') + km.map(function (x) { var p = g.r[11] * x.n.kho / 100; return '\n• ' + tenGon(x.k) + ' giá: ' + tien(g.r[6] - p) + ' đ/m²' + tu(x) + (x.k.chong ? gio.map(function (q) { return '\n• Áp dụng đồng thời 2 chương trình giá: ' + gia(q, p) + tu(x); }).join('') : ''); }).join('');
}
function reKM() { return new RegExp('\\b(gio hang|gio (tiem nang|co ban)|tiem nang|khuyen mai|kich cau|vet kho|giam gia|chuong trinh' + [].concat.apply([], (D.km || []).map(function (k) { return k.khoa; })).map(function (x) { return '|' + x; }).join('') + ')\\b'); }
function tinhKM(ds) {
  var gs = [], tong = {}, t = [], luuY = [];
  ds.forEach(function (x) { (x.g || []).forEach(function (g) { gs.push({ g: g, th: x.sl ? soThung(g, x.sl) : 0, sl: x.sl }); }); });
  gs = gs.slice(0, 8);
  gs.forEach(function (y) { y.km = kmCua(y.g); y.km.forEach(function (x) { tong[x.k.ten] = (tong[x.k.ten] || 0) + y.th; }); });
  // Trả lời gọn (Yến 02/01/2027: "bé trả lời bị dài dòng"): mỗi cách tính một dòng giá trả trước, rồi chốt giá tốt nhất. Phần đầy đủ nằm trong Excel.
  var dkien = [];
  gs.forEach(function (y) {
    var g = y.g, r = g.r, ny = r[11], re = null, rd = null, s = g.ma + (y.th ? ': ' + doiThung(y.sl, y.th) + ' (' + so(y.th * g.m2) + ' m²)' : ''), ts = r[8], tsDk = null, gio = gioCua(g), ko = [];
    // Mỗi chương trình một dòng, rồi dòng áp dụng đồng thời (Yến 02/01/2027). ds: [[chữ thêm, giá gốc]], giỏ Cơ bản có 2 giá thì nằm chung dòng
    function dong(ten, ds, giam, k, sau) {
      var du = !k || !y.th || tong[k.ten] >= k.toiThieu;
      s += '\n• ' + ten + ': ' + ds.map(function (a) { var c = a[1] - giam, v = a[0] === 'vét kho' ? ' (vét kho)' : ''; if (du) { if (k && !y.th) { if (!rd || c < rd.p) rd = { p: c, k: k, v: v }; } else if (!re || c < re.p) re = { p: c, v: v }; } return (a[0] ? a[0] + ' ' : '') + (giam ? tien(a[1]) + ' - ' + tien(giam) + ' = ' : '') + tien(c) + ' đ/m²'; }).join('; ') + (sau || '');
    }
    function giaGio(q) { return +q[11] ? [['vét kho', +q[11]], ['không vét', +q[7]]] : [['', +q[7]]]; }
    dong('Giá C2', [['', r[6]]], 0);
    gio.forEach(function (q) { dong('TB sale giá', giaGio(q), 0, null, ' (' + tenGio(q).replace('Giỏ hàng', 'giỏ') + ')'); });
    y.km.forEach(function (x) { var p = ny * x.n.kho / 100; dong(tenGon(x.k) + ' giá', [['', r[6]]], p, x.k); if (!y.th) tsDk = { p: r[8] - p, k: x.k }; else if (tong[x.k.ten] >= x.k.toiThieu) ts = r[8] - p; });
    gio.forEach(function (q) { y.km.forEach(function (x) { if (x.k.chong) dong('Áp dụng đồng thời 2 chương trình giá', giaGio(q), ny * x.n.kho / 100, x.k); }); });
    function chot(p) { return tien(p) + ' đ/m², ' + tien(p * g.m2) + ' đ/thùng'; }
    if (!y.km.length && !gio.length) s += ', ' + tien(r[7]) + ' đ/thùng'; else if (rd && rd.p < re.p) s += '\n\nTỐT NHẤT\nTừ ' + rd.k.toiThieu + ' thùng: ' + chot(rd.p) + rd.v + '\nÍt hơn: ' + chot(re.p) + re.v; else s += '\n\nTỐT NHẤT: ' + chot(re.p) + re.v;
    if (y.th) s += '\n' + so(y.th) + ' thùng = ' + tien(re.p * g.m2 * y.th) + ' đ';
    s += '\nTrả sau: ' + tien(ts) + ' đ/m²' + (tsDk ? ', từ ' + tsDk.k.toiThieu + ' thùng ' + tien(tsDk.p) + ' đ/m²' : '') + (y.th ? ' = ' + tien(ts * g.m2 * y.th) + ' đ' : '') + (gio.length ? ' (không có giá sale)' : '');
    if (GIO && GIO.sale && GIO.xem !== 'LE' && !gio.length) ko.push('TB sale'); (D.km || []).forEach(function (k) { if (!y.km.some(function (x) { return x.k === k; })) ko.push(tenGon(k) + (homNay() > k.den ? ' (đã hết hạn ' + ngay(k.den) + ')' : '')); });
    if (ko.length) s += '\nMã này không thuộc ' + ko.join(', ') + '.';
    y.km.forEach(function (x) { var t = tong[x.k.ten], d = tenGon(x.k) + ': đơn từ ' + x.k.toiThieu + ' thùng, đến hết ' + ngay(x.k.den) + '.' + (t && t < x.k.toiThieu ? ' Đơn này còn thiếu ' + so(x.k.toiThieu - t) + ' thùng nên chưa trừ.' : ''); if (dkien.indexOf(d) < 0) dkien.push(d); });
    t.push(s);
  });
  if (!GIO || !GIO.sale || GIO.xem === 'LE') luuY.push('Em chưa đọc được giá giỏ hàng cho đại lý C2 nên chưa tính phần này.');
  if (!D.km) luuY.push('Máy chủ chưa có dữ liệu chương trình khuyến mãi mới, cần dán lại tệp be-bot-ton-kho.gs.');
  C.viet('Giá nhận kho, trả trước, đại lý C2, gồm VAT ' + D.vat + '%\n\n' + t.join('\n\n') + (dkien.concat(luuY).length ? '\n\n' + dkien.concat(luuY).join('\n') : '')); bangMa(gs.map(function (y) { return y.g; }), gs.map(function (y) { return y.th; })); nutXls();
}
// ===== Cả đơn nhiều mã có khuyến mãi (Yến 02/01/2027) =====
// Mỗi dòng gạch lấy giá nhận kho thấp nhất (giá C2 thường hoặc giỏ hàng) rồi trừ thêm chương trình nếu cả đơn đủ số thùng. Món không có khuyến mãi giữ giá thường.
function kmDon(dong, nm) {
  var tong = {}, k = { dong: [], tt: 0, ts: 0, vet: 0, neu: 0, coVet: [], dk: [], co: 0 }, gs = dong.filter(function (d) { return d.g; });
  gs.forEach(function (d) { d.km = kmCua(d.g)[0]; if (d.km) { var t = d.km.k; tong[t.ten] = tong[t.ten] || { k: t, th: 0 }; tong[t.ten].th += d.th; } });
  k.dk = Object.keys(tong).map(function (t) { var x = tong[t]; x.du = x.th >= x.k.toiThieu; return x; });
  dong.forEach(function (d) {
    if (!d.g) { k.dong.push({ d: d, tien: d.tt }); k.tt += d.tt; k.ts += d.ts; k.vet += d.tt; k.neu += d.tt; return; }
    var g = d.g, r = g.r, gio = gioCua(g).sort(function (a, b) { return (b[19] === 'AA') - (a[19] === 'AA'); })[0], x = d.km, pt = x ? (nm ? x.n.nhaMay : x.n.kho) : 0, giam = r[11] * pt / 100, du = x && tong[x.k.ten].du;
    function tot(gia, co) { var a = { goc: r[6], ten: 'Giá C2', giam: co ? giam : 0 }; if (gia) { var b = { goc: gia, ten: tenGio(gio), gio: 1, giam: co && x.k.chong ? giam : 0 }; if (b.goc - b.giam < a.goc - a.giam) a = b; } a.cuoi = a.goc - a.giam; return a; }
    var a = tot(gio && +gio[7], du), v = tot(gio && (+gio[11] || +gio[7]), du), n = tot(gio && +gio[7], !!x), m2 = d.sl;
    a.d = d; a.pt = a.giam ? pt : 0; a.km = a.giam ? x.k : null; a.tien = a.cuoi * m2; k.dong.push(a);
    if (gio && +gio[11]) k.coVet.push(g.ma);
    if (a.gio || a.giam) k.co++;
    k.tt += a.tien; k.vet += v.cuoi * m2; k.neu += n.cuoi * m2; k.ts += d.ts - (du ? giam * m2 : 0);
  });
  return k;
}
function donKM(dong, ghi, kg, nm, thuongTT, cau) {
  var k = kmDon(dong, nm), coNgoi = dong.some(function (d) { return d.ngoi; }), t = 'Đơn theo khuyến mãi, nhận ' + (nm ? 'tại nhà máy' : 'kho') + ', trả trước, đại lý C2, gồm VAT ' + D.vat + '%\n\n' + k.dong.map(function (a, i) {
    var d = a.d, dau = (i + 1) + '. ' + d.ten + ': ' + (d.g ? so(d.th) + ' thùng' : d.chu) + '\n  ';
    if (!d.g) return dau + tien(d.tt / d.sl) + ' ' + d.dv + ', thành tiền ' + tien(d.tt) + ' đ';
    return dau + (a.giam ? tien(a.goc) + ' - ' + tien(a.giam) + ' = ' : '') + tien(a.cuoi) + ' đ/m² (' + (a.gio ? 'TB sale' : 'giá C2') + (a.km ? ' + ' + tenGon(a.km) : '') + ')\n  Thành tiền ' + tien(a.tien) + ' đ';
  }).join('\n') + '\n\nTỔNG TRẢ TRƯỚC: ' + tien(k.tt) + ' đ' + (thuongTT - k.tt >= 1 ? '\nGiảm ' + tien(thuongTT - k.tt) + ' đ so với giá C2' : '') + (k.coVet.length && k.vet < k.tt - 1 ? '\nNếu vét kho ' + k.coVet.join(', ') + ': ' + tien(k.vet) + ' đ' : '') + '\nTrả sau: ' + tien(k.ts) + ' đ (không có giá sale)';
  k.dk.forEach(function (x) { t += '\n\n' + tenGon(x.k) + ': ' + so(x.th) + ' thùng trong danh mục, ' + (x.du ? 'đủ điều kiện.' : 'còn thiếu ' + so(x.k.toiThieu - x.th) + ' thùng nên chưa trừ.'); });
  if (!k.co) ghi.push('Các mã trong đơn chưa được giảm theo chương trình nào.');
  if (/\bgiao\b|\bship|van chuyen/.test(bo(cau))) ghi.push('Giá giỏ hàng là giá nhận kho, thông báo chưa có giá giao tận nơi.');
  if (!GIO || !GIO.sale || GIO.xem === 'LE') ghi.push('Em chưa đọc được giá giỏ hàng cho đại lý C2 nên chưa tính phần này.');
  if (!D.km) ghi.push('Máy chủ chưa có dữ liệu chương trình khuyến mãi mới, cần dán lại tệp be-bot-ton-kho.gs.');
  if (coNgoi) ghi.push(chuKho(khoNgoi(cau), nm));
  ghi = ghi.filter(function (x, i) { return ghi.indexOf(x) === i; });
  if (ghi.length) t += '\n\nLưu ý:\n• ' + ghi.join('\n• ');
  C.viet(t); k.dk.forEach(function (x) { if (x.k.luuY) ghi.push(x.k.luuY); });
  XLS = { ten: 'don-hang-khuyen-mai', tua: 'BẢNG TÍNH ĐƠN HÀNG THEO KHUYẾN MÃI', phu: 'Giá nhận ' + (nm ? 'tại nhà máy' : 'kho') + ', trả trước, gồm VAT ' + D.vat + '%', ghi: ghi.concat(k.dk.map(function (x) { return x.k.ten + ': đơn có ' + so(x.th) + ' thùng trong danh mục, điều kiện từ ' + x.k.toiThieu + ' thùng' + (x.du ? ', đủ.' : ', chưa đủ nên chưa trừ.'); })),
    cot: [['STT', 6], ['Mã hàng', 26, 't'], ['Quy cách', 20, 't'], ['Số lượng', 11, 'l'], ['Đơn vị', 8], ['Số thùng', 9, 'l'], ['Số kg', 10, 'l'], ['Giá niêm yết', 13, 'n'], ['Giá C2 trả trước', 13, 'n'], ['Áp dụng', 22, 't'], ['Giá áp dụng', 13, 'n'], ['Giảm thêm (% niêm yết)', 12, 'l'], ['Tiền giảm thêm', 12, 'n'], ['Giá sau giảm', 13, 'n'], ['Giá sau giảm / thùng', 14, 'n'], ['Thành tiền trả trước', 17, 'n']],
    dong: k.dong.map(function (a, i) { var d = a.d, g = d.g; return [i + 1, d.ten, quyCachX(d), d.sl, dvX(d), d.th || '', d.kg || '', d.ny / d.sl, d.tt / d.sl, g ? a.ten + (a.km ? ' + ' + a.km.ten : '') : 'Giá C2', g ? a.goc : d.tt / d.sl, g ? a.pt : 0, { f: 'H#*L#/100', v: g ? a.giam : 0 }, { f: 'K#-M#', v: g ? a.cuoi : d.tt / d.sl }, g ? { f: 'N#*' + g.m2, v: a.cuoi * g.m2 } : '', { f: 'D#*N#', v: a.tien }]; }),
    tong: [['TỔNG TRẢ TRƯỚC', 15, k.tt]], them: [['Chưa VAT', k.tt / (1 + D.vat / 100)], ['Tính theo giá C2 thường, trả trước', thuongTT], ['Giảm được', thuongTT - k.tt], ['Tổng trả sau (không có giá giỏ hàng)', k.ts]].concat(k.coVet.length && k.vet < k.tt - 1 ? [['Tổng trả trước nếu vét kho ' + k.coVet.join(', '), k.vet]] : []) };
  nutXls();
}
// ===== Xuất Excel bảng vừa tính (Yến 02/01/2027): tệp tạo ngay trên máy, không gửi đi đâu =====
var XLS = null;
function dvX(d) { return String(d.dv || '').replace('đ/', ''); }
function quyCachX(d) { return d.g ? d.g.r[1] + ' ' + d.g.r[2] + ', thùng ' + so(d.g.m2) + ' m²' : d.h[3]; }
function nutXls(w) { var x = XLS; C.nut(w || C.hang(), 'Xuất Excel', function () { xuatXls(x); }); C.cuon(); }
function bangMa(gs, ths) { // bảng giá theo từng cách tính của mỗi mã, có số thùng thì thêm thành tiền
  var coTh = ths && ths.some(Boolean);
  var dong = [], ghi = [];
  gs.forEach(function (g, ig) {
    var n = coTh ? ths[ig] : 0, r = g.r, qc = quyCachX({ g: g }), kms = kmCua(g), dk = function (x) { return 'Đơn từ ' + x.k.toiThieu + ' thùng, đến hết ' + ngay(x.k.den); };
    function them(ten, goc, goc2, pt, dk) { dong.push([dong.length + 1, g.ma, qc, r[11], ten, goc, pt, { f: 'D#*G#/100', v: r[11] * pt / 100 }, { f: 'F#-H#', v: goc - r[11] * pt / 100 }, { f: 'I#*' + g.m2, v: (goc - r[11] * pt / 100) * g.m2 }, goc2 ? { f: goc2 + '-H#', v: goc2 - r[11] * pt / 100 } : '', goc2 ? { f: 'K#*' + g.m2, v: (goc2 - r[11] * pt / 100) * g.m2 } : ''].concat(coTh ? [n || '', n ? { f: 'M#*J#', v: (goc - r[11] * pt / 100) * g.m2 * n } : '', n && goc2 ? { f: 'M#*K#*' + g.m2, v: (goc2 - r[11] * pt / 100) * g.m2 * n } : ''] : [], dk || '')); }
    them('Giá C2 thường', r[6], r[8], 0);
    kms.forEach(function (x) { them(x.k.ten, r[6], r[8], x.n.kho, dk(x)); if (x.k.luuY && ghi.indexOf(x.k.luuY) < 0) ghi.push(x.k.luuY); });
    gioCua(g).forEach(function (q) { (+q[11] ? [[' vét kho', q[11]], [' không vét kho', q[7]]] : [['', q[7]]]).forEach(function (a) {
      them(tenGio(q) + a[0], +a[1], 0, 0, 'Chỉ bán trả trước, đến hết ' + ngay(q[18]));
      kms.forEach(function (x) { if (x.k.chong) them(tenGio(q) + a[0] + ' + ' + x.k.ten, +a[1], 0, x.n.kho, dk(x) + ', trả trước'); });
    }); });
  });
  XLS = { ten: 'gia-' + (gs.length === 1 ? gs[0].ma : gs.length + '-ma'), tua: 'BẢNG GIÁ CHI TIẾT THEO MÃ', phu: 'Giá nhận kho, gồm VAT ' + D.vat + '%', ghi: ghi, dong: dong,
    cot: [['STT', 6], ['Mã hàng', 26, 't'], ['Quy cách', 30, 't'], ['Giá niêm yết (đ/m²)', 13, 'n'], ['Cách tính', 42, 't'], ['Giá áp dụng (đ/m²)', 13, 'n'], ['Giảm thêm (% niêm yết)', 12, 'l'], ['Tiền giảm thêm (đ/m²)', 13, 'n'], ['Trả trước (đ/m²)', 13, 'n'], ['Trả trước (đ/thùng)', 13, 'n'], ['Trả sau (đ/m²)', 13, 'n'], ['Trả sau (đ/thùng)', 13, 'n']].concat(coTh ? [['Số thùng', 9, 'l'], ['Thành tiền trả trước', 16, 'n'], ['Thành tiền trả sau', 16, 'n']] : [], [['Điều kiện', 42, 't']]) };
}
function xuatXls(x) {
  var U = 'https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js'; C.tin('Đang tạo tệp Excel…'); C.cuon();
  (window.ExcelJS ? Promise.resolve() : new Promise(function (ok, loi) { var s = document.createElement('script'); s.src = U; s.onload = ok; s.onerror = function () { s.remove(); loi(new Error('MANG')); }; document.head.appendChild(s); })).then(function () {
    var wb = new ExcelJS.Workbook(), n = x.cot.length, cuoi = chuCot(n), ws = wb.addWorksheet('Bảng tính', { views: [{ state: 'frozen', xSplit: 2, ySplit: 4, showGridLines: false }], pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0, margins: { left: 0.3, right: 0.3, top: 0.4, bottom: 0.4, header: 0.2, footer: 0.2 }, printTitlesRow: '4:4' } });
    var V = { style: 'thin', color: { argb: 'FFD9C9A3' } }, K = { top: V, left: V, bottom: V, right: V }, nen = function (m) { return { type: 'pattern', pattern: 'solid', fgColor: { argb: m } }; }, r = 5, NAU = 'FF8C5F1E';
    ws.columns = x.cot.map(function (c) { return { width: c[1] }; });
    ws.mergeCells('A1:' + cuoi + '1'); ws.getCell('A1').value = x.tua; ws.getCell('A1').font = { size: 16, bold: true, color: { argb: NAU } }; ws.getCell('A1').alignment = { horizontal: 'center', vertical: 'middle' }; ws.getRow(1).height = 28;
    ws.mergeCells('A2:' + cuoi + '2'); ws.getCell('A2').value = 'Gạch Đồng Tâm, đại lý C2. ' + x.phu + '. Lập ngày ' + ngay(homNay()); ws.getCell('A2').alignment = { horizontal: 'center' }; ws.getCell('A2').font = { size: 10.5, color: { argb: 'FF4A3E2C' } };
    x.cot.forEach(function (c, i) { var o = ws.getCell(4, i + 1); o.value = c[0]; o.font = { bold: true, size: 10, color: { argb: 'FFFFFFFF' } }; o.fill = nen(NAU); o.border = K; o.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }; }); ws.getRow(4).height = 34;
    x.dong.forEach(function (d) { d.forEach(function (v, i) { var o = ws.getCell(r, i + 1), k = x.cot[i][2]; o.value = v && v.f ? { formula: v.f.replace(/#/g, r), result: v.v } : v === '' ? null : v; o.border = K; o.font = { size: 10.5, bold: i === 1 || !!x.tong && i === n - 1 }; o.alignment = { vertical: 'middle', wrapText: k === 't', horizontal: k === 't' ? 'left' : k ? 'right' : 'center' }; if (k === 'n') o.numFmt = '#,##0'; if (k === 'l') o.numFmt = typeof v === 'number' && v % 1 ? '#,##0.00' : '#,##0'; }); var dai = Math.max.apply(null, d.map(function (v, i) { return x.cot[i][2] === 't' ? Math.ceil(String(v).length * 1.1 / x.cot[i][1]) : 1; })); ws.getRow(r).height = Math.max(20, dai * 15 + 4); r++; });
    (x.tong || []).forEach(function (t) { ws.mergeCells('A' + r + ':' + chuCot(t[1]) + r); var a = ws.getCell('A' + r); a.value = t[0]; a.alignment = { horizontal: 'right', vertical: 'middle' }; for (var i = t[1] + 1; i <= n; i++) { var L = chuCot(i), o = ws.getCell(r, i); o.value = { formula: 'SUM(' + L + '5:' + L + (r - 1) + ')', result: [].concat(t[2])[i - t[1] - 1] }; o.numFmt = '#,##0'; o.alignment = { horizontal: 'right', vertical: 'middle' }; } for (i = 1; i <= n; i++) { var q = ws.getCell(r, i); q.font = { bold: true, size: 12 }; q.fill = nen('FFFBE7B5'); q.border = K; } ws.getRow(r).height = 24; r++; });
    (x.them || []).forEach(function (t) { ws.mergeCells('A' + r + ':' + chuCot(n - 1) + r); var a = ws.getCell('A' + r), b = ws.getCell(r, n); a.value = t[0]; a.alignment = { horizontal: 'right' }; b.value = t[1]; b.numFmt = '#,##0'; a.font = b.font = { size: 10.5 }; r++; });
    if (x.ghi.length) { r++; ws.getCell('A' + r).value = 'Lưu ý'; ws.getCell('A' + r).font = { bold: true }; r++; x.ghi.forEach(function (t) { ws.mergeCells('A' + r + ':' + cuoi + r); var o = ws.getCell('A' + r); o.value = '• ' + t; o.alignment = { wrapText: true, vertical: 'top' }; o.font = { size: 10 }; ws.getRow(r).height = t.length > 170 ? 28 : 15; r++; }); }
    return wb.xlsx.writeBuffer();
  }).then(function (b) { var ten = x.ten + '-' + homNay() + '.xlsx'; C.taiTep(new Blob([b], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), ten); C.tin('Đã tải ' + ten + ' về máy.'); C.cuon(); }, function () { C.tin('Mình chưa tạo được tệp Excel. Bạn kiểm tra mạng rồi bấm lại nha.'); C.cuon(); });
}
function chuCot(i) { return String.fromCharCode(64 + i); }
function traKM(ds) { layGio().then(null, function () { GIO = null; }).then(function () { tinhKM(ds); }); }
function khongCo(r) { return 'Bảng giá không có ' + r.la + '. ' + r[0] + ' có: ' + r[1] + '.'; }
function giaKhac(x, cau) {
  var n = x.nhom, cap = capGia(cau), t = [], giao = /\bgiao\b|\bship|van chuyen|\bchanh\b|\bnha xe\b/.test(bo(cau)), ng = /^(men|xm)$/.test(n.k), nm = ng && hoiNM(cau), kn = ng ? khoNgoi(cau) : null, cong = ng && !nm ? kn.them : 0;
  if (x.ds[0].la) { C.viet(khongCo(x.ds[0])); return; }
  x.ds.slice(0, 6).forEach(function (r) {
    if (cong) { r = r.slice(); r[4] = r[4].map(function (p) { return p && p + cong; }); r[5] = r[5].map(function (p) { return p && p + cong; }); }
    var s = r[0] + (r[1] ? ' (' + r[1] + ')' : '') + (r[2] ? ', ' + r[2] + ' mm' : ''), dgoi = '\nĐóng gói: ' + r[3];
    var ny = r[6].filter(Boolean); if (ny.length) dgoi = '\nNiêm yết: ' + r[6].map(function (p) { return p ? tien(p) : '-'; }).join(' | ') + ' ' + n.dv + dgoi;
    if (cap !== 'C1' || !LA_SON[n.k]) s += '\nC2' + (nm ? ', nhận nhà máy' : ng ? ', nhận kho ' + kn.ten : n.k === 'cont' ? '' : ', nhận kho') + ', trả trước | trả sau:' + (n.cot.length > 1 ? n.cot.map(function (c, i) { return r[4][i] ? '\n• ' + c + ': ' + tien(r[4][i]) + ' | ' + tien(r[5][i]) : ''; }).join('') : ' ' + tien(r[4][0]) + ' | ' + tien(r[5][0]));
    if (LA_SON[n.k] && cap !== 'C2') s += '\nC1, nhận kho, trả trước | trả sau:' + r[9].map(function (p, i) { return '\n• ' + tenMoc(r[8], i) + ': ' + tien(p) + ' | ' + tien(r[10][i]); }).join('');
    if (giao && n.k !== 'cont') { var c1 = cap === 'C1' && LA_SON[n.k], a = c1 ? r[9][0] : r[4][0], b = c1 ? r[10][0] : r[5][0]; s += '\nGiao tận nơi' + (D.bac[n.k] || c1 ? ', ' + tenMoc(c1 ? r[8] : D.bac[n.k], 0).toLowerCase() : n.cot.length > 1 ? ', loại ' + n.cot[0] : '') + (c1 ? ' (C1)' : ' (C2)') + ':' + D.giao.muc.map(function (m, i) { return '\n• ' + mucKg(m, i) + ': ' + tien(a + r[6][0] * m[1] / 100) + ' | ' + tien(b + r[6][0] * m[1] / 100); }).join(''); }
    t.push(s + dgoi);
  });
  var cuoi = '\n\nGiá ' + n.dv + ', ' + (ng && !nm ? 'đã tính sẵn giá nhận tại kho, loại AA' : n.noi) + ', gồm VAT ' + D.vat + '%.' + (D.bac[n.k] || LA_SON[n.k] && cap !== 'C2' ? ' ' + D.chu.moc : '') + (ng && !nm ? '\n' + chuKho(kn).replace(/^.*?\. ?/, '') : '');
  C.viet('Giá ' + (LA_SON[n.k] ? cap ? tenTB(cap) : 'đại lý C2 (TB 235) và C1 (TB 233)' : tenTB('C2')) + '\n\n' + t.join('\n\n') + (giao ? '\n' + dongChanh() + '\nCho em số lượng là em tính ra tổng tiền liền.' : '') + (x.ds.length > 6 ? '\n\nCòn ' + (x.ds.length - 6) + ' loại nữa, ghi rõ tên, màu hoặc cỡ để em lọc đúng nha.' : '') + cuoi);
  if (cap === 'C1' && !LA_SON[n.k]) C.tin('Bảng giá C1 em đang có chỉ gồm ngành sơn, nên trên đây là giá C2 nha.');
}
function tenMoc(m, i) { return i === 0 ? 'Đơn dưới ' + so(m[0]) + ' triệu' : i < m.length ? 'Đơn từ ' + so(m[i - 1]) + ' đến dưới ' + so(m[i]) + ' triệu' : 'Đơn từ ' + so(m[m.length - 1]) + ' triệu'; }
// Ngói: bảng giá là giá nhận tại nhà máy, nhận tại kho DC thì cộng thêm theo kho (mức cộng do máy chủ gửi). Giá báo ra là giá đã cộng sẵn.
// Không nói kho thì lấy các kho Yến chốt 02/01/2027; chỉ hỏi "nhà máy" mới báo giá nhà máy. Giá giao tính từ giá nhận tại kho DC (TB 235, phụ lục 03)
var KHO_NGOI = ['Cần Thơ', 'Đồng Tháp', 'Tân Kiên', 'Bình Dương'];
function khoNgoi(cau) {
  var c = ' ' + bo(cau) + ' ', ds = [], co = function (k) { return c.indexOf(' ' + bo(k) + ' ') >= 0; };
  D.ngoiDC.forEach(function (x) { var k = x[0].filter(co); if (k.length) ds.push({ ten: k.join(', '), them: x[1] }); });
  if (ds.length) { ds[0].khac = ds.slice(1).map(function (x) { return x.ten; }).join(', '); return ds[0]; }
  var la = D.kho.map(function (k) { return k[0].replace(/^Kho /, ''); }).filter(co)[0], n = D.ngoiDC.filter(function (x) { return x[0].indexOf(KHO_NGOI[0]) >= 0; })[0] || D.ngoiDC[0];
  return { ten: n[0].filter(function (k) { return KHO_NGOI.indexOf(k) >= 0; }).join(', ') || n[0].join(', '), them: n[1], la: la || '' };
}
function hoiNM(cau) { var c = bo(cau); return /\bnha may\b/.test(c) && !/\bgiao\b|\bship|van chuyen/.test(c) && !RE_CHANH.test(c); }
function chuKho(k, nm) { return nm ? 'Ngói: giá nhận tại nhà máy.' : 'Ngói: giá nhận tại kho ' + k.ten + '.' + (k.khac ? ' Kho ' + k.khac + ' giá khác, hỏi riêng giúp em nha.' : k.la ? ' TB 235 không ghi mức giá ngói cho kho ' + k.la + '.' : '') + ' Kho khác thì ghi tên kho, lấy tại nhà máy thì ghi "nhà máy".'; }

// Gửi chành xe = giá nhận kho (Yến chốt 01/01/2027). Điều kiện và mức phí đọc từ mục chính sách máy chủ gửi về; không có mục đó thì không ghi
var RE_CHANH = /\bchanh\b|\bnha xe\b/;
function chanh() {
  var x = D.cs.filter(function (y) { return RE_CHANH.test(bo(y[0])); })[0]; if (!x || !/miễn phí/.test(x[2])) return null;
  return { phi: x[2].split('\n').filter(function (d) { return /miễn phí/.test(d); }).join('\n'), dk: x[2].split('\n').filter(function (d) { return /từ chành về|Ngoài phạm vi/.test(d); }).join('\n') };
}
function dongChanh() { var h = chanh(); return h ? '\nGửi chành: bằng giá nhận kho.' : ''; }
// Tính đơn: tổng kg cả đơn chọn mức phí giao; hàng có giá theo mốc thì cộng giá niêm yết từng nhóm hàng để chọn mốc
function tinhDon(ds, cau, theoKM) {
  var cap = capGia(cau) || 'C2', co = ds.filter(function (x) { return x.sl; }), thieu = ds.filter(function (x) { return !x.sl; }), dong = [], tongNhom = {}, ghi = [], kg = 0, chuaKg = [], kn = khoNgoi(cau), nm = hoiNM(cau);
  co.forEach(function (x) {
    if (x.g) {
      if (cap === 'C1') { ghi.push('Giá C1 em đang có chỉ gồm ngành sơn, gạch em tính theo C2.'); }
      var g = x.g[0], r = g.r, th = soThung(g, x.sl), m2 = th * g.m2;
      if (x.g.length > 1) ghi.push('Mã này có ' + x.g.map(function (y) { return y.ma + ' (niêm yết ' + tien(y.r[11]) + ')'; }).join(' và ') + '. Em tính theo ' + g.ma + ', cần mã kia thì gõ đủ đuôi FP.');
      dong.push({ ten: g.ma, chu: doiThung(x.sl, th) + ' (' + so(m2) + ' m², ' + so(th * g.v) + ' viên)', kg: g.kg ? g.kg * th : 0, tt: r[7] * th, ts: r[9] * th, ny: r[11] * m2, sl: m2, dv: 'đ/m²', th: th, g: g });
      return;
    }
    if (x.r.la) { ghi.push(khongCo(x.r)); return; }
    var n = x.nhom, h = x.r, sl = x.sl.n, moi = h[3].match(/^(\d+) viên\/thùng/), chu;
    if (n.k === 'men') { if (x.sl.dv === 'thung') sl = tron(sl) * +moi[1]; chu = so(sl) + ' viên'; }
    else if (n.k === 'kinh' || n.k === 'cont') { if (x.sl.dv === 'vien') sl = tron(sl / +moi[1]); chu = so(sl) + ' thùng'; }
    else if (n.k === 'bong' || n.k === 'patch') { if (x.sl.dv === 'vien') sl = sl / +h[3].match(/^(\d+) viên/)[1]; chu = so(sl) + ' m²'; }
    else chu = so(sl) + ' ' + (n.k === 'xm' ? 'viên' : n.k === 'keo' || n.k === 'ron' ? 'bao' : n.k === 'vs' ? 'cái' : 'thùng');
    if (x.sl.dv === 'kg') { sl = tron(sl / baoKg(h)); chu = so(x.sl.n) + ' kg, ' + (sl * baoKg(h) > x.sl.n ? 'làm tròn lên ' : '') + so(sl) + ' bao ' + baoKg(h) + ' kg'; }
    if (/^(men|xm)$/.test(n.k) && x.sl.dv === 'm2' || n.k !== 'bong' && n.k !== 'patch' && x.sl.dv === 'm2') { ghi.push(h[0] + ' tính theo ' + n.dv.replace('đ/', '') + ', không theo m². Bạn cho em số ' + n.dv.replace('đ/', '') + ' nha.'); return; }
    var cot = 0;
    if (n.k === 'bong') { var mm = (bo(x.cau).match(/\b([1-6]) mau/) || [])[1]; cot = !mm || mm < 2 ? 0 : mm < 4 ? 1 : 2; if (!h[4][cot]) cot = 0; ghi.push(h[0] + ' ' + h[2] + ': em tính theo loại ' + n.cot[cot] + '.'); }
    var nhom = LA_SON[n.k] ? 'son' : n.k === 'ron' ? 'keo' : n.k, ny = (h[6][cot] || h[6][0] || 0);
    tongNhom[nhom] = (tongNhom[nhom] || 0) + ny * sl;
    dong.push({ ten: h[0] + (h[1] && h[1].length < 20 ? ' (' + h[1] + ')' : ''), chu: chu, kg: kgDv(h, h[7], x.cau) * sl, h: h, n: n, cot: cot, nhom: nhom, ny: ny * sl, sl: sl, dv: n.dv });
    if (x.ds.length > 1) ghi.push('Có ' + x.ds.length + ' loại gần giống, em tính theo ' + h[0] + (h[1] && h[1].length < 60 ? ' (' + h[1] + ')' : '') + ', ' + h[3].split(',')[0] + '.');
  });
  if (!dong.length) { C.viet(ghi.concat(thieu.length ? 'Cho em số lượng (thùng, m² hoặc viên) để em tính nha.' : []).join('\n')); return; }
  dong.forEach(function (d) {
    if (d.h) {
      var c1 = cap === 'C1' && LA_SON[d.n.k], moc = c1 ? d.h[8] : D.bac[d.n.k], i = d.cot, a = c1 ? d.h[9] : d.h[4], b = c1 ? d.h[10] : d.h[5];
      if (cap === 'C1' && !c1) ghi.push('Giá C1 em đang có chỉ gồm ngành sơn, ' + d.ten + ' em tính theo C2.');
      if (moc) { i = 0; moc.forEach(function (m) { if (tongNhom[d.nhom] >= m * 1e6) i++; }); d.moc = tenMoc(moc, i).toLowerCase(); }
      if (d.n.k === 'cont') { a = [a[0]]; b = [b[0]]; i = 0; d.giaCont = [d.h[4][1], d.h[5][1]]; }
      d.tt = a[i] * d.sl; d.ts = b[i] * d.sl;
      if (/^(men|xm)$/.test(d.n.k)) { d.ngoi = 1; if (!nm) { d.tt += kn.them * d.sl; d.ts += kn.them * d.sl; } }
    }
    kg += d.kg; if (!d.kg) chuaKg.push(d.ten);
  });
  var muc = D.giao.muc, im = muc.findIndex(function (m) { return m[0] === null || kg < m[0] || kg === m[0] && m[0] === muc[muc.length - 2][0]; }), m = muc[im], phi = 0, tt = 0, ts = 0, ny = 0, coNgoi = dong.some(function (d) { return d.ngoi; });
  dong.forEach(function (d) { d.phi = d.ny * m[1] / 100; phi += d.phi; tt += d.tt; ts += d.ts; ny += d.ny; });
  if (theoKM && cap === 'C2') {
    if (thieu.length) ghi.push('Chưa có số lượng của ' + thieu.map(function (x) { return x.g ? x.g[0].ma : x.r[0]; }).join(', ') + ' nên em chưa cộng vào.');
    if (ds.sot) ghi.push('Trong câu còn keo, ron, ngói hoặc sơn em chưa cộng vào. Bạn ghi mỗi món cách nhau bằng dấu phẩy giúp em nha.');
    donKM(dong, ghi, kg, nm, tt, cau); return;
  }
  var ch = chanh(), nk = !RE_CHANH.test(bo(cau)) && !(nm && coNgoi) && !/\bgiao\b|\bship|van chuyen|\bphi\b/.test(bo(cau)), hoiCh = ch && RE_CHANH.test(bo(cau)) || nm && coNgoi || nk, vat = 1 + D.vat / 100;
  var gt = function (d, a, b) { return d.th ? '\n  = ' + tien(a / d.th) + ' | ' + tien(b / d.th) + ' đ/thùng' : ''; };
  var t = 'Giá ' + tenTB(cap) + ', gồm VAT ' + D.vat + '%\n\n' + dong.map(function (d) {
    if (nk) return '• ' + d.ten + ': ' + d.chu + (d.kg && d.chu.indexOf(so(d.kg) + ' kg,') !== 0 ? ', ' + so(d.kg) + ' kg' : '') + '\n  ' + tien(d.tt / d.sl) + ' | ' + tien(d.ts / d.sl) + ' ' + d.dv + (d.th ? ', ' + tien(d.tt / d.th) + ' | ' + tien(d.ts / d.th) + ' đ/thùng' : '') + (d.moc ? ' (mốc ' + d.moc + ')' : '') + (dong.length > 1 ? '\n  Thành tiền: ' + tien(d.tt) + ' | ' + tien(d.ts) + ' đ' : ''); // hỏi giá nhận kho: gọn
    return '• ' + d.ten + ': ' + d.chu + (d.kg && d.chu.indexOf(so(d.kg) + ' kg,') !== 0 ? ', ' + so(d.kg) + ' kg' : '') + (d.moc ? '\n  Mốc giá: ' + d.moc + ' (niêm yết ' + tien(tongNhom[d.nhom]) + ' đ)' : '') + '\n  ' + (nm && coNgoi ? 'Đơn giá nhận nhà máy: ' : nk ? 'Đơn giá nhận kho: ' : hoiCh ? 'Đơn giá gửi chành: ' : 'Đơn giá nhận hàng: ') + tien(d.tt / d.sl) + ' | ' + tien(d.ts / d.sl) + ' ' + d.dv + gt(d, d.tt, d.ts) + (hoiCh ? '' : '\n  Đơn giá giao: ' + tien((d.tt + d.phi) / d.sl) + ' | ' + tien((d.ts + d.phi) / d.sl) + ' ' + d.dv + gt(d, d.tt + d.phi, d.ts + d.phi)) + (dong.length > 1 ? '\n  Thành tiền' + (hoiCh ? '' : ' giao') + ': ' + tien(d.tt + (hoiCh ? 0 : d.phi)) + ' | ' + tien(d.ts + (hoiCh ? 0 : d.phi)) + ' đ' : '');
  }).join('\n') + '\n  (trả trước | trả sau)\n\n';
  if (dong.length > 1) t += 'CẢ ĐƠN ' + dong.length + ' MÓN\n';
  if (hoiCh) t += kg && dong.length > 1 ? 'Tổng ' + so(kg) + ' kg\n\n' : '';
  else t += (kg ? 'Tổng ' + so(kg) + ' kg: ' + mucKg(m, im).toLowerCase() : 'Chưa có số kg, tạm lấy mức cao nhất (' + mucKg(m, im).toLowerCase() + ')') + ', phí giao ' + m[1] + '% giá niêm yết = ' + tien(phi) + ' đ\n\n';
  if (hoiCh) t += (nk ? 'NHẬN KHO' : nm ? 'NHẬN TẠI NHÀ MÁY' : 'GỬI CHÀNH = GIÁ NHẬN KHO') + '\nTrả trước: ' + tien(tt) + ' đ\nTrả sau: ' + tien(ts) + ' đ\n\n';
  else t += 'TRẢ TRƯỚC\nNhận hàng: ' + tien(tt) + ' đ\nGiao tận nơi: ' + tien(tt + phi) + ' đ\n\nTRẢ SAU\nNhận hàng: ' + tien(ts) + ' đ\nGiao tận nơi: ' + tien(ts + phi) + ' đ\n\n';
  if (ch && !hoiCh) t += 'Gửi chành (bằng giá nhận kho): trả trước ' + tien(tt) + ' đ, trả sau ' + tien(ts) + ' đ\n\n';
  if (nk) t += 'Giao tận nơi: ' + tien(tt + phi) + ' | ' + tien(ts + phi) + ' đ (phí ' + m[1] + '% niêm yết, ' + mucKg(m, im).toLowerCase() + ')';
  else if (!(nm && coNgoi)) t += (m[2] || D.chu.giaoKhong) + '. ' + (hoiCh ? '\n' + ch.phi + '\n' + ch.dk : D.giao.dk);
  if (chuaKg.length) ghi.unshift('Bảng chưa ghi số kg của ' + chuaKg.join(', ') + ', nên tổng kg còn thiếu, mức phí giao có thể thấp hơn.');
  if (coNgoi) ghi.push(chuKho(kn, nm));
  if (Object.keys(tongNhom).filter(function (k) { return k !== 'bong' && k !== 'patch' && k !== 'vs'; }).length > 1) ghi.push('Mốc giá em tính riêng cho từng nhóm hàng.');
  if (thieu.length) ghi.push('Chưa có số lượng của ' + thieu.map(function (x) { return x.g ? x.g[0].ma : x.r[0]; }).join(', ') + ' nên em chưa cộng vào.');
  if (ds.sot) ghi.push('Trong câu còn keo, ron, ngói hoặc sơn em chưa cộng vào. Bạn ghi mỗi món cách nhau bằng dấu phẩy giúp em nha.');
  var kd = cap === 'C2' && GIO ? kmDon(dong, nm) : null; if (kd && kd.co) t += dong.length === 1 ? '\n\nKHUYẾN MÃI, nhận kho, trả trước' + dongKM(dong[0].g) + '\n' + so(dong[0].th) + ' thùng giá ' + tien(kd.tt / dong[0].sl) + ' đ/m² = ' + tien(kd.tt) + ' đ' : '\n\nCó khuyến mãi, nhận kho, trả trước: ' + tien(kd.tt) + ' đ.';
  if (ghi.length) t += '\n\nLưu ý:\n' + ghi.filter(function (x, i) { return ghi.indexOf(x) === i; }).map(function (x) { return '• ' + x; }).join('\n');
  C.viet(t);
  XLS = { ten: 'don-hang', tua: 'BẢNG TÍNH ĐƠN HÀNG', phu: 'Gồm VAT ' + D.vat + '%, tổng ' + so(kg) + ' kg, phí giao ' + m[1] + '% giá niêm yết', ghi: ghi.filter(function (x, i) { return ghi.indexOf(x) === i; }),
    cot: [['STT', 6], ['Mã hàng', 26, 't'], ['Quy cách', 20, 't'], ['Số lượng', 11, 'l'], ['Đơn vị', 8], ['Số thùng', 9, 'l'], ['Số kg', 10, 'l'], ['Giá niêm yết', 13, 'n'], ['Giá nhận kho trả trước', 13, 'n'], ['Giá nhận kho trả sau', 13, 'n'], ['Phí giao', 11, 'n'], ['Giá giao trả trước', 13, 'n'], ['Giá giao trả sau', 13, 'n'], ['Nhận kho, trả trước', 16, 'n'], ['Nhận kho, trả sau', 16, 'n'], ['Giao tận nơi, trả trước', 16, 'n'], ['Giao tận nơi, trả sau', 16, 'n']],
    dong: dong.map(function (d, i) { var s = d.sl; return [i + 1, d.ten, quyCachX(d), s, dvX(d), d.th || '', d.kg || '', d.ny / s, d.tt / s, d.ts / s, { f: 'H#*' + m[1] + '/100', v: d.phi / s }, { f: 'I#+K#', v: (d.tt + d.phi) / s }, { f: 'J#+K#', v: (d.ts + d.phi) / s }, { f: 'D#*I#', v: d.tt }, { f: 'D#*J#', v: d.ts }, { f: 'D#*L#', v: d.tt + d.phi }, { f: 'D#*M#', v: d.ts + d.phi }]; }),
    tong: [['TỔNG CỘNG', 13, [tt, ts, tt + phi, ts + phi]]], them: [['Chưa VAT: nhận kho, trả trước', tt / vat], ['Chưa VAT: nhận kho, trả sau', ts / vat], ['Chưa VAT: giao tận nơi, trả trước', (tt + phi) / vat], ['Chưa VAT: giao tận nơi, trả sau', (ts + phi) / vat]] };
  var w = C.hang(), g1 = co.filter(function (x) { return x.g; }); 
  if (g1.length === 1) { var ma = g1[0].g[0].ma.replace(/-.*$/, ''); C.nut(w, 'Còn hàng không?', function () { C.hoi(ma + ' còn hàng không'); }, 1); C.nut(w, 'Mã này có sale không?', function () { C.hoi('Sale ' + ma); }, 1); }
  if (dong.some(function (d) { return d.n && LA_SON[d.n.k]; })) { var kia = cap === 'C1' ? 'C2' : 'C1'; C.nut(w, 'Tính theo giá ' + kia, function () { C.hoi(String(cau).replace(/\s*\b(giá )?c[12]\b/gi, '') + ' giá ' + kia); }, 1); }
  if (kd && kd.co) C.nut(w, 'Tính theo khuyến mãi', function () { C.hoi(String(cau) + ' theo khuyến mãi'); }, 1);
  nutXls(w);
}

// ===== Chính sách =====
function traKho(cau) {
  var c = ' ' + bo(cau) + ' ';
  if (!/nhan hang|lay hang|dia chi|kho nao|kho dc|dia ban|kho nhan|o dau/.test(c) || /con hang|ton kho|con khong/.test(c)) return false;
  var c1 = / c1 /.test(c), ds = c1 ? D.khoC1 : D.kho, ten = ds.filter(function (k) { return c.indexOf(' ' + bo(k[0]) + ' ') >= 0; }), tinh = '';
  if (!ten.length) ds.forEach(function (k) { k[2].forEach(function (x) { var b = bo(x).replace(/^tp /, ''); if (c.indexOf(' ' + b + ' ') >= 0 || b === 'ho chi minh' && / (hcm|tphcm|sai gon) /.test(c)) { tinh = x; if (ten.indexOf(k) < 0) ten.push(k); } }); });
  if (!ten.length) return false;
  C.viet((tinh ? 'Đại lý ' + (c1 ? 'C1 (ngành sơn) ' : '') + 'ở ' + tinh + ' nhận hàng được ở ' + (ten.length > 1 ? ten.length + ' kho' : 'kho') + ':\n' : '') + ten.map(function (k) { return '• ' + k[0] + ': ' + k[1] + (tinh ? '' : '\n  Nhận cho đại lý: ' + k[2].join(', ')); }).join('\n') + '\n\n' + D.chu.kho[c1 ? 1 : 0]);
  return true;
}
function traThuong(cau) {
  var c = bo(cau), goc = C.boGiu(cau), m = goc.match(/(\d[\d.,]*) ?(trieu|tr|ty|ti)\b/);
  if (!m || !/(duoc|muc|tien|tinh) thuong|thuong (quy|doanh|duoc|bao|may)|doanh so quy/.test(c) || /\bc1\b/.test(c)) return false;
  var n = soDoc(m[1]) * (/^t[yi]$/.test(m[2]) ? 1000 : 1), p = 0, sau = null; D.thuong.forEach(function (x) { if (n >= x[0]) p = x[1]; else if (!sau) sau = x; });
  C.viet('Doanh số quý ' + so(n) + ' triệu (chưa thuế GTGT): ' + (p ? 'thưởng ' + p + '% = ' + tien(n * 1e6 * p / 100) + ' đ.' : 'chưa tới mốc thưởng đầu tiên.') + (sau ? '\nThêm ' + so(sau[0] - n) + ' triệu nữa là lên mốc ' + sau[1] + '%, thưởng từ ' + tien(sau[0] * 1e6 * sau[1] / 100) + ' đ.' : ' Đây là mốc cao nhất.') + '\n\nMốc thưởng: ' + D.thuong.map(function (x) { return 'từ ' + x[0] + ' triệu ' + x[1] + '%'; }).join(', ') + '. ' + D.chu.thuong);
  return true;
}
function traPhiKg(cau) {
  var c = bo(cau), m = C.boGiu(cau).match(/(\d[\d.,]*) ?(kg|ky|ki|tan)\b/);
  if (!m || !/giao|ship|phi|cho hang/.test(c) || RE_CHANH.test(c)) return false;
  var n = soDoc(m[1]) * (m[2] === 'tan' ? 1000 : 1), muc = D.giao.muc, i = muc.findIndex(function (x) { return x[0] === null || n < x[0] || n === x[0] && x[0] === muc[muc.length - 2][0]; });
  C.viet('Đơn ' + so(n) + ' kg: ' + mucKg(muc[i], i).toLowerCase() + ', giá giao = giá nhận tại kho DC + ' + muc[i][1] + '% giá niêm yết.\n' + (muc[i][2] || D.chu.giaoKhong) + '. ' + D.giao.dk + '\n\nCho em mã và số lượng, em tính ra tiền luôn.');
  return true;
}
function timCS(cau) {
  var c = ' ' + bo(cau) + ' ', tot = null, max = 0;
  D.cs.forEach(function (x) { var d = 0; x[1].forEach(function (k) { if (c.indexOf(' ' + bo(k) + ' ') >= 0) d += k.split(' ').length * 3 + k.length / 10; }); if (d > max) { max = d; tot = x; } });
  return tot;
}
function traCS(cau) {
  var c = bo(cau);
  if (/con hang|ton kho|\bsale\b/.test(c)) return false;
  if (traKho(cau) || traThuong(cau) || traPhiKg(cau)) return true;
  var x = timCS(cau);
  if (x) { C.viet(x[2]); return true; }
  if (/chinh sach|thong bao (so )?\d{3}|\btb ?\d{3}\b/.test(c)) { C.tin('Bạn muốn xem phần nào của chính sách?'); goiY(D.cs.map(function (y) { return y[0]; }).slice(0, 14)); return true; }
  return false;
}
function laTieuDe(cau) { var b = bo(cau); return D.cs.filter(function (x) { return bo(x[0]) === b; })[0]; }

var SALE = /\b(sale|sales|khuyen mai|kich cau|vet kho|giam gia)\b/;
var MON = null;
// "giá nhận kho", "giá tại kho", "lấy kho bao nhiêu": hỏi giá nhận tại kho, không phải hỏi tồn kho (Yến 02/01/2027)
var RE_NHAN = /\b(nhan|lay)( hang)?( o| tai| tu| ngoai| trong)? (kho|nha may)\b(?! nao)|\bgia\b.*\b(kho|nha may)\b(?! nao)|\b(tai|o) kho (bao )?nhieu( tien)?\b/;
function boSl(t) { return t.replace(RE_SL, ' ').replace(RE_KG, ' ').replace(/\b(gia|giao|di|nhieu|bao nhieu|tien|sao)\b/g, ' ').replace(/ +/g, ' ').trim(); }
// Gọi trước khi bé trả lời như bình thường. Trả 1 = đã trả lời xong; 2 = đã tính giá, để bé báo thêm tồn kho; 0 = bé trả lời như thường
// Chương trình đại lý được hỏi doanh số (Yến 02/01/2027): đưa danh mục mã, ngày, số thùng sang phần báo cáo; giỏ hàng đang chạy thì đưa số thông báo và ngày.
// Chương trình mới chỉ cần thêm vào dữ liệu máy chủ (km) hay bảng sale là hỏi được, không sửa mã. Không có câu thì trả hết.
function ctBC(cau) {
  var c = cau == null ? null : bo(cau).replace(/\bthong bao (?=\d)|\btb(?=\d)/g, 'tb '), so = function (t) { t = String(t); return Date.UTC(+t.slice(0, 4), t.slice(4, 6) - 1, +t.slice(6)) / 864e5 + 25569; }, co = function (ds) { return ds.some(function (x) { return new RegExp('\\b' + x + '\\b').test(c); }); }, gio = {};
  var ra = (D && D.km || []).filter(function (k) { return c == null || co(k.khoa.concat(bo(k.tb))); }).map(function (k) {
    return { ten: k.ten, tb: k.tb, khoa: k.khoa, tu: so(k.tu), den: so(k.den), toiThieu: k.toiThieu || 0, sap: [].concat.apply([], k.nhom.map(function (n) { return n.sap; })).map(function (s) { return [String(s), D.sap[s] || String(s)]; }) };
  });
  if (D && GIO) (GIO.sale || []).forEach(function (r) {
    var tb = String(r[16] || '').match(/\d+/); if (!tb || !r[17] || !r[18]) return; tb = 'TB ' + tb[0]; var l = laCoBan(r) ? 'Cơ bản' : 'Tiềm năng', x = gio[tb] || (gio[tb] = { ten: 'Giỏ hàng ' + l + ' (' + tb + ')', tb: tb, l: bo(l), khoa: ['gio hang ' + bo(l), 'gio ' + bo(l), bo(l), 'gio hang'], tu: so(r[17]), den: so(r[18]), toiThieu: 0, sap: [], ghiChu: 1 });
    x.tu = Math.min(x.tu, so(r[17])); x.den = Math.max(x.den, so(r[18]));
  });
  var chi = c && c.match(/\b(tiem nang|co ban)\b/);
  return ra.concat(Object.keys(gio).map(function (t) { return gio[t]; }).filter(function (x) { return c == null || co([bo(x.tb)]) || (chi ? x.l === chi[1] : /\bgio hang\b|\bkich cau\b/.test(c)); }));
}
function sanGio() { return GIO ? Promise.resolve() : Promise.race([layGio(), new Promise(function (r) { setTimeout(r, 8000); })]).catch(function () {}); }
function truoc(cau0, cau, noi) {
  if (!D) return 0;
  var c = bo(cau0), td = laTieuDe(cau0); if (td) { C.viet(td[2]); return 1; }
  if (/^(em |be )?khoa lai( di| nha| nhe)?$/.test(c)) { khoa(); return 1; }
  if (C.ve && C.ve(c) && !/thuong|chinh sach|\bgia\b/.test(c) && (ctBC(cau0).length || /\b(chuong trinh|ctbh|ctkm|khuyen mai|kich cau|giam gia|hang sale|gio hang|gio (tiem nang|co ban)|(tb|thong bao) ?\d+)\b/.test(c))) { XLS = null; return 0; }
  if (XLS && /\b(xuat|lam|tai|cho|gui|ra)\b.*\b(ex|excel|xlsx)\b|^(ex|excel)$/.test(c) && !/bao cao|doanh (so|thu)|\bfile sap\b/.test(c) && !/\d{4}/.test(c)) { xuatXls(XLS); return 1; }
  var ctGia = /\bchi tiet\b|\btung buoc\b|\bcac (muc )?gia\b|\b(2|hai) gia\b/.test(c) && /\bgia\b|\btinh\b|\btien\b|\bnhan kho\b|\d ?(thung|th|thg|m2|vien|v)\b/.test(c) && !/\bgiao\b|\bship|van chuyen|thong so|ky thuat/.test(c) && !RE_CHANH.test(c) && doc(cau0, 'd').concat(doc(cau, 'd')).some(function (x) { return x.g; }); // "tính chi tiết giá": ra đủ các giá của mã
  if ((ctGia || reKM().test(c)) && !/khach le|cong trinh|du an|showroom|\bsale\b|\b(hinh|anh|zalo)\b|con hang|ton kho/.test(c)) {
    var het = doc(cau0, 'd'), cauD = cau0, coG = function (x) { return x.g; }; if (!het.some(coG)) het = doc(cau, 'd');
    if (!het.some(coG) && MON && Date.now() - MON.luc < 6e5 && /\bgia\b|\btinh\b|ap dung|\btien\b|nhieu|\bthi sao\b/.test(c) && !/la gi|dieu kien|danh muc|ma nao|nhung ma/.test(c)) { het = doc(MON.cau, 'd'); cauD = MON.cau + (hoiNM(cau0) ? ' nhà máy' : ''); }
    var dk = het.filter(coG);
    var coSl = het.filter(function (x) { return x.sl; }).length; if (coSl > 1 || coSl && !dk.length) { MON = { g: !!het[0].g, ten: het[0].g ? het[0].g[0].ma : boSl(het[0].cau), cau: cauD, luc: Date.now() }; layGio().then(null, function () { GIO = null; }).then(function () { tinhDon(het, cauD, 1); C.cuon(); }); return 1; }
    if (dk.length) { MON = { g: true, ten: dk[0].g[0].ma, cau: dk.map(function (x) { return x.g[0].ma + (x.sl ? ' ' + x.sl.n + ' ' + x.sl.dv : ''); }).join(', '), luc: Date.now() }; traKM(dk); return 1; }
    if ((!SALE.test(c) || timCS(cau0) && timCS(cau0)[3]) && traCS(cau0)) return 1;
    var ct = D.cs.filter(function (y) { return y[3]; }); if (/chuong trinh/.test(c) && ct.length && !/\d{4}/.test(c)) { C.tin('Chương trình đang có cho đại lý C2, bạn bấm để xem. Hỏi kèm mã thì mình tính giá chi tiết.'); goiY(ct.map(function (y) { return y[0]; })); return 1; }
  }
  if (SALE.test(c) || /thong so|ky thuat|\b(hinh|anh|zalo)\b|phoi voi|bao cao/.test(c)) return 0;
  var ds = doc(cau0, 'd'); if (!ds.length) ds = doc(cau, 'd');
  // Hỏi tiếp món vừa hỏi (keo, ron, ngói, sơn): "giá đi giao sao", "10 bao"
  if (!ds.length && MON && Date.now() - MON.luc < 6e5 && (RE_CHANH.test(c) || RE_NHAN.test(c) && !/con hang|ton kho/.test(c) || /\bgiao\b|\bship/.test(c) && /\bgia\b|\btien\b|nhieu/.test(c) || !MON.g && /\d ?(bao|thung|vien|kg|ky|tan|bo|cai|v|th|b)\b/.test(c)) && !/\bdon\b|chinh sach|\d{4}/.test(c)) { var cu = MON.cau, moi = /\d ?(bao|thung|vien|m2|kg|ky|tan|bo|cai|v|th|b)\b/.test(c); cau0 = (moi ? MON.ten : MON.cau) + ' ' + cau0; ds = doc(cau0, 'd'); c = bo(cau0); cau = cau0; }
  if (ds.length) { var tenM = ds[0].g ? ds[0].g[0].ma : boSl(ds[0].cau); MON = { g: !!ds[0].g, ten: tenM, cau: cu && !moi ? cu : ds.some(function (x) { return x.sl; }) ? cau0.normalize('NFC').replace(/(gửi |gui |ra |qua )?(ch[àa]nh( xe)?|nhà xe|nha xe)/gi, ' ') : tenM, luc: Date.now() }; }
  if (!ds.length) { if (traCS(cau0)) return 1; var nt = noi(cau); if (nt === cau) return 0; ds = doc(nt, 'd'); if (!ds.length) return 0; cau = nt; }
  var kho = /con hang|ton kho|het hang|\bcon (khong|ko|bao nhieu)|co hang|ke hoach|san xuat|nhap kho|bao gio|khi nao/.test(c), giao = /\bgiao\b|\bship|van chuyen|\bphi\b/.test(c) || RE_CHANH.test(c), nhan = RE_NHAN.test(c.replace(/ton kho|nhap kho/g, ' ')), gia = giao || nhan || /\bgia\b|\btien\b|\btinh\b|\d (bao )?nhieu\b|\bhet bao|\bc1\b|\bc2\b|dai ly|\btong\b/.test(c), sl = ds.some(function (x) { return x.sl; });
  if (/doi tra|tra hang|doi hang|chinh sach/.test(c) && traCS(cau0)) return 1;
  if (hoiDG(cau0) && !gia) return 0;
  if (sl && (gia || !kho)) { tinhDon(ds, cau); return gia && !kho || ds.length > 1 || !ds[0].g ? 1 : 2; }
  if (!sl && !kho && gia && !ds[0].g) { ds.slice(0, 3).forEach(function (x) { if (x.nhom) giaKhac(x, cau0); }); return 1; }
  if (!sl && !kho && giao && ds[0].g) { var gs = [].concat.apply([], ds.map(function (x) { return x.g || []; })).slice(0, 4); C.viet(giaGach(gs) + '\n\n' + giaoGach(gs)); return 1; }
  if (!sl && !kho && ds[0].g && /\bc1\b|\bc2\b|dai ly|\b1[05]00\d{4}\b/.test(c)) { vietGia([].concat.apply([], ds.map(function (x) { return x.g || []; })).slice(0, 6)); return 1; }
  if (!sl && ds[0].g && (nhan || gia && !kho)) { vietGia([].concat.apply([], ds.map(function (x) { return x.g || []; })).slice(0, 6)); return kho ? 2 : 1; }
  return 0;
}
// Gọi sau khi bé đã hiện thẻ mã: thêm giá C2 của mã đó
function sau(cau0, cau) {
  if (!D) return;
  var c = bo(cau0); if (SALE.test(c) || C.hoiTon(cau0) || hoiDG(cau0) || /thong so|ky thuat|\bzalo\b|phoi voi|bao cao|dau so/.test(c)) return;
  var gs = [].concat.apply([], doc(cau, 'd').map(function (x) { return x.g || []; })).slice(0, 6);
  if (gs.length) vietGia(gs);
}
window.MoKhoa = { nap: function (c) { if (!C) { C = c; } ve(); return window.MoKhoa; }, form: form, lay: lay, dang: function () { return !!D; }, the: the, truoc: truoc, ctBC: ctBC, sanGio: sanGio, sau: sau, hoiDG: hoiDG, quyCach: quyCach };
})();
