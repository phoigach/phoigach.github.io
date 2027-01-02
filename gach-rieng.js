// Ảnh gạch tự chụp (Yến 01/01/2027): chụp hoặc chọn ảnh gạch nền, gạch ốp mới, canh 4 góc viên gạch, chọn kích thước rồi phối lên phòng như mã có sẵn.
// Ảnh chỉ nằm trên máy đang dùng (IndexedDB pg_rieng, theo từng tài khoản), không gửi lên mạng. Vì vậy link 360° và link gửi khách không dùng được gạch này, app.js chặn và nhắc gửi ảnh.
// Trùng mã có sẵn (Yến 02/01/2027): đưa ảnh lên là gach-nhan.js báo tên mã liền. Người dùng chạm xác nhận thì app lát bằng chính mã đó, không lưu ảnh, nên link 360°, giá, tồn kho dùng bình thường.
// Mỗi mẫu thành một "mã" TC-TÊN (chữ hoa không dấu, không có _ . ~ ! vì các dấu đó tách phần trong link), g.rieng = 1, chạy chung với các mã Đồng Tâm.
(function () {
'use strict';
var TEN_KHO = 'pg_rieng', TOI_DA = 60, CANH_GOC = 2600, CANH_NET = 1600, CANH_VUA = 800, MAT_TOI_DA = 4;
var KHO_GACH = ['30x60', '60x60', '80x80', '60x120', '40x80', '40x40', '30x30', '20x120', '100x100'];
var LOAI = { da: ['Vân đá, xi măng', 'VÂN_ĐÁ'], go: ['Vân gỗ', 'VÂN_GỖ'], hoa: ['Hoa văn', 'HOA_LÁ'], tron: ['Trơn một màu', 'KHÔNG_HOA_VĂN'] };
var CHO = { nen: ['Gạch nền', 'LÁT_NỀN'], tuong: ['Gạch ốp tường', 'ỐP_TƯỜNG'], ca: ['Cả hai', 'ỐP_LÁT'] };
var MAU = { 'XÁM': [190, 190, 186], 'KEM': [235, 228, 215], 'NÂU_XÁM': [190, 178, 166], 'TRẮNG': [246, 246, 243], 'NÂU': [165, 135, 105], 'ĐEN': [60, 61, 58], 'XANH': [150, 160, 164], 'XANH_DƯƠNG': [82, 119, 185], 'XANH_LÁ': [118, 126, 107], 'ĐỎ_NÂU': [162, 81, 49] };
var DS = [], TK = '', db = null, O = null, d = null;

/* ---------- lưu trên máy ---------- */
function moKho() {
  if (db) return Promise.resolve(db);
  return new Promise(function (ok, loi) {
    var r = indexedDB.open(TEN_KHO, 1);
    r.onupgradeneeded = function () { r.result.createObjectStore('gach', { keyPath: 'id' }); };
    r.onsuccess = function () { db = r.result; db.onversionchange = function () { db.close(); db = null; }; ok(db); };
    r.onerror = function () { loi(r.error); }; r.onblocked = function () { loi(new Error('bận')); };
  });
}
function lam(kieu, f) { return moKho().then(function (k) { return new Promise(function (ok, loi) { var t = k.transaction('gach', kieu), r = f(t.objectStore('gach')); t.oncomplete = function () { ok(r && r.result); }; t.onerror = t.onabort = function () { loi(t.error); }; }); }); }
// Nạp mẫu của tài khoản đang đăng nhập. Máy không cho lưu (ẩn danh) hoặc kho bận quá 3 giây thì coi như chưa có mẫu nào, app vẫn mở bình thường
function nap(u) {
  TK = String(u || ''); if (!window.indexedDB) return Promise.resolve([]);
  var doc = lam('readonly', function (s) { return s.getAll(); }).then(function (l) { DS = (l || []).filter(function (r) { return r.u === TK; }).sort(function (a, b) { return b.luc - a.luc; }).map(function (r) { return thanhGach(r); }); return DS; });
  return Promise.race([doc, new Promise(function (ok) { setTimeout(function () { ok([]); }, 3000); })]).catch(function () { return []; });
}
// Bản ghi trong kho → mẫu gạch kiểu gach.json. cu: mẫu đang sửa, giữ nguyên đối tượng để phòng đang phối đổi theo
function thanhGach(r, cu) {
  var g = cu || {}, u = function (b) { return URL.createObjectURL(b); }; if (cu) [].concat(cu.anh, cu.net, cu.nho).forEach(function (x) { setTimeout(function () { URL.revokeObjectURL(x); }, 60000); });
  var go = r.loai === 'go' && r.dai / r.rong >= 4;
  Object.assign(g, { ma: r.ma, ten: r.ten, rieng: 1, cho: r.cho, sap: '', rong: r.rong, dai: r.dai, xuong: '', gia: 0, mau: r.mau, van: LOAI[r.loai][1], men: r.men, congNang: go ? 'GẠCH_GỖ' : CHO[r.cho][1], tinhNang: '', rgb: r.rgb, rung: r.rung, hop: [], vien: 0, phong: [],
    anh: r.mat.map(function (m) { return u(m.vua); }), net: r.mat.map(function (m) { return u(m.net); }), nho: u(r.nho), banGhi: r });
  delete g.lab; return g;
}
function maMoi(ten) {
  var s = ten.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toUpperCase().replace(/[^A-Z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24).replace(/-+$/, '') || 'GACH', m = 'TC-' + s, n = 2;
  while (DS.some(function (g) { return g.ma === m; })) m = 'TC-' + s + '-' + n++; return m;
}

/* ---------- xử lý ảnh ---------- */
// Phép chiếu từ hình chữ nhật 0..1 sang 4 góc viên gạch trong ảnh (góc: trên trái, trên phải, dưới phải, dưới trái)
function chieu(q) {
  var x0 = q[0][0], y0 = q[0][1], x1 = q[1][0], y1 = q[1][1], x2 = q[2][0], y2 = q[2][1], x3 = q[3][0], y3 = q[3][1];
  var a1 = x1 - x2, a2 = x3 - x2, s = x0 - x1 + x2 - x3, b1 = y1 - y2, b2 = y3 - y2, t = y0 - y1 + y2 - y3, m = a1 * b2 - a2 * b1, g = (s * b2 - a2 * t) / m, h = (a1 * t - s * b1) / m;
  return [x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0, g, h];
}
function kc(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
function loi4(q) { var d0 = 0; for (var i = 0; i < 4; i++) { var a = q[i], b = q[(i + 1) % 4], c = q[(i + 2) % 4], z = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]); if (Math.abs(z) < 1) return false; if (d0 && (z > 0) !== (d0 > 0)) return false; d0 = z; } return d0 > 0; }
function diem(m) { return m.goc.map(function (p) { return [p[0] * m.cv.width, p[1] * m.cv.height]; }); }
// Rộng, cao của viên gạch trong ảnh (điểm ảnh), lấy trung bình hai cạnh đối nhau
function coVien(m) { var q = diem(m); return [(kc(q[0], q[1]) + kc(q[3], q[2])) / 2, (kc(q[1], q[2]) + kc(q[0], q[3])) / 2]; }
function duLieu(m) { if (!m.dl) { S.mat.forEach(function (x) { if (x !== m) x.dl = null; }); m.dl = m.cv.getContext('2d').getImageData(0, 0, m.cv.width, m.cv.height); } return m.dl; }
// Nắn viên gạch trong ảnh thành hình phẳng, luôn đứng (rộng ≤ dài), rồi cân sáng, chỉnh màu. canh: số điểm của cạnh dài
function nan(m, rong, dai, canh, ch) {
  var q = diem(m), co = coVien(m), D = duLieu(m), I = D.data, W0 = D.width, H0 = D.height;
  if (rong !== dai && co[0] > co[1] * 1.02) { q = [q[3], q[0], q[1], q[2]]; co = [co[1], co[0]]; }
  var H = Math.round(canh), W = Math.max(8, Math.round(canh * rong / dai)), P = chieu(q), n = Math.max(1, Math.min(3, Math.ceil(Math.max(co[0] / W, co[1] / H) - 0.15)));
  var c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d', { willReadFrequently: true }), ra = x.createImageData(W, H), R = ra.data, i = 0, nn = n * n;
  for (var y = 0; y < H; y++) for (var z = 0; z < W; z++) {
    var r = 0, g = 0, b = 0;
    for (var a = 0; a < n; a++) for (var e = 0; e < n; e++) {
      var u = (z + (e + 0.5) / n) / W, v = (y + (a + 0.5) / n) / H, w = P[6] * u + P[7] * v + 1, X = (P[0] * u + P[1] * v + P[2]) / w - 0.5, Y = (P[3] * u + P[4] * v + P[5]) / w - 0.5;
      X = X < 0 ? 0 : X > W0 - 1.001 ? W0 - 1.001 : X; Y = Y < 0 ? 0 : Y > H0 - 1.001 ? H0 - 1.001 : Y;
      var xi = X | 0, yi = Y | 0, fx = X - xi, fy = Y - yi, k = (yi * W0 + xi) * 4, k2 = k + W0 * 4, w0 = (1 - fx) * (1 - fy), w1 = fx * (1 - fy), w2 = (1 - fx) * fy, w3 = fx * fy;
      r += I[k] * w0 + I[k + 4] * w1 + I[k2] * w2 + I[k2 + 4] * w3; g += I[k + 1] * w0 + I[k + 5] * w1 + I[k2 + 1] * w2 + I[k2 + 5] * w3; b += I[k + 2] * w0 + I[k + 6] * w1 + I[k2 + 2] * w2 + I[k2 + 6] * w3;
    }
    R[i++] = r / nn; R[i++] = g / nn; R[i++] = b / nn; R[i++] = 255;
  }
  chinh(R, W, H, ch); x.putImageData(ra, 0, 0); c.naturalWidth = W; c.naturalHeight = H; return c;
}
// Cân sáng: ảnh chụp thường sáng một bên, lát cạnh nhau sẽ thành ô bàn cờ. Khớp một mặt cong bậc hai vào độ sáng rồi chia ra, vân gạch giữ nguyên
function matSang(R, W, H) {
  var N = 24, A = [], B = [], i, j, k, l; for (i = 0; i < 6; i++) { A.push([0, 0, 0, 0, 0, 0]); B.push(0); }
  for (j = 0; j < N; j++) for (i = 0; i < N; i++) {
    var s = 0, n = 0, x0 = Math.floor(i * W / N), x1 = Math.max(x0 + 1, Math.floor((i + 1) * W / N)), y0 = Math.floor(j * H / N), y1 = Math.max(y0 + 1, Math.floor((j + 1) * H / N)), bx = Math.max(1, (x1 - x0) >> 3), by = Math.max(1, (y1 - y0) >> 3);
    for (var y = y0; y < y1 && y < H; y += by) for (var x = x0; x < x1 && x < W; x += bx) { k = (y * W + x) * 4; s += 0.2126 * R[k] + 0.7152 * R[k + 1] + 0.0722 * R[k + 2]; n++; }
    var u = (i + 0.5) / N * 2 - 1, v = (j + 0.5) / N * 2 - 1, t = Math.log(Math.max(4, s / Math.max(1, n))), f = [1, u, v, u * u, u * v, v * v];
    for (k = 0; k < 6; k++) { B[k] += f[k] * t; for (l = 0; l < 6; l++) A[k][l] += f[k] * f[l]; }
  }
  for (i = 0; i < 6; i++) for (j = i + 1; j < 6; j++) { var q = A[j][i] / A[i][i]; for (k = i; k < 6; k++) A[j][k] -= q * A[i][k]; B[j] -= q * B[i]; }
  for (i = 5; i >= 0; i--) { for (j = i + 1; j < 6; j++) B[i] -= A[i][j] * B[j]; B[i] /= A[i][i]; } return B;
}
function chinh(R, W, H, ch) {
  var m = ch.deu ? matSang(R, W, H) : null, tb = m ? m[0] + (m[3] + m[5]) / 3 : 0, t = ch.trang || [1, 1, 1], s = 1 + ch.sang / 100, a = ch.am / 250, kr = t[0] * s * (1 + a), kg = t[1] * s, kb = t[2] * s * (1 - a), i = 0;
  for (var y = 0; y < H; y++) { var v = (y + 0.5) / H * 2 - 1; for (var x = 0; x < W; x++, i += 4) { var k = 1; if (m) { var u = (x + 0.5) / W * 2 - 1; k = Math.exp(tb - (m[0] + m[1] * u + m[2] * v + m[3] * u * u + m[4] * u * v + m[5] * v * v)); k = k < 0.55 ? 0.55 : k > 1.8 ? 1.8 : k; } R[i] = R[i] * k * kr; R[i + 1] = R[i + 1] * k * kg; R[i + 2] = R[i + 2] * k * kb; } }
}
function thuNho(c, canh) { // giảm từng nửa cho mịn, không răng cưa
  while (c.height > canh * 2) { var t = document.createElement('canvas'); t.width = Math.max(1, c.width >> 1); t.height = c.height >> 1; t.getContext('2d').drawImage(c, 0, 0, t.width, t.height); c = t; }
  if (c.height <= canh) return c; var r = document.createElement('canvas'), x; r.height = canh; r.width = Math.max(1, Math.round(c.width * canh / c.height)); x = r.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, r.width, r.height); return r;
}
function tep(c, q) { return new Promise(function (ok, loi) { c.toBlob(function (b) { b ? ok(b) : loi(new Error('Máy không đủ bộ nhớ để lưu ảnh.')); }, 'image/jpeg', q); }); }
function mauVien(c) {
  var t = thuNho(c, 64), I = t.getContext('2d').getImageData(0, 0, t.width, t.height).data, n = I.length / 4, r = 0, g = 0, b = 0, s = 0, s2 = 0;
  for (var i = 0; i < I.length; i += 4) { var v = 0.2126 * I[i] + 0.7152 * I[i + 1] + 0.0722 * I[i + 2]; r += I[i]; g += I[i + 1]; b += I[i + 2]; s += v; s2 += v * v; }
  return { rgb: [Math.round(r / n), Math.round(g / n), Math.round(b / n)], rung: Math.round(Math.sqrt(Math.max(0, s2 / n - s * s / n / n)) * 10) / 10 };
}
function tenMau(c) { return Object.keys(MAU).map(function (k) { return [k, kc3(MAU[k], c)]; }).sort(function (a, b) { return a[1] - b[1]; })[0][0]; }
function kc3(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }
function docAnh(f) {
  return new Promise(function (ok, loi) {
    var u = URL.createObjectURL(f), i = new Image();
    i.onload = function () { var k = Math.min(1, CANH_GOC / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'), x; c.width = Math.max(1, Math.round(i.naturalWidth * k)); c.height = Math.max(1, Math.round(i.naturalHeight * k)); x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c); };
    i.onerror = function () { URL.revokeObjectURL(u); loi(new Error(/hei[cf]/i.test(f.type + f.name) ? 'Máy này chưa mở được ảnh HEIC của iPhone. Bạn gửi ảnh qua Zalo rồi tải về, hoặc mở app ngay trên iPhone để thêm.' : 'Không mở được ảnh này. Bạn chọn ảnh JPG hoặc PNG nha.')); };
    i.src = u;
  });
}

/* ---------- màn thêm ảnh ---------- */
var S = null; // mẫu đang chỉnh: { mat: [{cv, goc, dl}], i, kho, rong, dai, men, loai, cho, ten, ch, sua: mẫu đang sửa }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function $(s) { return d.querySelector(s); }
function hinh(p) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; }
var H_MAY = '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.6"/>', H_ANH = '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="m21 16-5-5-8 8"/>';
function kieu() {
  if (document.getElementById('gr-css')) return; var s = document.createElement('style'); s.id = 'gr-css';
  s.textContent = '#d-gr{--gr-nen:#141619;width:min(980px,calc(100vw - 24px));max-height:94vh;overflow:auto;overscroll-behavior:contain}#d-gr h2{padding-right:44px}#d-gr .gr-ghi{color:var(--mo);font-size:13.5px;line-height:1.5;margin:0 0 12px}'
    + '#d-gr .gr-nut{display:flex;flex-wrap:wrap;gap:10px;margin:0 0 14px}#d-gr .gr-nut .nut{flex:1 1 200px;cursor:pointer}#d-gr .nut svg{width:20px;height:20px;flex:none}#d-gr input[type=file]{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}#d-gr input[type=file]:focus-visible+label{outline:3px solid var(--vang);outline-offset:2px}'
    + '#d-gr .gr-meo{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:0 0 16px;padding:0;list-style:none}#d-gr .gr-meo li{padding:10px 12px;border-radius:10px;background:var(--the-2,rgba(0,0,0,.2));font-size:13px;line-height:1.45}#d-gr .gr-meo b{display:block;margin-bottom:2px}'
    + '#d-gr .gr-ds{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px}#d-gr .gr-mot{display:flex;gap:12px;padding:10px;border-radius:12px;background:var(--the-2,rgba(0,0,0,.2))}#d-gr .gr-mot>i{width:76px;height:76px;flex:none;border-radius:8px;background:center/cover}#d-gr .gr-mot div{min-width:0;flex:1}#d-gr .gr-mot b{display:block;font-size:14px;overflow-wrap:anywhere}#d-gr .gr-mot small{display:block;color:var(--mo);font-size:12.5px;margin:2px 0 8px}#d-gr .gr-mot p{display:flex;flex-wrap:wrap;gap:6px;margin:0}#d-gr .gr-mot .chip{min-height:40px;padding:0 12px}'
    + '#d-gr .gr-hai{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:20px;align-items:start}#d-gr .gr-khung{position:relative;border-radius:12px;overflow:hidden;background:#111316;display:flex;justify-content:center}#d-gr .gr-khung>canvas{display:block;touch-action:none;cursor:grab;max-width:100%}#d-gr .gr-khung.trang>canvas{cursor:crosshair}#d-gr #gr-kinh{position:absolute;top:8px;width:124px;height:124px;border-radius:50%;border:3px solid #fff;box-shadow:0 6px 20px rgba(0,0,0,.5);pointer-events:none}'
    + '#d-gr .gr-mat{display:flex;gap:8px;margin:10px 0 0;flex-wrap:wrap;align-items:center}#d-gr .gr-mat canvas{display:block;width:48px;height:48px;border-radius:8px;object-fit:cover}#d-gr .gr-mat button[data-mat]{padding:2px;border-radius:10px;border:2px solid transparent}#d-gr .gr-mat button[aria-pressed=true]{border-color:var(--vang)}#d-gr .gr-mat label.chip,#d-gr .gr-mat .chip{min-height:44px;cursor:pointer}'
    + '#d-gr fieldset{border:0;margin:0 0 14px;padding:0;min-width:0}#d-gr legend,#d-gr .gr-nhan{font-size:13px;font-weight:600;margin-bottom:7px;padding:0;display:block}#d-gr .gr-chon{display:flex;flex-wrap:wrap;gap:7px}#d-gr .gr-chon .chip{min-height:42px}#d-gr .gr-chon .chip[aria-pressed=true]{font-weight:600}#d-gr .gr-o{display:flex;gap:8px;align-items:center;margin-top:8px}#d-gr .gr-o[hidden]{display:none}'
    + '#d-gr .gr-ma{margin:0 0 16px;padding:12px;border-radius:12px;border:1px solid var(--vang);background:var(--the-2,rgba(0,0,0,.2));scroll-margin-top:12px}#d-gr .gr-ma[hidden]{display:none}#d-gr .gr-ma>p{margin:0;font-size:13.5px;line-height:1.5}#d-gr .gr-ma>p+p,#d-gr .gr-ma>.gr-giong{margin-top:10px}#d-gr .gr-ma .gr-dung{display:flex;gap:12px;align-items:center;margin-top:8px}#d-gr .gr-ma i{display:block;flex:none;border-radius:8px;background:center/cover}#d-gr .gr-dung>i{width:84px;height:84px}#d-gr .gr-dung div{min-width:0;flex:1}#d-gr .gr-dung b{display:block;font-size:17px;overflow-wrap:anywhere}#d-gr .gr-dung small{display:block;color:var(--mo);font-size:13px;margin-top:2px}'
    + '#d-gr .gr-ma details{margin:4px 0 0}#d-gr .gr-ma summary::after{content:"▾";margin-left:6px;color:var(--mo)}#d-gr .gr-ma details[open] summary::after{content:"▴"}#d-gr .gr-ma .gr-ghi{margin:10px 0 0}#d-gr .gr-giong{align-items:start;display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px}#d-gr .gr-giong button{display:block;min-width:0;padding:5px;border:1.5px solid transparent;border-radius:10px;background:none;color:inherit;font:inherit;font-size:12px;line-height:1.3;text-align:center;cursor:pointer;overflow-wrap:anywhere}#d-gr .gr-giong button[aria-pressed=true]{border-color:var(--vang)}#d-gr .gr-giong i{width:100%;aspect-ratio:1;margin-bottom:5px}'
    + '#d-gr input[type=text],#d-gr input[type=number]{min-height:44px;width:100%;border:1px solid var(--ke-2);border-radius:10px;padding:8px 12px;background:var(--the-2,rgba(0,0,0,.3));color:var(--chu);font-size:16px;min-width:0}#d-gr input[type=range]{width:100%;min-height:36px;accent-color:var(--vang)}#d-gr .gr-keo{display:grid;grid-template-columns:72px 1fr;gap:4px 10px;align-items:center;font-size:13px}#d-gr .gr-tich{display:flex;gap:10px;align-items:center;min-height:44px;font-size:13.5px}#d-gr .gr-tich input{width:20px;height:20px;accent-color:var(--vang);flex:none}'
    + '#d-gr #gr-thu{display:block;width:100%;border-radius:12px;background:#111316;margin-bottom:6px}#d-gr .gr-nhac{font-size:13px;line-height:1.45;margin:8px 0 0;color:var(--vang-sang)}#d-gr .gr-nhac:empty{display:none}#d-gr details{margin-bottom:14px}#d-gr summary{min-height:44px;display:flex;align-items:center;cursor:pointer;font-size:13.5px;font-weight:600}#d-gr .gr-cuoi{position:sticky;bottom:-22px;display:flex;gap:10px;padding:12px 22px 22px;margin:0 -22px -22px;background:var(--gr-nen)}.sang #d-gr{--gr-nen:#FAF8F4}.sang #d-gr input{color-scheme:light}#d-gr .gr-cuoi .nut{flex:1}#d-gr .gr-cuoi .nut.phu{flex:0 1 auto}#d-gr .gr-cuoi .nut:disabled{opacity:.6}'
    + '#d-gr.gr-tha{outline:3px dashed var(--vang);outline-offset:-10px}'
    + '@media(max-width:760px){#d-gr{width:100vw;max-width:100vw;height:100dvh;max-height:100dvh;margin:0;border:0;border-radius:0;padding:16px 14px}#d-gr .gr-hai{grid-template-columns:minmax(0,1fr);gap:16px}#d-gr .gr-meo{grid-template-columns:1fr}#d-gr .gr-cuoi{bottom:-16px;padding:12px 14px calc(16px + env(safe-area-inset-bottom));margin:0 -14px -16px}}';
  document.head.appendChild(s);
}
function oTep(id, chup, chu, lop) { return '<input type="file" id="' + id + '" accept="image/*"' + (chup ? ' capture="environment"' : '') + '><label for="' + id + '" class="' + lop + '">' + chu + '</label>'; }
function coMayAnh() { return !!(window.matchMedia && matchMedia('(pointer:coarse)').matches); }
function veDs() {
  S = null; var may = coMayAnh();
  $('.gr-than').innerHTML = '<p class="gr-ghi">Chụp viên gạch, app nhận ra mã có sẵn liền. Mã chưa có trong app thì lát bằng ảnh bạn chụp, đúng kích thước. Ảnh chỉ lưu trên máy này, không gửi đi đâu.</p>'
    + '<div class="gr-nut">' + (may ? oTep('gr-chup', 1, hinh(H_MAY) + 'Chụp ảnh gạch', 'nut') : '') + oTep('gr-tep', 0, hinh(H_ANH) + (may ? 'Chọn ảnh có sẵn' : 'Chọn ảnh gạch'), 'nut' + (may ? ' phu' : '')) + '</div>'
    + '<ul class="gr-meo"><li><b>Thấy đủ 4 góc</b>Chụp trọn một viên, máy song song với mặt gạch.</li><li><b>Tránh bóng đèn</b>Đứng chỗ sáng đều, không bật flash, không để bóng người đè lên gạch.</li><li><b>Đúng màu hơn</b>Đặt tờ giấy trắng cạnh viên gạch khi chụp để app chỉnh màu và nhận mã đúng hơn.</li></ul>'
    + '<p class="gr-nhac" role="status" id="gr-tin"></p>'
    + (DS.length ? '<span class="gr-nhan">Gạch bạn đã thêm (' + DS.length + ')</span><div class="gr-ds">' + DS.map(function (g, i) {
      return '<div class="gr-mot"><i style="background-image:url(' + g.nho + ')"></i><div><b>' + esc(g.ten) + '</b><small>' + g.ma + ' · ' + g.rong / 10 + '×' + g.dai / 10 + ' cm</small><p>' + (g.cho !== 'tuong' ? '<button class="chip" data-dung="nen" data-i="' + i + '">Lát nền</button>' : '') + (g.cho !== 'nen' ? '<button class="chip" data-dung="tuong" data-i="' + i + '">Ốp tường</button>' : '') + '<button class="chip" data-sua="' + i + '">Sửa</button><button class="chip" data-xoa="' + i + '" aria-label="Xoá ' + esc(g.ten) + '">Xoá</button></p></div></div>';
    }).join('') + '</div>' : '');
  ['gr-chup', 'gr-tep'].forEach(function (i) { var t = document.getElementById(i); if (t) t.onchange = function () { nhan(this.files[0]); this.value = ''; }; }); d.scrollTop = 0;
}
function tin(t) { var e = d && $('#gr-tin'); if (e) e.textContent = t || ''; }
function gocMac() { return [[0.1, 0.1], [0.9, 0.1], [0.9, 0.9], [0.1, 0.9]]; }
function nhan(f) {
  if (!f) return; if (f.type && !/^image\//.test(f.type)) return tin('Tệp này không phải ảnh. Bạn chọn ảnh JPG hoặc PNG nha.');
  if (!S && DS.length >= TOI_DA) return tin('Máy này đã có ' + TOI_DA + ' mẫu tự chụp. Bạn xoá bớt mẫu cũ rồi thêm tiếp nha.');
  tin('Đang mở ảnh…');
  docAnh(f).then(function (c) {
    if (!d.open) return; var m = { cv: c, goc: gocMac() };
    if (S) { S.mat.push(m); S.i = S.mat.length - 1; veMat(); veKhung(); hen(); tin(''); }
    else { S = { mat: [m], i: 0, kho: '', men: '', loai: 'da', cho: O.cho === 'tuong' ? 'tuong' : 'nen', ten: '', ch: { deu: 1, sang: 0, am: 0, trang: null }, sua: null }; doan(); veChinh(); nhanMa(1); }
  }).catch(function (e) { tin(e.message); });
}
// Chưa chọn kích thước thì đoán theo hình viên gạch, người dùng chọn lại là thôi đoán
function doan() { if (S.chonKho) return; var c = coVien(S.mat[0]), t = Math.max(c[0], c[1]) / Math.min(c[0], c[1]), k = t > 3.6 ? '20x120' : t > 1.4 ? '30x60' : '60x60'; datKho(k); }
function datKho(k) { S.kho = k; var a = k.split('x').map(Number); if (a.length === 2) { S.rong = Math.min(a[0], a[1]) * 10; S.dai = Math.max(a[0], a[1]) * 10; } }
function chips(ten, k, ds, dang) { return '<fieldset><legend>' + ten + '</legend><div class="gr-chon">' + ds.map(function (x) { return '<button type="button" class="chip" data-k="' + k + '" data-x="' + x[0] + '" aria-pressed="' + (x[0] === dang) + '">' + x[1] + '</button>'; }).join('') + '</div></fieldset>'; }
function veChinh() {
  var khac = S.kho && KHO_GACH.indexOf(S.kho) < 0;
  $('.gr-than').innerHTML = '<div class="gr-ma" id="gr-ma" aria-live="polite" hidden></div><div class="gr-hai"><div><p class="gr-ghi"><b>Kéo 4 chấm vàng vào đúng 4 góc viên gạch.</b> Canh sát mép viên, không lấy ron hay nền xung quanh.</p>'
    + '<div class="gr-khung"><canvas id="gr-cv" aria-label="Ảnh gạch, kéo bốn góc cho khớp viên gạch"></canvas><canvas id="gr-kinh" width="248" height="248" hidden></canvas></div><div class="gr-mat"></div><p class="gr-nhac" id="gr-nhac"></p></div>'
    + '<div><span class="gr-nhan">Xem thử khi lát</span><canvas id="gr-thu" width="720" height="400" aria-label="Xem thử gạch khi lát"></canvas><p class="gr-ghi">Màu trên màn hình chỉ gần đúng, gạch thật vẫn nên xem tận mắt.</p>'
    + chips('Dùng cho', 'cho', Object.keys(CHO).map(function (k) { return [k, CHO[k][0]]; }), S.cho)
    + chips('Kích thước viên (cm)', 'kho', KHO_GACH.map(function (k) { return [k, k.replace('x', '×')]; }).concat([['khac', 'Khác']]), khac ? 'khac' : S.kho).replace('</fieldset>', '<div class="gr-o" id="gr-khac"' + (khac ? '' : ' hidden') + '><input type="number" id="gr-rong" min="5" max="320" step="0.1" inputmode="decimal" aria-label="Chiều rộng viên, cm" placeholder="Rộng" value="' + (khac ? S.rong / 10 : '') + '"><span>×</span><input type="number" id="gr-dai" min="5" max="320" step="0.1" inputmode="decimal" aria-label="Chiều dài viên, cm" placeholder="Dài" value="' + (khac ? S.dai / 10 : '') + '"></div></fieldset>')
    + chips('Bề mặt', 'men', [['BÓNG', 'Bóng'], ['MỜ', 'Mờ, nhám']], S.men) + chips('Loại vân', 'loai', Object.keys(LOAI).map(function (k) { return [k, LOAI[k][0]]; }), S.loai)
    + '<fieldset><label class="gr-nhan" for="gr-ten">Tên mẫu</label><input type="text" id="gr-ten" maxlength="40" autocomplete="off" placeholder="Ví dụ: Đá xám kho Long An" value="' + esc(S.ten) + '"' + (S.sua ? ' disabled' : '') + '></fieldset>'
    + '<details' + (S.ch.sang || S.ch.am || S.ch.trang ? ' open' : '') + '><summary>Chỉnh màu cho giống gạch thật</summary><div class="gr-chon" style="margin-bottom:8px"><button type="button" class="chip" id="gr-trang" aria-pressed="false">Lấy màu theo giấy trắng</button><button type="button" class="chip" id="gr-lai">Về màu gốc</button></div><div class="gr-keo"><label for="gr-sang">Sáng tối</label><input type="range" id="gr-sang" min="-35" max="35" value="' + S.ch.sang + '"><label for="gr-am">Lạnh ấm</label><input type="range" id="gr-am" min="-30" max="30" value="' + S.ch.am + '"></div><label class="gr-tich"><input type="checkbox" id="gr-deu"' + (S.ch.deu ? ' checked' : '') + '>Làm sáng đều cả viên (nên bật)</label></details>'
    + '<p class="gr-nhac" role="status" id="gr-tin"></p></div></div><div class="gr-cuoi"><button type="button" class="nut phu" id="gr-lui">Quay lại</button><button type="button" class="nut" id="gr-luu"></button></div>';
  $('#gr-rong').oninput = $('#gr-dai').oninput = khoKhac; $('#gr-ten').oninput = function () { S.ten = this.value; goMa(); };
  $('#gr-sang').oninput = function () { S.ch.sang = +this.value; hen(); }; $('#gr-am').oninput = function () { S.ch.am = +this.value; hen(); }; $('#gr-deu').onchange = function () { S.ch.deu = this.checked ? 1 : 0; hen(); };
  $('#gr-lai').onclick = function () { S.ch.trang = null; S.ch.sang = S.ch.am = 0; $('#gr-sang').value = $('#gr-am').value = 0; layTrang(false); hen(); };
  $('#gr-trang').onclick = function () { layTrang(!S.trang); }; $('#gr-lui').onclick = lui; $('#gr-luu').onclick = function () { if (S.ma && !S.khongTrung) dungMa(); else luu(); };
  ganKhung(); veNutLuu(); veMat(); veKhung(); hen(); d.scrollTop = 0;
}
/* ---------- nhận mã có sẵn từ ảnh ---------- */
function napNhan() { return window.GachNhan ? Promise.resolve() : new Promise(function (ok, loi) { var s = document.createElement('script'); s.src = 'gach-nhan.js'; s.onload = ok; s.onerror = function () { s.remove(); loi(new Error('mạng')); }; document.head.appendChild(s); }); }
function dsMa() { return O.ds().filter(function (g) { return !g.rieng && !g.chuaAnh && g.anh && g.anh.length; }); }
function soMa(m) { var c = coVien(m), t = Math.max(c[0], c[1]) / Math.min(c[0], c[1]), ch = { deu: 0, sang: S.ch.sang, am: S.ch.am, trang: S.ch.trang }; return GachNhan.tim(nan(m, 100, Math.max(100, Math.round(100 * t)), 384, ch), dsMa(), t, S.tuChon && S.kho ? [S.rong, S.dai] : null); }
// dau: ảnh vừa đưa lên, tự tìm 4 góc trước. Không tách được viên gạch khỏi nền thì thử coi cả tấm ảnh là viên gạch
function nhanMa(dau) {
  if (!S) return; var s = S, m = s.mat[0], luot = s.luot = (s.luot || 0) + 1, con = function () { return S === s && s.luot === luot && d.open; };
  if (!s.nm) veMa('<p>Đang nhận mã gạch…</p>');
  napNhan().then(function () { return GachNhan.nap(); }).then(function () {
    if (!con()) return; if (!loi4(diem(m))) return; if (!dau) return soMa(m);
    var l = GachNhan.goc(m.cv), tim = l.length, mac = m.goc, tot = null; if (tim) { m.goc = l[0]; doiGoc(); } l = l.concat([[[0, 0], [1, 0], [1, 1], [0, 1]]]); if (!tim) l.push(mac);
    return l.reduce(function (p, g, i) { return p.then(function () { if (!con()) return; var z = { cv: m.cv, dl: m.dl, goc: g }; return soMa(z).then(function (r) { m.dl = z.dl; var d = r.chac ? 9 + r.ds[0].diem : i || !tim ? -9 : 0; if (!tot || d > tot.d) tot = { d: d, r: r, g: g }; }); }); }, Promise.resolve()).then(function () {
      if (!con() || !tot) return; if (tot.d > 0) { m.goc = tot.g; doiGoc(); } return tot.d > 0 || tim ? tot.r : { chac: false, ds: [], keo: 1 };
    });
  }).then(function (r) { if (!r || !con()) return; s.nm = r; if (!s.goMa) s.ma = r.chac ? r.ds[0].g : null; veNhan(); }, function () { if (con()) { s.nm = null; veMa('<p>Chưa nhận mã được vì mạng yếu. Bạn vẫn lưu ảnh để phối như thường.</p>'); } });
}
function doiGoc() { var cu = S.kho; doan(); if (S.kho !== cu) bamChip('kho', S.kho); veKhung(); hen(); }
var henMa; function henNhan() { clearTimeout(henMa); henMa = setTimeout(function () { nhanMa(); }, 250); }
function veMa(h) { var e = d && $('#gr-ma'); if (e) { e.innerHTML = h; e.hidden = !h; } }
function coMa(g) { return g.rong / 10 + '×' + g.dai / 10 + ' cm' + (g.men ? ' · ' + (/BÓNG/.test(g.men) ? 'Bóng' : 'Mờ, nhám') : ''); }
function nenMa(g) { return '<i style="background-color:rgb(' + g.rgb + ');background-image:url(\'' + VePhong.anhNho(g) + '\')"></i>'; }
function veNhan() {
  veNutLuu();
  var r = S.nm, g = S.ma, l = (r ? r.ds.map(function (x) { return x.g; }) : []); if (g && l.indexOf(g) < 0) l = [g].concat(l); l = l.slice(0, 6);
  if (S.khongTrung) return veMa('<p>Đang dùng ảnh bạn chụp, mẫu này gửi khách bằng hình. <button type="button" class="chip" id="gr-xemma">Xem lại mã giống</button></p>');
  if (!l.length) return veMa(r && r.keo ? '<p>Bạn kéo 4 chấm vàng vào đúng 4 góc viên gạch, app sẽ nhận mã ngay.</p>' : '<p>Chưa thấy mã nào trong app giống viên này. Bạn đặt tên rồi lưu để phối, gửi khách bằng hình.</p>');
  veMa((g ? '<p>' + (S.goMa ? 'Mã bạn gõ có sẵn trong app:' : r && r.chac && g === r.ds[0].g ? 'Nhận ra mã gạch:' : 'Mã bạn chọn:') + '</p><div class="gr-dung">' + nenMa(g) + '<div><b>' + esc(g.ma) + '</b><small>' + coMa(g) + '</small></div></div><p class="gr-ghi">Mã có sẵn trong app nên gửi link 360° cho khách được. Bạn so lại màu và vân trước khi bấm.</p>' : '<p><b>Viên này giống các mã sau.</b> Bạn chạm vào mã đúng nha.</p>')
    + (l.length > 1 || !g ? (g ? '<details><summary>Mã khác cũng giống</summary>' : '') + '<div class="gr-giong">' + l.filter(function (x) { return x !== g; }).map(function (x) { return '<button type="button" data-ma="' + esc(x.ma) + '">' + nenMa(x) + esc(x.ma) + '<br>' + x.rong / 10 + '×' + x.dai / 10 + '</button>'; }).join('') + '</div>' + (g ? '</details>' : '') : '')
    + '<p><button type="button" class="chip" id="gr-khongma">Không phải, dùng ảnh mình chụp</button></p>');
}
// Gõ tên mẫu trúng một mã có sẵn thì cũng nhận
function goMa() {
  var t = S.ten.toUpperCase().replace(/[^A-Z0-9]/g, ''), g = t.length >= 7 && /\d{3}/.test(t) ? dsMa().filter(function (x) { var m = x.ma.toUpperCase().replace(/[^A-Z0-9]/g, ''); return m === t || m.replace(/(FP)?H?$/, '') === t; })[0] : null;
  if (!g && !S.goMa) return; S.goMa = !!g; if (g) S.khongTrung = 0; S.ma = g || (S.nm && S.nm.chac ? S.nm.ds[0].g : null); veNhan();
}
function dungMa() { var g = S.ma, s = S, k = s.cho === 'ca' ? (O.cho === 'tuong' ? 'tuong' : 'nen') : s.cho; S = null; d.close(); if (s.sua) O.thay(s.sua, g); O.dung(g, k); }
function veNutLuu() { var n = $('#gr-luu'), t = S.cho === 'tuong' || S.cho === 'ca' && O.cho === 'tuong'; if (S.ma && !S.khongTrung) { n.textContent = 'Đúng mã này, ' + (t ? 'ốp lên tường' : 'lát lên nền'); return; } n.textContent = S.cho === 'tuong' ? 'Lưu và ốp lên tường' : S.cho === 'nen' ? 'Lưu và lát lên nền' : O.cho === 'tuong' ? 'Lưu và ốp lên tường' : 'Lưu và lát lên nền'; }
function khoKhac() { S.chonKho = 1; var a = +$('#gr-rong').value, b = +$('#gr-dai').value; if (a >= 5 && b >= 5 && a <= 320 && b <= 320) { S.kho = a + 'x' + b; S.rong = Math.round(Math.min(a, b) * 10); S.dai = Math.round(Math.max(a, b) * 10); } else S.kho = ''; hen(); }
function layTrang(b) { S.trang = b; $('#gr-trang').setAttribute('aria-pressed', !!b); $('.gr-khung').classList.toggle('trang', !!b); tin(b ? 'Chạm vào tờ giấy trắng trong ảnh.' : ''); if (b) $('.gr-khung').scrollIntoView({ block: 'center', behavior: 'smooth' }); }
function veMat() {
  var o = $('.gr-mat'); o.innerHTML = (S.mat.length > 1 ? S.mat.map(function (m, i) { return '<button type="button" data-mat="' + i + '" aria-label="Mặt ' + (i + 1) + '" aria-pressed="' + (i === S.i) + '"></button>'; }).join('') + '<button type="button" class="chip" id="gr-bo">Bỏ ảnh này</button>' : '')
    + (S.mat.length < MAT_TOI_DA ? oTep('gr-them', 0, '＋ Thêm ảnh viên khác cùng mẫu', 'chip') : '');
  if (S.mat.length > 1) S.mat.forEach(function (m, i) { var c = thuNho(m.cv, 96); if (c === m.cv) { c = document.createElement('canvas'); c.width = m.cv.width; c.height = m.cv.height; c.getContext('2d').drawImage(m.cv, 0, 0); } o.querySelector('[data-mat="' + i + '"]').appendChild(c); });
  var t = $('#gr-them'); if (t) t.onchange = function () { nhan(this.files[0]); this.value = ''; };
}
// Khung ảnh: chừa lề để góc nằm sát mép ảnh vẫn nắm được
var LE = 16;
function veKhung(dang) {
  var c = $('#gr-cv'), m = S.mat[S.i], o = $('.gr-khung'), cao = Math.min(innerHeight * 0.56, 560), k = Math.min((o.clientWidth - LE * 2) / m.cv.width, (cao - LE * 2) / m.cv.height), r = Math.min(devicePixelRatio || 1, 2), w = m.cv.width * k, h = m.cv.height * k; if (k <= 0) return;
  c.width = Math.round((w + LE * 2) * r); c.height = Math.round((h + LE * 2) * r); c.style.width = w + LE * 2 + 'px'; c.style.height = h + LE * 2 + 'px'; S.k = k;
  var x = c.getContext('2d'), q = m.goc.map(function (p) { return [p[0] * w + LE, p[1] * h + LE]; }); x.scale(r, r); x.imageSmoothingQuality = 'high'; x.drawImage(m.cv, LE, LE, w, h);
  x.fillStyle = 'rgba(8,10,12,.5)'; x.beginPath(); x.rect(0, 0, w + LE * 2, h + LE * 2); q.forEach(function (p, i) { x[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); x.closePath(); x.fill('evenodd');
  x.beginPath(); q.forEach(function (p, i) { x[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); x.closePath(); x.lineWidth = 2; x.strokeStyle = loi4(diem(m)) ? '#F3DDAA' : '#FF6B5A'; x.stroke();
  q.forEach(function (p, i) { x.beginPath(); x.arc(p[0], p[1], i === dang ? 7 : 11, 0, 7); x.fillStyle = i === dang ? 'rgba(200,164,106,.35)' : '#C8A46A'; x.fill(); x.lineWidth = 2.5; x.strokeStyle = '#fff'; x.stroke(); });
}
// Kính lúp hiện ở góc trên phía bên kia ngón tay, để thấy rõ mép viên gạch đang canh
function kinh(i, cx) {
  var l = $('#gr-kinh'), m = S.mat[S.i], x, p, n; l.hidden = i == null; if (i == null) return;
  var o = $('.gr-khung').clientWidth; l.style.left = cx > o / 2 ? '8px' : 'auto'; l.style.right = cx > o / 2 ? 'auto' : '8px';
  p = [m.goc[i][0] * m.cv.width, m.goc[i][1] * m.cv.height]; n = 124 / Math.max(S.k * 3, 0.6); x = l.getContext('2d'); x.fillStyle = '#111316'; x.fillRect(0, 0, 248, 248); x.drawImage(m.cv, p[0] - n / 2, p[1] - n / 2, n, n, 0, 0, 248, 248);
  x.strokeStyle = '#F3DDAA'; x.lineWidth = 3; var z = 248 / n; x.beginPath(); m.goc.forEach(function (g, j) { x[j ? 'lineTo' : 'moveTo']((g[0] * m.cv.width - p[0]) * z + 124, (g[1] * m.cv.height - p[1]) * z + 124); }); x.closePath(); x.stroke(); x.beginPath(); x.arc(124, 124, 5, 0, 7); x.fillStyle = '#fff'; x.fill();
}
function ganKhung() {
  var c = $('#gr-cv'), keo = null, lech = [0, 0], cho = function (e) { var r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  c.onpointerdown = function (e) {
    var m = S.mat[S.i], p = cho(e), w = m.cv.width * S.k, h = m.cv.height * S.k;
    if (S.trang) return chamTrang(m, (p[0] - LE) / S.k, (p[1] - LE) / S.k);
    var g = m.goc.map(function (q, i) { return [i, Math.hypot(q[0] * w + LE - p[0], q[1] * h + LE - p[1])]; }).sort(function (a, b) { return a[1] - b[1]; })[0]; if (g[1] > 44) return;
    e.preventDefault(); keo = g[0]; lech = [m.goc[keo][0] * w + LE - p[0], m.goc[keo][1] * h + LE - p[1]]; try { c.setPointerCapture(e.pointerId); } catch (x) {} veKhung(keo); kinh(keo, p[0]);
  };
  c.onpointermove = function (e) {
    if (keo == null) return; var m = S.mat[S.i], p = cho(e), gh = function (v) { return Math.max(0, Math.min(1, v)); };
    m.goc[keo] = [gh((p[0] + lech[0] - LE) / (m.cv.width * S.k)), gh((p[1] + lech[1] - LE) / (m.cv.height * S.k))]; veKhung(keo); kinh(keo, p[0]); hen();
  };
  c.onpointerup = c.onpointercancel = function () { if (keo == null) return; keo = null; kinh(null); veKhung(); if (!S.chonKho) { var cu = S.kho; doan(); if (S.kho !== cu) bamChip('kho', S.kho); } hen(); if (!S.i) henNhan(); };
}
function chamTrang(m, x, y) {
  x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= m.cv.width || y >= m.cv.height) return; var n = Math.max(3, Math.round(m.cv.width / 160)), I = m.cv.getContext('2d').getImageData(Math.max(0, x - n), Math.max(0, y - n), n * 2, n * 2).data, t = [0, 0, 0], k = 0;
  for (var i = 0; i < I.length; i += 4) if (I[i + 3]) { t[0] += I[i]; t[1] += I[i + 1]; t[2] += I[i + 2]; k++; } t = t.map(function (v) { return v / Math.max(1, k); });
  var ca = Math.max.apply(null, t), it = Math.min.apply(null, t); if (ca < 90 || it / ca < 0.55) return tin('Chỗ này chưa phải giấy trắng. Bạn chạm vào tờ giấy trắng trong ảnh nha.');
  // Giấy trắng cho biết sắc đèn (ngả vàng, ngả xanh). Độ sáng: theo giấy, nhưng giấy hay nằm chỗ tối hơn viên gạch nên không để viên gạch cháy trắng
  var tb = (t[0] + t[1] + t[2]) / 3, sac = t.map(function (v) { return tb / v; }), c = nan(m, S.rong || 600, S.dai || 600, 160, { deu: S.ch.deu, sang: 0, am: 0, trang: sac }), J = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, L = [];
  for (i = 0; i < J.length; i += 4) L.push(Math.max(J[i], J[i + 1], J[i + 2])); L.sort(function (a, b) { return a - b; });
  var s = Math.max(0.7, Math.min(2.2, 242 / tb, 244 / Math.max(1, L[Math.floor(L.length * 0.97)]))); S.ch.trang = sac.map(function (v) { return v * s; }); S.ch.sang = S.ch.am = 0; $('#gr-sang').value = $('#gr-am').value = 0; layTrang(false); tin('Đã chỉnh màu theo giấy trắng.'); hen(); henNhan();
}
function bamChip(k, x) { d.querySelectorAll('[data-k="' + k + '"]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.x === x); }); }
var henVe; function hen() { clearTimeout(henVe); henVe = setTimeout(xemThu, 60); }
function nhac() {
  var m = S.mat[S.i], c = coVien(m), t = Math.max(c[0], c[1]) / Math.min(c[0], c[1]), that = S.dai / S.rong;
  if (!loi4(diem(m))) return 'Bốn góc đang chéo nhau. Bạn kéo từng chấm về đúng góc của viên gạch nha.';
  if (Math.max(c[0], c[1]) < 420) return 'Viên gạch trong ảnh hơi nhỏ nên vân có thể mờ. Chụp gần hơn sẽ nét hơn.';
  if (S.kho && (t / that > 1.4 || that / t > 1.4)) return 'Hình viên gạch và kích thước ' + S.rong / 10 + '×' + S.dai / 10 + ' chưa khớp. Bạn xem lại 4 góc hoặc kích thước.';
  return '';
}
// Xem thử: lát đúng cách app lát trong phòng, 2 hàng rưỡi gạch
function xemThu() {
  if (!S || !d.open) return; $('#gr-nhac').textContent = nhac(); var c = $('#gr-thu'), x = c.getContext('2d'); if (!S.kho || S.mat.some(function (m) { return !loi4(diem(m)); })) return;
  var g = { ma: 'TC', rong: S.rong, dai: S.dai, van: LOAI[S.loai][1] }, tuong = S.cho === 'tuong', hh = tuong ? S.rong : S.dai, s = Math.min(c.height / (hh * 2.5), c.width / ((tuong ? S.dai : S.rong) * 2.2)), anh = S.mat.map(function (m) { return nan(m, S.rong, S.dai, Math.max(120, Math.min(560, Math.round(S.dai * s * 1.2))), S.ch); });
  g.rgb = mauVien(anh[0]).rgb; x.clearRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; VePhong.lat(x, s, { x: 0, y: 0, w: c.width / s, h: c.height / s }, g, anh, { kieu: 'thang', ngang: tuong, ron: 'cung' });
}
function lui() { if (S && !S.sua && !confirm('Bỏ ảnh đang chỉnh?')) return; veDs(); }
function luu() {
  var nut = $('#gr-luu'), sua = S.sua, s = S, k = s.cho === 'ca' ? (O.cho === 'tuong' ? 'tuong' : 'nen') : s.cho, hong = s.mat.findIndex(function (m) { return !loi4(diem(m)); });
  if (hong >= 0) { s.i = hong; veMat(); veKhung(); $('#gr-nhac').textContent = nhac(); $('.gr-khung').scrollIntoView({ block: 'center' }); return; }
  if (!s.kho) { tin('Bạn nhập chiều rộng và chiều dài viên gạch (từ 5 đến 320 cm) nha.'); $('#gr-khac').scrollIntoView({ block: 'center' }); return; }
  if (!s.men) { tin('Bạn chọn bề mặt Bóng hay Mờ để app soi bóng cho đúng nha.'); d.querySelector('[data-k="men"]').scrollIntoView({ block: 'center' }); return; }
  nut.disabled = true; nut.textContent = 'Đang làm ảnh…'; tin('');
  setTimeout(function () {
    var ten = (s.ten || '').trim() || (s.cho === 'tuong' ? 'Gạch ốp ' : 'Gạch nền ') + (DS.length + 1), r = { u: TK, ma: sua ? sua.ma : maMoi(ten), ten: sua ? sua.ten : ten, rong: s.rong, dai: s.dai, men: s.men, loai: s.loai, cho: s.cho, luc: sua ? sua.banGhi.luc : Date.now(), ch: s.ch, mat: [] };
    r.id = TK + '|' + r.ma;
    var chay = s.mat.reduce(function (p, m, i) {
      return p.then(function () {
        var c = coVien(m), net = nan(m, s.rong, s.dai, Math.max(500, Math.min(CANH_NET, Math.round(Math.max(c[0], c[1])))), s.ch), vua = thuNho(net, CANH_VUA), x = { goc: m.goc }; if (!i) { Object.assign(r, mauVien(net)); r.mau = tenMau(r.rgb); }
        return Promise.all([tep(net, 0.93), tep(vua, 0.92), m.tep || tep(m.cv, 0.92), i ? null : tep(thuNho(net, 240), 0.88)]).then(function (b) { x.net = b[0]; x.vua = b[1]; x.src = b[2]; if (b[3]) r.nho = b[3]; r.mat.push(x); });
      });
    }, Promise.resolve());
    chay.then(function () { return lam('readwrite', function (t) { return t.put(r); }).then(function () { try { navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(function () {}); } catch (e) {} return true; }, function () { return false; }); }).then(function (giu) {
      var g = thanhGach(r, sua); if (!sua) DS.unshift(g); S = null; d.close(); O.them(g); O.dung(g, k); if (!giu) O.bao('Đã phối ' + g.ma + ', nhưng máy không cho lưu: đóng app là mất. Kiểm tra bộ nhớ hoặc tắt chế độ ẩn danh.');
    }).catch(function (e) { nut.disabled = false; veNutLuu(); tin(e && e.message || 'Chưa lưu được ảnh, bạn thử lại nha.'); });
  }, 30);
}
function suaMau(g) {
  var r = g.banGhi; tin('Đang mở ảnh…');
  Promise.all(r.mat.map(function (m) { return docAnh(m.src).then(function (c) { return { cv: c, goc: m.goc.map(function (p) { return p.slice(); }), tep: m.src }; }); })).then(function (l) {
    if (!d.open) return; var k = r.rong / 10 + 'x' + r.dai / 10; S = { mat: l, i: 0, kho: k, rong: r.rong, dai: r.dai, chonKho: 1, men: r.men, loai: r.loai, cho: r.cho, ten: r.ten, ch: Object.assign({}, r.ch), sua: g }; veChinh(); nhanMa();
  }).catch(function (e) { tin(e.message); });
}
function xoaMau(g) {
  if (!confirm('Xoá mẫu "' + g.ten + '" khỏi máy này? Phòng đang dùng mẫu này sẽ trở về gạch có sẵn.')) return;
  lam('readwrite', function (t) { return t.delete(g.banGhi.id); }).then(function () { DS = DS.filter(function (x) { return x !== g; }); O.xoa(g); veDs(); }, function () { tin('Chưa xoá được, bạn thử lại nha.'); });
}
function maSan(m) { return O.ds().filter(function (g) { return g.ma === m; })[0]; }
// o: { cho: 'nen' | 'tuong' (vùng đang chọn trong phòng), ds(): mọi mã trong app, dung(g, 'nen' | 'tuong'), thay(mẫu tự chụp, mã có sẵn), them(g), xoa(g), bao(chữ) }
function mo(o) {
  O = o; kieu();
  if (!d) {
    d = document.createElement('dialog'); d.id = 'd-gr'; d.setAttribute('aria-label', 'Thêm ảnh gạch bạn chụp'); d.innerHTML = '<button type="button" class="dong" aria-label="Đóng">×</button><h2>Thêm ảnh gạch bạn chụp</h2><div class="gr-than"></div>'; document.body.appendChild(d);
    var dong = function () { if (S && !S.sua && !confirm('Bỏ ảnh đang chỉnh?')) return; S = null; d.close(); };
    d.addEventListener('cancel', function (e) { e.preventDefault(); dong(); });
    d.onclick = function (e) {
      if (e.target.closest('.dong')) return dong(); if (e.target === d && !S) { var q = d.getBoundingClientRect(); if (e.clientX < q.left || e.clientX > q.right || e.clientY < q.top || e.clientY > q.bottom) d.close(); return; }
      var b = e.target.closest('button'); if (!b) return; var t = b.dataset;
      if (t.dung) { var g = DS[+t.i]; d.close(); return O.dung(g, t.dung); } if (t.sua) return suaMau(DS[+t.sua]); if (t.xoa) return xoaMau(DS[+t.xoa]);
      if (!S) return; if (t.mat) { S.i = +t.mat; veMat(); veKhung(); return hen(); } if (b.id === 'gr-bo') { S.mat.splice(S.i, 1); S.i = 0; veMat(); veKhung(); henNhan(); return hen(); }
      if (t.ma) { S.ma = maSan(t.ma); S.goMa = false; veNhan(); return $('#gr-ma').scrollIntoView({ block: 'nearest' }); } if (b.id === 'gr-khongma' || b.id === 'gr-xemma') { S.khongTrung = b.id === 'gr-khongma'; return veNhan(); }
      if (t.k) { bamChip(t.k, t.x); if (t.k === 'kho') { S.chonKho = 1; $('#gr-khac').hidden = t.x !== 'khac'; if (t.x === 'khac') { khoKhac(); $('#gr-rong').focus(); } else datKho(t.x); S.tuChon = t.x !== 'khac'; henNhan(); } else S[t.k] = t.x; if (t.k === 'cho') veNutLuu(); tin(''); hen(); }
    };
    // Máy tính: kéo thả hoặc dán ảnh thẳng vào khung
    d.addEventListener('dragover', function (e) { e.preventDefault(); d.classList.add('gr-tha'); }); d.addEventListener('dragleave', function () { d.classList.remove('gr-tha'); });
    d.addEventListener('drop', function (e) { e.preventDefault(); d.classList.remove('gr-tha'); var f = e.dataTransfer.files[0]; if (f && (!S || S.mat.length < MAT_TOI_DA)) nhan(f); });
    document.addEventListener('paste', function (e) { if (!d.open) return; var f = [].find.call(e.clipboardData && e.clipboardData.files || [], function (x) { return /^image\//.test(x.type); }); if (f && (!S || S.mat.length < MAT_TOI_DA)) { e.preventDefault(); nhan(f); } });
    addEventListener('resize', function () { if (d.open && S) veKhung(); });
  }
  veDs(); if (!d.open) d.showModal();
}
// Bé bot hỏi mã từ hình (hinh-be.js): thử từng khung tìm được rồi cả tấm, đúng tỉ lệ trước. Không chắc thì bỏ qua tỉ lệ, vì ảnh chụp xiên hay mất một mép thì dài rộng không còn đúng
function hoiMa(cv) {
  var ds = (window.DS_GACH || []).filter(function (g) { return !g.rieng && !g.chuaAnh && g.anh && g.anh.length; }), dl = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height), ch = { deu: 0, sang: 0, am: 0, trang: null }, chac = null, dau = null;
  return napNhan().then(function () { return GachNhan.nap(); }).then(function () {
    return GachNhan.goc(cv).concat([[[0, 0], [1, 0], [1, 1], [0, 1]]]).reduce(function (p, g) { return p.then(function () {
      var m = { cv: cv, dl: dl, goc: g }, c = coVien(m), t = Math.max(c[0], c[1]) / Math.min(c[0], c[1]), v = nan(m, 100, Math.max(100, Math.round(100 * Math.min(t, 6))), 384, ch);
      return GachNhan.tim(v, ds, t).then(function (r) { if (r.chac && (!chac || r.ds[0].diem > chac.ds[0].diem)) chac = r; return GachNhan.tim(v, ds, 0, null, 16); }).then(function (r) { if (r.chac && !chac) chac = r; if (!dau) dau = r; });
    }); }, Promise.resolve());
  }).then(function () { return chac || dau; });
}
window.GachRieng = { docAnh: docAnh, hoiMa: hoiMa, nap: nap, ds: function () { return DS; }, mo: mo };
})();
