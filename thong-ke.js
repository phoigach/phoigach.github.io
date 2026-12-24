// Thống kê cho quản lý: ghi lượt phối mã, tình trạng báo giá, và màn hình xem số liệu (chỉ tài khoản quản lý).
// Số liệu xếp hàng trên máy rồi gửi lên Apps Script của bảng tài khoản (thong-ke.gs); mất mạng hoặc máy chủ chưa bật thì giữ lại, lần sau gửi tiếp.
(function () {
'use strict';
var TK = null, d = null, hen = 0, dangGui = false, CACH_NHAU = 30 * 6e4;
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function so(n, le) { return (+n || 0).toLocaleString('vi-VN', { maximumFractionDigits: le || 0 }); }
function ngayVN(t) { return new Date(t).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }); }
function khoa() { return 'pg_tkq_' + TK.u; }
function doc() { try { var x = JSON.parse(localStorage.getItem(khoa())); if (x && x.p && x.b) return x; } catch (e) {} return { p: [], b: {}, gan: {} }; }
function ghi(x) { try { localStorage.setItem(khoa(), JSON.stringify(x)); } catch (e) {} }
function goi(lenh, them, giu) {
  var url = window.CAU_HINH && CAU_HINH.taiKhoan; if (!url || !TK || !TK.h) return Promise.resolve(null);
  var g = fetch(url, { method: 'POST', keepalive: !!giu, body: JSON.stringify(Object.assign({ u: TK.u, h: TK.h, lenh: lenh }, them)) }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  return Promise.race([g, new Promise(function (ok) { setTimeout(function () { ok(null); }, 25000); })]);
}

/* ---------- ghi số liệu ---------- */
function guiSau(ms) { clearTimeout(hen); hen = setTimeout(gui, ms); }
function gui(giu) {
  if (!TK || dangGui) return; clearTimeout(hen);
  var x = doc(), p = x.p.slice(0, giu === true ? 100 : 300), ks = Object.keys(x.b).slice(0, giu === true ? 10 : 50); if (!p.length && !ks.length) return;
  dangGui = true;
  goi('tkGhi', { p: p, b: ks.map(function (k) { return x.b[k]; }) }, giu === true).then(function (k) {
    dangGui = false; if (!k || k.tk !== 1) return; // máy chủ bản cũ không trả tk: giữ hàng đợi
    var y = doc(), da = {}; p.forEach(function (a) { da[a.join('|')] = 1; });
    y.p = y.p.filter(function (a) { return !da[a.join('|')]; });
    ks.forEach(function (i) { if (y.b[i] && y.b[i].sua === x.b[i].sua) delete y.b[i]; });
    ghi(y); if (y.p.length || Object.keys(y.b).length) guiSau(1500);
  });
}
// Một lượt phối = nhân viên chọn mã đó để lát. Chọn lại cùng mã trong 30 phút không tính thêm. Gạch app tự đặt sẵn không tính.
function phoi(ma, phong) {
  if (!TK || !ma) return; var x = doc(), t = Date.now(); x.gan = x.gan || {};
  if (t - (x.gan[ma] || 0) < CACH_NHAU) return;
  Object.keys(x.gan).forEach(function (m) { if (t - x.gan[m] > CACH_NHAU) delete x.gan[m]; });
  x.gan[ma] = t; x.p.push([t, ma, phong || '']); if (x.p.length > 3000) x.p = x.p.slice(-3000);
  ghi(x); guiSau(20000);
}
function khoaBG(bg) { return String(bg.tao || bg.so); }
function baoGia(bg, xoa) {
  if (!TK || !bg || !bg.so) return; var x = doc();
  x.b[khoaBG(bg)] = { k: khoaBG(bg), so: bg.so, ngay: Date.parse(bg.ngay) || bg.tao || 0, khach: bg.khach && bg.khach.ten || '', tong: bg.tong || 0, d: (bg.dong || []).filter(function (y) { return y.ma; }).map(function (y) { return [y.ma, +y.m2 || 0]; }), gui: bg.gui || 0, tt: bg.tt || '', ttNgay: bg.ttNgay || 0, sua: xoa ? Date.now() : bg.sua || Date.now(), xoa: xoa ? 1 : 0 };
  ghi(x); guiSau(2500);
}
function bat(tk) {
  TK = tk; if (!tk || !tk.h) { TK = null; return; }
  // Báo giá đã lập trên máy này trước khi có thống kê: đưa lên một lần
  try { if (!localStorage.getItem('pg_tkbu_' + tk.u)) { (JSON.parse(localStorage.getItem('pg_bg_' + tk.u)) || []).forEach(function (bg) { baoGia(bg); }); localStorage.setItem('pg_tkbu_' + tk.u, '1'); } } catch (e) {}
  guiSau(8000);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') gui(true); });
  addEventListener('online', function () { guiSau(3000); });
}

/* ---------- màn hình cho quản lý ---------- */
var KY = [['7', '7 ngày'], ['30', '30 ngày'], ['thang', 'Tháng này'], ['truoc', 'Tháng trước'], ['nam', 'Năm nay'], ['het', 'Tất cả']], ky = '30', nv = '', THEO = {}, K = null, hienMa = 10, lan = 0;
function khoang(k) {
  var n = new Date(), y = n.getFullYear(), m = n.getMonth(), mai = new Date(y, m, n.getDate() + 1).getTime();
  return k === 'thang' ? [new Date(y, m, 1).getTime(), mai] : k === 'truoc' ? [new Date(y, m - 1, 1).getTime(), new Date(y, m, 1).getTime()] : k === 'nam' ? [new Date(y, 0, 1).getTime(), mai] : k === 'het' ? [0, mai] : [new Date(y, m, n.getDate() - (+k) + 1).getTime(), mai];
}
function phanTram(a, b) { return b ? so(a / b * 100, 1) + '%' : '–'; }
function mo(o) {
  if (document.getElementById('tk')) return; THEO = o && o.theo || {}; hienMa = 10;
  d = document.createElement('div'); d.id = 'tk'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Thống kê');
  d.innerHTML = '<header><b>Thống kê</b><button class="tk-x" aria-label="Đóng">×</button></header><div class="tk-loc"><div class="tk-ky" role="group" aria-label="Khoảng thời gian">' + KY.map(function (k) { return '<button data-ky="' + k[0] + '" aria-pressed="' + (k[0] === ky) + '">' + k[1] + '</button>'; }).join('') + '</div><label>Nhân viên <select><option value="">Tất cả</option></select></label></div><div class="tk-than" aria-live="polite"></div>';
  document.body.appendChild(d);
  d.onclick = function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('tk-x')) return dong();
    if (b.dataset.ky) { ky = b.dataset.ky; d.querySelectorAll('[data-ky]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); return tai(); }
    if (b.dataset.them) { hienMa = hienMa > 10 ? 10 : 100; return ve(); }
    if (b.dataset.lai) tai();
  };
  d.querySelector('select').onchange = function () { nv = this.value; tai(); };
  document.addEventListener('keydown', phim); d.querySelector('.tk-x').focus(); tai();
}
function phim(e) { if (e.key === 'Escape') dong(); }
function dong() { document.removeEventListener('keydown', phim); if (d) d.remove(); d = null; lan++; }
function tai() {
  var r = khoang(ky), l = ++lan, th = d.querySelector('.tk-than'); th.classList.add('cho'); if (!K) th.innerHTML = '<p class="tk-tin">Đang tải số liệu…</p>';
  goi('tkXem', { tu: r[0], den: r[1], nv: nv }).then(function (k) {
    if (!d || l !== lan) return; th.classList.remove('cho');
    if (!k || k.tk !== 1) {
      K = null; th.innerHTML = '<div class="tk-tin"><p>' + (!k ? 'Chưa tải được số liệu. Kiểm tra mạng rồi thử lại.' : k.loi === 'KHONG_DU_QUYEN' || k.ok === false ? 'Tài khoản này không xem được thống kê.' : 'Máy chủ chưa bật phần thống kê. Lượt phối và báo giá vẫn được giữ trên từng máy, bật xong sẽ tự gửi lên.') + '</p><button data-lai="1">Thử lại</button></div>'; return;
    }
    K = k; var s = d.querySelector('select'); s.innerHTML = '<option value="">Tất cả</option>' + k.dsNV.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (x[0] === nv ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join(''); ve();
  });
}
// Mã đang hiện trong app mà chưa có số viên/thùng: app không tính được số thùng và không so được tồn kho. Điền vào cột "Viên/thùng" của Sheet MaGach là mã tự rời danh sách
function maThieuVien() {
  var l = Object.keys(THEO).filter(function (m) { return !THEO[m].vien; }).sort(); if (!l.length) return '';
  return '<section><details><summary>' + l.length + ' mã thiếu số viên/thùng</summary><p>Những mã này chưa tính được số thùng và chưa so được tồn kho. Điền số vào cột "Viên/thùng" của Sheet mã gạch.</p><p>' + l.map(esc).join(', ') + '</p></details></section>';
}
function o1(nhan, gt, phu) { return '<div class="tk-o"><span>' + nhan + '</span><b>' + gt + '</b><small>' + phu + '</small></div>'; }
var TT = { chot: ['chot', '✓ Đã chốt'], mat: ['mat', '✕ Không chốt'], '': ['cho', '• Đang chờ'] };
function ve() {
  var t = K.tong, max = K.ma.reduce(function (a, x) { return Math.max(a, x[1]); }, 0) || 1, ds = K.ma.slice(0, hienMa), ten = {}; K.dsNV.forEach(function (x) { ten[x[0]] = x[1]; });
  d.querySelector('.tk-than').innerHTML =
    '<div class="tk-os">' + o1('Tỷ lệ chốt đơn', phanTram(t.chot, t.gui), so(t.chot) + ' chốt trên ' + so(t.gui) + ' báo giá đã gửi') + o1('Báo giá đã gửi', so(t.gui), so(t.cho) + ' đang chờ, ' + so(t.mat) + ' không chốt') + o1('Giá trị đã chốt', so(t.tienChot) + ' đ', 'trên ' + so(t.tienGui) + ' đ đã gửi') + o1('Lượt phối mã', so(t.luot), so(t.lap) + ' báo giá đã lập') + '</div>' +
    '<section><h3>Mã được phối nhiều</h3>' + (ds.length ? '<div class="tk-cuon"><table class="tk-ma"><thead><tr><th>Mã gạch</th><th class="r">Lượt phối</th><th></th><th class="r">Báo giá gửi</th><th class="r">m² đã báo</th><th class="r">m² đã chốt</th></tr></thead><tbody>' + ds.map(function (x) {
      var g = THEO[x[0]], a = g && g.anh && g.anh[0];
      return '<tr><td><div class="tk-g"><i' + (a ? ' style="background-image:url(&quot;' + esc(a) + '&quot;)"' : '') + '></i><span>' + esc(x[0]) + '</span></div></td><td class="r">' + so(x[1]) + '</td><td class="tk-c"><u style="width:' + (x[1] / max * 100) + '%"></u></td><td class="r">' + so(x[2]) + '</td><td class="r">' + so(x[3], 1) + '</td><td class="r">' + so(x[4], 1) + '</td></tr>';
    }).join('') + '</tbody></table></div>' + (K.ma.length > 10 ? '<button data-them="1">' + (hienMa > 10 ? 'Thu gọn' : 'Xem thêm ' + (K.ma.length - 10) + ' mã') + '</button>' : '') : '<p class="tk-trong">Chưa có lượt phối nào trong thời gian này.</p>') + '</section>' +
    '<section><h3>Theo nhân viên</h3>' + (K.nv.length ? '<div class="tk-cuon"><table><thead><tr><th>Nhân viên</th><th class="r">Đã gửi</th><th class="r">Đã chốt</th><th class="r">Tỷ lệ chốt</th><th class="r">Giá trị chốt (đ)</th><th class="r">Lượt phối</th></tr></thead><tbody>' + K.nv.map(function (x) { return '<tr><td>' + esc(x[1]) + '</td><td class="r">' + so(x[3]) + '</td><td class="r">' + so(x[4]) + '</td><td class="r">' + phanTram(x[4], x[3]) + '</td><td class="r">' + so(x[6]) + '</td><td class="r">' + so(x[2]) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="tk-trong">Chưa có số liệu.</p>') + '</section>' +
    '<section><h3>Báo giá đã gửi</h3>' + (K.bg.length ? '<div class="tk-cuon"><table><thead><tr><th>Ngày gửi</th><th>Khách</th><th>Trạng thái</th><th class="r">Tổng tiền (đ)</th><th>Nhân viên</th><th>Số</th></tr></thead><tbody>' + K.bg.map(function (x) { var z = TT[x[5]] || TT['']; return '<tr><td>' + ngayVN(x[3]) + '</td><td class="tk-kh">' + esc(x[2]) + '</td><td><em class="' + z[0] + '">' + z[1] + '</em></td><td class="r">' + so(x[4]) + '</td><td>' + esc(ten[x[1]] || x[1]) + '</td><td>' + esc(x[0]) + '</td></tr>'; }).join('') + '</tbody></table></div>' + (t.gui > K.bg.length ? '<p class="tk-trong">Đang hiện ' + K.bg.length + ' báo giá mới nhất.</p>' : '') : '<p class="tk-trong">Chưa có báo giá nào được gửi trong thời gian này.</p>') + '</section>' +
    maThieuVien() +
    '<p class="tk-chu">Báo giá tính là đã gửi khi nhân viên xuất ảnh, PDF hoặc Excel. Tỷ lệ chốt tính trên báo giá gửi trong thời gian đang chọn. Nhân viên chọn trạng thái chốt ở Báo giá, mục Lịch sử. Cùng một mã chọn lại trong 30 phút chỉ tính một lượt.' + (K.dau ? ' Lượt phối bắt đầu ghi từ ' + ngayVN(K.dau) + '.' : '') + '</p>';
}
window.ThongKe = { bat: bat, phoi: phoi, baoGia: baoGia, xoaBG: function (bg) { baoGia(bg, true); }, mo: mo, khoang: khoang, gui: gui };
})();
