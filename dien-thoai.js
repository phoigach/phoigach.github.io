// Điện thoại: đưa thanh công cụ xuống dưới hình, chia trang thành bốn bước, gom nút ít dùng vào nút ⋯. Kiểu dáng ở dien-thoai.css.
(function () {
'use strict';
var mq = window.matchMedia('(max-width:700px)'), $ = function (i) { return document.getElementById(i); };
var main = document.querySelector('main'), khung = $('khung'), cheDo = $('che-do'), dau = document.querySelector('body>header'), BUOC = [['1', 'Gạch'], ['2', 'Phong cách'], ['3', 'Phòng'], ['4', 'Kết quả']];
if (!main || !khung || !cheDo || !dau) return;
main.dataset.b = '1';

var nav = document.createElement('nav'); nav.id = 'buoc-dt'; nav.setAttribute('role', 'tablist'); nav.setAttribute('aria-label', 'Các bước phối gạch');
nav.innerHTML = BUOC.map(function (b) { return '<button role="tab" data-b="' + b[0] + '" aria-selected="' + (b[0] === '1') + '"><i>Bước ' + b[0] + '</i>' + b[1] + '</button>'; }).join('');
var dc = $('dc-khoi'); if (dc) dc.parentNode.insertBefore(nav, dc.nextSibling); else khung.parentNode.insertBefore(nav, khung.nextSibling);
function sang(b, cuon) {
  if (!mq.matches) return;
  var doiBuoc = main.dataset.b !== b; main.dataset.b = b;
  [].forEach.call(nav.children, function (x) { x.setAttribute('aria-selected', x.dataset.b === b); });
  if (!cuon || !doiBuoc) return;
  // phần mới bắt đầu ngay dưới hàng bước, không để khách đứng giữa trang trống
  var y = nav.getBoundingClientRect().top + window.scrollY - khung.offsetHeight; if (nav.getBoundingClientRect().top <= khung.offsetHeight + 1) window.scrollTo(0, Math.max(0, mocNav() - khung.offsetHeight)); else if (window.scrollY > y) window.scrollTo(0, y);
}
// vị trí thật của hàng bước khi chưa bị ghim
function mocNav() { var t = nav.style.position; nav.style.position = 'static'; var y = nav.getBoundingClientRect().top + window.scrollY; nav.style.position = t; return y; }
nav.onclick = function (e) { var b = e.target.closest('[data-b]'); if (b) sang(b.dataset.b, true); };
// Bấm "Thay đổi" ở bộ gạch đã chọn, hoặc chạm nền/tường trong hình: về bước 1 trước khi app cuộn tới danh sách gạch
if (dc) dc.addEventListener('click', function (e) { if (e.target.closest('[data-doi]')) sang('1'); }, true);
$('cv').addEventListener('click', function () { sang('1'); }, true);

var them = document.createElement('button'); them.id = 'nut-them-dt'; them.className = 'tron'; them.setAttribute('aria-label', 'Mở thêm lựa chọn'); them.setAttribute('aria-expanded', 'false');
them.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>';
var menu = document.createElement('div'); menu.id = 'menu-dt'; menu.hidden = true;
dau.appendChild(them); dau.appendChild(menu);
var MUC = [['nut-tk', 'Thống kê'], ['nut-dl', 'Tài khoản đại lý'], ['m-nb', 'Gạch nổi bật'], ['m-hu', 'Hiệu ứng xây nhà'], ['nut-da', 'Tạo Dự Án Riêng'], ['nut-luu', 'Bộ sưu tập của bạn'], ['nut-sang', 'Đổi giao diện sáng / tối'], ['nut-cai', 'Cài app vào máy'], ['nut-thoat', 'Đăng xuất']];
function dongMenu() { menu.hidden = true; them.setAttribute('aria-expanded', 'false'); }
them.onclick = function (e) {
  e.stopPropagation(); if (!menu.hidden) return dongMenu();
  menu.innerHTML = MUC.filter(function (m) { return $(m[0]) && !$(m[0]).hidden; }).map(function (m) { return '<button data-n="' + m[0] + '">' + m[1] + '</button>'; }).join('');
  menu.hidden = false; them.setAttribute('aria-expanded', 'true');
};
menu.onclick = function (e) { var b = e.target.closest('[data-n]'); if (!b) return; dongMenu(); $(b.dataset.n).click(); };
document.addEventListener('click', function (e) { if (!menu.hidden && !menu.contains(e.target)) dongMenu(); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { dongMenu(); them.focus(); } });

// Thanh công cụ: dưới hình trên điện thoại; trong hình khi xem toàn màn hình hoặc trên máy tính
function xep() {
  var dt = mq.matches; document.documentElement.classList.toggle('co-dt', dt);
  if (dt && !document.fullscreenElement) { if (cheDo.parentNode === khung) khung.parentNode.insertBefore(cheDo, khung.nextSibling); } else if (cheDo.parentNode !== khung) khung.appendChild(cheDo);
  if (!dt) dongMenu();
}
xep(); document.addEventListener('fullscreenchange', xep);
if (mq.addEventListener) mq.addEventListener('change', xep); else mq.addListener(xep);
})();
