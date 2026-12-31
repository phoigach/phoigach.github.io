// Màn hình phối mặt tiền và sân vườn: chọn ảnh nhà mẫu, chọn gạch từng vùng, tạm tính, gửi link, báo giá.
// Cần mat-tien.js (vẽ) và mat-tien-canh.js (vùng trên ảnh). App truyền vào: ds, theo, tenSP, hao (%), baoGia (có quyền thì là hàm), guiLink, bao.
(function () {
'use strict';
var O = null, el = null, canh = null, vung = '', hien = 24, tim = '', dangVe = 0, henVe = 0;
var LUU = 'pg_mt';
function $(s) { return el.querySelector(s); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function tien(n) { return Math.round(n).toLocaleString('vi-VN') + ' đ'; }
function boDau(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase(); }
function doc() { try { return JSON.parse(localStorage.getItem(LUU)) || {}; } catch (e) { return {}; } }
function ghi(x) { try { localStorage.setItem(LUU, JSON.stringify(x)); } catch (e) {} }
var S = doc(); S.chon = S.chon || {}; S.m2 = S.m2 || {}; S.kieu = S.kieu || {}; S.ngoi = S.ngoi || {};

function dsCanh() { return window.CANH_MT; }
/* ---------- kiểu lát nền sân ---------- */
// ngang: caro 2 màu viên nằm ngang · sole: so le bậc thang 2 màu · mot: 1 mã không phối · goc: cách phối của ảnh mẫu
var KIEU = [
  { k: 'ngang', ten: 'Xen kẽ nằm ngang', mo: 'Caro đậm nhạt, viên nằm ngang' },
  { k: 'sole', ten: 'Phối so le', mo: 'Bậc thang 2 màu đậm nhạt' },
  { k: 'mot', ten: 'Một mã gạch', mo: 'Không phối, lát 1 mã' },
  { k: 'goc', ten: 'Theo ảnh gốc', mo: 'Cách phối gợi ý của ảnh' }];
var HINH_KIEU = {
  ngang: '<rect width="36" height="24" fill="#d9d6cf"/><path d="M0 0h12v6H0zM24 0h12v6H24zM12 6h12v6H12zM0 12h12v6H0zM24 12h12v6H24zM12 18h12v6H12z" fill="#55585d"/>',
  sole: '<rect width="36" height="24" fill="#d9d6cf"/><path d="M0 0h8v6H0zM16 0h8v6h-8zM32 0h4v6h-4zM4 6h8v6H4zM20 6h8v6h-8zM8 12h8v6H8zM24 12h8v6h-8zM0 18h4v6H0zM12 18h8v6h-8zM28 18h8v6h-8z" fill="#55585d"/>',
  mot: '<rect width="36" height="24" fill="#d9d6cf"/><path d="M0 8h36M0 16h36M12 0v24M24 0v24" stroke="#a9a59c" stroke-width=".8"/>',
  goc: '<rect width="36" height="24" fill="#d9d6cf"/><path d="M0 0h36v24H0z" fill="none" stroke="#55585d" stroke-width="5"/><path d="M12 8h12v8H12z" fill="#55585d"/>' };
function coSan(c) { return !!MatTien.matSan(c); }
function kieuCua(c) { return coSan(c) && (S.kieu[c.id] || c.kieuMo) || 'goc'; }
function hai(c) { var k = kieuCua(c); return k === 'ngang' || k === 'sole'; }
function khoaM2(c) { var k = kieuCua(c); return c.id + (k === 'goc' ? '' : '~' + k); }
function tenVung(v) { var t = canh && canh.tenV && canh.tenV[v] || dsCanh().TEN[v] || v, s = canh && MatTien.matSan(canh); return s && hai(canh) && v === s.vung ? t + ' · gạch nhạt' : t; }
function vungCua(c) { return MatTien.vungCua(c, kieuCua(c)); }
// Gạch mặc định từng vùng: kiểu 2 màu chưa chọn thì lấy cặp viên chữ nhật nhạt/đậm cho thấy rõ kiểu
function macDinh(c, v) {
  var s = MatTien.matSan(c), H = dsCanh().MAC_HAI || {};
  if (v === 'dam') return c.mac.dam || H.dam;
  if (hai(c) && s && v === s.vung && !c.mac.dam) return H.nhat || c.mac[v];
  return c.mac[v];
}
function chonCua(c) { var r = {}, l = S.chon[c.id] || {}; vungCua(c).forEach(function (v) { var m = l[v] !== undefined ? l[v] : macDinh(c, v); if (m && O.theo[m]) r[v] = O.theo[m]; }); return r; }
function laNen(v) { return v === 'san' || v === 'via' || v === 'vien' || v === 'khung' || v === 'tam' || v === 'bac'; }

/* ---------- tính diện tích và tiền ---------- */
function bang() {
  var dt = MatTien.dienTichVung(canh, kieuCua(canh)), ch = chonCua(canh), m2 = S.m2[khoaM2(canh)] || {}, hang = [], tong = 0;
  vungCua(canh).forEach(function (v) {
    var g = ch[v]; if (!g) return;
    var a = m2[v] != null ? m2[v] : dt[v] || 0, mua = a * (1 + (O.hao || 5) / 100), dv = g.rong * g.dai / 1e6, vien = Math.ceil(mua / dv - 1e-6), thung = g.vien ? Math.ceil(vien / g.vien) : 0, t = g.gia ? mua * g.gia : 0;
    tong += t; hang.push({ v: v, g: g, m2: a, mua: mua, vien: vien, thung: thung, tien: t });
  });
  return { hang: hang, tong: tong };
}

/* ---------- ngói lợp (chỉ cảnh có mái ngói) ---------- */
var NGOI = null, xemNgoi = false; // xemNgoi: đang chọn ô "Mái ngói" trong khung Vùng gạch, phần chọn gạch nhường chỗ cho phần chọn ngói
function layNgoi() { return NGOI ? Promise.resolve(NGOI) : fetch('phu-kien.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (p) { return (NGOI = p.sp.filter(function (x) { return x.loai === 'ngoi' && /NTM NLL/.test(x.hd) && x.hex; }).map(function (x) { return Object.assign({}, x, { le: DuLieu.giaPK(x, p.thue) }); })); }); }
function ngoiCua(c) { var m = c.ngoi && S.ngoi[c.id]; return m && NGOI && NGOI.find(function (x) { return x.ma === m; }) || null; }
function veNgoi() {
  if (!canh.ngoi) xemNgoi = false; $('#mt-ngoi-the').hidden = !xemNgoi; $('#mt-gach-the').hidden = xemNgoi; if (!canh.ngoi) return;
  if (!NGOI) { var c0 = canh; layNgoi().then(function () { if (canh === c0) { veNgoi(); veVung(); if (S.ngoi[canh.id]) ve(); } }, function () { $('#mt-ngoi-ghi').textContent = 'Chưa tải được danh sách ngói, kiểm tra mạng rồi mở lại.'; }); return; }
  var g = ngoiCua(canh);
  $('#mt-ngoi').innerHTML = '<button data-n="" aria-pressed="' + !g + '"><i' + (canh.ngoiGoc ? ' style="background:' + canh.ngoiGoc + '"' : '') + '></i><b>Như ảnh gốc</b></button>' + NGOI.map(function (x) { return '<button data-n="' + x.ma + '" aria-pressed="' + (x === g) + '"><i style="background:' + x.hex + '"></i><b>' + esc(x.ten.replace('Ngói lợp ', '')) + '</b><small>' + esc(x.mau) + '</small></button>'; }).join('');
  $('#mt-ngoi-ghi').textContent = (g ? g.ten + ' · ' + g.mau + ' · ' + g.qc.split(' · ')[0] + (O.khach ? '' : ' · ' + tien(g.le) + '/viên (giá niêm yết)') + '. ' : '') + 'Màu ngói trên hình là gần đúng, nên xem viên mẫu thật trước khi chốt.';
}

/* ---------- vẽ ---------- */
function ve() {
  // đổi sang nhà khác: hiện ngay ảnh gốc của nhà đó trong lúc lát gạch, không để ảnh nhà cũ
  var h0 = $('#mt-cv');
  if (h0.dataset.id !== canh.id) {
    h0.dataset.id = canh.id; var c0 = canh, im = new Image();
    im.onload = function () { if (canh !== c0 || h0.dataset.xong === c0.id) return; h0.width = c0.w; h0.height = c0.h; h0.getContext('2d').drawImage(im, 0, 0, c0.w, c0.h); };
    im.fetchPriority = 'high'; im.src = canh.goc || canh.anh; h0.dataset.xong = '';
  }
  clearTimeout(henVe); henVe = setTimeout(function () {
    var so = ++dangVe, cv = document.createElement('canvas'); $('.mt-dang').hidden = false;
    MatTien.ve(cv, canh, chonCua(canh), kieuCua(canh), (ngoiCua(canh) || {}).hex, /ALPHA/.test((ngoiCua(canh) || {}).ten), function () { return so === dangVe; }).then(function () {
      if (so !== dangVe) return; var h = $('#mt-cv'); h.width = cv.width; h.height = cv.height; h.getContext('2d').drawImage(cv, 0, 0); h.dataset.xong = canh.id; $('.mt-dang').hidden = true;
    }, function () { if (so === dangVe) { $('.mt-dang').hidden = true; O.bao('Chưa tải được ảnh. Kiểm tra mạng rồi thử lại.'); } });
  }, 30);
}

function veAnhMau() {
  $('#mt-ds').innerHTML = dsCanh().map(function (c) {
    return '<button data-c="' + c.id + '" aria-pressed="' + (c === canh) + '" title="' + esc(c.ten) + '"><img src="mat-tien/nho/' + (c.nho || c.id) + '.jpg" alt="" loading="lazy"><span>' + esc(c.ten) + '</span></button>';
  }).join('');
}
function veKieu() {
  var b = $('#mt-kieu-the'); b.hidden = !coSan(canh); if (b.hidden) return;
  var k = kieuCua(canh);
  $('#mt-kieu').innerHTML = KIEU.map(function (x) {
    return '<button data-k="' + x.k + '" aria-pressed="' + (x.k === k) + '"><svg viewBox="0 0 36 24" aria-hidden="true">' + HINH_KIEU[x.k] + '</svg><span><b>' + x.ten + '</b><small>' + x.mo + '</small></span></button>';
  }).join('');
  $('#mt-kieu-ghi').textContent = hai(canh) ? 'Chọn gạch nhạt ở "' + tenVung(MatTien.matSan(canh).vung) + '" và gạch đậm ở "Gạch đậm phối". Nên chọn 2 mã cùng khổ, viên chữ nhật (30x60, 60x120) để thấy rõ kiểu.' : '';
}
function doiKieu(k) {
  S.kieu[canh.id] = k; ghi(S);
  var s = MatTien.matSan(canh); vung = s ? s.vung : vung; hien = 24; xemNgoi = false;
  veKieu(); veNgoi(); veVung(); veGach(); veTien(); ve();
}
function oNgoi() {
  var g = ngoiCua(canh), mau = g ? g.hex : canh.ngoiGoc;
  return '<button data-v="ngoi" aria-pressed="' + xemNgoi + '"><i class="mt-vien-ngoi"' + (mau ? ' style="background-color:' + mau + '"' : '') + '></i><span><b>Mái ngói</b><small>' + (g ? esc(g.ten.replace('Ngói lợp ', '') + ' · ' + g.mau) : 'Như ảnh gốc') + '</small></span></button>';
}
function veVung() {
  var ch = chonCua(canh), b = bang();
  $('#mt-vung').innerHTML = vungCua(canh).map(function (v) {
    var g = ch[v], h = b.hang.find(function (x) { return x.v === v; });
    return '<button data-v="' + v + '" aria-pressed="' + (v === vung && !xemNgoi) + '">' + (g && g.anh && g.anh[0] ? '<img src="' + VePhong.anhNho(g) + '" onerror="this.onerror=null;this.src=\'' + g.anh[0] + '\'" alt="">' : '<i></i>') + '<span><b>' + esc(tenVung(v)) + '</b><small>' + (g ? esc(g.ma) + (h ? ' · ' + h.m2.toLocaleString('vi-VN') + ' m²' : '') : 'Chưa chọn') + '</small></span></button>';
  }).join('') + (canh.ngoi ? oNgoi() : '');
}
function hop(g) {
  if (!g.anh || !g.anh.length) return false;
  if (!tim) return true;
  var t = boDau(tim).replace(/\s+/g, ' ').trim(), kho = (g.rong / 10) + 'x' + (g.dai / 10);
  return t.split(' ').every(function (w) { return boDau(g.ma).indexOf(w) >= 0 || kho.indexOf(w) >= 0 || boDau(g.mau).indexOf(w) >= 0 || boDau(g.van).replace(/_/g, ' ').indexOf(w) >= 0; });
}
function diem(g) { var c = String(g.congNang || ''); if (laNen(vung)) return /LÁT/.test(c) ? 0 : 1; return /ỐP/.test(c) ? 0 : 1; }
function veGach() {
  var hien1 = (S.chon[canh.id] || {})[vung], cur = hien1 !== undefined ? hien1 : macDinh(canh, vung);
  // gạch đậm: ưu tiên mã cùng khổ với gạch nhạt để lưới viên khớp
  var s = MatTien.matSan(canh), nhat = vung === 'dam' && s && chonCua(canh)[s.vung];
  var khop = function (g) { return nhat && g.rong * g.dai === nhat.rong * nhat.dai && Math.max(g.rong, g.dai) === Math.max(nhat.rong, nhat.dai) ? 0 : 1; };
  var sang = function (g) { return vung === 'dam' && g.rgb ? g.rgb[0] + g.rgb[1] + g.rgb[2] : 0; };
  var l = O.ds.filter(hop).sort(function (a, b) { return khop(a) - khop(b) || diem(a) - diem(b) || sang(a) - sang(b); });
  $('#mt-gach').innerHTML = '<button data-ma="" class="mt-bo" aria-pressed="' + !cur + '">Để như ảnh gốc</button>' + l.slice(0, hien).map(function (g) {
    return '<button data-ma="' + esc(g.ma) + '" aria-pressed="' + (g.ma === cur) + '"><img src="' + VePhong.anhNho(g) + '" onerror="this.onerror=null;this.src=\'' + g.anh[0] + '\'" alt="" loading="lazy" fetchpriority="low"><b>' + esc(g.ma) + '</b><small>' + g.rong / 10 + 'x' + g.dai / 10 + (g.gia ? ' · ' + Math.round(g.gia / 1000) + 'k/m²' : '') + '</small></button>';
  }).join('');
  $('#mt-them').hidden = l.length <= hien;
  $('#mt-gach-ten').textContent = 'Gạch cho ' + tenVung(vung).toLowerCase();
}
function veTien() {
  var b = bang();
  $('#mt-tien').innerHTML = '<table><thead><tr><th>Vùng</th><th>Mã gạch</th><th>m² vùng</th><th>Thùng</th>' + (O.khach ? '' : '<th>Tạm tính</th>') + '</tr></thead><tbody>' + b.hang.map(function (h) {
    return '<tr><td>' + esc(tenVung(h.v)) + '</td><td>' + esc(h.g.ma) + '</td><td><input data-m2="' + h.v + '" type="number" min="0" step="0.1" inputmode="decimal" value="' + Math.round(h.m2 * 10) / 10 + '" aria-label="Diện tích ' + esc(tenVung(h.v)) + '"></td><td>' + (h.thung || '–') + '</td>' + (O.khach ? '' : '<td>' + (h.g.gia ? tien(h.tien) : 'Liên hệ') + '</td>') + '</tr>';
  }).join('') + '</tbody>' + (O.khach ? '' : '<tfoot><tr><td colspan="4">Tổng tạm tính</td><td>' + tien(b.tong) + '</td></tr></tfoot>') + '</table><p class="mt-ghi">Diện tích ước theo ảnh mẫu, bạn sửa lại theo nhà thật. Đã cộng ' + (O.hao || 5) + '% hao hụt' + (O.khach ? '' : ', giá bán lẻ niêm yết để tham khảo') + '.</p>';
}
// 360°: sân trước nhà dựng 3D, lát nền sân (vùng nền chính) và tường mặt tiền theo gạch đang chọn
function vung360() { var s = MatTien.matSan(canh), v = vungCua(canh), t = v.indexOf('tuong') >= 0 ? 'tuong' : v.indexOf('nhan') >= 0 ? 'nhan' : v.indexOf('cot') >= 0 ? 'cot' : v.indexOf('chan') >= 0 ? 'chan' : ''; return s && O.xem360 ? { nen: s.vung, tuong: t } : null; }
function xem360() {
  var z = vung360(), ch = chonCua(canh); if (!z) return;
  var nen = ch[z.nen] || O.theo[macDinh(canh, z.nen)], tuong = z.tuong ? ch[z.tuong] || O.theo[macDinh(canh, z.tuong)] : O.theo[dsCanh().find(function (c) { return c.mac.tuong; }).mac.tuong]; if (!nen || !tuong) return O.bao('Chọn gạch nền sân và tường mặt tiền trước đã.');
  O.xem360(nen, tuong, function (v, g) { if (v !== 'nen' && v !== 'tuong') { if (vungCua(canh).indexOf(v) < 0) return; vung = v; return datGach(g.ma); } if (v !== 'nen' && !z.tuong) return; vung = v === 'nen' ? z.nen : z.tuong; datGach(g.ma); }, /nhà phố/i.test(canh.ten) && !/sân/i.test(canh.ten) ? 'pho' : 'san', canh.id, phoi360(canh));
}
// 360° riêng của nhà mẫu: vẽ mặt gạch theo đúng cách đang phối (kiểu lát, mọi vùng), và đoạn link ghi lại cách phối đó
function luuBst(anhNho, tu) { var ch = chonCua(canh); return O.luu(JSON.parse(JSON.stringify(luuPhoi())), canh.ten, vungCua(canh).filter(function (v) { return ch[v]; }).map(function (v) { return ch[v].ma; }).filter(function (m, i, a) { return a.indexOf(m) === i; }), anhNho || anh(480).toDataURL('image/jpeg', 0.8), tu); }
function phoi360(c) {
  return { luu: O.luu && luuBst, ve: function (loai, P, s) { return MatTien.ve360(c, chonCua(c), kieuCua(c), P, loai, s); }, gach: function (v) { return chonCua(c)[v]; }, nhan: function (loai, P) { var ch = chonCua(c), z = vung360() || {}, chinh = loai === 'nen' ? z.nen : z.tuong; return MatTien.kemMat(c, kieuCua(c), ch, loai, P).filter(function (v) { return v !== chinh && ch[v] && ch[v].ma !== (ch[chinh] || {}).ma; }).map(function (v) { return [tenVung(v), ch[v].ma]; }); }, ngoi: ngoiCua(c) ? { hex: ngoiCua(c).hex, phang: /ALPHA/.test(ngoiCua(c).ten), ten: ngoiCua(c).ten, to: MatTien.toNgoi } : null,
    // Gạch lát ngoài nền sân chính và tường (gạch đậm phối, thảm, bậc...), để câu gửi khách ghi đủ mã
    coTuong: function () { return !!(vung360() || {}).tuong; },
    kem: function () { var z = vung360() || {}, ch = chonCua(c); return vungCua(c).filter(function (v) { return v !== z.nen && v !== z.tuong && ch[v]; }).map(function (v) { return [tenVung(v), ch[v]]; }).concat(ngoiCua(c) ? [['Ngói lợp', { ma: ngoiCua(c).ten.replace('Ngói lợp ', '') }]] : []); },
    link: function () { var ch = chonCua(c); return kieuCua(c) + '!' + Object.keys(ch).map(function (v) { return v + '~' + ch[v].ma.replace(/\+/g, 'c'); }).join('!') + (ngoiCua(c) ? '!ngoi~' + ngoiCua(c).hex.slice(1).toUpperCase() : ''); } };
}
function veHet() { $('#mt-360').hidden = !vung360(); $('#mt-xay').hidden = !CO_XAY[canh.id]; veAnhMau(); veKieu(); veNgoi(); veVung(); veGach(); veTien(); $('#mt-ten').textContent = canh.ten; ve(); }

function chonCanh(id) {
  canh = dsCanh().find(function (c) { return c.id === id; }) || dsCanh()[0]; MatTien.chuan(canh);
  if (vungCua(canh).indexOf(vung) < 0) vung = vungCua(canh)[0];
  S.id = canh.id; ghi(S); hien = 24; xemNgoi = false; veHet();
}
function datGach(ma) {
  var l = S.chon[canh.id] = S.chon[canh.id] || {}; l[vung] = ma; ghi(S);
  veVung(); veGach(); veTien(); ve();
}

/* ---------- link, ảnh, báo giá ---------- */
function ma(m) { return m ? m.replace(/\+/g, 'c') : '-'; }
function link() {
  var ch = chonCua(canh);
  return location.origin + location.pathname.replace(/[^/]*$/, '') + 'xem-mt.html#' + canh.id + (kieuCua(canh) === 'goc' ? '' : '~' + kieuCua(canh)) + '.' + vungCua(canh).map(function (v) { return ma(ch[v] && ch[v].ma); }).join('.') + (ngoiCua(canh) ? '.ngoi' + ngoiCua(canh).ma : '');
}
function moTa() { var ch = chonCua(canh), k = kieuCua(canh), kt = KIEU.find(function (x) { return x.k === k; }); return canh.ten + (coSan(canh) && k !== 'goc' ? ' (sân ' + kt.ten.toLowerCase() + ')' : '') + ': ' + vungCua(canh).filter(function (v) { return ch[v]; }).map(function (v) { return tenVung(v).toLowerCase() + ' ' + ch[v].ma; }).join(', ') + (ngoiCua(canh) ? ', ' + ngoiCua(canh).ten.toLowerCase().replace(/titan|alpha/, function (t) { return t.toUpperCase(); }) + ' ' + ngoiCua(canh).mau.toLowerCase() : ''); }
function anh(w) {
  var c = $('#mt-cv'), k = Math.min(1, (w || 1600) / c.width), o = document.createElement('canvas'); o.width = Math.round(c.width * k); o.height = Math.round(c.height * k);
  var x = o.getContext('2d'); x.drawImage(c, 0, 0, o.width, o.height);
  var f = Math.max(14, Math.round(o.width / 50)); x.font = '600 ' + f + 'px "Be Vietnam Pro",system-ui,sans-serif'; x.textBaseline = 'bottom';
  var t = 'Phối Gạch · Đồng Tâm', tw = x.measureText(t).width; x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(o.width - tw - f * 1.4, o.height - f * 2, tw + f * 1.4, f * 2); x.fillStyle = '#fff'; x.fillText(t, o.width - tw - f * 0.7, o.height - f * 0.5);
  return o;
}
function taiAnh() {
  if (!$('.mt-dang').hidden) return O.bao('Đang phối, chờ chút rồi bấm lại.');
  if (O.luu) luuBst(null, 1);
  anh(1600).toBlob(function (b) {
    var f = new File([b], 'phoi-' + canh.id + '.jpg', { type: 'image/jpeg' });
    if (navigator.canShare && /Android|iPhone|iPad/i.test(navigator.userAgent) && navigator.canShare({ files: [f] })) return navigator.share({ files: [f], title: canh.ten }).catch(function () {});
    var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }, 'image/jpeg', 0.9);
}
function luuPhoi() { return { id: canh.id, ngoi: canh.ngoi && S.ngoi[canh.id] || '', kieu: kieuCua(canh), chon: S.chon[canh.id] || {}, m2: S.m2[khoaM2(canh)] || {} }; }
function baoGia() {
  if (!O.baoGia) return;
  var b = bang(), nhap = S.m2[khoaM2(canh)] || {}, l = S.chon[canh.id] || {};
  // Chỉ đưa số m² khi khách đã tự nhập; diện tích ước theo ảnh nhà mẫu thì để trống
  var lay = function (chiChon) { return b.hang.filter(function (h) { return !chiChon || l[h.v] === h.g.ma; }).reduce(function (r, h) {
    var m2 = nhap[h.v] == null ? '' : Math.round((h.thung ? h.thung * h.g.vien * h.g.rong * h.g.dai / 1e6 : h.mua) * 100) / 100, c = r.find(function (x) { return x.ma === h.g.ma; });
    if (c) c.m2 = c.m2 === '' || m2 === '' ? '' : Math.round((c.m2 + m2) * 100) / 100; else r.push({ ma: h.g.ma, m2: m2 }); return r;
  }, []); };
  O.baoGia({
    dongPhoi: lay,
    phoi: function () { return { mt: luuPhoi() }; },
    anhTheoMa: function () { return Promise.resolve({ anh: anh(1000).toDataURL('image/jpeg', 0.82), phoi: { mt: luuPhoi() } }); },
    anhPhoi: function () { return Promise.resolve(anh(1000).toDataURL('image/jpeg', 0.82)); }
  });
}

/* ---------- hiệu ứng tự lát nhà ---------- */
// Nhà đã có đủ hình lúc còn thô (xay-mt-canh.js). Mở xay-mt.html với đúng gạch, kiểu lát và ngói đang phối, cùng cách ghi với link gửi khách
var CO_XAY = {}; for (var iX = 1; iX < 20; iX++) CO_XAY['m' + (iX < 10 ? '0' : '') + iX] = 1; // mọi nhà trong XAY_MT (xay-mt-canh.js)
function dongXay() { var o = document.getElementById('mt-xay-khung'); if (o) o.remove(); }
function moXay() {
  dongXay(); var o = document.createElement('div'); o.id = 'mt-xay-khung'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Hiệu ứng tự lát nhà'); o.style.cssText = 'position:fixed;inset:0;z-index:250;background:#1b1a18';
  o.innerHTML = '<iframe title="Hiệu ứng tự lát nhà" allow="web-share; clipboard-write; accelerometer; gyroscope" style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe>';
  var k = o.firstChild; k.onload = function () { k.contentWindow.focus(); }; k.src = 'xay-mt.html?app' + link().replace(/^[^#]*/, ''); document.body.appendChild(o);
}

/* ---------- khung ---------- */
var CSS = '#bao{z-index:96}#mt{position:fixed;inset:0;z-index:90;background:var(--nen,#0D0E10);color:var(--chu,#ECEAE6);display:flex;flex-direction:column;font-family:inherit}' +
  '#mt header{display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid var(--ke,rgba(255,255,255,.08))}#mt header h2{font-size:16px;margin:0;flex:1;font-weight:600}#mt header small{color:var(--mo,#8C9097);font-weight:400;margin-left:8px}' +
  '#mt .mt-x{width:38px;height:38px;border-radius:50%;background:var(--o,rgba(255,255,255,.05));font-size:22px;line-height:1;color:inherit}' +
  '#mt .mt-than{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1fr) 380px;gap:14px;padding:14px;overflow:auto}' +
  '#mt .mt-hinh{position:relative;background:#000;border-radius:12px;overflow:hidden;display:flex;align-items:center;justify-content:center;min-height:260px}#mt canvas{max-width:100%;max-height:calc(100vh - 230px);display:block}' +
  '#mt .mt-dang{position:absolute;top:12px;left:12px;background:rgba(10,11,12,.7);padding:6px 12px;border-radius:999px;font-size:13px}' +
  '#mt .mt-khung{position:relative;display:inline-block;max-width:100%;line-height:0}#mt #mt-360,#mt #mt-luu,#mt #mt-xay{position:absolute;top:12px;right:12px;line-height:1.2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;width:58px;height:58px;border-radius:14px;background:rgba(10,11,12,.62);color:#fff;border:1px solid var(--vang,#C8A46A);font-size:11.5px;font-weight:600;cursor:pointer;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}#mt #mt-360 svg,#mt #mt-luu svg,#mt #mt-xay svg{width:24px;height:24px}#mt #mt-xay{top:78px}#mt #mt-xay[hidden]{display:none}#mt #mt-360:not([hidden])~#mt-xay{top:144px}#mt #mt-360[hidden]{display:none}#mt #mt-360:not([hidden])+#mt-luu{top:78px}' +
  '#mt .mt-goc{position:absolute;bottom:12px;left:12px;background:rgba(10,11,12,.6);color:#fff;padding:7px 12px;border-radius:999px;font-size:12.5px;user-select:none;-webkit-user-select:none;touch-action:none}' +
  '#mt-ds{display:flex;gap:8px;overflow-x:auto;padding:10px 14px 2px;scrollbar-width:thin}#mt-ds button{flex:0 0 auto;width:108px;text-align:left;color:inherit;background:none;padding:0}#mt-ds img{width:108px;height:72px;object-fit:cover;border-radius:8px;border:2px solid transparent;display:block}#mt-ds button[aria-pressed=true] img{border-color:var(--vang,#C8A46A)}#mt-ds span{display:block;font-size:11px;line-height:1.3;margin-top:3px;color:var(--mo,#8C9097);overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}' +
  '#mt .mt-ben{display:flex;flex-direction:column;gap:12px;min-width:0}#mt .mt-the{background:var(--the,#15171A);border-radius:12px;padding:14px}#mt h3{font-size:11.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--mo,#8C9097);margin:0 0 10px;font-weight:600}' +
  '#mt-vung{display:grid;grid-template-columns:1fr 1fr;gap:8px}#mt-vung button{display:flex;gap:8px;align-items:center;text-align:left;padding:7px;border-radius:10px;background:var(--o,rgba(255,255,255,.04));border:1px solid transparent;color:inherit;min-width:0}#mt-vung button[aria-pressed=true]{border-color:var(--vang,#C8A46A)}#mt-vung img,#mt-vung i{width:34px;height:34px;border-radius:6px;object-fit:cover;flex:0 0 34px;background:#333}#mt-vung .mt-vien-ngoi{background:#b5452f;box-shadow:inset 0 -10px 12px rgba(0,0,0,.22),inset 0 8px 10px rgba(255,255,255,.16)}#mt-vung span{min-width:0}#mt-vung b{display:block;font-size:12.5px;font-weight:600}#mt-vung small{display:block;font-size:11px;color:var(--mo,#8C9097);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
  '#mt-kieu{display:grid;grid-template-columns:1fr 1fr;gap:8px}#mt-kieu button{display:flex;gap:9px;align-items:center;text-align:left;padding:8px;border-radius:10px;background:var(--o,rgba(255,255,255,.04));border:1px solid transparent;color:inherit;min-width:0}#mt-kieu button[aria-pressed=true]{border-color:var(--vang,#C8A46A);background:var(--nhat,rgba(200,164,106,.12))}#mt-kieu svg{width:40px;height:27px;flex:0 0 40px;border-radius:4px;display:block}#mt-kieu span{min-width:0}#mt-kieu b{display:block;font-size:12.5px;font-weight:600}#mt-kieu small{display:block;font-size:10.5px;line-height:1.3;color:var(--mo,#8C9097)}#mt-kieu-ghi:empty{display:none}' +
  '#mt .mt-tim{width:100%;box-sizing:border-box;padding:9px 12px;border-radius:10px;border:1px solid var(--ke-2,rgba(255,255,255,.16));background:transparent;color:inherit;font:inherit;margin-bottom:10px}' +
  '#mt-gach{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:8px;max-height:360px;overflow:auto}#mt-gach button{background:none;color:inherit;padding:4px;border-radius:8px;border:1px solid transparent;text-align:left;min-width:0}#mt-gach button[aria-pressed=true]{border-color:var(--vang,#C8A46A);background:var(--nhat,rgba(200,164,106,.12))}#mt-gach img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:6px;display:block}#mt-gach b{display:block;font-size:10.5px;font-weight:600;margin-top:3px;word-break:break-all}#mt-gach small{font-size:10px;color:var(--mo,#8C9097)}#mt-gach .mt-bo{grid-column:1/-1;padding:8px;border:1px dashed var(--ke-2,rgba(255,255,255,.2));font-size:12.5px}' +
  '#mt-ngoi{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:8px;max-height:260px;overflow:auto}#mt-ngoi button{background:none;color:inherit;padding:4px;border-radius:8px;border:1px solid transparent;text-align:left;min-width:0}#mt-ngoi button[aria-pressed=true]{border-color:var(--vang,#C8A46A);background:var(--nhat,rgba(200,164,106,.12))}#mt-ngoi i{display:block;height:38px;border-radius:6px;margin-bottom:4px;background:#b5452f;box-shadow:inset 0 -10px 12px rgba(0,0,0,.22),inset 0 8px 10px rgba(255,255,255,.16)}#mt-ngoi b{display:block;font-size:11.5px}#mt-ngoi small{display:block;font-size:11px;color:var(--mo,#8C9097)}' +
  '#mt-them{margin-top:8px;width:100%;padding:8px;border-radius:8px;background:var(--o,rgba(255,255,255,.05));color:inherit}' +
  '#mt-tien table{width:100%;border-collapse:collapse;font-size:12.5px}#mt-tien th,#mt-tien td{overflow-wrap:anywhere;padding:6px 4px;border-bottom:1px solid var(--ke,rgba(255,255,255,.07));text-align:left}#mt-tien td:last-child,#mt-tien th:last-child{text-align:right;white-space:nowrap}#mt-tien tfoot td{font-weight:700;color:var(--vang-sang,#E2C998);border:0}#mt-tien input{width:62px;padding:4px;border-radius:6px;border:1px solid var(--ke-2,rgba(255,255,255,.16));background:transparent;color:inherit;font:inherit}#mt .mt-ghi{font-size:11.5px;color:var(--mo,#8C9097);margin:8px 0 0}' +
  '#mt .mt-nut{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}#mt .mt-nut button{flex:1 1 120px;padding:10px 12px;border-radius:10px;font-weight:600;font-size:13.5px;border:1px solid var(--ke-2,rgba(255,255,255,.16));background:none;color:inherit}#mt .mt-nut .chinh{background:var(--vang,#C8A46A);color:#1a1408;border:0}' +
  'html:not(.cao-cap) #mt{--nen:#F6F1E8;--chu:#2A2218;--the:#fff;--mo:#7A6C55;--vang:#8C5F1E;--o:rgba(0,0,0,.04);--ke:rgba(0,0,0,.08);--ke-2:rgba(0,0,0,.18)}' +
  // Máy tính: hình và 3 nút đứng yên, cuộn cột bên phải để đổi gạch vẫn thấy hình
  '@media (min-width:861px){#mt .mt-trai{position:sticky;top:0;align-self:start;min-width:0}#mt canvas{max-height:max(260px,calc(100vh - 262px))}#mt .mt-nut{background:none;padding:0}}' +
  '@media (max-width:860px){#mt .mt-than{display:flex;flex-direction:column;padding:10px}#mt .mt-than>*,#mt .mt-trai>*{flex:none}#mt .mt-trai{display:contents}#mt .mt-nut{margin-top:0}#mt .mt-hinh{position:sticky;top:-10px;z-index:3;min-height:0}#mt canvas{max-height:none}#mt-gach{max-height:300px}}';

function dung() {
  if (el) return;
  var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  el = document.createElement('div'); el.id = 'mt'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Phối mặt tiền và sân vườn');
  el.innerHTML = '<header><h2>Mặt tiền &amp; sân vườn<small id="mt-ten"></small></h2><button class="mt-x" aria-label="Đóng">×</button></header>' +
    '<div id="mt-ds" aria-label="Chọn ảnh nhà mẫu"></div>' +
    '<div class="mt-than"><div class="mt-trai"><div class="mt-hinh"><div class="mt-khung"><canvas id="mt-cv" aria-label="Ảnh nhà đã phối gạch"></canvas><span class="mt-dang">Đang phối gạch…</span><button class="mt-goc" title="Giữ để xem ảnh gốc">Giữ để xem ảnh gốc</button><button id="mt-360" hidden aria-label="Xem sân và mặt tiền 360 độ" title="Xem 360°, xoay khắp sân và mặt tiền"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="12" rx="9.5" ry="4"/><path d="M12 2.5c2.3 0 4 4.2 4 9.5s-1.7 9.5-4 9.5-4-4.2-4-9.5 1.7-9.5 4-9.5z"/></svg>360°</button><button id="mt-luu" aria-label="Lưu mẫu đang phối vào bộ sưu tập" title="Lưu vào bộ sưu tập"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>Lưu</button><button id="mt-xay" hidden aria-label="Xem hiệu ứng tự lát nhà" title="Cuộn tới đâu, sân lát, tường ốp, mái lợp tới đó"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11.5 12 4l9 7.5M5.5 10v10h13V10"/><path d="M5.5 15h13M10 10.5V15M14 15v5"/></svg>Tự lát</button></div></div>' +
    '<div class="mt-the mt-nut"><button id="mt-tai">Tải ảnh</button><button id="mt-link">Gửi link cho khách</button><button id="mt-bg" class="chinh" hidden>Báo giá</button></div></div>' +
    '<div class="mt-ben"><section class="mt-the"><h3>Vùng gạch</h3><div id="mt-vung"></div></section>' +
    '<section class="mt-the" id="mt-ngoi-the" hidden><h3>Ngói lợp</h3><div id="mt-ngoi" role="group" aria-label="Chọn ngói lợp"></div><p class="mt-ghi" id="mt-ngoi-ghi"></p></section><section class="mt-the" id="mt-gach-the"><h3 id="mt-gach-ten">Gạch</h3><input class="mt-tim" type="search" placeholder="Tìm mã, khổ (60x120), màu, vân…" aria-label="Tìm gạch"><div id="mt-gach"></div><button id="mt-them">Xem thêm mẫu</button></section>' +
    '<section class="mt-the" id="mt-kieu-the"><h3>Kiểu lát sân</h3><div id="mt-kieu" role="group" aria-label="Kiểu lát sân"></div><p class="mt-ghi" id="mt-kieu-ghi"></p></section>' +
    '<section class="mt-the"><h3 id="mt-tien-ten">Tạm tính</h3><div id="mt-tien"></div></section></div></div>';
  document.body.appendChild(el);
  $('.mt-x').onclick = dong;
  $('#mt-ds').onclick = function (e) { var b = e.target.closest('[data-c]'); if (b) chonCanh(b.dataset.c); };
  $('#mt-kieu').onclick = function (e) { var b = e.target.closest('[data-k]'); if (b && b.dataset.k !== kieuCua(canh)) doiKieu(b.dataset.k); };
  $('#mt-vung').onclick = function (e) { var b = e.target.closest('[data-v]'); if (!b) return; xemNgoi = b.dataset.v === 'ngoi'; if (!xemNgoi) vung = b.dataset.v; hien = 24; veNgoi(); veVung(); veGach(); };
  $('#mt-gach').onclick = function (e) { var b = e.target.closest('[data-ma]'); if (!b) return; datGach(b.dataset.ma || null); if (b.dataset.ma && O.demPhoi) O.demPhoi(O.theo[b.dataset.ma]); };
  $('#mt-ngoi').onclick = function (e) { var b = e.target.closest('[data-n]'); if (!b) return; S.ngoi[canh.id] = b.dataset.n; ghi(S); veNgoi(); veVung(); ve(); };
  $('#mt-them').onclick = function () { hien += 24; veGach(); };
  $('.mt-tim').oninput = function (e) { tim = e.target.value; hien = 24; veGach(); };
  $('#mt-tien').oninput = function (e) { var i = e.target.closest('[data-m2]'); if (!i) return; var l = S.m2[khoaM2(canh)] = S.m2[khoaM2(canh)] || {}, n = parseFloat(i.value); if (isNaN(n)) delete l[i.dataset.m2]; else l[i.dataset.m2] = Math.max(0, n); ghi(S); clearTimeout(veTien.h); veTien.h = setTimeout(function () { var f = document.activeElement && document.activeElement.dataset.m2; veTien(); veVung(); if (f) { var x = $('[data-m2="' + f + '"]'); if (x) { x.focus(); var v = x.value; x.value = ''; x.value = v; } } }, 700); };
  $('#mt-tai').onclick = taiAnh;
  $('#mt-360').onclick = xem360; $('#mt-xay').onclick = moXay;
  $('#mt-luu').onclick = function () { if (!$('.mt-dang').hidden) return O.bao('Đang phối, chờ chút rồi bấm lại.'); O.bao(luuBst()); };
  $('#mt-link').onclick = function () { if (O.luu && $('.mt-dang').hidden) luuBst(null, 1); O.guiLink(moTa() + '. Bấm link để xem:', link()); };
  $('#mt-bg').onclick = baoGia;
  // Giữ nút để so với ảnh gốc
  var goc = $('.mt-goc'), cu = null;
  var bat = function (e) { e.preventDefault(); if (cu) return; var c = $('#mt-cv'), x = c.getContext('2d'); cu = x.getImageData(0, 0, c.width, c.height); var i = new Image(); i.onload = function () { if (cu) x.drawImage(i, 0, 0, c.width, c.height); }; i.src = canh.goc || canh.anh; };
  var tat = function () { if (!cu) return; $('#mt-cv').getContext('2d').putImageData(cu, 0, 0); cu = null; };
  goc.addEventListener('pointerdown', bat); goc.addEventListener('pointerup', tat); goc.addEventListener('pointerleave', tat); goc.addEventListener('pointercancel', tat);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && el && !el.hidden && !document.getElementById('mt-xay-khung') && !document.querySelector('dialog[open]')) dong(); });
}
function dong() { el.hidden = true; document.documentElement.style.overflow = ''; }

// o: { ds, theo, tenSP, hao, bao, guiLink(chu, link), baoGia(ghiDe) hoặc null, mo: { id, chon, m2 } (mở lại từ báo giá) }
function mo(o) {
  O = o; dung(); el.hidden = false; document.documentElement.style.overflow = 'hidden';
  if (o.mo && o.mo.id) { S.chon[o.mo.id] = o.mo.chon || {}; S.kieu[o.mo.id] = o.mo.kieu || 'goc'; S.m2[o.mo.id + (o.mo.kieu && o.mo.kieu !== 'goc' ? '~' + o.mo.kieu : '')] = o.mo.m2 || {}; S.ngoi[o.mo.id] = o.mo.ngoi || ''; S.id = o.mo.id; ghi(S); }
  if (o.xem) S.id = o.xem; // mở từ Thư viện: đúng nhà vừa bấm, giữ gạch đã chọn trước đó của nhà này
  $('#mt-bg').hidden = !o.baoGia; if (o.khach) $('#mt-tien-ten').textContent = 'Số lượng gạch';
  chonCanh(S.id || dsCanh()[0].id);
}
window.MatTienMan = { mo: mo, dong: dong, dongXay: dongXay };
})();
