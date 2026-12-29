// Cột giá mới có ngày áp dụng trên trang MaGach (du-lieu.js): đúng ngày mới đổi, khách đại lý không nhận giá. Số liệu bịa.
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const ma = fs.readFileSync(path.join(__dirname, '..', 'du-lieu.js'), 'utf8');
const COT = ['Mã gạch', 'Giá niêm yết (đ/m²)', 'Rộng', 'Dài', 'Bề mặt', 'Màu', 'Vân', 'Xương', 'Ẩn', 'Giá niêm yết từ 01/01/2027, VAT 10% (đ/m²)'];
function chay(luc, khach) {
  const D = class extends Date { constructor(...a) { a.length ? super(...a) : super(luc); } static now() { return luc; } };
  const kho = { pg_gia: JSON.stringify({ luc: 1, ma: [COT].concat([['A', '108000', '100001'], ['B', '108000', ''], ['C', '', '200000']].map(x => [x[0], x[1], '600', '600', '', '', '', '', '', x[2]])) }) };
  const w = { CAU_HINH: { thue: { tu: '2027-01-01', cu: 8, moi: 10 } }, DangNhap: { khach: () => khach } };
  vm.runInNewContext(ma, { window: w, CAU_HINH: w.CAU_HINH, DangNhap: w.DangNhap, Date: D, localStorage: { getItem: k => kho[k] || null, setItem() {}, removeItem() {} }, Promise, setTimeout, console });
  const t = w.DuLieu.moDau(() => {}), g = {}; w.DuLieu.ap(['A', 'B', 'C'].map(m => ({ ma: m })), t).ds.forEach(x => { g[x.ma] = x; });
  return { g, t, D: w.DuLieu };
}
const truoc = chay(Date.parse('2026-12-31T23:59:59+07:00')), sau = chay(Date.parse('2027-01-01T00:00:00+07:00')), dl = chay(Date.parse('2027-01-02T00:00:00+07:00'), true);
assert.deepStrictEqual(['A', 'B', 'C'].map(m => truoc.g[m].gia), [108000, 108000, 0]);
assert.strictEqual(truoc.g.A.giaSau.gia, 100001); assert.strictEqual(truoc.g.B.ngoaiBang, '');
assert.deepStrictEqual(['A', 'B', 'C'].map(m => sau.g[m].gia), [100001, 110000, 200000]);
assert.strictEqual(sau.g.A.giaSau, null); assert.strictEqual(sau.g.B.ngoaiBang, '01/01/2027'); assert.strictEqual(sau.g.A.ngoaiBang, '');
assert.ok(dl.t.slice(1).every(r => r[1] === '' && r[9] === '')); assert.ok(['A', 'B', 'C'].every(m => dl.g[m].gia === 0));
assert.strictEqual(truoc.D.giaPK({ le: 108000, moi: 5 }, 8), 108000); assert.strictEqual(sau.D.giaPK({ le: 108000, moi: 5 }, 8), 5);
console.log('Đạt: giá mới đúng ngày.');
