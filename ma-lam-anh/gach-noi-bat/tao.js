// Làm ảnh và trang link cho màn Gạch nổi bật từ danh sách trong gach-noi-bat.js.
//   node ma-lam-anh/gach-noi-bat/tao.js          chỉ làm ảnh còn thiếu, viết lại mọi trang noi-bat/*.html
//   node ma-lam-anh/gach-noi-bat/tao.js sao den   làm lại ảnh của các mẫu này
// Ảnh phòng chụp từ chính trang 360° của app, nên gạch trong ảnh đúng mã đang giới thiệu. Cần playwright.
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const GOC = path.resolve(__dirname, '../..'), DS = require(path.join(GOC, 'gach-noi-bat.js')), lam = process.argv.slice(2);
const x = f => path.join(GOC, f), het = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const trang = d => `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<base href="../">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${het(d.ten)} · Phối Gạch Đồng Tâm</title>
<meta name="description" content="${het(`Mã ${d.ma}, ${d.kt[0]}×${d.kt[1]} cm, ${d.men}. Vuốt để xem thêm mẫu, xoay phòng 360°.`)}">
<meta property="og:title" content="${het(d.ten)} · Phối Gạch Đồng Tâm">
<meta property="og:description" content="${het(`Mã ${d.ma}, ${d.kt[0]}×${d.kt[1]} cm, ${d.men}. Bấm để xem gạch và phòng 360°.`)}">
<meta property="og:image" content="https://phoigach.github.io/og/nb-${d.f}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:url" content="https://phoigach.github.io/noi-bat/${d.f}.html">
<meta name="twitter:card" content="summary_large_image">
<meta property="og:site_name" content="Phối Gạch Đồng Tâm">
<meta property="og:type" content="website">
<meta name="theme-color" content="${d.nen}">
<link rel="icon" href="icon-192.png">
<link rel="apple-touch-icon" href="icon-180.png">
<link rel="preload" as="image" href="noi-bat/${d.f}-phong.webp"><link rel="preload" as="image" href="noi-bat/${d.f}.webp">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="gach-noi-bat.css">
</head>
<body style="--nen:${d.nen};--chu:${d.chu}">
<main id="san" aria-roledescription="trình chiếu">
<div id="nen"></div>
<header><img src="icon-192.png" alt=""><h1>Gạch nổi bật</h1><span id="so" aria-live="polite"></span><button id="nut-tim"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg>Tìm mã</button><button id="dong" aria-label="Đóng" hidden><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></header>
<div id="loc" role="group" aria-label="Lọc theo loại gạch"></div>
<div id="khung"></div>
<canvas id="bui" aria-hidden="true"></canvas>
<form id="tim" role="search" hidden><div><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg><input id="o-tim" type="search" placeholder="Gõ mã, tên hoặc khổ, ví dụ 60x120" aria-label="Tìm mã gạch" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="search"><button type="button" id="dong-tim">Đóng</button></div><div id="kq-tim"></div></form>
<p id="tin-nho" role="status" hidden></p>
<footer>
<button id="lui" aria-label="Mẫu trước"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
<div id="ds"></div>
<button id="dung" aria-label="Tạm dừng"><svg viewBox="0 0 24 24"><path d="M9 6v12M15 6v12"/></svg></button>
<button id="toi" aria-label="Mẫu sau"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
</footer>
</main>
<script src="gach-noi-bat.js"></script>
</body>
</html>
`;
(async () => {
  const may = await require(x('kiem-tra/may-chu.js'))(GOC), trinhDuyet = [];
  const moC = async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] }); trinhDuyet.push(b); const c = await b.newContext({ serviceWorkers: 'block' }); await c.route(u => !u.href.startsWith(may.url) && !/^fonts\./.test(u.host), r => r.abort()); return c; };
  // đổi cỡ và lưu ảnh ngay trong Chrome
  const luu = async (p, nguon, rong, cao, kieu, chat, ra, dung) => { const d = await p.evaluate(async ([n, w, h, k, q, dung]) => { const a = new Image(); a.src = n; await a.decode(); const t = Math.min(w / a.width, h / a.height, 1), W = Math.round(a.width * t), H = Math.round(a.height * t), xoay = dung && W > H * 1.2, v = document.createElement('canvas'); v.width = xoay ? H : W; v.height = xoay ? W : H; const g = v.getContext('2d'); g.imageSmoothingQuality = 'high'; if (xoay) { g.translate(H, 0); g.rotate(Math.PI / 2); } const vuong = dung && Math.abs(W / H - 1) < .05; if (vuong) { v.width = Math.round(H * dung); g.imageSmoothingQuality = 'high'; } /* gạch dài thì dựng đứng; ảnh vuông của gạch dài thì cắt đúng khổ viên */ g.drawImage(a, 0, 0, W, H); return v.toDataURL(k, q).split(',')[1]; }, [nguon, rong, cao, kieu, chat, dung]); fs.writeFileSync(x(ra), Buffer.from(d, 'base64')); };
  const viec = DS.slice(), lamMau = async (d, c) => {
    fs.writeFileSync(x(`noi-bat/${d.f}.html`), trang(d));
    const lai = lam.includes(d.f), thieu = f => lai || !fs.existsSync(x(f)), p = await c.newPage(); await p.goto(may.url + '404.html');
    if (thieu(`noi-bat/${d.f}.webp`)) await luu(p, `/${fs.existsSync(x(`anh-gach-hd/${d.anh}.webp`)) ? 'anh-gach-hd' : 'anh-gach'}/${d.anh}.webp`, 900, 900, 'image/webp', .82, `noi-bat/${d.f}.webp`, d.kt[0] < d.kt[1] && d.kt[0] / d.kt[1]);
    if (thieu(`noi-bat/${d.f}-phong.webp`)) {
      const q = await c.newPage(); await q.setViewportSize({ width: 1500, height: 1300 });
      await q.goto(may.url + 'xem.html#' + encodeURIComponent(JSON.stringify({ p: d.h[0] === 'vuon' ? 'san' : d.h[0], c: d.h[1], z: 1, b: { nen: [d.h[2], 'thang', 0, 'cung'], tuong: [d.h[3], 'thang', 0, 'cung'] } }))); await q.waitForTimeout(20000); // chờ ảnh nét
      if (d.noi.startsWith('Lát') && !/vuon|canho/.test(d.h[0])) { // cúi xuống cho thấy rõ nền
        const k = await q.locator('#x360 canvas').first().boundingBox(), X = k.x + k.width / 2, Y = k.y + k.height / 2, dy = d.h[0] === 'khach' ? 210 : 160; await q.mouse.move(X, Y); await q.mouse.down(); await q.mouse.move(X, Y - dy / 2, { steps: 4 }); await q.mouse.move(X, Y - dy, { steps: 4 }); await q.waitForTimeout(300); await q.mouse.up(); await q.waitForTimeout(6000);
      }
      await q.addStyleTag({ content: '#x360 *:not(canvas){visibility:hidden!important}#x360 canvas{visibility:visible!important}' });
      const o = await q.locator('#x360 canvas').first().boundingBox(), a = await q.screenshot({ clip: { x: o.x + 4, y: o.y + 4, width: o.width - 8, height: o.height - 8 } }); await q.close();
      await luu(p, 'data:image/png;base64,' + a.toString('base64'), 1100, 1100, 'image/webp', .8, `noi-bat/${d.f}-phong.webp`);
    }
    if (thieu(`og/nb-${d.f}.jpg`)) { // khung Zalo: ảnh phòng, viên gạch, tên, logo
      await p.setViewportSize({ width: 1200, height: 630 });
      const cao = d.kt[0] === d.kt[1] ? 300 : 430; await p.goto(may.url + '404.html');
      await p.setContent(`<base href="${may.url}"><link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@600;800&display=swap" rel="stylesheet"><body style="margin:0;background:${d.nen};color:${d.chu};font:600 30px/1.3 'Be Vietnam Pro',sans-serif;width:1200px;height:630px;position:relative;overflow:hidden"><img src="noi-bat/${d.f}-phong.webp" style="position:absolute;right:0;top:0;width:760px;height:630px;object-fit:cover"><img src="noi-bat/${d.f}.webp" style="position:absolute;left:${d.kt[0] === d.kt[1] ? 200 : 300}px;top:40px;height:${cao}px;box-shadow:0 18px 40px #0008;border:5px solid #fff"><img src="icon-192.png" style="position:absolute;left:40px;top:40px;width:84px;border-radius:18px"><div style="position:absolute;left:40px;bottom:34px;width:${d.kt[0] === d.kt[1] ? 390 : 240}px;font-size:38px;line-height:1.15">${d.ten}</div></body>`, { waitUntil: 'load' });
      await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500); await p.screenshot({ path: x(`og/nb-${d.f}.jpg`), type: 'jpeg', quality: 80 });
    }
    await p.close(); console.log(d.f);
  };
  // mỗi luồng một trình duyệt, vì vẽ 3D dùng chung một luồng trong mỗi trình duyệt
  await Promise.all([0, 1, 2, 3].map(async () => { const c = await moC(); while (viec.length) await lamMau(viec.shift(), c); }));
  // Ảnh nhỏ dưới màn: gộp một tấm, 12 ô mỗi hàng, đúng thứ tự danh sách
  { const p = await (await moC()).newPage(), W = 120; await p.setViewportSize({ width: 12 * W, height: Math.ceil(DS.length / 12) * W }); await p.goto(may.url + '404.html'); await p.setContent(`<base href="${may.url}"><body style="margin:0;display:flex;flex-wrap:wrap">${DS.map(d => `<img src="noi-bat/${d.f}.webp" style="width:${W}px;height:${W}px;object-fit:cover">`).join('')}`, { waitUntil: 'load' }); await luu(p, 'data:image/png;base64,' + (await p.screenshot()).toString('base64'), 9999, 9999, 'image/webp', .8, 'noi-bat/nho.webp'); await p.close(); }
  // Gỡ mẫu khỏi danh sách thì vẫn giữ trang noi-bat/<f>.html cũ: khách còn giữ link, bấm vào sẽ thấy mẫu đầu tiên
  for (const b of trinhDuyet) await b.close(); may.dong();
})();
