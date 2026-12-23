// Hình nhỏ cho từng kiểu lát: vẽ đúng tỉ lệ viên, đúng cách so le, chéo, xương cá như ve-phong.js, tô theo màu gạch đang chọn.
// Dùng chung cho bảng chọn gạch (app.js) và xem 360° (xem-360.js).
(function () {
'use strict';
var TEN = { thang: 'Thẳng', sole2: 'So le 1/2', sole3: 'So le 1/3', cheo: 'Chéo 45°', xuongca: 'Xương cá' }, W = 72, H = 54, dem = 0;
function mau(rgb, k) { return 'rgb(' + rgb.map(function (v) { return Math.max(0, Math.min(255, Math.round(v * k))); }).join(',') + ')'; }
function hinh(g, kieu, ngang) {
  var tl = Math.min(5, Math.max(g.rong, g.dai) / Math.min(g.rong, g.dai)), S = tl > 3 ? 9 : tl > 1.2 ? 13 : 18, L = S * tl, w = ngang ? L : S, h = ngang ? S : L, r = [], i, j, id = 'kl' + (++dem);
  var c = g.rgb || [200, 200, 200], toi = (c[0] + c[1] + c[2]) / 3 < 90, ron = toi ? mau([150, 148, 142], 1) : mau(c, 0.5);
  var vien = function (x, y, a, b, n) { r.push('<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + a.toFixed(1) + '" height="' + b.toFixed(1) + '" fill="' + mau(toi ? c.map(function (v) { return v + 14; }) : c, [1, 0.97, 0.94][((n % 3) + 3) % 3]) + '"/>'); };
  if (kieu === 'xuongca') { for (i = -14; i <= 14; i++) for (j = -4; j <= 4; j++) { var x = i * S + j * L, y = i * S - j * L; if (Math.abs(x) > 70 + L || Math.abs(y) > 70 + L) continue; vien(x, y, L, S, 0); vien(x + L, y + S - L, S, L, 2); } }
  else if (kieu === 'cheo') { for (i = -5; i < 5; i++) for (j = -5; j < 5; j++) vien(j * w, i * h, w, h, i + 2 * j); }
  else { var n = kieu === 'sole2' ? 2 : kieu === 'sole3' ? 3 : 1, doc = h > w * 1.1; for (i = -1; i * h < H + h; i++) for (j = -1; j * w < W + w; j++) vien(j * w + (doc ? 0 : ((i + n) % n) * w / n), i * h + (doc ? ((j + n) % n) * h / n - (n > 1 ? h / 2 : 0) : 0), w, h, i + 2 * j); }
  var xoay = kieu === 'xuongca' || kieu === 'cheo' ? ' transform="translate(' + W / 2 + ' ' + H / 2 + ') rotate(45)"' : '';
  return '<svg class="kl-hinh" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true"><clipPath id="' + id + '"><rect width="' + W + '" height="' + H + '" rx="6"/></clipPath><g clip-path="url(#' + id + ')"><g' + xoay + ' stroke="' + ron + '" stroke-width="1.1">' + r.join('') + '</g></g></svg>';
}
// Mọi cách đặt của một mã: ds = các kiểu lát được dùng, nen = nền hay tường
function cach(g, ds, nen) {
  var r = [], chuNhat = g.rong !== g.dai;
  ds.forEach(function (k) { (chuNhat && k !== 'xuongca' ? [true, false] : [true]).forEach(function (n) { r.push({ kieu: k, ngang: n, ten: TEN[k], phu: chuNhat && k !== 'xuongca' ? (nen ? (n ? 'ngang phòng' : 'dọc phòng') : (n ? 'nằm ngang' : 'đứng')) : '' }); }); });
  return r;
}
function dang(z, c) { return z.kieu === c.kieu && (z.g.rong === z.g.dai || c.kieu === 'xuongca' || !!z.ngang === c.ngang); }
window.KieuLat = { hinh: hinh, cach: cach, dang: dang, TEN: TEN };
})();
