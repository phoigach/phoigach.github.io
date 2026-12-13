// Ảnh phối sẵn (anh-phoi/), ảnh mặt gạch (anh-gach/), ảnh phong cách: giữ lại sau lần xem đầu.
// Đổi số bản mỗi khi sửa app. Trang và dữ liệu: lấy mạng trước, mất mạng thì dùng bản đã lưu. Ảnh gạch: giữ lại sau lần xem đầu.
var BAN = 'phoi-gach-17', ANH = 'phoi-gach-anh';
var TEP = ['./', 'index.html', 'cao-cap.css', 'bo-chon.css', 'cau-hinh.js', 'tai-khoan.js', 'dang-nhap.js', 've-phong.js', 'goi-y.js', 'app.js', 'gach.json', 'anh-phoi.json', 'icon-192.png', 'manifest.webmanifest'];
['khach', 'ngu', 'bep', 'tam'].forEach(function (p) { ['trai', 'giua', 'phai'].forEach(function (g) { ['do', 'sang', 'phan'].forEach(function (l) { TEP.push('phong/' + p + '-' + g + '-' + l + '.webp'); }); }); });
self.addEventListener('install', function (e) { e.waitUntil(caches.open(BAN).then(function (c) { return c.addAll(TEP.map(function (t) { return new Request(t, { cache: 'no-cache' }); })); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.map(function (x) { if (x.indexOf('phoi-gach-') === 0 && x !== BAN && x !== ANH) return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  // Ảnh phòng dựng sẵn: lấy từ bộ nhớ của bản hiện tại (đổi BAN là tải lại), khỏi hỏi mạng mỗi lần mở app
  if (u.origin === location.origin && /\/phong\/[^/]+\.webp$/.test(u.pathname)) {
    e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || fetch(e.request).then(function (m) { if (m.ok) { var b = m.clone(); caches.open(BAN).then(function (c) { c.put(e.request, b); }); } return m; }); }));
  } else if (u.origin === location.origin && /\/(anh-phoi|anh-gach|phong-cach)\//.test(u.pathname)) {
    e.respondWith(caches.open(ANH).then(function (c) { return c.match(e.request).then(function (r) { return r || fetch(e.request).then(function (m) { if (m.ok) c.put(e.request, m.clone()); return m; }); }); }));
  } else if (u.pathname.indexOf('/anh/face/') >= 0) {
    e.respondWith(caches.open(ANH).then(function (c) { return c.match(u.href).then(function (r) { return r || fetch(u.href, { mode: 'cors' }).then(function (m) { if (m.ok) c.put(u.href, m.clone()); return m; }); }); }));
  } else if (u.origin === location.origin) {
    e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(function (m) { if (m.ok) { var b = m.clone(); caches.open(BAN).then(function (c) { c.put(e.request, b); }); } return m; }).catch(function () { return caches.match(e.request, { ignoreSearch: true }); }));
  }
});
