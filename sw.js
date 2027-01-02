// Ảnh phối sẵn (anh-phoi/), ảnh mặt gạch (anh-gach/), ảnh phong cách: giữ lại sau lần xem đầu, mỗi ngày hỏi lại mạng một lần xem ảnh có được sửa không.
// Đổi số bản mỗi khi sửa app. Trang và dữ liệu: mở từ bản đã lưu, không chờ mạng. Ảnh gạch: giữ lại sau lần xem đầu.
var BAN = 'phoi-gach-315', ANH = 'phoi-gach-anh';
// Ảnh phòng để riêng, ra bản mới không phải tải lại. Thay ảnh phòng trùng tên tệp thì tăng số ở cuối.
var ANH_PHONG = 'phoi-gach-phong-1';
var TEP = ['./', 'index.html', 'cao-cap.css', 'bo-chon.css', 'dien-thoai.css', 'dien-thoai.js', 'chuyen-app.js', 'tinh-nang-moi.js', 'chuc-mung.js', 'thong-ke.css', 'thong-ke.js', 'cau-hinh.js', 'du-lieu.js', 'tai-khoan.js', 'dang-nhap.js', 've-phong.js', 'dai-vien.js', 'kieu-lat.js', 'bao-gia.js', 'phieu-giao.js', 'dai-ly.js', 'goi-y.js', 'gach-rieng.js', 'gach-nhan.js', 'xem-360.js', 'xem.html', 'mat-tien.js', 'mat-tien-canh.js', 'mat-tien-man.js', 'xem-mt.html', 'gach-noi-bat.js', 'gach-noi-bat.css', 'xay-nha.html', 'xay-mt.html', 'xay-mt-canh.js', 'gach-noi-bat-video.js', 'mp4-muxer.js', 'app.js', 'tro-ly.js', 'hinh-be.js', 'bao-cao.js', 'bao-cao-tinh.js', 'mo-khoa.js', 'quy-cach.json', 'tro-ly.webp', 'gach.json', 'anh-phoi.json', 'anh-gui.json', 'icon-192.png', 'manifest.webmanifest'];
// Cloudflare Pages chuyển index.html sang / (và bỏ đuôi .html): trình duyệt không cho mở trang từ bản lưu đã qua chuyển hướng, nên chép lại thành bản sạch
function sach(m) { return m.redirected ? new Response(m.body, { status: m.status, statusText: m.statusText, headers: m.headers }) : m; }
// Chỉ giữ đúng ảnh: máy chủ trả trang chữ thay cho ảnh thiếu thì không lưu
function laAnh(m) { return m.ok && !/^text\//.test(m.headers.get('content-type') || ''); }
self.addEventListener('install', function (e) { e.waitUntil(caches.open(BAN).then(function (c) { return Promise.all(TEP.map(function (t) { return fetch(new Request(t, { cache: 'no-cache' })).then(function (m) { if (!m.ok) throw new Error(t + ' ' + m.status); return c.put(t, sach(m)); }); })); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.map(function (x) { if (x.indexOf('phoi-gach-') === 0 && x !== BAN && x !== ANH && x !== ANH_PHONG) return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
// Ảnh đã lưu: hiện ngay bản trong máy cho nhanh. Bản lưu đã quá 1 ngày thì hỏi lại mạng ở phía sau
// (mạng trả lời "không đổi" thì gần như không tốn dung lượng); ảnh trên web đã được sửa thì lưu bản mới, lần xem sau khách thấy ảnh mới.
// Giữ tối đa `toiDa` ảnh, quá thì bỏ ảnh lưu lâu nhất để máy khách (nhất là điện thoại) không bị đầy.
// Hỏi lại từng ảnh một, chờ vài giây cho ảnh khách đang xem tải xong đã, không giành mạng.
var NGAY_HOI_LAI = 864e5, DANG_HOI = {}, HANG_HOI = Promise.resolve();
// Đếm lại kho ảnh rất tốn (phải mở hết các ảnh đã lưu), nên dọn ở ảnh đầu tiên rồi cứ 40 ảnh một lần
var DA_LUU = {};
function luuMoi(c, req, m, toiDa) {
  return c.put(req, m).then(function () { var n = DA_LUU[toiDa] = (DA_LUU[toiDa] || 0) + 1; return n % 40 !== 1 ? [] : c.keys(); }).then(function (k) {
    if (k.length > toiDa) return Promise.all(k.slice(0, k.length - toiDa).map(function (x) { return c.delete(x); }));
  }).catch(function () {});
}
// Bỏ phần sau dấu ? rồi tìm đúng địa chỉ. Không dùng ignoreSearch: trình duyệt phải mở lần lượt mọi tệp đã lưu nên càng dùng lâu càng chậm
function boHoi(u) { return u.split('#')[0].split('?')[0]; }
function anhLuu(e, ten, toiDa, boQuery) {
  var req = e.request, khoa = boQuery ? boHoi(req.url) : req;
  return caches.open(ten).then(function (c) {
    return c.match(khoa).then(function (r) {
      var tai = function () { return fetch(req, { cache: 'no-cache' }).then(function (m) { if (laAnh(m)) luuMoi(c, khoa, m.clone(), toiDa); return m; }); };
      if (!r) return tai();
      var ngay = Date.parse(r.headers.get('date') || '') || 0;
      if (Date.now() - ngay > NGAY_HOI_LAI && !DANG_HOI[req.url]) {
        DANG_HOI[req.url] = 1;
        var hoi = Promise.all([HANG_HOI, new Promise(function (ok) { setTimeout(ok, 4000); })]).then(function () { return fetch(req, { cache: 'no-cache' }); }).then(function (m) {
          if (laAnh(m)) return luuMoi(c, khoa, m, toiDa);
        }).catch(function () {}).then(function () { delete DANG_HOI[req.url]; });
        HANG_HOI = hoi; if (e.waitUntil) e.waitUntil(hoi);
      }
      return r;
    });
  });
}
// Trang, mã và dữ liệu của app: đã lưu trong máy thì mở ngay, không chờ mạng. Mọi tệp cùng một bản (BAN) nên không lẫn cũ mới.
// Ra bản mới: trình duyệt thấy sw.js đổi thì tải trọn bản mới ở phía sau, trang tự mở lại nếu khách chưa thao tác (xem cuối app.js).
// Vì vậy sửa bất kỳ tệp nào cũng PHẢI tăng BAN, không thì máy khách giữ mãi tệp cũ.
function tepApp(e) {
  return caches.open(BAN).then(function (c) {
    var khoa = boHoi(e.request.url); return c.match(khoa).then(function (r) {
      return r || fetch(e.request, { cache: 'no-cache' }).then(function (m) { m = sach(m); if (m.ok) c.put(khoa, m.clone()); return m; });
    });
  });
}
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  // Giọng Yến thu sẵn (giong-yen/*.wav), video chúc mừng (chuc-mung/*.mp4): để trình duyệt tự tải, vì iPhone phát âm thanh cần trả từng đoạn (Range) mà bộ lưu không làm được
  if (u.origin === location.origin && (u.pathname.indexOf('/giong-yen/') >= 0 || /\/chuc-mung\/[^/]+\.mp4$/.test(u.pathname))) return;
  // Ảnh phòng dựng sẵn: giữ lại sau lần xem đầu, khỏi hỏi mạng mỗi lần đổi phòng
  if (u.origin === location.origin && /\/phong(-360)?\/[^/]+\.webp$/.test(u.pathname)) {
    e.respondWith(anhLuu(e, ANH_PHONG, 600, true));
  } else if (u.origin === location.origin && /\/(anh-phoi|anh-gach|anh-gach-hd|phong-cach|phong-cach-lon|mat-tien)\/|\/noi-bat\/[^/]+\.webp$/.test(u.pathname)) {
    e.respondWith(anhLuu(e, ANH, 2500, false));
  } else if (u.pathname.indexOf('/anh/face/') >= 0) {
    e.respondWith(caches.open(ANH).then(function (c) { return c.match(u.href).then(function (r) { return r || fetch(u.href, { mode: 'cors' }).then(function (m) { if (m.ok) c.put(u.href, m.clone()); return m; }); }); }));
  } else if (u.origin === location.origin) {
    e.respondWith(tepApp(e));
  }
});
