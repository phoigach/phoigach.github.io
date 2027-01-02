// Nhận mã gạch từ ảnh chụp (Yến 02/01/2027): đưa ảnh lên là app báo tên mã liền. Tải khi người dùng thêm ảnh lần đầu (gach-rieng.js gọi), chạy ngay trên máy, ảnh không gửi đi đâu.
// So vân (16×16 ô sáng tối đã cân sáng, thử đủ hướng xoay), độ gợn và màu với van-gach.json (đặc điểm từng mặt gạch, làm bằng kiem-tra/van-gach.py; hai bên phải tính giống nhau).
// Các mã cùng bộ hay cùng vân khác màu, nên kết quả luôn để người dùng chạm xác nhận, không tự gán.
(function () {
'use strict';
var N = 16, M = 96, BYTE = N * N + 12, KHO = null, CHO = null;
function giai(s) { var b = atob(s), n = b.length, a = new Uint8Array(n); for (var i = 0; i < n; i++) a[i] = b.charCodeAt(i); return a; }
// Một mặt gạch: 256 byte vân, 1 byte độ tương phản, 8 byte độ gợn, 3 byte màu
function mat(a, i) {
  var o = i * BYTE, d = new Float32Array(N * N), t = [], k; for (k = 0; k < N * N; k++) d[k] = (a[o + k] - 128) / 32 / N; o += N * N;
  var s = a[o] / 800; for (k = 1; k < 9; k++) t.push(a[o + k] / 255 * 6 - 6); return { d: d, s: s, t: t, c: mauC([a[o + 9], a[o + 10], a[o + 11]]) };
}
function mauC(c) { var l = c.map(function (v) { return Math.log(Math.max(8, v)); }), m = (l[0] + l[1] + l[2]) / 3; return [(l[0] - m) * 3, (l[1] - m) * 3, (l[2] - m) * 3, m * 0.5]; }
function nap() {
  return KHO ? Promise.resolve(KHO) : CHO = CHO || fetch('van-gach.json').then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(function (j) { KHO = {}; Object.keys(j.ma).forEach(function (m) { var a = giai(j.ma[m]), l = []; for (var i = 0; i < a.length / BYTE; i++) l.push(mat(a, i)); KHO[m] = l; }); return KHO; }).catch(function (e) { CHO = null; throw e; });
}
// Trung bình từng ô n×n của vùng giữa viên gạch (bỏ 6% mỗi mép, chỗ hay dính ron và nền)
function o(I, W, H, n) {
  var x0 = Math.round(W * 0.06), x1 = Math.round(W * 0.94), y0 = Math.round(H * 0.06), y1 = Math.round(H * 0.94), w = x1 - x0, h = y1 - y0, R = new Float64Array(n * n * 3), i, j, x, y, k;
  var tr = function (L, n) { var r = []; for (var i = 0; i < n; i++) { var a = i * L / n, b = (i + 1) * L / n, l = []; for (var p = Math.floor(a); p < Math.ceil(b - 1e-9); p++) l.push([p, (Math.min(b, p + 1) - Math.max(a, p)) / (b - a)]); r.push(l); } return r; }, X = tr(w, n), Y = tr(h, n);
  for (j = 0; j < n; j++) for (i = 0; i < n; i++) { var r = 0, g = 0, b = 0; for (y = 0; y < Y[j].length; y++) for (x = 0; x < X[i].length; x++) { k = ((y0 + Y[j][y][0]) * W + x0 + X[i][x][0]) * 4; var q = Y[j][y][1] * X[i][x][1]; r += I[k] * q; g += I[k + 1] * q; b += I[k + 2] * q; } k = (j * n + i) * 3; R[k] = r; R[k + 1] = g; R[k + 2] = b; }
  return R;
}
// Logarit độ sáng trừ mặt cong bậc hai, để bóng đèn sáng một bên không thành vân
function phang(R, n) {
  var A = [], B = [], L = new Float64Array(n * n), i, j, k, l, f, q; for (i = 0; i < 6; i++) { A.push([0, 0, 0, 0, 0, 0]); B.push(0); }
  var fn = function (x, y) { var u = (x + 0.5) / n * 2 - 1, v = (y + 0.5) / n * 2 - 1; return [1, u, v, u * u, u * v, v * v]; };
  for (j = 0; j < n; j++) for (i = 0; i < n; i++) { k = j * n + i; L[k] = Math.log(Math.max(4, 0.2126 * R[k * 3] + 0.7152 * R[k * 3 + 1] + 0.0722 * R[k * 3 + 2])); f = fn(i, j); for (q = 0; q < 6; q++) { B[q] += f[q] * L[k]; for (l = 0; l < 6; l++) A[q][l] += f[q] * f[l]; } }
  for (i = 0; i < 6; i++) for (j = i + 1; j < 6; j++) { q = A[j][i] / A[i][i]; for (k = i; k < 6; k++) A[j][k] -= q * A[i][k]; B[j] -= q * B[i]; }
  for (i = 5; i >= 0; i--) { for (j = i + 1; j < 6; j++) B[i] -= A[i][j] * B[j]; B[i] /= A[i][i]; }
  for (j = 0; j < n; j++) for (i = 0; i < n; i++) { f = fn(i, j); for (q = 0; q < 6; q++) L[j * n + i] -= B[q] * f[q]; } return L;
}
// cv: viên gạch đã nắn phẳng, đứng (rộng ≤ dài)
function dacDiem(cv) {
  var W = cv.width, H = cv.height, I = cv.getContext('2d').getImageData(0, 0, W, H).data, A = o(I, W, H, N), L = phang(A, N), n = N * N, m = 0, s = 0, d = new Float32Array(n), c = [0, 0, 0], k, i, j, t = [];
  for (k = 0; k < n; k++) { m += L[k] / n; c[0] += A[k * 3] / n; c[1] += A[k * 3 + 1] / n; c[2] += A[k * 3 + 2] / n; } for (k = 0; k < n; k++) s += (L[k] - m) * (L[k] - m) / n; s = Math.sqrt(s); for (k = 0; k < n; k++) d[k] = (L[k] - m) / (s + 1e-6) / N;
  var b = phang(o(I, W, H, M), M);
  [1, 2, 4, 8].forEach(function (z) { var e = M / z, x = new Float64Array(e * e), a1 = 0, a2 = 0; for (j = 0; j < M; j++) for (i = 0; i < M; i++) x[(j / z | 0) * e + (i / z | 0)] += b[j * M + i] / z / z; for (j = 0; j < e; j++) for (i = 0; i < e; i++) { if (j) a1 += Math.abs(x[j * e + i] - x[(j - 1) * e + i]); if (i) a2 += Math.abs(x[j * e + i] - x[j * e + i - 1]); } t.push(Math.log(a1 / e / (e - 1) + 0.004), Math.log(a2 / e / (e - 1) + 0.004)); });
  return { d: d, s: s, t: t, c: mauC(c), rgb: c };
}
function xoay(d) { var r = new Float32Array(N * N); for (var j = 0; j < N; j++) for (var i = 0; i < N; i++) r[j * N + i] = d[i * N + N - 1 - j]; return r; }
// a: mặt gạch trong app, b: ảnh chụp. Ảnh chụp mờ, xa thì mất hạt mịn đều ở mọi cỡ, nên cho ảnh kém gợn hơn một mức chung và chỉ phạt nhẹ mức đó
function kcT(a, b, doi) { var s = 0, l = 0, i, e = []; for (i = 0; i < 8; i++) { e.push(a[i] - b[doi ? i ^ 1 : i]); l += e[i] / 8; } l = Math.max(0, Math.min(1.2, l)); for (i = 0; i < 8; i++) s += Math.abs(e[i] - l); return s / 8 + l * 0.2; }
// ds: các mã trong app. tiLe: dài / rộng viên trong ảnh, 0 khi ảnh xiên hoặc mất mép nên không biết chắc (thử mọi kích thước). so: số mã trả về. kho: [rộng, dài] khi người dùng đã tự chọn kích thước. Trả { chac, ds: [{ g, diem, giong }] } xếp giống nhất trước
function tim(cv, ds, tiLe, kho, so) {
  return nap().then(function (K) {
    var q = dacDiem(cv), vuong = tiLe < 1.15, h = [q.d]; for (var i = 1; i < 4; i++) h.push(xoay(h[i - 1])); if (!vuong) h = [h[0], h[2]];
    var r = []; ds.forEach(function (g) {
      var l = K[g.ma], tot = null; if (!l || (kho ? g.rong !== kho[0] || g.dai !== kho[1] : tiLe && Math.abs(Math.log(g.dai / g.rong / tiLe)) > 0.16)) return;
      l.forEach(function (m) {
        var co = -1; h.forEach(function (d) { var s = 0; for (var k = 0; k < d.length; k++) s += d[k] * m.d[k]; if (s > co) co = s; });
        var tt = kcT(m.t, q.t); if (vuong) tt = Math.min(tt, kcT(m.t, q.t, 1)); var cc = Math.hypot(m.c[0] - q.c[0], m.c[1] - q.c[1], m.c[2] - q.c[2], m.c[3] - q.c[3]), d = 3 * Math.max(0, co - 0.35) * Math.max(Math.min(1, q.s / 0.02), Math.min(1, (co - 0.7) / 0.2)) - 1.2 * tt - 1.6 * cc;
        if (!tot || d > tot.diem) tot = { g: g, diem: d, giong: co, van: tt, mau: cc };
      }); r.push(tot);
    });
    r.sort(function (a, b) { return b.diem - a.diem; }); r = r.filter(function (x) { return x.diem > -1.1; }).slice(0, so || 6);
    return { chac: !!r.length && r[0].giong > 0.65 && q.s > 0.003 && (r.length < 2 || r[0].diem - r[1].diem > 0.3), ds: r };
  });
}
// Tự tìm 4 góc viên gạch: nền quanh mép ảnh là một màu khác viên gạch thì tách được. Trả tối đa 3 khung, khớp nhất trước; không tách được thì trả danh sách trống, người dùng tự kéo
function goc(cv) {
  var k = 180 / Math.max(cv.width, cv.height), W = Math.max(20, Math.round(cv.width * k)), H = Math.max(20, Math.round(cv.height * k)), c = document.createElement('canvas'), x, I, n = W * H, i, j, p; c.width = W; c.height = H; x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.filter = 'blur(1px)'; x.drawImage(cv, 0, 0, W, H); I = x.getImageData(0, 0, W, H).data;
  // Màu nền: các điểm sát mép ảnh, gom tối đa 3 màu
  var mep = []; for (i = 0; i < W; i += 2) for (j = 0; j < 3; j++) mep.push(j * W + i, (H - 1 - j) * W + i); for (j = 0; j < H; j += 2) for (i = 0; i < 3; i++) mep.push(j * W + i, j * W + W - 1 - i);
  var mauN = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], L = mep.map(function (p) { return [I[p * 4], I[p * 4 + 1], I[p * 4 + 2]]; }).sort(function (a, b) { return a[0] + a[1] + a[2] - b[0] - b[1] - b[2]; }); mauN = [0.15, 0.5, 0.85].map(function (t) { return L[Math.floor(L.length * t)]; });
  for (var lan = 0; lan < 6; lan++) { var S = mauN.map(function () { return [0, 0, 0, 0]; }); L.forEach(function (v) { var b = 0, m = 1e9; mauN.forEach(function (z, i) { var e = kc(v, z); if (e < m) { m = e; b = i; } }); S[b][0] += v[0]; S[b][1] += v[1]; S[b][2] += v[2]; S[b][3]++; }); mauN = mauN.map(function (z, i) { return S[i][3] ? [S[i][0] / S[i][3], S[i][1] / S[i][3], S[i][2] / S[i][3]] : z; }); }
  var D = new Float32Array(n), hi = new Uint32Array(64); for (p = 0; p < n; p++) { var v = [I[p * 4], I[p * 4 + 1], I[p * 4 + 2]]; D[p] = Math.min(kc(v, mauN[0]), kc(v, mauN[1]), kc(v, mauN[2])); hi[Math.min(63, D[p] / 3 | 0)]++; }
  var tg = 0, t0 = 0, s0 = 0, hay = 0, ng = 0; for (i = 0; i < 64; i++) tg += i * hi[i]; for (i = 0; i < 64; i++) { t0 += hi[i]; if (!t0) continue; if (t0 === n) break; s0 += i * hi[i]; var z = s0 / t0 - (tg - s0) / (n - t0); z = t0 * (n - t0) * z * z; if (z > hay) { hay = z; ng = i + 1; } } ng *= 3; if (ng < 9) return [];
  // Một bên viên gạch có thể tối hơn, nên thử vài mức tách, giữ các khung vuông vức nhất
  var KQ = []; [1, 0.75, 0.55, 0.4, 0.28].forEach(function (f) { if (ng * f < 7) return; var r = khung(D, ng * f, W, H); if (r && !KQ.some(function (z) { return z.h.every(function (p, i) { return Math.hypot(p[0] - r.h[i][0], p[1] - r.h[i][1]) < 0.02; }); })) KQ.push(r); });
  return KQ.sort(function (a, b) { return b.d - a.d; }).slice(0, 3).map(function (r) { return r.h; });
}
// Mảng lớn nhất khác màu nền, rút về 4 góc. d: độ khớp của mảng với khung 4 góc
function khung(D, ng, W, H) {
  var n = W * H, i, j, p;
  var nh = new Int32Array(n), to = [0, 0], q = [], id = 0; for (p = 0; p < n; p++) if (D[p] > ng && !nh[p]) { id++; nh[p] = id; q = [p]; for (i = 0; i < q.length; i++) { var a = q[i], ax = a % W; if (ax && D[a - 1] > ng && !nh[a - 1]) { nh[a - 1] = id; q.push(a - 1); } if (ax < W - 1 && D[a + 1] > ng && !nh[a + 1]) { nh[a + 1] = id; q.push(a + 1); } if (a >= W && D[a - W] > ng && !nh[a - W]) { nh[a - W] = id; q.push(a - W); } if (a < n - W && D[a + W] > ng && !nh[a + W]) { nh[a + W] = id; q.push(a + W); } } if (q.length > to[1]) to = [id, q.length]; }
  if (to[1] < n * 0.12) return null;
  // Bao lồi rồi bớt đỉnh tới khi còn 4: mỗi lần kéo dài hai cạnh kề của cạnh làm tăng diện tích ít nhất
  var P = []; for (j = 0; j < H; j++) { var l = -1, r = -1; for (i = 0; i < W; i++) if (nh[j * W + i] === to[0]) { if (l < 0) l = i; r = i; } if (l >= 0) P.push([l, j], [r + 1, j], [l, j + 1], [r + 1, j + 1]); }
  P.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); var nua = function (P) { var h = []; P.forEach(function (p) { while (h.length > 1 && vec(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); }); h.pop(); return h; }, h = nua(P).concat(nua(P.slice().reverse())), dt0 = dt(h);
  while (h.length > 4) { var tot = null; for (i = 0; i < h.length; i++) { var m = h.length, a1 = h[(i + m - 1) % m], b1 = h[i], c1 = h[(i + 1) % m], d1 = h[(i + 2) % m], g = giao(a1, b1, c1, d1); if (!g) continue; var th = Math.abs(vec(b1, c1, g)) / 2; if (!tot || th < tot[0]) tot = [th, i, g]; } if (!tot) return null; h[tot[1]] = tot[2]; h.splice((tot[1] + 1) % h.length, 1); }
  if (h.length !== 4) return null; var S4 = dt(h); if (S4 < n * 0.14 || S4 > n * 0.97 || to[1] / S4 < 0.9 || dt0 / S4 < 0.94) return null;
  h = h.map(function (p) { return [Math.max(0, Math.min(1, p[0] / W)), Math.max(0, Math.min(1, p[1] / H))]; });
  // Xếp: trên trái, trên phải, dưới phải, dưới trái; kéo vào trong một chút cho khỏi dính nền
  var tx = 0, ty = 0; h.forEach(function (p) { tx += p[0] / 4; ty += p[1] / 4; }); h.sort(function (a, b) { return Math.atan2((a[1] - ty) * H, (a[0] - tx) * W) - Math.atan2((b[1] - ty) * H, (b[0] - tx) * W); }); var d0 = 0, nhat = 9; h.forEach(function (p, i) { if (p[0] * W + p[1] * H < nhat * 1e6 && (!i || p[0] * W + p[1] * H < h[d0][0] * W + h[d0][1] * H)) d0 = i; }); h = h.slice(d0).concat(h.slice(0, d0));
  return { d: to[1] / S4, h: h.map(function (p) { return [p[0] + (tx - p[0]) * 0.008, p[1] + (ty - p[1]) * 0.008]; }) };
}
function kc(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }
function vec(a, b, c) { return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); }
function dt(h) { var s = 0; h.forEach(function (p, i) { var q = h[(i + 1) % h.length]; s += p[0] * q[1] - q[0] * p[1]; }); return Math.abs(s) / 2; }
// Giao của đường a→b kéo dài và d→c kéo dài, phải nằm phía ngoài cạnh bc
function giao(a, b, c, d) { var x1 = b[0] - a[0], y1 = b[1] - a[1], x2 = c[0] - d[0], y2 = c[1] - d[1], m = x1 * y2 - y1 * x2; if (Math.abs(m) < 1e-9) return null; var t = ((d[0] - a[0]) * y2 - (d[1] - a[1]) * x2) / m, u = ((d[0] - a[0]) * y1 - (d[1] - a[1]) * x1) / m; return t >= 1 - 1e-9 && u >= 1 - 1e-9 ? [a[0] + x1 * t, a[1] + y1 * t] : null; }
window.GachNhan = { nap: nap, tim: tim, goc: goc };
})();
