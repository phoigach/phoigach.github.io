// Đăng nhập bằng danh sách trong tai-khoan.js. Mật khẩu không lưu dạng chữ, chỉ lưu mã băm SHA-256.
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
function cho() {
  var tk = phien();
  if (tk) { document.documentElement.classList.add('da-vao'); return Promise.resolve(tk); }
  return new Promise(function (ok) {
    var f = document.getElementById('f-vao'), loi = document.getElementById('v-loi'), nut = f.querySelector('button[type=submit]');
    document.documentElement.classList.remove('da-vao');
    setTimeout(function () { document.getElementById('v-ten').focus(); }, 50);
    f.onsubmit = function (e) {
      e.preventDefault(); loi.hidden = true; nut.disabled = true;
      var u = document.getElementById('v-ten').value.trim().toLowerCase(), p = document.getElementById('v-mk').value;
      bam(u, p).then(function (h) {
        var tk = timTk(u, h); nut.disabled = false;
        if (!tk) { loi.textContent = 'Sai tên đăng nhập hoặc mật khẩu.'; loi.hidden = false; return; }
        try { localStorage.setItem(KHOA, JSON.stringify({ u: u, h: h, han: Date.now() + NGAY * 864e5 })); } catch (e2) {}
        document.documentElement.classList.add('da-vao'); ok(tk);
      }, function (er) { nut.disabled = false; loi.textContent = er.message; loi.hidden = false; });
    };
  });
}
function thoat() { try { localStorage.removeItem(KHOA); localStorage.removeItem('pg_cc'); } catch (e) {} location.reload(); }
window.DangNhap = { cho: cho, thoat: thoat, bam: bam };
})();
