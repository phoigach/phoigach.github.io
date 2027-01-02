// Hỏi bé bot bằng hình (Yến 02/01/2027): dán (Ctrl+V), kéo thả hoặc chọn hình trong khung chat. tro-ly.js tải tệp này khi có hình đầu tiên.
// Hình viên gạch: nhận mã bằng GachRieng.hoiMa (cùng cách với màn Thêm ảnh gạch). Hình chụp màn hình có chữ: đọc mã bằng Tesseract trong thư mục doc-chu/ (khoảng 7 MB, chỉ tải khi cần).
// Cả hai đều chạy ngay trên máy người dùng, hình không gửi đi đâu.
(function () {
'use strict';
var MAY = null;
function goc(m) { return m.replace(/-.*$/, ''); }
// Hình chụp màn hình có nhiều điểm trùng đúng một màu (nền phẳng); ảnh chụp thật thì không
function nenPhang(cv) {
  var I = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, n = I.length / 4, b = Math.max(1, Math.floor(n / 40000)), d = {}, t = 0, hay = 0;
  for (var i = 0; i < n; i += b) { var k = I[i * 4] << 16 | I[i * 4 + 1] << 8 | I[i * 4 + 2]; d[k] = (d[k] || 0) + 1; t++; if (d[k] > hay) hay = d[k]; } return hay / t > 0.3;
}
function tep(ten) { return new Promise(function (ok, loi) { var s = document.createElement('script'); s.src = ten; s.onload = ok; s.onerror = function () { s.remove(); loi(new Error('mạng')); }; document.head.appendChild(s); }); }
function may() {
  if (MAY) return MAY; var g = new URL('doc-chu/', location.href.replace(/[?#].*$/, '')).href;
  MAY = (window.Tesseract ? Promise.resolve() : tep('doc-chu/tesseract.min.js')).then(function () { return Tesseract.createWorker('eng', 1, { workerPath: g + 'worker.min.js', corePath: g, langPath: g, workerBlobURL: false, gzip: true }); });
  MAY.catch(function () { MAY = null; }); return MAY;
}
// Trả { ma: ['3060SNOW001 50 m2', ...], la: [mã đọc được mà app không có] }
function docChu(cv) {
  var k = Math.max(1, Math.min(3, 2200 / cv.width)), c = cv, x; if (k > 1.15) { c = document.createElement('canvas'); c.width = Math.round(cv.width * k); c.height = Math.round(cv.height * k); x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(cv, 0, 0, c.width, c.height); }
  return may().then(function (m) {
    return m.recognize(c).then(function (r) { var t = locMa(r.data.text); if (t.ma.length) return t; return m.setParameters({ tessedit_pageseg_mode: '11' }).then(function () { return m.recognize(c); }).then(function (r) { return m.setParameters({ tessedit_pageseg_mode: '3' }).then(function () { return locMa(r.data.text); }); }); });
  });
}
function laSo(s) { return s.replace(/[OQD]/g, '0').replace(/[IL|]/g, '1').replace(/S/g, '5').replace(/B/g, '8').replace(/Z/g, '2'); }
function laChu(s) { return s.replace(/0/g, 'O').replace(/1/g, 'I').replace(/5/g, 'S').replace(/8/g, 'B'); }
function lech(a, b) { if (Math.abs(a.length - b.length) > 1) return 9; var d = [], i, j; for (i = 0; i <= a.length; i++) { d.push([i]); for (j = 1; j <= b.length; j++) d[i][j] = i ? Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) : j; } return d[a.length][b.length]; }
// Một cụm chữ số đọc được thành mã: số đầu, tên, 3 số cuối; chữ O với số 0, S với 5, I với 1 hay đọc lẫn nên thử đủ độ dài phần số đầu, khớp mã có trong app thì lấy
function doan(w, co, ten) {
  var m = w.match(/^(.*?[A-Z].*[\dOQILSBZ|]{3})/), i, t, thu = []; if (!m) return '';
  for (var e = w.length; e >= 7; e--) for (i = 3; i <= 6; i++) { t = laSo(w.slice(0, i)) + laChu(w.slice(i, e - 3)) + laSo(w.slice(e - 3, e)); if (co[t]) return t; if (/^\d{3,6}[A-Z]{2,}\d{3}$/.test(t)) thu.push(t); }
  // Ba số cuối 00x hay bị đọc dư, thành O0O7, OOQ7
  var w2 = w.replace(/[O0Q]{2,}([\dILSB|])(?![A-Z])/, '00$1'); if (w2 !== w) { t = doan(w2, co, ten); if (t) return t; }
  for (i = 0; i < thu.length; i++) { var gan = ten.filter(function (x) { return (x.slice(0, 4) === thu[i].slice(0, 4) || !ten.some(function (y) { return y.slice(0, 4) === thu[i].slice(0, 4); })) && x.slice(-3) === thu[i].slice(-3) && lech(x, thu[i]) === 1; }); if (gan.length === 1) return gan[0]; }
  t = w.match(/^\d{4,6}[A-Z]{3,}\d{3}(?!\d)/); return t ? t[0] : '';
}
function locMa(chu) {
  var co = {}, ds = window.DS_GACH || [], ra = { ma: [], la: [] }, thay = {}; ds.forEach(function (g) { co[goc(g.ma).toUpperCase()] = 1; }); var ten = Object.keys(co);
  String(chu).split(/\r?\n/).forEach(function (d) {
    d = d.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/Đ/g, 'D').replace(/M²/g, 'M2');
    d = d.replace(/(^|[^A-Z0-9])(\d{3,6}) ([A-Z]{3,}) ?([\dO]{3})(?![A-Z0-9])/g, '$1$2$3$4').replace(/(^|[^A-Z0-9])(\d{3,6}[A-Z]{3,}) ([\dO]{3})(?![A-Z0-9])/g, '$1$2$3');
    var re = /[\dOILBS|][\dA-Z|]{5,19}/g, k, l = []; while ((k = re.exec(d))) { var ma = doan(k[0], co, ten); if (ma) l.push({ ma: ma, tu: k.index, den: re.lastIndex }); }
    l.forEach(function (x, i) {
      if (thay[x.ma]) return; thay[x.ma] = 1; if (!co[x.ma]) ra.la.push(x.ma);
      var q = d.slice(x.den, i + 1 < l.length ? l[i + 1].tu : d.length).match(/(\d[\d.,]*)\s*(M ?[2Z?*]|TH[UI]NG|HOP|VIEN)(?![A-Z0-9])/); ra.ma.push(x.ma + (q ? ' ' + q[1].replace(/[.,]$/, '') + ' ' + (/^M/.test(q[2]) ? 'm2' : q[2] === 'VIEN' ? 'viên' : 'thùng') : ''));
    });
  }); return ra;
}
// Bỏ phần "mã gì" trong câu hỏi, giữ phần hỏi giá, tồn kho... Chỉ hỏi mã thì trả chuỗi trống
function phanHoi(cau, c) {
  var s = String(cau || '').normalize('NFC').replace(/(^|\s)(là\s+|la\s+)?(mã|ma|tên|ten)(\s+(số|so|hàng|hang|gạch|gach))?\s+(gì|gi|nào|nao)(?![\wÀ-ỹ])/gi, ' ').trim();
  return /\S/.test(c.bo(s).replace(/\b(hoi|cho|minh|em|chi|anh|be|bot|a|oi|nha|nhe|voi|di|dum|giup|vien|gach|nay|day|do|hinh|trong|tren|la|gi|mau|loai|xem|biet|ten|ma|tim|va|roi|u|vay|the)\b/g, ' ')) ? s : '';
}
function traLoi(H, cau, c) {
  var hoi = phanHoi(cau, c), cho = c.tin('Đợi mình xem hình chút nha…', 0, 'cho'); c.cuon();
  var xong = function () { cho.remove(); }, hong = function () { xong(); c.tin('Mạng yếu nên mình chưa xem được hình. Bạn bấm Gửi lại giúp mình nha.'); H.kq = null; c.nut(c.hang(), 'Xem lại hình', function () { traLoi(H, cau, c); }); c.cuon(); };
  var gach = function () { return H.kq || (H.kq = GachRieng.hoiMa(H.cv)); };
  var chu = function (thi) { cho.textContent = 'Đợi mình đọc chữ trong hình nha, lần đầu hơi lâu một chút…'; return docChu(H.cv).then(function (r) { if (!r.ma.length) return thi(); xong(); H.chon = 1; veChu(r, hoi, c); }); };
  if (H.phang == null) H.phang = nenPhang(H.cv);
  var veG = function () { return gach().then(function (r) { xong(); veGach(H, r, hoi, c, function () { var p = c.tin('Đợi mình đọc chữ trong hình nha, lần đầu hơi lâu một chút…', 0, 'cho'); c.cuon(); docChu(H.cv).then(function (t) { p.remove(); if (t.ma.length) { H.chon = 1; veChu(t, hoi, c); } else c.tin('Mình không đọc được mã gạch nào trong hình này. Bạn thử chụp gần và rõ hơn, hoặc gõ mã giúp mình nha.'); c.cuon(); }, function () { p.remove(); c.tin('Mạng yếu nên mình chưa đọc được chữ. Bạn thử lại nha.'); c.cuon(); }); }); }); };
  return (H.phang ? chu(veG) : veG()).then(c.cuon, hong);
}
function veChu(r, hoi, c) {
  c.tin('Mình đọc được trong hình ' + r.ma.length + ' mã, bạn xem lại có đúng, có thiếu mã nào không nha:\n' + r.ma.map(function (m) { return '• ' + m; }).join('\n') + (r.la.length ? '\nMã ' + r.la.join(', ') + ' chưa có trong app, có thể mình đọc nhầm chữ.' : '')); c.hoi(r.ma.join(', ') + (hoi ? ' ' + hoi : ''));
}
function veGach(H, r, hoi, c, docLai) {
  if (!r.ds.length) { c.tin('Mình chưa nhận ra viên gạch nào trong hình. Bạn chụp thẳng, thấy đủ 4 góc viên gạch, chỗ sáng đều rồi gửi lại nha.'); c.nut(c.hang(), 'Hình có chữ, đọc mã giúp mình', docLai); return; }
  if (r.chac) { var g = r.ds[0].g; H.chon = 1; c.tin('Viên trong hình là mã ' + goc(g.ma) + '. Bạn so lại màu và vân giúp mình nha.'); var w = c.hang(); if (r.ds.length > 1) c.nut(w, 'Không phải, xem mã khác', function () { w.remove(); H.chon = 0; veDs(r.ds.slice(1), 'Vậy bạn xem mấy mã này, chạm vào mã đúng nha:', H, hoi, c, docLai); c.cuon(); }, 1); c.hoi(goc(g.ma) + (hoi ? ' ' + hoi : '')); return; }
  veDs(r.ds, 'Mình chưa chắc đúng một mã. Viên trong hình giống mấy mã này, bạn chạm vào mã đúng để mình trả lời tiếp nha:', H, hoi, c, docLai);
}
function veDs(ds, loi, H, hoi, c, docLai) {
  // Một mẫu có nhiều cỡ (3060VICTORIA008, 6060VICTORIA008) thì gom vào một ô
  var nhom = []; ds.forEach(function (x) { var t = goc(x.g.ma).replace(/^(DTD)?\d+/, ''), n = nhom.filter(function (z) { return z.t === t; })[0]; if (n) n.g.push(x.g); else nhom.push({ t: t, g: [x.g] }); });
  c.tin(loi); var w = document.createElement('div'); w.className = 'tl-giong';
  nhom.slice(0, 9).forEach(function (n) {
    var b = document.createElement('button'), i = document.createElement('img'), s = document.createElement('small'), ma = document.createElement('b'); b.type = 'button'; i.alt = ''; i.src = window.VePhong && VePhong.anhNho ? VePhong.anhNho(n.g[0]) : n.g[0].anh[0]; i.onload = c.cuon;
    ma.textContent = n.g.length > 1 ? n.t : goc(n.g[0].ma); s.textContent = n.g.map(function (g) { return Math.round(g.rong / 10) + '×' + Math.round(g.dai / 10); }).join(', ') + ' cm'; b.appendChild(i); b.appendChild(ma); b.appendChild(s);
    b.onclick = function () { var m = n.g.map(function (g) { return goc(g.ma); }).join(', '); H.chon = 1; c.tin('Mã ' + m, true); c.hoi(m + (hoi ? ' ' + hoi : '')); }; w.appendChild(b);
  });
  c.them(w); c.nut(c.hang(), 'Hình có chữ, đọc mã giúp mình', docLai, 1);
}
window.HinhBe = { docChu: docChu, traLoi: traLoi, locMa: locMa, phanHoi: phanHoi };
})();
