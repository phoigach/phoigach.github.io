// Video ngắn của một mẫu gạch nổi bật, làm ngay trên máy người dùng: vẽ từng khung hình ra canvas rồi nén H.264 thành tệp MP4 mở được trong Zalo.
// Không có giá, không có tồn kho. Khung hình đầu là hình hoàn chỉnh vì Zalo lấy khung đầu làm ảnh bìa.
var VIDEO_NB = (() => {
const W = 720, H = 1280, FPS = 30, DAI = 8, CAO = 800, PH = '"Be Vietnam Pro","Segoe UI",Roboto,sans-serif';
const kep = x => x < 0 ? 0 : x > 1 ? 1 : x, doan = (t, a, b) => kep((t - a) / (b - a)), ra = x => 1 - Math.pow(1 - x, 3), em = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, tron = (a, b, x) => a + (b - a) * x;
const anh = u => new Promise((ok, loi) => { const a = new Image(); a.onload = () => ok(a); a.onerror = () => loi(new Error('không tải được ảnh')); a.src = u; });
// ngẫu nhiên cố định, để khung nào cũng vẽ lại y như nhau
const so = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

async function canh(d) {
  const [vien, phong, logo] = await Promise.all([anh(`noi-bat/${d.f}.webp`), anh(`noi-bat/${d.f}-phong.webp`), anh('icon-192.png')]);
  if (document.fonts) await Promise.all([500, 600, 800].map(k => document.fonts.load(k + ' 40px "Be Vietnam Pro"', d.ten + d.ma).catch(() => {})));
  const r = d.kt[0] / d.kt[1], gh = r === 1 ? 270 : r < .4 ? 380 : 350, gw = gh * r, gx = r < .4 ? 130 : r < 1 ? 145 : 185, gy = CAO + 190;
  // cắt ảnh viên gạch đúng tỉ lệ viên
  const sw = Math.min(vien.width, vien.height * r), sh = sw / r, sx = (vien.width - sw) / 2, sy = (vien.height - sh) / 2;
  const chuX = r < .4 ? 250 : r < 1 ? 275 : 360, chuR = W - chuX - 36;
  const lat = (() => { const o = [], cot = 6, hang = 7; for (let y = 0; y < hang; y++) for (let x = 0; x < cot; x++) o.push({ x: x * W / cot, y: y * CAO / hang, w: W / cot, h: CAO / hang, tre: (x + hang - 1 - y) * .085 + so(x + y * 9) * .07, g: so(x * 3 + y) * .3 - .15 }); return o; })();
  const manh = Array.from({ length: 22 }, (_, j) => { const n = 4 + so(j) * 3 | 0, R = j % 5 ? 8 + so(j + 50) * 18 : 30 + so(j + 9) * 18; return { R, p: Array.from({ length: n }, (_, a) => { const g = (a + so(j * 7 + a) * .5) / n * Math.PI * 2, l = R * (.65 + so(j * 3 + a) * .35); return [Math.cos(g) * l, Math.sin(g) * l]; }), goc: so(j + 20) * 6.28, xa: 260 + so(j + 30) * 520, u: so(j + 40), v: so(j + 60), q: so(j + 70) * 2 - 1 }; });

  // viên gạch xoay quanh trục đứng, có bề dày, có xa gần
  function gach(c, x, y, h, goc) {
    const w = h * r, F = h * 3.4, cs = Math.cos(goc), sn = Math.sin(goc), day = Math.max(10, h * .035), at = (u, z) => { const X = u * w * cs + z * sn, Z = u * w * sn - z * cs, k = F / (F + Z); return [x + X * k, h / 2 * k]; };
    const truoc = cs > 0, N = 48;
    // cạnh bên nhìn thấy
    const m = (cs > 0) === (sn > 0) ? .5 : -.5, a = at(m, 0), b = at(m, -day * 1), e = truoc ? b : a, q = truoc ? a : b;
    c.fillStyle = m > 0 ? '#e3dacd' : '#cfc4b4'; c.beginPath(); c.moveTo(q[0], y - q[1]); c.lineTo(e[0], y - e[1]); c.lineTo(e[0], y + e[1]); c.lineTo(q[0], y + q[1]); c.fill();
    for (let i = 0; i < N; i++) {
      const u0 = i / N - .5, u1 = (i + 1) / N - .5, z = truoc ? 0 : -day, p = at(u0, z), n = at(u1, z), l = Math.min(p[0], n[0]), rg = Math.abs(n[0] - p[0]) + .8, cao = (p[1] + n[1]) / 2;
      if (truoc) c.drawImage(vien, sx + i / N * sw, sy, sw / N, sh, l, y - cao, rg, cao * 2); else { c.fillStyle = i % 4 ? '#c9bdac' : '#b8ab99'; c.fillRect(l, y - cao, rg, cao * 2); }
    }
    if (truoc && /bóng/.test(d.men)) return at; return at;
  }
  function phongAnh(c, x, y, w, h, phong1) { // phần ảnh phòng ứng với ô (x, y, w, h) của khung W × CAO
    const k = Math.max(W / phong.width, CAO / phong.height) * phong1, ox = (W - phong.width * k) / 2, oy = (CAO - phong.height * k) / 2;
    c.drawImage(phong, (x - ox) / k, (y - oy) / k, w / k, h / k, x, y, w, h);
  }
  function ngat(c, chu, rong) { const o = []; let h = ''; chu.split(' ').forEach(t => { const m = h ? h + ' ' + t : t; if (h && c.measureText(m).width > rong) { o.push(h); h = t; } else h = m; }); o.push(h); return o; }
  function vua(c, chu, kieu, co, rong) { do c.font = kieu + ' ' + co + 'px ' + PH; while (c.measureText(chu).width > rong && --co > 12); }
  function chuGach(c, t) {
    let y = CAO + 62, n = 0; const dong = (ve, buoc) => { const a = ra(doan(t, n * .09, n * .09 + .5)); c.save(); c.globalAlpha *= a; c.translate(0, (1 - a) * 30); ve(y); c.restore(); y += buoc; n++; };
    c.fillStyle = d.chu; c.textBaseline = 'middle'; c.textAlign = 'left';
    let co = 44, ds; do { c.font = '800 ' + co + 'px ' + PH; ds = ngat(c, d.ten, chuR); co -= 2; } while ((ds.length > 3 || ds.some(x => c.measureText(x).width > chuR)) && co > 26);
    const coT = co + 2; ds.forEach(x => dong(Y => { c.font = '800 ' + coT + 'px ' + PH; c.fillText(x, chuX, Y); }, coT * 1.14)); y += 14;
    dong(Y => { vua(c, d.ma, '600', 28, chuR); c.fillText(d.ma, chuX, Y); }, 40);
    [`${d.kt[0]}×${d.kt[1]} cm, ${d.men}`, d.noi].forEach(x => dong(Y => { vua(c, x, '500', 25, chuR); c.fillText(x, chuX, Y); }, 36));
  }
  function chan(c) {
    c.globalAlpha = .28; c.fillStyle = d.chu; c.fillRect(36, H - 108, W - 72, 1.5); c.globalAlpha = 1;
    c.save(); c.beginPath(); c.roundRect ? c.roundRect(36, H - 82, 52, 52, 12) : c.rect(36, H - 82, 52, 52); c.clip(); c.drawImage(logo, 36, H - 82, 52, 52); c.restore();
    c.fillStyle = d.chu; c.textBaseline = 'middle'; c.textAlign = 'left'; c.font = '600 27px ' + PH; c.fillText('Phối Gạch Đồng Tâm', 104, H - 55);
  }
  function bong(c, x, y, w) { const g = c.createRadialGradient(0, 0, 0, 0, 0, w); g.addColorStop(0, '#0006'); g.addColorStop(1, '#0000'); c.save(); c.translate(x, y); c.scale(1, .13); c.fillStyle = g; c.fillRect(-w, -w, w * 2, w * 2); c.restore(); }
  // hình hoàn chỉnh (đầu và cuối video)
  function xong(c, t) {
    c.fillStyle = d.nen; c.fillRect(0, 0, W, H); phongAnh(c, 0, 0, W, CAO, 1 + .05 * kep(t / 3)); bong(c, gx, gy + gh / 2 + 16, gw * .75); gach(c, gx, gy + Math.sin(t * 1.9) * 4, gh, -.38 + Math.sin(t * 1.3) * .1); chuGach(c, 9); chan(c);
  }
  // T0 giây đầu là hình hoàn chỉnh, sau đó nền loang che hết rồi hiệu ứng chạy
  const T0 = .7;
  return function ve(c, t) {
    c.save(); c.globalAlpha = 1;
    if (t < T0 + .55) {
      xong(c, 0); if (t <= T0) { c.restore(); return; }
      c.beginPath(); c.arc(W / 2, H * .47, Math.hypot(W, H) * .6 * em(doan(t, T0, T0 + .55)), 0, 7); c.clip();
    }
    const s = t - T0 - .3; // giờ của hiệu ứng
    c.fillStyle = d.nen; c.fillRect(0, 0, W, H);
    // chữ nền lớn
    const cn = doan(s, .1, .6) * (1 - doan(s, 1.5, 2.1)); if (cn > 0) { c.globalAlpha = cn * .2; c.fillStyle = d.chu; c.textAlign = 'center'; c.textBaseline = 'middle'; vua(c, d.dong, '800', 170, W - 40); c.fillText(d.dong, W / 2 + (1 - ra(doan(s, .1, .8))) * 260, 330); c.globalAlpha = 1; }
    // mảnh vỡ bay ra từ viên gạch rồi trôi chậm
    const no = ra(doan(s, .5, 2.2)), mo = doan(s, .5, .8) * (1 - doan(s, 2.6, 3.4)); if (mo > 0) manh.forEach(m => { const g = m.goc + s * m.q; c.save(); c.globalAlpha = mo * .92; c.translate(W / 2 + Math.cos(m.goc) * m.xa * no * .7, H * .46 + Math.sin(m.goc) * m.xa * no - s * 14); c.rotate(g); c.scale(1, .55 + .45 * Math.cos(s * 1.5 + m.goc)); c.beginPath(); m.p.forEach(p => c.lineTo(p[0], p[1])); c.closePath(); c.clip(); const k = Math.min(vien.width, vien.height) * .3; c.drawImage(vien, m.u * (vien.width - k), m.v * (vien.height - k), k, k, -m.R, -m.R, m.R * 2, m.R * 2); c.restore(); });
    // ảnh phòng lát từng ô
    if (s > 2) { if (s > 3.95) phongAnh(c, 0, 0, W, CAO, 1 + .05 * kep((t - DAI + 3) / 3)); else lat.forEach(o => { const k = doan(s, 2 + o.tre, 2.45 + o.tre), e = ra(k); if (!k) return; c.save(); c.globalAlpha = kep(k * 2.2); c.translate(o.x + o.w / 2, o.y + o.h / 2 - (1 - e) * 46); c.rotate(o.g * (1 - e)); c.scale(1 + (1 - e) * .2, 1 + (1 - e) * .2); c.translate(-o.x - o.w / 2, -o.y - o.h / 2); phongAnh(c, o.x, o.y, o.w + .6, o.h + .6, 1); c.restore(); }); }
    if (s > 2.5) { chuGach(c, s - 2.5); c.globalAlpha = doan(s, 3, 3.5); chan(c); c.globalAlpha = 1; }
    // viên gạch: xoay vào giữa, đứng lại, rồi về góc
    const v = ra(doan(s, 0, 1.25)), g = em(doan(s, 1.75, 2.55)), to = Math.min(W * .74 / gw, 760 / gh), h0 = gh * to, x = tron(W / 2, gx, g), y = tron(tron(H + h0 * .7, H * .47, v), gy, g), h = tron(h0 * (.55 + .45 * v), gh, g), q = tron(tron(5.2, -.3, v) + .22 * doan(s, 1.25, 1.75), -.38, g), lac = g === 1 ? 1 : 0;
    if (g > .8) { c.globalAlpha = (g - .8) * 5; bong(c, gx, gy + gh / 2 + 16, gw * .75); c.globalAlpha = 1; }
    const ts = t - (DAI - 3); if (s > 0) gach(c, x, y + lac * Math.sin(ts * 1.9) * 4 * doan(s, 2.55, 3), h, q + lac * Math.sin(ts * 1.3) * .1 * doan(s, 2.55, 3));
    // vệt sáng quét qua mặt gạch lúc đứng giữa
    const l = doan(s, 1.05, 1.75); if (l > 0 && l < 1) { const w = h * r; c.save(); c.beginPath(); c.rect(x - w / 2, y - h / 2, w, h); c.clip(); const X = x - w + l * w * 2, z = c.createLinearGradient(X - 90, y - 40, X + 90, y + 40); z.addColorStop(0, '#fff0'); z.addColorStop(.5, /bóng/.test(d.men) ? '#ffffff80' : '#ffffff30'); z.addColorStop(1, '#fff0'); c.fillStyle = z; c.fillRect(x - w / 2, y - h / 2, w, h); c.restore(); }
    c.restore();
  };
}

const napMux = () => window.Mp4Muxer ? Promise.resolve() : new Promise((ok, loi) => { const s = document.createElement('script'); s.src = 'mp4-muxer.js'; s.onload = ok; s.onerror = () => { s.remove(); loi(new Error('không tải được bộ ghép video')); }; document.head.append(s); });
const nghi = () => new Promise(ok => setTimeout(ok));

// Nén nhanh bằng WebCodecs (Android, Chrome, Safari mới)
async function nen(ve, cv, tien, dung) {
  if (!window.VideoEncoder) return null;
  let cau = null; for (const codec of ['avc1.4d0028', 'avc1.42E01F', 'avc1.42001f', 'avc1.640028']) { const x = { codec, width: W, height: H, bitrate: 3.2e6, framerate: FPS, avc: { format: 'avc' } }; try { if ((await VideoEncoder.isConfigSupported(x)).supported) { cau = x; break; } } catch (e) {} }
  if (!cau) return null; await napMux();
  const dich = new Mp4Muxer.ArrayBufferTarget(), mux = new Mp4Muxer.Muxer({ target: dich, video: { codec: 'avc', width: W, height: H, frameRate: FPS }, fastStart: 'in-memory' }), c = cv.getContext('2d'), N = DAI * FPS; let hong = null;
  const may = new VideoEncoder({ output: (o, m) => mux.addVideoChunk(o, m), error: e => { hong = e; } }); may.configure(cau);
  try {
    for (let i = 0; i < N; i++) {
      if (dung()) return 'dung'; if (hong) throw hong;
      ve(c, i / FPS); const f = new VideoFrame(cv, { timestamp: Math.round(i * 1e6 / FPS), duration: Math.round(1e6 / FPS) }); may.encode(f, { keyFrame: i % (FPS * 2) === 0 }); f.close(); tien(i / N);
      while (may.encodeQueueSize > 6 && !hong) await new Promise(ok => setTimeout(ok, 4)); if (i % 3 === 0) await nghi();
    }
    await may.flush(); if (hong) throw hong; mux.finalize(); return new Blob([dich.buffer], { type: 'video/mp4' });
  } finally { if (may.state !== 'closed') may.close(); }
}
// Máy không có WebCodecs: quay lại canvas theo thời gian thật
function quay(ve, cv, tien, dung) {
  const kieu = ['video/mp4;codecs=avc1.42E01F', 'video/mp4'].find(k => window.MediaRecorder && MediaRecorder.isTypeSupported(k)); if (!kieu || !cv.captureStream) return Promise.resolve(null);
  return new Promise((ok, loi) => { const c = cv.getContext('2d'), o = [], m = new MediaRecorder(cv.captureStream(FPS), { mimeType: kieu, videoBitsPerSecond: 3.2e6 }); let t0 = 0, bo = false; ve(c, 0);
    m.ondataavailable = e => e.data.size && o.push(e.data); m.onerror = () => loi(new Error('máy không ghi được video')); m.onstop = () => ok(bo ? 'dung' : new Blob(o, { type: 'video/mp4' })); m.start();
    requestAnimationFrame(function k(t) { t0 = t0 || t; const s = (t - t0) / 1000; if (dung()) { bo = true; return m.stop(); } ve(c, Math.min(s, DAI)); tien(kep(s / DAI)); if (s < DAI) requestAnimationFrame(k); else m.stop(); }); });
}
return { W, H, DAI, canh,
  // trả về tệp MP4, null nếu máy không làm được, 'dung' nếu người dùng đã đóng
  async lam(d, cv, tien, dung) { cv.width = W; cv.height = H; const ve = await canh(d); ve(cv.getContext('2d'), 0); let b = null; try { b = await nen(ve, cv, tien, dung); } catch (e) { b = null; } if (!b) b = await quay(ve, cv, tien, dung); return b; } };
})();
