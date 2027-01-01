// Có CAU_HINH.taiKhoan (địa chỉ Apps Script): hỏi bảng tính riêng của chủ app, chỉ gửi mã băm, không gửi mật khẩu.
// Chưa có, hoặc không gọi được: dùng danh sách trong tai-khoan.js. Mật khẩu không lưu dạng chữ, chỉ lưu mã băm SHA-256.
(function () {
'use strict';
// Đăng nhập một lần là máy nhớ luôn (gia hạn mỗi lần mở app), tới khi bấm Thoát hoặc tài khoản bị khoá/xoá.
var KHOA = 'pg_tk', NGAY = 3650;
function hex(b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
function bam(u, p) {
  if (!(window.crypto && crypto.subtle)) return Promise.reject(new Error('Trình duyệt không hỗ trợ, hãy mở bằng Chrome, Safari hoặc Edge bản mới.'));
  return crypto.subtle.digest('SHA-256', new TextEncoder().encode('pg|' + u.trim().toLowerCase() + '|' + p)).then(hex);
}
function ds() { return (window.TAI_KHOAN || []).filter(function (x) { return !x.khoa; }); }
function timTk(u, h) { return ds().find(function (x) { return x.u.toLowerCase() === u && x.h === h; }) || null; }
function phien() { try { var s = JSON.parse(localStorage.getItem(KHOA)); if (s && s.han > Date.now()) { var tk = timTk(s.u, s.h); if (tk) { s.han = Date.now() + NGAY * 864e5; localStorage.setItem(KHOA, JSON.stringify(s)); } return tk; } } catch (e) {} return null; }
// Hỏi bảng tính. Trả {ok, ten, quyen}; không gọi được thì trả null
function hoi(u, h) {
  var url = window.CAU_HINH && CAU_HINH.taiKhoan; if (!url || !window.fetch) return Promise.resolve(null);
  var goi = fetch(url, { method: 'POST', body: JSON.stringify({ u: u, h: h }) }).then(function (r) { return r.ok ? r.json() : null; }).then(function (k) { return k && typeof k.ok === 'boolean' && !k.loi ? k : null; }).catch(function () { return null; });
  return Promise.race([goi, new Promise(function (ok) { setTimeout(function () { ok(null); }, 12000); })]);
}
function giu(u, h, k) { try { localStorage.setItem(KHOA, JSON.stringify({ u: u, h: h, ten: k ? k.ten : undefined, quyen: k ? k.quyen : undefined, dl: k ? k.dl : undefined, sheet: k ? 1 : undefined, han: Date.now() + NGAY * 864e5 })); } catch (e) {} }
// Máy đã đăng nhập bằng bảng tính: vào ngay, hỏi lại ở phía sau; bị khoá hoặc đổi mật khẩu thì đăng xuất
function phienSheet() {
  if (!(window.CAU_HINH && CAU_HINH.taiKhoan)) return null;
  var s = null; try { s = JSON.parse(localStorage.getItem(KHOA)); } catch (e) {}
  if (!s || !s.h || !(s.han > Date.now()) || !(s.sheet || timTk(s.u, s.h))) return null;
  if (s.sheet) hoi(s.u, s.h).then(function (k) { if (!k || k.cho) return; if (k.ok) { giu(s.u, s.h, k); window.dispatchEvent(new CustomEvent('pg-quyen', { detail: { dl: k.dl } })); } else thoat(); });
  return s.sheet ? { u: s.u, ten: s.ten, quyen: s.quyen, dl: s.dl, h: s.h } : timTk(s.u, s.h);
}
function cho() {
  var tk = window.CAU_HINH && CAU_HINH.taiKhoan ? phienSheet() : phien();
  if (tk) { document.documentElement.classList.add('da-vao'); return Promise.resolve(tk); }
  return new Promise(function (ok) {
    var f = document.getElementById('f-vao'), loi = document.getElementById('v-loi'), nut = f.querySelector('button[type=submit]');
    var chu = nut.textContent, khoa = function (b) { nut.disabled = b; nut.textContent = b ? 'Đang kiểm tra…' : chu; };
    document.documentElement.classList.remove('da-vao');
    setTimeout(function () { document.getElementById('v-ten').focus(); }, 50);
    f.onsubmit = function (e) {
      e.preventDefault(); loi.hidden = true; khoa(true);
      var u = document.getElementById('v-ten').value.trim().toLowerCase(), p = document.getElementById('v-mk').value;
      bam(u, p).then(function (h) { return hoi(u, h).then(function (k) {
        // tài khoản có trong tai-khoan.js vẫn vào được khi bảng tính chưa điền mật khẩu cho họ
        var tk = k && k.ok ? { u: u, ten: k.ten, quyen: k.quyen, dl: k.dl, h: h } : timTk(u, h); khoa(false);
        if (!tk) { loi.textContent = k && k.het ? 'Tài khoản đã hết hạn dùng. Liên hệ người cấp tài khoản để gia hạn.' : k && k.cho ? 'Nhập sai nhiều lần. Đợi 10 phút rồi thử lại.' : !k && CAU_HINH.taiKhoan ? 'Chưa kiểm tra được tài khoản. Xem lại mạng rồi thử lại.' : 'Sai tên đăng nhập hoặc mật khẩu.'; loi.hidden = false; return; }
        giu(u, h, k && k.ok ? k : null); document.documentElement.classList.add('da-vao'); ok(tk);
      }); }).catch(function (er) { khoa(false); loi.textContent = er.message; loi.hidden = false; });
    };
  });
}
// Tài khoản khách hàng đại lý (Yến 26/12/2026): chỉ phối gạch, không thấy giá, tồn kho, báo giá, phiếu giao.
// Nhận ra bằng tên đăng nhập bắt đầu bằng "daily" (không tính dấu, khoảng trắng: "Đại lý Minh" cũng được), hoặc máy chủ trả quyen = 'khach'.
// Không truyền tk thì xét người đang đăng nhập trên máy.
function laKhach(tk) {
  if (!tk) try { tk = JSON.parse(localStorage.getItem(KHOA)); } catch (e) {}
  return !!tk && (tk.quyen === 'khach' || /^daily/.test(String(tk.u || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\s]/g, '').replace(/đ/g, 'd')));
}
function thoat() { try { localStorage.removeItem(KHOA); localStorage.removeItem('pg_cc'); localStorage.removeItem('pg_gia'); localStorage.removeItem('pg_sheet'); localStorage.removeItem('pg_mk'); } catch (e) {} location.reload(); }
window.DangNhap = { cho: cho, thoat: thoat, bam: bam, khach: laKhach };
})();
