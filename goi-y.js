// Lọc mẫu theo vùng và chấm độ hợp. Quy tắc: .claude/skills/phoi-gach/references/quy-tac-phoi.md
(function () {
'use strict';
var SAN_VUON = /LYSON|PONGOUR|DATANLA|HOANGLIENSON|CLG/;
function dong(g) { var m = g.ma.match(/\d{2,6}([A-Z]+)/); return m ? m[1] : g.ma; }
function lab(g) {
  if (g.lab) return g.lab;
  var c = g.rgb.map(function (v) { v /= 255; return v > 0.04045 ? Math.pow((v + 0.055) / 1.055, 2.4) : v / 12.92; });
  var X = (0.4124 * c[0] + 0.3576 * c[1] + 0.1805 * c[2]) / 0.9505, Y = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2], Z = (0.0193 * c[0] + 0.1192 * c[1] + 0.9505 * c[2]) / 1.089;
  var f = function (t) { return t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116; };
  return (g.lab = [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))]);
}
// An toàn là điều kiện cứng: gạch ốp tường không lát nền, nền phòng tắm không dùng men bóng.
function hopVung(g, phong, vung) {
  var c = g.congNang, vuon = g.tinhNang === 'SÂN_VƯỜN' || SAN_VUON.test(g.ma) || /CỎ|SỎI/.test(g.van), tag = g.phong || [];
  if (c === 'HỒ_BƠI') return false;
  // Gạch tự chụp (gach-rieng.js): theo chỗ dùng người dùng đã chọn, nền phòng tắm và sân vẫn không nhận gạch bóng
  if (g.rieng) return vung === 'nen' ? g.cho !== 'tuong' && !(g.men === 'BÓNG' && (phong === 'tam' || phong === 'vuon')) : vung === 'vien' ? g.cho !== 'nen' && g.rong <= 150 : g.cho !== 'nen';
  // Sân vườn: nền phải chống trượt hoặc dành cho sân; tường là gạch ốp ngoại thất
  if (phong === 'vuon') {
    if (vung === 'nen') return c !== 'ỐP_TƯỜNG' && c !== 'TRANG_TRÍ' && c !== 'GẠCH_GỖ' && g.rong >= 150 && g.men !== 'BÓNG' && g.men !== 'DOUBLE_CHARGE' && (vuon || g.tinhNang === 'CHỐNG_TRƯỢT' || tag.indexOf('Sân vườn') >= 0);
    return c !== 'LÁT_NỀN' && c !== 'GẠCH_GỖ' && (tag.indexOf('Tường ngoại thất') >= 0 || (vuon && c === 'ỐP_TƯỜNG') || /ROCK|STONE/.test(g.ma));
  }
  if (vuon || g.chiAnh) return false;
  if (vung === 'nen') {
    if (!/ỐP_LÁT|LÁT_NỀN|GẠCH_GỖ/.test(c) || g.rong < 200) return false;
    return phong !== 'tam' || ((g.men === 'MỜ' || g.tinhNang === 'CHỐNG_TRƯỢT') && g.rong <= 600 && g.dai <= 800);
  }
  if (vung === 'vien') return c === 'TRANG_TRÍ' || g.rong <= 150;
  if (c === 'LÁT_NỀN') return false;
  if (vung === 'nhan') return true;
  return c !== 'TRANG_TRÍ' && g.dai <= 1200 && g.rong >= 150 && g.rong <= 600 && c !== 'GẠCH_GỖ';
}
// so(a,b): chênh sáng, chênh sắc, hai vân mạnh có đụng nhau không
function so(a, b) {
  var x = lab(a), y = lab(b);
  return { L: Math.abs(x[0] - y[0]), ab: Math.hypot(x[1] - y[1], x[2] - y[2]), dung: a.rung > 8 && b.rung > 8 && a.congNang !== 'TRANG_TRÍ' ? 1 : 0 };
}
function daPhoi(a, b) { return a.hop.indexOf(b.ma) >= 0; }
function diem(a, b, kieu) {
  if (a.ma === b.ma) return -999;
  var s = so(a, b), d = 100 - s.dung * 35;
  if (daPhoi(a, b)) d += 30;
  if (dong(a) === dong(b)) d += 8;
  if (b.gia > a.gia * 2.2) d -= 10;
  if (kieu === 'tuongphan') return d - Math.abs(s.L - 42) * 1.3 - s.ab * 0.9;
  if (kieu === 'noibat') return d - s.ab * 0.5 + Math.min(b.rung, 30) * 1.3 + (b.congNang === 'TRANG_TRÍ' ? 12 : 0);
  return d - Math.abs(s.L - 12) * 1.6 - s.ab * 2.4;
}
// Điểm để xếp danh sách mẫu: hợp với các vùng đang chọn
function diemChung(g, khac) {
  if (!khac.length) return -g.gia / 1e5;
  return khac.reduce(function (t, k) { return t + Math.max(diem(k, g, 'tong'), diem(k, g, 'tuongphan') - 8); }, 0) / khac.length;
}
function locDong(ds, n) { var c = {}; return ds.filter(function (x) { var k = dong(x.g); c[k] = (c[k] || 0) + 1; return c[k] <= 2; }).slice(0, n); }
function xep(ds, nen, kieu) { return locDong(ds.map(function (g) { return { g: g, d: diem(nen, g, kieu) }; }).sort(function (a, b) { return b.d - a.d; }), 24).map(function (x) { return x.g; }); }
function sacTen(g) { var l = lab(g), s = l[0] > 88 ? 'sáng' : l[0] > 62 ? 'vừa' : 'đậm', c = Math.hypot(l[1], l[2]); return (c < 5 ? 'trung tính' : l[2] > 3 ? 'ấm' : 'lạnh') + ', ' + s; }

function goiY(ds, phong, nen, vong) {
  var tg = phong === 'bep' ? 'duoi' : phong === 'vuon' ? 'tuong' : 'nhan', bo = function (g) { var B = {}; B[tg] = g; return B; };
  var kq = [], T = function (v) { return ds.filter(function (g) { return hopVung(g, phong, v) && g.ma !== nen.ma; }); };
  var lay = function (a) { return a.length ? a[vong % a.length] : null; };
  if (phong !== 'tam') {
    var N = T(tg).filter(function (g) { return phong === 'bep' ? lab(g)[0] > 60 && g.rung < 14 : g.congNang !== 'TRANG_TRÍ' || phong === 'khach'; });
    var hang = lay(N.filter(function (g) { return daPhoi(nen, g); }));
    if (hang) kq.push({ ten: 'Hãng đã phối', ly: 'Đồng Tâm đã phối hai mẫu này với nhau.', B: bo(hang) });
    [['tong', 'Cùng tông', 'Tường và nền cùng tông ' + sacTen(nen) + ', phòng trông rộng và dịu.', N],
     ['tuongphan', 'Tương phản', 'Tường và nền chênh sáng tối rõ, mảng tường nổi hẳn lên.', N],
     ['noibat', 'Vân nổi bật', 'Nền giữ vai trò phụ, vân của mảng tường là điểm nhìn chính.', N.filter(function (g) { return g.rung > 6; })]
    ].forEach(function (k) { var g = lay(xep(k[3].filter(function (x) { return !kq.some(function (q) { return q.B[tg].ma === x.ma; }); }), nen, k[0])); if (g) kq.push({ ten: k[1], ly: k[2], B: bo(g) }); });
    return kq;
  }
  // Phòng tắm: tường dưới và tường trên cùng khổ để đường ron thẳng nhau, trên sáng hơn dưới
  var W = T('duoi'), dung = {};
  var ban = function (d, muc) {
    var r = null, best = -1e9;
    W.forEach(function (t) {
      if (t.ma === d.ma || t.rong !== d.rong || t.dai !== d.dai) return;
      var cao = lab(t)[0] - lab(d)[0]; if (cao < 3) return;
      var s = so(d, t), p = -Math.abs(cao - muc) * 1.2 - s.ab * 2 - s.dung * 40 - t.rung + (daPhoi(d, t) ? 25 : 0) + (dong(d) === dong(t) ? 18 : 0);
      if (p > best) { best = p; r = t; }
    });
    return r;
  };
  var them = function (ten, ly, dsD, muc, phu) {
    for (var i = 0; i < dsD.length; i++) {
      var d = dsD[(i + vong) % dsD.length]; if (dung[d.ma]) continue;
      var t = ban(d, muc); if (!t) continue;
      dung[d.ma] = 1; var B = { duoi: d, tren: t }; if (phu) phu(B); kq.push({ ten: ten, ly: ly, B: B }); return;
    }
  };
  them('Hãng đã phối', 'Đồng Tâm khuyên dùng gạch tường này với nền đang chọn.', W.filter(function (g) { return daPhoi(nen, g); }), 12);
  them('Cùng tông', 'Nền và tường cùng tông ' + sacTen(nen) + ', tường trên sáng hơn nên phòng thoáng.', xep(W, nen, 'tong'), 10);
  them('Dưới đậm, trên sáng', 'Tường dưới đậm đỡ lộ vết bẩn, tường trên sáng kéo trần cao lên.', xep(W.filter(function (g) { return lab(g)[0] < 70; }), nen, 'tong'), 35);
  var V = xep(T('vien').filter(function (g) { return g.congNang === 'TRANG_TRÍ'; }), nen, 'noibat');
  them('Viền gạch bông', 'Tường đơn giản, dải gạch bông ở giữa làm điểm nhấn.', xep(W.filter(function (g) { return g.rung < 5; }), nen, 'tong').slice(3), 8, function (B) { B.vien = lay(V); });
  var M = xep(T('nhan').filter(function (g) { return g.rung > 6 && g.congNang !== 'TRANG_TRÍ' && g.rong >= 150; }), nen, 'noibat');
  them('Khu tắm nổi bật', 'Mảng vân mạnh chỉ nằm ở khu tắm, các tường còn lại giữ nhẹ.', xep(W.filter(function (g) { return g.rung < 5 && lab(g)[0] > 75; }), nen, 'tong').slice(6), 6, function (B) { B.nhan = lay(M); });
  return kq;
}
window.GoiY = { hopVung: hopVung, goiY: goiY, diemChung: diemChung, daPhoi: daPhoi, lab: lab, dong: dong };
})();
