// Tìm ảnh 360° cũ không còn phòng nào dùng (phong-360/), để dọn cho web nhẹ:
//   node kiem-tra/anh-360-thua.js        chỉ liệt kê
//   node kiem-tra/anh-360-thua.js xoa    xoá các tệp đó (lấy lại được từ lịch sử git)
// Thiếu ảnh mà phòng đang cần thì báo lỗi. Đọc thẳng các bảng trong xem-360.js nên thêm phòng mới không phải sửa tệp này.
const fs = require('fs'), path = require('path'), vm = require('vm'), GOC = path.resolve(__dirname, '..') + '/', AN = GOC + 'phong-360/';
const doc = f => fs.readFileSync(GOC + f, 'utf8'), s = doc('xem-360.js'), lay = re => (s.match(re) || [''])[0];
const ma = [lay(/^var DOI_TEP_360.*$/m), lay(/^var LOP_MOI.*$/m), lay(/^var DO_MOI_360.*$/m), lay(/^var NET_360.*$/m), lay(/^var NANG_360.*$/m), lay(/^var GUONG_360.*$/m), 'var location = { hash: "" };', s.slice(s.indexOf("var BAY = 'du'"), s.indexOf('var CACH_360 = [')),
  'var ' + s.slice(s.indexOf('CACH_360 = ['), s.indexOf('// Sân trước nhà')), lay(/^function tep360[\s\S]*?^}/m), lay(/^function maPhong[\s\S]*?^}/m)].join('\n');
const X = vm.createContext({ R: {} });
vm.runInContext(ma + '; Object.keys(PHONG_360).forEach(function (p) { ["du", "gon", "trong"].forEach(function (t) { BAY = t; CACH_360.forEach(function (c) { R[maPhong(p, c)] = 1; }); }); });', X);
const tep = fs.readdirSync(AN), nguon = fs.readdirSync(GOC).filter(f => /\.(js|json|html|css)$/.test(f)).map(doc).concat(fs.readdirSync(GOC + 'xem').map(f => doc('xem/' + f))).join('\n');
[...nguon.matchAll(/ma: '([^']+)'/g)].forEach(m => { if (tep.some(f => f.startsWith(m[1] + '-'))) X.R[m[1]] = 1; });
const can = new Set();
Object.keys(X.R).forEach(m => { const t = X.tep360(m); t.dau.concat(t.dg + t.td + '.webp', t.net & 1 ? t.dg + 'phan2.webp' : [], t.net & 2 ? t.dg + 'sang2.webp' : [], X.GUONG_360[m] ? t.dg + 'guong.webp' : []).forEach(u => can.add(u.slice(10))); });
Object.keys(new Function('return ' + lay(/^var MAI_360.*$/m).replace(/^var MAI_360 = |;$/g, ''))()).forEach(m => can.add(m + '-ngoi.png')); // mặt nạ mái ngói
Object.keys(new Function('return ' + lay(/^var CUA_360[\s\S]*?^}/m).replace(/^var CUA_360 = /, ''))()).forEach(m => can.add(m + '-cua.webp')); // ảnh cửa kính nét gấp đôi
Object.keys(new Function('return ' + lay(/^var TROI_360.*$/m).replace(/^var TROI_360 = |;$/g, ''))()).forEach(m => { ['ngay', 'nang', 'chieu', 'mua', 'toi'].forEach(k => can.add(m + '-troi-' + k + '.webp')); ['nang', 'chieu', 'mua', 'toi'].forEach(k => ['sang', 'sang2', 'phan2', 'phan2-nho', 'do', 'do-nho', 'guong'].forEach(l => can.add(m + '-' + k + '-' + l + '.webp'))); }); // ánh sáng theo thời tiết
if (tep.includes('va-muc-1.json')) { can.add('va-muc-1.json'); const V = JSON.parse(doc('phong-360/va-muc-1.json')); Object.keys(V).forEach(m => Object.keys(V[m]).forEach(k => { ['do', 'sang', 'phan'].forEach(l => { if (V[m][k][l]) can.add(m + '-va' + k + '-' + l + '.webp'); }); if (V[m][k].g && V[m][k].g.tep) can.add(m + '-va' + k + '-guong.webp'); })); } // ô bớt đồ của các mức Tối giản
const thieu = [...can].filter(f => !tep.includes(f)), thua = tep.filter(f => !can.has(f) && !nguon.includes('phong-360/' + f));
console.log(Object.keys(X.R).length + ' phòng và nhà, cần ' + can.size + ' ảnh. Thừa ' + thua.length + ' ảnh, ' + (thua.reduce((t, f) => t + fs.statSync(AN + f).size, 0) / 1048576).toFixed(1) + ' MB' + (thua.length ? ':\n' + thua.join('\n') : '.'));
if (process.argv[2] === 'xoa') { thua.forEach(f => fs.unlinkSync(AN + f)); console.log('Đã xoá ' + thua.length + ' ảnh.'); }
if (thieu.length) { console.error('KHÔNG ĐẠT, thiếu ảnh: ' + thieu.join(', ')); process.exit(1); }
