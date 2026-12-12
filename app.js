(function () {
'use strict';
var $ = function (id) { return document.getElementById(id); };
var VUNG = {
  khach: [['nen', 'Nền'], ['nhan', 'Tường tivi']],
  ngu: [['nen', 'Nền'], ['nhan', 'Tường đầu giường']],
  bep: [['nen', 'Nền'], ['duoi', 'Tường bếp']],
  tam: [['nen', 'Nền'], ['duoi', 'Tường dưới'], ['vien', 'Viền'], ['tren', 'Tường trên'], ['nhan', 'Khu tắm']]
};
var MAC_DINH = {
  khach: { nen: '8080NAPOLEON014', nhan: '4080CARARAS001' },
  ngu: { nen: '20120BANYAN004', nhan: '8080BARI001' },
  bep: { nen: '6060SICILY002', duoi: '3060CLOUD001' },
  tam: { nen: '6060VAMCOTAY004', duoi: '3060AMBER008', vien: '2020HOAMY009', tren: '3060AMBER007' }
};
var KIEU = { thang: 'Thẳng', sole2: 'So le 1/2', sole3: 'So le 1/3', cheo: 'Chéo 45°', xuongca: 'Xương cá' };
var HAO = { thang: CAU_HINH.haoHut, sole2: CAU_HINH.haoHut + 2, sole3: CAU_HINH.haoHut + 2, cheo: CAU_HINH.haoHut + 5, xuongca: CAU_HINH.haoHut + 7 };
var TEN_RON = { cung: 'Cùng màu', trang: 'Trắng', xam: 'Xám', den: 'Đen' };
var DS = [], THEO = {}, BO_HANG = [], bv, phong = 'khach', vung = 'nen', vong = 0, hien = 24, goi = [];
var BO = { khach: {}, ngu: {}, bep: {}, tam: {} }, M2 = { khach: {}, ngu: {}, bep: {}, tam: {} };

/* ---------- tiện ích ---------- */
function tien(n) { return Math.round(n).toLocaleString('vi-VN') + ' đ'; }
function so(n) { return (Math.round(n * 10) / 10).toLocaleString('vi-VN'); }
function cm(g) { return g.rong / 10 + '×' + g.dai / 10; }
function chuMen(g) { return { 'BÓNG': 'men bóng', 'MỜ': 'men mờ', 'DOUBLE_CHARGE': 'hai da, bóng kính', 'ĐỒNG_CHẤT': 'đồng chất' }[g.men] || ''; }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
var hen; function bao(t) { var b = $('bao'); b.textContent = t; b.hidden = false; clearTimeout(hen); hen = setTimeout(function () { b.hidden = true; }, 3200); }
function tim(ma) { return THEO[ma] || DS.find(function (g) { return g.ma.indexOf(ma) === 0; }) || null; }
function nho(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem('pg_' + k)); localStorage.setItem('pg_' + k, JSON.stringify(v)); return true; } catch (e) { return v === undefined ? null : false; } }
function tenVung(p, v) { return VUNG[p].find(function (x) { return x[0] === v; })[1]; }

/* ---------- bộ phối ---------- */
// Mỗi vùng: {g, kieu, ngang, ron}. Gạch chữ nhật: nền đặt dọc theo phòng, tường đặt nằm ngang.
function dat(g, v, cu) {
  var go = g.congNang === 'GẠCH_GỖ', cn = g.rong !== g.dai;
  var o = { g: g, kieu: go ? 'sole3' : 'thang', ngang: v !== 'nen', ron: cu ? cu.ron : 'cung' };
  if (cu && kieuDuoc(g, v).indexOf(cu.kieu) >= 0 && cu.g.rong === g.rong && cu.g.dai === g.dai) { o.kieu = cu.kieu; o.ngang = cu.ngang; }
  if (!cn) o.ngang = true;
  return o;
}
function kieuDuoc(g, v) {
  if (v === 'vien') return ['thang'];
  var r = ['thang'], cn = g.rong !== g.dai, tl = g.dai / g.rong;
  if (cn && tl < 4) r.push('sole2');
  if (cn && g.dai >= 800) r.push('sole3');
  if (!cn) r.push('cheo');
  if (cn && (tl >= 4 || g.dai <= 300)) r.push('xuongca');
  return r;
}
// Tường trên để trống thì dùng tiếp gạch tường dưới (ốp cao tới trần)
function boVe() {
  var b = Object.assign({}, BO[phong]);
  if (phong === 'tam' && b.duoi && !b.tren) b.tren = b.duoi;
  return b;
}
// Diện tích theo phòng mẫu, trừ phần bị vùng sau che. Phòng tắm cộng thêm mặt tường có cửa.
function m2Mau(p) {
  var b = Object.assign({}, BO[p]), gop = p === 'tam' && b.duoi && !b.tren; if (gop) b.tren = b.duoi;
  var o = VePhong.PHONG[p].o(b).filter(function (r) { return !r.an && b[r.v]; }), kq = {};
  o.forEach(function (r, i) {
    var s = r.w * r.h;
    o.slice(i + 1).forEach(function (q) {
      if (q.m !== r.m) return;
      s -= Math.max(0, Math.min(r.x + r.w, q.x + q.w) - Math.max(r.x, q.x)) * Math.max(0, Math.min(r.y + r.h, q.y + q.h) - Math.max(r.y, q.y));
    });
    if (p === 'tam' && r.m === 'sau' && r.v !== 'nhan') s += 2000 * r.h + (r.v === 'tren' ? 800 * 500 : 0); // cửa 0,8 × 2,1 m
    var v = gop && r.v === 'tren' ? 'duoi' : r.v;
    kq[v] = (kq[v] || 0) + s / 1e6;
  });
  return kq;
}
function tinh(p) {
  var mau = m2Mau(p), hang = [], tong = 0;
  VUNG[p].forEach(function (x) {
    var b = BO[p][x[0]]; if (!b) return;
    var m2 = M2[p][x[0]] != null ? M2[p][x[0]] : Math.round((mau[x[0]] || 0) * 10) / 10;
    var mua = m2 * (1 + HAO[b.kieu] / 100), vien = Math.ceil(mua / (b.g.rong * b.g.dai / 1e6) - 1e-6), t = mua * b.g.gia;
    tong += t;
    hang.push({ v: x[0], ten: x[1], b: b, m2: m2, mua: mua, vien: vien, thung: b.g.vien ? Math.ceil(vien / b.g.vien) : 0, tien: t });
  });
  return { hang: hang, tong: tong };
}

/* ---------- vẽ hình ---------- */
function co() { var r = $('khung').getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2), k = Math.min(1, 1200 / (r.width * d)); return [Math.max(1, r.width * d * k), Math.max(1, r.height * d * k)]; }
var lanVe = 0;
function dungHinh() {
  var lan = ++lanVe; $('dang').hidden = false;
  return bv.lat(phong, boVe()).then(function (thieu) {
    if (thieu === false || lan !== lanVe) return;
    if (thieu.length) bao('Chưa tải được ảnh: ' + thieu.join(', ') + '. Đang vẽ bằng màu trung bình.');
    veLai();
  }).then(function () { if (lan === lanVe) $('dang').hidden = true; })
    .catch(function (e) { console.error(e); $('dang').hidden = true; bao('Chưa dựng được hình. Kiểm tra mạng rồi thử lại.'); });
}
function veLai() { var c = co(); bv.ve(c[0], c[1]); }
function xoay(d) {
  var g = Math.max(0, Math.min(2, bv.goc + d)); if (g === bv.goc) return;
  $('dang').hidden = false; bv.xoay(g).then(function (ok) { if (ok) { veLai(); $('dang').hidden = true; } });
  $('g-trai').disabled = g === 0; $('g-phai').disabled = g === 2;
}

/* ---------- giao diện ---------- */
function vePhongTab() {
  $('phong').innerHTML = Object.keys(VUNG).map(function (p) { return '<button role="tab" data-p="' + p + '" aria-selected="' + (p === phong) + '">' + VePhong.PHONG[p].ten + '</button>'; }).join('');
}
function veVung() {
  $('vung').innerHTML = VUNG[phong].map(function (x) {
    var b = BO[phong][x[0]];
    return '<button data-v="' + x[0] + '" aria-pressed="' + (x[0] === vung) + '"><span class="o' + (b ? '' : ' trong') + '"' + (b ? ' style="background-image:url(' + b.g.anh[0] + ')"' : '') + '></span><span><b>' + x[1] + '</b><small>' + (b ? esc(b.g.ma) : x[0] === 'tren' ? 'Như tường dưới' : 'Chưa ốp') + '</small></span></button>';
  }).join('');
}
function chips(k, ds, ten, dang) { return ds.map(function (v) { return '<button class="chip" data-k="' + k + '" data-x="' + v + '" aria-pressed="' + (String(v) === String(dang)) + '">' + ten[v] + '</button>'; }).join(''); }
function veChon() {
  var b = BO[phong][vung], t = tenVung(phong, vung), h;
  if (!b) h = '<div class="ten"><div><b>' + t + '</b><p>' + (vung === 'tren' ? 'Đang dùng tiếp gạch tường dưới. Chọn mẫu khác bên dưới nếu muốn.' : 'Chưa có gạch. Chọn một mẫu bên dưới.') + '</p></div></div>';
  else {
    var g = b.g, kd = kieuDuoc(g, vung);
    h = '<div class="ten"><div><b>' + t + ': ' + esc(g.ma) + '</b><p>' + cm(g) + ' cm, ' + chuMen(g) + (g.tinhNang === 'KHÁNG_KHUẨN' ? ', kháng khuẩn' : '') + '. ' + tien(g.gia) + '/m²</p></div>' + (vung !== 'nen' && vung !== 'duoi' ? '<button class="bo" data-k="bo">Bỏ ra</button>' : '') + '</div>';
    if (kd.length > 1) h += '<div class="hang"><span class="nhan">Kiểu lát</span>' + chips('kieu', kd, KIEU, b.kieu) + '</div>';
    if (g.rong !== g.dai && b.kieu !== 'xuongca') h += '<div class="hang"><span class="nhan">Đặt viên</span>' + chips('ngang', [true, false], vung === 'nen' ? { true: 'Ngang phòng', false: 'Dọc phòng' } : { true: 'Nằm ngang', false: 'Đứng' }, b.ngang) + '</div>';
    h += '<div class="hang"><span class="nhan">Màu ron</span>' + chips('ron', Object.keys(TEN_RON), TEN_RON, b.ron) + '</div>';
  }
  $('dang-chon').innerHTML = h + '<div style="height:14px"></div>';
}
function khacVung() { return VUNG[phong].filter(function (x) { return x[0] !== vung && BO[phong][x[0]]; }).map(function (x) { return BO[phong][x[0]].g; }); }
function dsHop() { return DS.filter(function (g) { return GoiY.hopVung(g, phong, vung); }); }
function veLoc() {
  var d = dsHop(), dem = function (f) { var o = {}; d.forEach(function (g) { var k = f(g); if (k) o[k] = (o[k] || 0) + 1; }); return o; };
  var dien = function (id, ten, o, nhan) {
    var cu = $(id).value, k = Object.keys(o).sort(function (a, b) { return o[b] - o[a]; });
    $(id).innerHTML = '<option value="">' + ten + '</option>' + k.map(function (x) { return '<option value="' + x + '">' + nhan(x) + ' (' + o[x] + ')</option>'; }).join('');
    $(id).value = o[cu] ? cu : '';
  };
  var dep = function (s) { s = s.replace(/^VÂN_/, '').replace(/_/g, ' ').toLowerCase(); return s.charAt(0).toUpperCase() + s.slice(1); };
  dien('l-kho', 'Mọi khổ', dem(function (g) { return cm(g); }), function (x) { return x; });
  dien('l-mau', 'Mọi màu', dem(function (g) { return g.mau; }), dep);
  dien('l-van', 'Mọi vân', dem(function (g) { return g.van; }), dep);
}
function veGach() {
  var q = $('tim').value.toUpperCase().replace(/\s/g, ''), k = $('l-kho').value, m = $('l-mau').value, v = $('l-van').value, khac = khacVung(), dang = BO[phong][vung];
  var d = dsHop().filter(function (g) { return (!q || g.ma.indexOf(q) >= 0) && (!k || cm(g) === k) && (!m || g.mau === m) && (!v || g.van === v); });
  d = d.map(function (g) { return { g: g, d: GoiY.diemChung(g, khac) }; }).sort(function (a, b) { return b.d - a.d; }).map(function (x) { return x.g; });
  $('ds-gach').innerHTML = d.slice(0, hien).map(function (g) {
    var h = khac.some(function (x) { return GoiY.daPhoi(x, g); });
    return '<button class="the" data-ma="' + esc(g.ma) + '" aria-pressed="' + (!!dang && dang.g.ma === g.ma) + '"><i data-u="' + g.anh[0] + '" style="background-color:rgb(' + g.rgb + ')"></i>' + (h ? '<span class="dau">Hãng phối</span>' : '') + '<b>' + esc(g.ma) + '</b><small>' + cm(g) + ' cm</small><small>' + tien(g.gia) + '/m²</small></button>';
  }).join('') || '<p style="grid-column:1/-1">Không có mẫu nào khớp. Thử bỏ bớt điều kiện lọc.</p>';
  $('them').hidden = d.length <= hien;
  luoi($('ds-gach'));
}
// Chỉ tải ảnh mẫu khi cuộn tới
var mat = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.style.backgroundImage = 'url(' + e.target.dataset.u + ')'; mat.unobserve(e.target); } }); }, { rootMargin: '300px' }) : null;
function luoi(g) { g.querySelectorAll('[data-u]').forEach(function (i) { if (mat) mat.observe(i); else i.style.backgroundImage = 'url(' + i.dataset.u + ')'; }); }
function veGoi(moi) {
  var nen = BO[phong].nen; if (!nen) return;
  if (moi) goi = GoiY.goiY(DS, phong, nen.g, vong);
  $('ds-goi').innerHTML = goi.map(function (x, i) {
    var dung = VUNG[phong].every(function (v) { v = v[0]; if (v === 'nen') return true; var a = BO[phong][v], b = x.B[v]; return (!a && !b) || (a && b && a.g.ma === b.ma); });
    var ds = [nen.g].concat(Object.keys(x.B).map(function (k) { return x.B[k]; }));
    return '<button class="goi" data-i="' + i + '" aria-pressed="' + dung + '"><span>' + ds.map(function (g) { return '<i style="background-image:url(' + g.anh[0] + ')"></i>'; }).join('') + '</span><b>' + x.ten + '</b><small>' + x.ly + '</small></button>';
  }).join('');
}
function veBang() {
  var t = tinh(phong), link = BO_HANG.filter(function (x) { var c = t.hang.map(function (h) { return h.b.g.ma; }); return x.ma.filter(function (m) { return c.indexOf(m) >= 0; }).length > 1; });
  $('bang').innerHTML = '<table><tr><th>Vùng</th><th>m²</th><th>Thành tiền</th></tr>' + t.hang.map(function (h) {
    return '<tr><td><b>' + h.ten + '</b><small>' + esc(h.b.g.ma) + '</small><small>' + h.vien.toLocaleString('vi-VN') + ' viên' + (h.thung ? ', ' + h.thung + ' thùng' : '') + ' (hao hụt ' + HAO[h.b.kieu] + '%)</small></td><td><input class="m2" type="number" min="0" step="0.1" inputmode="decimal" data-v="' + h.v + '" value="' + h.m2 + '" aria-label="Diện tích ' + h.ten + '"></td><td>' + tien(h.tien) + '</td></tr>';
  }).join('') + '<tr><td colspan="2"><b>Tạm tính</b></td><td><b id="tong2">' + tien(t.tong) + '</b></td></tr></table>' + link.map(function (x) { return '<p class="ghi"><a href="' + esc(x.anh) + '" target="_blank" rel="noopener">Xem ảnh hãng phối ' + esc(x.ma.join(' và ')) + '</a></p>'; }).join('');
  $('tong').textContent = tien(t.tong);
}
function veHet(moiGoi) { vePhongTab(); veVung(); veChon(); veLoc(); veGach(); veGoi(moiGoi); veBang(); }
function ghiTam() { nho('dang', { phong: phong, bo: nen2(BO), m2: M2 }); }
function nen2(B) { var r = {}; Object.keys(B).forEach(function (p) { r[p] = nen1(B[p]); }); return r; }
function nen1(b) { var r = {}; Object.keys(b).forEach(function (v) { if (b[v]) r[v] = [b[v].g.ma, b[v].kieu, b[v].ngang ? 1 : 0, b[v].ron]; }); return r; }
function mo1(o, p) {
  var r = {}; Object.keys(o || {}).forEach(function (v) {
    var a = o[v], g = tim(a[0]); if (!g || !VUNG[p].some(function (x) { return x[0] === v; }) || !GoiY.hopVung(g, p, v)) return;
    r[v] = { g: g, kieu: kieuDuoc(g, v).indexOf(a[1]) >= 0 ? a[1] : 'thang', ngang: !!a[2], ron: TEN_RON[a[3]] ? a[3] : 'cung' };
  }); return r;
}
function doi(moiGoi) { veHet(moiGoi); ghiTam(); return dungHinh(); }
function chonVung(v, cuon) { vung = v; hien = 24; veVung(); veChon(); veLoc(); veGach(); if (cuon) $('vung').scrollIntoView({ block: 'nearest' }); }

/* ---------- lưu, gửi ---------- */
function anhNho() { var c = document.createElement('canvas'); c.width = 480; c.height = 360; phu(c.getContext('2d'), $('cv'), 0, 0, 480, 360); return c.toDataURL('image/jpeg', 0.78); }
function phu(x, im, X, Y, W, H) { var w = im.width, h = im.height, s = Math.max(W / w, H / h), a = W / s, b = H / s; x.drawImage(im, (w - a) / 2, (h - b) / 2, a, b, X, Y, W, H); }
// chung = true: bản chia sẻ cho người khác, không kèm tên, số điện thoại, ghi chú của khách
function tinNhan(chung) {
  var t = tinh(phong), k = chung ? '' : [$('k-ten').value.trim(), $('k-sdt').value.trim()].filter(Boolean).join(', '), g = chung ? '' : $('k-ghi').value.trim();
  return 'BỘ PHỐI GẠCH: ' + VePhong.PHONG[phong].ten + '\n' + (k ? 'Khách: ' + k + '\n' : '') + t.hang.map(function (h) {
    return h.ten + ': ' + h.b.g.ma + ' (' + cm(h.b.g) + ' cm), ' + so(h.m2) + ' m², ' + h.vien + ' viên' + (h.thung ? ' = ' + h.thung + ' thùng' : '') + ', lát ' + KIEU[h.b.kieu].toLowerCase() + ', ron ' + TEN_RON[h.b.ron].toLowerCase();
  }).join('\n') + '\nTạm tính theo giá bán lẻ niêm yết: ' + tien(t.tong) + (g ? '\nGhi chú: ' + g : '') + (/^https/.test(location.protocol) ? '\nXem lại: ' + lienKet() : '');
}
function lienKet() { return location.origin + location.pathname + '#b=' + encodeURIComponent(JSON.stringify({ p: phong, b: nen1(BO[phong]) })); }
function taoAnh() {
  var t = tinh(phong), W = 1200, H0 = 840, cao = 92, H = H0 + 84 + t.hang.length * cao + 92, c = document.createElement('canvas'), x; c.width = W; c.height = H; x = c.getContext('2d');
  return Promise.all(t.hang.map(function (h) { return VePhong.taiGach(h.b.g); })).then(function (A) {
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.imageSmoothingQuality = 'high'; phu(x, $('cv'), 0, 0, W, H0);
    x.fillStyle = '#17232B'; x.font = '700 38px "Segoe UI",Roboto,sans-serif'; x.fillText(VePhong.PHONG[phong].ten, 40, H0 + 58);
    t.hang.forEach(function (h, i) {
      var y = H0 + 84 + i * cao; if (A[i][0]) phu(x, A[i][0], 40, y, 74, 74);
      x.textAlign = 'left'; x.fillStyle = '#17232B'; x.font = '700 27px "Segoe UI",Roboto,sans-serif'; x.fillText(h.ten + ': ' + h.b.g.ma, 134, y + 32);
      x.fillStyle = '#5A6972'; x.font = '24px "Segoe UI",Roboto,sans-serif'; x.fillText(cm(h.b.g) + ' cm, ' + so(h.m2) + ' m², ' + h.vien + ' viên, lát ' + KIEU[h.b.kieu].toLowerCase(), 134, y + 65);
      x.textAlign = 'right'; x.fillStyle = '#17232B'; x.font = '600 27px "Segoe UI",Roboto,sans-serif'; x.fillText(tien(h.tien), W - 40, y + 46); x.textAlign = 'left';
    });
    var y = H - 92; x.fillStyle = '#17456B'; x.fillRect(0, y, W, 92); x.fillStyle = '#fff'; x.font = '700 32px "Segoe UI",Roboto,sans-serif'; x.fillText('Tạm tính ' + tien(t.tong), 40, y + 57);
    x.textAlign = 'right'; x.font = '22px "Segoe UI",Roboto,sans-serif'; x.fillText('Giá bán lẻ niêm yết, màu thật xem tại đại lý', W - 40, y + 55);
    return new Promise(function (ok) { c.toBlob(ok, 'image/jpeg', 0.9); });
  });
}
function tepAnh() { return taoAnh().then(function (b) { return new File([b], 'phoi-gach-' + phong + '.jpg', { type: 'image/jpeg' }); }); }
function taiVe(f) { var a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000); bao('Đã lưu ảnh ' + f.name); }
function chiaDuoc(f) { return /Android|iPhone|iPad/i.test(navigator.userAgent) && navigator.canShare && navigator.canShare({ files: [f] }); }
function luuAnh() { return tepAnh().then(function (f) { if (chiaDuoc(f)) return navigator.share({ files: [f] }).catch(function () {}); taiVe(f); }); }
// Điện thoại: mở bảng chia sẻ của máy (chọn Zalo rồi chọn người nhận). Máy tính: lưu ảnh, chép nội dung, mở Zalo Web.
function chiaSe() {
  var s = tinNhan(true); bao('Đang tạo ảnh…');
  return tepAnh().then(function (f) {
    if (chiaDuoc(f)) return navigator.share({ files: [f], title: 'Bộ phối gạch', text: s }).catch(function (e) { if (e.name !== 'AbortError') { $('xem-chia').textContent = s; $('d-chia').showModal(); } });
    $('xem-chia').textContent = s; $('d-chia').showModal();
  });
}
function chep(s) {
  if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(s).catch(function () { return chepCu(s); });
  return chepCu(s);
}
function chepCu(s) {
  var t = document.createElement('textarea'); t.value = s; (document.querySelector('dialog[open]') || document.body).appendChild(t); t.select(); var ok = document.execCommand('copy'); t.remove(); return ok ? Promise.resolve() : Promise.reject();
}
function veLuu() {
  var d = nho('luu') || []; $('so-luu').textContent = d.length ? '(' + d.length + ')' : '';
  $('ds-luu').innerHTML = d.map(function (x, i) {
    return '<div><img src="' + x.anh + '" alt=""><p><b>' + VePhong.PHONG[x.p].ten + '</b><br>' + Object.keys(x.b).map(function (v) { return esc(x.b[v][0]); }).join(', ') + '<br>' + tien(x.tong) + '</p><div class="hang"><button class="chip" data-mo="' + i + '">Mở lại</button><button class="bo" data-xoa="' + i + '">Xoá</button></div></div>';
  }).join('') || '<p style="grid-column:1/-1">Chưa có bộ nào. Bấm Lưu để giữ bộ đang xem, lưu hai bộ trở lên để so sánh cạnh nhau.</p>';
}

/* ---------- sự kiện ---------- */
function gan() {
  $('phong').onclick = function (e) { var b = e.target.closest('[data-p]'); if (!b || b.dataset.p === phong) return; phong = b.dataset.p; vung = 'nen'; vong = 0; hien = 24; doi(true); };
  $('vung').onclick = function (e) { var b = e.target.closest('[data-v]'); if (b) chonVung(b.dataset.v); };
  $('dang-chon').onclick = function (e) {
    var b = e.target.closest('[data-k]'); if (!b) return; var k = b.dataset.k, o = BO[phong][vung];
    if (k === 'bo') delete BO[phong][vung]; else o[k] = k === 'ngang' ? b.dataset.x === 'true' : b.dataset.x;
    doi(false);
  };
  $('ds-gach').onclick = function (e) {
    var b = e.target.closest('[data-ma]'); if (!b) return; var cu = BO[phong][vung];
    BO[phong][vung] = dat(THEO[b.dataset.ma], vung, cu);
    if (vung === 'nen') vong = 0;
    // giữ nguyên danh sách để khách không bị nhảy chỗ khi đang lướt
    $('ds-gach').querySelectorAll('[data-ma]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    veVung(); veChon(); veGoi(vung === 'nen'); veBang(); ghiTam(); dungHinh();
  };
  $('ds-goi').onclick = function (e) {
    var b = e.target.closest('[data-i]'); if (!b) return; var x = goi[+b.dataset.i], n = { nen: BO[phong].nen };
    Object.keys(x.B).forEach(function (v) { n[v] = dat(x.B[v], v, null); }); BO[phong] = n; doi(false);
  };
  $('goi-khac').onclick = function () { vong++; veGoi(true); };
  ['l-kho', 'l-mau', 'l-van'].forEach(function (i) { $(i).onchange = function () { hien = 24; veGach(); }; });
  var g; $('tim').oninput = function () { clearTimeout(g); g = setTimeout(function () { hien = 24; veGach(); }, 180); };
  $('them').onclick = function () { hien += 24; veGach(); };
  $('bang').onchange = function (e) { if (!e.target.dataset.v) return; var n = parseFloat(e.target.value); if (n >= 0) M2[phong][e.target.dataset.v] = n; else delete M2[phong][e.target.dataset.v]; veBang(); ghiTam(); };
  $('nut-ghi').onclick = function () {
    var d = nho('luu') || []; d.unshift({ p: phong, b: nen1(BO[phong]), m2: M2[phong], tong: tinh(phong).tong, anh: anhNho() });
    if (nho('luu', d.slice(0, 12))) { veLuu(); bao('Đã lưu bộ phối'); } else bao('Máy không cho lưu. Hãy tắt chế độ ẩn danh rồi thử lại.');
  };
  $('nut-luu').onclick = function () { veLuu(); $('d-luu').showModal(); };
  $('ds-luu').onclick = function (e) {
    var d = nho('luu') || [], m = e.target.dataset.mo, x = e.target.dataset.xoa;
    if (x != null) { d.splice(+x, 1); nho('luu', d); veLuu(); }
    if (m != null) { var s = d[+m]; phong = s.p; BO[phong] = mo1(s.b, phong); M2[phong] = s.m2 || {}; vung = 'nen'; $('d-luu').close(); doi(true); }
  };
  $('nut-gui').onclick = function () { $('xem-tin').textContent = tinNhan(); $('d-gui').showModal(); };
  ['k-ten', 'k-sdt', 'k-ghi'].forEach(function (i) { $(i).oninput = function () { $('xem-tin').textContent = tinNhan(); }; });
  $('nut-chia').onclick = chiaSe;
  $('c-anh').onclick = function () { tepAnh().then(taiVe); };
  $('c-zalo').onclick = function () { var mo = function () { window.open('https://chat.zalo.me/', '_blank', 'noopener'); }; chep(tinNhan(true)).then(function () { bao('Đã chép nội dung, chọn người nhận rồi dán'); mo(); }, function () { bao('Chưa chép được, bạn bôi đen nội dung để chép'); mo(); }); };
  $('g-anh').onclick = function () { luuAnh(); };
  $('g-zalo').onclick = function () {
    var mo = function () { window.open('https://zalo.me/' + CAU_HINH.zalo.replace(/\D/g, ''), '_blank', 'noopener'); };
    chep(tinNhan()).then(function () { bao('Đã chép nội dung, dán vào Zalo nhé'); mo(); }, function () { bao('Chưa chép được, bạn bôi đen nội dung để chép'); mo(); });
  };
  document.querySelectorAll('dialog').forEach(function (d) { d.onclick = function (e) { if (e.target === d || e.target.className === 'dong') d.close(); }; });
  // Vuốt ngang để đổi góc nhìn, chạm để chọn vùng
  var cv = $('cv'), x0 = null;
  cv.onpointerdown = function (e) { x0 = e.clientX; };
  cv.onpointerup = function (e) {
    if (x0 === null) return; var d = e.clientX - x0; x0 = null;
    if (Math.abs(d) > 40) return xoay(d > 0 ? -1 : 1); if (Math.abs(d) > 10) return;
    var r = cv.getBoundingClientRect(), v = bv.cham((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); $('meo').hidden = true; if (v) chonVung(v, true);
  };
  cv.onpointercancel = function () { x0 = null; };
  $('g-trai').onclick = function () { xoay(-1); }; $('g-phai').onclick = function () { xoay(1); };
  var h; window.addEventListener('resize', function () { clearTimeout(h); h = setTimeout(veLai, 150); });
  // Cài app
  var moi; window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); moi = e; });
  $('nut-cai').onclick = function () { if (moi) { moi.prompt(); moi = null; } else $('d-cai').showModal(); };
  window.addEventListener('appinstalled', function () { $('nut-cai').hidden = true; });
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) $('nut-cai').hidden = true;
}

$('ten-app').textContent = CAU_HINH.ten;
fetch('gach.json').then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(function (d) {
  DS = d.gach; BO_HANG = d.boHang || []; DS.forEach(function (g) { THEO[g.ma] = g; });
  var cu = nho('dang'), lk = null;
  Object.keys(MAC_DINH).forEach(function (p) {
    var o = {}; Object.keys(MAC_DINH[p]).forEach(function (v) { var g = tim(MAC_DINH[p][v]); if (g) o[v] = dat(g, v, null); });
    var c = cu && cu.bo && mo1(cu.bo[p], p); if (c && c.nen && !GoiY.hopVung(c.nen.g, p, 'nen')) c = null; BO[p] = c && c.nen ? c : o; if (c && c.nen && cu.m2) M2[p] = cu.m2[p] || {};
  });
  if (cu && VUNG[cu.phong]) phong = cu.phong;
  try { lk = location.hash.indexOf('#b=') === 0 && JSON.parse(decodeURIComponent(location.hash.slice(3))); } catch (e) { lk = null; }
  if (lk && VUNG[lk.p]) { var m = mo1(lk.b, lk.p); if (m.nen) { phong = lk.p; BO[phong] = m; M2[phong] = {}; } }
  bv = new VePhong.BoVe($('cv')); gan(); veLuu(); window.PG = { bv: bv, BO: BO, tinh: tinh }; return doi(true);
}).catch(function (e) { console.error(e); $('dang').textContent = 'Chưa tải được dữ liệu gạch. Kiểm tra mạng rồi mở lại.'; });
if ('serviceWorker' in navigator && /^http/.test(location.protocol)) navigator.serviceWorker.register('sw.js');
})();
