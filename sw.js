// Ảnh phối sẵn (anh-phoi/), ảnh mặt gạch (anh-gach/), ảnh phong cách: giữ lại sau lần xem đầu.
// Đổi số bản mỗi khi sửa app. Trang và dữ liệu: lấy mạng trước, mất mạng thì dùng bản đã lưu. Ảnh gạch: giữ lại sau lần xem đầu.
var BAN = 'phoi-gach-65', ANH = 'phoi-gach-anh';
// Ảnh phòng để riêng, ra bản mới không phải tải lại. Thay ảnh phòng trùng tên tệp thì tăng số ở cuối.
var ANH_PHONG = 'phoi-gach-phong-1';
var TEP = ['./', 'index.html', 'cao-cap.css', 'bo-chon.css', 'cau-hinh.js', 'tai-khoan.js', 'dang-nhap.js', 've-phong.js', 'dai-vien.js', 'bao-gia.js', 'goi-y.js', 'xem-360.js', 'xem.html', 'mat-tien.js', 'mat-tien-canh.js', 'mat-tien-man.js', 'xem-mt.html', 'app.js', 'gach.json', 'anh-phoi.json', 'icon-192.png', 'manifest.webmanifest'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(BAN).then(function (c) { return c.addAll(TEP.map(function (t) { return new Request(t, { cache: 'no-cache' }); })); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.map(function (x) { if (x.indexOf('phoi-gach-') === 0 && x !== BAN && x !== ANH && x !== ANH_PHONG) return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  // Ảnh phòng dựng sẵn: giữ lại sau lần xem đầu, khỏi hỏi mạng mỗi lần đổi phòng
  if (u.origin === location.origin && /\/phong(-360)?\/[^/]+\.webp$/.test(u.pathname)) {
    e.respondWith(caches.open(ANH_PHONG).then(function (c) { return c.match(e.request, { ignoreSearch: true }).then(function (r) { return r || fetch(e.request).then(function (m) { if (m.ok) c.put(e.request, m.clone()); return m; }); }); }));
  } else if (u.origin === location.origin && /\/(anh-phoi|anh-gach|anh-gach-hd|phong-cach|phong-cach-lon|mat-tien)\//.test(u.pathname)) {
    e.respondWith(caches.open(ANH).then(function (c) { return c.match(e.request).then(function (r) { return r || fetch(e.request).then(function (m) { if (m.ok) c.put(e.request, m.clone()); return m; }); }); }));
  } else if (u.pathname.indexOf('/anh/face/') >= 0) {
    e.respondWith(caches.open(ANH).then(function (c) { return c.match(u.href).then(function (r) { return r || fetch(u.href, { mode: 'cors' }).then(function (m) { if (m.ok) c.put(u.href, m.clone()); return m; }); }); }));
  } else if (u.origin === location.origin) {
    e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(function (m) { if (m.ok) { var b = m.clone(); caches.open(BAN).then(function (c) { c.put(e.request, b); }); } return m; }).catch(function () { return caches.match(e.request, { ignoreSearch: true }); }));
  }
});
