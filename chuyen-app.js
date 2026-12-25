// Chuyển từ app cũ (phoigach.github.io) sang app mới (CAU_HINH.appMoi), mang theo dữ liệu lưu trong máy.
// App cũ: thanh vàng dưới đầu trang (bình thường ẩn, chỉ hiện khi link cũ hỏng, xem canhHong), bấm một cái là mở app mới kèm dữ liệu ở sau dấu # của địa chỉ (phần này trình duyệt không gửi lên máy chủ nào).
// App mới: nhận dữ liệu, gộp vào máy (không đè thứ đang có), rồi mời cài app.
// iPhone cho mỗi app một ngăn nhớ riêng, nên app cũ chép thêm một bản vào bộ nhớ tạm; app mới cài xong có nút "Dán dữ liệu từ app cũ" ở màn đăng nhập.
(function () {
'use strict';
var CU = 'phoigach.github.io', MOI = window.CAU_HINH && CAU_HINH.appMoi || '', DAU = 'chuyen=', HAN = 30 * 6e4;
if (!MOI) return;
var laCu = location.hostname === CU, laMoi = location.origin === new URL(MOI).origin; if (!laCu && !laMoi) return;
var IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1), DT = IOS || /Android/i.test(navigator.userAgent);
var trongApp = matchMedia('(display-mode: standalone)').matches || !!navigator.standalone;
var ANH = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/, TEP_ANH = /^(https:\/\/)?[\w.\/%+-]+$/, TRONG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mOsqan5DwAFPwJCy1xT4QAAAABJRU5ErkJggg==';
function doc(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
function ghi(k, v) { try { localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); return true; } catch (e) { return false; } }

/* ---------- những gì được mang sang ---------- */
// Không mang: bảng giá, tồn kho, câu hỏi bé bot (app mới tự lấy lại) và số thống kê đang chờ gửi (app cũ tự gửi nốt, mang theo sẽ bị đếm hai lần)
var GOP = { pg_luu: 'luu', pg_thich: 'thich', pg_duan: 'duan' };
function loai(k) {
  if (GOP[k]) return GOP[k]; if (k === 'pg_tk') return 'tk';
  if (/^pg_(bg|pgh)_.*_xoa$|^pg_pgh_xoa_/.test(k)) return 'xoa'; if (/^pg_pgh_nhap_/.test(k)) return 'don';
  if (/^pg_bg_/.test(k)) return 'bg'; if (/^pg_pgh_/.test(k)) return 'pgh';
  return /^(dv360|pg_(kt|gan|ghim|dang|tinhTien|mt|sang|tl_doc)|pg_(bgc|tkbu|chi|moi)_.*)$/.test(k) ? 'don' : '';
}
function khoaMang() { var r = []; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (loai(k)) r.push(k); } return r.sort(); }
function vet() { return khoaMang().map(function (k) { return k + '\n' + localStorage.getItem(k); }).join('\n'); }
function gopLai() {
  var d = {};
  khoaMang().forEach(function (k) {
    var l = loai(k), v = doc(k); if (v == null) v = localStorage.getItem(k);
    if (l === 'bg' || l === 'pgh') { v = Array.isArray(v) ? v.filter(function (x) { return x && !x.len; }) : []; if (!v.length) return; } // đã có trên bảng tính thì app mới tự tải về
    d[k] = v;
  });
  return d;
}

/* ---------- đóng gói, mở gói ---------- */
function b64(u8) { var s = ''; for (var i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function tuB64(s) { s = atob(s.replace(/-/g, '+').replace(/_/g, '/')); var u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
function qua(u8, ong) { return new Response(new Blob([u8]).stream().pipeThrough(ong)).arrayBuffer().then(function (b) { return new Uint8Array(b); }); }
function nen(o) {
  var u = new TextEncoder().encode(JSON.stringify(o)); if (!window.CompressionStream) return Promise.resolve('0' + b64(u));
  return qua(u, new CompressionStream('gzip')).then(function (z) { return '1' + b64(z); });
}
function mo(s) {
  return Promise.resolve().then(function () {
    var u = tuB64(s.slice(1)); if (s[0] === '0') return u;
    if (!window.DecompressionStream) throw new Error('trình duyệt cũ'); return qua(u, new DecompressionStream('gzip'));
  }).then(function (u) {
    var o = JSON.parse(new TextDecoder().decode(u)); if (!o || !o.d || typeof o.d !== 'object') throw new Error('gói hỏng');
    if (!(Math.abs(Date.now() - o.luc) < HAN)) { var e = new Error('gói cũ'); e.cu = 1; throw e; } return o.d;
  });
}
function nhoAnh(a, w) {
  return new Promise(function (ok) {
    if (!ANH.test(a || '')) return ok(a || ''); var i = new Image(); i.onerror = function () { ok(a); };
    i.onload = function () { var t = Math.min(1, w / i.width), c = document.createElement('canvas'); c.width = Math.round(i.width * t); c.height = Math.round(i.height * t); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); var b = c.toDataURL('image/jpeg', 0.6); ok(b.length < a.length ? b : a); }; i.src = a;
  });
}
// Địa chỉ dài quá thì điện thoại không mở được: gói lớn thì thu nhỏ ảnh, vẫn lớn thì bỏ dần ảnh của bộ cũ nhất. Mã gạch, tên khách, số liệu luôn giữ đủ
function dongGoi() {
  var d = gopLai(), toiDa = DT ? 3.5e5 : 1.4e6, co = [];
  Object.keys(d).forEach(function (k) { if (/^(luu|bg|pgh)$/.test(loai(k)) && Array.isArray(d[k])) d[k].forEach(function (x) { if (x && x.anh) co.push([x, k === 'pg_luu']); }); });
  var tong = function () { return nen({ v: 1, luc: Date.now(), d: d }); };
  var bo = function (s) { if (s.length <= toiDa || !co.length) return s; co.splice(-Math.ceil(co.length / 4)).forEach(function (c) { c[0].anh = c[1] ? TRONG : ''; }); return tong().then(bo); };
  return tong().then(function (s) { if (s.length <= toiDa) return s; return Promise.all(co.map(function (c) { return nhoAnh(c[0].anh, 320).then(function (a) { c[0].anh = a; }); })).then(tong).then(bo); });
}

/* ---------- nhận vào app mới ---------- */
// Địa chỉ ai cũng gõ được, nên chỉ nhận đúng các khoá đã biết, ảnh phải đúng là ảnh, chữ bỏ dấu có thể thành mã lệnh
function sach(v, k, sau) {
  if (sau > 12) return null;
  if (typeof v === 'string') return k === 'anh' ? (ANH.test(v) || TEP_ANH.test(v) ? v : '') : v.replace(/</g, '‹').replace(/>/g, '›').replace(/"/g, '”');
  if (Array.isArray(v)) return v.map(function (x) { return sach(x, '', sau + 1); });
  if (v && typeof v === 'object') { var r = {}; Object.keys(v).forEach(function (x) { if (x !== '__proto__') r[sach(x, '', sau)] = sach(v[x], x, sau + 1); }); return r; }
  return v;
}
function mang(x) { return Array.isArray(x) ? x.filter(function (y) { return y != null; }) : []; }
function gopTheo(cu, moi, ma, luc) { var r = {}, tt = []; mang(cu).concat(mang(moi)).forEach(function (x) { var m = ma(x); if (!(m in r)) tt.push(m); if (!(m in r) || (luc && (x[luc] || 0) > (r[m][luc] || 0))) r[m] = x; }); return tt.map(function (m) { return r[m]; }); }
function moiTruoc(l, luc) { return l.sort(function (a, b) { return (b[luc] || 0) - (a[luc] || 0); }); }
function nhan(d) {
  var dem = { bo: 0, thich: 0, duan: 0, hong: 0 }; d = d || {};
  Object.keys(d).forEach(function (k) {
    var l = loai(k), v = l && sach(d[k], '', 0), cu = l && doc(k), r = null; if (!l || v == null) return;
    if (l === 'tk') { if (!(v.u && v.h && v.han > Date.now()) || (cu && cu.han > Date.now())) return; r = v; }
    else if (l === 'luu') { r = gopTheo(cu, mang(v).filter(function (x) { return x.p && x.b && typeof x.b === 'object'; }), function (x) { return JSON.stringify([x.p, x.cach, x.b]); }).slice(0, 24); dem.bo = r.length; }
    else if (l === 'thich') { r = gopTheo(cu, mang(v).filter(function (x) { return typeof x === 'string'; }), String); dem.thich = r.length; }
    else if (l === 'duan') { r = moiTruoc(gopTheo(cu, mang(v).filter(function (x) { return x.id && x.b && Array.isArray(x.b.nen) && Array.isArray(x.b.tuong); }), function (x) { return x.id; }, 'ngay'), 'ngay').slice(0, 40); dem.duan = r.length; }
    else if (l === 'xoa') r = gopTheo(cu, v, String);
    else if (l === 'bg') r = moiTruoc(gopTheo(cu, v, function (x) { return String(x.tao || x.so); }, 'sua'), 'sua');
    else if (l === 'pgh') r = moiTruoc(gopTheo(cu, v, function (x) { return String(x.id); }, 'sua'), 'sua');
    else { if (localStorage.getItem(k) != null) return; r = v; }
    if (!ghi(k, r)) dem.hong++;
  });
  dem.ten = (doc('pg_tk') || {}).ten || (doc('pg_tk') || {}).u || ''; ghi('pg_chuyen', dem); return dem;
}

/* ---------- giao diện ---------- */
function kieu() {
  if (document.getElementById('ch-css')) return; var s = document.createElement('style'); s.id = 'ch-css'; s.textContent =
    '#ch-thanh{display:flex;align-items:center;justify-content:center;gap:8px 16px;width:100%;min-height:48px;padding:8px 14px;background:linear-gradient(180deg,#F3DDAA,#D9B678);color:#14161a;font-size:14.5px;line-height:1.35;font-weight:500;text-align:left;position:relative;z-index:5}'
    + '#ch-thanh b{flex:none;padding:8px 16px;border-radius:999px;background:#14161a;color:#F0D9A4;font-weight:600;white-space:nowrap}#ch-thanh:disabled{opacity:.75}html:not(.da-vao) #ch-thanh{display:none}'
    + '#ch-man{position:fixed;inset:0;z-index:99990;display:flex;padding:20px;overflow:auto;background:rgba(6,12,10,.82)}#ch-man>div{margin:auto;width:100%;max-width:440px;padding:26px 24px;border-radius:18px;background:#fff;color:#1E1D1B;font-size:15.5px;line-height:1.55}'
    + '#ch-man img{width:60px;height:60px;border-radius:14px;display:block;margin-bottom:14px}#ch-man h2{font-size:22px;line-height:1.3;margin-bottom:6px;color:#1E1D1B}#ch-man ol{margin:12px 0 0;padding-left:22px}#ch-man li{margin-bottom:8px}#ch-man p+p{margin-top:8px}'
    + '#ch-man button{display:block;width:100%;min-height:50px;margin-top:16px;border-radius:12px;background:#14161a;color:#F0D9A4;font-weight:600;font-size:16px}#ch-man button.phu{margin-top:6px;min-height:44px;background:none;color:#6B5A36;font-weight:500;font-size:15px}'
    + '#vao button.ch-dan{display:block;margin-bottom:10px;min-height:44px;width:100%;border:1px solid var(--ke-2);border-radius:12px;color:var(--vang-sang);font-weight:500}';
  document.head.appendChild(s);
}
function nut(chu, lam, lop) { var b = document.createElement('button'); b.type = 'button'; b.textContent = chu; b.onclick = lam; if (lop) b.className = lop; return b; }

// App cũ: thanh vàng
function appCu(hong) {
  kieu(); var t = document.createElement('button'), san = null, chuNut = localStorage.getItem('pg_da_chuyen') ? 'Mở app mới' : 'Chuyển ngay'; t.id = 'ch-thanh'; t.type = 'button';
  t.innerHTML = '<span></span><b></b>'; var chu = t.firstChild, n = t.lastChild;
  chu.textContent = localStorage.getItem('pg_da_chuyen') ? 'Đây là app cũ. Bạn đã chuyển sang app mới rồi.' : hong ? 'Link cũ đang trục trặc. Bấm để sang app mới, dữ liệu trong máy được mang theo.' : 'Đã có app Phối Gạch mới. Bấm để chuyển, dữ liệu trong máy được mang theo.'; n.textContent = chuNut;
  document.querySelector('body>header').insertAdjacentElement('afterend', t);
  var cai = document.getElementById('nut-cai'); var caiCu = cai && cai.hidden; if (cai) cai.hidden = true; // không mời cài thêm app cũ nữa
  // Gói sẵn để lúc bấm mở được ngay (iPhone chỉ cho mở trang và chép khi làm liền theo cú bấm)
  var goi = function () { var v = vet(); if (san && san.v === v && Date.now() - san.luc < HAN / 3) return Promise.resolve(san.s); return dongGoi().then(function (s) { san = { v: v, s: s, luc: Date.now() }; return s; }); };
  var di = function (s) {
    if (IOS && navigator.clipboard) navigator.clipboard.writeText('PHOIGACH:' + s).catch(function () {});
    ghi('pg_da_chuyen', String(Date.now())); var u = MOI + '#' + DAU + s;
    if (!trongApp) { location.href = u; return; }
    var a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
  };
  ['pointerenter', 'touchstart', 'focus'].forEach(function (e) { t.addEventListener(e, function () { goi().catch(function () {}); }, { passive: true }); });
  setTimeout(function () { if (doc('pg_tk')) goi().catch(function () {}); }, 3000);
  t.onclick = function () {
    if (san && san.v === vet() && Date.now() - san.luc < HAN / 3) return di(san.s);
    t.disabled = true; n.textContent = 'Đang gói dữ liệu…';
    goi().then(di, function (e) { console.error(e); location.href = MOI; }).then(function () { t.disabled = false; n.textContent = chuNut; });
  };
  return function () { t.remove(); if (cai) cai.hidden = caiCu; };
}
// App đã cài mở từ bản lưu trong máy nên link cũ hỏng vẫn chạy được: lúc đó app tự hỏi cả hai địa chỉ rồi mới mời chuyển.
// Hỏi link cũ bằng HEAD vì sw.js không đụng tới HEAD (GET sẽ lấy bản lưu trong máy và tưởng link còn sống).
// Hỏng 3 lần liền, cách nhau 20 giây, mà link mới vẫn mở được thì mới hiện; mất mạng thì không hiện; link cũ chạy lại thì tự ẩn.
function canhHong() {
  var lan = 0, bo = null, hen = 0, dang = false;
  var song = function (u, cach) { return Promise.race([fetch(u + 'sw.js?kt=' + Date.now(), { method: cach, cache: 'no-store' }).then(function (m) { return m.ok; }, function () { return false; }), new Promise(function (ok) { setTimeout(function () { ok(false); }, 12000); })]); };
  var hoi = function () {
    if (dang || document.hidden) return; dang = true; clearTimeout(hen);
    song(location.origin + '/', 'HEAD').then(function (c) { return c ? 'tot' : song(MOI, 'GET').then(function (m) { return m ? 'hong' : 'mang'; }); }).then(function (k) {
      dang = false; lan = k === 'hong' ? lan + 1 : 0;
      if (k === 'tot' && bo) { bo(); bo = null; } if (lan >= 3 && !bo) bo = appCu(true);
      hen = setTimeout(hoi, k === 'hong' && !bo ? 20000 : 10 * 6e4);
    });
  };
  hoi(); document.addEventListener('visibilitychange', hoi); addEventListener('online', hoi);
}

// App mới: báo đã nhận và mời cài
function manMoi(x) {
  kieu(); var m = document.createElement('div'), h = document.createElement('div'); m.id = 'ch-man'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Chuyển sang app mới'); m.appendChild(h); document.body.appendChild(m);
  var dong = function () { try { localStorage.removeItem('pg_chuyen'); } catch (e) {} m.remove(); };
  var ve = function (tua, doan, buoc, nuts) {
    h.innerHTML = '<img src="icon-192.png" alt="">'; var t = document.createElement('h2'); t.textContent = tua; h.appendChild(t);
    doan.forEach(function (d) { var p = document.createElement('p'); p.textContent = d; h.appendChild(p); });
    if (buoc) { var o = document.createElement('ol'); buoc.forEach(function (b) { var l = document.createElement('li'); l.textContent = b; o.appendChild(l); }); h.appendChild(o); }
    nuts.forEach(function (b) { h.appendChild(b); });
  };
  if (x.loi) return ve('Chưa mang được dữ liệu sang', [x.loi], null, [nut('Vào app', dong)]);
  var co = [x.bo && x.bo + ' bộ phối đã lưu', x.thich && x.thich + ' gạch yêu thích', x.duan && x.duan + ' dự án'].filter(Boolean).join(', ');
  var kq = [(x.ten ? 'Tài khoản ' + x.ten + '. ' : '') + (co ? 'Đang có ' + co + '.' : 'Máy cũ chưa lưu bộ phối hay gạch yêu thích nào.')]; if (x.hong) kq.push('Máy gần hết chỗ nên có phần chưa lưu được. Đừng gỡ app cũ vội.');
  var xong = function () { ve('Đã cài app mới', ['Mở app bằng biểu tượng Phối Gạch vừa hiện trên máy.', 'Xem đủ dữ liệu rồi thì gỡ app cũ. App cũ là app có thanh vàng "Mở app mới" ở đầu màn hình.'], null, [nut('Vào app', dong)]); };
  var veCai = function () {
    var sau = nut('Để sau, dùng luôn trên trang này', dong, 'phu');
    if (IOS) return ve('Còn cài app lên màn hình', kq, ['Bấm nút Chia sẻ (ô vuông có mũi tên lên), chọn "Thêm vào MH chính".', 'Mở app mới từ màn hình chính, bấm "Dán dữ liệu từ app cũ" rồi chọn "Dán".'], [nut('Tôi hiểu rồi', dong)]);
    if (window.moiCai) return ve('Đã mang dữ liệu sang', kq, null, [nut('Cài app mới', function () { var c = window.moiCai; window.moiCai = null; if (!c) return veCai(); c.prompt(); c.userChoice.then(function (r) { if (r.outcome === 'accepted') xong(); else veCai(); }); }), sau]);
    if (DT) return ve('Còn cài app lên màn hình', kq, ['Bấm dấu ba chấm ở góc trên.', 'Chọn "Cài đặt ứng dụng" hoặc "Thêm vào màn hình chính".', 'Không thấy mục đó thì chọn "Mở trong Chrome", nút Cài app mới sẽ hiện ra.'], [sau]);
    ve('Còn cài app vào máy', kq, ['Bấm biểu tượng cài đặt ở cuối thanh địa chỉ của Chrome hoặc Edge.', 'Chọn "Cài đặt".'], [sau]);
  };
  veCai(); addEventListener('beforeinstallprompt', function () { if (m.isConnected) setTimeout(veCai, 0); }); addEventListener('appinstalled', function () { if (m.isConnected) xong(); });
}
function loiNhan(e) { return e && e.cu ? 'Lần chuyển này đã quá 30 phút. Bạn mở app cũ, bấm "Chuyển ngay" lại nhé.' : 'Dữ liệu chép sang không đủ. Bạn mở app cũ, bấm "Chuyển ngay" lại nhé. Dữ liệu trong app cũ vẫn còn nguyên.'; }
function nutDan() {
  var f = document.getElementById('f-vao'); if (!f || document.documentElement.classList.contains('da-vao')) return; kieu();
  var nhanChu = function (s) {
    s = String(s || '').trim(); if (s.indexOf('PHOIGACH:') !== 0) { alert('Chưa thấy dữ liệu để dán. Bạn mở app cũ, bấm "Chuyển ngay", rồi quay lại đây bấm dán.'); return; }
    mo(s.slice(9)).then(function (d) { nhan(d); localStorage.removeItem('pg_chuyen'); if (navigator.clipboard) navigator.clipboard.writeText('').catch(function () {}); location.reload(); }).catch(function (e) { alert(loiNhan(e)); });
  };
  f.insertAdjacentElement('beforebegin', nut('Dán dữ liệu từ app cũ', function () {
    var tay = function () { var s = prompt('Dán dữ liệu từ app cũ vào ô này:'); if (s) nhanChu(s); };
    if (navigator.clipboard && navigator.clipboard.readText) navigator.clipboard.readText().then(nhanChu, tay); else tay();
  }, 'ch-dan'));
}

if (laCu) {
  // #thu-chuyen: xem thử thanh vàng khi link cũ còn tốt
  if (CAU_HINH.appMoiHien === 'luon' || location.hash === '#thu-chuyen') appCu(); else if (CAU_HINH.appMoiHien === 'hong') canhHong();
  return;
}
if (location.hash.indexOf('#' + DAU) === 0) {
  var goiDen = location.hash.slice(1 + DAU.length); history.replaceState(null, '', location.pathname); // xoá ngay khỏi thanh địa chỉ và lịch sử
  mo(goiDen).then(function (d) { nhan(d); location.reload(); }).catch(function (e) { console.error(e); manMoi({ loi: loiNhan(e) }); });
} else {
  var x = doc('pg_chuyen'); if (x && trongApp) localStorage.removeItem('pg_chuyen'); else if (x) manMoi(x);
  if (trongApp && IOS) nutDan();
}
})();
