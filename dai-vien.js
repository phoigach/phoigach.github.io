// Dải viền: gạch đậm chạy ngang quanh tường (nguyên viên hoặc cắt dải), kèm tính số viên, số thùng cho thợ.
// Dùng chung cho phòng 3D (ve-phong.js), xem 360° (xem-360.js) và trang link khách (xem.html).
(function () {
'use strict';
// Kiểu dải. chia3 = kiểu cũ "Chia tường 3 phần" (tường dưới, viền, tường trên), chỉ có trong 360°
var KIEU = [
  ['giuatran', '2 dải giữa + sát trần', 'Hai dải đậm ngang tầm mắt, hai dải mỏng sát trần'],
  ['xen', 'Xen hàng đậm', 'Một hàng đậm nguyên viên hoặc cắt đôi, một dải mỏng phía trên'],
  ['nua', 'Nửa dưới đậm', 'Phần dưới ốp gạch đậm, dải mỏng ở ranh giới, phía trên gạch nhạt'],
  ['tudo', 'Tự do', 'Tự chọn số hàng đậm từ dưới lên, số dải cắt và bề rộng dải'],
  ['chia3', 'Chia 3 phần', 'Tường dưới, viền, tường trên (kiểu cũ)']
];
var MAC = { giuatran: { t: -2 }, xen: { t: -4 }, nua: { t: -4 }, tudo: { t: 100, n: 3, k: 2, tran: 0 }, chia3: {} };
var CAT = 3; // mm mất đi mỗi đường cắt
function mac(c) { c = Object.assign({ kieu: 'giuatran', t: -2, n: 3, k: 2, tran: 1 }, c || {}); if (!KIEU.some(function (k) { return k[0] === c.kieu; })) c.kieu = 'giuatran'; c.n = Math.max(0, Math.min(20, Math.round(+c.n || 0))); c.k = Math.max(0, Math.min(6, Math.round(+c.k || 0))); c.tran = c.tran ? 1 : 0; c.t = +c.t || -2; c.h = +c.h === 2 ? 2 : 0; return c; }
function caoHang(z) { return z.ngang ? Math.min(z.g.rong, z.g.dai) : Math.max(z.g.rong, z.g.dai); }
// bề rộng một dải (mm): -2 = nửa viên, -4 = một phần tư viên, 0 = nguyên viên, số dương = mm
function beRong(c, gd) { var hd = Math.min(gd.rong, gd.dai); return c.t === 0 ? hd : c.t < 0 ? Math.round(hd / -c.t) : Math.min(hd, Math.max(20, Math.round(c.t))); }
// Hàng đậm cắt đôi (c.h = 2): mỗi viên cắt một đường giữa được 2 nửa, mỗi nửa cao (hd - CAT) / 2
function nuaVien(gd) { return Math.round((Math.min(gd.rong, gd.dai) - CAT) / 2); }
// Các dải tính từ sàn lên: {b: chân dải (mm), h: cao (mm), cat: dải cắt hay hàng nguyên viên, hang: số hàng nguyên viên, doi: hàng cắt đôi}
function hang(c, H, hc, gd) {
  c = mac(c); var hd = Math.min(gd.rong, gd.dai), t = beRong(c, gd), L = [], b0 = Math.max(hc, Math.round(1200 / hc) * hc);
  var them = function (b, h, cat, n, doi) { if (b >= 0 && b + h <= H - 5) L.push({ b: b, h: h, cat: cat, hang: n || 0, doi: !!doi }); };
  var tran = function () { them(H - 4 * t, t, true); them(H - 2 * t, t, true); };
  if (c.kieu === 'giuatran') { them(b0, t, true); them(b0 + 2 * t, t, true); if (c.tran) tran(); }
  else if (c.kieu === 'xen') { if (c.h === 2) { var hn = nuaVien(gd); them(b0 - hn, hn, false, 0, true); } else them(b0 - hd, hd, false, 1); them(b0 + t, t, true); }
  else if (c.kieu === 'nua') { var n = Math.max(1, Math.round(1200 / hd)); them(0, n * hd, false, n); them(n * hd + t, t, true); }
  else if (c.kieu === 'tudo') { var cs = c.n * hd; if (c.n) them(0, cs, false, c.n); for (var i = 0; i < c.k; i++) them(cs + (2 * i + 1) * t, t, true); if (c.tran) tran(); }
  return L;
}
// Đếm gạch dải cho một chiều dài tường (mm)
function dem(c, gd, Lmm, H, hc) {
  var L = hang(c, H, hc, gd), hd = Math.min(gd.rong, gd.dai), dd = Math.max(gd.rong, gd.dai), t = beRong(c, gd), moiHang = Math.ceil(Lmm / dd - 1e-6);
  var soHang = 0, soDai = 0, soDoi = 0, cao = 0; L.forEach(function (s) { cao += s.h; if (s.doi) soDoi++; else if (s.cat) soDai++; else soHang += s.hang; });
  var dai1 = t >= hd ? 1 : Math.max(1, Math.floor((hd + CAT) / (t + CAT)));
  return { L: L, t: t, soHang: soHang, soDai: soDai, moiHang: moiHang, dai1: dai1, vienNguyen: soHang * moiHang, dai: soDai * moiHang, vienCat: Math.ceil(soDai * moiHang / dai1 - 1e-6), soDoi: soDoi, hDoi: nuaVien(gd), vienDoi: Math.ceil(soDoi * moiHang / 2 - 1e-6), m2: cao * Lmm / 1e6 };
}
function m2v(g) { return g.rong * g.dai / 1e6; }
function cm(v) { return (Math.round(v / 10 * 10) / 10).toLocaleString('vi-VN'); }
function so(v) { return (Math.round(v * 100) / 100).toLocaleString('vi-VN'); }
// Tính cả phòng. kt = {D, R, C (m), cua (m²)}; hao = % hao hụt; tien = có tính tiền
function tinh(o) {
  var kt = o.kt, P = 2 * (kt.D + kt.R) * 1000, H = kt.C * 1000, gc = o.chinh.g, gd = o.dam, hc = caoHang(o.chinh), hao = (o.hao == null ? 5 : o.hao) / 100, d = dem(o.cfg, gd, P, H, hc), r = [];
  var dong = function (ten, g, m2, vien, ghi) { var thung = g.vien ? Math.ceil(vien / g.vien - 1e-6) : 0, mua = vien * m2v(g); r.push({ ten: ten, g: g, m2: m2, vien: vien, thung: thung, mua: mua, tien: g.gia ? mua * g.gia : 0, ghi: ghi || '' }); };
  if (o.nen) { var mn = kt.D * kt.R; dong('Gạch nền', o.nen.g, mn, Math.ceil(mn * (1 + hao) / m2v(o.nen.g) - 1e-6)); }
  var mc = Math.max(0, P * H / 1e6 - (kt.cua || 0) - d.m2); dong('Gạch tường chính', gc, mc, Math.ceil(mc * (1 + hao) / m2v(gc) - 1e-6));
  if (d.vienNguyen) dong('Gạch đậm nguyên viên', gd, d.soHang * Math.min(gd.rong, gd.dai) * P / 1e6, Math.ceil(d.vienNguyen * (1 + hao) - 1e-6), d.soHang + ' hàng × ' + d.moiHang + ' viên');
  if (d.vienDoi) dong('Gạch đậm cắt đôi', gd, d.soDoi * d.hDoi * P / 1e6, Math.ceil(d.vienDoi * (1 + hao) - 1e-6), d.soDoi + ' hàng × ' + d.moiHang + ' nửa viên, 1 viên cắt được 2 nửa ' + cm(d.hDoi) + ' cm');
  if (d.dai) dong('Gạch đậm cắt dải', gd, d.soDai * d.t * P / 1e6, Math.ceil(d.vienCat * (1 + hao) - 1e-6), d.dai + ' dải ' + cm(d.t) + ' cm (' + d.soDai + ' đường × ' + d.moiHang + '), 1 viên cắt được ' + d.dai1 + ' dải');
  var tong = r.reduce(function (s, x) { return s + x.tien; }, 0), cungMa = r.filter(function (x) { return x.g === gd; }), vd = cungMa.reduce(function (s, x) { return s + x.vien; }, 0);
  return { hang: r, tong: tong, d: d, P: P, dam: cungMa.length > 1 ? { vien: vd, thung: gd.vien ? Math.ceil(vd / gd.vien - 1e-6) : 0 } : null };
}
function chu(o, kq) {
  var k = KIEU.find(function (x) { return x[0] === o.cfg.kieu; }), kt = o.kt;
  return ['BẢNG GẠCH (Phối Gạch · Đồng Tâm)', 'Phòng ' + so(kt.D) + ' × ' + so(kt.R) + ' m, cao ' + so(kt.C) + ' m' + (kt.cua ? ', trừ cửa ' + so(kt.cua) + ' m²' : ''), 'Kiểu dải: ' + k[1] + (kq.d.soDoi ? ', hàng đậm cắt đôi' : '') + ', dải rộng ' + cm(kq.d.t) + ' cm']
    .concat(kq.hang.map(function (h) { return '- ' + h.ten + ' ' + h.g.ma + ': ' + so(h.m2) + ' m², ' + h.vien + ' viên' + (h.thung ? ' = ' + h.thung + ' thùng' : '') + (h.ghi ? ' (' + h.ghi + ')' : ''); }))
    .concat(kq.dam ? ['  Tổng gạch đậm ' + o.dam.ma + ': ' + kq.dam.vien + ' viên' + (kq.dam.thung ? ' = ' + kq.dam.thung + ' thùng' : '')] : [])
    .concat(o.tien && kq.tong ? ['Tạm tính: ' + Math.round(kq.tong).toLocaleString('vi-VN') + ' đ'] : [], ['Đã cộng hao hụt ' + (o.hao == null ? 5 : o.hao) + '%.']).join('\n');
}
// Mã ngắn để đưa vào link: kiểu_rộng_hàng_dải_trần[_2 nếu hàng đậm cắt đôi]
function ma(c) { c = mac(c); return [KIEU.findIndex(function (k) { return k[0] === c.kieu; }), c.t < 0 ? 'h' + -c.t : c.t, c.n, c.k, c.tran].concat(c.h ? [c.h] : []).join('_'); }
function doc(s) { var a = String(s || '').split('_'); if (a.length < 5 || !KIEU[+a[0]]) return null; return mac({ kieu: KIEU[+a[0]][0], t: a[1][0] === 'h' ? -(+a[1].slice(1)) : +a[1], n: +a[2], k: +a[3], tran: +a[4], h: +a[5] || 0 }); }
// Phòng 3D: phủ dải lên các ô tường chính. ds = danh sách ô của phòng, vung = các vùng tường được phủ
function phu2d(ds, B, H, vung) {
  if (!B.dai || !B.dai.cfg || B.dai.cfg.kieu === 'chia3') return ds;
  var chinh = B[vung[0]]; if (!chinh) return ds; var L = hang(B.dai.cfg, H, caoHang(chinh), B.dai.g), them = [];
  ds.forEach(function (r) { if (r.an || vung.indexOf(r.v) < 0 || r.m === 'san') return; L.forEach(function (s) { var y0 = Math.max(r.y, H - s.b - s.h), y1 = Math.min(r.y + r.h, H - s.b); if (y1 - y0 > 1) them.push({ v: 'dai', m: r.m, x: r.x, y: y0, w: r.w, h: y1 - y0 }); }); });
  var sau = ds.filter(function (r) { return r.v === 'nhan' && vung.indexOf('nhan') < 0; });
  return ds.filter(function (r) { return sau.indexOf(r) < 0; }).concat(them, sau);
}
// Dải cho tường 360°: danh sách lớp lát (y tính từ trần) để Xem.lat vẽ
function lop360(cfg, H, chinh, dam) { return [{ z: chinh }].concat(hang(cfg, H, caoHang(chinh), dam.g).map(function (s) { return { z: dam, y: H - s.b - s.h, h: s.h }; })); }

/* ---------- Bảng chọn dải viền + tính gạch ---------- */
var CSS = '#dv{position:fixed;inset:0;z-index:90;background:rgba(15,17,20,.55);display:flex;align-items:center;justify-content:center;font:14px/1.45 "Be Vietnam Pro",system-ui,sans-serif;color:#1d1f22}' +
  '#dv .dv-hop{background:#fff;border-radius:16px;width:min(980px,96vw);max-height:94vh;display:flex;flex-direction:column;box-shadow:0 20px 60px rgba(0,0,0,.35);overflow:hidden}' +
  '#dv header{display:flex;align-items:center;gap:10px;padding:14px 18px;border-bottom:1px solid #eee}#dv header b{font-size:17px;flex:1}#dv header small{color:#777;font-weight:400;display:block;font-size:12.5px}' +
  '#dv .dv-x{border:0;background:#f2f2f2;width:34px;height:34px;border-radius:50%;font-size:20px;cursor:pointer}' +
  '#dv .dv-than{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:18px;padding:16px 18px;overflow:auto}' +
  '#dv .dv-hinh{position:sticky;top:0;align-self:start}#dv svg{width:100%;height:auto;aspect-ratio:600/340;border-radius:10px;background:#f4f2ee;display:block}#dv .dv-chu{font-size:12.5px;color:#666;margin:8px 2px 0}' +
  '#dv h4{margin:12px 0 6px;font-size:13px;text-transform:uppercase;letter-spacing:.04em;color:#8a6d3b}#dv h4:first-child{margin-top:0}' +
  '#dv .dv-chips{display:flex;flex-wrap:wrap;gap:6px}#dv .dv-chips button{border:1px solid #d9d6cf;background:#fff;border-radius:999px;padding:6px 12px;cursor:pointer;font:inherit;font-size:13px}#dv .dv-chips button[aria-pressed=true]{background:#1d1f22;color:#fff;border-color:#1d1f22}' +
  '#dv label.dv-o{display:inline-flex;align-items:center;gap:6px;font-size:13px;margin:4px 12px 4px 0}#dv input[type=number]{width:70px;padding:6px 8px;border:1px solid #d9d6cf;border-radius:8px;font:inherit}#dv input[type=search]{width:100%;padding:7px 10px;border:1px solid #d9d6cf;border-radius:8px;font:inherit;margin-top:6px}' +
  '#dv .dv-ds{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px}#dv .dv-ds button{flex:0 0 74px;border:2px solid transparent;border-radius:10px;padding:0;background:#fafafa;cursor:pointer;font:inherit;font-size:10.5px;line-height:1.2;text-align:center;overflow:hidden}#dv .dv-ds button[aria-pressed=true]{border-color:#c9a24b}#dv .dv-ds img{width:100%;height:46px;object-fit:cover;display:block}#dv .dv-ds span{display:block;padding:3px 2px;word-break:break-all}' +
  '#dv table{width:100%;border-collapse:collapse;font-size:13px}#dv td,#dv th{padding:6px 4px;border-bottom:1px solid #eee;text-align:left;vertical-align:top}#dv th{font-weight:600;color:#777;font-size:12px}#dv td.s{text-align:right;white-space:nowrap}#dv td small{display:block;color:#888;font-size:11.5px}#dv tr.tong td{font-weight:700;border-bottom:0}' +
  '#dv footer{display:flex;gap:8px;flex-wrap:wrap;padding:12px 18px;border-top:1px solid #eee;justify-content:flex-end}#dv footer button{border:1px solid #d9d6cf;background:#fff;border-radius:10px;padding:9px 14px;cursor:pointer;font:inherit;font-weight:600}#dv footer .dv-ap{background:#1d1f22;color:#fff;border-color:#1d1f22}#dv footer .dv-tat{margin-right:auto;color:#a33}' +
  '#dv .dv-bao{font-size:12.5px;color:#2d7a3e;min-height:18px;margin-top:6px}' +
  '@media(max-width:700px){#dv{align-items:flex-end}#dv .dv-hop{width:100vw;max-height:92vh;border-radius:16px 16px 0 0}#dv .dv-than{grid-template-columns:minmax(0,1fr);padding:12px}#dv header small{font-size:11.5px}#dv .dv-hinh{position:static}#dv svg{max-height:34vh;object-fit:contain}#dv footer{padding:10px 12px}#dv footer button{flex:1;padding:10px 8px}#dv footer .dv-tat{flex-basis:100%;margin:0}}';
function sangDo(g) { var c = g.rgb || [200, 200, 200]; return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
function dong(g) { return g.ma.replace(/\d+[^A-Z]*$/, ''); }
// Gợi ý gạch dải: cùng dòng sản phẩm, đậm hơn gạch chính lên trước; rồi cùng cỡ; rồi mã khác
function goiY(ds, gc) {
  var s0 = sangDo(gc), d0 = dong(gc);
  return ds.filter(function (g) { return g.ma !== gc.ma; }).map(function (g) { var diem = (dong(g) === d0 ? 0 : 1000) + (g.rong === gc.rong && g.dai === gc.dai ? 0 : 300) - Math.min(120, Math.abs(s0 - sangDo(g))) * 2; return { g: g, d: diem }; })
    .sort(function (a, b) { return a.d - b.d; }).map(function (x) { return x.g; });
}
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
// o = { chinh: {g,ngang}, nen?, dam?: gạch, cfg?, kt: {D,R,C,cua}, ds: [gạch tường], hao, tien, co3 (có kiểu chia 3), ap(cfg, g, kt), tat() }
function mo(o) {
  if (document.getElementById('dv')) return;
  if (!document.getElementById('dv-css')) { var st = document.createElement('style'); st.id = 'dv-css'; st.textContent = CSS; document.head.appendChild(st); }
  var cfg = mac(o.cfg), kt = Object.assign({ D: 4, R: 3, C: 2.8, cua: 1.6 }, o.kt), lst = goiY(o.ds || [], o.chinh.g), dam = o.dam || lst[0], tk = '', hien = 18, cu = document.activeElement;
  var d = document.createElement('div'); d.id = 'dv'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Dải viền và tính gạch');
  d.innerHTML = '<div class="dv-hop"><header><b>Dải viền<small>Gạch chính ' + esc(o.chinh.g.ma) + ' · chọn kiểu, gạch dải, kích thước phòng để tính số viên, số thùng</small></b><button class="dv-x" aria-label="Đóng">×</button></header>' +
    '<div class="dv-than"><div class="dv-hinh"><svg viewBox="0 0 600 340" role="img" aria-label="Hình mặt tường có dải viền"></svg><p class="dv-chu"></p></div><div>' +
    '<h4>Kiểu dải</h4><div class="dv-chips dv-kieu"></div>' +
    '<div class="dv-tudo"><label class="dv-o">Hàng đậm từ dưới lên <input type="number" min="0" max="20" data-k="n"></label><label class="dv-o">Số dải cắt <input type="number" min="0" max="6" data-k="k"></label></div>' +
    '<div class="dv-doi"><h4>Hàng đậm</h4><div class="dv-chips dv-hd"></div></div>' +
    '<label class="dv-o dv-tran"><input type="checkbox" data-k="tran"> Thêm 2 dải mỏng sát trần</label>' +
    '<div class="dv-rong"><h4>Bề rộng dải cắt</h4><div class="dv-chips dv-day"></div><label class="dv-o">hoặc nhập <input type="number" min="2" max="60" step="0.5" data-k="cm" inputmode="decimal"> cm</label></div>' +
    '<h4>Gạch dải</h4><div class="dv-ds"></div><input type="search" placeholder="Tìm mã gạch dải" aria-label="Tìm mã gạch dải">' +
    '<h4>Kích thước phòng (m)</h4><div><label class="dv-o">Dài <input type="number" min="0.5" max="50" step="0.1" data-kt="D" inputmode="decimal"></label><label class="dv-o">Rộng <input type="number" min="0.5" max="50" step="0.1" data-kt="R" inputmode="decimal"></label><label class="dv-o">Cao <input type="number" min="1.5" max="6" step="0.05" data-kt="C" inputmode="decimal"></label><label class="dv-o">Trừ cửa <input type="number" min="0" max="60" step="0.1" data-kt="cua" inputmode="decimal"> m²</label></div>' +
    '<h4>Số gạch cần mua</h4><div class="dv-bang"></div><div class="dv-bao" aria-live="polite"></div></div></div>' +
    '<footer>' + (o.tat ? '<button class="dv-tat">Bỏ dải viền</button>' : '') + '<button class="dv-chep">Chép bảng</button><button class="dv-gui">Gửi cho thợ</button><button class="dv-ap">Áp dụng vào phòng</button></footer></div>';
  document.body.appendChild(d);
  var $ = function (s) { return d.querySelector(s); }, bao = function (t) { $('.dv-bao').textContent = t; clearTimeout(bao.h); bao.h = setTimeout(function () { $('.dv-bao').textContent = ''; }, 3500); };
  d.querySelectorAll('[data-kt]').forEach(function (i) { i.value = kt[i.dataset.kt]; });
  var kq, ve = function () {
    var la = cfg.kieu === 'chia3';
    $('.dv-kieu').innerHTML = KIEU.filter(function (k) { return k[0] !== 'chia3' || o.co3; }).map(function (k) { return '<button data-kieu="' + k[0] + '" aria-pressed="' + (k[0] === cfg.kieu) + '" title="' + k[2] + '">' + k[1] + '</button>'; }).join('');
    $('.dv-doi').hidden = cfg.kieu !== 'xen'; $('.dv-hd').innerHTML = [[0, 'Nguyên viên'], [2, 'Cắt đôi (1/2 viên)']].map(function (x) { return '<button data-h="' + x[0] + '" aria-pressed="' + (cfg.h === x[0]) + '">' + x[1] + '</button>'; }).join('');
    $('.dv-tudo').hidden = cfg.kieu !== 'tudo'; $('.dv-tran').hidden = !(cfg.kieu === 'tudo' || cfg.kieu === 'giuatran'); $('.dv-rong').hidden = la;
    $('[data-k=n]').value = cfg.n; $('[data-k=k]').value = cfg.k; $('[data-k=tran]').checked = !!cfg.tran; $('[data-k=cm]').value = cfg.t > 0 ? cfg.t / 10 : '';
    $('.dv-day').innerHTML = [[-2, '1/2 viên'], [-4, '1/4 viên'], [0, 'Nguyên viên']].map(function (x) { return '<button data-t="' + x[0] + '" aria-pressed="' + (cfg.t === x[0]) + '">' + x[1] + '</button>'; }).join('');
    var l = lst.filter(function (g) { return !tk || g.ma.replace(/[.\-\s]/g, '').indexOf(tk) >= 0; });
    if (dam && l.indexOf(dam) < 0) l.unshift(dam); else if (dam) { l.splice(l.indexOf(dam), 1); l.unshift(dam); }
    $('.dv-ds').innerHTML = l.slice(0, hien).map(function (g) { return '<button data-ma="' + esc(g.ma) + '" aria-pressed="' + (g === dam) + '"><img src="' + VePhong.anhNho(g) + '" onerror="this.onerror=null;this.src=\'' + g.anh[0] + '\'" alt="" loading="lazy"><span>' + esc(g.ma) + '</span></button>'; }).join('') + (l.length > hien ? '<button class="dv-them" style="flex-basis:60px">Thêm</button>' : '');
    veHinh(); veBang();
  };
  var veHinh = function () {
    var svg = $('svg'), W = 600, Hp = 340, H = kt.C * 1000, k = Hp / H, gc = o.chinh.g, hc = caoHang(o.chinh), wc = o.chinh.ngang ? Math.max(gc.rong, gc.dai) : Math.min(gc.rong, gc.dai), Wmm = W / k;
    var pat = function (id, g, w, h) { return '<pattern id="' + id + '" patternUnits="userSpaceOnUse" width="' + w * k + '" height="' + h * k + '" y="' + (Hp % (h * k)) + '"><image href="' + g.anh[0] + '" width="' + w * k + '" height="' + h * k + '" preserveAspectRatio="none"/><rect width="' + w * k + '" height="' + h * k + '" fill="none" stroke="rgba(0,0,0,.28)" stroke-width="1"/></pattern>'; };
    var s = '<defs>' + pat('dvc', gc, wc, hc) + (dam ? pat('dvd', dam, Math.max(dam.rong, dam.dai), Math.min(dam.rong, dam.dai)) : '') + '</defs><rect width="' + W + '" height="' + Hp + '" fill="url(#dvc)"/>';
    if (dam && cfg.kieu !== 'chia3') hang(cfg, H, hc, dam).forEach(function (x) { s += '<rect x="0" y="' + ((H - x.b - x.h) * k) + '" width="' + W + '" height="' + (x.h * k) + '" fill="url(#dvd)"/>'; });
    else if (dam) { var y = (H - 1200) * k, h = Math.min(dam.rong, dam.dai) * k; s += '<rect x="0" y="' + (y - h) + '" width="' + W + '" height="' + h + '" fill="url(#dvd)"/>'; }
    s += '<line x1="0" y1="' + (Hp - 1) + '" x2="' + W + '" y2="' + (Hp - 1) + '" stroke="#555" stroke-width="2"/><text x="8" y="' + (Hp - 8) + '" font-size="12" fill="#333" stroke="#fff" stroke-width="3" paint-order="stroke">Một đoạn tường mẫu, cao ' + so(kt.C) + ' m</text>';
    svg.innerHTML = s; var kk = KIEU.find(function (x) { return x[0] === cfg.kieu; }); $('.dv-chu').textContent = (cfg.kieu === 'xen' ? (cfg.h ? 'Một hàng đậm cắt đôi (1/2 viên), một dải mỏng phía trên' : 'Một hàng đậm nguyên viên, một dải mỏng phía trên') : kk[2]) + (dam && cfg.kieu !== 'chia3' ? '. Dải cắt rộng ' + cm(beRong(cfg, dam)) + ' cm.' : '.');
  };
  var veBang = function () {
    if (!dam) { $('.dv-bang').innerHTML = '<p>Chưa có gạch dải phù hợp.</p>'; kq = null; return; }
    kq = tinh({ cfg: cfg.kieu === 'chia3' ? mac({ kieu: 'xen', t: 0 }) : cfg, kt: kt, chinh: o.chinh, nen: o.nen, dam: dam, hao: o.hao });
    var t = '<table><tr><th>Loại gạch</th><th style="text-align:right">m²</th><th style="text-align:right">Viên</th><th style="text-align:right">Thùng</th>' + (o.tien ? '<th style="text-align:right">Tiền</th>' : '') + '</tr>' +
      kq.hang.map(function (h) { return '<tr><td><b>' + h.ten + '</b><small>' + esc(h.g.ma) + (h.ghi ? ' · ' + h.ghi : '') + '</small></td><td class="s">' + so(h.m2) + '</td><td class="s">' + h.vien.toLocaleString('vi-VN') + '</td><td class="s">' + (h.thung || '–') + '</td>' + (o.tien ? '<td class="s">' + (h.g.gia ? Math.round(h.tien).toLocaleString('vi-VN') + ' đ' : 'Liên hệ') + '</td>' : '') + '</tr>'; }).join('') +
      (kq.dam ? '<tr><td colspan="2"><small>Tổng gạch đậm ' + esc(dam.ma) + '</small></td><td class="s">' + kq.dam.vien + '</td><td class="s">' + (kq.dam.thung || '–') + '</td>' + (o.tien ? '<td></td>' : '') + '</tr>' : '') +
      (o.tien ? '<tr class="tong"><td colspan="4">Tạm tính</td><td class="s">' + Math.round(kq.tong).toLocaleString('vi-VN') + ' đ</td></tr>' : '') + '</table><p class="dv-chu">Đã cộng hao hụt ' + (o.hao == null ? 5 : o.hao) + '%. Số thùng làm tròn lên. ' + (o.tien ? 'Tiền tính theo m² mua × giá niêm yết.' : '') + '</p>';
    $('.dv-bang').innerHTML = t;
  };
  var dongLai = function () { d.remove(); removeEventListener('keydown', phim, true); cu && cu.focus && cu.focus(); };
  var phim = function (e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); dongLai(); } };
  addEventListener('keydown', phim, true);
  d.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (e.target === d) return dongLai(); if (!b) return;
    if (b.dataset.kieu) { cfg = mac(Object.assign({}, cfg, MAC[b.dataset.kieu], { kieu: b.dataset.kieu })); ve(); }
    else if (b.dataset.t != null) { cfg.t = +b.dataset.t; ve(); }
    else if (b.dataset.h != null) { cfg.h = +b.dataset.h; ve(); }
    else if (b.dataset.ma) { dam = lst.concat(o.ds || []).find(function (g) { return g.ma === b.dataset.ma; }) || dam; ve(); }
    else if (b.classList.contains('dv-them')) { hien += 18; ve(); }
    else if (b.classList.contains('dv-x')) dongLai();
    else if (b.classList.contains('dv-tat')) { o.tat(); dongLai(); }
    else if (b.classList.contains('dv-ap')) { if (dam) { o.ap(cfg, dam, kt); dongLai(); } }
    else if (b.classList.contains('dv-chep') || b.classList.contains('dv-gui')) {
      if (!kq) return; var txt = chu({ cfg: cfg, kt: kt, dam: dam, hao: o.hao, tien: o.tien }, kq), gui = b.classList.contains('dv-gui');
      if (gui && navigator.share) return navigator.share({ title: 'Bảng gạch dải viền', text: txt }).catch(function () {});
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { bao(gui ? 'Đã chép bảng, dán vào Zalo để gửi cho thợ.' : 'Đã chép bảng gạch.'); }, function () { window.prompt('Chép bảng gạch:', txt); });
    }
  });
  d.addEventListener('input', function (e) {
    var i = e.target;
    if (i.type === 'search') { tk = i.value.trim().toUpperCase().replace(/[.\-\s]/g, ''); hien = 18; return ve(); }
    if (i.dataset.kt) { var v = parseFloat(String(i.value).replace(',', '.')); if (v > 0 || i.dataset.kt === 'cua' && v >= 0) { kt[i.dataset.kt] = v; veHinh(); veBang(); } return; }
    if (i.dataset.k === 'cm') { var c = parseFloat(String(i.value).replace(',', '.')); if (c >= 2) { cfg.t = Math.round(c * 10); d.querySelectorAll('.dv-day button').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); }); veHinh(); veBang(); } return; }
    if (i.dataset.k === 'tran') cfg.tran = i.checked ? 1 : 0; else if (i.dataset.k) cfg[i.dataset.k] = +i.value; cfg = mac(cfg); veHinh(); veBang();
  });
  $('.dv-x').focus(); requestAnimationFrame(function () { setTimeout(ve, 0); });
}
window.DaiVien = { KIEU: KIEU, mac: mac, hang: hang, dem: dem, tinh: tinh, chu: chu, ma: ma, doc: doc, phu2d: phu2d, lop360: lop360, mo: mo, caoHang: caoHang, beRong: beRong };
})();
