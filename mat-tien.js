// Phối mặt tiền và sân vườn trên ảnh nhà mẫu: lát lại gạch thật (đúng mm) lên từng vùng của ảnh theo phối cảnh, giữ ánh sáng ảnh gốc.
// Mỗi mặt (mat) có: q = 4 điểm trên ảnh ứng với hình chữ nhật [0,0]-[kt] trên mặt phẳng thật (mm), vung = vùng gạch mặc định,
// poly = các đa giác trên ảnh được lát (px), tru = đa giác bị che (cây, đèn, cửa), phu = mảng trên mặt phẳng (mm) lát vùng khác (khung viền, ô tâm).
(function () {
'use strict';

/* ---------- toán: phép chiếu 4 điểm ---------- */
function giai(A, b) { // khử Gauss, A n×n
  var n = b.length, i, j, k;
  for (i = 0; i < n; i++) {
    var m = i; for (k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[m][i])) m = k;
    var t = A[i]; A[i] = A[m]; A[m] = t; t = b[i]; b[i] = b[m]; b[m] = t;
    for (k = i + 1; k < n; k++) { var f = A[k][i] / A[i][i]; for (j = i; j < n; j++) A[k][j] -= f * A[i][j]; b[k] -= f * b[i]; }
  }
  var x = []; for (i = n - 1; i >= 0; i--) { var s = b[i]; for (j = i + 1; j < n; j++) s -= A[i][j] * x[j]; x[i] = s / A[i][i]; }
  return x;
}
// H biến (u,v) mặt phẳng → (x,y) ảnh
function H4(src, dst) {
  var A = [], b = [];
  for (var i = 0; i < 4; i++) {
    var u = src[i][0], v = src[i][1], x = dst[i][0], y = dst[i][1];
    A.push([u, v, 1, 0, 0, 0, -u * x, -v * x]); b.push(x);
    A.push([0, 0, 0, u, v, 1, -u * y, -v * y]); b.push(y);
  }
  var h = giai(A, b); h.push(1); return h;
}
function ap(h, u, v) { var w = h[6] * u + h[7] * v + h[8]; return [(h[0] * u + h[1] * v + h[2]) / w, (h[3] * u + h[4] * v + h[5]) / w]; }
function nghich(h) {
  var a = h[0], b = h[1], c = h[2], d = h[3], e = h[4], f = h[5], g = h[6], k = h[7], i = h[8];
  var A = e * i - f * k, B = -(d * i - f * g), C = d * k - e * g, D = -(b * i - c * k), E = a * i - c * g, F = -(a * k - b * g), G = b * f - c * e, Hh = -(a * f - c * d), I = a * e - b * d;
  return [A, D, G, B, E, Hh, C, F, I];
}
function dienTich(p) { var s = 0; for (var i = 0; i < p.length; i++) { var a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return Math.abs(s) / 2; }

/* ---------- ảnh gạch ---------- */
var kho = {};
var dangCho = 0; if (window.VePhong && VePhong.manKhac) VePhong.manKhac.push(function () { return dangCho > 0; }); // đang chờ ảnh nhà mẫu thì app ngừng tải sẵn ảnh khác
function taiAnh(u) { if (!kho[u]) kho[u] = new Promise(function (ok) { var i = new Image(); dangCho++; i.crossOrigin = 'anonymous'; i.onload = function () { dangCho--; ok(i); }; i.onerror = function () { dangCho--; delete kho[u]; ok(null); }; i.src = u; }); return kho[u]; }
function taiThuong(g) { return Promise.all((g.anh || []).map(taiAnh)).then(function (a) { return a.filter(Boolean); }); }
// Gạch sáng vân nhạt thì kéo rõ vân như trong phòng 360° (vanNhat, keoVan của xem-360.js), màu nền viên giữ nguyên. net = số điểm trên mm cần vẽ: lấy ảnh gốc của viên cho nét (Yến 26/12/2026)
var daRo = [];
function taiGach(g, net) {
  var X = window.Xem360, V = window.VePhong; if (!X || !X.keoVan) return taiThuong(g);
  var k = g.ma + (g.rieng ? g.anh[0] : '') + '|' + (net ? net.toFixed(2) : 0), i = daRo.findIndex(function (r) { return r.k === k; }); if (i >= 0) { var cu = daRo.splice(i, 1)[0]; daRo.push(cu); return cu.p; }
  var p = taiThuong(g).then(function (a) {
    if (!a.length) return a; var dam = X.vanNhat(a);
    return (net && V && V.taiNet ? V.taiNet(g).catch(function () { return a; }) : Promise.resolve(a)).then(function (b) { return X.keoVan(X.vuaCo(b.length ? b : a, g, net || 0.5), dam); });
  });
  daRo.push({ k: k, p: p }); if (daRo.length > (net ? 10 : 24)) daRo.shift(); p.then(function (a) { if (!a.length) daRo = daRo.filter(function (r) { return r.p !== p; }); }, function () { daRo = daRo.filter(function (r) { return r.p !== p; }); }); return p;
}
// HAT: số riêng của từng bậc tam cấp, để mỗi bậc lấy viên khác nhau, vân không lặp y hệt từ bậc này sang bậc kia (Yến 26/12/2026)
var HAT = 0;
function bam(i, j) { var h = (Math.imul((i + HAT) * 73856093 ^ j * 19349663, 2654435761) >>> 0); return h / 4294967296; }
// Mặt vân của viên (i, j): n ảnh mặt, mỗi ảnh xoay được 180 độ như thợ lát thật. Ô chẵn chọn tự do, ô lẻ tránh trùng bốn viên kề bên, nên không có hai viên sát nhau cùng một mặt (Yến 26/12/2026)
function matVien(i, j, n) {
  var tu = function (a, b) { return Math.floor(bam(a, b) * n) % n; }; if (n < 2) return 0; if (!((i + j) & 1)) return tu(i, j);
  var k = [tu(i, j - 1), tu(i, j + 1), tu(i - 1, j), tu(i + 1, j)], c = [], it = 9, r; for (r = 0; r < n; r++) { var d = 0; k.forEach(function (q, z) { if (q === r) d += z < 2 ? 1 : 1.01; }); c.push(d); it = Math.min(it, d); }
  var ok = c.map(function (d, r) { return d === it ? r : -1; }).filter(function (r) { return r >= 0; }); return ok[Math.floor(bam(i + 7, j + 3) * ok.length) % ok.length];
}
// Mặt bậc thấp hơn viên gạch là một dải cắt từ viên: trả về chỗ cắt (mm tính từ mép viên), mỗi bậc một chỗ, không cắt trúng ron
function choCat(so, cao, g, ngang) { var h = ngang ? Math.min(g.rong, g.dai) : Math.max(g.rong, g.dai), du = h - cao; return du > 4 ? Math.round((so * 0.618034 % 1) * du) : 0; }
// RON_DAM: 360° mặt tiền dựng 3D, ron sẫm hơn (viên màu đậm: sẫm hẳn) để đứng xa vẫn thấy từng viên; viên nhỏ dưới 28 cm nhiều ron nên giữ ron nhạt, không thì cả mảng sẫm màu
var RON_DAM = false;
function mauRon(g) { var c = g.rgb || [200, 200, 200], nho = Math.min(g.rong || 600, g.dai || 600) < 280, dam = RON_DAM && !nho && (c[0] + c[1] + c[2]) / 3 < 130; return 'rgb(' + c.map(function (v) { return Math.round(v * (dam ? 0.36 : RON_DAM && !nho ? 0.56 : 0.72)); }).join(',') + ')'; }

// Lát gạch g lên ngữ cảnh c (đơn vị mm, đã scale), phủ hình chữ nhật [x0,y0,x1,y1]. ngang: viên chữ nhật nằm ngang.
// lech: true = hàng lẻ dịch nửa viên; số f = hàng thứ i dịch i×f viên (so le bậc thang)
// chi(i, j): chỉ vẽ những viên này, kèm ron quanh viên (gạch đậm nằm trên cùng lưới với gạch nhạt)
// THAT: lát cho 360° nhà mẫu m01–m15: ron xi măng 4 mm sẫm hơn viên, mỗi viên lệch sáng nhẹ như lô gạch thật, mép viên vát bắt sáng
var THAT = false, RON = 0; // RON: ron của ảnh nâng từ ảnh gốc (canh.cong): bề rộng mm, màu sẫm hơn viên để thấy rõ từng viên
// tỉ lệ thật của khung vẽ, đúng cả khi khung đã xoay (hoa văn sân xoay 90°)
function tiLe(c) { var t = c.getTransform && c.getTransform(); return t ? Math.hypot(t.a, t.b) : 1; }
function lat(c, g, anh, x0, y0, x1, y1, ngang, ron, lech, chi) {
  var a = Math.max(g.rong, g.dai), b = Math.min(g.rong, g.dai), w = ngang ? a : b, h = ngang ? b : a;
  ron = RON || (ron == null ? 2 : ron); if (THAT) ron = Math.min(Math.max(3, 1.3 / tiLe(c)), Math.min(a, b) / 40);
  c.fillStyle = RON ? 'rgb(' + (g.rgb || [200, 200, 200]).map(function (v) { return Math.round(v * 0.5); }).join(',') + ')' : THAT ? 'rgb(' + (g.rgb || [200, 200, 200]).map(function (v) { return Math.round(v * 0.62 + 12); }).join(',') + ')' : mauRon(g); if (!chi) c.fillRect(x0, y0, x1 - x0, y1 - y0);
  if (!anh.length && !chi) return;
  var i0 = Math.floor(y0 / h) - 1, i1 = Math.ceil(y1 / h) + 1;
  for (var i = i0; i < i1; i++) {
    var dx = typeof lech === 'number' ? i * lech * w : lech && (i & 1) ? w / 2 : 0, j0 = Math.floor((x0 - dx) / w) - 1, j1 = Math.ceil((x1 - dx) / w) + 1;
    for (var j = j0; j < j1; j++) {
      if (chi) { if (!chi(i, j)) continue; c.fillRect(j * w + dx, i * h, w, h); if (!anh.length) continue; }
      var im = anh[matVien(i, j, anh.length)], x = j * w + dx, y = i * h, nguoc = bam(i * 3 + 11, j * 5 + 17) < 0.5;
      var xoay = (im.width > im.height) !== (w > h) && Math.abs(w - h) > 1;
      c.save(); c.beginPath(); c.rect(x + ron / 2, y + ron / 2, w - ron, h - ron); c.clip();
      if (xoay) { c.translate(x + w / 2, y + h / 2); c.rotate(nguoc ? -Math.PI / 2 : Math.PI / 2); c.drawImage(im, -h / 2, -w / 2, h, w); if (nguoc) c.rotate(Math.PI); }
      else if (nguoc) { c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(Math.PI); c.drawImage(im, -w / 2, -h / 2, w, h); c.restore(); }
      else c.drawImage(im, x, y, w, h);
      if (THAT && h > 80) {
        if (xoay) { c.rotate(-Math.PI / 2); c.translate(-x - w / 2, -y - h / 2); }
        var le = bam(i + 91, j + 37) - 0.5, r2 = ron / 2; c.fillStyle = le > 0 ? 'rgba(255,255,255,' + le * 0.06 + ')' : 'rgba(0,0,0,' + -le * 0.05 + ')'; c.fillRect(x, y, w, h);
        c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(x, y + r2, w, 2.5); c.fillRect(x + r2, y, 2.5, h); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(x, y + h - r2 - 2.5, w, 2.5); c.fillRect(x + w - r2 - 2.5, y, 2.5, h);
      }
      c.restore();
    }
  }
}

/* ---------- kiểu lát sân ---------- */
// Mặt nền sân (có phối cảnh q) đổi được kiểu: ngang = caro 2 màu viên nằm ngang, sole = so le bậc thang 2 màu,
// mot = 1 mã không phối, goc = như ảnh mẫu (khung viền, ô tâm, caro của ảnh). Kiểu ngang/sole dùng thêm vùng 'dam' (gạch đậm).
var KIEU = ['ngang', 'sole', 'mot', 'goc'];
function laSan(m) { return !!(m.q && (m.vung === 'san' || m.vung === 'via' && !m.rieng)); } // rieng: lối đi lát mã riêng, không theo kiểu lát của sân
function matSan(canh) { return canh.mat.find(laSan) || null; }
function kieuMat(m, kieu) { return laSan(m) && KIEU.indexOf(kieu) >= 0 ? kieu : 'goc'; }
function hai(k) { return k === 'ngang' || k === 'sole'; }
// Các vùng của ảnh theo kiểu: bỏ vùng chỉ dùng để phối trên nền sân (khung viền, ô tâm, caro) khi không lát theo ảnh gốc
function vungCua(canh, kieu) {
  var v = Object.keys(canh.mac), s = matSan(canh), k = s ? kieuMat(s, kieu) : 'goc';
  if (k === 'goc') return v;
  var khac = {};
  canh.mat.forEach(function (m) { if (m === s) return; khac[m.vung] = 1; if (m.caro) khac[m.caro] = 1; (m.phu || []).forEach(function (p) { khac[p.vung] = 1; }); });
  var phoi = [s.caro].concat((s.phu || []).map(function (p) { return p.vung; }));
  v = v.filter(function (x) { return x === s.vung || khac[x] || phoi.indexOf(x) < 0; });
  if (hai(k) && v.indexOf('dam') < 0) v.splice(v.indexOf(s.vung) + 1, 0, 'dam');
  if (!hai(k)) v = v.filter(function (x) { return x !== 'dam' || khac[x]; });
  return v;
}
// Ô gạch đậm trên mặt phẳng (mm): trả về danh sách [x, y, rộng, cao] phủ [u0,v0,u1,v1]; tyLe = phần diện tích gạch đậm
function oDam(m, k, gv, u0, v0, u1, v1) {
  var r = [];
  if (k === 'goc' && m.oCaro) { // caro sọc: cột và hàng xen kẽ bề rộng theo danh sách, ô (cột + hàng) chẵn là gạch đậm
    var moc = function (ds, a, b) { var tong = ds.reduce(function (s, x) { return s + x; }, 0), o = [], t, q, p; for (t = Math.floor(a / tong) - 1; t * tong < b + tong; t++) for (q = 0, p = t * tong; q < ds.length; p += ds[q], q++) o.push([p, ds[q], t * ds.length + q]); return o; };
    // bề rộng cột, hàng làm tròn theo cỡ viên (viên dài từ 1 m trở lên thì được cắt nửa viên), không còn viên bị cắt hẹp chen giữa hàng (Yến 26/12/2026)
    var a1 = Math.max(gv.rong, gv.dai), b1 = Math.min(gv.rong, gv.dai), tron = function (ds, t, f) { if (t >= 1000 * f) t /= 2; return ds.map(function (x) { return Math.max(1, Math.round(x * f / t)) * t; }); }, fO = gv.tyLe360 || 1, nO = m.ngang !== false;
    var cot = moc(tron(m.oCaro.u, nO ? a1 : b1, fO), u0, u1);
    moc(tron(m.oCaro.v, nO ? b1 : a1, fO), v0, v1).forEach(function (h) { cot.forEach(function (c) { if (!((c[2] + h[2]) & 1)) r.push([c[0], h[0], c[1], h[1]]); }); });
    return r;
  }
  var A = Math.max(gv.rong, gv.dai), B = Math.min(gv.rong, gv.dai), ng = k === 'goc' ? m.ngang !== false : true, w = ng ? A : B, h = ng ? B : A, f = k === 'sole' ? 0.5 : 0;
  for (var i = Math.floor(v0 / h) - 1; i < Math.ceil(v1 / h) + 1; i++) {
    var dx = i * f * w;
    for (var j = Math.floor((u0 - dx) / w) - 1; j < Math.ceil((u1 - dx) / w) + 1; j++) if (k === 'sole' ? j & 1 : (i + j) & 1) r.push([j * w + dx, i * h, w, h]);
  }
  return r;
}
function tyLeDam(m, k) {
  if (k === 'goc' && m.oCaro) { var cu = m.oCaro.u, cv = m.oCaro.v, d = 0, t = 0; cu.forEach(function (a, i) { cv.forEach(function (b, j) { t += a * b; if (!((i + j) & 1)) d += a * b; }); }); return t ? d / t : 0.5; }
  return 0.5;
}

/* ---------- vẽ một mặt lên ảnh ---------- */
function duongDa(c, ds) { ds.forEach(function (p) { c.moveTo(p[0][0], p[0][1]); for (var i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); c.closePath(); }); }

// Phạm vi mặt phẳng cần lát: chiếu ngược các đỉnh poly về mm
function phamVi(m, Hn) {
  var u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
  m.poly.forEach(function (p) { p.forEach(function (q) { var r = ap(Hn, q[0], q[1]); u0 = Math.min(u0, r[0]); v0 = Math.min(v0, r[1]); u1 = Math.max(u1, r[0]); v1 = Math.max(v1, r[1]); }); });
  return [u0, v0, u1, v1];
}

// Chuẩn hoá cảnh một lần: [x0,y0,x1,y1] thành đa giác; mặt không có q là mặt đứng nhìn thẳng (tỉ lệ mmpx mm trên 1 px ảnh);
// phu.a là các đa giác vẽ trên ảnh (đa giác đầu là ngoài, các đa giác sau là lỗ), đổi sang toạ độ mm trên mặt phẳng.
function chuan(canh) {
  if (canh._ok) return canh;
  var hcn = function (a) { return a.map(function (p) { return typeof p[0] === 'number' && p.length === 4 ? [[p[0], p[1]], [p[2], p[1]], [p[2], p[3]], [p[0], p[3]]] : p; }); };
  canh.mat.forEach(function (m) {
    m.cong = canh.cong; m.that = !canh.cong && /^m(0[1-9]|1[0-5])$/.test(canh.id); m.poly = hcn(m.poly); if (m.tru) m.tru = hcn(m.tru); if (m.cayVung) m.cayVung = hcn(m.cayVung); if (m.vatVung) m.vatVung = hcn(m.vatVung);
    if (!m.q) {
      var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, k = m.mmpx || canh.mmpx || 10;
      m.poly.forEach(function (p) { p.forEach(function (q) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }); });
      if (m.goc) { x0 = m.goc[0]; y0 = m.goc[1]; }
      m.q = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; m.kt = [(x1 - x0) * k, (y1 - y0) * k];
    }
    m.H = H4([[0, 0], [m.kt[0], 0], [m.kt[0], m.kt[1]], [0, m.kt[1]]], m.q); m.Hn = nghich(m.H);
    (m.phu || []).forEach(function (p) {
      if (p.a) p.pl = hcn(p.a).map(function (d) { return d.map(function (q) { return ap(m.Hn, q[0], q[1]); }); });
      else p.pl = p.r.map(function (r) { return [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]]; });
    });
  });
  canh._ok = 1; return canh;
}

// Sân rộng tới chân trời: chỉ vẽ một ô [rộng, sâu] mm quanh 12 m rồi lát lặp. Cạnh ô chia chẵn cho 2 viên ngang, 4 hàng nên caro và so le nối liền, không lộ mép
function oLap(g) {
  var tron = function (b) { var n = Math.max(1, Math.round(12000 / b)); return b * (n > 1 && n * b > 12900 ? n - 1 : n); };
  return g ? [tron(2 * Math.max(g.rong, g.dai)), tron(4 * Math.min(g.rong, g.dai))] : [12000, 12000];
}

function veMat(m, chon, anhVung, kieu) {
  if (m.lap) {
    var o = oLap(chon[m.vung]), tL = 0.25, cl = document.createElement('canvas'); cl.width = Math.round(o[0] * tL); cl.height = Math.round(o[1] * tL);
    var xl = cl.getContext('2d', { willReadFrequently: true }); xl.scale(tL, tL); phuMat(xl, m, chon, anhVung, kieuMat(m, kieu), 0, 0, o[0], o[1]);
    return { d: xl.getImageData(0, 0, cl.width, cl.height).data, tw: cl.width, th: cl.height, u0: 0, v0: 0, tl: tL, hn: m.Hn, lap: 1 };
  }
  var h = m.H, hn = m.Hn, pv = phamVi(m, hn);
  // mặt phẳng: kẹp phạm vi cho khỏi quá lớn khi gần đường chân trời
  var u0 = Math.max(pv[0], -20000), v0 = Math.max(pv[1], -20000), u1 = Math.min(pv[2], 40000), v1 = Math.min(pv[3], 40000);
  var dai = Math.max(u1 - u0, v1 - v0), tl = m.cong ? Math.min(0.6, 4000 / dai, Math.sqrt(12e6 / ((u1 - u0) * (v1 - v0)))) : Math.min(0.5, 3600 / dai); // px trên mm của tấm lát tạm
  var tw = Math.max(2, Math.ceil((u1 - u0) * tl)), th = Math.max(2, Math.ceil((v1 - v0) * tl));
  var t = document.createElement('canvas'); t.width = tw; t.height = th; var x = t.getContext('2d', { willReadFrequently: true });
  x.scale(tl, tl); x.translate(-u0, -v0);
  var gb = m.vung === 'bac' && m.na ? chon.bac : null, ct = gb ? choCat(m.na / 10, m.kt[1], gb, m.ngang !== false) : 0; if (gb) { HAT = m.na * 3; x.translate(0, -ct); }
  THAT = m.that; RON = m.cong ? Math.max(laSan(m) ? 4 : 2.5, 1 / tl) : 0; try { phuMat(x, m, chon, anhVung, kieuMat(m, kieu), u0, v0 + ct, u1, v1 + ct); } finally { THAT = false; RON = 0; HAT = 0; }
  return { d: x.getImageData(0, 0, tw, th).data, tw: tw, th: th, u0: u0, v0: v0, tl: tl, hn: hn };
}
// Lát mặt m (đơn vị mm trên mặt phẳng) lên ngữ cảnh x: gạch chính, gạch đậm theo kiểu lát, rồi các vùng phụ (khung viền, ô giữa)
function phuMat(x, m, chon, anhVung, k, u0, v0, u1, v1) {
  var ng = k === 'goc' ? m.ngang !== false : true, lech = k === 'sole' ? 0.5 : k === 'goc' ? m.lech : 0;
  var gv = chon[m.vung]; if (gv) lat(x, gv, anhVung[m.vung], u0, v0, u1, v1, ng, 2, lech);
  // gạch đậm: caro từng viên (ngang, caro của ảnh), so le bậc thang, hoặc caro sọc theo m.oCaro; cùng lưới viên với gạch chính
  var vd = hai(k) ? 'dam' : k === 'goc' ? m.caro : null, gc = vd && chon[vd];
  // hai gạch cùng khổ thì vẽ thẳng từng viên đậm; cắt theo cả nghìn ô một lúc làm Chrome 161 đứng hình ở sân rộng
  if (gv && gc && hai(k) && Math.max(gv.rong, gv.dai) === Math.max(gc.rong, gc.dai) && Math.min(gv.rong, gv.dai) === Math.min(gc.rong, gc.dai)) {
    x.save(); x.beginPath(); x.rect(u0, v0, u1 - u0, v1 - v0); x.clip();
    lat(x, gc, anhVung[vd], u0, v0, u1, v1, ng, 2, lech, function (i, j) { return k === 'sole' ? j & 1 : (i + j) & 1; }); x.restore();
  } else if (gv && gc) {
    x.save(); x.beginPath(); oDam(m, k, gv, u0, v0, u1, v1).forEach(function (o) { x.rect(o[0], o[1], o[2], o[3]); });
    x.clip(); lat(x, gc, anhVung[vd], u0, v0, u1, v1, ng, 2, lech); x.restore();
  }
  if (k === 'goc') (m.phu || []).forEach(function (p) {
    var g = chon[p.vung]; if (!g) return;
    x.save(); x.beginPath(); duongDa(x, p.pl); x.clip('evenodd');
    lat(x, g, anhVung[p.vung], u0, v0, u1, v1, p.ngang != null ? p.ngang : m.ngang !== false, 2, p.lech); x.restore();
    if (THAT) { x.save(); x.beginPath(); duongDa(x, p.pl); x.lineWidth = 4; x.lineJoin = 'miter'; x.strokeStyle = 'rgb(' + (g.rgb || [200, 200, 200]).map(function (v, i) { return Math.round(Math.min(v, gv && gv.rgb ? gv.rgb[i] : v) * 0.62 + 12); }).join(',') + ')'; x.stroke(); x.restore(); } // ron quanh khung viền: viền là hàng gạch cắt riêng, không phải lớp màu phủ (Yến 26/12/2026)
  });
}

// Các vùng khác nằm chung mặt nền ('nen') hoặc mặt tường, bậc ('tuong') trong 360°, để nhãn hiện đủ tên mọi mã đang phối (Yến 26/12/2026)
function kemMat(canh, kieu, chon, loai, P) {
  var m = matSan(canh), k = m ? kieuMat(m, kieu) : 'goc', nen = !m ? [] : [m.vung, hai(k) ? 'dam' : k === 'goc' ? m.caro : null].concat(k === 'goc' ? (m.phu || []).map(function (p) { return p.vung; }) : []);
  var ds = loai === 'nen' ? nen : (P.mat || []).concat(P.dai || []).map(function (r) { return r[0]; });
  if (loai === 'nen') ds = ds.concat((P.khung || []).map(function (o) { return o[0]; }));
  return ds.filter(function (v, i) { return v && chon[v] && ds.indexOf(v) === i; });
}

/* ---------- mặt gạch cho 360° riêng của nhà mẫu ---------- */
// P: cảnh 360° (R: rộng, cao, sâu, mét). P.san = [x, z, chiều]: chỗ đặt gốc mặt phẳng nền sân của ảnh, u sang phải theo x; v vào phía nhà (z giảm), chiều = 1 thì v ra phía ngoài (z tăng). P.sanK: thu nhỏ cả mặt bằng cho vừa sân của ảnh 360° chụp thật.
// P.dai = [[vùng, y0, y1]]: dải ngang trên tường mặt tiền (m). P.mat = [[vùng, trục, k, a0, a1, b0, b1]]: mặt phụ thẳng trục
// (trục 0: x = k, a theo z, b theo y; 1: y = k, a theo x, b theo z; 2: z = k, a theo x, b theo y).
// loai 'nen': tấm R.x × R.z; 'tuong': tấm dài × R.y, trên xuống; 'phu': các mặt phụ ghép một tấm, kèm toạ độ từng mặt.
// P.khung = [[vùng, x0, x1, z0, z1, bề rộng viền]] (mét trong cảnh 360°, z nhỏ là phía nhà): khung viền lồng nhau trên nền sân như ảnh phối; bề rộng 0 là lát kín cả ô.
// Mỗi cạnh khung là một hàng gạch riêng bắt đầu từ mép ngoài, bốn góc cắt chéo như thợ lát thật
function veKhung(c, x, ds, chon, anh, s) {
  ds.forEach(function (o) {
    var g = chon[o[0]]; if (!g) return; var x0 = o[1] * 1000, x1 = o[2] * 1000, z0 = o[3] * 1000, z1 = o[4] * 1000, d = o[5] * 1000, W = x1 - x0, H = z1 - z0, ron = 'rgb(' + (g.rgb || [200, 200, 200]).map(function (v) { return Math.round(v * 0.5); }).join(',') + ')';
    // [gốc x, gốc z, góc xoay, dài, sâu, cắt chéo hai đầu]
    (d ? [[x0, z0, 0, W], [x1, z0, 1, H], [x1, z1, 2, W], [x0, z1, 3, H]] : [[x0, z0, 0, W]]).forEach(function (q) {
      var L = q[3], sau = d || H, hv = Math.min(g.rong, g.dai), dv = Math.max(g.rong, g.dai), hang = sau / hv, le = Math.abs(hang - Math.round(hang)) < 0.12 && hang > 0.8 ? sau / Math.round(hang) / hv : 1;
      x.save(); x.setTransform(s, 0, 0, s, 0, 0); x.translate(q[0], q[1]); x.rotate(q[2] * Math.PI / 2); x.beginPath(); x.moveTo(0, 0); x.lineTo(L, 0); x.lineTo(L - d, sau); x.lineTo(d, sau); if (!d) { x.lineTo(0, sau); } x.closePath(); x.clip();
      // chia viên cân hai đầu: giữa cạnh khung là giữa viên hoặc giữa ron
      x.translate(((L / dv) % 2 < 1 ? L / 2 : L / 2 - dv / 2) % dv, 0); RON = Math.max(4, 1.3 / s); lat(x, Object.assign({}, g, { rong: g.rong > g.dai ? dv : hv * le, dai: g.rong > g.dai ? hv * le : dv }), anh[o[0]], -dv * 2, 0, L + dv, sau, true, 2, 0); RON = 0;
      x.restore();
    });
    x.save(); x.setTransform(s, 0, 0, s, 0, 0); x.lineWidth = Math.max(5, 1.4 / s); x.lineJoin = 'miter'; x.strokeStyle = ron; x.strokeRect(x0, z0, W, H); if (d) { x.strokeRect(x0 + d, z0 + d, W - 2 * d, H - 2 * d); x.beginPath(); [[x0, z0, 1, 1], [x1, z0, -1, 1], [x1, z1, -1, -1], [x0, z1, 1, -1]].forEach(function (k) { x.moveTo(k[0], k[1]); x.lineTo(k[0] + k[2] * d, k[1] + k[3] * d); }); x.stroke(); } x.restore();
  });
}
function ve360(canh, chon, kieu, P, loai, s) {
  // P.kho (tường, bậc), P.khoN (nền sân): máy ảnh của cảnh thật ra thấp hay cao hơn mức đang tính bao nhiêu lần (đo theo cánh cửa 2,35 m), để viên gạch đúng cỡ thật so với cửa, bậc, chậu
  var kv = P.kho ? (loai === 'nen' ? (P.khoN || P.kho) / (P.sanK || 1) : P.kho * (P.gk || 1)) : 1; if (kv !== 1) { var c0 = chon; chon = {}; Object.keys(c0).forEach(function (v) { if (c0[v]) chon[v] = Object.assign({}, c0[v], { rong: c0[v].rong * kv, dai: c0[v].dai * kv, tyLe360: kv }); }); }
  chuan(canh); var m = matSan(canh);
  if (P.tam && m && m.phu) m = Object.assign({}, m, { phu: null }); // nền lát lặp 12 m: hoa văn giữa sân (khung viền, quả trám) đã khai ở P.mat, vẽ thêm ở đây là lặp ra khắp sân
  var k = m ? kieuMat(m, kieu) : 'goc', ten = function (v) { return chon[v] ? v : chon.tuong ? 'tuong' : Object.keys(chon)[0]; };
  var can = loai === 'nen' ? [m.vung, hai(k) ? 'dam' : k === 'goc' ? m.caro : null].concat(k === 'goc' ? (m.phu || []).map(function (p) { return p.vung; }) : []).concat((P.khung || []).map(function (o) { return o[0]; }))
    : loai === 'tuong' ? [ten('tuong')].concat((P.dai || []).map(function (d) { return d[0]; })) : (P.mat || []).map(function (r) { return ten(r[0]); });
  can = can.filter(function (v, i) { return v && chon[v] && can.indexOf(v) === i; });
  var mn = loai === 'phu' ? s * 1.8 : s; return Promise.all(can.map(function (v) { return taiGach(chon[v], s > 0.24 ? Math.max(0.5, mn) * kv : 0); })).then(function (a) {
    THAT = /^m(0[1-9]|1[0-5])-anh/.test(P.ma || ''); RON_DAM = /^m(0[1-9]|1[0-79])-net/.test(P.ma || ''); try { return veTam(a); } finally { THAT = RON_DAM = false; }
  });
  function veTam(a) {
    var anh = {}, R = P.R, c = document.createElement('canvas'), x; can.forEach(function (v, i) { anh[v] = a[i]; });
    if (loai === 'nen') {
      if (P.tam) { var o = oLap(chon[m.vung]); c.oLap = [o[0] / 1000, o[1] / 1000]; P = Object.assign({}, P, { san: [0, c.oLap[1]] }); R = [c.oLap[0], R[1], c.oLap[1]]; }
      var W = R[0] * 1000, H = R[2] * 1000, X0 = P.san[0] * 1000, Z0 = P.san[1] * 1000;
      // sân lát lặp: cạnh tấm là bội của 256 điểm để các cỡ thu nhỏ luôn chẵn, không thì giữa tấm hiện một vệt sáng dọc sân
      var tron = function (v) { return P.tam ? Math.max(256, Math.round(v * s / 256) * 256) : Math.round(v * s); };
      c.width = tron(W); c.height = tron(H); x = c.getContext('2d'); x.scale(P.tam ? c.width / W : s, P.tam ? c.height / H : s); x.translate(X0, Z0);
      var kk = P.sanK || 1;
      if (P.san[2] === 1) { x.scale(kk, kk); phuMat(x, m, chon, anh, k, -X0 / kk, -Z0 / kk, (W - X0) / kk, (H - Z0) / kk); } else { x.scale(kk, -kk); phuMat(x, m, chon, anh, k, -X0 / kk, (Z0 - H) / kk, (W - X0) / kk, Z0 / kk); }
      if (P.khung) veKhung(c, x, P.khung, chon, anh, s); return c;
    }
    if (loai === 'tuong') {
      var Wt = Math.max(R[0], R[2]) * 1000, Ht = R[1] * 1000, vt = ten('tuong'), mt = canh.mat.find(function (q) { return q.vung === vt; }) || {};
      c.width = Math.round(Wt * s); c.height = Math.round(Ht * s); x = c.getContext('2d'); x.scale(s, s);
      var dong = function (v, y0, y1, ng) { var g = chon[v]; if (!g) return; var h = ng ? Math.min(g.rong, g.dai) : Math.max(g.rong, g.dai); x.save(); x.beginPath(); x.rect(0, y0, Wt, y1 - y0); x.clip(); x.translate(0, y1 % h); lat(x, g, anh[v], 0, y0 - y1 % h - h, Wt, y1, ng, 2, mt.lech); x.restore(); };
      dong(vt, 0, Ht, mt.ngang !== false);
      (P.dai || []).forEach(function (d) { var v = chon[d[0]] ? d[0] : vt, md = canh.mat.find(function (q) { return q.vung === d[0]; }) || mt; dong(v, Ht - d[2] * 1000, Ht - d[1] * 1000, md.ngang !== false); });
      return c;
    }
    // mặt phụ: xếp từng hàng vào tấm rộng tối đa 2048 điểm
    // Tường trong ảnh nhà mẫu nằm trên mặt trụ (trục 3). Qua góc tường (GOC_KHOI) thì ảnh bị dồn theo chiều ngang, nên tách mảng tại góc và lát theo chiều dài thật: viên tường bên cùng cỡ với viên tường cửa (Yến 26/12/2026)
    var X = window.Xem360, gocT = X && X.gocKhoi && X.gocKhoi(P), matP = [];
    (P.mat || []).forEach(function (r) {
      var bk = r[1] === 5 ? r[5] : r[2]; if (r[1] !== 3 && r[1] !== 3.5 && r[1] !== 5 || !gocT || (P.mat.length > 26 && r[4] - r[3] < 0.5)) return matP.push(r);
      var kT = X.benKhoi(P, -1), kP = X.benKhoi(P, 1), ds = [r[3], -kT.B * bk, -kT.A * bk, kP.A * bk, kP.B * bk, r[4]], a = ds[0], cat = ds.slice(1).filter(function (v) { return v > r[3] + 0.02 && v < r[4] - 0.02; }).concat(r[4]);
      cat.forEach(function (b) { var q = r.slice(), g = (a + b) / 2 / bk; q[3] = a; q[4] = b; if (r[7] == null) q[7] = undefined; q[8] = X.keoKhoi(P, g); matP.push(q); a = b; });
    });
    // tường và bậc cũng phải nét như nền: thử cỡ lớn trước, tấm vượt quá sức máy thì nhỏ dần
    // Điện thoại nhiều máy chỉ nhận ảnh tới 4096 điểm: quá cỡ là cả tam cấp, tường, trụ mất gạch, hiện màu xanh vàng (Yến báo 27/12/2026), nên tấm luôn phải lọt caoMax
    var ho = P.muot ? 10 : 2; // khoảng hở giữa hai mảng trong tấm; nhà dựng khít thì viền mỗi mảng được kéo ra 4 điểm, mép bậc không lấy nhầm khoảng hở màu đen
    var NHE360 = window.VePhong && window.VePhong.NHE, o, cx, cy, hh, rong = Math.min(4096, P.maxT || 4096), s1 = s > 0.2 ? s * 1.8 : s, toi = s >= 0.4 ? 22e6 : 9e6, caoMax = Math.min(8000, (P.maxT || 8192) - 2, NHE360 ? 4096 : 8000), xep = function (f) {
      cx = cy = hh = 0; o = matP.map(function (r) { return { r: r, v: ten(r[0]), w: Math.min(rong - 2, Math.max(1, Math.round((r[4] - r[3]) * 1000 * f))), h: Math.max(1, Math.round((r[6] - r[5]) * 1000 * f)) }; });
      o.forEach(function (q, i) { q.i = i; }); o.slice().sort(function (a, b) { return b.h - a.h; }).forEach(function (q) { if (cx + q.w + 2 > rong) { cx = 0; cy += hh + ho; hh = 0; } q.x = cx; q.y = cy; cx += q.w + ho; hh = Math.max(hh, q.h); });
      return cy + hh;
    };
    for (var ca = xep(s1); s1 > s * 1.02 && (ca > 8000 || ca * rong > toi); ca = xep(s1)) s1 = Math.max(s, s1 * 0.9);
    while (ca > caoMax && s1 > 0.02) ca = xep(s1 *= 0.96);
    s = s1; c.width = rong; c.height = Math.max(1, cy + hh); x = c.getContext('2d');
    o.forEach(function (q) {
      var g = chon[q.v], md = canh.mat.find(function (z) { return z.vung === q.r[0]; }) || {}, gk = q.r[7] || P.gk || 1, keo = q.r[8] || 1, a0 = q.r[1] === 3 || q.r[1] === 3.5 || q.r[1] === 5 ? q.r[3] * 1000 * gk * keo : 0, wm = (q.r[4] - q.r[3]) * 1000 * gk * keo, hm = (q.r[6] - q.r[5]) * 1000 * gk; if (!g) return;
      var vien = q.r[9] ? 1 : 0; x.save(); x.translate(q.x, q.y); x.beginPath(); x.rect(-vien, -vien, q.w + 2 * vien, q.h + 2 * vien); x.clip(); x.scale(q.w / wm, q.h / hm);
      var ng = md.ngang !== false, h = ng ? Math.min(g.rong, g.dai) : Math.max(g.rong, g.dai);
      if (P.muot && q.r[0] === 'bac') { var ct = choCat(q.i + 1, hm, g, ng); HAT = (q.i + 1) * 31; x.translate(0, -ct); lat(x, g, anh[q.v], 0, ct, wm, ct + hm, ng, 2, 0); HAT = 0; } // mỗi bậc một viên, một dải cắt riêng
      else if (q.r[9]) { var Lx = (q.r[3] - q.r[9][0]) * 1000, Ly = (q.r[9][2] - q.r[6]) * 1000 - (q.r[9][2] - q.r[9][1]) * 1000 % h; x.translate(-Lx, -Ly); lat(x, g, anh[q.v], Lx - 20, Ly - 20, Lx + wm + 20, Ly + hm + 20, ng, 2, 0); } // tường khoét cửa: các mảng quanh cửa chung một lưới ron
      else if (q.r[1] === 1) lat(x, g, anh[q.v], 0, 0, wm, hm, ng, 2, 0); else { x.translate(-a0, hm % h); lat(x, g, anh[q.v], a0, -h, a0 + wm, hm, ng, 2, 0); } // các mảng cùng tường nối đúng một lưới ron
      x.restore(); if (ho > 2) { x.drawImage(c, q.x, q.y, 1, q.h, q.x - 4, q.y, 4, q.h); x.drawImage(c, q.x + q.w - 1, q.y, 1, q.h, q.x + q.w, q.y, 4, q.h); x.drawImage(c, q.x, q.y, q.w, 1, q.x, q.y - 4, q.w, 4); x.drawImage(c, q.x, q.y + q.h - 1, q.w, 1, q.x, q.y + q.h, q.w, 4); }
      q.t = [q.x / rong, q.y / c.height, q.w / rong, q.h / c.height]; q.g = g;
    });
    return { c: c, mat: o.filter(function (q) { return q.t; }).map(function (q) { return { r: q.r, t: q.t, g: q.g }; }) };
  }
}

// Lấy mẫu gạch cho từng điểm ảnh của mặt (chiếu ngược chính xác, 2×2 mẫu chống răng cưa).
// idx: các điểm ảnh thuộc mặt; trả về màu gạch (rgb) và cờ có gạch (co) cho từng điểm
function* chieu(T, idx, W) {
  var h = T.hn, h0 = h[0], h1 = h[1], h2 = h[2], h3 = h[3], h4 = h[4], h5 = h[5], h6 = h[6], h7 = h[7], h8 = h[8], D = T.d, tw = T.tw, th = T.th, tl = T.tl, u0 = T.u0, v0 = T.v0, lap = T.lap, n0 = idx.length, rgb = new Uint8ClampedArray(n0 * 3), co = new Uint8Array(n0);
  for (var e = 0; e < n0; e++) {
    if (e && !(e & 16383)) yield; // sân rộng tới cả triệu điểm: làm từng đoạn cho màn hình không đứng
    var p = idx[e], x = p % W, y = (p - x) / W, r = 0, g = 0, b = 0, n = 0;
    // số mẫu theo bề rộng thật mà điểm ảnh phủ lên mặt gạch: chỗ xa lấy tới 8 mẫu dọc nên vân, ron không bị lấm tấm
    var ax = h0 * x, ay = h1 * y, bx = h3 * x, by = h4 * y, wa = h6 * x + h7 * y + h8, wb = wa + h7, wc = wa + h6, ua = (ax + ay + h2) / wa, va = (bx + by + h5) / wa;
    var ny = Math.max(2, Math.min(8, Math.ceil(tl * Math.max(Math.abs((ax + h1 * (y + 1) + h2) / wb - ua), Math.abs((bx + h4 * (y + 1) + h5) / wb - va)))));
    var nx = Math.max(2, Math.min(4, Math.ceil(tl * Math.max(Math.abs((h0 * (x + 1) + ay + h2) / wc - ua), Math.abs((h3 * (x + 1) + by + h5) / wc - va)))));
    for (var a = 0; a < ny; a++) {
      var Y = y + (a + 0.5) / ny, y1 = h1 * Y, y4 = h4 * Y, y7 = h7 * Y;
      for (var c = 0; c < nx; c++) {
        var X = x + (c + 0.5) / nx, w = h6 * X + y7 + h8, u = (h0 * X + y1 + h2) / w, v = (h3 * X + y4 + h5) / w;
        var i = Math.floor((u - u0) * tl), j = Math.floor((v - v0) * tl); if (lap) { i = (i % tw + tw) % tw; j = (j % th + th) % th; } if (i < 0 || j < 0 || i >= tw || j >= th) continue;
        var k = (j * tw + i) * 4; r += D[k]; g += D[k + 1]; b += D[k + 2]; n++;
      }
    }
    if (!n) continue;
    rgb[e * 3] = r / n; rgb[e * 3 + 1] = g / n; rgb[e * 3 + 2] = b / n; co[e] = 1;
  }
  return { rgb: rgb, co: co };
}

// Mặt nạ: trong poly, trừ tru, trừ điểm ảnh màu cây lá / hoa (nếu m.cay) trong vùng m.cayVung (hoặc cả mặt)
// Trả về danh sách điểm ảnh của mặt. Chỉ xét khung chữ nhật quanh mặt (w × h, góc bx, by), không quét cả ảnh cho từng bậc, từng trụ
function matNa(m, W, H, goc, na) {
  // ảnh dựng 3D: mặt nạ lấy thẳng từ ảnh vùng (kênh đỏ = m.na), đã tính sẵn chỗ bị cây, cột, nhà che
  if (na && m.na) { var lo = m.na - 4, hi = m.na + 4, sn = 0, q; for (q = 0; q < na.length; q++) if (na[q] > lo && na[q] < hi) sn++; var rn = new Int32Array(sn); for (q = 0, sn = 0; q < na.length; q++) if (na[q] > lo && na[q] < hi) rn[sn++] = q; return rn; }
  var le = 8 + 4 * (m.vatKhep == null ? 4 : m.vatKhep) + 2 * (m.cayMuot || 0), x0 = W, y0 = H, x1 = 0, y1 = 0;
  m.poly.forEach(function (p) { p.forEach(function (q) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }); });
  var bx = Math.max(0, Math.floor(x0) - le), by = Math.max(0, Math.floor(y0) - le), w = Math.min(W, Math.ceil(x1) + le) - bx, h = Math.min(H, Math.ceil(y1) + le) - by; if (w <= 0 || h <= 0) return new Int32Array(0);
  var tam = function () { var k = document.createElement('canvas'); k.width = w; k.height = h; var kx = k.getContext('2d', { willReadFrequently: true }); kx.translate(-bx, -by); kx.fillStyle = '#fff'; return kx; }, x = tam();
  x.beginPath(); duongDa(x, m.poly); x.fill();
  if (m.tru) { x.globalCompositeOperation = 'destination-out'; x.beginPath(); duongDa(x, m.tru); x.fill(); x.globalCompositeOperation = 'source-over'; }
  var cayM = null;
  if (m.cay) { var kx = tam(); kx.beginPath(); duongDa(kx, m.cayVung || m.poly); kx.fill(); cayM = kx.getImageData(0, 0, w, h).data; }
  var a = x.getImageData(0, 0, w, h).data, r = new Uint8Array(w * h), i, oGoc = function (i) { var t = i % w; return ((by + (i - t) / w) * W + bx + t) * 4; };
  for (i = 0; i < w * h; i++) r[i] = a[i * 4 + 3] > 127 ? 1 : 0;
  if (m.vat) { // chừa vật có màu rõ (ghế mây, luống đất, chậu) trên nền xám: độ bão hoà ≥ m.vat, khép lỗ nhỏ rồi nới thêm
    var vm = null;
    if (m.vatVung) { var kvx = tam(); kvx.beginPath(); duongDa(kvx, m.vatVung); kvx.fill(); vm = kvx.getImageData(0, 0, w, h).data; }
    var vt = new Uint8Array(w * h);
    for (i = 0; i < w * h; i++) if (r[i] && (!vm || vm[i * 4 + 3])) { var g1 = oGoc(i), R1 = goc[g1], G1 = goc[g1 + 1], B1 = goc[g1 + 2], mx1 = Math.max(R1, G1, B1); if (mx1 && (mx1 - Math.min(R1, G1, B1)) / mx1 >= m.vat) vt[i] = 1; }
    var kh = m.vatKhep == null ? 4 : m.vatKhep;
    vt = noRong(nho(noRong(vt, w, h, kh), w, h, kh), w, h, 1);
    for (i = 0; i < w * h; i++) if (vt[i]) r[i] = 0;
    r = noRong(nho(r, w, h, 2), w, h, 2); // bỏ các đốm gạch lẻ loi kẹt giữa vật
  }
  if (cayM) {
    var la = new Uint8Array(w * h);
    for (i = 0; i < w * h; i++) if (r[i] && cayM[i * 4 + 3]) {
      var g2 = oGoc(i), R = goc[g2], G = goc[g2 + 1], B = goc[g2 + 2], mx = Math.max(R, G, B), mn = Math.min(R, G, B), bh = mx ? (mx - mn) / mx : 0;
      if (bh < (m.cay === true ? 0.25 : m.cay) || mx < 25) continue;
      var d = mx - mn, hue = mx === R ? 60 * (((G - B) / d) % 6) : mx === G ? 60 * ((B - R) / d + 2) : 60 * ((R - G) / d + 4); if (hue < 0) hue += 360;
      if ((hue >= 55 && hue <= 170) || (m.hoa !== false && (hue >= 300 || hue <= 12) && bh > 0.45)) la[i] = 1; // lá xanh, hoa đỏ hồng; bỏ trời xanh và quầng đèn vàng cam
    }
    // m.cayMuot: khép lỗ thủng giữa lá và bỏ đốm lẻ, mép lá đỡ vuông vức do ảnh nén
    if (m.cayMuot) { la = nho(noRong(la, w, h, m.cayMuot), w, h, m.cayMuot); la = noRong(nho(la, w, h, 1), w, h, 1); }
    // nới 2px quanh lá cho khỏi viền
    for (var y = 0; y < h; y++) for (var xx = 0; xx < w; xx++) { var p = y * w + xx; if (!r[p]) continue; for (var dy = -2; dy <= 2 && r[p]; dy++) for (var dx = -2; dx <= 2; dx++) { var yy = y + dy, x2 = xx + dx; if (yy >= 0 && yy < h && x2 >= 0 && x2 < w && la[yy * w + x2]) { r[p] = 0; break; } } }
  }
  var n = 0, e = 0; for (i = 0; i < r.length; i++) n += r[i]; var idx = new Int32Array(n); for (i = 0; i < r.length; i++) if (r[i]) idx[e++] = oGoc(i) >> 2; return idx;
}

// nới (noRong) / co (nho) mặt nạ 0-1 theo ô vuông bán kính k, tách hai chiều cho nhanh
function loc1(a, W, H, k, lon) {
  var t = new Uint8Array(W * H), o = new Uint8Array(W * H), x, y, d, v;
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) { v = lon ? 0 : 1; for (d = -k; d <= k; d++) { var xx = x + d; if (xx < 0 || xx >= W) continue; var q = a[y * W + xx]; if (lon ? q : !q) { v = lon ? 1 : 0; break; } } t[y * W + x] = v; }
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) { v = lon ? 0 : 1; for (d = -k; d <= k; d++) { var yy = y + d; if (yy < 0 || yy >= H) continue; var q2 = t[yy * W + x]; if (lon ? q2 : !q2) { v = lon ? 1 : 0; break; } } o[y * W + x] = v; }
  return o;
}
function noRong(a, W, H, k) { return k ? loc1(a, W, H, k, 1) : a; }
function nho(a, W, H, k) { return k ? loc1(a, W, H, k, 0) : a; }

/* ---------- ánh sáng: giữ sáng tối của ảnh gốc ---------- */
function bongSang(anhGoc, W, H, k, rMax, rMo) {
  // Độ sáng ảnh gốc ở lưới thô k px: lấy sáng nhất trong bán kính rMax ô (xoá vân, ron, khung gạch tối của ảnh cũ) rồi làm mờ rMo ô.
  // Giữ lại nắng, bóng cây, đèn hắt; bỏ hoa văn gạch cũ.
  var w = Math.ceil(W / k), h = Math.ceil(H / k), c = document.createElement('canvas'); c.width = w; c.height = h;
  var x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(anhGoc, 0, 0, w, h);
  var d = x.getImageData(0, 0, w, h), D = d.data, L = new Float32Array(w * h), T = new Float32Array(w * h), i, j, a, b;
  for (i = 0; i < w * h; i++) L[i] = luma(D, i * 4);
  var loc = function (S, Dd, r, lay) {
    for (j = 0; j < h; j++) for (i = 0; i < w; i++) { var v = lay ? -1 : 0, n = 0; for (b = Math.max(0, j - r); b <= Math.min(h - 1, j + r); b++) for (a = Math.max(0, i - r); a <= Math.min(w - 1, i + r); a++) { var t = S[b * w + a]; if (lay) { if (t > v) v = t; } else { v += t; n++; } } Dd[j * w + i] = lay ? v : v / n; }
  };
  if (rMax) { loc(L, T, rMax, 1); var t = L; L = T; T = t; }
  if (rMo) { loc(L, T, rMo, 0); L = T; }
  for (i = 0; i < w * h; i++) { D[i * 4] = D[i * 4 + 1] = D[i * 4 + 2] = Math.max(0, Math.min(255, L[i])); D[i * 4 + 3] = 255; }
  x.putImageData(d, 0, 0);
  var to = document.createElement('canvas'); to.width = W; to.height = H; var y = to.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(c, 0, 0, W, H);
  return y.getImageData(0, 0, W, H).data;
}
function luma(d, i) { return 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; }

// Phần chỉ phụ thuộc ảnh (mặt nạ, sáng tối) tính một lần cho mỗi ảnh nhà; lớp gạch của từng mặt nhớ theo mã gạch,
// nên đổi gạch một vùng chỉ lát lại mặt có vùng đó.
var GAN = [];
function* chuanBi(canh, goc) {
  // chỉ nhớ 4 nhà xem gần nhất cho đỡ tốn bộ nhớ điện thoại
  GAN = [canh].concat(GAN.filter(function (c) { return c !== canh; }));
  GAN.splice(4).forEach(function (c) { delete c._cb; delete c._ngA; c.mat.forEach(function (m) { delete m._cb; delete m._lop; }); });
  if (canh._cb) return canh._cb;
  var W = canh.w, H = canh.h, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(goc, 0, 0, W, H);
  var anh = x.getImageData(0, 0, W, H), gd = anh.data, moKho = {};
  var mo = function (m) { var a = m.sang || [6, 3, 2], k = a.join(); return moKho[k] || (moKho[k] = bongSang(goc, W, H, a[0], a[1], a[2])); };
  for (var im = 0; im < canh.mat.length; im++) { var m = canh.mat[im]; if (m._cb) continue; yield; motMat(m); }
  return (canh._cb = { anh: anh });
  function motMat(m) {
    var idx = matNa(m, W, H, gd, canh._na), n = idx.length, e;
    // m.sang = [ô px, bán kính lấy sáng nhất, bán kính làm mờ]: bán kính lớn hơn hoa văn gạch cũ thì hoa văn biến mất
    var M = mo(m), lu = new Float32Array(n), mau = [];
    for (e = 0; e < n; e++) { lu[e] = luma(M, idx[e] * 4); if (e % 7 === 0) mau.push(lu[e]); }
    mau.sort(function (p, q) { return p - q; }); var chuan = mau[Math.floor(mau.length * (m.that ? 0.82 : 0.6))] || 128;
    var s = new Float32Array(n), ph = new Float32Array(n);
    for (e = 0; e < n; e++) {
      s[e] = Math.max(0.3, Math.min(1.6, Math.pow(lu[e] / chuan, m.tuongPhan || 0.9))) * (m.dam || 1); // m.dam: cổ bậc quay mặt đứng nên tối hơn mặt sảnh
      if (m.phanChieu) ph[e] = Math.max(0, luma(gd, idx[e] * 4) - lu[e] - 12) * m.phanChieu; // chỉ vệt phản chiếu sáng hơn hẳn nền (đèn, cửa kính)
    }
    // m.bong: bóng đổ mềm của vật đã chừa (ghế, chậu) vì lớp sáng tối đã lọc mất: [tâm x, tâm y, bán kính x, bán kính y, độ đậm]
    (m.bong || []).forEach(function (b) {
      for (e = 0; e < n; e++) { var p = idx[e], px = p % W, py = (p - px) / W, dx = (px - b[0]) / b[2], dy = (py - b[1]) / b[3], d = dx * dx + dy * dy; if (d < 1) s[e] *= 1 - b[4] * (1 - d) * (1 - d); }
    });
    if (m.that && laSan(m) && canh.id !== 'm15') var sm = nangSan(m, goc, W, H, idx, s, ph);
    m._cb = { idx: idx, s: s, ph: ph, sm: sm };
  }
}

// Nền sân nhà mẫu: giữ đúng vệt nắng, bóng cây của ảnh chụp (không lọc phẳng). Hoa văn gạch cũ (khung viền, ô giữa) sáng tối khác nhau
// nên mỗi mảng chia cho mức sáng riêng của nó, rồi mới nhân vào gạch mới.
function nangSan(m, goc, W, H, idx, s, ph) {
  var M = bongSang(goc, W, H, 4, 0, 1), c = document.createElement('canvas'), x, v, e, n = idx.length, nh = new Uint8Array(n), mau = []; c.width = W; c.height = H; x = c.getContext('2d', { willReadFrequently: true });
  (m.phu || []).forEach(function (p, i) { x.fillStyle = 'rgb(' + (i + 1) * 40 + ',0,0)'; x.beginPath(); duongDa(x, p.pl.map(function (d) { return d.map(function (q) { return ap(m.H, q[0], q[1]); }); })); x.fill('evenodd'); });
  v = x.getImageData(0, 0, W, H).data;
  for (e = 0; e < n; e++) nh[e] = Math.round(v[idx[e] * 4] / 40);
  for (e = 0; e < n; e++) if (!nh[e] && e % 5 === 0) mau.push(M[idx[e] * 4]);
  mau.sort(function (p, q) { return p - q; });
  // mảng 0 lấy chỗ nắng nhất làm chuẩn; mảng khác lấy theo tỉ lệ sáng hai bên đường ranh, nên nắng và bóng đi qua ranh không bị gãy
  var D = Math.max(4, Math.round(W / 160)), vt = new Int32Array(W * H), chuan = [Math.max(40, mau[Math.floor(mau.length * 0.93)] || 200)], cap = {}, gan = new Uint8Array(n), buoc = [2 * D, 2 * D * W], i, j, k, f;
  for (e = 0; e < n; e++) vt[idx[e]] = e + 1;
  for (e = 0; e < n; e++) for (k = 0; k < 2; k++) {
    i = idx[e]; if (!k && i % W + 2 * D >= W) continue; j = i + buoc[k]; if (j >= W * H || !(f = vt[j])) continue; f--; if (nh[e] === nh[f]) continue;
    var ta = nh[e] + '-' + nh[f], g = Math.log((M[i * 4] + 1) / (M[j * 4] + 1)), o = cap[ta] = cap[ta] || [0, 0]; o[0] += g; o[1]++;
    for (var q = 0, b = k ? W : 1; q <= 2 * D; q++) { var l = vt[i + q * b]; if (l) gan[l - 1] = 1; }
  }
  for (k = 0; k < 6; k++) Object.keys(cap).forEach(function (t) { var u = t.split('-'), c = cap[t], r = Math.exp(c[0] / c[1]); if (c[1] < 30) return; if (chuan[u[0]] && !chuan[u[1]]) chuan[u[1]] = chuan[u[0]] / r; else if (chuan[u[1]] && !chuan[u[0]]) chuan[u[0]] = chuan[u[1]] * r; });
  // sát ranh thì lấy trung bình của phần nền sạch hai bên, không để hằn khung gạch cũ
  var T = new Float32Array(W * H), N = new Float32Array(W * H);
  for (e = 0; e < n; e++) { x = M[idx[e] * 4] / (chuan[nh[e]] || chuan[0]); s[e] = x; if (!gan[e]) { T[idx[e]] = x; N[idx[e]] = 1; } }
  congHop(T, 3 * D, W, H); congHop(N, 3 * D, W, H);
  for (e = 0; e < n; e++) { if (gan[e] && N[idx[e]] > 1) s[e] = T[idx[e]] / N[idx[e]]; s[e] = Math.max(0.42, Math.min(1.1, Math.pow(Math.max(0, s[e]), 0.85) * 1.05)); ph[e] = 0; }
  if (!(m.phu || []).length && !m.caro) return;
  // khách chọn kiểu lát khác ảnh mẫu: dùng bản nắng lọc êm, khung viền và ô giữa của gạch cũ không còn hằn lên
  var sm = new Float32Array(n), R = Math.round(W / 38); T.fill(0); N.fill(0); for (e = 0; e < n; e++) { T[idx[e]] = s[e]; N[idx[e]] = 1; }
  for (k = 0; k < 2; k++) { congHop(T, R, W, H); congHop(N, R, W, H); } for (e = 0; e < n; e++) sm[e] = T[idx[e]] / Math.max(1, N[idx[e]]); return sm;
}
// Cộng dồn theo ô vuông cạnh 2R + 1, ngang rồi dọc
function congHop(A, R, W, H) {
  [1, W].forEach(function (b) {
    var dai = b === 1 ? W : H, hang = b === 1 ? H : W, kia = b === 1 ? W : 1, tam = new Float32Array(dai);
    for (var h = 0; h < hang; h++) { var tg = 0, d = h * kia, z; for (z = 0; z < dai; z++) tam[z] = A[d + z * b]; for (z = 0; z < R && z < dai; z++) tg += tam[z]; for (z = 0; z < dai; z++) { if (z + R < dai) tg += tam[z + R]; if (z - R - 1 >= 0) tg -= tam[z - R - 1]; A[d + z * b] = tg; } }
  });
}

// Phối ngói: canh.ngoi = ảnh mặt nạ mái (trắng = ngói). Giữ nguyên bóng nắng và sóng ngói của ảnh gốc, chỉ thay màu men theo mã màu hex
function toNgoi(canh, goc, O, hex) {
  var W = canh.w, H = canh.h, n = canh._ngoi, i, q, l = canh._ngL, li = new Float32Array(256); for (i = 0; i < 256; i++) li[i] = Math.pow(i / 255, 2.2);
  if (!l) { l = canh._ngL = new Float32Array(W * H); var d = []; for (i = 0; i < W * H; i++) { q = i * 4; if (!n[q]) continue; l[i] = li[goc[q]] * 0.2126 + li[goc[q + 1]] * 0.7152 + li[goc[q + 2]] * 0.0722; if (n[q] > 230) d.push(l[i]); } d.sort(function (a, b) { return a - b; }); canh._ngM = Math.max(d[Math.floor(d.length * 0.8)] || 0.2, canh.ngoiM || 0); } // chuẩn sáng là phần mái có nắng: màu ngói ngoài nắng bằng đúng màu viên thật, chỗ bóng thì tối hơn (Yến 26/12/2026)
  var c = [1, 3, 5].map(function (k) { return li[parseInt(hex.substr(k, 2), 16)]; }), y = (c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722) * 1.1, tb = (c[0] + c[1] + c[2]) / 3, g = 1.1 - 0.35 * Math.max(0, Math.min(1, (tb - 0.3) / 0.4));
  for (i = 0; i < W * H; i++) { q = i * 4; if (!n[q]) continue; var a = n[q] / 255, s = Math.pow(Math.min(4, l[i] / canh._ngM), 0.9); s = s / (1 + y * 0.55 * s) * (1 + y * 0.35);
    for (var k = 0; k < 3; k++) O[q + k] = 255 * Math.pow(Math.min(1, li[goc[q + k]] * (1 - a) + (c[k] * s * g + 0.012 * s) * a), 1 / 2.2); }
}

// canh: { anh, w, h, mat: [...] }, chon: { vung: gach }, kieu: kiểu lát nền sân (KIEU), bỏ trống = như ảnh gốc
// con(): còn cần hình này không; khách đã bấm sang mã hay nhà khác thì thôi, trả về null
function ve(cv, canh, chon, kieu, ngoi, phang, con) {
  // ngói phẳng ALPHA: canh.ngoiA = [ảnh mái phẳng, mặt nạ, ô x0,y0,x1,y1 theo phần của ảnh]
  if (ngoi && phang && canh.ngoiA && !canh._ngA) return Promise.all([taiAnh(canh.ngoiA[0]), taiAnh(canh.ngoiA[1])]).then(function (r) {
    if (!r[0] || !r[1]) return ve(cv, canh, chon, kieu, ngoi, false, con);
    var W = canh.w, H = canh.h, o = canh.ngoiA[2], lay = function (im) { var c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d'); x.drawImage(im, o[0] * W, o[1] * H, (o[2] - o[0]) * W, (o[3] - o[1]) * H); return x.getImageData(0, 0, W, H).data; };
    canh._ngA = { w: W, h: H, a: lay(r[0]), _ngoi: lay(r[1]) }; return ve(cv, canh, chon, kieu, ngoi, phang, con);
  });
  if (ngoi && canh.ngoi && !canh._ngoi) return taiAnh(canh.ngoi).then(function (i) { if (!i) throw new Error('ngoi'); var c = document.createElement('canvas'); c.width = canh.w; c.height = canh.h; var x = c.getContext('2d'); x.drawImage(i, 0, 0, canh.w, canh.h); canh._ngoi = x.getImageData(0, 0, canh.w, canh.h).data; return ve(cv, canh, chon, kieu, ngoi, phang, con); });
  chuan(canh); var W = canh.w, H = canh.h, vungDung = {};
  vungCua(canh, kieu).forEach(function (v) { vungDung[v] = 1; });
  var vs = Object.keys(vungDung);
  // ảnh nhà về trước thì tính mặt nạ, sáng tối luôn trong lúc chờ ảnh mặt gạch
  var nha = Promise.all([taiAnh(canh.anh), canh.na && !canh._na ? taiAnh(canh.na) : null, canh.sang && !canh._sg ? taiAnh(canh.sang) : null]).then(function (r) {
    var rn = r[1], rs = r[2]; if (rs) { var cs = document.createElement('canvas'); cs.width = W; cs.height = H; var xs = cs.getContext('2d'); xs.drawImage(rs, 0, 0, W, H); canh._sg = xs.getImageData(0, 0, W, H).data; }
    if (rn) { var cn = document.createElement('canvas'); cn.width = W; cn.height = H; var xn = cn.getContext('2d'); xn.imageSmoothingEnabled = false; xn.drawImage(rn, 0, 0, W, H); var dn = xn.getImageData(0, 0, W, H).data; canh._na = new Int16Array(W * H); for (var kn = 0; kn < W * H; kn++) canh._na[kn] = dn[kn * 4 + 3] > 127 ? dn[kn * 4] : -99; } // chỉ cần số vùng (kênh đỏ)
    return xepHang(function () { return chuanBi(canh, r[0]); }, con).then(function () { return r[0]; });
  });
  return Promise.all([nha].concat(vs.map(function (v) { return chon[v] ? taiGach(chon[v]) : Promise.resolve([]); }))).then(function (r) {
    var anhVung = {}; vs.forEach(function (v, i) { anhVung[v] = r[i + 1]; });
    return xepHang(function () { return veDan(cv, canh, chon, kieu, ngoi, phang, r[0], anhVung); }, con);
  });
}
// g: hàm làm dần; yield trống là nhường màn hình, yield một promise là chờ kết quả của nó.
// Lát từng mặt một, nhường màn hình giữa chừng (chayDan), nên lúc đổi nhà, đổi gạch vẫn cuộn, bấm được. Mỗi lúc chỉ lát một hình vì các hình dùng chung phần nhớ sẵn của nhà
var HANG = Promise.resolve();
// Phần chiếu gạch vào ảnh (chieu) giao cho luồng riêng của máy, chạy song song với phần lát. Máy không cho mở luồng riêng thì trả null, veDan tự làm
var THO = null, VIEC = {}, soViec = 0;
function giaoChieu(T, idx, W) {
  if (THO === false || !window.Worker) return null;
  try {
    if (!THO) {
      var u = URL.createObjectURL(new Blob([chieu.toString() + ';onmessage=function(e){var d=e.data,g=chieu(d.T,d.idx,d.W),r;do r=g.next();while(!r.done);postMessage({so:d.so,l:r.value},[r.value.rgb.buffer,r.value.co.buffer]);}'], { type: 'text/javascript' }));
      THO = new Worker(u); URL.revokeObjectURL(u);
      THO.onmessage = function (e) { var f = VIEC[e.data.so]; delete VIEC[e.data.so]; if (f) f(e.data.l); };
      THO.onerror = function () { THO = false; Object.keys(VIEC).forEach(function (k) { VIEC[k](null); }); VIEC = {}; };
    }
    var so = ++soViec, p = new Promise(function (ok) { VIEC[so] = ok; }); THO.postMessage({ so: so, T: T, idx: idx, W: W }, [T.d.buffer]); return p;
  } catch (e) { THO = false; return null; }
}
function xepHang(tao, con) { var p = HANG.then(function () { return !con || con() ? chayDan(tao(), con) : null; }); HANG = p.catch(function () {}); return p; }
function chayDan(g, con) {
  return new Promise(function (ok, loi) {
    var nhan, k = new MessageChannel(), chay = function () {
      try { var t = performance.now(), r; do { r = con && !con() ? { done: true, value: null } : g.next(nhan); nhan = undefined; } while (!r.done && !r.value && performance.now() - t < 12); } catch (e) { k.port1.close(); return loi(e); }
      if (r.done) { k.port1.close(); ok(r.value); } else if (r.value) r.value.then(function (v) { nhan = v; chay(); }); else k.port2.postMessage(0);
    }; k.port1.onmessage = chay; chay();
  });
}
// Nhận mặt đã chiếu xong từ luồng riêng; luồng hỏng thì lát lại mặt đó tại chỗ
function* nhanLop(cho) { var c = cho.shift(), l = yield c.giao; if (!l) l = yield* c.lai(); c.m._lop = { k: c.k, l: l }; }
function* veDan(cv, canh, chon, kieu, ngoi, phang, goc0, anhVung) {
    var W = canh.w, H = canh.h;
    var cb = yield* chuanBi(canh, goc0), out = new ImageData(new Uint8ClampedArray(cb.anh.data), W, H), O = out.data;
    // phu: độ phủ gạch 0..1 ở mép (trung bình 3×3 của vùng được lát), để mép nền sát chậu cây, cột không bị răng cưa
    var co = new Uint8Array(W * H), sg = canh._sg; canh.mat.forEach(function (m, j) { if (chon[m.vung]) for (var i = 0, a = m._cb.idx; i < a.length; i++) co[a[i]] = j + 1; });
    // lát lại những mặt đổi gạch; luồng riêng giữ tối đa 2 mặt cho đỡ tốn bộ nhớ
    var cho = [], khoaMat = function (m) { var k = kieuMat(m, kieu); return k + '|' + [m.vung, m.caro, 'dam'].concat((m.phu || []).map(function (p) { return p.vung; })).map(function (v) { return v && chon[v] ? chon[v].ma : ''; }).join('|'); };
    for (var iL = 0; iL < canh.mat.length; iL++) {
      var mL = canh.mat[iL], khoa = khoaMat(mL); if (!chon[mL.vung] || mL._lop && mL._lop.k === khoa) continue; yield;
      var T = veMat(mL, chon, anhVung, kieuMat(mL, kieu)), giao = giaoChieu(T, mL._cb.idx, W);
      if (giao) { cho.push({ m: mL, k: khoa, giao: giao, lai: chieuLai.bind(null, mL) }); if (cho.length > 2) yield* nhanLop(cho); } else mL._lop = { k: khoa, l: T.d.length ? yield* chieu(T, mL._cb.idx, W) : yield* chieuLai(mL) };
    }
    while (cho.length) yield* nhanLop(cho);
    function chieuLai(m) { return chieu(veMat(m, chon, anhVung, kieuMat(m, kieu)), m._cb.idx, W); }
    for (var im = 0; im < canh.mat.length; im++) {
      var m = canh.mat[im]; if (!chon[m.vung]) continue; yield;
      var k = kieuMat(m, kieu);
      var l = m._lop.l, idx = m._cb.idx, s = k !== 'goc' && m._cb.sm || m._cb.s, ph = m._cb.ph;
      for (var e = 0; e < idx.length; e++) {
        if (!l.co[e]) continue; var p = idx[e], q = p * 4, k = s[e], f = ph[e], R, G, B, px = p % W;
        // canh.cong: ảnh nền đã tách sẵn phần không phải gạch (cây che, phản chiếu trên mặt bóng); mép mềm nằm trong hai lớp nên chỉ nhân rồi cộng (Yến 27/12/2026)
        if (canh.cong) { R = O[q] + l.rgb[e * 3] * sg[q] / 128; G = O[q + 1] + l.rgb[e * 3 + 1] * sg[q + 1] / 128; B = O[q + 2] + l.rgb[e * 3 + 2] * sg[q + 2] / 128; }
        else if (sg) { R = l.rgb[e * 3] * sg[q] / 128; G = l.rgb[e * 3 + 1] * sg[q + 1] / 128; B = l.rgb[e * 3 + 2] * sg[q + 2] / 128; } else { R = l.rgb[e * 3] * k + f; G = l.rgb[e * 3 + 1] * k + f; B = l.rgb[e * 3 + 2] * k + f; }
        // chỗ nắng gắt: nén dần từ 214 thay vì cháy trắng, gạch sáng màu vẫn còn vân
        var mx = Math.max(R, G, B); if (mx > 214) { var z = (214 + 40 * (1 - Math.exp((214 - mx) / 46))) / mx; R *= z; G *= z; B *= z; }
        if (!canh.cong && px > 0 && px < W - 1 && p >= W && p < W * (H - 1)) { var t = !!co[p - W - 1] + !!co[p - W] + !!co[p - W + 1] + !!co[p - 1] + !!co[p + 1] + !!co[p + W - 1] + !!co[p + W] + !!co[p + W + 1]; if (t < 8) { t = 0.35 + 0.65 * t / 8; R = O[q] + (R - O[q]) * t; G = O[q + 1] + (G - O[q + 1]) * t; B = O[q + 2] + (B - O[q + 2]) * t; } }
        O[q] = R; O[q + 1] = G; O[q + 2] = B;
      }
    }
    yield;
    // đường giáp hai mặt gạch (thảm với nền, bậc với nền): trộn 3×3 cho khỏi bậc thang
    var gi = [], x, y; if (!canh.cong) for (y = 1; y < H - 1; y++) for (x = 1; x < W - 1; x++) { var p = y * W + x, a = co[p]; if (a && ((co[p + 1] && co[p + 1] !== a) || (co[p - 1] && co[p - 1] !== a) || (co[p + W] && co[p + W] !== a) || (co[p - W] && co[p - W] !== a))) gi.push(p); }
    var tb = new Uint8ClampedArray(gi.length * 3); gi.forEach(function (p, i) { for (var c = 0; c < 3; c++) { var q = p * 4 + c, w = W * 4; tb[i * 3 + c] = (O[q] * 4 + 2 * (O[q - 4] + O[q + 4] + O[q - w] + O[q + w]) + O[q - w - 4] + O[q - w + 4] + O[q + w - 4] + O[q + w + 4]) / 16; } });
    gi.forEach(function (p, i) { O[p * 4] = tb[i * 3]; O[p * 4 + 1] = tb[i * 3 + 1]; O[p * 4 + 2] = tb[i * 3 + 2]; });
    var nA = ngoi && phang && canh._ngA; if (nA) { // đè mái phẳng lên ảnh rồi mới nhuộm men
      if (!nA.goc) { nA.goc = new Uint8ClampedArray(cb.anh.data); for (var iA = 0, a4 = nA.a, g4 = nA.goc; iA < a4.length; iA += 4) { var t4 = a4[iA + 3] / 255; if (t4) for (var c4 = 0; c4 < 3; c4++) g4[iA + c4] = g4[iA + c4] * (1 - t4) + a4[iA + c4] * t4; } }
      for (var iB = 0; iB < O.length; iB += 4) { var t5 = nA.a[iB + 3] / 255; if (t5) for (var c5 = 0; c5 < 3; c5++) O[iB + c5] = O[iB + c5] * (1 - t5) + nA.a[iB + c5] * t5; }
      toNgoi(nA, nA.goc, O, ngoi);
    } else if (ngoi && canh._ngoi) toNgoi(canh, cb.anh.data, O, ngoi);
    cv.width = W; cv.height = H; cv.getContext('2d').putImageData(out, 0, 0);
    return cv;
}

// Diện tích (m²) từng vùng trên ảnh: chiếu ngược đa giác về mặt phẳng thật
function dienTichVung(canh, kieu) {
  var r = {}; chuan(canh);
  canh.mat.forEach(function (m) {
    var hn = m.Hn, k = kieuMat(m, kieu);
    var ve = function (p) { return p.map(function (q) { return ap(hn, q[0], q[1]); }); };
    var tong = m.poly.reduce(function (s, p) { return s + dienTich(ve(p)); }, 0) - (m.tru || []).reduce(function (s, p) { return s + dienTich(ve(p)); }, 0);
    if (m.dt) tong = m.dt * 1e6; // nền lát kín tới chân trời của vòng 360°: ghi sẵn diện tích sân ước chừng (m²)
    var phu = 0;
    if (k === 'goc') (m.phu || []).forEach(function (p) { var a = 0; p.pl.forEach(function (q, i) { a += (i ? -1 : 1) * dienTich(q); }); r[p.vung] = (r[p.vung] || 0) + a / 1e6; phu += a / 1e6; });
    var con = tong / 1e6 - phu, vd = hai(k) ? 'dam' : k === 'goc' ? m.caro : null;
    if (vd) { var t = tyLeDam(m, k); r[vd] = (r[vd] || 0) + con * t; con *= 1 - t; }
    r[m.vung] = (r[m.vung] || 0) + con;
  });
  Object.keys(canh.dt360 || {}).forEach(function (k) { r[k] = (r[k] || 0) + canh.dt360[k]; }); // vùng chỉ thấy trong 360°: diện tích đo sẵn (m²)
  Object.keys(r).forEach(function (k) { r[k] = Math.max(0, Math.round(r[k] * 10) / 10); });
  return r;
}

window.MatTien = { kemMat: kemMat, toNgoi: toNgoi, chuan: chuan, ve: ve, ve360: ve360, dienTichVung: dienTichVung, vungCua: vungCua, matSan: matSan, KIEU: KIEU, H4: H4, ap: ap };
})();
