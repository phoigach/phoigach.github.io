// Mở app thật trong Chrome (điện thoại và máy tính), làm các việc chính như một nhân viên, báo lỗi nếu có việc hỏng.
// Google Sheet, Apps Script và trợ lý được thay bằng câu trả lời giả: chỉ kiểm tra app, không đụng dữ liệu thật.
const path = require('path'), { chromium } = require('playwright'), moMay = require('./may-chu');
const GOC = path.resolve(__dirname, '..');
(async () => {
  const may = await moMay(GOC), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
  const loi = [], dat = [], daGui = [];
  // Máy chủ giả: bảng giá (mọi mã 300.000 đ/m²), câu hỏi của bé bot, tồn kho (mã thứ nhất đủ hàng, mã thứ hai thiếu, mã thứ ba hết), kế hoạch sản xuất
  const doc = f => JSON.parse(require('fs').readFileSync(path.join(GOC, f), 'utf8')), G = doc('gach.json').gach.concat(doc('anh-phoi.json').them || []), BA = G.filter(g => g.sap && g.vien && /^3060/.test(g.ma)).slice(0, 3);
  const DL = []; let quyenDL = 0; // tài khoản đại lý tạo thử; quyenDL = 1: máy chủ cho phép tạo
  // Bảng giá giả để thử phần mở khóa của bé bot (số liệu bịa, không phải giá thật)
  let coSale = 0;
  const C2 = { vat: 10, sap: { 99: BA[0].ma }, km: [{ ten: 'Chương trình thử', tb: 'Số 1', khoa: ['mua xuan thu'], tu: '20200101', den: '20991231', toiThieu: 100, chong: true, nhom: [{ nm: 'Thử', kho: 5, nhaMay: 5, sap: ['99'] }], luuY: 'Được trừ chồng.' }], khoC1: [], kho: [['Kho Thử', 'Số 1 đường Thử', ['Vĩnh Long']]], ngoiDC: [[['Kho Xa'], 10]], bac: { ron: [5] }, thuong: [[10, 1], [20, 2]], khac: [{ k: 'ron', ten: 'Ron', dv: 'đ/bao', noi: 'nhận tại kho', cot: ['Mốc 1', 'Mốc 2'], r: [['Ron thử', 'mã số 01, 02', '', '1 kg/bao', [10, 9], [12, 11], [20], 1], ['Ron thử', 'mã số 05', '', '1 kg/bao', [30, 29], [32, 31], [40], 1]] }, { k: 'men', ten: 'Ngói', dv: 'đ/viên', noi: 'nhận tại nhà máy', cot: ['Mốc 1'], r: [['Ngói lợp TITAN', 'TITAN 001, 002', '', '6 viên/thùng (màu 002: 9 kg)', [100], [110], [200], 3]] }], cs: [['Chính sách thử', ['chinh sach giao hang'], 'Nội dung chính sách thử.'], ['Chành xe thử', ['gui chanh'], '• Thử: miễn phí dưới 7 km.']],
    giao: { muc: [[200, 10, ''], [500, 8, ''], [null, 6, 'Giao nhanh']], dk: 'Điều kiện thử.' }, chu: { thuong: '', giaoKhong: 'Không hẹn giờ', moc: '', kho: ['', ''] }, gach: [[BA[0].ma, '30x60', 'porcelain', 8, 1.44, 30, 100, 144, 110, 158.4, 'Men mờ', 200]] };
  const traLoi = t => {
    let k = {}; try { k = JSON.parse(t) || {}; } catch (e) {} daGui.push(k);
    if (k.lenh === 'dsMa') return { ok: true, nv: [], ma: [COT].concat(G.map(g => [g.ma, '300000', String(g.rong), String(g.dai), g.men || '', g.mau || '', g.van || '', g.xuong || '', '', ''])) };
    if (k.lenh === 'dsHD') return { ok: true, hd: [['Câu hỏi', 'Từ khoá', 'Trả lời', 'Hiện đầu (X)'], ['Xưởng mở cửa mấy giờ?', 'may gio mo cua', 'Mở từ 7 giờ 30.', 'X']] };
    if (/^dl/.test(k.lenh || '') && !quyenDL) return { ok: true, loi: 'KHONG_DU_QUYEN' };
    if (k.lenh === 'dlDs') return { ok: true, dl: 1, ds: DL.map(x => ({ id: x.id, ten: x.ten, khoa: x.khoa, han: x.han || '', het: x.het || 0, nguoi: 'nhật lam', ngay: '31/12/2026', vao: x.vao || '', lan: x.vao ? 4 : 0, luot: x.vao ? 9 : 0, ma: x.vao ? [['3060DATANLA002', 5], ['6060VICTORIA005', 1]] : [] })) };
    if (k.lenh === 'soBG') return { ok: true, so: 'BG-2026-0001' };
    if (k.lenh === 'luuPG') return { ok: true, luu: 1 };
    if (k.lenh === 'dlTao') { const x = { id: 'dailythu' + (DL.length + 1), ten: k.ten, khoa: 0, han: (k.han || '').split('-').reverse().join('/'), mk: k.mk || 'abcd1234' }; DL.unshift(x); return Object.assign({ ok: true, dl: 1 }, x); }
    if (k.lenh === 'dlHan') { const x = DL.find(x => x.id === k.id); x.han = (k.han || '').split('-').reverse().join('/'); x.het = k.han && k.han <= new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10) ? 1 : 0; return { ok: true, dl: 1, han: x.han, het: x.het }; }
    if (k.lenh === 'dlKhoa') { DL.find(x => x.id === k.id).khoa = k.khoa; return { ok: true, dl: 1 }; }
    if (k.lenh === 'dlMk') { const x = DL.find(x => x.id === k.id); x.mk = 'moi98765'; return Object.assign({ ok: true, dl: 1 }, x); }
    if (k.moKhoa) return k.moKhoa === 'mk thử 1' ? { ok: true, the: 'THE', c2: C2 } : { ok: false, loi: 'SAI_MK' };
    if (k.theKhoa) return k.theKhoa === 'THE' ? { ok: true, c2: C2 } : { ok: false, loi: 'HET_HAN' };
    if (k.keHoach) return { ok: true, kh: [] };
    if (k.sale) return { ok: true, xem: 'CA2', sale: coSale ? [['99', BA[0].ma, '', '', 'Tiềm năng', 1, 1, 70, 100.8, 0, 0, 0, 0, 0, 0, '', 'Số 2', '20200101', '20991231', 'AA']] : null };
    if (k.q && k.q.includes('NTMNLL')) return { ok: true, at: new Date().toISOString(), dong: [['1100', 'Dota', '10006497', 'NTM NLL, ALPHA002, AA', 'TG05', 'L01', 'VIE', 2500], ['1100', 'Dota', '10006498', 'NTM NLL, ALPHA003, AA', 'TG05', 'L02', 'VIE', 40], ['1100', 'Dota', '10006700', 'NTM NRK, ALPHA002, AA', 'TG05', 'L03', 'VIE', 900], ['1100', 'Dota', '10006400', 'NTM NLL, TITAN003, AA', 'TG05', 'L04', 'VIE', 1800]] };
    if (k.q) return { ok: true, at: new Date().toISOString(), dong: BA.slice(0, 2).filter(g => k.q.includes(String(g.sap))).map((g, i) => ['2300', 'Dota', String(g.sap), 'POR 300x600, ' + g.ma + ', AA', 'TG01', 'L01', 'TH', g === BA[0] ? 900 : 5]) };
    if (k.u === 'dailyhethan') return { ok: false, het: 1 };
    return { ok: true, ten: 'Kiểm tra', quyen: 'quan-ly', dl: quyenDL };
  };
  // Máy chủ link 360° thật chỉ nhận các phòng này, phần sau dấu # bắt đầu bằng đúng phòng, phong cách (thử trên máy chủ thật 26/12/2026)
  let goiLink = null;
  const nhanLink = t => { if (!t) return true; const k = JSON.parse(t); goiLink = k; return /^(khach|ngu|bep|tam|san|pho|m0\d|m1[0-6])$/.test(k.p) && k.h.startsWith(k.p + '.' + k.c + '.') && /^[\w.~!-]+$/.test(k.h); };
  const mo = async (ten, kho, dangNhap) => {
    const c = await b.newContext(Object.assign({ serviceWorkers: 'block' }, kho, { gioiThieu: undefined, namMoi: undefined }));
    // Mọi địa chỉ ngoài app: trả lời giả, không gọi ra mạng
    await c.route(u => !u.href.startsWith(may.url), r => /script\.google/.test(r.request().url()) ? r.fulfill({ status: 200, headers: { 'Access-Control-Allow-Origin': '*' }, contentType: 'application/json', body: JSON.stringify(traLoi(r.request().postData())) }) : /workers\.dev\/up/.test(r.request().url()) ? r.fulfill({ status: nhanLink(r.request().postData()) ? 200 : 400, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' }, contentType: 'application/json', body: '{"id":"THU"}' }) : (/docs\.google/.test(r.request().url()) && loi.push(ten + ': app còn đọc thẳng Google Sheet, khoá chia sẻ là hỏng'), r.abort()));
    if (dangNhap) await c.addInitScript(() => localStorage.setItem('pg_tk', JSON.stringify({ u: 'kiemtra', h: 'x', ten: 'Kiểm tra', quyen: 'quan-ly', sheet: 1, han: Date.now() + 864e5 })));
    // Màn giới thiệu tính năng mới có việc kiểm tra riêng, các việc khác coi như đã xem
    if (!kho.gioiThieu) await c.addInitScript(() => localStorage.setItem('pg_moi_kiemtra', '99999'));
    // Lời chúc năm mới (1 tới 7/1/2027) cũng vậy
    if (!kho.namMoi) await c.addInitScript(() => localStorage.setItem('pg_nam_2027_xem', '1'));
    const p = await c.newPage(); p.setDefaultTimeout(30000);
    p.on('pageerror', e => loi.push(ten + ': lỗi mã ' + e.message + ' ' + String(e.stack || '').split('\n').slice(1, 4).join(' ').replace(/\s+/g, ' ')));
    // ảnh nét (anh-gach-hd) không bắt buộc có đủ, app tự dùng ảnh thường
    p.on('response', r => { if (r.status() >= 400 && r.url().startsWith(may.url) && !/anh-gach-hd\//.test(r.url())) loi.push(ten + ': không có tệp ' + r.url().slice(may.url.length)); });
    return p;
  };
  const viec = async (ten, f) => { if (process.env.CHI && !ten.includes(process.env.CHI)) return; if (process.env.PHAN && process.env.PHAN !== (/^Điện thoại: /.test(ten) ? 'dien-thoai' : /^Máy tính: /.test(ten) ? 'may-tinh' : 'con-lai')) return; /* GitHub chạy 3 phần cùng lúc, không đặt PHAN thì chạy hết */ /* CHI='chuyển sang app' chạy riêng vài việc */ const t = Date.now(), cu = b.contexts(); console.log('… ' + ten); /* in ngay việc đang chạy: quá giờ thì biết kẹt ở đâu */ try { await f(); dat.push(ten + ' (' + ((Date.now() - t) / 1000).toFixed(1) + 's)'); } catch (e) { const l = ten + ': ' + String(e.message).split('\n').slice(0, 4).join(' | ').slice(0, 500) + String(e.stack || '').split('\n').filter(x => /trinh-duyet/.test(x)).slice(0, 2).join(' '); loi.push(l); console.log('  HỎNG ' + l);
    for (const c of b.contexts()) if (!cu.includes(c)) await Promise.race([c.close().catch(() => {}), new Promise(k => setTimeout(k, 5000))]); } }; // việc hỏng thì đóng trang của nó, không để trang dở làm chậm việc sau
  const xong = p => p.waitForFunction(() => window.PG && document.getElementById('dang').hidden);
  // Bé bot (tro-ly.js) tải sau cùng, lúc máy rảnh: phòng dựng xong chưa chắc đã có nút, phải chờ nút rồi mới bấm
  const moBe = async p => { await p.waitForSelector('#tl-nut', { state: 'attached' }); await p.evaluate(() => document.getElementById('tl-nut').click()); };
  const coHinh = (p, sel) => p.waitForFunction(s => { const c = [...document.querySelectorAll(s)].find(x => x.width > 100); if (!c) return false; const k = document.createElement('canvas'); k.width = k.height = 12; const g = k.getContext('2d'); g.drawImage(c, 0, 0, 12, 12); const d = g.getImageData(0, 0, 12, 12).data, m = new Set(); for (let i = 0; i < d.length; i += 4) m.add(d[i] >> 4); return m.size > 3; }, sel);
  // Màn chúc mừng: đúng con vật, video chạy thật, không tràn ngang, bấm là đóng
  const chuc = async (p, con) => { await p.waitForFunction(k => { const v = document.querySelector('#cm video'); return v && /chuc-mung\/(.*)\.jpg/.exec(v.poster)[1] === k && v.src.startsWith('blob:') && v.currentTime > .2; }, con); if (process.env.CHUP) { await p.waitForTimeout(1900); await p.screenshot({ path: path.join(process.env.CHUP, 'chuc-' + con + '-' + p.viewportSize().width + '.png') }); } can(await p.evaluate(() => { const d = document.getElementById('cm'); return d.scrollWidth <= d.clientWidth; }), 'màn chúc mừng ' + con + ' tràn ngang'); await p.click('#cm button'); await p.waitForFunction(() => !document.getElementById('cm')); };
  const can = (dk, chu) => { if (!dk) throw new Error(chu); };

  const COT = ['Mã gạch', 'Giá niêm yết', 'Rộng', 'Dài', 'Bề mặt', 'Màu', 'Vân', 'Xương', 'Ẩn khỏi app', 'Viên/thùng'];
  const dt = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, mt = { viewport: { width: 1366, height: 768 } };
  for (const [ten, kho] of [['điện thoại', dt], ['máy tính', mt]]) await viec('Chúc mừng năm mới và lưu mẫu trên ' + ten, async () => {
    const p = await mo('Chúc mừng', Object.assign({ namMoi: 1 }, kho), true); await p.clock.install({ time: new Date('2027-01-02T09:00:00+07:00') }); await p.goto(may.url); await xong(p);
    // App tự tải lại giữa lúc đang chúc (vừa có bản mới) thì mở lên phải chúc lại
    await p.waitForSelector('#cm'); await p.reload(); await xong(p); await chuc(p, 'nam');
    can(await p.evaluate(() => localStorage.getItem('pg_nam_2027_xem') === '1'), 'chưa nhớ là đã chúc'); await p.evaluate(() => document.getElementById('nut-ghi').click()); await chuc(p, 'long');
    await p.evaluate(() => document.getElementById('nut-ghi').click()); await p.waitForTimeout(800); can(!(await p.$('#cm')), 'lưu lần hai trong ngày vẫn nhảy'); await p.context().close();
  });
  await viec('Chưa đăng nhập thì hiện màn đăng nhập', async () => { const p = await mo('Đăng nhập', mt, false); await p.goto(may.url); await p.waitForSelector('#f-vao', { state: 'visible' }); can(!(await p.evaluate(() => !!window.PG)), 'app mở khi chưa đăng nhập'); await p.context().close(); });
  for (const [ten, kho] of [['Điện thoại', dt], ['Máy tính', mt]]) {
    const p = await mo(ten, kho, true);
    await viec(ten + ': mở phòng', async () => { await p.goto(may.url); await xong(p); await coHinh(p, '#cv'); });
    await viec(ten + ': đổi gạch', async () => {
      const ma = await p.evaluate(() => { const t = [...document.querySelectorAll('#b1 .the')].find(x => x.getAttribute('aria-pressed') !== 'true'); t.click(); return t.dataset.ma; });
      await xong(p); can(await p.evaluate(m => JSON.stringify(PG.BO).includes(m), ma), 'bấm mã ' + ma + ' nhưng phòng không đổi');
    });
    await viec(ten + ': đổi 4 phòng', async () => { for (const k of ['ngu', 'bep', 'tam', 'khach']) { await p.evaluate(k => document.querySelector('#phong [data-p="' + k + '"]').click(), k); await p.waitForTimeout(300); await xong(p); await coHinh(p, '#cv'); } });
    if (ten === 'Điện thoại') await viec('Điện thoại: nút đủ to, không tràn ngang', async () => {
      const k = await p.evaluate(() => { const R = []; for (const b of '1234') { document.querySelector('#buoc-dt [data-b="' + b + '"]').click(); if (document.documentElement.scrollWidth > innerWidth) R.push('bước ' + b + ' tràn ngang'); document.querySelectorAll('main button,body>header button,#day button').forEach(e => { const r = e.getBoundingClientRect(); if (e.offsetParent && (r.height < 40 || r.width < 40)) R.push((e.id || e.className || e.textContent.trim()) + ' ' + Math.round(r.width) + '×' + Math.round(r.height)); }); } return [...new Set(R)]; });
      can(!k.length, k.slice(0, 8).join(', '));
    });
    await viec(ten + ': mở màn Báo giá', async () => { await p.evaluate(() => document.getElementById('nut-bg').click()); await p.waitForFunction(() => /báo giá/i.test(document.body.innerText) && [...document.querySelectorAll('dialog[open],[role=dialog]')].some(d => d.getBoundingClientRect().height > 200)); });
    await viec(ten + ': quản lý mở được Thống kê', async () => { await p.evaluate(() => { document.querySelector('#bg .bg-x').click(); document.getElementById('nut-tk').click(); }); await p.waitForFunction(() => { const t = document.querySelector('#tk .tk-than'); return t && /thống kê|Tỷ lệ chốt/i.test(t.innerText); }); });
    await viec(ten + ': Báo giá hiện đủ hàng, thiếu, hết hàng', async () => {
      await p.evaluate(() => { document.querySelector('#tk .tk-x, #tk [aria-label="Đóng"]').click(); document.getElementById('nut-bg').click(); });
      for (let n = await p.locator('#bg .bg-dong').count(); n > 1; n--) await p.evaluate(() => document.querySelector('#bg .bg-bo').click());
      for (let i = 0; i < 3; i++) { const r = p.locator('#bg .bg-dong').nth(i); await r.locator('[data-f=ma]').fill(BA[i].ma); await r.locator('[data-f=ma]').blur(); await r.locator('[data-f=m2]').fill('60'); await p.evaluate(() => document.querySelector('#bg [data-them]').click()); }
      await p.waitForFunction(() => { const k = [...document.querySelectorAll('#bg .bg-kho')].map(x => x.innerText); return /^Đủ hàng/.test(k[0]) && /^Thiếu/.test(k[1]) && /^Hết hàng/.test(k[2]); });
      can(await p.evaluate(() => (DuLieu.mucThue() === 10 ? /305\.600 đ\/m²/ : /300\.000 đ\/m²/).test(document.querySelector('#bg .tt').innerText)), 'giá từ máy chủ không vào báo giá');
      can(!(await p.evaluate(() => /Đủ hàng|Hết hàng/.test(document.querySelector('#bg .bg-xem').innerText))), 'chữ tồn kho lọt vào tờ báo giá của khách');
    });
    await viec(ten + ': lưu báo giá, hẹn gọi lại', async () => {
      await p.fill('#bg [data-k="khach.ten"]', 'Khách thử'); await p.fill('#bg [data-k="khach.sdt"]', '0900000000'); await p.click('#bg [data-luu]'); await p.waitForFunction(() => /Đã lưu/.test(document.querySelector('#bg footer .tb').innerText));
      await chuc(p, 'meo');
      await p.click('#bg [data-tab=ls]'); await p.click('#bg [data-goi]'); await p.fill('#bg [data-nk]', 'đang so giá'); await p.click('#bg [data-sau="1"]'); await p.click('#bg [data-luugoi]');
      await p.waitForFunction(() => /Hẹn gọi ngày mai/.test(document.querySelector('#bg .bg-ls').innerText));
      // Ảnh phối được thu nhỏ rồi mới gửi, máy chậm có khi mất hơn nửa giây: chờ tới lúc gửi, tối đa 8 giây
      const gui = () => daGui.some(k => k.lenh === 'luuBG' && k.bg.hen && k.bg.nk && k.bg.nk[0].chu === 'đang so giá'); for (let i = 0; i < 80 && !gui(); i++) await p.waitForTimeout(100); can(gui(), 'ngày hẹn chưa gửi lên máy chủ');
    });
    await viec(ten + ': chuyển sang phiếu giao và lưu', async () => {
      await p.click('#bg [data-lpgh]'); await p.waitForSelector('#pgh .mh'); can(await p.evaluate(() => document.querySelectorAll('#pgh .mh').length >= 3 && document.querySelector('#pgh [data-k="khach.ten"]').value === 'Khách thử'), 'phiếu giao không lấy đủ hàng hoặc tên khách');
      await p.fill('#pgh [data-k="khach.diaChi"]', 'Tân An'); await p.click('#pgh [data-v=luu]'); for (let i = 0; i < 40 && !daGui.some(k => k.lenh === 'luuPG'); i++) await p.waitForTimeout(100); can(daGui.some(k => k.lenh === 'luuPG'), 'phiếu giao không gửi lên máy chủ: ' + await p.evaluate(() => document.querySelector('#pgh .tb').innerText));
      await chuc(p, 'lacda');
      await p.evaluate(() => { document.querySelector('#pgh .x').click(); const b = document.querySelector('#bg .bg-x'); if (b) b.click(); });
    });
    await viec(ten + ': bé bot trả lời câu trên Sheet và tồn kho', async () => {
      await moBe(p); await p.waitForTimeout(500);
      await p.fill('#tl-o', 'xưởng mấy giờ mở cửa'); await p.press('#tl-o', 'Enter'); await p.waitForFunction(() => /7 giờ 30/.test(document.getElementById('tl-ds').innerText));
      // Câu ngoài đề phải nói chưa có câu trả lời, không đáp bừa; câu trong đề vẫn trúng
      await p.fill('#tl-o', 'hôm nay trời có mưa ko'); await p.press('#tl-o', 'Enter'); await p.waitForFunction(() => /chưa có sẵn câu trả lời/.test(document.getElementById('tl-ds').innerText));
      const lac = await p.evaluate(() => [['chị ơi cho hỏi', 0], ['có bán sơn không', 0], ['mua gạch ở đâu', 16], ['app chậm quá', 20], ['không có mạng có dùng được không', 20], ['giao hàng không', 16]].filter(x => ((TroLy.tim(x[0]) || {}).id || 0) !== x[1]).map(x => x[0]));
      if (lac.length) throw new Error('bé bot trả lời sai câu: ' + lac.join('; '));
      await p.fill('#tl-o', BA[0].ma + ' còn hàng không'); await p.press('#tl-o', 'Enter'); await p.waitForFunction(() => /còn hàng: 900 thùng/.test(document.getElementById('tl-ds').innerText));
    });
    await p.context().close();
  }
  for (const [ten, link] of [['Link 360° phòng khách', 'khach-sangam.html#khach.sangam.'], ['Link 360° nhà mẫu', 'm12-sangam.html#m12.sangam.'], ['Link 360° nhà vườn', 'm16-sangam.html#m16.sangam.'], ['Link 360° sân mái ngói đỏ', 'm17-sangam.html#m17.sangam.'], ['Link 360° sân tường vàng', 'm18-sangam.html#m18.sangam.'], ['Link 360° sân mái ngói xanh', 'm19-sangam.html#m19.sangam.']]) await viec(ten, async () => {
    const p = await mo(ten, { viewport: { width: 800, height: 420 } }, false); await p.goto(may.url + 'xem/' + link + '3060DATANLA002_thang_0_cung.6060VICTORIA005_thang_0_cung'); await coHinh(p, '#x360 canvas');
    if (process.env.CHUP) { await p.waitForTimeout(9000); await p.screenshot({ path: path.join(process.env.CHUP, link.split('-')[0] + '.png') }); }
    await p.context().close();
  });
  for (const [ten, kho] of [['Điện thoại', dt], ['Máy tính', mt]]) await viec(ten + ': bé bot mở khóa và quy cách đóng gói', async () => {
    const p = await mo('Mở khóa', kho, true), ma = BA[0].ma.replace(/-.*$/, ''), dau = daGui.length; coSale = 1; await p.goto(may.url); await xong(p); await moBe(p);
    const hoi = async cau => { const n = await p.evaluate(() => document.getElementById('tl-ds').children.length); await p.fill('#tl-o', cau); await p.press('#tl-o', 'Enter'); await p.waitForFunction(n => document.getElementById('tl-ds').children.length > n + 1, n); await p.waitForTimeout(700); return p.evaluate(n => [...document.getElementById('tl-ds').children].slice(n + 1).map(e => e.innerText).join('\n'), n); };
    can(/viên\/thùng.*kg\/thùng/.test(await hoi('quy cách đóng gói ' + ma)), 'không trả lời quy cách đóng gói'); can(!/đại lý C2 \(TB/.test(await hoi('giá ' + ma)), 'chưa mở khóa mà có giá đại lý');
    await p.click('#tl-khoa'); await p.fill('#tl-mk-o', 'sai rồi'); await p.press('#tl-mk-o', 'Enter'); await p.waitForFunction(() => /chưa đúng/.test(document.querySelector('.tl-mk p').innerText));
    await p.fill('#tl-mk-o', 'mk thử 1'); await p.press('#tl-mk-o', 'Enter'); await p.waitForSelector('#tl-khung.dac-biet'); can(/Trợ lý đặc biệt của Hoàng Yến/.test(await p.innerText('#tl-khung header')), 'tên trợ lý sai'); can(await p.evaluate(() => !JSON.stringify(localStorage).includes('mk thử 1')), 'mật khẩu còn lưu trên máy');
    // 10 thùng × 30 kg = 300 kg: mức 8%; 1.440 + 14,4 m² × 200 × 8% = 1.670
    let t = await hoi(ma + ' 10 thùng giao bao nhiêu'); can(/300 kg/.test(t) && /Giao tận nơi: 1\.670 đ/.test(t), 'tính giá giao sai: ' + t.slice(0, 400)); can(/Nội dung chính sách thử/.test(await hoi('chính sách giao hàng')), 'không trả lời chính sách');
    // Ron không nói mã: chỉ 01A. 40 bao × 10 + 40 × 20 × 10% = 480
    t = await hoi('40kg ron giá đi giao nhiêu'); can(/01A/.test(t) && !/ 05/.test(t) && /Giao tận nơi: 480 đ/.test(t), 'giá giao ron sai: ' + t.slice(0, 400)); t = await hoi('40kg ron gửi chành bao nhiêu'); can(/GIÁ NHẬN KHO\s+Trả trước: 400 đ/.test(t) && !/Đơn giá giao/.test(t), 'giá gửi chành sai: ' + t.slice(0, 500)); t = await hoi('40kg ron giá nhận kho'); can(/NHẬN KHO\s+Trả trước: 400 đ/.test(t), 'giá nhận kho của ron sai: ' + t.slice(0, 400)); t = await hoi(ma + ' 10 thùng 40kg ron giá đi giao'); can(/CẢ ĐƠN 2 MÓN\s+Tổng 340 kg/.test(t) && /= 167 \|.*đ\/thùng/.test(t) && /Giao tận nơi: 2\.134 đ/.test(t), 'giá giao đơn nhiều mã sai: ' + t.slice(0, 900)); t = await hoi(ma + ' giá nhận kho'); can(/nhận tại kho/.test(t) && /144 đ\/thùng/.test(t) && !/còn hàng/.test(t), 'hỏi giá nhận kho phải ra giá: ' + t.slice(0, 400)); t = await hoi('giá ngói titan 001'); can(/nhận kho Kho Xa.*110 \| 120/.test(t), 'giá ngói phải cộng sẵn mức theo kho: ' + t.slice(0, 400)); t = await hoi(ma + ' 50 thùng áp dụng giỏ hàng tiềm năng và mùa xuân thử'); can(/100 - 10 = 90 đ/.test(t) && /chưa trừ/.test(t) && /TB sale giá: 70 đ/.test(t) && /70 - 10 = 60 đ/.test(t) && /còn thiếu 50 thùng/.test(t) && /TỐT NHẤT: 70 đ/.test(t) && /TỐT NHẤT: 60 đ/.test(await hoi(ma + ' 100 thùng khuyến mãi')), 'tính chương trình khuyến mãi sai: ' + t.slice(0, 900)); t = await hoi(ma + ' 110 thùng, 40kg ron tính theo khuyến mãi'); can(/110 thùng trong danh mục, đủ điều kiện/.test(t) && /TỔNG TRẢ TRƯỚC: 9\.904 đ/.test(t) && /Xuất Excel/.test(t), 'tính khuyến mãi cả đơn sai: ' + t.slice(0, 1200)); t = await hoi(ma.toLowerCase() + ' : 700th giá chi tiết nhận kho'); can(/700 thùng = 60\.480 đ/.test(t) && /Giá C2: 100 đ/.test(t) && /đồng thời 2 chương trình giá: 70 - 10 = 60 đ/.test(t), 'tính chi tiết giá phải ra đủ các giá: ' + t.slice(0, 500)); t = await hoi('báo cáo doanh số chương trình mùa xuân thử'); can(/file doanh thu/i.test(t) && !/Được trừ chồng/.test(t), 'hỏi doanh số chương trình mà trả lời thể lệ: ' + t.slice(0, 300)); t = await hoi('13v lợp titan001 nhiêu tiền'); can(/Ngói lợp TITAN 001: 13 viên/.test(t) && !/002/.test(t) && /NHẬN KHO\s+Trả trước: 1\.430 đ/.test(t), 'hỏi 13v titan001 phải tính tiền đúng mã: ' + t.slice(0, 500)); t = await hoi('ngói titan 001 giá nhà máy'); can(/nhận nhà máy.*100 \| 110/.test(t), 'giá ngói nhà máy sai: ' + t.slice(0, 400)); t = await hoi('ngói titan 001 10 viên giá đi giao'); can(/Nhận hàng: 1\.100 đ\s+Giao tận nơi: 1\.300 đ/.test(t), 'giá giao ngói phải tính từ giá kho: ' + t.slice(0, 600)); can(/ 05/.test(await hoi('giá ron 05')), 'hỏi ron 05 phải ra ron 05');
    await p.reload(); await xong(p); await moBe(p); can(/đại lý C2/.test(await hoi('giá C2 ' + ma)), 'mở lại app phải giữ mở khóa');
    await hoi('khóa lại'); can(await p.evaluate(() => !localStorage.getItem('pg_mk') && !document.querySelector('#tl-khung.dac-biet')), 'khóa lại không được'); can(!daGui.slice(dau).some(k => k.chuaHieu && /mk thử/.test(k.chuaHieu)), 'mật khẩu bị ghi vào câu chưa hiểu');
    coSale = 0; await p.context().close();
  });
  await viec('Bé bot trả lời tồn kho ngói', async () => {
    const p = await mo('Tồn kho ngói', mt, true); await p.goto(may.url); await xong(p); await moBe(p);
    const hoi = async cau => { const n = await p.evaluate(() => document.getElementById('tl-ds').innerText.length); await p.fill('#tl-o', cau); await p.press('#tl-o', 'Enter'); await p.waitForFunction(([n, c]) => { const t = document.getElementById('tl-ds').innerText.slice(n); return t.length > c.length + 20 && !/Đợi mình/.test(t); }, [n, cau]); await p.waitForTimeout(800); const t = await p.evaluate(n => document.getElementById('tl-ds').innerText.slice(n), n); can(!/chưa xem được kho|is not/.test(t), cau + ': ' + t); if (process.env.CHUP) console.log(t); return t; };
    let t = await hoi('ngói lợp alpha nào còn hàng'); can(/ALPHA002/.test(t) && !/TITAN|rìa/.test(t), 'lọc sai ngói lợp ALPHA: ' + t);
    t = await hoi('ngói TITAN003 còn hàng không'); can(/1\.800/.test(t), 'không thấy tồn TITAN003: ' + t);
    t = await hoi('ngói tráng men nào còn hàng'); can(/TITAN003/.test(t) && /ALPHA002/.test(t), 'thiếu ngói tráng men: ' + t);
    t = await hoi('giá ngói TITAN005'); can(/đ\/viên/.test(t), 'mất giá niêm yết ngói: ' + t);
    await p.context().close();
  });
  // Giá trên bảng gồm thuế 8%: tới hết 31/12/2026 giữ nguyên, từ 0 giờ 1/1/2027 (giờ Việt Nam) tự thành giá gồm 10%, kể cả khi app đang mở
  await viec('Đổi thuế 8% sang 10% đúng 0 giờ 1/1/2027', async () => {
    const p = await mo('Đổi thuế', mt, true); await p.clock.install({ time: new Date('2026-12-31T23:59:00+07:00') });
    await p.addInitScript(() => localStorage.setItem('pg_tk', JSON.stringify({ u: 'kiemtra', h: 'x', ten: 'Kiểm tra', quyen: 'quan-ly', sheet: 1, han: Date.UTC(2030, 0, 1) })));
    await p.goto(may.url); await xong(p); await p.waitForFunction(() => DS_GACH.some(g => g.gia));
    const gia = () => p.evaluate(() => [...new Set(DS_GACH.map(g => g.gia).filter(Boolean))].join()), hoi = async (cau, mau) => { await p.fill('#tl-o', cau); await p.press('#tl-o', 'Enter'); await p.waitForFunction(m => document.getElementById('tl-ds').innerText.includes(m), mau); };
    can(await gia() === '300000', 'trước 1/1/2027 giá đã đổi: ' + await gia());
    await moBe(p); await hoi('giá gạch trong app là giá gì', 'GTGT 8%'); await hoi('giá keo wall', '278.640 đ/bao'); await hoi('giá ngói lợp TITAN001', '35.500 đ/viên');
    await p.clock.fastForward(62000); await p.waitForFunction(() => DS_GACH.some(g => g.gia === 305600)); can(await gia() === '305600', 'sau 0 giờ 1/1/2027 giá chưa đổi hết: ' + await gia());
    await hoi('giá gạch trong app là giá gì', 'GTGT 10%'); await hoi('giá keo wall', '283.800 đ/bao'); await hoi('giá ngói lợp TITAN001', '36.200 đ/viên');
    can(await p.evaluate(() => { const h = [['Mã gạch', 'Giá niêm yết VAT 10% (đ/m²)']].concat(DS_GACH.map(g => [g.ma, '305.000', String(g.rong), String(g.dai)])); return DuLieu.ap(DS_GACH.map(g => Object.assign({}, g)), h).ds.every(g => g.gia === 305000); }), 'bảng giá đã ghi VAT 10% mà app còn cộng thêm');
    await p.context().close();
  });
  // Mức đồ đạc trong 360° (Yến 30/12/2026): Tối giản đổi đúng bộ ảnh, giữ khi chuyển phòng, link gửi đi mở ra cũng Tối giản, bấm Đủ đồ thì về như cũ
  await viec('360° Tối giản', async () => {
    const p = await mo('Tối giản', { viewport: { width: 800, height: 420 } }, true), ma = m => p.waitForFunction(m => { const d = window.Xem360 && Xem360.dang(); return d && d.x && d.x.san && new RegExp(m).test(d.x.P.ma); }, m), bam = s => p.evaluate(s => document.querySelector('#x360 ' + s).click(), s);
    await p.goto(may.url); await xong(p); await p.evaluate(() => document.getElementById('nut-360').click()); await ma('^khach-.*360t$'); await bam('[data-bay=gon]'); await ma('^khach-.*360[en]$');
    await bam('[data-p=bep]'); await ma('^bep-.*(gon360v|360n)$'); goiLink = null; await bam('.x-link'); await p.waitForSelector('#hop-link textarea'); can(/~gon$/.test(goiLink.h), 'link gửi đi không mang Tối giản: ' + goiLink.h);
    const q = await mo('Mở link Tối giản', dt, false); await q.goto(may.url + 'xem/' + goiLink.p + '-' + goiLink.c + '.html#' + goiLink.h); await q.waitForFunction(() => { const d = window.Xem360 && Xem360.dang(); return d && d.x && d.x.san && /^bep-.*(gon360v|360n)$/.test(d.x.P.ma); }); await q.context().close();
    await p.evaluate(() => { const h = document.getElementById('hop-link'); h.close ? h.close() : h.remove(); }); await bam('[data-bay=du]'); await ma('^bep-(?!.*gon).*360v$'); await p.context().close();
  });
  // Mức Tối giản (Yến 31/12/2026: "tối giản thêm chút nữa sẽ mất thêm 1 ít đồ"): mỗi mức bớt thêm đồ, gương, bóng theo đúng mức, về Vừa thì y như cũ, link mang theo mức, phòng nào có nút cũng có đủ mức
  await viec('360° Mức tối giản', async () => {
    const V = doc('phong-360/va-muc-1.json');
    const p = await mo('Mức tối giản', { viewport: { width: 800, height: 420 } }, true), bam = s => p.evaluate(s => document.querySelector('#x360 ' + s).click(), s), san = m => p.waitForFunction(m => { const d = window.Xem360 && Xem360.dang(); return d && d.x && d.x.san && (d.x.P.muc || 1) === m && !!d.x.vaL === m > 1 && !document.querySelector('#x360 .x-muc.ban'); }, m);
    const dac = () => p.evaluate(() => { const a = Xem360.dang().x.al; let n = 0; for (let i = 3; i < a.length; i += 4) if (a[i] > 128) n++; return n; });
    await p.goto(may.url); await xong(p); await p.evaluate(() => document.getElementById('nut-360').click()); await san(1); can(await p.evaluate(() => !document.querySelector('#x360 .x-muc')), 'Đủ đồ mà vẫn hiện hàng Bớt đồ'); await bam('[data-bay=gon]'); await p.waitForSelector('#x360 .x-muc'); await san(1);
    const n1 = await dac(); await bam('[data-muc="2"]'); await san(2); const n2 = await dac(); await bam('[data-muc="3"]'); await san(3); const n3 = await dac(); can(n1 > n2 && n2 > n3 && n3 > n1 * .5, 'mức sau phải ít đồ hơn mức trước mà vẫn còn đồ chính: ' + [n1, n2, n3]);
    goiLink = null; await bam('.x-link'); await p.waitForSelector('#hop-link textarea'); can(/~gon3$/.test(goiLink.h), 'link không mang mức: ' + goiLink.h); await p.evaluate(() => { const h = document.getElementById('hop-link'); h.close ? h.close() : h.remove(); });
    await bam('[data-muc="1"]'); await san(1); can(await dac() === n1, 'về Vừa mà đồ không trở lại như cũ');
    const thieu = await p.evaluate(() => { const l = []; ['khach', 'ngu', 'bep', 'tam', 'wc', 'vs'].forEach(p => ['sangam', 'marblekim', 'heritage', 'luxury', 'modern', 'scandinavian', 'indochine', 'tancodien'].forEach(c => l.push(Xem360.maGon(p, c)))); return l; }); thieu.forEach(m => can(V[m] && V[m][2] && V[m][3] && V[m][3].do, 'chưa có mức tối giản cho ' + m)); await p.context().close();
    const q = await mo('Mở link mức tối giản', dt, false); await q.goto(may.url + 'xem/' + goiLink.p + '-' + goiLink.c + '.html#' + goiLink.h); await q.waitForFunction(() => { const d = window.Xem360 && Xem360.dang(); return d && d.x && d.x.san && d.x.P.muc === 3 && d.x.vaL; }); await q.context().close();
  });
  // Ánh sáng theo thời tiết (Yến 31/12/2026): đổi đủ 4 kiểu có chú thích màu gạch chuẩn, về ban ngày hình y như cũ, lưu mẫu và gửi link luôn dùng hình ban ngày
  await viec('360° Ánh sáng', async () => {
    const p = await mo('Ánh sáng 360', { viewport: { width: 800, height: 420 } }, true), bam = s => p.evaluate(s => document.querySelector('#x360 ' + s).click(), s), troi = k => p.waitForFunction(k => { const d = window.Xem360 && Xem360.dang(), c = document.querySelector('#x360 .x-chu-troi'), n = document.querySelector('#x360 .x-hang-troi [data-t="' + k + '"]'); return d && d.x && d.x.san && (d.x.troi || '') === k && c && c.hidden === !k && n.getAttribute('aria-pressed') === 'true'; }, k);
    const hinh = () => p.evaluate(() => { const x = Xem360.dang().x; x.hk = 0; x.yaw = 0.6; x.pit = -0.13; x.mo = 1; const c = document.createElement('canvas'); c.width = 32; c.height = 20; const g = c.getContext('2d'); g.drawImage(x.khung(320, 200), 0, 0, 32, 20); return [...g.getImageData(0, 0, 32, 20).data]; }), lech = (a, b) => a.reduce((t, v, i) => t + Math.abs(v - b[i]), 0) / a.length;
    await p.goto(may.url); await xong(p); await p.evaluate(() => document.getElementById('nut-360').click()); await p.waitForSelector('#x360 .x-troi', { state: 'attached' }); await troi(''); await p.waitForTimeout(2500); const h0 = await hinh();
    await bam('.x-troi'); for (const k of ['nang', 'chieu', 'mua', 'toi']) { await bam('.x-hang-troi [data-t=' + k + ']'); await troi(k); can(lech(h0, await hinh()) > 3, 'bấm ' + k + ' mà hình không đổi'); }
    await bam('.x-chu-troi'); await troi(''); await p.waitForTimeout(2500); can(lech(h0, await hinh()) < 1.5, 'về ban ngày mà hình khác lúc đầu');
    await bam('.x-hang-troi [data-t=toi]'); await troi('toi'); await bam('.x-luu'); await troi('');
    await bam('.x-hang-troi [data-t=mua]'); await troi('mua'); await bam('.x-link'); await p.waitForSelector('#hop-link textarea'); await troi(''); await p.evaluate(() => { const n = document.querySelector('#hop-link .dong, #hop-link [data-dong], #hop-link button'); if (n) n.click(); });
    // phòng ngủ, bếp, tắm: đổi được cả 4 kiểu, về ban ngày hình y như lúc đầu; đang tối mà sang phòng khác thì phòng mới mở ở ban ngày
    for (const q of ['ngu', 'bep', 'tam']) {
      await p.evaluate(q => document.querySelector('#x360 [data-p=' + q + ']').click(), q); await p.waitForFunction(q => { const d = window.Xem360 && Xem360.dang(), n = document.querySelector('#x360 .x-phong [aria-pressed=true]'); return d && d.x && d.x.san && n && n.dataset.p === q; }, q, { timeout: 15000 }); await troi(''); await p.waitForTimeout(2500); const h = await hinh();
      for (const k of ['nang', 'chieu', 'mua', 'toi']) { await bam('.x-hang-troi [data-t=' + k + ']'); await troi(k); can(lech(h, await hinh()) > 2, q + ': bấm ' + k + ' mà hình không đổi'); }
      await bam('.x-chu-troi'); await troi(''); await p.waitForTimeout(2500); can(lech(h, await hinh()) < 1.5, q + ': về ban ngày mà hình khác lúc đầu'); await bam('.x-hang-troi [data-t=toi]'); await troi('toi');
    }
    await p.context().close();
  });
  // Chuyển phòng trong 360°: bếp sang nhà vệ sinh nhỏ từng đứng 12 giây rồi rơi về trang chính (Yến gặp 31/12/2026)
  await viec('360° chuyển qua lại mọi phòng', async () => {
    const p = await mo('Chuyển phòng 360', { viewport: { width: 800, height: 420 } }, true), bam = q => p.evaluate(q => document.querySelector('#x360 [data-p=' + q + ']').click(), q), den = q => p.waitForFunction(q => { const d = window.Xem360 && Xem360.dang(), n = document.querySelector('#x360 .x-phong [aria-pressed=true]'); return d && d.x && d.x.san && n && n.dataset.p === q; }, q, { timeout: 9000 });
    await p.goto(may.url); await xong(p); await p.evaluate(() => document.getElementById('nut-360').click()); await den('khach');
    const di = 'bep wc bep vs khach wc khach vs ngu wc ngu vs tam wc vs tam bep'.split(' '); // từng phòng sang hai nhà vệ sinh và ngược lại
    for (const q of di) { await bam(q); await den(q).catch(() => { throw new Error('bấm sang ' + q + ' không mở được: ' + di.join(' ')); }); }
    // bấm liền tay: hình phòng cũ không được nằm lại che phòng mới
    for (const q of ['khach', 'bep', 'ngu', 'tam', 'wc']) await bam(q); await den('wc'); await p.waitForFunction(() => !document.querySelector('body > .x-phu'), null, { timeout: 4000 }).catch(() => { throw new Error('hình phòng cũ còn che phòng mới sau khi bấm nhanh'); });
    // đóng lại: trang chính phải đang ở đúng nhà vệ sinh vừa xem
    await p.evaluate(() => document.querySelector('#x360 .x-dong').click()); await xong(p); can(await p.evaluate(() => PG.bv.phong) === 'wc', 'đóng 360° mà trang chính không ở nhà vệ sinh nhỏ'); await p.context().close();
  });
  await viec('Gửi link 360° từ trong app', async () => {
    const p = await mo('Gửi link 360°', { viewport: { width: 800, height: 420 } }, true); await p.goto(may.url); await xong(p); await p.evaluate(() => document.getElementById('nut-360').click()); await p.waitForSelector('.x-link', { state: 'attached' });
    // Bấm trước khi phòng vẽ xong thì link không kèm ảnh: thử lại tới khi có link kèm ảnh
    let co = false; for (let i = 0; i < 8 && !co; i++) { await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector('.x-link').click()); await p.waitForTimeout(1500); co = await p.evaluate(() => /workers\.dev\/x\/THU/.test((document.querySelector('#hop-link textarea') || {}).value || '')); }
    can(co, 'không tạo được link kèm ảnh'); await p.context().close();
  });
  // Mẫu mới (dự án riêng, nhà vệ sinh, sân m17 trở đi) cũng phải ra link kèm ảnh góc đang xem, mở link ra đúng mẫu (Yến 26/12/2026: gửi Zalo không kèm hình)
  for (const [k, mo360, dung] of [
    ['dự án riêng', async p => { await p.evaluate(() => document.getElementById('nut-da').click()); await p.click('#da-mau [data-p=canho]'); await p.fill('#da-ten', 'Chị Lan'); await p.click('#da-tao'); }, /\/xem\/canho-sangam\.html#canho\..*~Ch/],
    ['nhà vệ sinh', async p => { await p.evaluate(() => document.querySelector('#phong [data-wc=vs]').click()); await p.waitForTimeout(500); await p.evaluate(() => document.getElementById('nut-360').click()); }, /\/xem\/tam-[a-z]+\.html#vs\./],
    ['sân m17', async p => { await p.evaluate(() => document.querySelector('#phong [data-mt]').click()); await p.click('#mt-ds [data-c=m17]'); await p.waitForFunction(() => document.querySelector('.mt-dang').hidden); await p.evaluate(() => document.getElementById('mt-360').click()); }, /\/xem\/m17-sangam\.html#m17\./]
  ]) await viec('Gửi link 360° kèm ảnh: ' + k, async () => {
    const p = await mo('Gửi link ' + k, { viewport: { width: 800, height: 420 } }, true); await p.goto(may.url); await xong(p); await mo360(p); await p.waitForSelector('#x360 .x-link', { state: 'attached' });
    await p.evaluate(() => document.querySelector('#x360 .x-link').click()); await p.waitForSelector('#hop-link textarea');
    can(/workers\.dev\/x\/THU/.test(await p.inputValue('#hop-link textarea')), 'máy chủ không nhận, link không kèm ảnh'); can(await p.evaluate(() => { const i = document.querySelector('#hop-link img'); return i && i.naturalWidth === 1200; }), 'hộp link không hiện ảnh'); can(await p.innerText('#hop-link b') === (k === 'dự án riêng' ? 'Link dự án Chị Lan' : 'Link xem 360° đã sẵn sàng'), 'tên trên hộp link sai');
    const q = await mo('Mở link ' + k, dt, false); await q.goto(may.url + 'xem/' + goiLink.p + '-' + goiLink.c + '.html#' + goiLink.h); await q.waitForURL(dung); await q.waitForSelector('#x360 canvas'); await q.context().close(); await p.context().close();
  });
  // Nhạc trong link gửi khách (24/12/2026): im tới khi khách chạm, chạm thì phát thật, tắt được và máy nhớ; trong app không có nhạc
  await viec('Link sân vườn: khách vào được nhà rồi quay ra', async () => {
    const p = await mo('Link sân vườn', dt, false), san = ma => p.waitForFunction(m => { const d = window.Xem360 && Xem360.dang(); return d && d.x && d.x.san && d.x.P.ma.startsWith(m); }, ma);
    await p.goto(may.url + 'xem/m16-sangam.html#m16.sangam.3060DATANLA002_thang_1_cung.1020ROCK014_thang_1_cung.goc!san~3060DATANLA002!cot~1020ROCK014'); await san('m16');
    await p.locator('.x-vao', { hasText: 'Đi vào nhà' }).click(); await san('khach'); can(await p.locator('.x-mo-app').count() === 1, 'mất nút mở app'); await p.locator('.x-ra-o').click(); await san('m16');
    await p.locator('.x-diem').click(); await san('m16-net5s'); await p.context().close();
  });
  await viec('Link 360°: nhạc nhẹ', async () => {
    const p = await mo('Nhạc link', dt, false), kt = () => p.evaluate(() => ({ phat: document.querySelector('.x-nhac').getAttribute('aria-pressed'), nho: localStorage.getItem('pg_nhac'), n: document.querySelectorAll('.x-nhac').length }));
    await p.addInitScript(() => { const A = AudioContext, g = A.prototype.createGain; A.prototype.createGain = function () { const n = g.call(this), a = this.createAnalyser(); n.connect(a); window.doTo = () => { const m = new Float32Array(a.fftSize); a.getFloatTimeDomainData(m); return Math.max(...m.map(Math.abs)); }; return n; }; });
    await p.goto(may.url + 'xem/canho-sangam.html#canho.sangam.8080BARI004-Hc_thang_0_cung.60120NILE001-Hc_thang_0_cung~Thu'); await p.waitForSelector('.x-nhac'); await p.waitForTimeout(1500);
    can((await kt()).phat === 'false' && !(await p.evaluate(() => window.doTo)), 'nhạc phát trước khi khách chạm');
    await p.touchscreen.tap(200, 500); await p.waitForFunction(() => window.doTo && doTo() > 0.02); can((await kt()).phat === 'true', 'nút nhạc không sáng');
    if (process.env.CHUP) await p.screenshot({ path: path.join(process.env.CHUP, 'nhac.png') });
    await p.tap('.x-nhac'); await p.waitForFunction(() => doTo() < 0.001); const k = await kt(); can(k.phat === 'false' && k.nho === '0' && k.n === 1, 'không tắt được nhạc: ' + JSON.stringify(k));
    await p.reload(); await p.waitForSelector('.x-nhac'); await p.touchscreen.tap(200, 500); await p.waitForTimeout(800); can((await kt()).phat === 'false', 'đã tắt mà lần sau lại phát');
    await p.tap('.x-nhac'); await p.waitForFunction(() => window.doTo && doTo() > 0.02); await p.context().close();
  });
  // Tạo Dự Án Riêng (24/12/2026): tạo dự án từ từng mẫu phòng, mở được 360°, dự án lưu đúng mẫu, trang link của mẫu mở được
  for (const [ten, kho] of [['Điện thoại', dt], ['Máy tính', mt]]) await viec(ten + ': Tạo Dự Án Riêng đủ mẫu phòng', async () => {
    const p = await mo('Tạo Dự Án Riêng', kho, true); await p.goto(may.url); await xong(p);
    for (const k of ['canho', 'nhago', 'rong']) {
      await p.evaluate(() => document.getElementById('nut-da').click()); await p.click('#da-mau [data-p=' + k + ']'); await p.fill('#da-ten', 'Thử ' + k); await p.click('#da-tao');
      await p.waitForSelector('#x360 canvas'); await p.waitForTimeout(1500); if (process.env.CHUP) await p.screenshot({ path: path.join(process.env.CHUP, 'da-' + k + '-' + kho.viewport.width + '.png') });
      const d = await p.evaluate(() => JSON.parse(localStorage.getItem('pg_duan'))[0]); can(d.p === k && d.ten === 'Thử ' + k, 'dự án lưu sai mẫu: ' + JSON.stringify(d));
      await p.evaluate(() => document.querySelector('#x360 .x-dong').click()); await p.waitForSelector('#x360', { state: 'detached' });
      if (kho === mt) { const m = a => a.join('_').replace(/\+/g, 'c'), q = await mo('Link mẫu ' + k, dt, false); await q.goto(may.url + 'xem/' + k + '-sangam.html#' + k + '.sangam.' + m(d.b.nen) + '.' + m(d.b.tuong) + '~' + encodeURIComponent('Nhà thử')); await q.waitForSelector('#x360 canvas'); can(/Nhà thử/.test(await q.innerText('#x360 .x-tren')), 'link không ghi tên dự án'); await q.context().close(); }
    }
    await p.context().close();
  });
  // Thư viện (25/12/2026): mở ra ở mục Mới nhất, mọi mẫu của mọi mục có đủ ảnh nhỏ, ảnh lớn; bấm mẫu thì mở đúng chỗ
  for (const [ten, kho] of [['Điện thoại', dt], ['Máy tính', mt]]) await viec(ten + ': Thư viện đủ mẫu, đủ ảnh', async () => {
    const p = await mo('Thư viện', kho, true); await p.goto(may.url); await xong(p); const moTV = async m => { await p.evaluate(() => document.getElementById('xem-tv').click()); if (m) await p.evaluate(m => document.querySelector('#tv-phong [data-p=' + m + ']').click(), m); await p.waitForSelector('#tv-ds [data-ap]'); };
    // Nhà vệ sinh trong Thư viện: hiện hình ở trang Phối gạch trước, không vào thẳng 360° (Yến 25/12/2026)
    const trongTrang = async k => { await p.waitForFunction(k => PG.bv.phong === k && PG.bv.lop && PG.bv.lop[0], k); await xong(p); can(!(await p.$('#x360')), 'bấm mẫu ' + k + ' trong Thư viện mà vào thẳng 360°'); };
    await moTV(); const dau = await p.evaluate(() => [document.querySelector('#tv-phong [aria-selected=true]').dataset.p, document.querySelectorAll('#tv-ds .tv-the').length, PG.thuVien.nhat.length].join()); can(/^nhat,(\d+),\1$/.test(dau), 'mục Mới nhất không mở đầu tiên hoặc có mẫu không tìm thấy: ' + dau);
    if (process.env.CHUP) { await p.waitForTimeout(1200); await p.screenshot({ path: path.join(process.env.CHUP, 'tv-' + kho.viewport.width + '.png') }); }
    const thieu = await p.evaluate(async () => { const R = []; for (const n of PG.thuVien.muc) { const ds = PG.thuVien.mau(n); if (!ds.length) R.push('mục ' + n + ' trống'); for (const m of ds) for (const u of [m.nho, m.lon]) if (!(await fetch(u, { method: 'HEAD' })).ok) R.push(u); for (const m of ds) if (m.gach.some(x => !DS_GACH.some(g => g.ma.indexOf(x[1]) === 0))) R.push(n + '/' + m.k + ' ghi mã gạch không có'); } return R; }); can(!thieu.length, 'thiếu: ' + thieu.join(', '));
    await p.evaluate(() => document.querySelector('#tv-ds .tv-the img').click()); await p.waitForSelector('#d-anh-lon[open]'); const t1 = await p.innerText('#d-anh-lon figcaption b'); await p.click('#d-anh-lon .al-toi'); can(await p.innerText('#d-anh-lon figcaption b') !== t1, 'không lướt được sang mẫu sau'); await p.click('#d-anh-lon .dong');
    if (process.env.CHUP) for (const m of ['mt', 'wc', 'duan']) { await p.evaluate(m => document.querySelector('#tv-phong [data-p=' + m + ']').click(), m); await p.waitForTimeout(700); await p.screenshot({ path: path.join(process.env.CHUP, 'tv-' + m + '-' + kho.viewport.width + '.png') }); }
    await p.evaluate(() => document.querySelector('#d-cach .dong').click());
    await moTV('mt'); await p.evaluate(() => document.querySelector('#tv-ds [data-ap=m12]').click()); await p.waitForSelector('#mt-ds [data-c=m12][aria-pressed=true]'); await p.evaluate(() => MatTienMan.dong());
    await moTV('duan'); await p.evaluate(() => document.querySelector('#tv-ds [data-ap=nhago]').click()); await p.waitForSelector('#d-da[open] #da-mau [data-p=nhago][aria-pressed=true]'); await p.evaluate(() => document.getElementById('d-da').close());
    await moTV('wc'); await p.evaluate(() => document.querySelector('#tv-ds [data-ap=wc]').click()); await trongTrang('wc'); await p.evaluate(() => document.getElementById('nut-360').click()); await p.waitForFunction(() => window.Xem360 && Xem360.dang() && Xem360.dang().x && Xem360.dang().x.san);
    can(await p.evaluate(() => /WC nhỏ/.test(document.querySelector('#x360 b').innerText)), 'bấm WC nhỏ nhưng mở phòng khác');
    await p.evaluate(() => Xem360.dang().dong()); await moTV('wc'); await p.evaluate(() => document.querySelector('#tv-ds [data-ap=vs]').click()); await trongTrang('vs'); await p.evaluate(() => document.getElementById('nut-360').click()); await p.waitForFunction(() => window.Xem360 && Xem360.dang() && Xem360.dang().x && Xem360.dang().x.san);
    const vs = await p.evaluate(() => [document.querySelector('#x360 b').innerText, PG.BO.tam.nen.g.ma, PG.BO.tam.duoi.g.ma, PG.BO.tam.dai.g.ma].join()); can(/^Nhà vệ sinh tủ gỗ[^,]*,3060NOBLE005-H\+,3060NOBLE003-H\+,3060NOBLE005-H\+$/.test(vs), 'nhà vệ sinh tủ gỗ mở sai phòng hoặc sai gạch: ' + vs);
    await p.evaluate(() => Xem360.dang().dong()); await moTV('wc'); await p.evaluate(() => document.querySelector('#tv-ds [data-ap=wc]').click()); await trongTrang('wc'); await p.evaluate(() => document.getElementById('nut-360').click()); await p.waitForFunction(() => window.Xem360 && Xem360.dang() && Xem360.dang().x && Xem360.dang().x.san);
    if (kho === mt) { const [r] = await Promise.all([p.waitForRequest(/workers\.dev\/up/, { timeout: 60000 }), p.evaluate(() => document.querySelector('.x-link').click())]), k = JSON.parse(r.postData()); h = Buffer.from((k.h.split('.0_')[1] || ''), 'base64url').toString(); can(/^wc\.sangam\./.test(h) && k.p === 'tam', 'link gửi từ WC nhỏ không mở WC nhỏ: ' + k.h); }
    await p.context().close();
  });
  for (const [ten, kho] of [['Điện thoại', dt], ['Máy tính', mt]]) await viec(ten + ': chọn ngói trong khung Vùng gạch', async () => {
    const p = await mo('Chọn ngói', kho, true); await p.goto(may.url); await xong(p); await p.evaluate(() => document.querySelector('#phong [data-mt]').click()); await p.waitForSelector('#mt-ds [data-c]');
    const ve = () => p.waitForFunction(() => document.querySelector('#mt .mt-dang').hidden && document.getElementById('mt-cv').dataset.xong), hinh = () => p.evaluate(() => document.getElementById('mt-cv').toDataURL('image/jpeg', 0.5));
    for (const id of ['m16', 'm04', 'm17', 'm19']) {
      await p.click('#mt-ds [data-c=' + id + ']'); await p.waitForTimeout(300); await ve(); const truoc = await hinh();
      await p.click('#mt-vung [data-v=ngoi]'); await p.waitForSelector('#mt-ngoi [data-n]:nth-child(4)'); can(!(await p.isVisible('#mt-gach')), 'chọn ngói mà mẫu gạch vẫn hiện');
      const mau = await p.$eval('#mt-ngoi [data-n]:nth-child(4) b', x => x.innerText); await p.click('#mt-ngoi [data-n]:nth-child(4)'); await p.waitForTimeout(300); await ve();
      can((await p.innerText('#mt-vung [data-v=ngoi]')).includes(mau), 'ô Mái ngói không ghi mẫu vừa chọn'); can(await hinh() !== truoc, id + ': chọn ngói mà mái không đổi');
      if (process.env.CHUP) await p.screenshot({ path: path.join(process.env.CHUP, 'ngoi-' + id + '-' + kho.viewport.width + '.png') });
      await p.click('#mt-vung [data-v]'); can(await p.isVisible('#mt-gach') && !(await p.isVisible('#mt-ngoi')), 'bấm lại vùng gạch mà không về mẫu gạch');
    }
    await p.click('#mt-ds [data-c=m01]'); await p.waitForTimeout(300); can(!(await p.$('#mt-vung [data-v=ngoi]')), 'nhà không có mái ngói vẫn hiện ô ngói');
    await p.context().close();
  });
  // Mạng đứng hoặc hỏng giữa chừng: màn 360° hiện ảnh phòng, báo rõ, bấm "Thử lại" là mở được (Yến 25/12/2026 gặp màn đen chờ mãi)
  for (const [ten, kieu] of [['đứng', 'treo'], ['mất', 'hong']]) await viec('Máy tính: 360° khi mạng ' + ten + ' thì có nút Thử lại', async () => {
    const p = await mo('Mạng ' + ten, mt, true); let chan = true; await p.context().route(/phong-360\/vs-tugo360d-|anh-gach\/(?!nho).*3060NOBLE005/, q => !chan || kieu === 'treo' && /[?&]l=/.test(q.request().url()) ? q.fallback() : kieu === 'treo' ? undefined : q.abort());
    await p.goto(may.url); await xong(p); await p.evaluate(() => document.querySelector('#phong [data-wc=vs]').click()); await p.waitForTimeout(500); await p.evaluate(() => document.getElementById('nut-360').click());
    await p.waitForSelector('#x360 .x-lai', { state: 'visible', timeout: 25000 }); can(await p.evaluate(() => /mau-vs-nho/.test(document.querySelector('#x360 .x-hinh').style.background) && !Xem360.dang().x.san), 'chờ mạng mà không hiện ảnh phòng');
    if (process.env.CHUP) await p.screenshot({ path: path.join(process.env.CHUP, 'thu-lai-' + kieu + '.png') });
    if (kieu === 'hong') chan = false; await p.click('#x360 .x-lai'); await p.waitForFunction(() => Xem360.dang().x.san); await p.waitForTimeout(700); can(await p.evaluate(() => !document.querySelector('#x360 .x-lai') && document.querySelector('#x360 canvas').style.opacity === '1'), 'mở được phòng mà nút Thử lại hoặc ảnh chờ còn nằm đó');
    await p.context().close();
  });
  // Nhà vệ sinh gỗ trên thanh chọn phòng; phòng tắm có thêm nhà vệ sinh gỗ và nhỏ ở Phong cách (Yến 25/12/2026)
  for (const [ten, kho] of [['Điện thoại', dt], ['Máy tính', mt]]) await viec(ten + ': nhà vệ sinh gỗ ở thanh chọn phòng và Phong cách', async () => {
    const p = await mo('Nhà vệ sinh gỗ', kho, true); await p.goto(may.url); await xong(p);
    const bam = s => p.evaluate(s => document.querySelector(s).click(), s), mo360 = async ten360 => { await p.waitForFunction(() => window.Xem360 && Xem360.dang() && Xem360.dang().x && Xem360.dang().x.san); const t = await p.innerText('#x360 b'); can(t.startsWith(ten360), 'mở nhầm phòng: ' + t); }, dong = async () => { await p.evaluate(() => Xem360.dang().dong()); await p.waitForSelector('#x360', { state: 'detached' }); }, ma = () => p.evaluate(() => [PG.BO.tam.nen.g.ma, PG.BO.tam.duoi.g.ma].join());
    can(await p.evaluate(() => { const n = document.querySelector('#phong [data-p=tam]').previousElementSibling; return n.dataset.wc === 'vs' && n.lastElementChild.firstChild.textContent === 'Nhà vệ sinh'; }), 'thanh chọn phòng không có Nhà vệ sinh ngay trước Phòng tắm');
    if (kho === mt) for (const [w, ls] of [[1100, 0], [1200, 0], [1300, 0], [1366, 0], [1366, .6], [1440, 0], [1440, .6], [1536, 0]]) { /* ls: giả lập máy có phông chữ rộng hơn */ await p.setViewportSize({ width: w, height: 768 }); await p.evaluate(x => { document.querySelectorAll('#phong button').forEach(b => { b.style.letterSpacing = x + 'px'; }); }, ls); const k = await p.evaluate(() => { const o = document.querySelector('#b3').getBoundingClientRect(), n = [...document.querySelectorAll('#phong button')].map(x => x.getBoundingClientRect()).filter(x => x.width); return [n[0].left - o.left, o.right - n[n.length - 1].right, Math.max(...n.map(x => x.top)) - Math.min(...n.map(x => x.top))].map(Math.round); }); can(k[0] >= 0 && k[1] >= 0 && k[2] === 0, 'thanh chọn phòng tràn ở màn rộng ' + w + ': ' + k); if (process.env.CHUP) await p.screenshot({ path: path.join(process.env.CHUP, 'thanh-' + w + '-' + ls + '.png'), clip: { x: 0, y: 0, width: w, height: 120 } }); } if (kho === mt) { await p.setViewportSize(kho.viewport); await p.evaluate(() => { document.querySelectorAll('#phong button').forEach(b => { b.style.letterSpacing = ''; }); }); }
    can(!(await p.$('#ds-cach [data-wc]')), 'phòng khách mà Phong cách lại có nhà vệ sinh');
    if (process.env.CHUP) { if (kho === dt) await p.click('#buoc-dt [data-b="3"]'); await p.waitForTimeout(800); await p.screenshot({ path: path.join(process.env.CHUP, 'wc-thanh-' + kho.viewport.width + '.png') }); }
    // Bấm vào là hiện hình ngay trong trang Phối gạch, không nhảy sang 360°; nút 360° mở đúng mẫu đang xem (Yến 25/12/2026)
    const hien = async (k, ten) => { await p.waitForTimeout(300); await xong(p); const o = await p.evaluate(() => { const c = document.querySelector('#cv'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let t = 0, s = 0, n = 0; for (let i = 0; i < d.length; i += 404) { t += d[i]; s += d[i] * d[i]; n++; } return { phong: PG.bv.phong, lop: !!(PG.bv.lop && PG.bv.lop[0] && PG.bv.lop[1] && PG.bv.lop[2]), lechMau: Math.sqrt(s / n - (t / n) ** 2), mo: !!document.querySelector('#x360'), thanh: [...document.querySelectorAll('#phong [aria-selected=true]')].map(x => x.dataset.wc || x.dataset.p).join(), the: [...document.querySelectorAll('#ds-cach [aria-pressed=true]')].map(x => x.dataset.wc || x.dataset.st).join() }; }); can(o.phong === k && o.lop && o.lechMau > 8 && !o.mo, ten + ' chưa hiện hình trong trang Phối gạch: ' + JSON.stringify(o)); can(o.thanh === (k === 'tam' ? 'tam' : 'vs') && (k === 'tam' || o.the === k), ten + ' sáng sai mục: ' + JSON.stringify(o)); };
    await bam('#phong [data-wc=vs]'); await hien('vs', 'Nhà vệ sinh gỗ'); can(await ma() === '3060NOBLE005-H+,3060NOBLE003-H+', 'sai bộ gạch mẫu: ' + await ma());
    can(await p.evaluate(() => [...document.querySelectorAll('#ds-cach [data-wc]')].map(x => x.dataset.wc).join()) === 'vs,wc', 'Phong cách của phòng tắm thiếu nhà vệ sinh gỗ hoặc nhỏ');
    if (process.env.CHUP) { await p.click(kho === dt ? '#buoc-dt [data-b="2"]' : 'text="Phong cách"'); await p.waitForTimeout(1200); await p.screenshot({ path: path.join(process.env.CHUP, 'wc-cach-' + kho.viewport.width + '.png') }); }
    await bam('#nut-360'); await mo360('Nhà vệ sinh tủ gỗ'); await dong(); await bam('#ds-cach [data-wc=wc]'); await hien('wc', 'Nhà vệ sinh nhỏ'); await bam('#nut-360'); await mo360('WC nhỏ'); await dong();
    await p.reload(); await xong(p); await hien('wc', 'Nhà vệ sinh nhỏ sau khi mở lại app'); await bam('#phong [data-p=tam]'); await hien('tam', 'Phòng tắm');
    // Đang phối dở phòng tắm: vào nhà vệ sinh gỗ từ thanh chọn phòng thì giữ nguyên gạch
    await bam('#ds-cach [data-st=luxury]'); await hien('tam', 'Phòng tắm luxury'); await p.evaluate(() => { localStorage.setItem('pg_ghim', JSON.stringify({ nen: '3060DATANLA002' })); }); await p.reload(); await xong(p); await bam('#phong [data-p=bep]'); await p.waitForTimeout(300); await xong(p); await bam('#phong [data-p=tam]'); await p.waitForTimeout(300); await xong(p);
    const truoc = await ma(); can(truoc.startsWith('3060DATANLA002'), 'phòng tắm không giữ gạch nền đã chọn: ' + truoc); await bam('#phong [data-wc=vs]'); await hien('vs', 'Nhà vệ sinh gỗ'); can(await ma() === truoc, 'mất gạch đang phối: ' + truoc + ' thành ' + await ma());
    await bam('#nut-lai'); await hien('vs', 'Nhà vệ sinh gỗ sau khi Đặt lại'); can(await ma() === '3060NOBLE005-H+,3060NOBLE003-H+', 'Đặt lại không về bộ gạch mẫu: ' + await ma());
    await p.context().close();
  });
  // Giới thiệu tính năng mới (25/12/2026): hiện một lần cho mỗi tài khoản, đi hết các mục, dùng thử dẫn tới đúng chỗ, lần sau không hiện lại
  for (const [ten, kho] of [['Điện thoại', dt], ['Máy tính', mt]]) await viec(ten + ': giới thiệu tính năng mới', async () => {
    const p = await mo('Giới thiệu', Object.assign({ gioiThieu: 1 }, kho), true), chup = async s => { if (process.env.CHUP) await p.screenshot({ path: path.join(process.env.CHUP, 'gt-' + s + '-' + kho.viewport.width + '.png') }); };
    await p.goto(may.url); await xong(p); await p.waitForSelector('#gt[open]'); await p.waitForTimeout(900); await chup('mo');
    await p.waitForSelector('#gt .gt-the'); const n = await p.locator('#gt .gt-cham i').count(); can(n > 1, 'không có mục nào'); can(await p.innerText('#gt h3') === 'Tạo Dự Án Riêng', 'Tạo Dự Án Riêng không đứng đầu');
    for (let i = 0; i < n; i++) {
      await p.waitForTimeout(process.env.CHUP ? 2600 : 700); await chup(i + 1);
      const k = await p.evaluate(() => { const g = document.getElementById('gt'), R = []; if (g.scrollWidth > innerWidth) R.push('tràn ngang'); if (g.scrollHeight > innerHeight + 1) R.push('phải cuộn dọc'); [...g.querySelectorAll('.gt-the button')].filter(b => b.offsetParent).forEach(b => { const r = b.getBoundingClientRect(); if (b.offsetHeight < 44 || /* offsetHeight: không tính lúc thẻ còn đang phóng to */ r.left < 0 || r.right > innerWidth || b.scrollWidth > b.clientWidth + 1) R.push('nút "' + b.innerText + '" nhỏ hoặc bị cắt'); }); [...g.querySelectorAll('.gt-hinh img')].forEach(a => { if (!a.naturalWidth) R.push('thiếu ảnh ' + a.src); }); return R; });
      can(!k.length, 'mục ' + (i + 1) + ': ' + k.join(', ')); await p.click('#gt .gt-tiep');
    }
    await p.waitForSelector('#gt', { state: 'detached' }); await p.reload(); await xong(p); await p.waitForTimeout(1500); can(!(await p.$('#gt')), 'xem rồi mà lần sau vẫn hiện');
    await p.emulateMedia({ reducedMotion: 'reduce' }); // từ đây thử luôn chế độ giảm chuyển động, máy kiểm tra cũng đỡ nặng
    // Bản sau có tính năng mới thì chỉ giới thiệu mục mới
    // Máy đã xem tới bản 177: chỉ hiện các mục mới hơn bản 177, không hiện lại Tạo Dự Án Riêng (Yến: mỗi máy một lần thôi)
    await p.evaluate(() => localStorage.setItem('pg_moi_kiemtra', '177')); await p.reload(); await p.click('#gt .gt-mo'); await p.waitForSelector('#gt .gt-the'); can(await p.locator('#gt .gt-cham i').count() === Math.min(5, [...require('fs').readFileSync(path.join(GOC, 'tinh-nang-moi.js'), 'utf8').matchAll(/\{ ban: (\d+)/g)].filter(m => +m[1] > 177).length) && /link 360/.test(await p.innerText('#gt h3')), 'máy đã xem tới bản 177 mà không chỉ hiện các mục mới hơn');
    // Từng nút dùng thử còn lại phải mở đúng màn
    // Mục 4, 5 là hai mục mới nhất trong tinh-nang-moi.js (không tính mục luôn đứng đầu, mục có điều kiện), lấy thẳng từ tệp để thêm mục mới không làm hỏng bài thử.
    // Nút dùng thử phải mở đúng cảnh nhà của mục đó; mục không phải cảnh nhà thì phải tới được nút cuối trong các bước dẫn
    const moi = require('fs').readFileSync(path.join(GOC, 'tinh-nang-moi.js'), 'utf8').split(/\n  (?=\{ ban: \d)/).slice(1).filter(m => !/\b(dau|khi): /.test(m)).slice(0, 2)
      .map((m, i) => { const nha = m.match(/#mt-ds \[data-c="(m\d+)"\]/), bam = [...m.matchAll(/bam: '([^']+)'/g)].pop(); return [i + 4, m.match(/ten: '([^']+)'/)[1], nha ? `#mt-ds [data-c=${nha[1]}][aria-pressed=true]` : /#m-tv/.test(bam[1]) ? '#d-cach[open] #tv-ds [data-ap]' : /#m-nb/.test(bam[1]) ? '#nb iframe' : /#nut-hu/.test(bam[1]) ? '#hu iframe' : bam[1]]; }); // mục dẫn vào Thư viện: Thư viện phải mở ra và có mẫu
    for (const [muc, ten, man] of [[1, 'Tạo Dự Án Riêng', '#d-da[open]'], [2, 'Gửi link 360° cho khách', '#x360 .x-link'], [3, 'Bé bot trả lời giúp bạn', '#tl-khung']].concat(moi)) {
      await p.evaluate(() => localStorage.removeItem('pg_moi_kiemtra')); await p.reload(); await p.click('#gt .gt-mo'); await p.waitForSelector('#gt .gt-the'); for (let i = 1; i < muc; i++) await p.click('#gt .gt-tiep');
      can(await p.innerText('#gt h3') === ten, 'mục ' + muc + ' không phải ' + ten); await p.click('#gt .gt-thu'); if (muc === 1) { await p.waitForSelector('#gt-chi'); await p.waitForTimeout(500); await chup('chi'); } await p.waitForSelector(man, { state: 'visible' }); if (/^Nhà vệ sinh/.test(ten)) can(/Nhà vệ sinh/.test(await p.innerText('#x360 b')), 'mục nhà vệ sinh mở phòng khác'); if (ten === 'Sân vườn 360° mới') can(/Nhà vườn/.test(await p.innerText('#x360 b')), 'mục sân vườn mở cảnh khác'); if (muc === 2) { await p.waitForFunction(() => { const a = document.getElementById('gt-chi'), b = document.querySelector('#x360 .x-link'); if (!a || !b) return false; const x = a.getBoundingClientRect(), y = b.getBoundingClientRect(); return Math.abs(x.left + 5 - y.left) < 3 && Math.abs(x.top + 5 - y.top) < 3; }); await chup('link'); }
    }
    await p.evaluate(() => localStorage.removeItem('pg_moi_kiemtra')); await p.reload(); await p.click('#gt .gt-mo'); await p.waitForSelector('#gt .gt-the'); await p.keyboard.press('Escape'); await p.waitForSelector('#gt', { state: 'detached' });
    can(await p.evaluate(() => +localStorage.getItem('pg_moi_kiemtra') > 0), 'bỏ qua mà không nhớ'); await p.context().close();
  });
  for (const [ten, kho] of [['Điện thoại', dt], ['Máy tính', mt]]) await viec(ten + ': Gạch nổi bật', async () => {
    const p = await mo('Gạch nổi bật', kho, true), chup = async n => { if (process.env.CHUP) await p.screenshot({ path: path.join(process.env.CHUP, 'noibat-' + kho.viewport.width + '-' + n + '.png') }); }; await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.goto(may.url); await xong(p); await p.waitForTimeout(600); await chup('app');
    if (kho === mt) { // hàng mục phải vừa màn, cả khi máy dùng phông chữ rộng hơn
      const t = await p.addStyleTag({ content: 'body>header *{letter-spacing:.5px!important}' });
      for (const w of [1041, 1100, 1200, 1300, 1366, 1440, 1501, 1536, 1640, 1641, 1761, 1881, 1920]) { await p.setViewportSize({ width: w, height: 768 }); can(await p.evaluate(() => Math.max(...[...document.querySelectorAll('body>header>*')].map(e => e.getBoundingClientRect().right)) <= innerWidth), 'hàng mục đầu trang tràn ở màn rộng ' + w); }
      await t.evaluate(e => e.remove()); await p.setViewportSize(kho.viewport);
    }
    if (kho === dt) { await p.click('#nut-them-dt'); await p.click('#menu-dt [data-n=m-nb]'); } else await p.click('#m-nb');
    const k = p.frameLocator('#nb iframe'); await k.locator('.canh h2').waitFor(); { const n = require('../gach-noi-bat.js').filter(d => !d.cu).length; await p.waitForTimeout(300); can(await k.locator('#ds button').count() >= n - 3 && await k.locator('#so').innerText().then(x => +x.split('/')[1]) >= n - 3, 'thiếu mẫu: ' + await k.locator('#so').innerText() + ', danh sách có ' + n); }
    await k.locator('#loc button', { hasText: 'Hoa văn' }).click(); await k.locator('.canh p', { hasText: '2020HOAMY006' }).first().waitFor(); can(await k.locator('#ds button').count() < 20, 'lọc theo loại không chạy');
    // Tìm mã: có trong màn thì nhảy tới, mã khác của app thì mở ô tìm của app
    await k.locator('#nut-tim').click(); await k.locator('#o-tim').fill('langbiang005'); await k.locator('#kq-tim button').first().waitFor(); await chup('tim'); await k.locator('#kq-tim button').first().click(); await k.locator('.canh h2', { hasText: 'Langbiang xanh dương' }).waitFor(); await p.waitForTimeout(2500); await chup('mau1');
    await k.locator('#nut-tim').click(); await k.locator('#o-tim').fill('HOKUA'); can(await k.locator('#kq-tim button[data-m]').count() > 0 && !/đ\/m|₫|\d{3}\.\d{3}/.test(await k.locator('#kq-tim').innerText()), 'không tìm được mã khác trong app, hoặc lộ giá'); await k.locator('#dong-tim').click();
    await k.locator('#nut-tim').click(); await k.locator('#o-tim').fill('hoa my sao'); await k.locator('#o-tim').press('Enter'); await k.locator('.canh h2', { hasText: 'Hoa Mỹ sao' }).waitFor(); await p.waitForTimeout(300); await chup('mau');
    const R = await p.evaluate(() => { const w = document.querySelector('#nb iframe').contentWindow, d = w.document, r = []; if (d.documentElement.scrollWidth > w.innerWidth) r.push('tràn ngang'); d.querySelectorAll('.nut,#dong').forEach(b => { const x = b.getBoundingClientRect(); if (x.height < 44 || x.left < 0 || x.right > w.innerWidth || x.bottom > d.querySelector('footer').getBoundingClientRect().top + 8) r.push('nút ' + (b.innerText || b.id) + ' bị cắt'); }); return r; }); can(!R.length, R.join(', '));
    await k.locator('[data-l="360"]').click(); await k.frameLocator('#lop-360 iframe').locator('#x360').waitFor(); await k.locator('#lop-360 button').click(); can(!(await k.locator('#lop-360').count()), 'không đóng được 360°');
    await k.locator('[data-l=phoi]').click(); await p.waitForSelector('#nb', { state: 'detached' }); await xong(p); can(await p.evaluate(() => PG.BO.bep.nen.g.ma === '2020HOAMY006' && document.documentElement.style.overflow === ''), 'phối mã này không ra đúng gạch'); await p.waitForTimeout(500); await chup('phoi');
    // Khách mở link: đúng mẫu được gửi, không có nút phối, không tự chuyển; bấm Gửi Zalo ra link của mẫu đang xem
    const c = await mo('Link gạch nổi bật', kho, false); await c.addInitScript(() => { Object.defineProperty(navigator, 'share', { value: d => { window.GUI = d.text; return Promise.resolve(); }, configurable: true }); Object.defineProperty(navigator, 'clipboard', { value: { writeText: t => { window.GUI = t; return Promise.resolve(); } }, configurable: true }); });
    await c.goto(may.url + 'noi-bat/den.html'); await c.waitForSelector('.canh h2'); can(/đen/.test(await c.innerText('.canh h2')) && !(await c.locator('[data-l=phoi]').count()) && await c.getAttribute('#dung', 'aria-label') === 'Tự chạy', 'link không mở đúng mẫu');
    await c.waitForTimeout(2600); await c.click('#nut-tim'); await c.fill('#o-tim', '2020HOAMY006'); await c.keyboard.press('Enter'); await c.locator('.canh h2', { hasText: 'Hoa Mỹ sao' }).waitFor(); await c.waitForTimeout(kho === mt ? 2500 : 0); await c.locator('.canh:last-child [data-l=gui]').click(); await c.waitForFunction(() => window.GUI);
    can(/2020HOAMY006[^]*noi-bat\/sao\.html$/.test(await c.evaluate(() => window.GUI)) && /noi-bat\/sao\.html$/.test(c.url()), 'link gửi Zalo sai: ' + await c.evaluate(() => window.GUI));
    // Video: MP4 H.264 mở được, có nút lưu; link mẫu đã hết hàng vẫn mở đúng mẫu
    if (kho === mt) { await c.locator('.canh:last-child [data-l=video]').click(); await c.waitForSelector('#lop-video [data-v=luu]', { timeout: 90000 }); const [v] = await Promise.all([c.waitForEvent('download'), c.click('#lop-video [data-v=luu]')]), b = require('fs').readFileSync(await v.path()); can(/^gach-sao\.mp4$/.test(v.suggestedFilename()) && b.subarray(4, 8).toString() === 'ftyp' && b.includes('avc1') && b.indexOf('moov') < b.indexOf('mdat') && b.length > 3e5 && b.length < 8e6, 'video hỏng: ' + b.length); await c.click('#lop-video [data-v=dong]'); }
    await c.goto(may.url + 'noi-bat/vang.html'); await c.locator('.canh h2', { hasText: 'Langbiang vàng' }).waitFor(); await c.context().close(); await p.context().close();
  });
  for (const [ten, kho] of [['Điện thoại', dt], ['Máy tính', mt]]) await viec(ten + ': mục Hiệu ứng xây nhà', async () => {
    const p = await mo('Hiệu ứng', kho, true); await p.addInitScript(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: t => { window.GUI = t; return Promise.resolve(); } }, configurable: true }); }); await p.goto(may.url); await xong(p);
    const [nen, tuong] = await p.evaluate(() => [PG.BO.khach.nen.g.ma, PG.BO.khach.nhan.g.ma]); can(!(await p.locator('#m-hu').count()), 'mục Hiệu ứng ở chỗ cũ vẫn còn'); await p.click('#nut-hu');
    const k = p.frameLocator('#hu iframe'), F = () => p.frames().find(f => /xay-nha/.test(f.url())); await k.locator('#cho.tat').waitFor({ state: 'attached', timeout: 90000 }); can(await k.locator('[data-ma=nen] b').textContent() === nen && await k.locator('[data-ma=tuong] b').textContent() === tuong, 'không đúng gạch đang phối');
    await F().waitForFunction(() => scrollY > 50); /* tự chạy */ await F().evaluate(() => { dispatchEvent(new Event('wheel')); scrollTo(0, 1e6); }); await k.locator('[data-i="4"].hien').waitFor(); await p.waitForTimeout(600); can(await F().evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'tràn ngang');
    await k.locator('#gui').click(); await F().waitForFunction(() => window.GUI); const l = await F().evaluate(() => window.GUI); can(l.includes(nen) && /xay-nha\.html#khach\.\w+\.\S+$/.test(l), 'link gửi sai: ' + l);
    await k.locator('#vao').click(); await k.locator('#x360 .x-lui').click(); can(!(await k.locator('#x360').count()), 'không quay lại được từ 360°');
    await k.locator('[data-i="0"].hien').waitFor(); await p.waitForTimeout(900); { const o = await k.locator('.phong button').nth(1).boundingBox(); await p.mouse.click(o.x + o.width / 2, o.y + o.height / 2); } /* bấm theo toạ độ: click() tự cuộn trang làm đổi giai đoạn */ await k.locator('.phong [aria-pressed=true]', { hasText: 'Phòng ngủ' }).waitFor(); await k.locator('#dong').click(); await p.waitForSelector('#hu', { state: 'detached' }); await p.context().close();
  });
  for (const [ten, kho] of [['Điện thoại', dt], ['Máy tính', mt]]) await viec(ten + ': thêm ảnh gạch tự chụp', async () => {
    const p = await mo(ten + ' gạch tự chụp', kho, true); p.on('dialog', d => d.accept().catch(() => {})); await p.goto(may.url); await xong(p);
    const anh = Buffer.from((await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 900; c.height = 1200; const g = c.getContext('2d'); g.fillStyle = '#333'; g.fillRect(0, 0, 900, 1200); g.fillStyle = '#b5763c'; g.fillRect(90, 120, 720, 960); g.strokeStyle = '#7a4a20'; g.lineWidth = 9; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(90, 180 + i * 100); g.lineTo(810, 220 + i * 100); g.stroke(); } return c.toDataURL('image/jpeg', .9); })).split(',')[1], 'base64');
    const them = async (cho, ten2) => {
      await p.evaluate(() => document.getElementById('nut-gr').click()); await p.setInputFiles('#gr-tep', { name: 'a.jpg', mimeType: 'image/jpeg', buffer: anh }); await p.waitForSelector('#gr-cv', { state: 'visible' });
      can(await p.evaluate(() => { const d = document.getElementById('d-gr'); return document.documentElement.scrollWidth <= innerWidth && d.scrollWidth <= d.clientWidth + 1; }), 'màn thêm ảnh tràn ngang');
      await p.waitForFunction(() => { const e = document.getElementById('gr-ma'); return !e.hidden && !/Đang nhận/.test(e.innerText); }); await p.evaluate(() => { const b = document.getElementById('gr-khongma'); if (b) b.click(); });
      await p.evaluate(c => [['cho', c], ['kho', '30x60'], ['men', 'MỜ']].forEach(x => document.querySelector('#d-gr [data-k="' + x[0] + '"][data-x="' + x[1] + '"]').click()), cho);
      await p.fill('#gr-ten', ten2); await p.click('#gr-luu'); await p.waitForSelector('#d-gr:not([open])', { state: 'attached' }); await xong(p);
    };
    const xem = () => p.evaluate(() => [PG.BO.khach.nen.g.ma, PG.BO.khach.nhan.g.ma, GachRieng.ds().length].join());
    await them('nen', 'Nền thử'); await them('tuong', 'Ốp thử'); await p.waitForFunction(() => PG.BO.khach.nhan.g.ma === 'TC-OP-THU', null, { timeout: 15000 });
    can(await xem() === 'TC-NEN-THU,TC-OP-THU,2', 'chưa lát đúng chỗ: ' + await xem());
    await p.reload(); await xong(p); can(await p.evaluate(() => GachRieng.ds().length) === 2, 'mở lại app thì mất ảnh gạch');
    can(!/TC-(NEN|OP)-THU/.test(JSON.stringify(daGui)), 'mã gạch tự chụp bị gửi lên máy chủ');
    await p.evaluate(() => document.getElementById('nut-gr').click()); await p.click('#d-gr [data-xoa="0"]'); await p.waitForFunction(() => GachRieng.ds().length === 1); await xong(p); can(!/TC-OP-THU/.test(await xem()), 'xoá rồi mà phòng còn mã đã xoá');
    await p.context().close();
  });
  for (const [ten, kho] of [['Điện thoại', dt], ['Máy tính', mt]]) await viec(ten + ': chụp gạch có sẵn thì nhận ra mã', async () => {
    const p = await mo(ten + ' nhận mã', kho, true); await p.goto(may.url); await xong(p);
    // Ảnh giả: mặt gạch thật đặt nghiêng trên nền tối, ngả vàng
    const chup = async (ma, w, h) => Buffer.from((await p.evaluate(async ([ma, w, h]) => { const i = new Image(); i.src = DS_GACH.find(g => g.ma.startsWith(ma)).anh[0]; await i.decode(); const c = document.createElement('canvas'); c.width = 900; c.height = 1200; const g = c.getContext('2d'); g.fillStyle = '#3a3733'; g.fillRect(0, 0, 900, 1200); g.translate(450, 600); g.rotate(.06); g.drawImage(i, -w / 2, -h / 2, w, h); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#f5e8d0'; g.fillRect(0, 0, 900, 1200); return c.toDataURL('image/jpeg', .9); }, [ma, w, h])).split(',')[1], 'base64');
    for (const [ma, w, h, v] of [['6060SICILY002', 640, 640, 'nen'], ['3060CLOUD001', 440, 880, 'nhan']]) {
      const anh = await chup(ma, w, h); await p.evaluate(() => document.getElementById('nut-gr').click()); await p.setInputFiles('#gr-tep', { name: 'a.jpg', mimeType: 'image/jpeg', buffer: anh });
      await p.waitForSelector('#gr-ma .gr-dung b', { timeout: 15000 }); const ra = await p.innerText('#gr-ma .gr-dung b'); can(ra.startsWith(ma), 'chụp ' + ma + ' mà báo ' + ra);
      await p.evaluate(v => document.querySelector('#d-gr [data-k="cho"][data-x="' + (v === 'nen' ? 'nen' : 'tuong') + '"]').click(), v); await p.click('#gr-luu'); await p.waitForSelector('#d-gr:not([open])', { state: 'attached' }); await xong(p);
      can(await p.evaluate(([v, ma]) => PG.BO.khach[v].g.ma.startsWith(ma) && !PG.BO.khach[v].g.rieng && !GachRieng.ds().length, [v, ma]), 'xác nhận ' + ma + ' mà phòng không lát mã có sẵn');
    }
    await p.context().close();
  });
  for (const [ten, kho] of [['Điện thoại', dt], ['Máy tính', mt]]) await viec(ten + ': dán hình hỏi bé bot', async () => {
    const p = await mo(ten + ' dán hình', kho, true); await p.goto(may.url); await xong(p); await moBe(p);
    // Ba hình giả: viên gạch rõ vân, một khúc viên xám trơn (không chắc), tin nhắn có danh sách mã
    const dan = async (loai, cau) => { const n = await p.evaluate(async loai => {
      const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 900; c.height = 1000;
      if (loai === 'chu') { c.width = 620; c.height = 260; g.fillStyle = '#fff'; g.fillRect(0, 0, 620, 260); g.fillStyle = '#111'; g.font = '24px Arial'; ['Báo giá giúp em', '3060SNOW001 50 m2', '6060SICILY002 120 m2'].forEach((t, i) => g.fillText(t, 30, 60 + i * 60)); }
      else { const i = new Image(); i.src = DS_GACH.find(x => x.ma.startsWith(loai)).anh[0]; await i.decode(); g.fillStyle = '#cfd2d6'; g.fillRect(0, 0, 900, 1000); g.translate(450, 500); g.rotate(.05); const w = i.width, x = loai === '8080THIENTHACH006' ? .3 : 1; g.drawImage(i, w * (1 - x) / 2, w * (1 - x) / 2, w * x, w * x, -330, -330, 660, 660); }
      const b = await new Promise(k => c.toBlob(k, 'image/png')), d = new DataTransfer(); d.items.add(new File([b], 'image.png', { type: 'image/png' })); const n = document.querySelectorAll('#tl-ds>*').length;
      document.getElementById('tl-o').dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); return n; }, loai);
      await p.waitForSelector('#tl-dinh:not([hidden])'); if (cau) await p.fill('#tl-o', cau); await p.click('#tl-f [type=submit]'); await p.waitForTimeout(200); await p.waitForFunction(() => !/Đợi mình|Đợi em/.test(document.getElementById('tl-ds').innerText), null, { timeout: 60000 }); await p.waitForTimeout(400);
      return p.evaluate(n => [...document.querySelectorAll('#tl-ds>*')].slice(n).map(e => e.innerText).join('\n'), n); };
    await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close()));
    let t = await dan('6060SICILY002', 'mã gì'); can(/là mã 6060SICILY002/.test(t) && await p.evaluate(() => !!document.querySelector('#tl-ds .tl-the')), 'dán hình 6060SICILY002 mà bé trả lời: ' + t.slice(0, 200));
    t = await dan('8080THIENTHACH006', 'mã gì'); can(await p.evaluate(() => document.querySelectorAll('.tl-giong button').length > 2), 'hình không rõ mà không hiện các mã giống nhất: ' + t.slice(0, 300));
    const chon = await p.evaluate(() => { const b = document.querySelector('.tl-giong button'); b.click(); return b.querySelector('b').innerText; }); await p.waitForFunction(m => [...document.querySelectorAll('#tl-ds .tl-the')].pop().innerText.includes(m), chon);
    t = await dan('chu', ''); can(/3060SNOW001 50 m2/.test(t) && /6060SICILY002 120 m2/.test(t), 'đọc chữ trong hình sai: ' + t.slice(0, 300));
    can(await p.evaluate(() => { const d = document.getElementById('tl-ds'); return d.scrollWidth <= d.clientWidth; }), 'khung chat tràn ngang');
    await p.context().close();
  });
  await viec('360°: gạch lát lan khi đổi mã, Thử mưa ngoài sân', async () => {
    const p = await mo('Lát lan', mt, true); await p.goto(may.url); await xong(p); await p.evaluate(() => document.getElementById('nut-360').click()); const san = () => p.waitForFunction(() => window.Xem360 && Xem360.dang() && Xem360.dang().x && Xem360.dang().x.san); await san();
    await p.evaluate(() => { const X = Object.getPrototypeOf(Xem360.dang().x), c = X.chayLan; X.chayLan = function () { c.call(this); if (this.lan) window.DA_LAN = 1; }; document.querySelector('#x360 .x-ds [data-ma][aria-pressed=false]').click(); });
    await p.waitForFunction(() => window.DA_LAN); await p.waitForFunction(() => !Xem360.dang().x.lan); can(await p.evaluate(() => Xem360.dang().x.gl.getError()) === 0, 'card hình báo lỗi'); can(!(await p.locator('#x360 .x-mua').count()), 'trong nhà không được có nút Thử mưa'); await p.context().close();
    const q = await mo('Thử mưa', dt, true); await q.goto(may.url + 'xem/m17-sangam.html#m17.sangam.3060HOANGLIENSON006_thang_0_cung.60120STONE003-FP-Hc_thang_0_cung'); await q.waitForFunction(() => window.Xem360 && Xem360.dang() && Xem360.dang().x && Xem360.dang().x.san); await q.click('.x-mua'); await q.waitForFunction(() => Xem360.dang().x.uot > 0.3); await q.click('.x-mua'); await q.waitForFunction(() => !Xem360.dang().x.uot); await q.context().close();
  });
  // Gửi file doanh thu (số liệu bịa) cho bé bot, bé tóm tắt rồi giao file Excel mở lại được
  for (const [ten, kho] of [['Điện thoại', dt], ['Máy tính', mt]]) await viec(ten + ': bé bot làm báo cáo Excel', async () => {
    const p = await mo('Báo cáo', kho, true), BC = require('./bao-cao'), fs = require('fs'), dau = daGui.length, chup = async n => { if (process.env.CHUP) await p.screenshot({ path: path.join(process.env.CHUP, 'baocao-' + kho.viewport.width + '-' + n + '.png') }); };
    const gui = async f => { const cho = p.waitForEvent('filechooser'); await p.click('#tl-tep'); await (await cho).setFiles({ name: f.name, mimeType: 'application/octet-stream', buffer: Buffer.from(await f.arrayBuffer()) }); };
    const co = chu => p.waitForFunction(c => document.getElementById('tl-ds').innerText.includes(c), chu, { timeout: 15000 }).catch(async () => { throw new Error('không thấy "' + chu + '", cuối khung chat: ' + (await p.innerText('#tl-ds')).slice(-300)); }), nut = chu => p.locator('#tl-ds button', { hasText: chu }).last();
    await p.goto(may.url); await xong(p); await moBe(p); await gui(await BC.tepThu()); await co('600 dòng hóa đơn'); await chup('doc');
    await nut('Mã gạch bán chạy').click(); await co('Báo cáo mã gạch bán chạy 2026'); await chup('banchay');
    const [t] = await Promise.all([p.waitForEvent('download'), nut('Tải file Excel').click()]); can(/^Bao_cao_ma_gach_ban_chay_2026\.xlsx$/.test(t.suggestedFilename()) && fs.readFileSync(await t.path()).subarray(0, 2).toString() === 'PK', 'file Excel hỏng: ' + t.suggestedFilename());
    await p.fill('#tl-o', 'báo cáo doanh số tháng 3 đến tháng 5'); await p.press('#tl-o', 'Enter'); await co('Doanh số T3–T5/2026');
    await gui(await BC.tepGia()); await co('Mình nhận danh sách 3 mã'.replace('Mình', 'Em')); await nut('Theo TB99').click(); await co('Báo cáo bán theo TB99/2026');
    // Mở lại app: tài khoản này hỏi là bé làm luôn; tài khoản khác cùng máy không thấy file; xoá là quên hẳn
    const hoi = async (cau, chu) => { await p.fill('#tl-o', cau); await p.press('#tl-o', 'Enter'); await co(chu); }, moLai = async () => { await p.reload(); await xong(p); await moBe(p); };
    await co('Bé nhớ file này'); await moLai(); await hoi('báo cáo doanh số tháng 3 đến tháng 5', 'Doanh số T3–T5/2026'); can(/Dùng file đã nhớ: doanh thu thu\.xlsx/.test(await p.innerText('#tl-ds')), 'không nhắc tên file đang dùng'); await chup('nho'); await hoi('báo cáo theo thông báo 99', 'Báo cáo bán theo TB99/2026');
    const doi = u => p.evaluate(u => localStorage.setItem('pg_tk', JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('pg_tk')), { u }))), u); await doi('nguoikhac'); await hoi('báo cáo doanh số', 'Chọn file doanh thu');
    await doi('kiemtra'); await hoi('doanh thu tổng của kv99 là bao nhiêu', 'Doanh thu trước thuế của KV99 từ'); await chup('hoi'); await hoi('cộng doanh thu tháng 1, tháng 3 và tháng 5', 'tháng 1, 3, 5/2026 là'); await hoi('doanh thu 6 tháng đầu năm', '6 tháng đầu năm 2026 là'); await hoi('doanh thu tháng 11 so với tháng 10', 'tháng 11/2026 '); await hoi('khách nào mua nhiều nhất quý 3', 'quý 3/2026.'); await hoi('doanh thu kv99-01', 'của KV99-01 từ'); await nut('Xuất Excel').click(); await co('Chỉ tính: KV99-01'); await nut('Làm báo cáo khác').click(); await nut('Quên file này').click(); await co('đã xoá file trên máy'); await moLai(); await hoi('báo cáo doanh số', 'Chọn file doanh thu');
    can(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'tràn ngang'); can(!/Khách Thử|Nhân Viên/i.test(JSON.stringify(daGui.slice(dau))), 'số liệu trong file bị gửi ra mạng'); await p.context().close();
  });
  // Tài khoản khách đại lý (tên đăng nhập bắt đầu bằng "daily"): chỉ phối gạch. Máy chủ giả vẫn trả giá và quyền quản lý, app phải tự bỏ hết
  for (const [ten, kho] of [['Điện thoại', dt], ['Máy tính', mt]]) await viec(ten + ': khách đại lý không thấy giá, tồn kho, báo giá, phiếu giao', async () => {
    const p = await mo('Khách đại lý', kho, false), dau = daGui.length, chup = async n => { if (process.env.CHUP) await p.screenshot({ path: path.join(process.env.CHUP, 'daily-' + kho.viewport.width + '-' + n + '.png') }); };
    await p.addInitScript(() => { if (!localStorage.getItem('pg_tk')) localStorage.setItem('pg_tk', JSON.stringify({ u: 'đại lý thử', h: 'x', ten: 'Đại lý', quyen: '', sheet: 1, han: Date.now() + 864e5 })); localStorage.setItem('pg_moi_đại lý thử', '99999'); localStorage.setItem('pg_tinhTien', 'true'); });
    // chữ đang hiện trên màn, không tính phần ẩn
    const GIA = /\d ?(đ(?![a-zà-ỹ])|k\/m)|niêm yết|Giá: liên hệ|Chưa có giá|Tạm tính|chi phí|tính tiền|thành tiền/i, sach = async o => { const t = await p.evaluate(() => document.body.innerText), m = GIA.exec(t); can(!m, o + ' còn thấy giá "' + (m && m[0]) + '": ' + (m && t.replace(/\n/g, ' ').slice(Math.max(0, m.index - 40), m.index + 40))); };
    await p.goto(may.url); await xong(p); await p.waitForTimeout(800);
    can(await p.evaluate(() => ['nut-bg', 'nut-pgh', 'nut-tk', 'nut-dl', 'bat-tien'].every(i => !document.getElementById(i).getClientRects().length)), 'còn nút Báo giá, Phiếu giao, Thống kê hoặc Tính tiền');
    can(await p.evaluate(() => DS_GACH.length > 100 && DS_GACH.every(g => !g.gia) && !/300000/.test(localStorage.getItem('pg_gia') || '')), 'giá còn trong máy khách');
    await chup('phoi'); await sach('Màn phối gạch');
    if (kho === dt) for (const b of '1234') { await p.evaluate(b => document.querySelector('#buoc-dt [data-b="' + b + '"]').click(), b); await sach('Bước ' + b); } else for (const b of ['pc', 'bp', 'cp', 'vl']) { await p.evaluate(b => { const e = document.querySelector('#tab-cc [data-t="' + b + '"]'); e.click(); }, b); await sach('Thẻ ' + b); if (b === 'cp') await chup('sl'); }
    await p.evaluate(() => document.getElementById('nut-ct').click()); await p.waitForSelector('#d-tien[open]'); can(/viên/.test(await p.innerText('#bang')), 'mất số viên'); await sach('Số lượng gạch'); await chup('soluong'); await p.evaluate(() => document.getElementById('d-tien').close());
    await moBe(p);
    const hoi = async cau => { const n = await p.evaluate(() => document.getElementById('tl-ds').children.length); await p.fill('#tl-o', cau); await p.press('#tl-o', 'Enter'); await p.waitForFunction(n => document.getElementById('tl-ds').children.length > n + 1, n); await p.waitForTimeout(500); return p.evaluate(n => [...document.getElementById('tl-ds').children].slice(n + 1).map(e => e.innerText).join('\n'), n); };
    for (const c of [BA[0].ma + ' còn hàng không', 'giá ' + BA[0].ma, '6060 sale', 'tồn kho 6060', 'ngói lợp ALPHA002 còn hàng không', 'giá keo wall', 'tính tiền thế nào', 'lập báo giá', 'gửi hết hình 6060 còn hàng qua zalo', BA[0].ma + ' khi nào có hàng', 'chiết khấu bao nhiêu']) { const t = await hoi(c); can(/không có thông tin giá và tồn kho/.test(t), 'bé bot không từ chối "' + c + '": ' + t.slice(0, 200)); can(!/\d (thùng|đ)|\d đ\//.test(t), 'bé bot lộ số: ' + t); }
    for (const [c, co] of [[BA[0].ma, BA[0].ma.replace(/-.*$/, '')], ['ngói TITAN005', 'TITAN005'], ['keo dán gạch', 'GECKO'], ['cần bao nhiêu thùng', 'Tính số lượng gạch'], ['cần 50 m2 ' + BA[0].ma, BA[0].ma.replace(/-.*$/, '')], ['thông số ' + BA[0].ma, 'Thông số|thông số'], ['xoay 360 thế nào', '360']]) { const t = await hoi(c); can(new RegExp(co).test(t), 'bé bot không trả lời "' + c + '": ' + t.slice(0, 200)); can(!GIA.test(t), 'bé bot lộ giá ở "' + c + '": ' + t.slice(0, 300)); }
    can(!/doanh thu|doanh số/i.test(await hoi('làm báo cáo doanh thu')) && await p.evaluate(() => { document.getElementById('tl-tep').click(); const i = document.getElementById('tl-chon'), chi = i.accept === 'image/*'; i.remove(); return chi; }) && await p.evaluate(() => !window.BaoCao && !/báo cáo/i.test(document.querySelector('#tl-ds .tl-goi').innerText)), 'khách đại lý thấy phần báo cáo');
    can(await p.evaluate(() => !document.getElementById('tl-khoa').getClientRects().length), 'khách đại lý thấy ổ khóa'); await p.fill('#tl-o', 'mở khóa abcdef'); await p.press('#tl-o', 'Enter'); await p.waitForTimeout(400); can(await p.evaluate(() => !document.querySelector('.tl-mk') && !/abcdef/.test(document.getElementById('tl-ds').innerText)), 'khách đại lý mở được ô mật khẩu');
    await chup('bebot'); await p.evaluate(() => document.getElementById('tl-dong').click());
    can(!daGui.slice(dau).some(k => k.q || k.sale || k.keHoach || k.moKhoa || k.theKhoa), 'app vẫn hỏi máy chủ tồn kho, sale');
    await p.evaluate(() => document.querySelector('#phong [data-mt]').click()); await p.waitForSelector('#mt-tien table'); await p.waitForTimeout(500);
    can(await p.evaluate(() => document.getElementById('mt-bg').hidden), 'mặt tiền còn nút Báo giá'); const m = await p.evaluate(() => document.getElementById('mt').innerText); can(!GIA.test(m), 'mặt tiền còn thấy giá: ' + GIA.exec(m)); await chup('mattien');
    await p.context().close();
  });
  await viec('Đại lý hết hạn dùng không vào được app', async () => {
    const p = await mo('Hết hạn', dt, false); await p.goto(may.url); await p.evaluate(() => localStorage.setItem('pg_tk', JSON.stringify({ u: 'dailyhethan', h: 'x', ten: 'Hết hạn', quyen: 'khach', sheet: 1, han: Date.now() + 864e5 })));
    await p.reload(); await p.waitForFunction(() => !localStorage.getItem('pg_tk')); await p.waitForSelector('#f-vao', { state: 'visible' }); await p.fill('#v-ten', 'dailyhethan'); await p.fill('#v-mk', 'abcd1234'); await p.click('#f-vao button[type=submit]');
    await p.waitForFunction(() => /hết hạn dùng/.test(document.getElementById('v-loi').innerText)); can(!(await p.evaluate(() => document.documentElement.classList.contains('da-vao'))), 'hết hạn vẫn vào được'); await p.context().close();
  });
  // Tự tạo tài khoản đại lý: nút chỉ hiện khi máy chủ cho phép; tạo, đổi mật khẩu, khoá; tên lạ không chạy thành mã
  for (const [ten, kho] of [['Điện thoại', dt], ['Máy tính', mt]]) await viec(ten + ': tự tạo tài khoản đại lý', async () => {
    const p = await mo('Tạo đại lý', kho, true), chup = async n => { if (process.env.CHUP) await p.screenshot({ path: path.join(process.env.CHUP, 'dl-' + kho.viewport.width + '-' + n + '.png') }); }; DL.length = 0; quyenDL = 0;
    p.on('dialog', h => h.accept()); await p.goto(may.url); await xong(p); can(await p.evaluate(() => document.getElementById('nut-dl').hidden), 'người không được phép vẫn thấy nút');
    quyenDL = 1; try {
      await p.reload(); await xong(p); await p.waitForFunction(() => !document.getElementById('nut-dl').hidden); await chup('dau');
      if (kho === dt) { await p.click('#nut-them-dt'); await p.click('#menu-dt [data-n="nut-dl"]'); } else await p.click('#nut-dl');
      await p.waitForSelector('#dl .dl-ds'); await p.waitForFunction(() => /Chưa có tài khoản/.test(document.querySelector('#dl .dl-ds').innerText));
      await p.fill('#dl [name=ten]', 'Minh Phát <img src=x onerror=alert(1)>'); await p.fill('#dl [name=mk]', 'có dấu'); await p.click('#dl form button'); can(/Mật khẩu cần/.test(await p.innerText('#dl .dl-tin')) && !DL.length, 'nhận mật khẩu sai');
      await p.fill('#dl [name=mk]', ''); await p.click('#dl form button'); await p.waitForSelector('#dl .dl-moi dl'); can(/dailythu1[\s\S]*abcd1234/.test(await p.innerText('#dl .dl-moi')), 'không hiện tên, mật khẩu mới'); can(!(await p.locator('#dl img').count()), 'tên đại lý chạy thành mã'); await p.waitForSelector('#dl li'); await chup('tao');
      can(/Chưa vào app/.test(await p.innerText('#dl li')), 'đại lý mới tạo mà không ghi chưa vào app');
      DL[0].vao = new Date(Date.now() + 7 * 36e5).toISOString().replace(/(\d+)-(\d+)-(\d+)T(\d+:\d+).*/, '$3/$2/$1 $4'); await p.click('#dl .dl-x'); await p.evaluate(() => document.getElementById('nut-dl').click()); await p.waitForSelector('#dl li');
      can(/hôm nay \d\d:\d\d, tổng 4 lần[\s\S]*chọn gạch 9 lượt[\s\S]*3060DATANLA002 \(5\), 6060VICTORIA005/.test(await p.innerText('#dl li')) && /1 đại lý, 1 có vào app/.test(await p.innerText('#dl .dl-ds')), 'phần theo dõi sai: ' + await p.innerText('#dl .dl-ds')); await p.locator('#dl li').scrollIntoViewIfNeeded(); await chup('theodoi');
      await p.click('#dl li [data-v=mk]'); await p.waitForFunction(() => /moi98765/.test(document.querySelector('#dl .dl-moi').innerText));
      // Hạn dùng: để trống là không giới hạn; đặt ngày, hết hạn thì báo, bỏ hạn thì trở lại bình thường
      can(/không giới hạn/.test(await p.innerText('#dl li')), 'không điền hạn mà không ghi không giới hạn'); const sau = n => new Date(Date.now() + 7 * 36e5 + n * 864e5).toISOString().slice(0, 10);
      await p.click('#dl [data-v=han]'); await p.fill('#dl .dl-han input', sau(-1)); await p.click('#dl [data-v=luuhan]'); can(/sau hôm nay/.test(await p.innerText('#dl .dl-tin')) && !DL[0].han, 'nhận hạn là hôm qua');
      await p.fill('#dl .dl-han input', sau(30)); await chup('han'); await p.click('#dl [data-v=luuhan]'); await p.waitForFunction(() => /còn 30 ngày/.test(document.querySelector('#dl li').innerText)); can(DL[0].han === sau(30).split('-').reverse().join('/'), 'hạn gửi lên máy chủ sai');
      await p.click('#dl [data-v=han]'); await p.fill('#dl .dl-han input', sau(0)); await p.click('#dl [data-v=luuhan]'); /* chọn hôm nay là khoá ngay */ await p.waitForFunction(() => /Đã hết hạn từ/.test((document.querySelector('#dl li') || {}).innerText)); await p.click('#dl [data-v=han]'); await p.click('#dl [data-v=bohan]'); await p.waitForFunction(() => /không giới hạn/.test(document.querySelector('#dl li').innerText)); can(DL[0].han === '', 'chưa bỏ hạn');
      await p.click('#dl li [data-v=khoa]'); await p.waitForFunction(() => /Đang khoá/.test(document.querySelector('#dl li').innerText)); can(DL[0].khoa === 1, 'chưa khoá trên máy chủ');
      await p.click('#dl li [data-v=khoa]'); await p.waitForFunction(() => !/Đang khoá/.test(document.querySelector('#dl li').innerText));
      can(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('#dl button')].every(b => b.getBoundingClientRect().height >= 43)), 'tràn ngang hoặc nút nhỏ');
      can(!/abcd1234|moi98765/.test(await p.evaluate(() => JSON.stringify(localStorage))), 'mật khẩu bị lưu trên máy'); await p.click('#dl .dl-x'); can(!(await p.locator('#dl').count()), 'không đóng được');
      if (kho === mt) for (const w of [1050, 1200, 1280, 1366, 1420, 1536, 1610, 1680, 1770, 1890, 1920, 2010, 2260]) { await p.setViewportSize({ width: w, height: 800 }); await p.waitForTimeout(150); const r = await p.evaluate(() => { const h = document.querySelector('body>header'), l = [...h.children].filter(e => e.getClientRects().length && e.id !== 'menu-dt').map(e => e.getBoundingClientRect()); return Math.max(h.scrollWidth - h.clientWidth, ...l.map(x => x.right - innerWidth), ...l.slice(1).map((x, i) => l[i].right - x.left)); }); await chup('rong' + w); can(await p.evaluate(() => document.querySelector('body>header').offsetHeight) < 90, 'hàng nút trên cùng cao bất thường ở màn ' + w); can(r <= 1, 'hàng nút trên cùng tràn hoặc đè nhau ' + Math.round(r) + 'px ở màn ' + w); }
    } finally { quyenDL = 0; } await p.context().close();
  });
  // App cũ và app mới đều lấy tệp từ máy kiểm tra, trình duyệt vẫn thấy đúng hai địa chỉ thật
  for (const [ten, kho] of [['Điện thoại', dt], ['Máy tính', mt]]) await viec(ten + ': link cũ hỏng thì mời chuyển sang app mới, dữ liệu đi theo', async () => {
    const CU = 'https://phoigach.github.io/', MOI = 'https://phoigach.pages.dev/', p = await mo('Chuyển app', kho, false), c = p.context();
    for (const goc of [CU, MOI]) await c.route(goc + '**', async r => { const k = await fetch(may.url + r.request().url().slice(goc.length).split('#')[0]); await r.fulfill({ status: k.status, headers: { 'Access-Control-Allow-Origin': '*' }, contentType: k.headers.get('content-type') || '', body: Buffer.from(await k.arrayBuffer()) }); });
    await p.clock.install(); await p.goto(CU + 'icon-192.png'); await p.evaluate(() => {
      const anh = 'data:image/jpeg;base64,' + 'A'.repeat(40000), g = (k, v) => localStorage.setItem(k, JSON.stringify(v));
      g('pg_tk', { u: 'kiemtra', h: 'x', ten: 'Kiểm tra', quyen: 'quan-ly', sheet: 1, han: Date.now() + 864e5 }); g('pg_thich', ['3060DATANLA002', '6060VICTORIA005']);
      g('pg_luu', Array.from({ length: 24 }, (_, i) => ({ p: 'khach', cach: 'sangam', b: { nen: ['3060DATANLA002', 'thang', i, 'cung'] }, m2: {}, tong: 0, anh })));
      g('pg_duan', [{ id: 'a1', ten: 'Nhà <img src=x onerror=alert(1)> anh Minh', ngay: 5, b: { nen: ['3060DATANLA002', 'thang', 0, 'cung'], tuong: ['6060VICTORIA005', 'thang', 0, 'cung'] } }]);
      g('pg_bg_kiemtra', [{ so: 'BG1', tao: 1, sua: 2, len: 1 }, { so: 'BG2', tao: 2, sua: 3, khach: { ten: 'Chưa gửi' }, dong: [] }]); g('pg_ton', { u: 'cũ', k: {} }); g('pg_tkq_kiemtra', { p: [1], b: {} });
    });
    
    // Link cũ tốt: không mời. Mất mạng: không mời. Chỉ link cũ hỏng: mời. Chạy lại: tự ẩn. Hỏng tiếp: mời lại rồi bấm chuyển
    let hong = '', soHoi = 0; await c.route(/\/sw\.js\?kt=/, r => { soHoi++; const cu = r.request().url().startsWith(CU); return (cu && hong) || hong === 'mang' ? (hong === '404' ? r.fulfill({ status: 404, body: '' }) : r.abort()) : r.fallback(); });
    const qua = async (giay, n) => { for (let i = 0; i < n; i++) { const t = soHoi; await p.clock.fastForward(giay * 1000); for (let j = 0; j < 40 && soHoi === t; j++) await new Promise(ok => setTimeout(ok, 50)); await p.waitForTimeout(150); } }, co = () => p.locator('#ch-thanh').count();
    await p.goto(CU); await xong(p); await qua(601, 1); can(!(await co()), 'link cũ còn tốt mà đã mời chuyển');
    hong = 'mang'; await qua(601, 4); can(!(await co()), 'mất mạng mà lại mời chuyển');
    hong = '404'; await qua(601, 1); can(!(await co()), 'mới hỏng một lần đã mời chuyển'); await qua(21, 3); can(await co(), 'link cũ hỏng mà không mời chuyển');
    hong = ''; await qua(601, 1); can(!(await co()), 'link cũ chạy lại mà thanh vàng còn');
    hong = 'dut'; await qua(601, 1); await qua(21, 3); await p.waitForSelector('#ch-thanh', { state: 'visible' }); if (process.env.CHUP) await p.screenshot({ path: path.join(process.env.CHUP, 'cu-' + kho.viewport.width + '.png') });
    can(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'thanh chuyển làm tràn ngang');
    await p.click('#ch-thanh'); await p.waitForURL(MOI); await p.waitForSelector('#ch-man h2'); await xong(p); if (process.env.CHUP) await p.screenshot({ path: path.join(process.env.CHUP, 'moi-' + kho.viewport.width + '.png') });
    const k = await p.evaluate(() => { const d = x => JSON.parse(localStorage.getItem(x)); return { tk: (d('pg_tk') || {}).u, luu: d('pg_luu').length, thich: d('pg_thich').length, da: d('pg_duan')[0].ten, bg: d('pg_bg_kiemtra').map(x => x.so).join(), ton: (d('pg_ton') || {}).u === 'cũ', tkq: JSON.stringify(d('pg_tkq_kiemtra')), dc: location.href, thanh: !!document.getElementById('ch-thanh'), man: document.getElementById('ch-man').innerText }; });
    can(k.tk === 'kiemtra' && k.luu === 24 && k.thich === 2 && k.bg === 'BG2' && !k.ton && !/"p":\[1/.test(k.tkq || '') && !/</.test(k.da) && k.dc === MOI && !k.thanh && /24 bộ phối đã lưu, 2 gạch yêu thích, 1 dự án/.test(k.man), 'dữ liệu sang không đúng: ' + JSON.stringify(k));
    await c.close();
  });
  await b.close(); may.dong();
  console.log('Đạt:\n- ' + dat.join('\n- '));
  if (loi.length) { console.error('KHÔNG ĐẠT:\n- ' + [...new Set(loi)].slice(0, 40).join('\n- ')); process.exit(1); }
})().catch(e => { console.error(e); process.exit(1); });
setTimeout(() => { console.error('KHÔNG ĐẠT: quá 600 giây'); process.exit(1); }, 600000).unref(); // bộ kiểm tra đã dài khoảng 420 giây trên máy GitHub (26/12/2026)
