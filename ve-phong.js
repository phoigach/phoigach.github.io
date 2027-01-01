// Gạch được lát theo mm thật lên từng mặt (canvas 2D) rồi chiếu vào phòng theo phối cảnh. Không cần card đồ hoạ.
// Đơn vị: phòng tính bằng mét, mặt lát tính bằng mm. Gốc (0,0,0) = góc trái, sát tường trong, mặt sàn.
(function () {
'use strict';

/* ================= 1. LÁT GẠCH LÊN MỘT MẶT ================= */
// Điện thoại: mặt lát và số mẫu lấy mẫu nhỏ hơn để vẽ nhanh
var NHE = (self.matchMedia && matchMedia('(pointer: coarse)').matches) || (self.innerWidth || 1200) < 1000;
var KT_MAT = NHE ? 1024 : 2048, MAU_TOI_DA = NHE ? 4 : 8;
var khoAnh = {}, dangCho = {}, lanTai = 0;
// sau: tải sẵn phía sau, xếp sau những ảnh khách đang chờ xem
var dangGap = 0;
function taiAnh(url, sau) {
  sau = sau === true;
  if (!khoAnh[url]) khoAnh[url] = new Promise(function (ok) {
    var i = new Image(), xong = function () { delete dangCho[url]; if (!sau) dangGap--; }; i.crossOrigin = 'anonymous'; dangCho[url] = function (a) { if (dangCho[url]) xong(); ok(a); }; if (sau) i.fetchPriority = 'low'; else dangGap++;
    i.onload = function () { if (dangCho[url]) xong(); ok(i); };
    i.onerror = function () { if (dangCho[url]) xong(); delete khoAnh[url]; ok(null); };
    i.src = url;
  });
  return khoAnh[url];
}
// Mạng đứng giữa chừng: xin lại những ảnh còn chờ (thêm ?l= để trình duyệt không nối vào lượt đang đứng), lượt nào về trước thì dùng
function taiLai() {
  lanTai++; Object.keys(dangCho).forEach(function (url) { var ok = dangCho[url], i = new Image(); i.crossOrigin = 'anonymous'; i.onload = function () { ok(i); }; i.src = url + (url.indexOf('?') < 0 ? '?l=' : '&l=') + lanTai; });
}
// Còn ảnh khách đang chờ xem (phòng, mặt gạch vừa chọn, nhà mẫu, 360°) thì việc tải sẵn phía sau phải nhường mạng: gọi f khi đã rảnh
var MAN_KHAC = []; // các màn khác (mat-tien.js, xem-360.js) góp hàm trả về true khi đang chờ ảnh
function khiRanh(f) { (function cho() { if (dangGap > 0 || MAN_KHAC.some(function (h) { return h(); })) setTimeout(cho, 200); else f(); })(); }
// Ảnh nhỏ của mặt gạch (anh-gach/nho/, cùng tên tệp) cho danh sách và ô gạch nhỏ, nhẹ hơn ảnh dùng để lát 4 đến 10 lần. Mã nào cũng phải có, kiem-tra/du-lieu.js kiểm
function anhNho(g) { return g.nho || String(g.anh && g.anh[0] || '').replace(/^anh-gach\/(?!nho\/)/, 'anh-gach/nho/'); }
function taiGach(g, sau) { return Promise.all(g.anh.map(function (u) { return taiAnh(u, sau); })).then(function (a) { return a.filter(Boolean); }); }
// Ảnh nét (anh-gach-hd/, cùng tên tệp) chỉ tải khi xem 360° cần soi kỹ. g.hd: mỗi ký tự ứng với một face, 1 là có ảnh nét; face nào chưa có thì dùng ảnh thường
function taiNet(g) {
  // Trong 360° ưu tiên ảnh HD cùng tên/mã ở anh-gach-hd; nếu chưa có thì tự fallback ảnh thường.
  // Không phụ thuộc cờ g.hd cũ: thư mục HD có thể đã được bổ sung sau khi khai báo mã gạch.
  return Promise.all(g.anh.map(function (u, i) {
    var hd = g.net ? g.net[i] : u.replace('anh-gach/', 'anh-gach-hd/'); // g.net: ảnh nét của gạch tự chụp (gach-rieng.js)
    return taiAnh(hd).then(function (im) { delete khoAnh[hd]; return im || taiAnh(u); });
  })).then(function (a) { return a.filter(Boolean); });
}

var RON = { trang: [236, 234, 228], xam: [155, 155, 152], den: [59, 59, 59] }, RON_MM = 2;
// Ron "cùng màu": mảnh, cùng tông và hơi đậm hơn mặt gạch, nhìn xa vẫn vừa đủ thấy từng viên.
// pha < 1: ron vẽ rộng hơn thật (mặt lát thu nhỏ) thì trộn bớt với màu gạch để nhìn vẫn mảnh.
function mauRon(g, ron, pha) {
  var k = (g.rgb[0] + g.rgb[1] + g.rgb[2]) / 3 < 90 ? 0.66 : 0.71, m = RON[ron] || g.rgb.map(function (v) { return v * k; });
  return 'rgb(' + m.map(function (v, i) { return Math.round(g.rgb[i] + (v - g.rgb[i]) * pha); }).join(',') + ')';
}
// Trộn các face của một mã như thợ lát: thứ tự xáo cố định (mở lại vẫn y vậy), viên kề ngang, kề dọc không trùng face; từ 5 face thì viên chéo cũng tránh trùng
var BANG_MAT = {}, CO_MAT = 96;
function bangMat(n) {
  if (BANG_MAT[n]) return BANG_MAT[n];
  var C = CO_MAT, t = new Uint8Array(C * C), h = 20261214 + n, i, j, k, cam, chon;
  for (i = 0; i < C; i++) for (j = 0; j < C; j++) {
    cam = []; if (j) cam.push(t[i * C + j - 1]); if (i) cam.push(t[(i - 1) * C + j]);
    if (n > 4 && i) { if (j) cam.push(t[(i - 1) * C + j - 1]); if (j < C - 1) cam.push(t[(i - 1) * C + j + 1]); }
    chon = []; for (k = 0; k < n; k++) if (cam.indexOf(k) < 0) chon.push(k);
    h = (Math.imul(h, 1664525) + 1013904223) >>> 0; t[i * C + j] = chon[Math.floor(h / 4294967296 * chon.length)];
  }
  return BANG_MAT[n] = t;
}
function matThu(i, j, n) { if (n < 2) return 0; if (n === 2) return (i + j) & 1; var C = CO_MAT; return bangMat(n)[((i + 32) % C + C) % C * C + ((j + 32) % C + C) % C]; }

// Xoay được: vân đá, xi măng, gỗ tự nhiên. Không xoay gạch hoa văn, gạch điểm (tên D3060…, D4080…), gạch giả đá nổi, giả cỏ vì có chiều hoặc có bóng in sẵn
function xoayDuoc(g) { return /^(VÂN_(ĐÁ|CÁT|MÂY|GỖ)|XI_MĂNG)/.test(g.van || '') && !/^(D\d|4040LYSON0(0[7-9]|1[01]))|ROCK|DIAMOND|PONGOUR|GREENERY|MARINA|URBAN/.test(g.ma || ''); }

// buoc: viên nằm thẳng theo mặt lát thì mép viên rơi đúng bội số của bước này, đường ron nào cũng rộng và đậm như nhau, thu nhỏ vẫn đều
function veVien(c, anh, g, x, y, w, h, i, j, r, buoc) {
  if (buoc) { var x1 = Math.round((x + w) / buoc) * buoc, y1 = Math.round((y + h) / buoc) * buoc; x = Math.round(x / buoc) * buoc; y = Math.round(y / buoc) * buoc; w = x1 - x - r; h = y1 - y - r; }
  else { x += r / 2; y += r / 2; w -= r; h -= r; }
  if (w <= 0 || h <= 0) return;
  // Bảng men cho 360°: thay vì ảnh gạch thì tô độ nghiêng riêng của từng viên và độ bóng
  if (anh.men != null) { var hv = Math.imul((i + 97) * 73856093 ^ (j + 131) * 19349663, 1664525) >>> 8; c.fillStyle = 'rgb(' + (hv & 255) + ',' + (hv >> 8 & 255) + ',' + anh.men + ')'; c.fillRect(x, y, w, h); return; }
  // ghep: bốn ảnh là bốn viên của một ô hoa văn 2 x 2, đặt đúng chỗ để hoa văn nối liền
  var im = anh[g.ghep && anh.length === 4 ? (i & 1) * 2 + (j & 1) : matThu(i, j, anh.length)];
  if (!im) { c.fillStyle = 'rgb(' + g.rgb.join(',') + ')'; c.fillRect(x, y, w, h); return; }
  var anhDung = im.naturalHeight > im.naturalWidth * 1.1, vienNgang = w > h * 1.1;
  var lech = g.rong !== g.dai && anhDung === vienNgang;
  // Mã chỉ có 1 face: xoay 180 độ xen kẽ như thợ lát, vân đỡ lặp y hệt nhau
  var nguoc = anh.length === 1 && (Math.imul((i + 97) * 73856093 ^ (j + 131) * 19349663, 1664525) >>> 12 & 1) && xoayDuoc(g);
  if (lech || nguoc) { c.save(); c.translate(x + w / 2, y + h / 2); c.rotate((lech ? Math.PI / 2 : 0) + (nguoc ? Math.PI : 0)); if (lech) c.drawImage(im, -h / 2, -w / 2, h, w); else c.drawImage(im, -w / 2, -h / 2, w, h); c.restore(); }
  else c.drawImage(im, x, y, w, h);
}

// o = {x,y,w,h} tính bằng mm trên mặt; s = px/mm; opt = {kieu, ngang, ron}
function lat(c, s, o, g, anh, opt, tuDay, ronMin) {
  var L = g.dai * s, S = g.rong * s, w = opt.ngang ? L : S, h = opt.ngang ? S : L;
  var X = o.x * s, Y = o.y * s, W = o.w * s, H = o.h * s, r = ronMin || Math.max(RON_MM * s, 1), i, j;  // ron 2 mm như thợ lát, không mỏng dưới 1 điểm ảnh; 360° luôn vẽ đúng ronMin điểm, đậm nhạt bù theo bề rộng thật
  if (opt.kieu !== 'cheo' && opt.kieu !== 'xuongca') r = Math.round(r);
  c.save(); c.beginPath(); c.rect(X, Y, W, H); c.clip();
  c.fillStyle = anh.men != null ? 'rgb(128,128,' + Math.round(anh.men * 0.55) + ')' : mauRon(g, opt.ron, ronMin ? Math.max(0.45, Math.min(1.5, RON_MM * s / r)) : Math.max(0.9, Math.min(1, RON_MM * s / r))); c.fillRect(X, Y, W, H);
  if (opt.kieu === 'cheo' || opt.kieu === 'xuongca') {
    c.translate(X + W / 2, Y + H / 2); c.rotate(Math.PI / 4);
    var R = Math.hypot(W, H) / 2 + L;
    if (opt.kieu === 'cheo') {
      for (i = Math.floor(-R / h); i * h < R; i++) for (j = Math.floor(-R / w); j * w < R; j++) veVien(c, anh, g, j * w, i * h, w, h, i, j, r);
    } else {
      // Ô lặp gồm 1 viên ngang + 1 viên dọc, hai bước lặp (S,S) và (L,-L): khít với mọi tỉ lệ dài/rộng
      var a = Math.ceil(R / S) + 1, b = Math.ceil(R / L) + 1;
      for (i = -a; i <= a; i++) for (j = -b; j <= b; j++) {
        var px = i * S + j * L, py = i * S - j * L;
        if (px > R || px < -R - 2 * L || py > R + L || py < -R - L) continue;
        veVien(c, anh, g, px, py, L, S, g.ghep ? i - j : i, g.ghep ? i + j : j, r);
        veVien(c, anh, g, px + L, py + S - L, S, L, g.ghep ? i - j : i + 1, g.ghep ? i + j + 1 : j, r);
      }
    }
  } else {
    var phan = opt.kieu === 'sole2' ? 2 : opt.kieu === 'sole3' ? 3 : 1, doc = h > w * 1.1;
    var soH = Math.ceil(H / h) + 2, soC = Math.ceil(W / w) + 2;
    for (i = -1; i < soH; i++) for (j = -1; j < soC; j++) {
      var dx = doc ? 0 : ((i + phan) % phan) * w / phan, dy = doc ? ((j + phan) % phan) * h / phan : 0;
      veVien(c, anh, g, X + j * w + dx, tuDay ? Y + H - (i + 1) * h + dy : Y + i * h + dy, w, h, g.ghep && tuDay ? i + 1 : i, j, r, ronMin || 1);
    }
  }
  c.restore();
}

/* ================= 2. CÁC PHÒNG ================= */
// vung(): trả về danh sách ô lát trên từng mặt. Mặt: san (x, z), sau (tường trong), trai, phai.
// lech = hạ khung hình xuống mà không cúi máy, nhờ vậy cạnh tường luôn thẳng đứng
function huongNhin(c, y) { return [c[0] + Math.sin(y), c[1], c[2] - Math.cos(y)]; }
// Nền và ba mặt tường của phòng tắm, nhà vệ sinh: tường dưới, viền, tường trên (mm)
function oTam(B, W, H, D) {
  var r = [{ v: 'nen', m: 'san', x: 0, y: 0, w: W, h: D }], day = 1200, cv = B.vien ? (B.vien.ngang ? B.vien.g.rong : B.vien.g.dai) : 0;
  if (B.duoi && B.duoi.g) { var hg = B.duoi.ngang ? B.duoi.g.rong : B.duoi.g.dai; day = Math.max(1, Math.round(1200 / hg)) * hg; }
  [['sau', W], ['trai', D], ['phai', D]].forEach(function (t) {
    r.push({ v: 'duoi', m: t[0], x: 0, y: H - day, w: t[1], h: day });
    if (cv) r.push({ v: 'vien', m: t[0], x: 0, y: H - day - cv, w: t[1], h: cv });
    r.push({ v: 'tren', m: t[0], x: 0, y: 0, w: t[1], h: H - day - cv });
  });
  return r;
}
var PHONG = {
  khach: {
    ten: 'Phòng khách', R: [5.6, 2.8, 5.6], cam: [2.8, 1.35, 5.4], nhin: [2.8, 1.35, 0], goc: 74, lech: 0.16, tuong: [0.93, 0.925, 0.91],
    o: function (B, cach) { var m = cach === 'marblekim' ? [[1000, 4600]] : cach === 'sangam' ? [[0, 980], [1600, 2400], [4620, 980]] : [[1600, 2400]]; return [{ v: 'nen', m: 'san', x: 0, y: 0, w: 5600, h: 5600 }].concat(m.map(function (x) { return { v: 'nhan', m: 'sau', x: x[0], y: 0, w: x[1], h: 2800 }; })); }
  },
  ngu: {
    ten: 'Phòng ngủ', R: [4.6, 2.8, 5.6], cam: [2.3, 1.4, 5.4], nhin: [2.3, 1.4, 0], goc: 74, lech: 0.16, tuong: [0.925, 0.915, 0.895],
    o: function () { return [{ v: 'nen', m: 'san', x: 0, y: 0, w: 4600, h: 5600 }, { v: 'nhan', m: 'sau', x: 0, y: 0, w: 4600, h: 2800 }]; }
  },
  bep: {
    ten: 'Phòng bếp', R: [4.2, 2.7, 3.9], cam: [2.75, 1.42, 3.75], nhin: [1.75, 1.42, 0], goc: 74, lech: 0.10, tuong: [0.95, 0.95, 0.94],
    o: function () { return [{ v: 'nen', m: 'san', x: 0, y: 0, w: 4200, h: 3900 }, { v: 'duoi', m: 'sau', x: 0, y: 0, w: 4200, h: 2700 }, { v: 'duoi', m: 'trai', x: 0, y: 0, w: 3900, h: 2700 }, { v: 'duoi', m: 'phai', x: 0, y: 0, w: 3900, h: 2700 }]; }
  },
  tam: {
    ten: 'Phòng tắm', R: [2.8, 2.6, 3.2], cam: [1.4, 1.35, 3.1], nhin: [1.4, 1.35, 0], goc: 80, lech: 0.12, tuong: [0.95, 0.95, 0.94],
    o: function (B) {
      var r = oTam(B, 2800, 2600, 3200), an = B.nhan ? 0 : 1;
      r.push({ v: 'nhan', m: 'sau', x: 1850, y: 0, w: 950, h: 2600, an: an }, { v: 'nhan', m: 'phai', x: 0, y: 0, w: 1200, h: 2600, an: an });
      return r;
    }
  },
  // Hai mẫu nhà vệ sinh, dùng chung gạch với phòng tắm. Ảnh dựng riêng cho ba góc (ma-lam-anh/nha-ve-sinh/chay.sh), máy quay đứng đúng chỗ xem 360°.
  // vach: tường không nằm trên vỏ hộp phòng [trục, vị trí, từ, đến]; guong: mặt gương trên tường trái [x, z từ, đến, y từ, đến], gạch trong gương là đúng mã đang chọn (cùng số với xem-360.js)
  vs: {
    ten: 'Nhà vệ sinh gỗ', R: [1.84, 2.6, 2.95], cam: [1.17, 1.28, 2.6], nhin: huongNhin([1.17, 1.28, 2.6], -0.52), goc: 88, lech: 0.12, tuong: [0.95, 0.95, 0.94],
    vach: [[2, 0.8, 0, 0.24], [0, 0.24, 0, 0.8]], guong: [0.15, 0.815, 2.935, 1.385, 2.27], o: function (B) { return oTam(B, 1840, 2600, 2950); }
  },
  wc: {
    ten: 'Nhà vệ sinh nhỏ', R: [1.4, 2.6, 2.2], cam: [0.84, 1.42, 1.93], nhin: huongNhin([0.84, 1.42, 1.93], -0.22), goc: 92, lech: 0.34, tuong: [0.95, 0.95, 0.94], guong: [0.034, 0.985, 1.585, 1.14, 1.96],
    o: function (B) { return oTam(B, 1400, 2600, 2200); }
  }
};
// Dải viền: phủ dải gạch đậm lên tường chính của từng phòng (dai-vien.js)
var VUNG_DAI = { khach: ['nhan'], ngu: ['nhan'], bep: ['duoi'], tam: ['duoi', 'tren'], vs: ['duoi', 'tren'], wc: ['duoi', 'tren'] };
Object.keys(PHONG).forEach(function (p) { var o0 = PHONG[p].o; PHONG[p].o = function (B, cach) { var r = o0(B, cach); return B && B.dai && window.DaiVien ? DaiVien.phu2d(r, B, PHONG[p].R[1] * 1000, VUNG_DAI[p]) : r; }; });
var TUONG_DUOI = { tam: 1, bep: 1, vs: 1, wc: 1 }; // phòng ốp tường theo hai phần dưới, trên
var MAT = ['san', 'sau', 'trai', 'phai'];
function coMat(P, m) { var R = P.R; return m === 'san' ? [R[0], R[2]] : m === 'sau' ? [R[0], R[1]] : [R[2], R[1]]; }

/* ================= 3. GHÉP GẠCH VÀO PHÒNG ================= */
// Nội thất, bóng đổ, phản chiếu đã dựng sẵn thành ảnh (thư mục phong/).
// App chỉ chiếu mặt gạch theo phối cảnh rồi nhân ánh sáng, nên chạy nhanh cả trên điện thoại yếu.
var GOC = { trai: -0.3, giua: 0, phai: 0.3 }, TEN_GOC = ['trai', 'giua', 'phai'];
function mayQuay(P, y) {
  var c = P.cam, n = P.nhin, dx = n[0] - c[0], dy = n[1] - c[1], dz = n[2] - c[2], cs = Math.cos(y), sn = Math.sin(y);
  var fx = dx * cs - dz * sn, fz = dx * sn + dz * cs, l = Math.hypot(fx, dy, fz), f = [fx / l, dy / l, fz / l];
  var rl = Math.hypot(f[2], f[0]), r = [-f[2] / rl, 0, f[0] / rl];
  return { c: c, r: r, u: [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]], f: f, F: 1 / Math.tan(P.goc * Math.PI / 360), R: P.R, le: P.lech };
}
function BoVe(cv) { this.cv = cv; this.phong = 'khach'; this.goc = 1; this.mat = {}; this.o = []; this.luot = 0; this.lop = null; }
// Các bản thu nhỏ dần của mặt lát, để gạch ở xa không bị răng cưa
function thuNho(c, viec, xong) {
  var r = [];
  var buoc = function (k) { return function () {
    r.push({ w: k.width, h: k.height, d: k.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, k.width, k.height).data });
    if (r.length > 6 || Math.min(k.width, k.height) < 16) return xong(r);
    var n = document.createElement('canvas'); n.width = k.width >> 1; n.height = k.height >> 1; n.getContext('2d', { willReadFrequently: true }).drawImage(k, 0, 0, n.width, n.height); viec.unshift(buoc(n));
  }; };
  viec.push(buoc(c));
}
// Phòng theo phong cách (nội thất riêng): phong/<phòng>-<phong cách>-<góc>-<lớp>.webp. Chưa có thì dùng phòng gốc.
// DOI_TEP: ảnh dựng lại thì đặt tên tệp mới, máy khách không bị dính ảnh cũ đã lưu
var TEP_MOI = { vs: 'vs4', wc: 'wc3' }; // phòng gốc dựng lại, ảnh nét gấp đôi (2400 x 1800)
var THIEU = {}, DOI_TEP = { 'khach-sangam': 'khach-sangam2', 'bep-sangam': 'bep-sangam2' };
// DO_MOI: góc có cảnh ngoài cửa sổ mới, chỉ lớp đồ đạc đổi (tệp -do2), ánh sáng và phản chiếu dùng lại để khách khỏi tải thêm
var DO_MOI = { 'bep-heritage-giua': 1, 'bep-heritage-trai': 1, 'bep-indochine-giua': 1, 'bep-indochine-trai': 1, 'bep-luxury-giua': 1, 'bep-luxury-trai': 1, 'bep-marblekim-giua': 1, 'bep-marblekim-trai': 1, 'bep-modern-giua': 1, 'bep-modern-trai': 1, 'bep-scandinavian-giua': 1, 'bep-scandinavian-trai': 1, 'bep-tancodien-giua': 1, 'bep-tancodien-trai': 1, 'khach-heritage-giua': 1, 'khach-heritage-phai': 1, 'khach-indochine-giua': 1, 'khach-indochine-phai': 1, 'khach-luxury-giua': 1, 'khach-luxury-phai': 1, 'khach-marblekim-giua': 1, 'khach-marblekim-phai': 1, 'khach-modern-giua': 1, 'khach-modern-phai': 1, 'khach-scandinavian-giua': 1, 'khach-scandinavian-phai': 1, 'khach-tancodien-giua': 1, 'khach-tancodien-phai': 1, 'ngu-heritage-giua': 1, 'ngu-heritage-phai': 1, 'ngu-indochine-giua': 1, 'ngu-indochine-phai': 1, 'ngu-luxury-giua': 1, 'ngu-luxury-phai': 1, 'ngu-marblekim-giua': 1, 'ngu-marblekim-phai': 1, 'ngu-modern-giua': 1, 'ngu-modern-phai': 1, 'ngu-sangam-giua': 1, 'ngu-sangam-phai': 1, 'ngu-scandinavian-giua': 1, 'ngu-scandinavian-phai': 1, 'ngu-tancodien-giua': 1, 'ngu-tancodien-phai': 1, 'tam-sangam-giua': 1, 'tam-sangam-phai': 1, 'tam-sangam-trai': 1 };
function taiLop(ma, goc, cach, sau) {
  var lop = function (ten) { return Promise.all(['sang', 'phan', 'do'].map(function (t) { var d = ten + '-' + TEN_GOC[goc]; return taiAnh('phong/' + d + '-' + t + (t === 'do' && DO_MOI[d] ? '2' : '') + '.webp', sau); })); };
  var k = ma + '-' + cach + '-' + goc; if (!cach || THIEU[k]) return lop(TEP_MOI[ma] || ma);
  return lop(DOI_TEP[ma + '-' + cach] || ma + '-' + cach).then(function (L) { if (L[0] && L[1] && L[2]) return L; THIEU[k] = 1; return lop(TEP_MOI[ma] || ma); });
}
// Tải sẵn (và giải nén sẵn) ảnh phòng, ảnh mặt gạch mà khách có thể bấm tới
function taiTruoc(ma, goc, cach, ds) {
  return Promise.all([taiLop(ma, goc, cach, true)].concat((ds || []).map(function (g) { return taiGach(g, true); }))).then(function (A) {
    return Promise.all([].concat.apply([], A).map(function (i) { return i && i.decode ? i.decode().catch(function () {}) : 0; }));
  });
}
// Kho nhớ có giới hạn: bỏ món lâu không dùng
function Kho(n) { this.n = n; this.m = new Map(); }
Kho.prototype.lay = function (k) { var v = this.m.get(k); if (v) { this.m.delete(k); this.m.set(k, v); } return v; };
Kho.prototype.cat = function (k, v) { this.m.delete(k); this.m.set(k, v); if (this.m.size > this.n) this.m.delete(this.m.keys().next().value); return v; };
var KHO_MAT = new Kho(NHE ? 6 : 10), KHO_HINH = new Kho(NHE ? 8 : 14);
// Làm lần lượt các việc nhỏ, cứ khoảng 10 ms lại nhường cho màn hình để cuộn và bấm không bị khựng. con(): còn cần làm nữa không
function lamDan(viec, con) {
  return new Promise(function (ok, loi) {
    (function chay() {
      try { var t = performance.now(); while (viec.length && con() && performance.now() - t < 10) viec.shift()(); } catch (e) { return loi(e); }
      if (viec.length && con()) setTimeout(chay, 0); else ok(con());
    })();
  });
}
// B = { vùng: {g, kieu, ngang, ron} }. Trả về danh sách mã không tải được ảnh, hoặc false nếu có lượt mới hơn.
// Lát xong hết mới thay vào phòng, nên trong lúc chờ hình cũ vẫn còn nguyên.
BoVe.prototype.lat = function (ma, B) {
  var P = PHONG[ma], self = this, lan = ++this.luot, o = P.o(B, this.cach), ten = Object.keys(B).filter(function (v) { return B[v]; }), tuong = this.tuong;
  B = ten.reduce(function (r, v) { r[v] = B[v]; return r; }, {});
  var con = function () { return lan === self.luot; };
  return Promise.all(ten.map(function (v) { return taiGach(B[v].g); })).then(function (ds) {
    if (!con()) return false;
    var anh = {}, mat = {}, kMat = '', viec = []; ten.forEach(function (v, i) { anh[v] = ds[i]; });
    MAT.forEach(function (m) {
      // Mặt đã lát y như vậy rồi thì dùng lại, khỏi lát lại
      var tren = o.filter(function (r) { return r.m === m && B[r.v] && !r.an; }), k = [ma, m, m === 'san' && tren.length ? '' : tuong || ''].concat(tren.map(function (r) { var z = B[r.v]; return [r.x, r.y, r.w, r.h, z.g.ma, z.g.rong, z.g.dai, z.g.men, z.kieu, z.ngang, z.ron, anh[r.v].length].join(','); })).join('|');
      kMat += k + '#'; if ((mat[m] = KHO_MAT.lay(k))) return;
      var kt = coMat(P, m), s = Math.min(0.5, KT_MAT / (Math.max(kt[0], kt[1]) * 1000)), c = document.createElement('canvas');
      c.width = Math.round(kt[0] * 1000 * s); c.height = Math.round(kt[1] * 1000 * s); if (!tren.length) c.width = c.height = 4; // tường trơn một màu
      var x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
      x.fillStyle = 'rgb(' + (tuong || P.tuong).map(function (v) { return Math.round(v * 255); }).join(',') + ')'; x.fillRect(0, 0, c.width, c.height);
      tren.forEach(function (r) { viec.push(function () { lat(x, s, r, B[r.v].g, anh[r.v], B[r.v], m !== 'san'); }); });
      thuNho(c, viec, function (r) { mat[m] = KHO_MAT.cat(k, r); });
    });
    return lamDan(viec, con).then(function (duoc) { return duoc && taiLop(ma, self.goc, self.cach); }).then(function (L) {
      if (!L || !con()) return false;
      self.phong = ma; self.o = o; self.B = B; self.mat = mat; self.kMat = kMat;
      // cùng bộ ảnh phòng thì giữ nguyên, khỏi đọc lại điểm ảnh mỗi lần đổi gạch
      if (!self.lop || L.some(function (z, i) { return z !== self.lop[i]; })) self.lop = L;
      return ten.filter(function (v) { return !anh[v].length; }).map(function (v) { return B[v].g.ma; });
    });
  });
};
BoVe.prototype.xoay = function (goc) { var self = this, ma = this.phong; this.goc = goc; return taiLop(ma, goc, this.cach).then(function (L) { if (self.goc !== goc || self.phong !== ma) return false; self.lop = L; return true; }); };
function diemAnh(im, W, H) { var c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, W, H); return x.getImageData(0, 0, W, H).data; }
// Cân bằng màu: ánh sáng trong phòng chỉ giữ phần sáng tối, không được làm gạch ngả màu hay tối đi so với mẫu thật.
// Lấy trung bình ánh sáng trên phần gạch nhìn thấy của sàn và của tường, rồi quy về đúng màu mặt gạch.
// Ánh sáng chỉ làm gạch sáng tối, gần như không nhuộm màu, để màu gạch giống viên gốc (cùng cách với cảnh 360°)
var NHUOM = 0.15, DEU = 0.85, DICH = 1;
// giua = [x0, x1] mét: tường sau chỉ đo phần này (mảng tivi), hai mảng bên tối hơn không kéo mảng giữa bị chói
function canMau(S, Ph, D, W, H, q, giua) {
  var st = 2 / W, R = q.R, c = q.c, T = [[0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0]], i, j, n, w, N;
  for (j = 1; j < H; j += 3) for (i = 1; i < W; i += 3) {
    var o = (j * W + i) * 4; if (D[o + 3] > 25) continue;
    var a = (i + 0.5) * st - 1, b = (H / 2 - j - 0.5) * st - q.le, d = [0, 1, 2].map(function (k) { return q.r[k] * a + q.u[k] * b + q.f[k] * q.F; });
    var t = d.map(function (v, k) { return v > 0 ? (R[k] - c[k]) / v : v < 0 ? -c[k] / v : 1e9; }), y = t[1] < t[0] && t[1] < t[2]; if (y && d[1] > 0) continue;
    N = y ? 1 : t[0] < t[2] ? 0 : 2; if (giua && N === 2) { var xt = c[0] + t[2] * d[0]; if (xt < giua[0] || xt > giua[1]) continue; } w = doBong(Math.abs(d[N]) / Math.hypot(d[0], d[1], d[2]));
    n = T[y ? 0 : 1]; n[0] += S[o]; n[1] += S[o + 1]; n[2] += S[o + 2]; n[3]++; n[4] += w; n[5] += w * (0.2126 * Ph[o] + 0.7152 * Ph[o + 1] + 0.0722 * Ph[o + 2]);
  }
  return T.map(function (n) { var r = bangSang(n); r.phan = n[4] ? n[5] / n[4] : 128; return r; });
}
// Nhìn càng xiên thì mặt gạch phản chiếu càng rõ
function doBong(cos) { var co = 1 - cos; return 0.12 + 0.6 * co * co * co * co; }
// Độ bóng theo men (0..1), dùng chung với cảnh 360°
function doMen(z) { return !z ? 0 : { 'BÓNG': 1, 'DOUBLE_CHARGE': 0.92, 'ĐỒNG_CHẤT': 0.42 }[z.g.men] || 0.2; }
// Hình soi trên mặt gạch: men bóng soi rõ, men mờ soi nhoè. Trả về độ sáng thật (đã bình phương), chỗ đèn và cửa sổ sáng hơn hẳn
function hinhSoi(im, W, H, b) {
  var c = document.createElement('canvas'), x, k = 1 - Math.max(0, Math.min(1, (b - 0.2) / 0.75)); c.width = Math.max(8, Math.round(W * Math.pow(2, -4.3 * k))); c.height = Math.max(6, Math.round(H * Math.pow(2, -5 * k))); x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height);
  var d = diemAnh(c, W, H), n = W * H, r = new Float32Array(n * 3), i, q, l; for (i = 0; i < n; i++) { q = Math.max(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) / 255; l = Math.max(0, Math.min(1, (q - 0.72) / 0.28)); l = 1.15 * (1 + 2.2 * l * l * (3 - 2 * l)); r[i * 3] = d[i * 4] * d[i * 4] * l; r[i * 3 + 1] = d[i * 4 + 1] * d[i * 4 + 1] * l; r[i * 3 + 2] = d[i * 4 + 2] * d[i * 4 + 2] * l; } return r;
}
// Bảng tra: ánh sáng lưu trong ảnh (0..255) -> hệ số nhân màu gạch, riêng từng kênh màu
function bangSang(n) {
  if (n[3] < 50) return [0, 1, 2].map(function () { return new Float32Array(256).map(function (_, i) { return i / 204; }); });
  var m = [n[0] / n[3], n[1] / n[3], n[2] / n[3]];
  return m.map(function (v) { var k = DICH, r = new Float32Array(256); for (var i = 0; i < 256; i++) r[i] = k * Math.pow(Math.max(i, 1) / v, DEU); return r; });
}
// dan là hàm gọi khi xong: vẽ dần từng dải trong lúc rảnh để máy yếu không bị khựng; hình cũ giữ nguyên tới khi vẽ xong
BoVe.prototype.dangVe = function () { return !!this.dan; };
BoVe.prototype.thoi = function () { if (this.dan) { clearTimeout(this.dan.hen); this.dan = null; } };
BoVe.prototype.ve = function (W, H, dan) {
  if (MAT.some(function (m) { return !this.mat[m]; }, this)) return false; // phòng đầu tiên chưa tải xong mà màn hình đã đổi cỡ: chưa có gì để vẽ, tải xong app tự vẽ
  this.thoi(); W = Math.round(W); H = Math.round(H); var goi = this, cv = this.cv, x = cv.getContext('2d'), doiCo = function () { if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } }; if (!dan) doiCo();
  var kHinh = [this.phong, this.goc, W, H, this.kMat, this.lop && this.lop.map(function (i) { return i ? i.src : ''; })].join('~'), cu = KHO_HINH.lay(kHinh);
  if (cu) { doiCo(); x.putImageData(cu, 0, 0); if (dan) dan(); return true; }
  var L = this.lop, du = L && L[0] && L[1] && L[2], kh = this.phong + this.goc + W + 'x' + H + !!du;
  if (this.kh !== kh || this.khoLop !== L) { this.kh = kh; if (!this.kho || this.khoLop !== L) { this.kho = {}; this.khoLop = L; } this.px = this.kho[kh] || (this.kho[kh] = du ? [] : null); } // chưa có ảnh dựng sẵn thì vẽ phòng trống
  // Đọc ảnh phòng, cân màu, tính hình soi: mỗi việc một lượt. Vẽ dần thì nhường màn hình sau từng việc, vẽ ngay thì làm hết một lần
  var px = this.px, b0 = doMen((this.B || {}).nen), b1 = doMen(TUONG_DUOI[this.phong] ? (this.B || {}).tren || (this.B || {}).duoi : (this.B || {}).nhan), can = [];
  if (px) {
    [0, 1, 2].forEach(function (i) { if (!px[i]) can.push(function () { px[i] = diemAnh(L[i], W, H); }); });
    var may = mayQuay(PHONG[this.phong], GOC[TEN_GOC[this.goc]]), giua = this.phong === 'khach' && this.cach === 'sangam' ? [1.6, 4] : null, goc0 = this.goc; if (!px.can) can.push(function () { px.can = canMau(px[0], px[1], px[2], W, H, may, giua); });
    [b0, b1].forEach(function (b, i) { if (b && !px['s' + b] && !(i && b === b0)) can.push(function () { px['s' + b] = hinhSoi(L[1], W, H, b); }); });
    if (can.length && dan) {
      var cho = this.dan = {}; cho.hen = setTimeout(function lam() { if (goi.goc !== goc0 || goi.lop !== L) { goi.dan = null; return; } /* vừa đổi góc, đổi phòng: lượt sau tự vẽ */ can.shift()(); if (can.length) cho.hen = setTimeout(lam, 0); else goi.ve(W, H, dan); }, 0); return true;
    }
    can.forEach(function (f) { f(); });
  }
  var CAN = px && px.can, S = px && px[0], Ph = px && px[1], D = px && px[2], im = x.createImageData(W, H), out = im.data;
  var q = mayQuay(PHONG[this.phong], GOC[TEN_GOC[this.goc]]), r = q.r, u = q.u, f = q.f, F = q.F, c = q.c, R = q.R, M = MAT.map(function (m) { return this.mat[m]; }, this);
  var So0 = px && b0 ? px['s' + b0] : null, So1 = px && b1 ? px['s' + b1] : null;
  var GU = PHONG[this.phong].guong, VA = PHONG[this.phong].vach, c0 = c, cG = GU && [2 * GU[0] - c[0], c[1], c[2]];
  var st = 2 / W, ax = [r[0] * st, r[1] * st, r[2] * st], ay = [-u[0] * st, -u[1] * st, -u[2] * st], ax0 = ax[0], ay0 = ay[0];
  // trục ngang, trục dọc của từng mặt lát: [chiều u, chiều v, trục vuông góc]
  var TR = [[0, 2, 1], [0, 1, 2], [2, 1, 0], [2, 1, 0]];
  var dong = function (j0, j1) { for (var j = j0, o = j0 * W * 4; j < j1; j++) for (var i = 0; i < W; i++, o += 4) {
    var al = D ? D[o + 3] / 255 : 0, cr = 242, cg = 242, cb = 240, bo = 0;
    if (al < 0.999) {
      var a = (i + 0.5) * st - 1, b = (H / 2 - j - 0.5) * st - q.le;
      var dx = r[0] * a + u[0] * b + f[0] * F, dy = r[1] * a + u[1] * b + f[1] * F, dz = r[2] * a + u[2] * b + f[2] * F;
      dx = dx || 1e-9; dy = dy || 1e-9; dz = dz || -1e-9; // tia nhìn song song với tường, sàn thì tránh chia cho 0
      // tia gặp gương: coi như nhìn từ chỗ đứng đối xứng qua gương
      var tG = 0; if (GU) { c = c0; ax[0] = ax0; ay[0] = ay0; if (dx < 0) { var g0 = (GU[0] - c[0]) / dx, gz = c[2] + dz * g0, gy = c[1] + dy * g0; if (gz > GU[1] && gz < GU[2] && gy > GU[3] && gy < GU[4]) { tG = g0; c = cG; dx = -dx; ax[0] = -ax0; ay[0] = -ay0; } } }
      var tx = dx > 0 ? (R[0] - c[0]) / dx : -c[0] / dx, ty = dy > 0 ? (R[1] - c[1]) / dy : -c[1] / dy, tz = dz > 0 ? (R[2] - c[2]) / dz : -c[2] / dz, t, id;
      if (tx < ty && tx < tz) { t = tx; id = dx > 0 ? 3 : 2; } else if (ty < tz) { t = ty; id = dy > 0 ? 4 : 0; } else { t = tz; id = dz > 0 ? 5 : 1; }
      if (VA) for (var iv = 0; iv < VA.length; iv++) { var z0 = VA[iv], tr2 = z0[0], qv = (z0[1] - c[tr2]) / (tr2 ? dz : dx), av = tr2 ? c[0] + dx * qv : c[2] + dz * qv; if (qv > tG && qv < t && av >= z0[2] && av <= z0[3]) { t = qv; id = tr2 ? 1 : dx > 0 ? 3 : 2; } }
      if (id < 4) {
        var T = TR[id], d = [dx, dy, dz], n = T[2], mm = M[id], m0 = mm[0], su = m0.w / R[T[0]], sv = m0.h / R[T[1]];
        var U = (c[T[0]] + d[T[0]] * t) * su, V = (c[T[1]] + d[T[1]] * t) * sv; if (id === 2) { U = m0.w - U; su = -su; } if (id) { V = m0.h - V; sv = -sv; }
        var ka = ax[n] / d[n], kb = ay[n] / d[n];
        var ux = (ax[T[0]] - d[T[0]] * ka) * t * su, vx = (ax[T[1]] - d[T[1]] * ka) * t * sv, uy = (ay[T[0]] - d[T[0]] * kb) * t * su, vy = (ay[T[1]] - d[T[1]] * kb) * t * sv;
        var lx = Math.sqrt(ux * ux + vx * vx), ly = Math.sqrt(uy * uy + vy * vy), dai = lx > ly, ln = dai ? lx : ly, nh = Math.max(dai ? ly : lx, ln / 8, 0.5);
        var N = Math.min(MAU_TOI_DA, Math.max(1, Math.ceil(ln / nh))), gu = dai ? ux : uy, gv = dai ? vx : vy, lv = Math.max(0, Math.min(mm.length - 1, Math.round(Math.log2(nh) + 0.1))), e = mm[lv], kx = e.w / m0.w, ky = e.h / m0.h, E = e.d, ew = e.w, eh = e.h;
        cr = cg = cb = 0;
        for (var k = 0; k < N; k++) {
          var w = (k + 0.5) / N - 0.5, X = (U + gu * w) * kx - 0.5, Y = (V + gv * w) * ky - 0.5;
          if (X < 0) X = 0; else if (X > ew - 1.001) X = ew - 1.001; if (Y < 0) Y = 0; else if (Y > eh - 1.001) Y = eh - 1.001;
          var xi = X | 0, yi = Y | 0, fx = X - xi, fy = Y - yi, p = (yi * ew + xi) * 4, p2 = p + ew * 4, w0 = (1 - fx) * (1 - fy), w1 = fx * (1 - fy), w2 = (1 - fx) * fy, w3 = fx * fy;
          cr += E[p] * w0 + E[p + 4] * w1 + E[p2] * w2 + E[p2 + 4] * w3; cg += E[p + 1] * w0 + E[p + 5] * w1 + E[p2 + 1] * w2 + E[p2 + 5] * w3; cb += E[p + 2] * w0 + E[p + 6] * w1 + E[p2 + 2] * w2 + E[p2 + 6] * w3;
        }
        cr /= N; cg /= N; cb /= N;
        bo = id === 0 ? b0 : b1;
        if (bo) { var xi1 = 1 - Math.abs(d[n]) / Math.sqrt(dx * dx + dy * dy + dz * dz), x3 = xi1 * xi1 * xi1; bo = 0.05 + 0.18 * bo + (0.2 + 0.52 * bo) * (x3 * xi1 * (1 - bo) + x3 * bo); }
        if (!S) { var g = id === 0 ? 0.97 : id === 1 ? 0.99 : 0.93; cr *= g; cg *= g; cb *= g; bo = 0; }
      } else if (id === 4) { cr = 246; cg = 246; cb = 244; }
      if (S) { // ảnh "sang" lưu ánh sáng chia 1,25 để giữ được chỗ sáng hơn trắng
        var sg = CAN[id ? 1 : 0], a0 = sg[0][S[o]], a1 = sg[1][S[o + 1]], a2 = sg[2][S[o + 2]], al0 = (0.2126 * a0 + 0.7152 * a1 + 0.0722 * a2) * (1 - NHUOM); cr *= al0 + a0 * NHUOM; cg *= al0 + a1 * NHUOM; cb *= al0 + a2 * NHUOM;
        // hình soi trộn theo độ sáng thật như mắt nhìn: nhìn xiên soi rõ hơn, gạch đậm thấy rõ hơn gạch sáng
        if (bo) { var So = id ? So1 : So0, o3 = o / 4 * 3; var sm = id ? 0.35 : 0.5, sl = (0.2126 * So[o3] + 0.7152 * So[o3 + 1] + 0.0722 * So[o3 + 2]) * (1 - sm); cr = Math.sqrt(cr * cr * (1 - bo) + (sl + So[o3] * sm) * bo); cg = Math.sqrt(cg * cg * (1 - bo) + (sl + So[o3 + 1] * sm) * bo); cb = Math.sqrt(cb * cb * (1 - bo) + (sl + So[o3 + 2] * sm) * bo); }
        cr *= 0.965; cg *= 0.965; cb *= 0.965;
        var mx = Math.max(cr, cg, cb); if (mx > 204) { var nen = (204 + 47 * (1 - Math.exp((204 - mx) / 59))) / mx; cr *= nen; cg *= nen; cb *= nen; } // chỗ sáng dịu dần như máy ảnh, vân và ron không bị cháy trắng
        if (cr < 0) cr = 0; if (cg < 0) cg = 0; if (cb < 0) cb = 0;
      }
    }
    out[o] = al ? D[o] * al + cr * (1 - al) : cr; out[o + 1] = al ? D[o + 1] * al + cg * (1 - al) : cg; out[o + 2] = al ? D[o + 2] * al + cb * (1 - al) : cb; out[o + 3] = 255;
  } };
  var ra = function () { doiCo(); x.putImageData(KHO_HINH.cat(kHinh, im), 0, 0); };
  if (!dan) { dong(0, H); ra(); return true; }
  var self = this, j0 = 0, viec = this.dan = { chay: function (ms) {
    var t = performance.now(); do { var j1 = Math.min(H, j0 + 8); dong(j0, j1); j0 = j1; } while (j0 < H && performance.now() - t < ms);
    if (j0 < H) viec.hen = setTimeout(function () { viec.chay(10); }, 0); else { self.dan = null; ra(); dan(); }
  } };
  viec.hen = setTimeout(function () { viec.chay(10); }, 0); return true;
};
// Chạm vào hình (x,y từ 0 đến 1) -> tên vùng
BoVe.prototype.cham = function (x, y) {
  var q = mayQuay(PHONG[this.phong], GOC[TEN_GOC[this.goc]]), tl = this.cv.height / this.cv.width, a = (x - 0.5) * 2, b = (0.5 - y) * 2 * tl - q.le, d = [0, 1, 2].map(function (i) { return q.r[i] * a + q.u[i] * b + q.f[i] * q.F; });
  var t = d.map(function (v, i) { return v > 0 ? (q.R[i] - q.c[i]) / v : v < 0 ? -q.c[i] / v : 1e9; }), m = Math.min.apply(null, t), k = t.indexOf(m);
  var p = d.map(function (v, i) { return (q.c[i] + v * m) * 1000; }), H = q.R[1] * 1000, D = q.R[2] * 1000;
  var mat = k === 0 ? (d[0] > 0 ? 'phai' : 'trai') : k === 1 ? (d[1] > 0 ? '' : 'san') : d[2] > 0 ? '' : 'sau';
  if (!mat) return null;
  var u = mat === 'san' || mat === 'sau' ? p[0] : mat === 'trai' ? D - p[2] : p[2], v = mat === 'san' ? p[2] : H - p[1], kq = null;
  this.o.forEach(function (r) { if (!r.an && r.m === mat && u >= r.x && u <= r.x + r.w && v >= r.y && v <= r.y + r.h) kq = r.v; });
  return kq;
};

window.VePhong = { NHE: NHE, BoVe: BoVe, GOC: GOC, mayQuay: mayQuay, PHONG: PHONG, lat: lat, taiGach: taiGach, taiNet: taiNet, taiTruoc: taiTruoc, taiLai: taiLai, anhNho: anhNho, khiRanh: khiRanh, manKhac: MAN_KHAC };
})();
