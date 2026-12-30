// Kiểm tra tệp và dữ liệu, không cần trình duyệt: cú pháp, tệp app cần có đủ không, ảnh khai báo có thật không
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const GOC = path.resolve(__dirname, '..'), co = f => fs.existsSync(path.join(GOC, f)), doc = f => fs.readFileSync(path.join(GOC, f), 'utf8');
const loi = [];
for (const f of fs.readdirSync(GOC).filter(f => f.endsWith('.js'))) { try { execFileSync(process.execPath, ['--check', path.join(GOC, f)], { stdio: 'pipe' }); } catch (e) { loi.push('Sai cú pháp: ' + f + '\n' + String(e.stderr).slice(0, 400)); } }

const sw = doc('sw.js'), tep = [...sw.match(/var TEP = \[([^\]]*)\]/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
tep.filter(f => f !== './' && !co(f)).forEach(f => loi.push('sw.js giữ tệp không có thật (app sẽ không cài được bản mới): ' + f));
// Đổi số bản bằng thay chữ hàng loạt dễ dính luôn dòng dọn kho (bản 252, 253 bị), máy khách sẽ giữ mãi kho của các bản cũ
if (!sw.includes("indexOf('phoi-gach-') === 0")) loi.push("sw.js: dòng dọn kho cũ phải là indexOf('phoi-gach-'), không kèm số bản");
const trang = doc('index.html');
[...trang.matchAll(/(?:src|href)="([^":#?]+\.(?:js|css|webp|png|webmanifest))"/g)].map(m => m[1]).forEach(f => { if (!co(f)) loi.push('index.html gọi tệp không có: ' + f); if (/\.(js|css)$/.test(f) && !tep.includes(f)) loi.push('Thiếu trong TEP của sw.js: ' + f); });

// Màn giới thiệu tính năng mới: mục mới nhất đứng đầu, số bản không vượt bản đang có, ảnh có thật
const gt = doc('tinh-nang-moi.js'), banGt = [...gt.matchAll(/\{ ban: (\d+)/g)].map(m => +m[1]), banNay = +sw.match(/phoi-gach-(\d+)'/)[1];
if (!banGt.length || banGt.some((b, i) => b > banNay || (i && b > banGt[i - 1]))) loi.push('tinh-nang-moi.js: số bản phải xếp từ mới tới cũ và không lớn hơn BAN ' + banNay + ': ' + banGt.join(', '));
[...gt.matchAll(/'((?:gioi-thieu|og)\/[^']+)'/g)].forEach(m => { if (!co(m[1])) loi.push('tinh-nang-moi.js: không có ảnh ' + m[1]); });

const G = JSON.parse(doc('gach.json')), P = JSON.parse(doc('anh-phoi.json')), ds = G.gach.concat(P.them || []);
if (ds.length < 300) loi.push('Danh mục chỉ còn ' + ds.length + ' mã');
ds.forEach(g => {
  if (!g.ma || !(g.rong > 0) || !(g.dai > 0) || !Array.isArray(g.anh) || !g.anh.length) return loi.push('Mã gạch thiếu dữ liệu: ' + g.ma);
  g.anh.filter(u => !/^https?:/.test(u) && !co(u)).forEach(u => loi.push(g.ma + ': không có ảnh ' + u));
  const nho = g.anh[0].replace(/^anh-gach\/(?!nho\/)/, 'anh-gach/nho/'); if (!/^https?:/.test(nho) && !co(nho)) loi.push(g.ma + ': không có ảnh nhỏ ' + nho); // danh sách, ô gạch nhỏ chỉ dùng ảnh này
});
(P.bo || []).forEach(b => b.anh.forEach(a => ['anh-phoi/', 'anh-phoi/nho/'].forEach(d => { if (!co(d + a.f)) loi.push(b.ma + ': không có ảnh ' + d + a.f); })));

// Mỗi nhà mẫu phải có trang link 360° và ảnh xem trước cho Zalo
fs.readdirSync(path.join(GOC, 'xem')).filter(f => f.endsWith('.html')).forEach(f => { const m = /og:image" content="https:\/\/phoigach\.github\.io\/([^"]+)"/.exec(doc('xem/' + f)); if (!m || !co(m[1])) loi.push('xem/' + f + ': thiếu ảnh xem trước ' + (m ? m[1] : '')); });
[...new Set([...doc('xem-360.js').matchAll(/^\s*(m\d\d): \{/gm)].map(m => m[1]))].forEach(m => { if (!co('xem/' + m + '-sangam.html')) loi.push('Nhà mẫu ' + m + ' chưa có trang link 360°'); });

// Gạch nổi bật: mã có thật, đủ ảnh, đủ trang link và khung Zalo; ảnh cũ hơn danh sách thì chạy lại ma-lam-anh/gach-noi-bat/tao.js
if (/(tồn|ton|gia|giá)\s*[:=]\s*\d/i.test(doc('gach-noi-bat.js'))) loi.push('gach-noi-bat.js: tệp công khai, không ghi giá hay tồn kho');
if (!co('noi-bat/nho.webp')) loi.push('Gạch nổi bật: thiếu noi-bat/nho.webp');
require(path.join(GOC, 'gach-noi-bat.js')).forEach((d, i, a) => {
  if (a.findIndex(x => x.f === d.f) !== i) loi.push('Gạch nổi bật: trùng tên tệp ' + d.f);
  [d.ma, d.h[2], d.h[3]].forEach(m => { if (!ds.some(g => g.ma === m)) loi.push('Gạch nổi bật ' + d.f + ': không có mã ' + m); });
  ['noi-bat/' + d.f + '.webp', 'noi-bat/' + d.f + '-phong.webp', 'noi-bat/' + d.f + '.html', 'og/nb-' + d.f + '.jpg', 'xem/' + (d.h[0] === 'vuon' ? 'san' : d.h[0]) + '-' + d.h[1] + '.html'].forEach(f => { if (!co(f)) loi.push('Gạch nổi bật ' + d.f + ': thiếu ' + f); });
  if (co('noi-bat/' + d.f + '.html') && !doc('noi-bat/' + d.f + '.html').includes('og/nb-' + d.f + '.jpg')) loi.push('noi-bat/' + d.f + '.html: sai ảnh xem trước');
});

// Báo cáo Excel của bé bot, thử bằng số liệu bịa
try { execFileSync(process.execPath, [path.join(__dirname, 'bao-cao.js')], { stdio: 'pipe' }); } catch (e) { loi.push('bao-cao-tinh.js: ' + String(e.stderr || e).trim()); }
try { execFileSync(process.execPath, [path.join(__dirname, 'gia-moi.js')], { stdio: 'pipe' }); } catch (e) { loi.push('Giá mới theo ngày: ' + String(e.stderr || e).trim()); }

if (loi.length) { console.error('KHÔNG ĐẠT, ' + loi.length + ' lỗi:\n- ' + loi.slice(0, 40).join('\n- ')); process.exit(1); }
console.log('Đạt: ' + ds.length + ' mã gạch, ' + tep.length + ' tệp app.');
