// Màn chúc mừng (YẾN 1/1/2027): bé bot nhảy đôi với khủng long khi lưu mẫu, với mèo khi lưu báo giá, với lạc đà khi lưu phiếu giao, với khủng long để chúc năm mới khi mở app.
// Gọi qua PG.chucMung trong app.js, tệp này chỉ tải khi cần.
//   ChucMung.mo({ con: 'long' | 'meo' | 'lacda', chu, phu, o: [[nhãn, số hoặc chữ, đơn vị]], nam: 1 = màn năm mới, xong: hàm gọi khi đóng, nhận 1 nếu màn đã hiện thật })
// Điệu nhảy là video 60 hình mỗi giây, không tiếng, lặp liền: chuc-mung/<con>.mp4, hình chờ <con>.jpg. Con vật: LottieFiles (Alex Bradt, Alice, Alexander Rozhkov), Lottie Simple License.
(function () {
'use strict';
var CSS = '#cm{position:fixed;inset:0;border-radius:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#fff;color:#3b3a37;overflow:auto;overflow-x:hidden;cursor:pointer}#cm:focus{outline:0}#cm::backdrop{background:#fff}#cm *{box-sizing:border-box}'
  + '#cm .cm-trong{max-width:460px;min-height:100%;margin:auto;padding:14px 18px calc(18px + env(safe-area-inset-bottom));display:flex;flex-direction:column;text-align:center}#cm video{display:block;width:min(100%,54vh);width:min(100%,54svh);height:auto;aspect-ratio:1;margin:auto auto 0;pointer-events:none}'
  + '#cm h2{font-size:34px;line-height:1.15;font-weight:800;color:#b87900;margin:14px 0 6px;text-wrap:balance}#cm p{margin:0 auto;font-size:17px;line-height:1.45;color:#62605b;max-width:24em;text-wrap:balance}'
  + '#cm .cm-o{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:22px 0 16px}#cm .cm-o div{--m:#a86e00;border:2.5px solid var(--m);background:var(--m);border-radius:16px;overflow:hidden;color:#fff;font-size:13px;font-weight:700;line-height:1.2}#cm .cm-o div:nth-child(2){--m:#12806f}#cm .cm-o div:nth-child(3){--m:#1d6fa8}#cm .cm-o span{display:block;padding:6px 3px 7px}#cm .cm-o b{display:block;background:#fff;color:var(--m);border-radius:13px;padding:15px 2px;font-size:19px;font-weight:800;font-variant-numeric:tabular-nums;white-space:nowrap}'
  + '#cm button{margin:auto 0 0;min-height:54px;border:0;border-radius:16px;background:#12806f;color:#fff;font:inherit;font-size:18px;font-weight:800;box-shadow:0 4px 0 #0b594d;cursor:pointer}#cm button:active{transform:translateY(4px);box-shadow:none}#cm button:focus-visible{outline:3px solid #1d6fa8;outline-offset:3px}'
  + '#cm.nam,#cm.nam::backdrop{background:#7d1218}#cm.nam .cm-trong{max-width:min(600px,74vh);max-width:min(600px,74svh);padding:0 0 calc(24px + env(safe-area-inset-bottom))}#cm.nam video{width:100%;margin:auto 0 0;border-radius:22px}#cm.nam p{color:#ffe9b8;padding:16px 18px}#cm.nam button{margin:0 18px auto;background:#ffc94d;color:#5c0c11;box-shadow:0 4px 0 #c98a10}'
  + '@media(prefers-reduced-motion:no-preference){#cm h2{animation:cm-nhay .5s .25s cubic-bezier(.3,1.7,.5,1) both}#cm .cm-o div{animation:cm-nhay .45s .6s cubic-bezier(.3,1.6,.5,1) both}#cm .cm-o div:nth-child(2){animation-delay:.78s}#cm .cm-o div:nth-child(3){animation-delay:.96s}}@keyframes cm-nhay{from{opacity:0;transform:scale(.6)}}';
function sach(s) { return String(s).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
function viet(n) { return typeof n === 'number' ? n.toLocaleString('vi-VN') : n; }
window.ChucMung = { mo: function (o) {
  if (document.getElementById('cm') || !window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) { if (o.xong) o.xong(); return; }
  if (!document.getElementById('cm-css')) { var c = document.createElement('style'); c.id = 'cm-css'; c.textContent = CSS; document.head.appendChild(c); }
  var yen = matchMedia('(prefers-reduced-motion:reduce)').matches, d = document.createElement('dialog'), truoc = document.activeElement, het = 0, hen = 0, tep = 'chuc-mung/' + (o.nam ? 'nam' : o.con);
  d.id = 'cm'; if (o.nam) d.className = 'nam'; d.setAttribute('aria-label', o.nam ? 'Chúc mừng năm mới 2027' : o.chu);
  d.innerHTML = '<div class="cm-trong"><video poster="' + tep + '.jpg" width="900" height="900" muted playsinline loop preload="auto" aria-hidden="true"></video>' + (o.nam ? '' : '<h2>' + sach(o.chu) + '</h2>') + '<p>' + sach(o.phu) + '</p>'
    + (o.o ? '<div class="cm-o">' + o.o.map(function (x) { return '<div><span>' + sach(x[0]) + '</span><b>' + sach(viet(x[1]) + (x[2] || '')) + '</b></div>'; }).join('') + '</div>' : '') + '<button type="button">' + (o.nam ? 'Vào app' : 'Tiếp tục') + '</button></div>';
  function dong() { if (het) return; het = 1; clearTimeout(hen); if (d.open) d.close(); d.remove(); if (dia) URL.revokeObjectURL(dia); if (truoc && truoc.isConnected && truoc.focus) truoc.focus({ preventScroll: true }); if (o.xong) o.xong(1); }
  // Không ai bấm thì tự đóng sau một bài nhảy, khỏi vướng việc đang làm
  function henDong() { clearTimeout(hen); hen = setTimeout(dong, o.nam ? 14400 : 7200); }
  document.body.appendChild(d); d.showModal(); d.addEventListener('close', dong); d.onclick = dong; d.tabIndex = -1; d.focus({ preventScroll: true }); henDong();
  var v = d.querySelector('video'), dia = '';
  // Tải trọn video rồi mới phát: iPhone chỉ phát video từ máy chủ trả từng đoạn (Range), mà phoigach.pages.dev không trả được. Trong lúc tải đã có hình chờ
  function phat(u) { if (het) return; v.src = u; var k = v.play(); if (k && k.catch) k.catch(function () {}); }
  v.muted = true; v.addEventListener('playing', henDong, { once: true });
  if (!yen) fetch(tep + '.mp4').then(function (m) { if (!m.ok) throw new Error(m.status); return m.blob(); }).then(function (b) { if (het) return; dia = URL.createObjectURL(new Blob([b], { type: 'video/mp4' })); phat(dia); }).catch(function () { phat(tep + '.mp4'); });
  if (yen || !o.o) return;
  var so = [].slice.call(d.querySelectorAll('.cm-o b')), t0 = performance.now();
  (function dem(n) { var con = 0; if (het) return; so.forEach(function (b, i) { var x = o.o[i], u = Math.max(0, Math.min(1, (n - t0 - 700 - i * 180) / 700)); if (typeof x[1] !== 'number') return; if (u < 1) con = 1; b.textContent = viet(u < 1 ? Math.round(x[1] * u * u * (3 - 2 * u)) : x[1]) + (x[2] || ''); }); if (con) requestAnimationFrame(dem); })(t0);
} };
})();
