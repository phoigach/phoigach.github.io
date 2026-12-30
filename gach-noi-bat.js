// Màn Gạch nổi bật: 8 mẫu, vuốt qua lại. Mở trong app (nút Gạch nổi bật) hoặc từ link gửi khách noi-bat/<f>.html.
// THÊM, ĐỔI MẪU: sửa danh sách dưới đây rồi chạy `node ma-lam-anh/gach-noi-bat/tao.js` (chụp phòng, làm ảnh viên gạch, ảnh khung Zalo và trang link).
// Mỗi mẫu: f tên tệp (đổi ảnh thì đổi tên tệp), ten, dong chữ nền lớn, ma, anh tệp trong anh-gach-hd, kt [rộng, dài] cm, men, noi chỗ lát, cung gạch phối cùng,
// nen màu nền, chu màu chữ, h [phòng, phong cách, mã nền, mã tường]. Không ghi giá: khách và đại lý đều xem.
var GACH_NOI_BAT = (() => {
const L = n => '60120LANGBIANG00' + n + 'FP-H+', C = '3060PHUQUY002';
return [
  { f: 'xanh-duong', anh: '60120LANGBIANG005-1-c', ten: 'Langbiang xanh dương', dong: 'LANGBIANG', ma: L(5), kt: [60, 120], men: 'men bóng', noi: 'Ốp tường phòng ngủ', cung: 'Nền 100MOMENT001-H+', nen: '#263c78', chu: '#fff', h: ['ngu', 'marblekim', '100MOMENT001-H+', L(5)] },
  { f: 'hoa-xanh', anh: 'T3GB1322QAB00-v1', ten: 'Gạch bông cánh quạt xanh', dong: 'GẠCH BÔNG', ma: 'T3GB1322QAB00', kt: [20, 20], men: 'men mờ', noi: 'Lát nền bếp', cung: 'Tường ' + C, nen: '#1f6b4d', chu: '#fff', h: ['bep', 'indochine', 'T3GB1322QAB00', C] },
  { f: 'vang', anh: '60120LANGBIANG002-1-c', ten: 'Langbiang vàng', dong: 'LANGBIANG', ma: L(2), kt: [60, 120], men: 'men bóng', noi: 'Ốp tường phòng tắm', cung: 'Nền 100MOMENT001-H+', nen: '#eebd7c', chu: '#38200a', h: ['tam', 'sangam', '100MOMENT001-H+', L(2)] },
  { f: 'den', anh: '60120LANGBIANG007-1', ten: 'Langbiang đen vân vàng', dong: 'LANGBIANG', ma: L(7), kt: [60, 120], men: 'men bóng', noi: 'Ốp tường phòng khách', cung: 'Nền 100MOMENT002-H+', nen: '#2b221b', chu: '#ffe9bf', h: ['khach', 'marblekim', '100MOMENT002-H+', L(7)] },
  { f: 'sao', anh: '2020HOAMY006-1', ten: 'Hoa Mỹ sao xanh cam', dong: 'HOA MỸ', ma: '2020HOAMY006', kt: [20, 20], men: 'men mờ', noi: 'Lát nền bếp', cung: 'Tường ' + C, nen: '#a85a1d', chu: '#fff', h: ['bep', 'scandinavian', '2020HOAMY006', C] },
  { f: 'canh-hoa', anh: '2020MODERN002-t1', ten: 'Modern cánh hoa xanh đậm', dong: 'MODERN', ma: '2020MODERN002', kt: [20, 20], men: 'men mờ', noi: 'Lát nền phòng tắm', cung: 'Tường ' + C, nen: '#a9bfdb', chu: '#12263c', h: ['tam', 'modern', '2020MODERN002', C] },
  { f: 'xanh-la', anh: '60120LANGBIANG004-1', ten: 'Langbiang trắng vân xanh lá', dong: 'LANGBIANG', ma: L(4), kt: [60, 120], men: 'men bóng', noi: 'Ốp tường phòng khách', cung: 'Nền 100MOMENT001-H+', nen: '#4c5f38', chu: '#fff', h: ['khach', 'modern', '100MOMENT001-H+', L(4)] },
  { f: 'dat-nung', anh: 'COTTOLA-l1', ten: 'Cottola đỏ đất nung', dong: 'COTTOLA', ma: 'COTTOLA', kt: [40, 40], men: 'men mờ', noi: 'Lát nền bếp', cung: 'Tường ' + C, nen: '#9c3f19', chu: '#fff', h: ['bep', 'heritage', 'COTTOLA', C] }
];
})();
if (typeof module !== 'undefined') module.exports = GACH_NOI_BAT;

if (typeof document !== 'undefined') {
const NGHI = 7500, EM = 'cubic-bezier(.2,.8,.2,1)', IT = matchMedia('(prefers-reduced-motion:reduce)').matches;
const $ = i => document.getElementById(i), san = $('san'), khung = $('khung'), nen = $('nen');
// Mở trong app: app.js đưa PG.noiBat để kiểm tra mã còn bán, phối mã, đóng màn. Khách mở link thì không có
const APP = /[?&]app/.test(location.search) && (() => { try { return parent !== window && parent.PG && parent.PG.noiBat; } catch (e) { return null; } })() || null;
const DS = APP ? GACH_NOI_BAT.filter(d => APP.co(d.ma)) : GACH_NOI_BAT;
const ANH = {}, tai = u => ANH[u] ||= new Promise(ok => { const a = new Image(); a.onload = a.onerror = () => (a.decode ? a.decode().catch(() => {}) : Promise.resolve()).then(() => ok(a)); a.src = u; });
const link = h => 'xem/' + h[0] + '-' + h[1] + '.html#' + h[0] + '.' + h[1] + '.' + h.slice(2).map(m => m.replace(/\+/g, 'c') + '_thang_0_cung').join('.');
let i = -1, canh = null, luot = 0, chay = !IT && !!APP, /* khách mở link: đứng yên ở mẫu được gửi */ thanh = null;

$('ds').innerHTML = DS.map((d, k) => `<button data-k="${k}" aria-label="${d.ten}" style="background-image:url(noi-bat/${d.f}.webp)"><s></s></button>`).join('');

function dung(d) {
  const e = document.createElement('section'), r = d.kt[0] / d.kt[1], rong = innerWidth >= 760;
  // cỡ viên gạch vừa ô của nó
  const cao = rong ? Math.min(innerHeight * .46, 400) : Math.min(Math.max(innerHeight * .25, 150), 220) - 4, h = r === 1 ? Math.min(cao * (rong ? .8 : .86), rong ? 999 : innerWidth * .34) : cao;
  e.className = 'canh'; e.setAttribute('aria-label', d.ten);
  e.innerHTML = `<div class="chu" style="font-size:${(d.dong.length > 7 ? 15.5 : 20)}vw" aria-hidden="true">${d.dong}</div>
<div class="phong"><img src="noi-bat/${d.f}-phong.webp" alt="${d.noi} bằng ${d.ma}"></div>
<div class="o-gach"><div class="bong"></div><div class="nghieng"><div class="gach" style="--w:${h * r}px;--h:${h}px;--bong:${/bóng/.test(d.men) ? .75 : .3}"><i class="lung"></i><i class="trai"></i><i class="phai"></i><i class="tren"></i><i class="duoi"></i><i class="mat" style="background-image:url(noi-bat/${d.f}.webp)"></i></div></div></div>
<div class="tin"><h2>${d.ten}</h2><p class="ma">${d.ma}</p><p>${d.kt[0]}×${d.kt[1]} cm, ${d.men}</p><p>${d.noi}</p><p class="cung">${d.cung}</p></div>
<div class="hang-nut">${APP ? '<button class="nut chinh" data-l="phoi">Phối mã này</button>' : ''}<button class="nut${APP ? '' : ' chinh'}" data-l="360">${APP ? 'Xem 360°' : 'Xoay xem 360°'}</button><button class="nut" data-l="gui">Gửi Zalo</button></div>`;
  return e;
}

// Ảnh phòng hiện ra từng ô như thợ đang lát gạch
function lat(p, anh, tre) {
  const W = p.clientWidth, H = p.clientHeight, img = p.firstElementChild, cot = W > 600 ? 8 : 6, hang = Math.max(3, Math.round(H / (W / cot))), t = Math.max(W / anh.width, H / anh.height), aw = anh.width * t, ah = anh.height * t, w = W / cot, h = H / hang, o = [];
  let het = 0;
  for (let y = 0; y < hang; y++) for (let x = 0; x < cot; x++) {
    const b = document.createElement('b'), X = Math.round(x * w), Y = Math.round(y * h);
    b.style.cssText = `left:${X}px;top:${Y}px;width:${Math.round((x + 1) * w) - X}px;height:${Math.round((y + 1) * h) - Y}px;background-image:url(${img.getAttribute('src')});background-size:${aw}px ${ah}px;background-position:${(W - aw) / 2 - X}px ${(H - ah) / 2 - Y}px`;
    const lui = tre + (x + (hang - 1 - y)) * 62 + Math.random() * 50; het = Math.max(het, lui);
    b.animate([{ opacity: 0, transform: 'translateY(-26px) scale(1.16) rotate(' + (Math.random() * 10 - 5) + 'deg)' }, { opacity: 1, offset: .45 }, { opacity: 1, transform: 'none' }], { duration: 430, delay: lui, easing: EM, fill: 'backwards' });
    o.push(b);
  }
  img.style.visibility = 'hidden'; p.append(...o); p.style.boxShadow = 'none';
  setTimeout(() => { img.style.visibility = ''; p.style.boxShadow = ''; requestAnimationFrame(() => o.forEach(b => b.remove())); }, het + 470);
}

async function di(k, huong = 1) {
  k = (k + DS.length) % DS.length; if (k === i) return;
  const lan = ++luot, d = DS[k], dau = i < 0; i = k; dungGio();
  $('so').textContent = (k + 1) + ' / ' + DS.length;
  document.querySelectorAll('#ds button').forEach((b, j) => j === k ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
  if (!APP) try { history.replaceState(null, '', new URL('noi-bat/' + d.f + '.html', document.baseURI)); } catch (e) {}
  const [vien, phong] = await Promise.all([tai(`noi-bat/${d.f}.webp`), tai(`noi-bat/${d.f}-phong.webp`)]);
  if (lan !== luot) return;
  const B = document.body.style; B.setProperty('--chu', d.chu); B.setProperty('--nen', d.nen);
  // nền loang từ chỗ viên gạch
  const lop = document.createElement('i'); lop.style.background = d.nen; nen.append(lop);
  const don = () => { while (nen.firstChild !== lop && nen.contains(lop)) nen.firstChild.remove(); };
  const cu = canh, e = canh = dung(d);
  khung.querySelectorAll('.canh').forEach(x => x !== cu && x.remove());
  khung.append(e); bui.doi(vien, huong);
  if (IT) { don(); cu && cu.remove(); return; }
  if (dau) don(); else lop.animate([{ clipPath: `circle(0 at 50% 42%)` }, { clipPath: `circle(${Math.hypot(innerWidth, innerHeight) * .62}px at 50% 42%)` }], { duration: 850, easing: 'cubic-bezier(.5,0,.2,1)' }).onfinish = don;
  if (cu) {
    cu.style.pointerEvents = 'none';
    const ra = (q, kf, t) => cu.querySelector(q).animate(kf, { duration: t, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' });
    ra('.phong', { opacity: 0, transform: `translateX(${-huong * 90}px) scale(.94)` }, 380); ra('.tin', { opacity: 0, transform: `translateX(${-huong * 40}px)` }, 260); ra('.chu', { opacity: 0 }, 200); ra('.hang-nut', { opacity: 0 }, 200); ra('.bong', { opacity: 0 }, 150);
    ra('.nghieng', { opacity: 0, transform: `translate(${-huong * 60}px,-55vh) rotateY(${-huong * 140}deg) scale(.6)` }, 480);
    setTimeout(() => cu.remove(), 500);
  }
  // viên gạch xoay vào giữa màn, rồi về chỗ
  const g = e.querySelector('.gach'), a = e.querySelector('.nghieng').getBoundingClientRect(), b = khung.getBoundingClientRect(), dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height * .44 - a.top - a.height / 2;
  const to = Math.min(b.width * .62 / a.width, b.height * .72 / a.height, 2.1);
  g.animate([
    { transform: `translate3d(${dx + huong * 120}px,${dy + innerHeight * .8}px,0) scale(${to * .5}) rotateX(50deg) rotateY(${huong * 300}deg)`, easing: 'cubic-bezier(.15,.75,.25,1)' },
    { transform: `translate3d(${dx}px,${dy}px,0) scale(${to}) rotateX(4deg) rotateY(-16deg)`, offset: .56, easing: 'cubic-bezier(.6,0,.2,1)' },
    { transform: `translate3d(${dx}px,${dy}px,0) scale(${to}) rotateX(2deg) rotateY(-2deg)`, offset: .66, easing: 'cubic-bezier(.6,0,.15,1)' },
    { transform: 'translate3d(0,0,0) scale(1) rotateX(6deg) rotateY(-24deg)' }], { duration: 1750, fill: 'backwards' });
  e.querySelector('.mat').animate([{ backgroundPosition: 'center' }, { backgroundPosition: 'center' }], 1);
  try { e.querySelector('.mat').animate([{ backgroundPosition: '180% 0' }, { backgroundPosition: '-90% 0' }], { duration: 1300, delay: 650, pseudoElement: '::after' }); } catch (x) {}
  g.animate([{ translate: '0 0' }, { translate: '0 -7px' }, { translate: '0 0' }], { duration: 4200, delay: 1800, iterations: Infinity, easing: 'ease-in-out' });
  e.querySelector('.bong').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 1500, fill: 'backwards' });
  e.querySelector('.chu').animate([{ opacity: 0, transform: `translateX(${huong * 30}vw)` }, { opacity: .22, transform: 'none', offset: .45 }, { opacity: .22, transform: 'none', offset: .72 }, { opacity: 0, transform: 'none' }], { duration: 1700, delay: 100, easing: EM, fill: 'backwards' });
  [...e.querySelector('.tin').children].forEach((x, n) => x.animate([{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 1230 + n * 70, easing: EM, fill: 'backwards' }));
  [...e.querySelector('.hang-nut').children].forEach((x, n) => x.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: 1450 + n * 70, easing: EM, fill: 'backwards' }));
  lat(e.querySelector('.phong'), phong, 1180);
  henGio(1500);
  for (const s of [1, -1]) { const n = DS[(k + s + DS.length) % DS.length]; tai(`noi-bat/${n.f}.webp`); tai(`noi-bat/${n.f}-phong.webp`); }
}

// Tự chuyển mẫu, thanh chạy dưới ảnh nhỏ
function dungGio() { if (thanh) { thanh.onfinish = null; thanh.cancel(); thanh = null; } }
function henGio(tre = 0) {
  dungGio(); if (!chay || i < 0) return;
  thanh = document.querySelectorAll('#ds s')[i].animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: NGHI, delay: tre, fill: 'both' });
  thanh.onfinish = () => di(i + 1, 1); if (document.hidden) thanh.pause();
}
const nutDung = () => { $('dung').setAttribute('aria-label', chay ? 'Tạm dừng' : 'Tự chạy'); $('dung').querySelector('path').setAttribute('d', chay ? 'M9 6v12M15 6v12' : 'M8 5.5v13l10-6.5z'); };
$('dung').onclick = () => { chay = !chay; nutDung(); chay ? henGio() : dungGio(); }; nutDung();
$('toi').onclick = () => di(i + 1, 1); $('lui').onclick = () => di(i - 1, -1);
$('ds').onclick = e => { const b = e.target.closest('button'); if (b) di(+b.dataset.k, +b.dataset.k > i ? 1 : -1); };
addEventListener('keydown', e => { if ($('lop-360')) { if (e.key === 'Escape') dong360(); return; } if (e.key === 'Escape' && APP) return APP.dong(); if (e.key === 'ArrowRight') di(i + 1, 1); else if (e.key === 'ArrowLeft') di(i - 1, -1); });
document.addEventListener('visibilitychange', () => { if (thanh) document.hidden || $('lop-360') ? thanh.pause() : thanh.play(); bui.chay(); });

// Vuốt ngang, lăn chuột; rê chuột thì gạch nghiêng theo
let cham = null, vuaVuot = 0, lan = 0;
san.addEventListener('pointerdown', e => { if (e.target.closest('footer,#lop-360')) return; cham = { x: e.clientX, y: e.clientY, id: e.pointerId }; if (thanh) thanh.pause(); });
addEventListener('pointermove', e => {
  if (cham && e.pointerId === cham.id) { const dx = e.clientX - cham.x; if (canh) { canh.style.transform = `translateX(${dx * .3}px)`; nghieng(dx / 160, 0); } }
  else if (e.pointerType === 'mouse') nghieng(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1);
});
const tha = e => {
  if (!cham || e.pointerId !== cham.id) return; const dx = e.clientX - cham.x, dy = e.clientY - cham.y; cham = null;
  if (canh) { if (!IT) canh.animate([{ transform: canh.style.transform || 'none' }, { transform: 'none' }], { duration: 300, easing: EM }); canh.style.transform = ''; nghieng(0, 0); }
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) { vuaVuot = Date.now(); di(i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); } else if (thanh && !document.hidden) thanh.play();
};
addEventListener('pointerup', tha); addEventListener('pointercancel', tha);
san.addEventListener('click', e => { if (Date.now() - vuaVuot < 350 && e.target.closest('[data-l]')) { e.preventDefault(); e.stopPropagation(); } }, true);
san.addEventListener('dragstart', e => e.preventDefault());
san.addEventListener('wheel', e => { if ($('lop-360')) return; const v = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (Math.abs(v) < 20 || Date.now() - lan < 900) return; lan = Date.now(); di(i + (v > 0 ? 1 : -1), v > 0 ? 1 : -1); }, { passive: true });
function nghieng(x, y) { const n = canh && canh.querySelector('.nghieng'); if (n && !IT) n.style.transform = `rotateY(${Math.max(-1, Math.min(1, x)) * 16}deg) rotateX(${-y * 9}deg)`; }

// Mảnh gạch vỡ bay quanh, cắt từ chính ảnh viên gạch; mảnh gần và xa thì nhòe
const bui = (() => {
  const cv = $('bui'), c = cv.getContext('2d'); let W, H, T = 1, m = [], raf = 0, t0 = 0;
  const co = () => { T = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = san.clientHeight; cv.width = W * T; cv.height = H * T; }; co(); addEventListener('resize', co);
  const manh = (anh, r, nhoe) => {
    const s = document.createElement('canvas'), R = (r + nhoe * 2) * T, k = s.getContext('2d'), n = 4 + Math.random() * 3 | 0; s.width = s.height = R * 2; if (nhoe && 'filter' in k) k.filter = `blur(${nhoe * T}px)`;
    const p = document.createElement('canvas'), q = p.getContext('2d'); p.width = p.height = R * 2; q.translate(R, R); q.beginPath();
    for (let a = 0; a < n; a++) { const g = (a + Math.random() * .5) / n * Math.PI * 2, l = r * T * (.65 + Math.random() * .35); q.lineTo(Math.cos(g) * l, Math.sin(g) * l); } q.closePath(); q.clip();
    const w = Math.min(anh.width, anh.height) * .4, x = Math.random() * (anh.width - w), y = Math.random() * (anh.height - w); q.drawImage(anh, x, y, w, w, -R, -R, R * 2, R * 2);
    q.strokeStyle = '#ffffff80'; q.lineWidth = 1.5 * T; q.stroke(); k.drawImage(p, 0, 0); return s;
  };
  const ve = t => {
    raf = 0; const dt = Math.min(.05, (t - t0) / 1000 || .016); t0 = t; c.setTransform(T, 0, 0, T, 0, 0); c.clearRect(0, 0, W, H);
    m = m.filter(o => {
      o.t += dt; if (o.t < 0) return true; const ham = Math.exp(-dt * 2.4); o.vx = o.vx * ham + o.tx * (1 - ham); o.vy = o.vy * ham + o.ty * (1 - ham); o.x += o.vx * dt; o.y += o.vy * dt; o.g += o.vg * dt;
      if (o.het) o.a -= dt * 2.5; else o.a = Math.min(1, o.a + dt * 3); if (o.a <= 0) return false; if (o.y < -60) o.y = H + 50; if (o.x < -60) o.x = W + 50; if (o.x > W + 60) o.x = -50;
      const s = o.s, r = s.width / T; c.save(); c.globalAlpha = o.a * o.mo; c.translate(o.x, o.y); c.rotate(o.g); c.scale(1, .55 + .45 * Math.cos(o.t * o.lat)); c.drawImage(s, -r / 2, -r / 2, r, r); c.restore(); return true;
    });
    chay();
  };
  const chay = () => { if (!raf && !document.hidden && m.length) raf = requestAnimationFrame(ve); };
  return { chay, doi(anh, huong) {
    if (IT || !anh.width) return; m.forEach(o => { o.het = 1; o.ty = -500; });
    const n = W > 760 ? 20 : 13;
    for (let j = 0; j < n; j++) {
      const z = Math.random(), gan = z > .8, r = gan ? 17 + Math.random() * 12 : 4 + z * 9, goc = Math.random() * Math.PI * 2, v = 180 + Math.random() * 520;
      m.push({ s: manh(anh, r, gan ? 4 : z < .25 ? 1.5 : 0), x: W / 2, y: H * .45, vx: Math.cos(goc) * v * (W > 760 ? 1.7 : 1), vy: Math.sin(goc) * v, tx: huong * -6 + Math.random() * 12 - 6, ty: -5 - z * 13, g: goc, vg: Math.random() * 1.2 - .6, lat: .5 + Math.random(), a: 0, mo: gan ? .75 : .92, t: -.5 });
    }
    chay();
  } };
})();
let hr; addEventListener('resize', () => { clearTimeout(hr); hr = setTimeout(() => { if (!canh) return; const n = dung(DS[i]); canh.replaceWith(n); canh = n; }, 200); });

// Ba nút của mỗi mẫu
khung.addEventListener('click', e => {
  const b = e.target.closest('[data-l]'), d = DS[i]; if (!b || !d) return;
  if (b.dataset.l === 'phoi') APP.phoi(d); else if (b.dataset.l === '360') mo360(d); else gui(d);
});
let henTin; function noi(t) { const o = $('tin-nho'); o.textContent = t; o.hidden = false; clearTimeout(henTin); henTin = setTimeout(() => { o.hidden = true; }, 3500); }
function mo360(d) {
  const o = document.createElement('div'); o.id = 'lop-360'; o.innerHTML = '<div><span></span><button type="button">Đóng</button></div><iframe allow="accelerometer; gyroscope; autoplay" title="Phòng 360 độ"></iframe>';
  o.querySelector('span').textContent = d.ten; o.querySelector('button').onclick = dong360;
  const f = o.querySelector('iframe'); f.onload = () => { try { const s = f.contentDocument.createElement('style'); s.textContent = '.x-mo-app{display:none!important}'; f.contentDocument.head.append(s); } catch (x) {} };
  f.src = new URL(link(d.h), document.baseURI).href; san.append(o); if (thanh) thanh.pause(); o.querySelector('button').focus();
}
function dong360() { const o = $('lop-360'); if (o) o.remove(); if (thanh) thanh.play(); }
// Gửi Zalo: khung xem trước lấy ảnh og của trang noi-bat/<f>.html, khách bấm là mở đúng mẫu này
function gui(d) {
  const l = new URL('noi-bat/' + d.f + '.html', document.baseURI).href, t = `${d.ten}, mã ${d.ma}, ${d.kt[0]}×${d.kt[1]} cm, ${d.men}. Bấm link để xem gạch và phòng 360°:\n${l}`;
  const chepCu = () => { const o = document.createElement('textarea'); o.value = t; document.body.append(o); o.select(); const ok = document.execCommand('copy'); o.remove(); if (!ok) throw new Error('chép'); };
  const chep = () => (navigator.clipboard ? navigator.clipboard.writeText(t).catch(chepCu) : Promise.resolve().then(chepCu)).then(() => noi('Đã chép link, dán vào Zalo gửi khách'), () => noi('Chưa chép được, link là ' + l));
  if (/Android|iPhone|iPad/i.test(navigator.userAgent) && navigator.share) return navigator.share({ title: d.ten + ' · Phối Gạch Đồng Tâm', text: t }).catch(e => { if (!e || e.name !== 'AbortError') return chep(); });
  return chep();
}
if (APP) { $('dong').hidden = false; $('dong').onclick = () => APP.dong(); }
const f0 = (location.pathname.match(/([\w-]+)(?:\.html)?$/) || [])[1];
if (DS.length) di(Math.max(0, DS.findIndex(d => d.f === f0)));
}
