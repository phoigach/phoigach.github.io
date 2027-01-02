// Thử phần báo cáo của bé bot (bao-cao-tinh.js) bằng file doanh thu TỰ BỊA: không có tên khách, nhân viên hay con số thật nào ở đây.
// Tính lại tổng bằng cách riêng rồi so với file Excel bé làm ra. du-lieu.js gọi tệp này; trinh-duyet.js dùng lại tepThu().
const T = require('../bao-cao-tinh.js');
const COT = ['Loại Hóa Đơn (Billing Type)', 'Ngày Ra Hóa Đơn (Billing Date)', 'Kênh (Distribution Channel)', 'Mã Khách Hàng (Payer)', 'Tên Khách Hàng (Customer Name)', 'Mã NV Bán Hàng (Sales Employee Name)', 'Tên NV Bán Hàng (Sales Employee)', 'Mảng (PH1)', 'Ngành (PH2)', 'Khu Vực (Sales Group)', 'Khu Vực Con (Sales District)', 'Số hóa đơn', 'Mã sản phẩm', 'Tên sản phẩm', 'Số lượng (Sales Unit)', 'Đơn vị tính', 'Số Lượng (m2)', 'Net Value 2', 'Thành Tiền Doanh Thu Trước Thuế', 'Thành Tiền Doanh Thu Sau Thuế', 'Texts'];
const MA = [['6060THU001-FP-H+', '600x600', 1.44, 200000], ['6060THU002', '600x600', 1.44, 180000], ['8080THU003-FP', '800x800', 1.92, 260000], ['3060THU004', '300x600', 1.44, 170000], ['4080THU005', '400x800', 1.92, 210000], ['2080THU006', '200x800', 1.6, 300000]];
// 2 năm, có trả hàng, hàng mẫu FOC, dòng tổng cuối file
function dong() {
  const ds = [];
  for (let i = 0; i < 600; i++) {
    const j = (i * 7 + (i / 6 | 0)) % 6, m = MA[j], y = i % 2 ? 2026 : 2025, th = i % 11 + 1, tra = i % 25 === 24, foc = i % 40 === 39, thung = (i * 13 % 50 + 1) * (tra ? -1 : 1), m2 = Math.round(thung * m[2] * 100) / 100, bang = i % 3 === 0 ? .95 : 1, dt = foc ? 0 : Math.round(m2 * m[3] * bang);
    ds.push([foc ? 'Hóa đơn FOC' : tra ? 'Hóa đơn trả hàng' : 'Hóa đơn bán hàng', T.soNgay(y, th, i % 28 + 1), i % 9 ? 'Đại lý' : 'Showroom', 900000 + i % 17, 'Khách Thử ' + (i % 17 + 1), 70 + i % 4, 'Nhân Viên ' + 'ABCD'[i % 4], 'GẠCH', 'PORCELAIN', 'Khu vực 99**', 'KV99-0' + (i % 3 + 1) + '***', 5000 + i, 80000 + j, 'POR ' + m[1] + ', ' + m[0] + ', AA', thung, 'TH', m2, dt * 2, dt, Math.round(dt * 1.08), i % 5 ? '' : 'CTBH THỬ MÙA HÈ']);
  }
  return ds;
}
async function sach(tua, ds, ten) { const s = new T.So(), t = s.them('Sheet1', {}); [tua].concat(ds).forEach((d, i) => t.hang(i + 1, d)); return new File([await s.xuat()], ten); }
async function tepThu() { const ds = dong(), tong = Array(COT.length).fill(''); tong[18] = ds.reduce((s, r) => s + r[18], 0); return sach(COT, ds.concat([tong]), 'doanh thu thu.xlsx'); }
async function tepGia() { return sach(['STT', 'Mã hàng', 'Tên hàng', 'Giá từ 1 thùng (đ)', 'Giá từ 200 thùng (đ)'], MA.slice(0, 3).map((m, i) => [i + 1, 80000 + MA.indexOf(m), m[0], Math.round(m[3] * 1.08 * m[2]), Math.round(m[3] * 1.08 * m[2] * .8)]), 'TB99.2026.xlsx'); }
module.exports = { tepThu, tepGia };

async function thu() {
  const loi = [], can = (dk, chu) => { if (!dk) loi.push('Báo cáo: ' + chu); }, ds = dong(), tong = (f, c) => ds.filter(f || (() => 1)).reduce((s, r) => s + r[c || 18], 0), im = () => {};
  const k = await T.mo(await tepThu(), {}, im);
  can(k.soDong === 600 && k.boQua === 1 && Math.abs(k.tong - tong()) < 1 && k.kv === 'KV99', 'đọc file sai: ' + [k.soDong, k.boQua, k.tong, tong(), k.kv]);
  can(k.cot.dt === 'Thành Tiền Doanh Thu Trước Thuế' && k.cot.nv === 'Tên NV Bán Hàng (Sales Employee)' && k.cot.m2 === 'Số Lượng (m2)' && k.cot.kvc === 'Khu Vực Con (Sales District)', 'nhận nhầm cột ' + JSON.stringify(k.cot));
  can(k.ct.length === 1 && /THỬ MÙA HÈ/.test(k.ct[0].ten), 'không thấy chương trình trong ghi chú');
  const o = async y => { const r = await T.lap(y); can(r.lech === 0 && r.b.size > 3000 && /^[\w.-]+\.xlsx$/.test(r.tep), r.tua + ': lệch ' + r.lech + ', tệp ' + r.tep); return r; }, so = n => n.toLocaleString('vi-VN');
  let r = await o({ kieu: 'doanhso' }); can(r.chu[0].includes(so(tong(x => x[1] >= T.soNgay(2026, 1, 1)))), 'doanh số năm sai: ' + r.chu[0]);
  // Đọc ngược file Excel vừa làm: tổng trang DATA phải bằng file gốc
  const lai = await T.mo(new File([(await o({ kieu: 'khach', tu: T.soNgay(2025, 1, 1) })).b], 'lai.xlsx'), {}, im); can(Math.abs(lai.tong - tong()) < 1, 'tổng trang chi tiết ' + lai.tong + ' khác file gốc ' + tong());
  await T.mo(await tepThu(), {}, im);
  r = await o({ kieu: 'doanhso', boNV: ['NHÂN VIÊN A'] }); can(r.chu[0].includes(so(tong(x => x[1] >= T.soNgay(2026, 1, 1) && x[6] !== 'Nhân Viên A'))), 'loại trừ nhân viên sai');
  r = await o({ kieu: 'banchay' }); const m = tong(x => x[1] >= T.soNgay(2026, 1, 1) && !/FOC/.test(x[0]) && !/2080/.test(x[13]), 16); can(r.chu[0].includes(so(Math.round(m)) + ' m²'), 'm² bán thuần sai: ' + r.chu[0] + ' / ' + m);
  r = await o({ kieu: 'ct', ct: k.ct[0].khoa }); can(r.chu[0].includes(so(tong(x => x[20] && !/FOC/.test(x[0])))), 'chương trình bán hàng sai: ' + r.chu[0]);
  // Chương trình theo thông báo đại lý, file không ghi tên: đơn đại lý đủ số thùng, đúng mã, đúng ngày
  const ctR = { ten: 'Chương trình thử', tb: 'TB 999', khoa: ['thu'], tu: T.soNgay(2026, 2, 1), den: T.soNgay(2026, 8, 15), toiThieu: 40, sap: [['80000', 'MA0'], ['80001', 'MA1'], ['81234', 'MACHUABAN']] }, hopCT = x => x[1] >= ctR.tu && x[1] <= ctR.den && x[12] < 80002 && x[2] === 'Đại lý' && !/FOC/.test(x[0]), duCT = x => hopCT(x) && x[14] >= 40;
  const cR = await T.traLoi({ cau: 'doanh so kv99', kys: [], ctR }); can(tong(duCT) > 0 && cR.dau.includes('01/02/2026 đến 15/08/2026 là ' + so(tong(duCT)) + ' đ') && cR.chu[0].includes(ds.filter(duCT).length + ' đơn'), 'doanh số chương trình đại lý sai: ' + cR.dau + ' ' + cR.chu[0] + ' / ' + so(tong(duCT)));
  const c5 = await T.traLoi({ cau: 'kv99-02', kys: [{ tu: T.soNgay(2026, 5, 1), den: T.soNgay(2026, 5, 31), ten: 'tháng 5/2026' }], ctR }), t5 = tong(x => duCT(x) && x[1] >= T.soNgay(2026, 5, 1) && x[1] <= T.soNgay(2026, 5, 31) && /-02/.test(x[10])); can(t5 ? c5.dau.includes(so(t5) + ' đ') : /Chưa có đơn/.test(c5.dau), 'lọc kỳ, khu vực của chương trình sai: ' + c5.dau + ' / ' + t5);
  r = await o({ kieu: 'ct', ctR, cau: '' }); can(r.chu[0].includes(so(tong(duCT))) && /\/3 mã có bán/.test(r.chu[1]), 'Excel chương trình đại lý sai: ' + r.chu.slice(0, 2));
  // Chương trình hóa đơn có ghi số thông báo, hai kiểu SAP ghi; hỏi nhiều chương trình một lúc
  const dsG = dong().map((x, i) => { x[20] = i % 7 === 0 ? 'TB12/2026_Kích cầu thử_CT1' : i % 7 === 1 ? '34/2026/TB-KD/TMĐT-Ngày vàng thử' : i % 7 === 2 ? '56/2026/TB-KD/TMÐT' : ''; return x; }), kG = await T.mo(await sach(COT, dsG, 'ghi chu.xlsx'), {}, im), cu = n => kG.ct.filter(x => x.khoa === n)[0] || {};
  can(kG.ct.length === 3 && cu('tb12/2026').mo === 'Kích cầu thử CT1' && cu('tb34/2026').mo === 'Ngày vàng thử' && cu('tb56/2026').mo === '', 'nhận số thông báo trong ghi chú sai: ' + JSON.stringify(kG.ct));
  const xG = n => ({ ten: cu(n).ten, tb: cu(n).ten, ct: n, ghiChu: 1, khoa: [], tu: cu(n).tu, den: cu(n).den, toiThieu: 0, sap: [] }), tG = i => dsG.filter((x, j) => j % 7 === i && !/FOC/.test(x[0])).reduce((s, x) => s + x[18], 0);
  const g1 = await T.traLoi({ cau: '', kys: [], ctR: xG('tb34/2026') }); can(g1.dau.includes(' ' + so(tG(1)) + ' đ'), 'doanh số chương trình có ghi chú sai: ' + g1.dau + ' / ' + so(tG(1))); const gN = await T.traLoi({ cau: '', kys: [], nhieu: [xG('tb12/2026'), xG('tb34/2026'), ctR] }); can(gN.chon.length === 3 && gN.chu.filter(x => /^• /.test(x)).length === 3, 'bảng nhiều chương trình sai: ' + JSON.stringify(gN));
  const sale = { ten: 'Hàng sale', tb: '', khoa: [], sap: [], toiThieu: 0, tu: T.soNgay(2025, 1, 1), den: T.soNgay(2026, 12, 31), gop: [xG('tb12/2026'), xG('tb34/2026'), xG('tb56/2026'), xG('tb34/2026')] }, gS = await T.traLoi({ cau: '', kys: [], ctR: sale }); can(gS.dau.includes(' ' + so(tG(0) + tG(1) + tG(2)) + ' đ') && /Theo chương trình/.test(gS.chu.join()), 'doanh số hàng sale sai: ' + gS.dau + ' / ' + so(tG(0) + tG(1) + tG(2)));
  const gK = await T.traLoi({ cau: '', kys: [], ctR: Object.assign({}, sale, { gop: [xG('tb12/2026')], khac: [xG('tb34/2026')] }) }); can(gK.dau.includes(' ' + so(tG(0)) + ' đ') && /Không tính vào: /.test(gK.chu.join()), 'hàng sale chưa tách chương trình khác: ' + gK.dau);
  r = await T.lap({ kieu: 'ct', ctR: sale, cau: '' }); can(r.chu[0].includes(so(tG(0) + tG(1) + tG(2))) && r.lech === 0, 'Excel hàng sale sai: ' + r.chu[0]);
  r = await T.lap({ kieu: 'ct', ctR: xG('tb12/2026'), cau: '' }); can(r.chu[0].includes(so(tG(0))) && r.lech === 0, 'Excel chương trình có ghi chú sai: ' + r.chu[0]);
  // Cột Order Reason ghi tên chương trình: theo đúng đơn có ghi, bỏ lý do trả hàng và hàng mẫu
  const dsL = dong().map((x, i) => x.concat(x[0] === 'Hóa đơn trả hàng' ? 'Khách đổi ý' : i % 8 === 1 ? 'Mừng mùa thử 2026' : '')), kL = await T.mo(await sach(COT.concat('Order Reason'), dsL, 'ly do.xlsx'), {}, im), xL = Object.assign({}, ctR, { ten: 'Mừng mùa thử 2026', khoa: ['mua thu'] }), duL = dsL.filter(x => x[21] === 'Mừng mùa thử 2026' && !/FOC/.test(x[0]) && x[1] >= ctR.tu && x[1] <= ctR.den).reduce((s, x) => s + x[18], 0);
  can(kL.ct.length === 2 && kL.ct.some(x => x.ten === 'Mừng mùa thử 2026'), 'đọc cột Order Reason sai: ' + JSON.stringify(kL.ct)); const gL = await T.traLoi({ cau: '', kys: [], ctR: xL }); can(duL > 0 && gL.dau.includes(' ' + so(duL) + ' đ') && /có ghi "Mừng mùa thử 2026"/.test(gL.chu.join()), 'doanh số theo Order Reason sai: ' + gL.dau + ' / ' + so(duL)); await T.mo(await tepThu(), {}, im);
  // Hỏi thẳng số trong file
  const hoi = async (cau, ky, co) => { const a = await T.traLoi({ cau, kys: ky || [] }), t = a.dau + '\n' + a.chu.join('\n'); can([].concat(co).every(c => t.includes(c)), '"' + cau + '" trả lời: ' + t + ' (cần ' + co + ')'); }, th = (y, m, d) => ({ tu: T.soNgay(y, m, 1), den: T.soNgay(y, m + 1, 1) - 1, ten: 'tháng ' + m + '/' + y }), trong = k => x => x[1] >= k.tu && x[1] <= k.den;
  await hoi('doanh thu tổng của kv99 là bao nhiêu', null, ['KV99', so(tong()) + ' đ']); await hoi('doanh thu kv99-02', null, so(tong(x => x[10] === 'KV99-02***')) + ' đ'); await hoi('doanh thu kv28', null, 'không có KV28');
  await hoi('nhân viên B bán được bao nhiêu tháng 3', [th(2026, 3)], so(tong(x => x[6] === 'Nhân Viên B' && trong(th(2026, 3))(x))) + ' đ'); await hoi('khách thử 7 mua bao nhiêu', null, so(tong(x => x[4] === 'Khách Thử 7')) + ' đ');
  await hoi('6060THU002 bán được bao nhiêu m2', null, tong(x => x[13].includes('6060THU002') && !/FOC/.test(x[0]), 16).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' m²'); await hoi('sản lượng gạch 60x60', null, tong(x => x[13].includes('600x600') && !/FOC/.test(x[0]), 16).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' m²');
  const nhom = {}; ds.forEach(x => { nhom[x[4]] = (nhom[x[4]] || 0) + x[18]; }); const nhat = Object.keys(nhom).sort((a, b) => nhom[b] - nhom[a])[0]; await hoi('khách nào mua nhiều nhất', null, ['Cao nhất là ' + nhat, so(nhom[nhat]) + ' đ']);
  await hoi('có bao nhiêu khách', null, 'Có 17 khách'); await hoi('hóa đơn 5012', null, [so(ds[12][18]) + ' đ', ds[12][4]]); await hoi('doanh thu tháng 11 so với tháng 10', [th(2026, 11), th(2026, 10)], [so(tong(trong(th(2026, 11)))), so(tong(trong(th(2026, 10))))]); await hoi('doanh thu tháng 1 và tháng 3', [{ tu: T.soNgay(2026, 1, 1), den: T.soNgay(2026, 3, 31), ten: 'tháng 1, 3/2026', thang: [1, 3] }], so(tong(trong(th(2026, 1))) + tong(trong(th(2026, 3)))) + ' đ'); await hoi('top 3 khách hàng', null, '3. Khách Thử'); await hoi('doanh thu từng tháng', [th(2026, 5)], 'Tháng 5/2026');
  r = await o({ kieu: 'doanhso', cau: 'báo cáo doanh số kv99-02' }); can(/Chỉ tính: KV99-02/.test(r.chu[0]) && r.chu[1].includes(so(tong(x => x[10] === 'KV99-02***' && x[1] >= T.soNgay(2026, 1, 1)))), 'báo cáo lọc khu vực sai: ' + r.chu.slice(0, 2));
  const g = await T.mo(await tepGia(), {}, im); can(g.loai === 'danhsach' && g.so === 3 && g.coGia && g.tb === 'TB99/2026', 'không nhận danh sách giá: ' + JSON.stringify(g));
  r = await o({ kieu: 'khach', theoTB: 1 }); const dung = x => !/FOC/.test(x[0]) && x[2] === 'Đại lý' && x[12] < 80003; can(r.chu[1].includes(so(tong(dung, 14)) + ' thùng'), 'số thùng đúng thông báo sai: ' + r.chu[1] + ' / ' + tong(dung, 14));
  const x = { gia1: 144000, gia2: 120000 }; can([[144000, 'Giá từ 1 thùng'], [136800, 'Giá từ 1 thùng - vét lô -5%'], [123600, 'Giá từ 200 thùng + phí giao']].every(c => (T.mucGia(c[0], 1.44, x) || {}).ten === c[1]) && !T.mucGia(160000, 1.44, x), 'nhận mức giá sai');
  let bao = ''; await T.lap({ kieu: 'doanhso', tu: T.soNgay(2030, 1, 1) }).catch(e => { bao = e.message; }); can(/không có dòng nào/.test(bao), 'kỳ trống mà không báo');
  return loi;
}
if (require.main === module) thu().then(l => { if (l.length) { console.error(l.join('\n')); process.exit(1); } console.log('Đạt phần báo cáo.'); }, e => { console.error(e); process.exit(1); });
