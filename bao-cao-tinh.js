// Phần đọc file doanh thu và dựng Excel của bé bot (Yến 27/12/2026). Chạy trong Worker, ngay trên máy người dùng: không gửi file hay con số nào ra mạng.
// Giao diện ở bao-cao.js. Mọi con số lấy từ file vừa tải lên, không có số liệu, tên khách hay tên nhân viên nào ghi sẵn ở đây.
// Bốn dạng báo cáo theo mẫu của Yến: 1 doanh số theo tháng / ngành / KV con, 2 mã gạch bán chạy, 3 theo khách hàng và mã hàng (hoặc theo thông báo giá), 4 theo chương trình bán hàng.
// Ô tổng hợp viết bằng công thức, kèm sẵn kết quả để điện thoại và Zalo xem trước cũng thấy số.
(function () {
'use strict';

/* ---------- chữ, số, ngày ---------- */
function bo(s) { return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, ' ').trim(); }
function gon(s) { return String(s == null ? '' : s).normalize('NFC').replace(/[\u200b-\u200f\u202a-\u202e\ufeff]/g, '').replace(/\s+/g, ' ').trim(); }
// "1.234.567", "1,234.56", "-12", "123-" (SAP để dấu trừ ở cuối), "(123)"
function so(v) {
  if (typeof v === 'number') return isFinite(v) ? v : 0;
  var t = gon(v).replace(/\s/g, ''), am = /^-|-$|^\(.*\)$/.test(t); t = t.replace(/[()\-]/g, ''); if (!/\d/.test(t)) return 0;
  var c = t.lastIndexOf(','), d = t.lastIndexOf('.');
  if (c >= 0 && d >= 0) t = c > d ? t.replace(/\./g, '').replace(',', '.') : t.replace(/,/g, '');
  else if (/^\d{1,3}([.,]\d{3})+$/.test(t)) t = t.replace(/[.,]/g, ''); else t = t.replace(',', '.');
  var n = parseFloat(t); return isFinite(n) ? (am ? -n : n) : 0;
}
// Ngày để dạng số của Excel (số ngày từ 30/12/1899)
function soNgay(y, m, d) { var t = new Date(Date.UTC(y, m - 1, d)); return t.getUTCMonth() === m - 1 && t.getUTCDate() === d && y > 1999 && y < 2100 ? t.getTime() / 864e5 + 25569 : 0; }
function ngay(v) {
  if (typeof v === 'number' || /^\d{5}(\.\d+)?$/.test(v)) { v = Math.floor(+v); if (v > 36526 && v < 73051) return v; }
  var t = gon(v), m;
  if ((m = t.match(/^(\d{4})-?(\d\d)-?(\d\d)(?!\d)/))) return soNgay(+m[1], +m[2], +m[3]);
  if ((m = t.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})/))) return soNgay(+m[3], +m[2], +m[1]);
  return 0;
}
function tach(n) { var d = new Date((n - 25569) * 864e5); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() }; }
function hai(n) { return ('0' + n).slice(-2); }
function vietNgay(n) { var x = tach(n); return hai(x.d) + '/' + hai(x.m) + '/' + x.y; }
function khoang(a, b) { return vietNgay(a) + ' - ' + vietNgay(b); }
function nghin(n, le) { return n.toLocaleString('vi-VN', { maximumFractionDigits: le || 0 }); }
function tienChu(n) { var a = Math.abs(n); return a >= 1e9 ? nghin(n / 1e9, 2) + ' tỷ' : a >= 1e6 ? nghin(n / 1e6, 1) + ' triệu' : nghin(n) + ' đ'; }
function phan(n) { return nghin(n * 100, 1) + '%'; }
function tangGiam(moi, cu) { return cu ? (moi >= cu ? 'tăng ' : 'giảm ') + phan(Math.abs(moi / cu - 1)) : ''; }

/* ---------- đọc .xlsx: đọc từng khúc, chỉ giữ cột cần, file vài trăm MB sau giải nén vẫn không đầy bộ nhớ ---------- */
function loi(ma, chu) { var e = new Error(chu); e.ma = ma; return e; }
async function moZip(tep) {
  var dai = tep.size, duoi = new DataView(await tep.slice(Math.max(0, dai - 66000)).arrayBuffer()), i = duoi.byteLength - 22;
  while (i >= 0 && duoi.getUint32(i, true) !== 0x06054b50) i--;
  if (i < 0) throw loi('dang', 'Mình chỉ đọc được file Excel đuôi .xlsx. File đuôi .xls hoặc .csv thì mở bằng Excel, chọn Lưu thành (Save As) .xlsx rồi gửi lại nha.');
  var n = duoi.getUint16(i + 10, true), dv = new DataView(await tep.slice(duoi.getUint32(i + 16, true), duoi.getUint32(i + 16, true) + duoi.getUint32(i + 12, true)).arrayBuffer()), muc = {}, o = 0, td = new TextDecoder();
  while (n-- > 0 && dv.getUint32(o, true) === 0x02014b50) {
    var lt = dv.getUint16(o + 28, true), ten = td.decode(new Uint8Array(dv.buffer, o + 46, lt));
    muc[ten.replace(/\\/g, '/').replace(/^\//, '')] = { nen: dv.getUint16(o + 10, true), dai: dv.getUint32(o + 20, true), vt: dv.getUint32(o + 42, true) };
    o += 46 + lt + dv.getUint16(o + 30, true) + dv.getUint16(o + 32, true);
  }
  return { tep: tep, muc: muc };
}
async function doc(zip, ten, nhan) { // nhan(chu): mỗi khúc chữ, trả true thì dừng
  var m = zip.muc[ten]; if (!m) return false;
  var d = new DataView(await zip.tep.slice(m.vt, m.vt + 30).arrayBuffer()), dau = m.vt + 30 + d.getUint16(26, true) + d.getUint16(28, true), luong = zip.tep.slice(dau, dau + m.dai).stream();
  if (m.nen === 8) luong = luong.pipeThrough(new DecompressionStream('deflate-raw'));
  var doc_ = luong.getReader(), td = new TextDecoder(), k;
  while (!(k = await doc_.read()).done) if (nhan(td.decode(k.value, { stream: true }))) { doc_.cancel().catch(function () {}); return true; }
  nhan(td.decode()); return true;
}
async function docHet(zip, ten) { var a = []; await doc(zip, ten, function (t) { a.push(t); }); return a.join('').replace(/(<\/?)[a-z]\w*:(?=[a-zA-Z])/g, '$1'); }
var THUC = { lt: '<', gt: '>', amp: '&', quot: '"', apos: "'" };
function giaiMa(t) { return t.indexOf('&') < 0 ? t : t.replace(/&(#x?[0-9a-f]+|\w+);/gi, function (a, k) { return k[0] === '#' ? String.fromCodePoint(/x/i.test(k[1]) ? parseInt(k.slice(2), 16) : +k.slice(1)) : THUC[k] || a; }); }
function chuTrong(t) { var r = '', re = /<t(?: [^>]*)?>([^<]*)<\/t>/g, m; t = t.indexOf('<rPh') < 0 ? t : t.replace(/<rPh[\s\S]*?<\/rPh>/g, ''); while ((m = re.exec(t))) r += m[1]; return giaiMa(r); }
// Cắt dòng chảy XML thành từng khối <the ...>...</the>
function catKhoi(the, moiKhoi) {
  var du = '', dong = '</' + the + '>', tien = null;
  return function (t) {
    if (tien === null && /<(\w+:)?(worksheet|sst)\b/.test(du + t)) { var m = (du + t).match(/<(\w+:)?(worksheet|sst)\b/); tien = m[1] || ''; }
    du += t;
    if (tien) { var cuoi = du.lastIndexOf('>') + 1; du = du.slice(0, cuoi).split('<' + tien).join('<').split('</' + tien).join('</') + du.slice(cuoi); }
    var i = 0, a, b;
    while ((b = du.indexOf(dong, i)) >= 0) {
      a = du.indexOf('<' + the, i); while (a >= 0 && a < b && !/[\s>]/.test(du[a + the.length + 1])) a = du.indexOf('<' + the, a + 1);
      if (a >= 0 && a < b && moiKhoi(du.slice(a, b)) === true) { du = ''; return true; }
      i = b + dong.length;
    }
    du = du.slice(i);
  };
}
function soCot(r) { var n = 0, i, c; for (i = 0; i < r.length && (c = r.charCodeAt(i)) > 64; i++) n = n * 26 + c - 64; return n - 1; }
async function docChu(zip) { var ds = []; await doc(zip, 'xl/sharedStrings.xml', catKhoi('si', function (k) { ds.push(chuTrong(k)); })); return ds; }
async function dsTrang(zip) {
  var wb = await docHet(zip, 'xl/workbook.xml'), rel = await docHet(zip, 'xl/_rels/workbook.xml.rels'), duong = {}, ra = [], m, re = /<Relationship\b[^>]*>/g;
  while ((m = re.exec(rel))) { var id = m[0].match(/\bId="([^"]*)"/), d = m[0].match(/\bTarget="([^"]*)"/); if (id && d) duong[id[1]] = d[1][0] === '/' ? d[1].slice(1) : 'xl/' + d[1].replace(/^\.\//, ''); }
  re = /<sheet\b[^>]*>/g;
  while ((m = re.exec(wb))) { var t = m[0].match(/\bname="([^"]*)"/), r = m[0].match(/\b\w+:id="([^"]*)"/); if (t && r && zip.muc[duong[r[1]]]) ra.push({ ten: giaiMa(t[1]), tep: duong[r[1]] }); }
  return ra;
}
// moiDong(mảng ô, số thứ tự). giu: Set số cột cần giữ (null = giữ hết)
function docTrang(zip, tep, chu, layGiu, moiDong) {
  var stt = 0, re = /<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
  return doc(zip, tep, catKhoi('row', function (k) {
    var ds = [], m, giu = layGiu(), i = 0; re.lastIndex = 0; stt++;
    while ((m = re.exec(k))) {
      var r = m[1].match(/\br="([A-Z]+)/), c = r ? soCot(r[1]) : i; i = c + 1;
      if (!m[2] || (giu && !giu.has(c))) continue;
      var kieu = m[1].match(/\bt="(\w+)"/), v = m[2].match(/<v[^>]*>([^<]*)<\/v>/); kieu = kieu ? kieu[1] : 'n';
      if (kieu === 'inlineStr') ds[c] = chuTrong(m[2]); else if (!v) continue; else ds[c] = kieu === 's' ? chu[+v[1]] : kieu === 'n' ? +v[1] : kieu === 'e' ? '' : giaiMa(v[1]);
    }
    return moiDong(ds, stt);
  }));
}

/* ---------- nhận tên cột ---------- */
// Mỗi mục: các cách gọi, đứng trước được ưu tiên. File SAP hay ghi "Tên tiếng Việt (Tên tiếng Anh)".
var COT = {
  ngay: ['ngay ra hoa don', 'billing date', 'ngay hoa don', 'ngay hd', 'ngay xuat hoa don', 'invoice date'],
  dt: ['thanh tien doanh thu truoc thue', 'doanh thu truoc thue', 'dt truoc thue', 'thanh tien truoc thue', 'dthu hdon vat', 'doanh thu hoa don', 'doanh thu chua thue'],
  dts: ['thanh tien doanh thu sau thue', 'doanh thu sau thue', 'dt sau thue', 'thanh tien sau thue', 'tong tien sau thue'],
  loai: ['loai hoa don', 'billing type', 'loai hd'],
  so: ['so hoa don', 'so hd', 'ma hoa don', 'billing document', 'invoice number'],
  don: ['so don hang', 'ma don hang', 'sales order', 'sales document', 'don hang', 'so so'],
  kenh: ['kenh', 'distribution channel', 'kenh ban hang'],
  maKH: ['ma khach hang', 'payer', 'ma kh', 'ma dai ly', 'sold to party', 'customer number'],
  tenKH: ['ten khach hang', 'customer name', 'khach hang', 'ten kh', 'ten dai ly'],
  maNV: ['ma nv ban hang', 'ma nhan vien ban hang', 'ma nv', 'ma nhan vien'],
  nv: ['ten nv ban hang', 'nv ban hang', 'ten nhan vien ban hang', 'nhan vien ban hang', 'nvkd', 'sales employee', 'ten nv', 'nhan vien'],
  mang: ['mang', 'ph1'], nganh: ['nganh', 'ph2', 'nganh hang'],
  kvc: ['khu vuc con', 'kv con', 'sales district'], kv: ['khu vuc', 'sales group', 'kv'],
  maSP: ['ma san pham', 'ma sap', 'ma hang', 'ma vat tu', 'material number', 'ma sp', 'ma sp sap', 'material'],
  tenSP: ['ten san pham', 'san pham', 'ten hang', 'ten vat tu', 'material description', 'ten sp', 'mo ta san pham', 'description'],
  m2: ['so luong m2', 'm2', 'san luong m2', 'sl m2', 'm ban'],
  sl: ['so luong sales unit', 'so luong ban', 'so luong', 'billed quantity', 'sl'],
  dvt: ['dvt', 'don vi tinh', 'sales unit', 'don vi ban', 'don vi'],
  vt: ['vien thung', 'so vien thung', 'vien tren thung', 'quy cach thung'],
  tt: ['dieu khoan thanh toan', 'thanh toan', 'payment terms', 'phuong thuc thanh toan'],
  nhomKH: ['nhom khach hang', 'customer group'], lyDo: ['order reason', 'ly do don hang', 'ly do dat hang']
};
var COT_DS = { stt: ['stt trong tb', 'stt', 'tt'], maSP: COT.maSP, tenSP: COT.tenSP, kt: ['kich co', 'kich thuoc', 'size'], gia1: ['gia tu 1 thung', 'gia 1 thung'], gia2: ['gia tu 200 thung', 'gia 200 thung'], net: ['gia net m2 co vat', 'gia net m2', 'gia net'], giam: ['ty le giam', 'giam gia', 'chiet khau', 'giam'] };
var TEN_COT = { ngay: 'Ngày hóa đơn', dt: 'Doanh thu trước thuế', dts: 'Doanh thu sau thuế', loai: 'Loại hóa đơn', so: 'Số hóa đơn', don: 'Số đơn hàng', kenh: 'Kênh', maKH: 'Mã khách hàng', tenKH: 'Tên khách hàng', maNV: 'Mã nhân viên', nv: 'Nhân viên bán hàng', mang: 'Mảng', nganh: 'Ngành hàng', kvc: 'Khu vực con', kv: 'Khu vực', maSP: 'Mã sản phẩm (SAP)', tenSP: 'Tên sản phẩm', m2: 'Số lượng m²', sl: 'Số lượng bán', dvt: 'Đơn vị tính', vt: 'Viên/thùng', tt: 'Thanh toán' };
var GHI_CHU = /\btexts?\b|ghi chu|ctkm|ctbh|chuong trinh|khuyen mai|\bnotes?\b/;
function diemCot(h, goi) { // số nhỏ là khớp hơn, -1 là không khớp
  for (var i = 0, tot = -1; i < goi.length; i++) {
    var g = goi[i], d = h === g ? 0 : h.indexOf(g + ' ') === 0 ? 1 : (' ' + h + ' ').indexOf(' ' + g + ' ') >= 0 && g.length > 3 ? 2 : -1;
    if (d >= 0) { d = d * 1000 + i * 40 + Math.min(39, h.length - g.length); if (tot < 0 || d < tot) tot = d; }
  }
  return tot;
}
function nhanCot(tieuDe, bang, ep) {
  var h = tieuDe.map(bo), ra = {}, dung = {}, cap = [];
  Object.keys(ep || {}).forEach(function (k) { var i = h.indexOf(bo(ep[k])); if (i >= 0 && bang[k]) { ra[k] = i; dung[i] = 1; } });
  Object.keys(bang).forEach(function (k) { h.forEach(function (x, i) { if (!x) return; if (k === 'kv' && /^(khu vuc|kv) con/.test(x)) return; if (k !== 'maNV' && k !== 'maKH' && k !== 'maSP' && k !== 'so' && k !== 'don' && /^ma /.test(x)) return; if (/^(ma|so) /.test(x) && k === 'nv') return; var d = diemCot(x, bang[k]); if (d >= 0) cap.push([d, k, i]); }); });
  cap.sort(function (a, b) { return a[0] - b[0] || a[2] - b[2]; }).forEach(function (c) { if (ra[c[1]] == null && !dung[c[2]]) { ra[c[1]] = c[2]; dung[c[2]] = 1; } });
  return ra;
}

/* ---------- một dòng hóa đơn ---------- */
var CUNG = null; // gộp cách viết hoa thường khác nhau của cùng một tên: công thức SUMIFS không phân biệt hoa thường
function cung(k, s) { var m = CUNG[k] || (CUNG[k] = {}), t = s.toLowerCase(); return m[t] || (m[t] = s); }
function tachSP(ten) { // "POR 800x800, 8080DB038-FP-H+, AA"
  var p = ten.split(',').map(gon), d = p[0].match(/^([A-Z]+)\b/), k = p[0].match(/(\d{2,4})\s*[xX×]\s*(\d{2,4})/) || ten.match(/(\d{2,4})\s*[xX×]\s*(\d{2,4})/);
  // SAP có dòng ghi sai cỡ trong tên ("POR 300x600, 6060..."): với bốn cỡ chính thì tin mã gạch
  var c = /^(CER|POR)\b/.test(p[0]) && (p[1] || '').match(/^(30|40|60|80)(60|80)(?=[A-Z])/), rong = c ? c[1] * 10 : k ? +k[1] : 0, dai = c ? c[2] * 10 : k ? +k[2] : 0;
  return { loaiG: d ? d[1] : '', kt: rong ? rong + 'x' + dai : '', rong: rong, dai: dai, ma: (p[1] || p[0]).replace(/-H\+?$/i, ''), maDu: p[1] || p[0], pham: (p[2] || '').replace(/\.$/, '') };
}
var NHO_SP = {};
function dongHD(o, c, cotGC) {
  var n = ngay(o[c.ngay]); if (!n) return null;
  var t = tach(n), lay = function (k) { return c[k] == null ? '' : gon(o[c[k]]); }, loai = lay('loai'), l = bo(loai), ten = lay('tenSP'), sp = NHO_SP[ten] || (NHO_SP[ten] = tachSP(ten)), dt = so(o[c.dt]), m2 = so(o[c.m2]);
  var nhom = /\bfoc\b|hang mau/.test(l) ? 'foc' : /dieu chinh/.test(l) ? 'dc' : /huy|tra hang|doi hang|cancel|return/.test(l) ? 'tra' : !l && (dt < 0 || m2 < 0) ? 'tra' : 'ban';
  var nganh = lay('nganh'), mang = lay('mang'), doan = 0;
  if (!nganh) { doan = 1; nganh = sp.loaiG === 'POR' ? 'PORCELAIN' : sp.loaiG === 'CER' ? 'CERAMIC' : '(chưa có ngành)'; if (!mang && /^(POR|CER)$/.test(sp.loaiG)) mang = 'GẠCH'; }
  return { ngay: n, nam: t.y, thang: t.m, loai: loai, nhom: nhom, so: lay('so'), don: lay('don'), kenh: cung('kenh', lay('kenh') || '(trống)'), maKH: lay('maKH') || lay('tenKH') || '(trống)', tenKH: lay('tenKH'),
    nv: cung('nv', (lay('nv') || lay('maNV') || '(trống)').toUpperCase()), mang: cung('mang', mang || '(trống)'), nganh: cung('nganh', nganh), doan: doan, kv: lay('kv'), kvc: cung('kvc', lay('kvc').replace(/\*+$/, '').trim() || '(trống)'),
    maSP: lay('maSP') || sp.maDu || '(trống)', tenSP: ten, sp: sp, kt: sp.kt, m2: m2, sl: so(o[c.sl]), dvt: lay('dvt').toUpperCase(), vt: c.vt == null ? 0 : so(o[c.vt]), dt: dt, dts: c.dts == null ? null : so(o[c.dts]),
    gc: cotGC.map(function (i) { return gon(o[i]); }).filter(Boolean).join(' | '), tt: lay('tt'), nhomKH: lay('nhomKH').toUpperCase(), lyDo: lay('lyDo') };
}

var D = null, DM = null; // D: file doanh thu đang mở; DM: danh sách mã kèm giá (thông báo, chương trình)
async function mo(tep, ep, bao) {
  var zip = await moZip(tep), trang = await dsTrang(zip);
  if (typeof DecompressionStream === 'undefined') throw loi('cu', 'Trình duyệt này cũ quá, mình chưa đọc file được. Bạn mở app bằng Chrome, Edge hoặc Safari bản mới nha.');
  if (!trang.length) throw loi('dang', 'Mình không thấy trang tính nào trong file này. Bạn mở bằng Excel, lưu lại thành .xlsx rồi gửi lại nha.');
  bao('Đang đọc file…'); var chu = await docChu(zip), tot = null, i;
  // Tìm trang và dòng tiêu đề: dòng khớp nhiều tên cột nhất trong 40 dòng đầu của mỗi trang
  for (i = 0; i < trang.length; i++) await docTrang(zip, trang[i].tep, chu, function () { return null; }, function (o, n) {
    if (o.filter(function (x) { return typeof x === 'string' && x; }).length > 1) {
      var td = Array.from(o, function (x) { return x == null ? '' : gon(x); }), c = nhanCot(td, COT, ep), d = nhanCot(td, COT_DS), diem = Object.keys(c).length + (c.ngay != null && c.dt != null ? 20 : 0), diemDS = d.maSP != null ? Object.keys(d).length + (d.gia1 != null || d.net != null ? 5 : 0) : 0;
      if (!tot || diem > tot.diem) tot = { diem: diem, trang: trang[i], dong: n, td: td, c: c, ds: tot && tot.ds }; if (diemDS && (!tot.ds || diemDS > tot.ds.diem)) tot.ds = { diem: diemDS, trang: trang[i], dong: n, td: td, c: d };
    }
    return n >= 40;
  });
  if (!tot) throw loi('trong', 'File này mình không thấy dòng tiêu đề cột nào. Bạn xem lại có đúng file doanh thu không nha.');
  var c = tot.c;
  if ((c.ngay == null || c.dt == null) && tot.ds && tot.ds.c.maSP != null && c.maKH == null && c.tenKH == null) return moDanhSach(zip, chu, tot.ds, tep.name);
  var ra = { loai: 'doanhthu', ten: tep.name, trang: tot.trang.ten, tieuDe: tot.td.filter(Boolean), cot: {}, thieu: ['ngay', 'dt'].filter(function (k) { return c[k] == null; }), tenCot: TEN_COT };
  Object.keys(c).forEach(function (k) { ra.cot[k] = tot.td[c[k]]; });
  if (ra.thieu.length) return ra;
  var dung = new Set(Object.keys(c).map(function (k) { return c[k]; })), cotGC = []; tot.td.forEach(function (x, j) { if (!dung.has(j) && GHI_CHU.test(bo(x))) cotGC.push(j); }); cotGC.forEach(function (j) { dung.add(j); });
  var ds = [], bo_ = 0, boTien = 0, cuoi = Date.now(); CUNG = {}; NHO_SP = {};
  await docTrang(zip, tot.trang.tep, chu, function () { return dung; }, function (o, n) {
    if (n <= tot.dong || !o.length) return; var r = dongHD(o, c, cotGC);
    if (r) ds.push(r); else if (so(o[c.dt])) { bo_++; boTien += so(o[c.dt]); }
    if (Date.now() - cuoi > 700) { cuoi = Date.now(); bao('Đang đọc… ' + nghin(ds.length) + ' dòng'); }
  });
  if (!ds.length) throw loi('trong', 'Mình tìm thấy cột nhưng không có dòng hóa đơn nào có ngày. Bạn xem lại file nha.');
  if (tot.td.length && c.maSP == null) ra.thieuMaSP = 1;
  vienThung(ds);
  D = { ten: tep.name, ds: ds, c: c };
  var tk = tomTat(ds); Object.keys(tk).forEach(function (k) { ra[k] = tk[k]; }); ra.boQua = bo_; ra.boTien = boTien; ra.ct = timCT(ds); ra.coDM = !!DM; ra.coGC = cotGC.length;
  return ra;
}
async function moDanhSach(zip, chu, t, ten) {
  var ds = [], c = t.c, dung = new Set(Object.keys(c).map(function (k) { return c[k]; })), da = {};
  await docTrang(zip, t.trang.tep, chu, function () { return dung; }, function (o, n) {
    if (n <= t.dong) return; var ma = gon(o[c.maSP]); if (!/\d/.test(ma) || da[ma]) return; da[ma] = 1;
    var ts = tachSP(gon(o[c.tenSP])); ds.push({ stt: c.stt == null ? ds.length + 1 : so(o[c.stt]) || ds.length + 1, ma: ma, ten: ts.maDu, kt: gon(o[c.kt]) || ts.kt, gia1: so(o[c.gia1]), gia2: so(o[c.gia2]), net: so(o[c.net]), giam: so(o[c.giam]) });
  });
  if (!ds.length) throw loi('trong', 'Mình không thấy mã hàng nào trong danh sách này.');
  DM = { ten: ten, tb: soTB(ten), ds: ds, coGia: ds.some(function (x) { return x.gia1 || x.gia2; }), coNet: ds.some(function (x) { return x.net; }) };
  return { loai: 'danhsach', ten: ten, so: ds.length, coGia: DM.coGia, coFile: !!D, tb: DM.tb };
}
// Số viên một thùng: cột trong file, không có thì tính từ dòng bán theo thùng (m² một thùng chia m² một viên), không có nữa thì theo mã cùng cỡ
function vienThung(ds) {
  var theoMa = {}, theoCo = {};
  function dem(b, k, n) { var x = b[k] || (b[k] = {}); x[n] = (x[n] || 0) + 1; }
  function hay(x) { return x ? +Object.keys(x).sort(function (a, b) { return x[b] - x[a]; })[0] : 0; }
  ds.forEach(function (r) { if (r.vt) { dem(theoMa, r.maSP, r.vt); return; } var v = r.sp.rong * r.sp.dai / 1e6; if (r.dvt === 'TH' && v && r.sl && r.m2) { var n = Math.round(r.m2 / r.sl / v); if (n > 0) { dem(theoMa, r.maSP, n); dem(theoCo, r.sp.loaiG + r.kt, n); } } });
  ds.forEach(function (r) { r.vt = r.vt || hay(theoMa[r.maSP]) || hay(theoCo[r.sp.loaiG + r.kt]); });
}
function tong(ds, f) { var t = 0; for (var i = 0; i < ds.length; i++) t += f(ds[i]); return Math.round(t * 1e6) / 1e6; }
function dtCua(r) { return r.dt; } function m2Cua(r) { return r.m2; }
function gop(ds, f) { var m = new Map(); ds.forEach(function (r) { var k = f(r), a = m.get(k); if (a) a.push(r); else m.set(k, [r]); }); return m; }
function khac(ds, f) { return new Set(ds.map(f).filter(Boolean)).size; }
function hayNhat(ds, f) { var t = -Infinity, k = ''; gop(ds, f).forEach(function (a, x) { var d = tong(a, dtCua); if (d > t) { t = d; k = x; } }); return k; }
function kyCua(ds) { var a = Infinity, b = 0; ds.forEach(function (r) { if (r.ngay < a) a = r.ngay; if (r.ngay > b) b = r.ngay; }); return [a, b]; }
function tenKV(ds) {
  var dem = {}, n = 0; ds.forEach(function (r) { var m = bo(r.kv).match(/(\d+)/) || r.kvc.match(/^KV\s?(\d+)/i); if (m) { dem[m[1]] = (dem[m[1]] || 0) + 1; n++; } });
  var k = Object.keys(dem).sort(function (a, b) { return dem[b] - dem[a]; }); if (!k.length) return '';
  if (dem[k[0]] / n > .98) k = [k[0]]; return k.length > 3 ? k.length + ' KHU VỰC' : k.sort().map(function (x) { return 'KV' + x; }).join(', ');
}
function tomTat(ds) {
  var ky = kyCua(ds), nam = [...new Set(ds.map(function (r) { return r.nam; }))].sort();
  return { soDong: ds.length, tu: ky[0], den: ky[1], ky: khoang(ky[0], ky[1]), nam: nam, kv: tenKV(ds), tong: tong(ds, dtCua), nv: [...gop(ds, function (r) { return r.nv; })].map(function (x) { return [x[0], tong(x[1], dtCua)]; }).sort(function (a, b) { return b[1] - a[1]; }) };
}
// Tìm tên chương trình trong các cột ghi chú: "CTBH 68 SKU LINH HOẠT", "TB17/2024/TB-KD/TMĐT"
// Số thông báo trong ghi chú: "TB12/2026_Tên chương trình" hoặc "12/2026/TB-KD/...-Tên chương trình" (SAP ghi cả hai kiểu)
var KIEU_TB = /\b(\d{1,3})\s*\/\s*(20\d\d)\s*\/\s*TB\b/i;
function soTB(t) { var k = gon(t).match(KIEU_TB); if (k) return 'TB' + +k[1] + '/' + k[2]; var m = bo(t).match(/\btb ?(\d{1,3})\b(?: \w+)?? ?(20\d\d)?/); return m ? 'TB' + m[1] + (m[2] ? '/' + m[2] : '') : ''; }
function ctCua(gc) {
  var ra = {};
  gc.split(/[|;,\n]/).forEach(function (p) {
    var b = bo(p); if (!b) return; var tb = soTB(p); if (tb) { ra[tb.toLowerCase()] = tb; return; }
    var m = b.match(/\b(ctbh|ctkm|chuong trinh)\b.*/); if (m) ra[m[0]] = gon(p.slice(Math.max(0, p.search(/ct(bh|km)|chương/i))));
  });
  return ra;
}
// Cột "Order Reason" của SAP: có đơn ghi tên chương trình ở đây, có đơn ghi lý do trả hàng, hàng mẫu (bỏ qua). Một dòng có thể thuộc hai chương trình.
function ctDong(r) { var ra = ctCua(r.gc), l = bo(r.lyDo); if (l && !/^(khach|hang|loi|giao|sai|nham|doi|tra|huy|khac)\b/.test(l)) ra['ld ' + l] = r.lyDo; return ra; }
function moTaCT(gc, khoa) { // phần tên đi sau số thông báo
  var ra = ''; gc.split(/[|;,\n]/).forEach(function (p) { if (!ra && soTB(p).toLowerCase() === khoa) ra = gon(p.replace(/["“”]/g, '').replace(/^.*?(?:\/\s*TB\b[^_]*?(?:TM\S?T)\s*[-_]?|TB\s*\d+(?:\s*\/\s*20\d\d)?\s*[-_]?)/i, '').replace(/_/g, ' ')); }); return ra;
}
function timCT(ds) {
  var dem = {}; ds.forEach(function (r) { if (r.nhom === 'foc' || !r.gc && !r.lyDo) return; var c = ctDong(r); r.ct = c; Object.keys(c).forEach(function (k) { var x = dem[k] || (dem[k] = { khoa: k, ten: c[k], mo: moTaCT(r.gc, k), so: 0, dt: 0, tu: r.ngay, den: r.ngay }); x.so++; x.dt += r.dt; if (r.ngay < x.tu) x.tu = r.ngay; if (r.ngay > x.den) x.den = r.ngay; }); });
  return Object.keys(dem).map(function (k) { return dem[k]; }).sort(function (a, b) { return b.den - a.den || b.dt - a.dt; }).slice(0, 80);
}

/* ---------- viết .xlsx ---------- */
function thoat(s) { return String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function cot(n) { var s = ''; for (; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + (n - 1) % 26) + s; return s; }
function So() { this.trang = []; this.kieu = ['']; this.khoa = {}; this.font = ['<font><sz val="10"/><name val="Arial"/></font>']; this.nen = ['<fill><patternFill patternType="none"/></fill>', '<fill><patternFill patternType="gray125"/></fill>']; this.vien = ['<border><left/><right/><top/><bottom/><diagonal/></border>']; this.nf = {}; this.xf = ['<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>']; this.chu = new Map(); }
function them(ds, x) { var i = ds.indexOf(x); return i < 0 ? ds.push(x) - 1 : i; }
// k: {sz, b, i, mau, nen, nf, ngang, doc, xuong, vien}
So.prototype.kieuO = function (k) {
  var kh = JSON.stringify(k); if (this.khoa[kh] != null) return this.khoa[kh];
  var f = them(this.font, '<font>' + (k.b ? '<b/>' : '') + (k.i ? '<i/>' : '') + '<sz val="' + (k.sz || 10) + '"/>' + (k.mau ? '<color rgb="FF' + k.mau + '"/>' : '') + '<name val="Arial"/></font>'), n = k.nen ? them(this.nen, '<fill><patternFill patternType="solid"><fgColor rgb="FF' + k.nen + '"/><bgColor indexed="64"/></patternFill></fill>') : 0;
  var v = k.vien ? them(this.vien, '<border>' + ['left', 'right', 'top', 'bottom'].map(function (c) { return '<' + c + ' style="thin"><color rgb="FF' + k.vien + '"/></' + c + '>'; }).join('') + '<diagonal/></border>') : 0;
  var d = !k.nf ? 0 : k.nf === '0' ? 1 : this.nf[k.nf] || (this.nf[k.nf] = 164 + Object.keys(this.nf).length), al = k.ngang || k.doc || k.xuong ? '<alignment' + (k.ngang ? ' horizontal="' + k.ngang + '"' : '') + (k.doc ? ' vertical="' + k.doc + '"' : '') + (k.xuong ? ' wrapText="1"' : '') + '/>' : '';
  this.xf.push('<xf numFmtId="' + d + '" fontId="' + f + '" fillId="' + n + '" borderId="' + v + '" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"' + (al ? ' applyAlignment="1">' + al + '</xf>' : '/>'));
  return (this.khoa[kh] = this.xf.length - 1);
};
So.prototype.them = function (ten, o) { var t = { so: this, ten: ten, dong: [], o: o || {}, cao: {}, gop: [], bd: [], cuoi: 1 }; t.dat = datO; t.hang = datHang; this.trang.push(t); return t; };
// Giá trị: số, chữ, hoặc {f: công thức, v: kết quả}
function datO(r, c, v, k) { var d = this.dong[r] || (this.dong[r] = []); d[c] = [v, k ? this.so.kieuO(k) : 0]; if (c > this.cuoi) this.cuoi = c; }
function datHang(r, ds, k, c0) { for (var i = 0; i < ds.length; i++) this.dat(r, (c0 || 1) + i, ds[i], Array.isArray(k) ? k[i] : k); }
So.prototype.oXml = function (r, c, o) {
  var v = o[0], dau = '<c r="' + cot(c) + r + '"' + (o[1] ? ' s="' + o[1] + '"' : ''), f = '';
  if (v && typeof v === 'object') { f = '<f>' + thoat(v.f) + '</f>'; v = v.v; if (typeof v === 'string') return dau + ' t="str">' + f + '<v>' + thoat(v) + '</v></c>'; }
  if (v == null || v === '') return dau + (f ? '>' + f + '</c>' : '/>');
  if (typeof v === 'number') return dau + '>' + f + '<v>' + (Math.abs(v) < 1e-9 ? 0 : v) + '</v></c>';
  var i = this.chu.get(v); if (i == null) { i = this.chu.size; this.chu.set(v, i); } return dau + ' t="s"><v>' + i + '</v></c>';
};
So.prototype.trangXml = function (t) {
  var so_ = this, o = t.o, x = ['<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><dimension ref="A1:' + cot(t.cuoi) + Math.max(1, t.dong.length - 1) + '"/>'];
  var g = o.giu ? o.giu.match(/^([A-Z]+)(\d+)$/) : null, gx = g ? soCot(g[1]) : 0, gy = g ? g[2] - 1 : 0, khu = gx && gy ? 'bottomRight' : gy ? 'bottomLeft' : 'topRight';
  x.push('<sheetViews><sheetView' + (o.luoi ? '' : ' showGridLines="0"') + (t === so_.trang[0] ? ' tabSelected="1"' : '') + ' workbookViewId="0">' + (g ? '<pane' + (gx ? ' xSplit="' + gx + '"' : '') + (gy ? ' ySplit="' + gy + '"' : '') + ' topLeftCell="' + o.giu + '" activePane="' + khu + '" state="frozen"/><selection pane="' + khu + '"/>' : '') + '</sheetView></sheetViews><sheetFormatPr defaultRowHeight="12.75"/>');
  if (o.rong) x.push('<cols>' + o.rong.map(function (w, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>'; }).join('') + '</cols>');
  x.push('<sheetData>'); t.dong.forEach(function (d, r) { x.push('<row r="' + r + '"' + (t.cao[r] ? ' ht="' + t.cao[r] + '" customHeight="1"' : '') + '>'); d.forEach(function (c, i) { x.push(so_.oXml(r, i, c)); }); x.push('</row>'); }); x.push('</sheetData>');
  if (o.loc) x.push('<autoFilter ref="' + o.loc + '"/>'); if (t.gop.length) x.push('<mergeCells count="' + t.gop.length + '">' + t.gop.map(function (m) { return '<mergeCell ref="' + m + '"/>'; }).join('') + '</mergeCells>');
  x.push('<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="' + (o.doc ? 'portrait' : 'landscape') + '" fitToHeight="0"/><headerFooter><oddFooter>&amp;CTrang &amp;P/&amp;N</oddFooter></headerFooter>' + (t.bd.length ? '<drawing r:id="rId1"/>' : '') + '</worksheet>');
  return x.join('');
};
function bieuDo(b) { // b: {ten, trang, nhan, tri, r1, r2, nhanV, triV, nf, vi}: thanh ngang như mẫu
  var q = "'" + b.trang.replace(/'/g, "''") + "'!$", chu9 = '<c:txPr><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="900"/></a:pPr><a:endParaRPr lang="vi-VN"/></a:p></c:txPr>', n = b.nhanV.length, lon = Math.max.apply(null, b.triV.concat([1])), bac = Math.pow(10, Math.floor(Math.log10(lon)) - 1);
  function vung(c) { return thoat(q + c + '$' + b.r1 + ':$' + c + '$' + b.r2); }
  function diem(ds) { return '<c:ptCount val="' + n + '"/>' + ds.map(function (v, i) { return '<c:pt idx="' + i + '"><c:v>' + thoat(v) + '</c:v></c:pt>'; }).join(''); }
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><c:roundedCorners val="0"/><c:chart><c:title><c:tx><c:rich><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="1300" b="1"/></a:pPr><a:r><a:rPr lang="vi-VN" sz="1300" b="1"/><a:t>' + thoat(b.ten) + '</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/></c:title><c:autoTitleDeleted val="0"/><c:plotArea><c:layout/><c:barChart><c:barDir val="bar"/><c:grouping val="clustered"/><c:varyColors val="0"/><c:ser><c:idx val="0"/><c:order val="0"/><c:tx><c:v>m² bán thuần</c:v></c:tx><c:spPr><a:solidFill><a:srgbClr val="2A78D6"/></a:solidFill></c:spPr><c:invertIfNegative val="0"/><c:dLbls><c:numFmt formatCode="#,##0" sourceLinked="0"/><c:spPr><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr>' + chu9 + '<c:dLblPos val="outEnd"/><c:showLegendKey val="0"/><c:showVal val="1"/><c:showCatName val="0"/><c:showSerName val="0"/><c:showPercent val="0"/><c:showBubbleSize val="0"/></c:dLbls><c:cat><c:strRef><c:f>' + vung(b.nhan) + '</c:f><c:strCache>' + diem(b.nhanV) + '</c:strCache></c:strRef></c:cat><c:val><c:numRef><c:f>' + vung(b.tri) + '</c:f><c:numCache><c:formatCode>#,##0</c:formatCode>' + diem(b.triV) + '</c:numCache></c:numRef></c:val></c:ser><c:gapWidth val="45"/><c:axId val="71660016"/><c:axId val="71639856"/></c:barChart><c:catAx><c:axId val="71660016"/><c:scaling><c:orientation val="maxMin"/></c:scaling><c:delete val="0"/><c:axPos val="l"/><c:numFmt formatCode="General" sourceLinked="1"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/>' + chu9 + '<c:crossAx val="71639856"/><c:crosses val="autoZero"/><c:auto val="1"/><c:lblAlgn val="ctr"/><c:lblOffset val="100"/><c:tickLblSkip val="1"/><c:noMultiLvlLbl val="0"/></c:catAx><c:valAx><c:axId val="71639856"/><c:scaling><c:orientation val="minMax"/><c:max val="' + Math.ceil(lon * 1.15 / bac) * bac + '"/><c:min val="0"/></c:scaling><c:delete val="0"/><c:axPos val="t"/><c:numFmt formatCode="#,##0" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="none"/><c:spPr><a:ln><a:noFill/></a:ln></c:spPr><c:crossAx val="71660016"/><c:crosses val="autoZero"/><c:crossBetween val="between"/></c:valAx></c:plotArea><c:plotVisOnly val="1"/><c:dispBlanksAs val="gap"/></c:chart><c:spPr><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill><a:ln><a:solidFill><a:srgbClr val="D9D9D9"/></a:solidFill></a:ln></c:spPr></c:chartSpace>';
}
function veBD(bd) {
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">' + bd.map(function (b, i) {
    var v = b.vi, m = function (t, c, l, r) { return '<xdr:' + t + '><xdr:col>' + c + '</xdr:col><xdr:colOff>' + l + '</xdr:colOff><xdr:row>' + r + '</xdr:row><xdr:rowOff>50800</xdr:rowOff></xdr:' + t + '>'; };
    return '<xdr:twoCellAnchor editAs="oneCell">' + m('from', v[0], v[1], v[2]) + m('to', v[3], v[4], v[5]) + '<xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="' + (i + 2) + '" name="Biểu đồ ' + (i + 1) + '"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr><xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:chart xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:id="rId' + (i + 1) + '"/></a:graphicData></a:graphic></xdr:graphicFrame><xdr:clientData/></xdr:twoCellAnchor>';
  }).join('') + '</xdr:wsDr>';
}
So.prototype.xuat = async function () {
  var dau = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', so_ = this, tep = [], ct = [], relWb = [], R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', P = 'application/vnd.openxmlformats-officedocument.', soBD = 0, soVe = 0;
  function rel(ds) { return dau + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + ds.map(function (x, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="' + R + '/' + x[0] + '" Target="' + x[1] + '"/>'; }).join('') + '</Relationships>'; }
  this.trang.forEach(function (t, i) {
    var n = i + 1; tep.push(['xl/worksheets/sheet' + n + '.xml', so_.trangXml(t)]); ct.push(['/xl/worksheets/sheet' + n + '.xml', P + 'spreadsheetml.worksheet+xml']); relWb.push(['worksheet', 'worksheets/sheet' + n + '.xml']);
    if (!t.bd.length) return; soVe++;
    tep.push(['xl/worksheets/_rels/sheet' + n + '.xml.rels', rel([['drawing', '../drawings/drawing' + soVe + '.xml']])], ['xl/drawings/drawing' + soVe + '.xml', veBD(t.bd)]); ct.push(['/xl/drawings/drawing' + soVe + '.xml', P + 'drawing+xml']);
    tep.push(['xl/drawings/_rels/drawing' + soVe + '.xml.rels', rel(t.bd.map(function (b) { soBD++; tep.push(['xl/charts/chart' + soBD + '.xml', bieuDo(b)]); ct.push(['/xl/charts/chart' + soBD + '.xml', P + 'drawingml.chart+xml']); return ['chart', '../charts/chart' + soBD + '.xml']; }))]);
  });
  relWb.push(['styles', 'styles.xml'], ['sharedStrings', 'sharedStrings.xml']); ct.push(['/xl/workbook.xml', P + 'spreadsheetml.sheet.main+xml'], ['/xl/styles.xml', P + 'spreadsheetml.styles+xml'], ['/xl/sharedStrings.xml', P + 'spreadsheetml.sharedStrings+xml']);
  var lap = this.trang.map(function (t, i) { return t.o.lap ? '<definedName name="_xlnm.Print_Titles" localSheetId="' + i + '">' + thoat("'" + t.ten.replace(/'/g, "''") + "'!" + t.o.lap) + '</definedName>' : ''; }).join('');
  tep.push(['xl/workbook.xml', dau + '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="' + R + '"><sheets>' + this.trang.map(function (t, i) { return '<sheet name="' + thoat(t.ten) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'; }).join('') + '</sheets>' + (lap ? '<definedNames>' + lap + '</definedNames>' : '') + '<calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>'], ['xl/_rels/workbook.xml.rels', rel(relWb)]);
  var nf = this.nf, kn = Object.keys(nf), bo_ = function (the, ds) { return '<' + the + ' count="' + ds.length + '">' + ds.join('') + '</' + the + '>'; };
  tep.push(['xl/styles.xml', dau + '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' + (kn.length ? bo_('numFmts', kn.map(function (k) { return '<numFmt numFmtId="' + nf[k] + '" formatCode="' + thoat(k) + '"/>'; })) : '') + bo_('fonts', this.font) + bo_('fills', this.nen) + bo_('borders', this.vien) + '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' + bo_('cellXfs', this.xf) + '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>']);
  tep.push(['xl/sharedStrings.xml', dau + '<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" uniqueCount="' + this.chu.size + '">' + [...this.chu.keys()].map(function (s) { return '<si><t xml:space="preserve">' + thoat(s) + '</t></si>'; }).join('') + '</sst>'], ['_rels/.rels', rel([['officeDocument', 'xl/workbook.xml']])]);
  tep.unshift(['[Content_Types].xml', dau + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' + ct.map(function (x) { return '<Override PartName="' + x[0] + '" ContentType="' + x[1] + '"/>'; }).join('') + '</Types>']);
  return goiZip(tep);
};
var BANG_CRC = null;
function crc32(u) { var i, j, n, c = -1; if (!BANG_CRC) { BANG_CRC = new Int32Array(256); for (i = 0; i < 256; i++) { n = i; for (j = 0; j < 8; j++) n = n & 1 ? n >>> 1 ^ 0xEDB88320 : n >>> 1; BANG_CRC[i] = n; } } for (i = 0; i < u.length; i++) c = BANG_CRC[(c ^ u[i]) & 255] ^ c >>> 8; return (c ^ -1) >>> 0; }
async function goiZip(tep) {
  var khuc = [], muc = [], vt = 0, dai = 0, d = new Date(), gio = d.getHours() << 11 | d.getMinutes() << 5, ng = d.getFullYear() - 1980 << 9 | d.getMonth() + 1 << 5 | d.getDate(), te = new TextEncoder();
  for (var i = 0; i < tep.length; i++) {
    var u = te.encode(tep[i][1]), ten = te.encode(tep[i][0]), c = crc32(u), n = new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()); tep[i] = null;
    var a = new DataView(new ArrayBuffer(30)), b = new DataView(new ArrayBuffer(46)); a.setUint32(0, 0x04034b50, true); b.setUint32(0, 0x02014b50, true); b.setUint16(4, 20, true);
    [[a, 4], [b, 6]].forEach(function (x) { var v = x[0], o = x[1]; v.setUint16(o, 20, true); v.setUint16(o + 2, 0x0800, true); v.setUint16(o + 4, 8, true); v.setUint16(o + 6, gio, true); v.setUint16(o + 8, ng, true); v.setUint32(o + 10, c, true); v.setUint32(o + 14, n.length, true); v.setUint32(o + 18, u.length, true); v.setUint16(o + 22, ten.length, true); });
    b.setUint32(42, vt, true); khuc.push(a.buffer, ten, n); muc.push(b.buffer, ten); vt += 30 + ten.length + n.length; dai += 46 + ten.length;
  }
  var e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, tep.length, true); e.setUint16(10, tep.length, true); e.setUint32(12, dai, true); e.setUint32(16, vt, true);
  return new Blob(khuc.concat(muc, [e.buffer]), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

/* ---------- kiểu ô theo mẫu ---------- */
var XANH = '1F4E78', V = 'BFBFBF', NHAT = 'DDEBF7', XAM = 'F2F2F2';
var K = { tua: { sz: 14, b: 1, mau: XANH }, phu: { sz: 9, i: 1, mau: '595959' }, phu10: { i: 1, mau: '595959' }, muc: { b: 1 }, muc11: { sz: 11, b: 1, mau: XANH }, dau: { b: 1, mau: 'FFFFFF', nen: XANH, ngang: 'center', doc: 'center', xuong: 1, vien: V }, ghi: { sz: 9, i: 1 }, ghiX: { sz: 9, i: 1, mau: '595959' } };
var T1 = '#,##0;(#,##0);-', P1 = '0.0%;-0.0%;-', N0 = '#,##0;-#,##0;"-"', N1 = '#,##0.0;-#,##0.0;"-"', NG = 'dd/mm/yyyy', T4 = '#,##0;(#,##0);"-"', M4 = '#,##0.00;(#,##0.00);"-"';
function o(nf, them_) { var k = { vien: V }; if (nf) k.nf = nf; for (var i in them_ || {}) k[i] = them_[i]; return k; }
function lap(x, n) { return Array(n).fill(x); }
function soHoac(s) { return /^[1-9]\d{0,14}$/.test(s) ? +s : s; } // mã toàn số thì ghi dạng số như mẫu
function cong(c, a, b) { return 'SUM(' + c + a + ':' + c + b + ')'; }
function tenTepSach(s) { return s.replace(/đ/g, 'd').replace(/Đ/g, 'D').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w.-]+/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, ''); }

/* ---------- 1. Doanh số theo tháng, ngành hàng, KV con ---------- */
function bcDoanhSo(ds, y) {
  var boNV = (y.boNV || []).filter(function (n) { return ds.some(function (r) { return r.nv === n; }); }).map(function (n) { return [n, tong(ds.filter(function (r) { return r.nv === n; }), dtCua)]; }).sort(function (a, b) { return b[1] - a[1]; }).map(function (x) { return x[0]; }), foc = tong(ds.filter(function (r) { return r.nhom === 'foc'; }), dtCua), coFoc = Math.abs(foc) > .5;
  ds = ds.slice().sort(function (a, b) { return a.nam - b.nam || a.thang - b.thang || (a.kvc < b.kvc ? -1 : a.kvc > b.kvc ? 1 : 0); });
  ds.forEach(function (r) { r.tinh = boNV.indexOf(r.nv) >= 0 || (coFoc && r.nhom === 'foc') ? 0 : 1; });
  var tinh = ds.filter(function (r) { return r.tinh; }), nam = [...new Set(ds.map(function (r) { return r.nam; }))].sort(), n = nam.length, Y = nam[n - 1], cuoi = 0; ds.forEach(function (r) { if (r.nam === Y && r.thang > cuoi) cuoi = r.thang; });
  var dau = 12; ds.forEach(function (r) { if (r.nam === Y && r.thang < dau) dau = r.thang; }); var dayDu = cuoi === 12 && dau === 1, kt = dau === cuoi ? 'T' + cuoi : 'T' + dau + '–T' + cuoi, kv = tenKV(ds), N = ds.length + 1, L = 'DATA!$L$2:$L$' + N, ky = kyCua(ds);
  function vg(c) { return 'DATA!$' + c + '$2:$' + c + '$' + N; }
  function sumifs(dk) { return 'SUMIFS(' + [L].concat(dk.map(function (d) { return vg(d[0]) + ',' + d[1]; })).join(',') + ')'; }
  var giua = [['B', '">=' + dau + '"'], ['B', '"<=' + cuoi + '"']], T = ['K', 1], loaiTru = boNV.length ? 'ĐÃ LOẠI TRỪ doanh số của ' + boNV.length + ' nhân viên (xem mục 2 trang Tổng hợp). ' : '';
  var ghiPhu = 'Đơn vị: VNĐ – Doanh thu trước thuế (đã trừ hàng trả, hủy HĐ). ' + loaiTru + (dayDu ? '' : 'Năm ' + Y + ' tính ' + kt + '.'), s = new So();
  var kyTua = nam.length > 1 ? nam[0] + ' – ' + (dayDu ? Y : 'T' + cuoi + '/' + Y) : dayDu ? 'NĂM ' + Y : kt + '/' + Y, ten = kv || 'TẤT CẢ KHU VỰC', oT = o(T1), oP = o(P1), dam = { b: 1, nen: NHAT }, dT = o(T1, dam), dP = o(P1, dam), dC = o('', dam), xT = o('', { nen: XAM }), xP = o(P1, { nen: XAM });
  /* Tổng hợp */
  var t = s.them('Tổng hợp', { luoi: 1, giu: 'A4', rong: [36].concat(lap(19, n), [22]) }), soSanh = n > 1 ? 1 : 0, cY = cot(n + 1), cT = cot(n), r;
  t.dat(1, 1, 'BÁO CÁO DOANH SỐ ' + ten + ' (' + kyTua + ')', K.tua); t.dat(2, 1, ghiPhu, K.phu); t.dat(4, 1, '1. Doanh số theo tháng' + (boNV.length ? ' (sau loại trừ)' : ''), K.muc);
  t.hang(5, ['Tháng'].concat(nam, soSanh ? [Y + ' vs ' + nam[n - 2]] : []), K.dau);
  var th = gop(tinh, function (x) { return x.nam * 100 + x.thang; }), gt = function (y_, m) { return tong(th.get(y_ * 100 + m) || [], dtCua); }, caNam = nam.map(function (y_) { return tong(tinh.filter(function (x) { return x.nam === y_; }), dtCua); }), luyKe = nam.map(function (y_) { return tong(tinh.filter(function (x) { return x.nam === y_ && x.thang >= dau && x.thang <= cuoi; }), dtCua); });
  for (var m = 1; m <= 12; m++) {
    r = m + 5; t.dat(r, 1, 'T' + m, o('', { ngang: 'center' }));
    nam.forEach(function (y_, i) { t.dat(r, i + 2, { f: sumifs([['A', y_], ['B', m], T]), v: gt(y_, m) }, oT); });
    if (soSanh) { var a = gt(nam[n - 2], m), b = gt(Y, m); t.dat(r, n + 2, { f: 'IF(OR(' + cT + r + '=0,' + cY + r + '=0),"",' + cY + r + '/' + cT + r + '-1)', v: a && b ? b / a - 1 : '' }, oP); }
  }
  t.dat(18, 1, 'Cả năm', dC); nam.forEach(function (y_, i) { t.dat(18, i + 2, { f: cong(cot(i + 2), 6, 17), v: caNam[i] }, dT); }); if (soSanh) t.dat(18, n + 2, '', dC);
  t.dat(19, 1, 'Lũy kế ' + kt, dC); nam.forEach(function (y_, i) { t.dat(19, i + 2, { f: cong(cot(i + 2), 5 + dau, 5 + cuoi), v: luyKe[i] }, dT); });
  if (soSanh) {
    t.dat(19, n + 2, { f: 'IF(' + cT + '19=0,"",' + cY + '19/' + cT + '19-1)', v: luyKe[n - 2] ? luyKe[n - 1] / luyKe[n - 2] - 1 : '' }, dP); t.dat(20, 1, 'Tăng trưởng cả năm so năm trước', xT); t.dat(20, 2, '', xT);
    for (var i = 1; i < n; i++) { var hg = i === n - 1 && !dayDu ? 19 : 18, bb = hg === 19 ? luyKe : caNam; t.dat(20, i + 2, { f: 'IF(' + cot(i + 1) + hg + '=0,"",' + cot(i + 2) + hg + '/' + cot(i + 1) + hg + '-1)', v: bb[i - 1] ? bb[i] / bb[i - 1] - 1 : '' }, xP); }
    t.dat(20, n + 2, dayDu ? '' : Y + ': so cùng kỳ ' + kt, o('', { sz: 9, i: 1, nen: XAM }));
  }
  t.dat(23, 1, boNV.length ? '2. Đối chiếu loại trừ (kiểm tra số liệu)' : '2. Kiểm tra số liệu', K.muc); t.hang(24, ['Khoản mục'].concat(nam), K.dau); r = 25; t.dat(r, 1, 'Tổng doanh số gốc (trong file tải lên)', o());
  var goc = nam.map(function (y_) { return tong(ds.filter(function (x) { return x.nam === y_; }), dtCua); }); nam.forEach(function (y_, i) { t.dat(25, i + 2, { f: sumifs([['A', y_]]), v: goc[i] }, oT); });
  boNV.forEach(function (nv) { r++; t.dat(r, 1, 'Trừ: NV ' + nv, o()); nam.forEach(function (y_, i) { t.dat(r, i + 2, { f: sumifs([['A', y_], ['D', '"' + nv.replace(/"/g, '""') + '"']]), v: tong(ds.filter(function (x) { return x.nam === y_ && x.nv === nv; }), dtCua) }, oT); }); });
  if (coFoc) { r++; t.dat(r, 1, 'Trừ: hàng mẫu FOC' + (boNV.length ? ' (NV còn lại)' : ''), o()); nam.forEach(function (y_, i) { t.dat(r, i + 2, { f: sumifs([['A', y_], ['G', '"*FOC*"']]) + boNV.map(function (nv) { return '-' + sumifs([['A', y_], ['G', '"*FOC*"'], ['D', '"' + nv.replace(/"/g, '""') + '"']]); }).join(''), v: tong(ds.filter(function (x) { return x.nam === y_ && x.nhom === 'foc' && boNV.indexOf(x.nv) < 0; }), dtCua) }, oT); }); }
  var rTru = r, coTru = r > 25; r++; t.dat(r, 1, coTru ? 'Còn lại sau loại trừ' : 'Tổng doanh số trên báo cáo', dC); nam.forEach(function (y_, i) { var c = cot(i + 2); t.dat(r, i + 2, { f: coTru ? c + '25-' + cong(c, 26, rTru) : c + '18', v: caNam[i] }, dT); });
  r++; t.dat(r, 1, 'Kiểm tra (' + (coTru ? '= mục 1' : 'báo cáo trừ file gốc') + ', phải bằng 0)', o('', { sz: 9, i: 1 })); nam.forEach(function (y_, i) { var c = cot(i + 2); t.dat(r, i + 2, { f: 'ROUND(' + c + (r - 1) + '-' + c + (coTru ? 18 : 25) + ',0)', v: coTru ? 0 : Math.round(caNam[i] - goc[i]) }, oT); });
  if (boNV.length) { r++; t.dat(r, 1, 'Tỷ trọng loại trừ / tổng gốc', o('', { sz: 9, i: 1 })); nam.forEach(function (y_, i) { var c = cot(i + 2); t.dat(r, i + 2, { f: 'IF(' + c + '25=0,"",' + cong(c, 26, rTru) + '/' + c + '25)', v: goc[i] ? (goc[i] - caNam[i]) / goc[i] : '' }, oP); }); }
  var doan = ds.filter(function (x) { return x.doan; }).length, gc = ['- Nguồn: file ' + D.ten + ', cột "' + y.tenDT + '", theo ngày ra hóa đơn (' + khoang(ky[0], ky[1]) + ').'];
  if (boNV.length) gc.push('- Loại trừ = bỏ toàn bộ dòng có NV bán hàng là ' + boNV.join(', ') + '.');
  gc.push('- Hóa đơn trả hàng, hủy hóa đơn, đổi hàng đã cộng trừ sẵn (số âm).' + (coFoc ? '' : ' Hóa đơn FOC = 0 đồng.')); if (doan) gc.push('- ' + doan + ' dòng thiếu Ngành hàng trong file: POR xếp vào PORCELAIN, CER xếp vào CERAMIC, còn lại để "(chưa có ngành)".');
  gc.push('- Sheet DATA là dữ liệu gốc đã làm gọn; cột "Tính" = 0 là dòng bị loại. Sửa cột này thì toàn bộ báo cáo tự tính lại.');
  r += 2; t.dat(r, 1, 'Ghi chú:', { sz: 9, b: 1 }); gc.forEach(function (g) { t.dat(++r, 1, g, K.ghi); });
  /* Ngành hàng, KV con: cùng một cách dựng */
  function trangNhom(tenTrang, tua, coMang, cotDL, khoa) {
    var p = s.them(tenTrang, { luoi: 1, giu: coMang ? 'C4' : 'B4', rong: (coMang ? [22, 20] : [24]).concat(lap(16, 14)) }), lech = coMang ? 2 : 1, nh = gop(tinh, khoa), ks = [...nh.keys()];
    var mg = {}; if (coMang) ks.forEach(function (k) { mg[k] = hayNhat(nh.get(k), function (x) { return x.mang; }); });
    var tg = {}; ks.forEach(function (k) { tg[k] = tong(nh.get(k), dtCua); });
    ks.sort(function (a, b) { return coMang ? (mg[a] < mg[b] ? -1 : mg[a] > mg[b] ? 1 : tg[b] - tg[a]) : a < b ? -1 : 1; });
    p.dat(1, 1, tua + (kv ? ' – ' + kv : ''), K.tua); p.dat(2, 1, ghiPhu, K.phu); p.dat(4, 1, '1. Tổng hợp theo năm', K.muc);
    var cs = nam.slice(0, dayDu ? n : n - 1).map(function (y_) { return { ten: y_, dk: [['A', y_]], f: function (x) { return x.nam === y_; } }; }), iC = -1, iN = cs.length - 1;
    if (!dayDu) { if (n > 1) { iC = cs.length; cs.push({ ten: nam[n - 2] + ' (' + kt + ')', dk: [['A', nam[n - 2]]].concat(giua), f: function (x) { return x.nam === nam[n - 2] && x.thang >= dau && x.thang <= cuoi; } }); } iN = cs.length; cs.push({ ten: Y + ' (' + kt + ')', dk: [['A', Y]], f: function (x) { return x.nam === Y; } }); } else if (n > 1) iC = n - 2;
    var tyLe = [['tt', 'Tỷ trọng ' + Y]]; if (iC >= 0) tyLe.push([[iN, iC], Y + ' vs ' + nam[n - 2] + (dayDu ? '' : ' cùng kỳ')]); for (var i = 1; i < (dayDu ? n - 1 : n - 1); i++) tyLe.push([[i, i - 1], nam[i] + ' vs ' + nam[i - 1]]);
    p.hang(5, (coMang ? ['Mảng', 'Ngành hàng'] : ['KV con']).concat(cs.map(function (c) { return c.ten; }), tyLe.map(function (x) { return x[1]; })), K.dau);
    var rT = 6 + ks.length, tc = cs.map(function (c) { return tong(tinh.filter(c.f), dtCua); });
    function tyLeO(r_, gt_, k) { tyLe.forEach(function (x, j) { var c = lech + cs.length + 1 + j, a = cot(lech + 1 + iN); if (x[0] === 'tt') p.dat(r_, c, { f: 'IF($' + a + '$' + rT + '=0,"",' + a + r_ + '/$' + a + '$' + rT + ')', v: tc[iN] ? gt_[iN] / tc[iN] : '' }, k); else { var u = cot(lech + 1 + x[0][0]) + r_, w = cot(lech + 1 + x[0][1]) + r_; p.dat(r_, c, { f: 'IF(' + w + '=0,"",' + u + '/' + w + '-1)', v: gt_[x[0][1]] ? gt_[x[0][0]] / gt_[x[0][1]] - 1 : '' }, k); } }); }
    ks.forEach(function (k, i) { var r_ = 6 + i, v = cs.map(function (c) { return tong(nh.get(k).filter(c.f), dtCua); }); p.hang(r_, coMang ? [mg[k], k] : [k], o()); cs.forEach(function (c, j) { p.dat(r_, lech + 1 + j, { f: sumifs([[cotDL, cot(lech) + r_]].concat(c.dk, [T])), v: v[j] }, oT); }); tyLeO(r_, v, oP); });
    p.hang(rT, coMang ? ['TỔNG CỘNG', ''] : ['TỔNG CỘNG'], dC); cs.forEach(function (c, j) { p.dat(rT, lech + 1 + j, { f: cong(cot(lech + 1 + j), 6, rT - 1), v: tc[j] }, dT); }); tyLeO(rT, tc, dP);
    var q = rT + 3; nam.slice().reverse().forEach(function (y_, stt) {
      var tu = y_ === Y ? dau : 1, den = y_ === Y ? cuoi : 12, ths = []; for (var a = tu; a <= den; a++) ths.push(a);
      p.dat(q, 1, (stt + 2) + '. Theo tháng năm ' + y_ + (y_ === Y && !dayDu ? ' (' + kt + ')' : ''), K.muc); p.hang(q + 1, (coMang ? ['Mảng', 'Ngành hàng'] : ['KV con']).concat(ths.map(function (a) { return 'T' + a; }), [y_ === Y && !dayDu ? 'Lũy kế' : 'Cả năm']), K.dau);
      var c1 = cot(lech + 1), c2 = cot(lech + ths.length), cTong = lech + ths.length + 1, dt = q + 2 + ks.length, cotT = ths.map(function () { return 0; });
      ks.forEach(function (k, i) { var r_ = q + 2 + i, h = 0; p.hang(r_, coMang ? [mg[k], k] : [k], o()); var tm = gop(nh.get(k).filter(function (x) { return x.nam === y_; }), function (x) { return x.thang; }); ths.forEach(function (a, j) { var v = tong(tm.get(a) || [], dtCua); h += v; cotT[j] += v; p.dat(r_, lech + 1 + j, { f: sumifs([[cotDL, cot(lech) + r_], ['A', y_], ['B', a], T]), v: v }, oT); }); p.dat(r_, cTong, { f: 'SUM(' + c1 + r_ + ':' + c2 + r_ + ')', v: h }, o(T1, { b: 1 })); });
      p.hang(dt, coMang ? ['TỔNG CỘNG', ''] : ['TỔNG CỘNG'], dC); cotT.concat([cotT.reduce(function (a, b) { return a + b; }, 0)]).forEach(function (v, j) { var c = cot(lech + 1 + j); p.dat(dt, lech + 1 + j, { f: cong(c, q + 2, dt - 1), v: v }, dT); });
      q = dt + 3;
    });
    return ks.map(function (k) { return [k, tong(nh.get(k).filter(function (x) { return x.nam === Y; }), dtCua)]; }).sort(function (a, b) { return b[1] - a[1]; });
  }
  var nganh = trangNhom('Ngành hàng', 'DOANH SỐ THEO NGÀNH HÀNG', true, 'F', function (x) { return x.nganh; }), kvc = trangNhom('KV con', 'DOANH SỐ THEO KV CON', false, 'C', function (x) { return x.kvc; });
  var dl = s.them('DATA', { luoi: 1, giu: 'A2', loc: 'A1:L' + N, rong: [7, 6, 16, 24, 16, 18, 20, 12, 40, 40, 12, 18] }), kT = { nf: T1 }, dau_ = { b: 1, mau: 'FFFFFF', nen: XANH, ngang: 'center', xuong: 1 };
  dl.hang(1, ['Năm', 'Tháng', 'KV con', 'NV bán hàng', 'Mảng', 'Ngành hàng', 'Loại hóa đơn', 'Số hóa đơn', 'Khách hàng', 'Sản phẩm', 'Tính (1=có, 0=loại)', 'Doanh thu trước thuế'], dau_);
  ds.forEach(function (x, i) { dl.hang(i + 2, [x.nam, x.thang, x.kvc, x.nv, x.mang, x.nganh, x.loai, soHoac(x.so), x.tenKH, x.tenSP, x.tinh, x.dt], [null, null, null, null, null, null, null, null, null, null, null, kT]); });
  var chu = ['Doanh số ' + (dayDu ? 'năm ' + Y : kt + '/' + Y) + ': ' + nghin(caNam[n - 1]) + ' đ (' + tienChu(caNam[n - 1]) + ')' + (soSanh && luyKe[n - 2] ? ', ' + tangGiam(luyKe[n - 1], luyKe[n - 2]) + ' so với cùng kỳ ' + nam[n - 2] : '')];
  if (n > 1) chu.push('Các năm trước: ' + nam.slice(0, -1).map(function (y_, i) { return y_ + ' ' + tienChu(caNam[i]); }).join(', '));
  var thY = []; for (m = dau; m <= cuoi; m++) thY.push([m, gt(Y, m)]); thY.sort(function (a, b) { return b[1] - a[1]; }); if (thY.length > 1) chu.push('Tháng cao nhất: T' + thY[0][0] + ' (' + tienChu(thY[0][1]) + '), thấp nhất: T' + thY[thY.length - 1][0] + ' (' + tienChu(thY[thY.length - 1][1]) + ')');
  chu.push('Ngành lớn nhất: ' + nganh.slice(0, 3).map(function (x) { return x[0] + ' ' + tienChu(x[1]) + (caNam[n - 1] ? ' (' + phan(x[1] / caNam[n - 1]) + ')' : ''); }).join(', ')); chu.push('KV con lớn nhất: ' + kvc.slice(0, 3).map(function (x) { return x[0] + ' ' + tienChu(x[1]); }).join(', ')); if (boNV.length) chu.push('Đã loại trừ: ' + boNV.join(', '));
  return { so: s, tua: 'Báo cáo doanh số ' + ten, tep: 'Bao_cao_doanh_so_' + ten + '_' + (n > 1 ? nam[0] + '-' : '') + Y, chu: chu, lech: Math.round(goc.reduce(function (a, b) { return a + b; }, 0) - tong(ds, dtCua)) };
}

/* ---------- 2. Mã gạch bán chạy ---------- */
var DAM2 = '1F3A5C', V2 = 'D9D9D9', NEN2 = 'E6F1FB', BON_CO = ['800x800', '400x800', '600x600', '300x600'];
function nhanCo(kt) { return kt.split('x').map(function (x) { return +x / 10; }).join('x'); }
function bcBanChay(ds, y) {
  var gach = ds.filter(function (r) { return r.kt && /^(POR|CER)$/.test(r.sp.loaiG); }); if (!gach.length) gach = ds.filter(function (r) { return r.kt && r.m2; });
  var dungLoai = gach.filter(function (r) { return r.nhom === 'ban' || r.nhom === 'tra'; }), ngoai = y.moiCo ? [] : dungLoai.filter(function (r) { return BON_CO.indexOf(r.kt) < 0; }), dg = y.moiCo ? dungLoai : dungLoai.filter(function (r) { return BON_CO.indexOf(r.kt) >= 0; });
  if (!dg.length && dungLoai.length) { dg = dungLoai; ngoai = []; }
  if (!dg.length) throw loi('khong', 'Trong kỳ này mình không thấy dòng bán gạch nào (tên sản phẩm dạng "POR 800x800, mã, AA" và có số m²).');
  if (!tong(dg, function (r) { return Math.abs(r.m2); })) throw loi('m2', 'File này không có cột số lượng m² nên mình chưa xếp hạng mã bán chạy được.');
  var ky = kyCua(dg), a = tach(ky[0]), b = tach(ky[1]), motNam = a.y === b.y, N = y.nam || b.y, s = new So(), dv = function (r) { return motNam ? r.thang : r.nam * 100 + r.thang; };
  var tuKy = motNam ? hai(a.d) + '/' + hai(a.m) + '–' + vietNgay(ky[1]) : khoang(ky[0], ky[1]), tua = motNam ? 'NĂM ' + N : 'TỪ ' + khoang(ky[0], ky[1]), oo = function (nf, th) { var k = { vien: V2 }; if (nf) k.nf = nf; for (var i in th || {}) k[i] = th[i]; return k; }, dau = { b: 1, mau: 'FFFFFF', nen: DAM2, ngang: 'center', doc: 'center', xuong: 1, vien: V2 };
  var gd = {}; gop(dg, function (r) { return [nhanCo(r.kt), r.sp.ma, r.sp.loaiG, r.maSP, r.tenSP, dv(r)].join('\u0001'); }).forEach(function (x, k) { gd[k] = [tong(x.filter(function (r) { return r.nhom === 'ban'; }), m2Cua), tong(x.filter(function (r) { return r.nhom !== 'ban'; }), m2Cua), tong(x, dtCua)]; });
  var hangDL = Object.keys(gd).sort().map(function (k) { return k.split('\u0001').concat(gd[k]); }), nD = hangDL.length + 1, soCo = [...gop(dg, function (r) { return nhanCo(r.kt); })].map(function (x) { return { co: x[0], ds: x[1], m2: tong(x[1], m2Cua) }; }).sort(function (p, q) { return q.m2 - p.m2; }), th = s.them('Tổng hợp', { rong: [11.7, 25.7, 11.7, 25.7, 12.7, 25.7, 25.7, 25.7, 12.7] });
  soCo = soCo.filter(function (c) { return c.m2 > 0; }).slice(0, 12); var thuTu = BON_CO.map(nhanCo), theoCo = soCo.slice().sort(function (p, q_) { return (thuTu.indexOf(p.co) + 99) % 99 - (thuTu.indexOf(q_.co) + 99) % 99 || q_.m2 - p.m2; }); // trang và bảng top 10 xếp theo thứ tự mẫu, bảng tổng xếp theo m²
  // Quý: trong một năm luôn đủ 4 cột như mẫu; nhiều năm thì theo quý thật
  var quy = [], q0 = motNam ? N * 4 : a.y * 4 + Math.floor((a.m - 1) / 3), q1 = motNam ? N * 4 + 3 : b.y * 4 + Math.floor((b.m - 1) / 3), qc = b.y * 4 + Math.floor((b.m - 1) / 3), hetQuy = b.m % 3 === 0 && tach(ky[1] + 1).m !== b.m;
  for (var q = q0; q <= q1; q++) { var qy = Math.floor(q / 4), qn = q % 4, g = motNam ? 0 : qy * 100; quy.push({ ten: 'Quý ' + (qn + 1) + (motNam ? '' : '/' + qy) + (q === qc && !hetQuy ? ' đến ' + hai(b.d) + '/' + hai(b.m) : '') + ' (m²)', tu: g + qn * 3 + 1, den: g + qn * 3 + 3 }); }
  var vg = function (c) { return 'DATA!$' + c + '$2:$' + c + '$' + nD; };
  theoCo.forEach(function (c) {
    var t = s.them(c.co, { lap: '$34:$34', rong: [7.7, 27.7, 7.7, 13.7, 12.7, 10.7, 10.7, 15.7, 12.7].concat(lap(12.7, quy.length)) }), R1 = 35, ma = [...gop(c.ds, function (r) { return r.sp.ma + '\u0001' + r.sp.loaiG; })].map(function (x) { return { ma: x[0].split('\u0001')[0], loai: x[0].split('\u0001')[1], ds: x[1], m2: tong(x[1], m2Cua), dt: tong(x[1], dtCua) }; }).sort(function (p, q_) { return q_.m2 - p.m2 || q_.dt - p.dt; }), R2 = R1 + ma.length - 1, RT = R2 + 1, luy = 0;
    c.ma = ma; c.rt = RT; c.dt = tong(c.ds, dtCua); c.m2 = tong(c.ds, m2Cua);
    t.dat(1, 1, 'GẠCH ' + c.co + ' – XẾP HẠNG MÃ BÁN CHẠY ' + tua, { sz: 16, b: 1, mau: DAM2 }); t.cao[1] = 20.25; t.dat(2, 1, 'Hóa đơn ' + tuKy + '. Xếp theo m² bán thuần (bán − trả − hủy − đổi), không gồm FOC. Tô nền: 10 mã đầu.', { mau: '595959' });
    t.hang(34, ['Hạng', 'Mã gạch', 'Loại', 'Mã SP chính (SAP)', 'm² bán thuần', '% trong size', '% lũy kế', 'Doanh thu trước thuế (triệu đ)', 'Giá BQ (đ/m²)'].concat(quy.map(function (x) { return x.ten; })), dau); t.cao[34] = 42;
    ma.forEach(function (x, i) {
      var r = R1 + i, nen = i < 10 ? { nen: NEN2 } : {}, giua = oo('', Object.assign({ ngang: 'center' }, nen)), sN = oo('#,##0;\\-#,##0;\\-', nen), sP = oo('0.0%', nen), dk = vg('A') + ',"' + c.co + '",' + vg('B') + ',$B' + r + ',' + vg('C') + ',$C' + r; luy += x.m2 / c.m2; x.r = r;
      t.hang(r, [i + 1, x.ma, x.loai, soHoac([...gop(x.ds, function (z) { return z.maSP; })].map(function (z) { return [z[0], tong(z[1], m2Cua)]; }).sort(function (p, q_) { return q_[1] - p[1]; })[0][0]), { f: 'SUMIFS(' + vg('I') + ',' + dk + ')', v: x.m2 }, { f: 'E' + r + '/E$' + RT, v: x.m2 / c.m2 }, { f: 'SUM(F$' + R1 + ':F' + r + ')', v: luy }, { f: 'SUMIFS(' + vg('J') + ',' + dk + ')/1000000', v: x.dt / 1e6 }, { f: 'IF(E' + r + '>0,H' + r + '*1000000/E' + r + ',"")', v: x.m2 > 0 ? x.dt / x.m2 : '' }], [giua, oo('', Object.assign({ ngang: 'left' }, nen)), giua, giua, sN, sP, sP, sN, sN]);
      quy.forEach(function (u, j) { t.dat(r, 10 + j, { f: 'SUMIFS(' + vg('I') + ',' + dk + ',' + vg('F') + ',">=' + u.tu + '",' + vg('F') + ',"<=' + u.den + '")', v: tong(x.ds.filter(function (z) { return dv(z) >= u.tu && dv(z) <= u.den; }), m2Cua) }, sN); });
    });
    var td = { b: 1, nen: NEN2 }, tN = oo('#,##0;\\-#,##0;\\-', td); t.hang(RT, ['', 'TỔNG CỘNG', '', '', { f: cong('E', R1, R2), v: c.m2 }, { f: cong('F', R1, R2), v: 1 }, '', { f: cong('H', R1, R2), v: c.dt / 1e6 }, { f: 'H' + RT + '*1000000/E' + RT, v: c.dt / c.m2 }], [tN, tN, tN, tN, tN, oo('0.0%', td), tN, tN, tN]);
    quy.forEach(function (u, j) { t.dat(RT, 10 + j, { f: cong(cot(10 + j), R1, R2), v: tong(c.ds.filter(function (z) { return dv(z) >= u.tu && dv(z) <= u.den; }), m2Cua) }, tN); });
    var hd = ma.slice(0, 20).filter(function (x) { return x.m2 > 0; }); t.bd.push({ ten: 'Top ' + hd.length + ' mã gạch ' + c.co + ' (m² bán thuần)', trang: c.co, nhan: 'B', tri: 'E', r1: R1, r2: R1 + hd.length - 1, nhanV: hd.map(function (x) { return x.ma; }), triV: hd.map(function (x) { return x.m2; }), vi: [0, 63500, 2, Math.min(12, 8 + quy.length), 850900, 32] });
  });
  /* Tổng hợp */
  var n = soCo.length, r, tm = tong(dg.filter(function (x) { return soCo.some(function (c) { return c.co === nhanCo(x.kt); }); }), m2Cua), td = tong(soCo, function (c) { return c.dt; }), q = function (c) { return "'" + c.co + "'!"; }, oG = oo('', { ngang: 'center' }), oL = oo('', { ngang: 'left' }), oN = oo('#,##0'), oPh = oo('0.0%');
  th.dat(1, 1, 'BÁO CÁO MÃ GẠCH BÁN CHẠY ' + tua, { sz: 18, b: 1, mau: DAM2 }); th.cao[1] = 23.25; th.dat(2, 1, 'Kích thước ' + theoCo.map(function (c) { return c.co; }).join(', ') + '. Hóa đơn ' + tuKy + ', ' + (tenKV(ds) || 'toàn bộ khu vực') + ' trong file "' + D.ten.replace(/\.xlsx$/i, '') + '".', { mau: '595959' });
  th.hang(4, ['Kích thước', 'm² bán thuần', '% m²', 'Doanh thu trước thuế (triệu đ)', 'Giá BQ (đ/m²)', 'Số mã', 'Mã bán chạy nhất', 'm² mã số 1', '% top 10 trong size'], dau); th.cao[4] = 42; var RT = 5 + n;
  soCo.forEach(function (c, i) { r = 5 + i; var c10 = 34 + Math.min(10, c.ma.length); th.hang(r, [c.co, { f: q(c) + 'E' + c.rt, v: c.m2 }, { f: 'B' + r + '/B$' + RT, v: c.m2 / tm }, { f: q(c) + 'H' + c.rt, v: c.dt / 1e6 }, { f: 'D' + r + '*1000000/B' + r, v: c.dt / c.m2 }, { f: 'COUNTA(' + q(c) + 'B35:B' + (c.rt - 1) + ')', v: c.ma.length }, { f: q(c) + 'B35', v: c.ma[0].ma }, { f: q(c) + 'E35', v: c.ma[0].m2 }, { f: q(c) + 'G' + c10, v: tong(c.ma.slice(0, 10), m2Cua) / c.m2 }], [oG, oN, oPh, oN, oN, oN, oL, oN, oPh]); });
  var dD = { b: 1, nen: NEN2 }, dN = oo('#,##0', dD), soMa = soCo.reduce(function (x, c) { return x + c.ma.length; }, 0); th.hang(RT, ['TỔNG', { f: cong('B', 5, RT - 1), v: tm }, { f: cong('C', 5, RT - 1), v: 1 }, { f: cong('D', 5, RT - 1), v: td / 1e6 }, { f: 'D' + RT + '*1000000/B' + RT, v: td / tm }, { f: cong('F', 5, RT - 1), v: soMa }, '', '', ''], [oo('', Object.assign({ ngang: 'center' }, dD)), dN, oo('0.0%', dD), dN, dN, dN, dN, dN, dN]);
  r = RT + 2; var bon = theoCo.slice(0, 4), hd = ['Hạng'], muc = { sz: 12, b: 1 };
  th.dat(r, 1, 'Top 10 mã mỗi kích thước (m² bán thuần)', muc); th.cao[r] = 15.75; bon.forEach(function (c) { hd.push('Mã ' + c.co, 'm²'); }); th.hang(r + 1, hd, dau); th.cao[r + 1] = 20.1;
  for (var i = 0; i < 10; i++) { th.dat(r + 2 + i, 1, i + 1, oG); bon.forEach(function (c, j) { var x = c.ma[i]; th.dat(r + 2 + i, 2 + j * 2, x ? { f: q(c) + 'B' + x.r, v: x.ma } : '', oL); th.dat(r + 2 + i, 3 + j * 2, x ? { f: q(c) + 'E' + x.r, v: x.m2 } : '', oN); }); }
  var rb = r + 12, r15 = rb + 28, chung = []; soCo.forEach(function (c) { c.ma.forEach(function (x) { if (x.m2 > 0) chung.push([c, x]); }); }); chung.sort(function (p, q_) { return q_[1].m2 - p[1].m2; }); chung = chung.slice(0, 15);
  th.dat(r15, 1, 'Top ' + chung.length + ' mã chung cả ' + n + ' kích thước', muc); th.hang(r15 + 1, ['Hạng', 'Mã gạch', 'Kích thước', 'm² bán thuần'], dau); th.cao[r15 + 1] = 20.1; chung.forEach(function (x, i_) { th.hang(r15 + 2 + i_, [i_ + 1, { f: q(x[0]) + 'B' + x[1].r, v: x[1].ma }, x[0].co, { f: q(x[0]) + 'E' + x[1].r, v: x[1].m2 }], [oG, oL, oG, oN]); });
  th.bd.push({ ten: 'm² bán thuần theo kích thước', trang: 'Tổng hợp', nhan: 'A', tri: 'B', r1: 5, r2: RT - 1, nhanV: soCo.map(function (c) { return c.co; }), triV: soCo.map(function (c) { return c.m2; }), vi: [0, 63500, rb, 3, 977900, rb + 25] }, { ten: 'Top ' + chung.length + ' mã bán chạy nhất, chung ' + n + ' kích thước (m² bán thuần)', trang: 'Tổng hợp', nhan: 'B', tri: 'D', r1: r15 + 2, r2: r15 + 1 + chung.length, nhanV: chung.map(function (x) { return x[1].ma; }), triV: chung.map(function (x) { return x[1].m2; }), vi: [3, 1104900, rb, 9, 0, rb + 25] });
  r = r15 + 3 + chung.length; var noiBo = tong(dg.filter(function (x) { return /noi bo/.test(bo(x.kv)); }), m2Cua), cach = ['• m² bán thuần = Hóa đơn bán hàng + trả hàng + hủy + đổi hàng (các dòng trả/hủy đã mang dấu âm trong SAP), theo ngày ra hóa đơn.', '• Không tính hóa đơn FOC (hàng mẫu/tặng, doanh thu 0đ) và hóa đơn điều chỉnh tăng/giảm.', '• Gộp mọi phẩm cấp (AA, A, C) và đuôi -H+ của cùng một mã; POR và CER tách riêng.', '• Doanh thu = cột "' + y.tenDT + '".' + (noiBo ? ' Có gồm khu vực "Nội Bộ" (' + nghin(noiBo) + ' m², ' + phan(noiBo / tm) + ').' : ''), '• Thứ hạng đã sắp sẵn lúc lập báo cáo; nếu sửa sheet DATA thì cần sắp xếp lại.'];
  var mN = tong(ngoai, m2Cua); if (mN) cach.push('• Chưa gồm các kích thước khác: ' + nghin(mN) + ' m² (' + [...gop(ngoai, function (x) { return nhanCo(x.kt); })].map(function (x) { return [x[0], tong(x[1], m2Cua)]; }).sort(function (p, q_) { return q_[1] - p[1]; }).slice(0, 4).map(function (x) { return x[0]; }).join(', ') + '…).');
  th.dat(r, 1, 'Cách tính', { b: 1 }); cach.forEach(function (x) { th.dat(++r, 1, x, {}); });
  var dl = s.them('DATA', { giu: 'A2', loc: 'A1:J' + nD, rong: [11.7, 27.7, 7.7, 12.7, 48.7, 8.7, 13.7, 14.7, 14.7, 20.7] }), m = { nf: '#,##0.00;\\-#,##0.00;\\-' }, k = [null, null, null, null, null, null, m, m, m, { nf: '#,##0;\\-#,##0;\\-' }]; dl.hang(1, ['Kích thước', 'Mã gạch', 'Loại', 'Mã SP (SAP)', 'Tên sản phẩm', 'Tháng', 'm² bán', 'm² trả/hủy/đổi', 'm² bán thuần', 'Doanh thu trước thuế (đ)'], { b: 1, mau: 'FFFFFF', nen: DAM2, ngang: 'center' });
  hangDL.forEach(function (x, i_) { dl.hang(i_ + 2, [x[0], x[1], x[2], soHoac(x[3]), x[4], +x[5], x[6], x[7], { f: 'G' + (i_ + 2) + '+H' + (i_ + 2), v: Math.round((x[6] + x[7]) * 1e6) / 1e6 }, x[8]], k); });
  var chu = ['Kỳ ' + khoang(ky[0], ky[1]) + ': bán thuần ' + nghin(tm) + ' m², doanh thu ' + tienChu(td) + ', giá bình quân ' + nghin(td / tm) + ' đ/m²', 'Bán chạy nhất: ' + chung.slice(0, 5).map(function (x, i_) { return (i_ + 1) + '. ' + x[1].ma + ' ' + nghin(x[1].m2) + ' m²'; }).join('; ')];
  soCo.slice(0, 6).forEach(function (c) { chu.push('Cỡ ' + c.co + ': ' + nghin(c.m2) + ' m² (' + phan(c.m2 / tm) + '), đứng đầu ' + c.ma[0].ma); }); if (mN) chu.push('Chưa gồm các cỡ khác: ' + nghin(mN) + ' m². Muốn xếp hạng hết thì bấm "Mã bán chạy, đủ mọi cỡ"');
  return { so: s, tua: 'Báo cáo mã gạch bán chạy ' + (motNam ? N : tuKy), tep: 'Bao_cao_ma_gach_ban_chay_' + (motNam ? N : a.y + '-' + b.y), chu: chu, lech: Math.round(tong(hangDL.filter(function (x) { return soCo.some(function (c) { return c.co === x[0]; }); }), function (x) { return x[8]; }) - td) };
}

/* ---------- 3. Khách hàng và mã hàng, có danh sách giá thì phân loại đúng / ngoài thông báo ---------- */
// Giá trên hóa đơn (sau thuế, mỗi thùng) khớp giá thông báo khi chênh tối đa 500 đ/m², hoặc cao hơn 2.400–4.400 đ/m² là có phí giao. Vét lô giảm thêm 5% hoặc 10%.
function mucGia(gia, m2Thung, x) {
  var tot = null; if (!(m2Thung > 0)) return null;
  [[x.gia1, 1], [x.gia2, 2]].forEach(function (g) { if (g[0]) [0, .05, .1].forEach(function (v) { var d = (gia - g[0] * (1 - v)) / m2Thung, kho = Math.abs(d) <= 500 ? 0 : d >= 2400 && d <= 4400 ? 1 : -1; if (kho < 0) return; var hang = kho * 10 + (v ? 1 : 0) + v; if (!tot || hang < tot.hang) tot = { hang: hang, bac: g[1], ten: (g[1] === 1 ? 'Giá từ 1 thùng' : 'Giá từ 200 thùng') + (v ? ' - vét lô -' + v * 100 + '%' : '') + (kho ? ' + phí giao' : '') }; }); });
  return tot;
}
function bcKhach(ds, y) {
  var tb = y.theoTB && DM && DM.coGia ? DM : null, foc = ds.filter(function (r) { return r.nhom === 'foc'; }).length, gocDS = ds, ky = kyCua(ds), kv = tenKV(ds); ds = ds.filter(function (r) { return r.nhom !== 'foc'; });
  var gia = {}; if (tb) { tb.ds.forEach(function (x) { gia[x.ma] = x; }); ds = ds.filter(function (r) { return gia[r.maSP]; }); if (!ds.length) throw loi('khong', 'Mình dò theo mã SAP nhưng không có hóa đơn nào trùng mã trong danh sách "' + tb.ten + '". Bạn xem lại danh sách hoặc kỳ báo cáo nha.'); }
  if (!ds.length) throw loi('khong', 'Kỳ này không có hóa đơn bán hàng nào.');
  ds = ds.slice().sort(function (a, b) { return a.ngay - b.ngay; }); var thue = function (r) { return y.thue && r.ngay >= y.thue.tu ? y.thue.moi : y.thue ? y.thue.cu : 8; }, coSau = ds.some(function (r) { return r.dts != null; });
  ds.forEach(function (r) {
    r.th = r.dvt === 'TH' ? r.sl : 0; r.le = r.dvt === 'VIE' ? r.sl : 0; r.quy = r.th + (r.vt ? r.le / r.vt : 0); r.sau = r.dts != null ? r.dts : Math.round(r.dt * (1 + thue(r) / 100)); r.pl = r.kenh; r.muc = null;
    if (tb) { r.muc = r.quy && r.kenh !== '(trống)' && !/dai ly/.test(bo(r.kenh)) ? null : r.quy ? mucGia(r.sau / r.quy, r.m2 / r.quy, gia[r.maSP]) : null; r.pl = r.muc ? 'Đúng CT' : r.kenh === '(trống)' || /dai ly/.test(bo(r.kenh)) ? 'Khác giá' : 'Khác kênh'; }
  });
  var nhieu = function (a) { return tb ? tong(a, lay[2]) + tong(a, m2Cua) / 1e6 : tong(a, dtCua); }; // theo thông báo thì xếp theo số thùng, bằng nhau thì theo m²
  var trong = function (r) { return !tb || r.pl === 'Đúng CT'; }, D1 = 5, D2 = 4 + ds.length, CT = "'Chi tiết hóa đơn'!", vg = function (c) { return CT + '$' + c + '$' + D1 + ':$' + c + '$' + D2; }, s = new So(), so5 = ['L', 'M', 'N', 'O', 'P'], lay = [function (r) { return r.th; }, function (r) { return r.le; }, function (r) { return r.quy; }, m2Cua, dtCua], nf5 = [N0, N0, N1, N1, N0];
  function kO(nf, them_) { return o(nf, Object.assign({ doc: 'center' }, them_)); }
  function k5(them_) { return nf5.map(function (f) { return kO(f, them_); }); }
  function so_(c, dk, a, f, tinh) { return { f: tinh === false ? null : 'SUMIFS(' + vg(c) + dk.map(function (d) { return ',' + vg(d[0]) + ',' + d[1]; }).join('') + ')', v: tong(a, f) }; }
  function nam5(dk, a) { return so5.map(function (c, i) { return so_(c, dk, a, lay[i]); }); }
  var dungCT = tb ? [['U', '"Đúng CT"']] : [], tenTB = tb ? (tb.tb || tb.ten.replace(/\.xlsx$/i, '')) : '', phu = (tb ? 'Theo ' + tenTB + ' | ' : '') + 'Ngày hóa đơn ' + khoang(ky[0], ky[1]) + (kv ? ' | ' + (/^KV\d+$/.test(kv) ? 'Khu vực ' + kv.slice(2) : kv) : ''), cao = 44, dT = { b: 1, nen: NHAT }, dX = { b: 1, nen: XAM }, bay = ['Thùng chẵn', 'Viên lẻ', 'Tổng quy ra thùng', 'M2', 'Doanh thu trước thuế (đ)'], ngoaiD = tb ? ['Thùng chẵn bán NGOÀI chương trình', 'Viên lẻ bán NGOÀI chương trình'] : [], nut = { ngang: 'left' };
  var t = s.them('Tổng hợp', { lap: '$1:$2', rong: [66, 13, 10, 14, 13, 20] }), r = 5; t.dat(1, 1, tb ? 'BÁO CÁO ' + (kv ? kv + ' - ' : '') + 'SỐ THÙNG BÁN THEO ' + tenTB.toUpperCase() : 'BÁO CÁO ' + (kv ? kv + ' - ' : '') + 'BÁN HÀNG THEO KHÁCH HÀNG VÀ MÃ HÀNG', K.tua); t.dat(2, 1, phu, K.phu10); t.hang(4, ['Nội dung'].concat(bay), K.dau); t.cao[4] = cao;
  function hang(ten, dk, a, k) { t.dat(r, 1, ten, kO('', Object.assign({ ngang: 'left' }, k))); t.hang(r, nam5(dk, a), k5(k), 2); r++; }
  var loc = function (p) { return ds.filter(function (x) { return x.pl === p; }); };
  if (tb) { hang('BÁN ĐÚNG CHƯƠNG TRÌNH (Đại lý, đúng giá thông báo)', dungCT, loc('Đúng CT'), dT); hang('Ngoài chương trình: Đại lý mua mã trong thông báo nhưng khác giá thông báo', [['U', '"Khác giá"']], loc('Khác giá')); hang('Ngoài chương trình: Showroom và bán trực tiếp', [['U', '"Khác kênh"']], loc('Khác kênh')); }
  else [...gop(ds, function (x) { return x.kenh; })].sort(function (a, b) { return tong(b[1], dtCua) - tong(a[1], dtCua); }).forEach(function (x) { hang('Kênh ' + x[0], [['E', '"' + x[0] + '"']], x[1]); });
  var rT = r; t.dat(r, 1, tb ? 'Tổng tất cả hóa đơn bán các mã trong thông báo' : 'Tổng tất cả hóa đơn', kO('', Object.assign({ ngang: 'left' }, dX))); t.hang(r, so5.map(function (c, i) { return { f: cong(cot(i + 2), 5, rT - 1), v: tong(ds, lay[i]) }; }), k5(dX), 2); r += 2;
  function khoi(ten, nhom) { t.hang(r, [ten].concat(bay), K.dau); t.cao[r] = 30; r++; nhom.forEach(function (x) { hang(x[0], x[1], x[2]); }); r++; }
  var trg = ds.filter(trong), nvs = [...gop(trg, function (x) { return x.nv; })].sort(function (a, b) { return nhieu(b[1]) - nhieu(a[1]); }); khoi(tb ? 'Đúng chương trình theo nhân viên bán hàng' : 'Theo nhân viên bán hàng', nvs.map(function (x) { return [x[0], [['F', 'A@']].concat(dungCT), x[1]]; }).map(function (x, i) { x[1][0] = ['F', 'A' + (r + 1 + i)]; return x; }));
  if (tb) khoi('Đúng chương trình theo mức giá', [1, 2].map(function (b) { var ten = b === 1 ? 'Giá từ 1 thùng' : 'Giá từ 200 thùng'; return [ten, [['V', '"' + ten + '*"']].concat(dungCT), trg.filter(function (x) { return x.muc && x.muc.bac === b; })]; }));
  var rK = r; t.dat(r, 1, 'Kiểm tra tổng giữa các sheet (phải bằng 0)', { b: 1 }); r += 2; t.dat(r, 1, 'Cách tính', K.muc11);
  /* Chi tiết trước để các trang kia dựa vào; thứ tự trang vẫn như mẫu */
  var khach = [...gop(ds, function (x) { return x.maKH; })].map(function (x) { var a = x[1].filter(trong); return { ma: x[0], ds: x[1], trg: a, ten: x[1][x[1].length - 1].tenKH, kenh: hayNhat(x[1], function (z) { return z.kenh; }), nv: hayNhat(x[1], function (z) { return z.nv; }), q: tong(a, lay[2]), d: tong(a, dtCua) }; }).sort(function (a, b) { return tb ? b.q - a.q || (a.ma < b.ma ? -1 : 1) : b.d - a.d; });
  var capMa = 0; khach.forEach(function (k) { k.ma_ = [...gop(k.ds, function (x) { return x.maSP; })].sort(function (a, b) { return nhieu(b[1].filter(trong)) - nhieu(a[1].filter(trong)) || nhieu(b[1]) - nhieu(a[1]); }); capMa += k.ma_.length; });
  var nhe = capMa * ds.length > 1.2e8, ngoaiDK = [['U', '"<>Đúng CT"']]; // quá nhiều ô dò thì Excel mở rất lâu: trang chi tiết nhất ghi số sẵn
  function ngoai(a, dk) { return tb ? [so_('L', dk.concat(ngoaiDK), a.filter(function (x) { return !trong(x); }), lay[0]), so_('M', dk.concat(ngoaiDK), a.filter(function (x) { return !trong(x); }), lay[1])] : []; }
  var kN = tb ? [N0, N0] : [];
  var kh = s.them('Theo khách hàng', { giu: 'D5', lap: '$4:$4', rong: [6, 10, 56, 11, 24, 10, 8, 11, 10, 16, 14, 14] }); kh.dat(1, 1, tb ? 'SỐ THÙNG BÁN THEO KHÁCH HÀNG' : 'BÁN HÀNG THEO KHÁCH HÀNG', K.tua); kh.dat(2, 1, phu, K.phu10); kh.hang(4, ['STT', 'Mã KH', 'Tên khách hàng', 'Kênh', 'NV bán hàng'].concat(bay, ngoaiD), K.dau); kh.cao[4] = cao;
  khach.forEach(function (k, i) { var r_ = 5 + i, dk = [['C', '$B' + r_]]; kh.hang(r_, [i + 1, soHoac(k.ma), k.ten, k.kenh, k.nv].concat(nam5(dk.concat(dungCT), k.trg), ngoai(k.ds, dk)), [kO(N0), kO('0'), kO('', { ngang: 'left', xuong: 1 }), kO('', nut), kO('', nut)].concat(k5(), kN.map(function (f) { return kO(f); }))); });
  var rKH = 5 + khach.length, tongHang = function (p, r_, c0, a, z, k) { p.hang(r_, ['Tổng cộng'].concat(lap('', c0 - 2)), kO('', Object.assign({ ngang: 'left' }, k))); lay.concat(tb ? lay.slice(0, 2) : []).forEach(function (f, i) { var c = cot(c0 + i), g = i < 5 ? trg : ds.filter(function (x) { return !trong(x); }); p.dat(r_, c0 + i, { f: Array.isArray(a) ? (a.length > 200 ? 'SUMIFS(' + c + '5:' + c + (r_ - 1) + ',C5:C' + (r_ - 1) + ',"Cộng")' : a.map(function (x) { return c + x; }).join('+')) : cong(c, a, z), v: tong(g, f) }, kO(i < 5 ? nf5[i] : N0, k)); }); }; tongHang(kh, rKH, 6, 5, rKH - 1, dT);
  var km = s.them('Khách hàng - Mã hàng', { giu: 'C5', lap: '$4:$4', rong: [10, 52, 11, 24, 11, 10, 8, 11, 10, 16, 14, 14] }), u = 5, moc = []; km.dat(1, 1, tb ? 'SỐ THÙNG BÁN THEO TỪNG KHÁCH HÀNG VÀ MÃ HÀNG' : 'BÁN HÀNG THEO TỪNG KHÁCH HÀNG VÀ MÃ HÀNG', K.tua); km.dat(2, 1, phu + ' | Dòng xanh = cộng khách hàng', K.phu10); km.hang(4, ['Mã KH', 'Tên khách hàng', 'Mã hàng', 'Tên hàng', 'Kích thước'].concat(bay, ngoaiD), K.dau); km.cao[4] = cao;
  var kA = [kO('0'), kO('', nut), kO('0'), kO('', nut), kO('', nut)].concat(k5(), kN.map(function (f) { return kO(f); })), kB = [kO('0', dT), kO('', Object.assign({ ngang: 'left' }, dT)), kO('0', dT), kO('', Object.assign({ ngang: 'left' }, dT)), kO('', dT)].concat(k5(dT), kN.map(function (f) { return kO(f, dT); }));
  khach.forEach(function (k) {
    var n = k.ma_.length, a = u + 1, z = u + n, ng = k.ds.filter(function (x) { return !trong(x); }); moc.push(u); km.hang(u, [soHoac(k.ma), k.ten, 'Cộng', n + ' mã hàng', ''].concat(lay.map(function (f, i) { return { f: cong(cot(6 + i), a, z), v: tong(k.trg, f) }; }), tb ? [{ f: cong('K', a, z), v: tong(ng, lay[0]) }, { f: cong('L', a, z), v: tong(ng, lay[1]) }] : []), kB); u++;
    k.ma_.forEach(function (x) { var dk = [['C', '$A' + u], ['G', '$C' + u]], g = nam5(dk.concat(dungCT), x[1].filter(trong)).concat(ngoai(x[1], dk)); if (nhe) g = g.map(function (z_) { return z_.v; }); km.hang(u, [soHoac(k.ma), k.ten, soHoac(x[0]), x[1][0].sp.maDu, x[1][0].kt].concat(g), kA); u++; });
  }); var rKM = u; tongHang(km, rKM, 6, moc, 0, dX);
  var mh = s.them('Theo mã hàng', { giu: 'D5', lap: '$4:$4', rong: [8, 11, 26].concat(tb ? [13, 13] : [11, 14], [10, 8, 11, 10, 16, 14, 14]) }), theoMa = gop(ds, function (x) { return x.maSP; }), dsMa = (tb ? tb.ds : [...theoMa.keys()].map(function (m) { var x = theoMa.get(m)[0]; return { ma: m, ten: x.sp.maDu, kt: x.kt, nganh: x.nganh }; })).map(function (x) { var a = theoMa.get(x.ma) || []; return { x: x, a: a, trg: a.filter(trong) }; }).sort(function (a, b) { return tb ? nhieu(b.trg) - nhieu(a.trg) || a.x.stt - b.x.stt : nhieu(b.a) - nhieu(a.a); });
  mh.dat(1, 1, tb ? 'SỐ THÙNG BÁN THEO MÃ HÀNG (ĐỦ ' + tb.ds.length + ' MÃ TRONG THÔNG BÁO)' : 'BÁN HÀNG THEO MÃ HÀNG', K.tua); mh.dat(2, 1, phu, K.phu10); mh.hang(4, [tb ? 'STT trong TB' : 'STT', 'Mã hàng', 'Tên hàng'].concat(tb ? ['Giá từ 1 thùng (đ)', 'Giá từ 200 thùng (đ)'] : ['Kích thước', 'Ngành hàng'], bay, ngoaiD), K.dau); mh.cao[4] = cao;
  dsMa.forEach(function (m, i) { var r_ = 5 + i, dk = [['G', '$B' + r_]]; mh.hang(r_, [tb ? m.x.stt : i + 1, soHoac(m.x.ma), m.x.ten].concat(tb ? [m.x.gia1 || '', m.x.gia2 || ''] : [m.x.kt, m.x.nganh], nam5(dk.concat(dungCT), m.trg), ngoai(m.a, dk)), [kO(N0), kO('0'), kO('', nut)].concat(tb ? [kO(N0), kO(N0)] : [kO('', nut), kO('', nut)], k5(), kN.map(function (f) { return kO(f); }))); }); var rMH = 5 + dsMa.length; tongHang(mh, rMH, 6, 5, rMH - 1, dT); mh.o.loc = 'A4:' + (tb ? 'L' : 'J') + (rMH - 1);
  var cuoiC = tb ? 'X' : 'U', ct = s.them('Chi tiết hóa đơn', { giu: 'E5', lap: '$4:$4', loc: 'A4:' + cuoiC + D2, rong: [12, 12, 10, 42, 11, 20, 11, 24, 9, 7, 8, 9, 8, 10, 10, 15, 15, 12].concat(tb ? [12, 12, 13, 40, 28, 20] : [22, 28, 20]) }); ct.dat(1, 1, tb ? 'CHI TIẾT HÓA ĐƠN CÁC MÃ TRONG THÔNG BÁO' : 'CHI TIẾT HÓA ĐƠN', K.tua); ct.dat(2, 1, phu, K.phu10);
  ct.hang(4, ['Ngày hóa đơn', 'Mã hóa đơn', 'Mã KH', 'Tên khách hàng', 'Kênh', 'NV bán hàng', 'Mã hàng', 'Tên hàng', 'Số lượng', 'ĐVT', 'Viên/ thùng', 'Thùng chẵn', 'Viên lẻ', 'Quy ra thùng', 'M2', 'Doanh thu trước thuế', 'Doanh thu sau thuế', 'Giá sau thuế/ thùng'].concat(tb ? ['Giá TB từ 1 thùng', 'Giá TB từ 200 thùng', 'Phân loại', 'Mức giá áp dụng', 'Tên CTKM trên SAP', 'Thanh toán'] : ['Loại hóa đơn', 'Ghi chú, CTKM trên SAP', 'Thanh toán']), K.dau); ct.cao[4] = cao;
  var c0 = kO('0'), cL = kO('', nut), cN = kO(N0), c2 = kO('#,##0.00'), kc = [kO(NG), c0, c0, cL, cL, cL, c0, cL, cN, cL, cN, cN, cN, c2, c2, cN, cN, cN].concat(tb ? [cN, cN, cL, cL, cL, cL] : [cL, cL, cL]);
  ds.forEach(function (x, i) { var q = 5 + i, g = gia[x.maSP]; ct.hang(q, [x.ngay, soHoac(x.so), soHoac(x.maKH), x.tenKH, x.kenh, x.nv, soHoac(x.maSP), x.sp.maDu, x.sl, x.dvt, x.vt || '', { f: 'IF(J' + q + '="TH",I' + q + ',0)', v: x.th }, { f: 'IF(J' + q + '="VIE",I' + q + ',0)', v: x.le }, { f: x.vt ? 'L' + q + '+M' + q + '/K' + q : 'L' + q, v: x.quy }, x.m2, x.dt, x.sau, { f: 'IF(N' + q + '=0,"",Q' + q + '/N' + q + ')', v: x.quy ? x.sau / x.quy : '' }].concat(tb ? [g.gia1 || '', g.gia2 || '', x.pl, x.muc ? x.muc.ten : '', x.gc, x.tt] : [x.loai, x.gc, x.tt]), kc); });
  t.dat(rK, 2, { f: "ROUND(ABS(" + (tb ? 'D5-' : 'D' + rT + '-') + "'Theo khách hàng'!H" + rKH + ')+ABS(' + (tb ? 'D5' : 'D' + rT) + "-'Khách hàng - Mã hàng'!H" + rKM + ')+ABS(' + (tb ? 'D5' : 'D' + rT) + "-'Theo mã hàng'!H" + rMH + ')+ABS(' + (tb ? 'F5' : 'F' + rT) + "-'Theo khách hàng'!J" + rKH + ')+ABS(F' + rT + '-SUM(' + vg('P') + ')),2)', v: 0 }, { b: 1, nf: '0' });
  var ktVT = ds.filter(function (x) { return x.le && !x.vt; }).length, tra = ds.filter(function (x) { return x.nhom === 'tra'; }).length, khacDV = ds.filter(function (x) { return x.dvt !== 'TH' && x.dvt !== 'VIE'; }).length, cach = ['- Nguồn: file ' + D.ten + (tb ? ', đối chiếu theo mã hàng với danh mục ' + tb.ds.length + ' mã trong ' + tb.ten + '.' : '.')];
  if (tb) cach.push('- Đúng chương trình = kênh Đại lý và giá sau thuế/thùng khớp giá thông báo (giá từ 1 thùng hoặc từ 200 thùng), có tính phí giao hàng (chênh 2.400–4.400 đ/m²) và mức giảm vét lô 5% hoặc 10%.', '- Khác giá = kênh Đại lý, giá hóa đơn không khớp giá thông báo. Khác kênh = Showroom và bán trực tiếp.');
  cach.push('- Tổng quy ra thùng = thùng chẵn + viên lẻ chia số viên/thùng của từng kích thước.' + (ktVT ? ' ' + ktVT + ' dòng bán viên lẻ chưa rõ số viên/thùng nên chưa quy ra thùng.' : ''), '- ' + (tra ? tra + ' dòng trả hàng, hủy, đổi hàng đã trừ sẵn (số âm).' : 'Không phát sinh hàng trả, hủy hóa đơn trong kỳ.') + (tb ? '' : ' Không tính ' + foc + ' dòng hàng mẫu/khuyến mãi (FOC).'));
  if (khacDV && !tb) cach.push('- ' + khacDV + ' dòng bán theo đơn vị khác thùng, viên (bao, cái…): có tính doanh thu, không tính vào số thùng.'); if (!coSau) cach.push('- File không có cột doanh thu sau thuế: số sau thuế trong báo cáo = trước thuế cộng thuế GTGT theo ngày hóa đơn.'); if (nhe) cach.push('- Trang "Khách hàng - Mã hàng" ghi số sẵn thay vì công thức để file mở nhanh.');
  cach.forEach(function (x) { r++; t.dat(r, 1, x, { doc: 'top', xuong: 1 }); t.gop.push('A' + r + ':F' + r); t.cao[r] = 28; });
  var chu = ['Kỳ ' + khoang(ky[0], ky[1])], tq = tong(trg, lay[2]);
  if (tb) chu.push('Bán đúng chương trình: ' + nghin(tq, 1) + ' thùng, ' + nghin(tong(trg, m2Cua)) + ' m², ' + tienChu(tong(trg, dtCua)), 'Đại lý mua khác giá: ' + nghin(tong(loc('Khác giá'), lay[2]), 1) + ' thùng. Khác kênh: ' + nghin(tong(loc('Khác kênh'), lay[2]), 1) + ' thùng');
  else chu.push('Tổng: ' + nghin(tong(ds, dtCua)) + ' đ (' + tienChu(tong(ds, dtCua)) + '), ' + nghin(tong(ds, m2Cua)) + ' m², ' + khach.length + ' khách, ' + dsMa.length + ' mã hàng');
  chu.push('Khách mua nhiều nhất: ' + khach.slice(0, 5).map(function (k, i) { return (i + 1) + '. ' + k.ten + ' ' + (tb ? nghin(k.q, 1) + ' thùng' : tienChu(k.d)); }).join('; '), 'Nhân viên: ' + nvs.slice(0, 5).map(function (x) { return x[0] + ' ' + tienChu(tong(x[1], dtCua)); }).join('; '));
  return { so: s, tua: tb ? 'Báo cáo bán theo ' + tenTB : 'Báo cáo theo khách hàng và mã hàng', tep: 'BAO_CAO_' + (kv ? kv + '_' : '') + (tb ? tenTB + '_' : '') + 'theo_khach_hang_va_ma_hang', chu: chu, lech: Math.round(tong(khach, function (k) { return tong(k.ds, dtCua); }) - tong(tb ? gocDS.filter(function (x) { return x.nhom !== 'foc' && gia[x.maSP]; }) : gocDS.filter(function (x) { return x.nhom !== 'foc'; }), dtCua)) };
}

/* ---------- 4. Chương trình bán hàng ---------- */
// Chương trình theo thông báo đại lý mà file bán hàng không ghi tên (Yến 02/01/2027): x = {ten, tb, tu, den, toiThieu, sap: [[mã SAP, tên mã]]} do app gửi vào, không ghi sẵn ở đây.
// Chương trình mà hóa đơn có ghi số thông báo thì x.ghiChu = 1 (x.ct: đúng khóa trong file), lấy theo ghi chú, không xét danh mục hay số thùng.
// Đơn được tính: kênh đại lý (trừ C1), trong thời gian chương trình, cộng các mã trong danh mục đủ số thùng tối thiểu (hoặc file có ghi đúng số thông báo). con: hàng trong danh mục nhưng đơn chưa đủ.
function locCT(goc, x) {
  // Hàng sale: gộp giỏ hàng và Kích cầu, dòng hưởng hai chương trình chỉ tính một lần (Yến 02/01/2027)
  if (x.gop) { var tat = new Set(); x.gop.forEach(function (z) { locCT(goc, z).du.forEach(function (r) { tat.add(r); }); }); return { du: goc.filter(function (r) { return tat.has(r) && r.ngay >= x.tu && r.ngay <= x.den; }), con: [], khoa: function (r) { return r.don || r.so || r.maKH + r.ngay; } }; }
  if (x.ghiChu) { var k1 = bo(x.tb).replace(/ /g, ''), cuaNo = function (r) { return Object.keys(ctDong(r)).some(function (k) { return x.ct ? k === x.ct : k.split('/')[0] === k1; }); }; return { du: goc.filter(function (r) { return r.nhom !== 'foc' && r.ngay >= x.tu && r.ngay <= x.den && cuaNo(r); }), con: [], khoa: function (r) { return r.don || r.so || r.maKH + r.ngay; } }; }
  var s = new Set(x.sap.map(function (a) { return a[0]; })), don = {}, tb = bo(x.tb).replace(/ /g, ''), khoa = function (r) { return r.don || r.so || r.maKH + r.ngay; };
  var d = goc.filter(function (r) { return r.nhom !== 'foc' && r.ngay >= x.tu && r.ngay <= x.den && s.has(r.maSP.replace(/^0+/, '')) && (r.kenh === '(trống)' || /dai ly/.test(bo(r.kenh))) && r.nhomKH !== 'C1'; });
  // File có ghi tên chương trình trên đơn thì theo đúng đơn đó, không suy theo số thùng
  var ten = (x.khoa || []).concat(bo(x.ten)), ghi = goc.filter(function (r) { return r.nhom !== 'foc' && r.ngay >= x.tu && r.ngay <= x.den && Object.keys(ctDong(r)).some(function (k) { return k.indexOf('ld ') === 0 && ten.some(function (t) { return chen(k, t); }); }); });
  if (ghi.length) { var co = new Set(ghi); return { du: ghi, con: d.filter(function (r) { return !co.has(r); }), khoa: khoa, ghi: 1 }; }
  d.forEach(function (r) { don[khoa(r)] = (don[khoa(r)] || 0) + thungCua(r); });
  function du(r) { return !x.toiThieu || don[khoa(r)] >= x.toiThieu - 1e-6 || !!tb && Object.keys(ctDong(r)).some(function (k) { return k.split('/')[0] === tb; }); }
  return { du: d.filter(du), con: d.filter(function (r) { return !du(r); }), khoa: khoa };
}
function thungCua(r) { return r.dvt === 'TH' ? r.sl : r.dvt === 'VIE' && r.vt ? r.sl / r.vt : 0; }
function dmCT(x) { var co = {}; D.ds.forEach(function (r) { var m = r.maSP.replace(/^0+/, ''); if (!co[m]) co[m] = r; }); return { ten: x.tb, ds: x.sap.map(function (a) { var r = co[a[0]]; return { ma: r ? r.maSP : a[0], ten: r ? r.sp.maDu : a[1], kt: r ? r.kt : '' }; }) }; }
function cachTinh(x) { return x.gop ? 'hàng sale gồm giỏ hàng và Kích cầu, dòng hưởng hai chương trình chỉ tính một lần' : x.ghiChu || x.ghi ? 'lấy các dòng hóa đơn SAP có ghi ' + (x.ghi ? '"' + x.ten + '"' : x.tb) : 'file bán hàng không ghi tên chương trình này, nên lấy các đơn đại lý' + (x.toiThieu ? ' từ ' + x.toiThieu + ' thùng' : '') + ' thuộc danh mục ' + x.tb; }
// Nhiều chương trình một lúc ("các chương trình đang triển khai"): mỗi chương trình một dòng
function traNhieuCT(y) {
  var goc = D.ds, kyFile = kyCua(goc), k = (y.kys || [])[0] || null, t = timLoc(goc, y.cau), chu = [], chua = [];
  if (t.thieu.length) return { dau: t.thieu.join('. ') + '.', chu: ['File có số liệu ' + khoang(kyFile[0], kyFile[1])] };
  var ten = t.loc.map(function (z) { return z.ten; }).join(', ') || tenKV(goc), ra = y.nhieu.map(function (x) { var l = locCT(goc, x), d = l.du.filter(function (r) { return trongKy(r, k) && t.loc.every(function (z) { return z.f(r); }); }); return { x: x, d: d, dt: tong(d, dtCua), don: khac(d, l.khoa), kh: khac(d, function (r) { return r.maKH; }) }; });
  ra.forEach(function (z, i) { z.i = i; }); var co = ra.filter(function (z) { return z.d.length; }).sort(function (a, b) { return b.dt - a.dt; });
  co.slice(0, 12).forEach(function (z) { var q = kyCua(z.d); chu.push('• ' + z.x.ten + ': ' + tienChu(z.dt) + ', ' + nghin(z.don) + ' đơn, ' + nghin(z.kh) + ' khách (hóa đơn ' + khoang(q[0], q[1]) + ')'); });
  if (!k) ra.forEach(function (z) { if (!z.d.length && !z.x.ct) chua.push(z.x.ten + (z.x.tu > kyFile[1] ? ' (bắt đầu ' + vietNgay(z.x.tu) + ')' : '')); });
  if (chua.length) chu.push((co.length ? '\n' : '') + 'Chưa có số: ' + chua.join('; '));
  var da = new Set(), trung = 0; co.forEach(function (z) { z.d.forEach(function (r) { if (da.has(r)) trung = 1; da.add(r); }); });
  if (trung) chu.push('\nCó đơn hưởng hai chương trình cùng lúc nên các dòng trên không cộng lại với nhau.');
  chu.push((chu.length ? '\n' : '') + 'Dữ liệu bán hàng có tới ' + vietNgay(kyFile[1]) + '.');
  return { dau: co.length ? 'Doanh số trước thuế theo chương trình' + (ten ? ' của ' + ten : '') + (k ? ', ' + k.ten : '') + ':' : 'Chưa có doanh số chương trình nào' + (ten ? ' của ' + ten : '') + (k ? ', ' + k.ten : '') + '.', chu: chu, chon: co.slice(0, 12).map(function (z) { return z.i; }) };
}
function traCT(y) {
  var x = y.ctR, goc = D.ds, kyFile = kyCua(goc), k = (y.kys || [])[0] || null, t = timLoc(goc, y.cau), l = locCT(goc, x), het = Math.min(x.den, kyFile[1], k ? k.den : 1e9), dau = Math.max(x.tu, k ? k.tu : 0);
  x.ghi = l.ghi;
  if (t.thieu.length) return { dau: t.thieu.join('. ') + '.', chu: ['File có số liệu ' + khoang(kyFile[0], kyFile[1])] };
  if (dau > het) return { dau: 'Chương trình ' + x.ten + ' chạy ' + khoang(x.tu, x.den) + ', dữ liệu bán hàng có tới ' + vietNgay(kyFile[1]) + ' nên chưa có số cho kỳ này.', chu: [] };
  function loc(ds) { return ds.filter(function (r) { return trongKy(r, k) && t.loc.every(function (z) { return z.f(r); }); }); }
  var d = loc(l.du), con = loc(l.con), ten = t.loc.map(function (z) { return z.ten; }).join(', ') || tenKV(goc), cua = (ten ? ' của ' + ten : '') + ' từ ' + vietNgay(dau) + ' đến ' + vietNgay(het), chu = [], T_ = tong(d, dtCua);
  function bang(tua, f, tenF, n) { var b = [...gop(d, f)].map(function (z) { return [tenF(z[1][z[1].length - 1]), tong(z[1], dtCua), tong(z[1], thungCua)]; }).sort(function (a, b_) { return b_[1] - a[1]; }); chu.push('\n' + tua + ':'); b.slice(0, n).forEach(function (z) { chu.push('• ' + z[0] + ': ' + (z[2] ? nghin(z[2], 1) + ' thùng, ' : '') + tienChu(z[1])); }); if (b.length > n) chu.push('… còn ' + (b.length - n) + ' nữa, có đủ trong Excel'); }
  if (d.length) {
    chu.push(nghin(khac(d, l.khoa)) + ' đơn, ' + nghin(khac(d, function (r) { return r.maKH; })) + ' khách' + (tong(d, thungCua) ? ', ' + nghin(tong(d, thungCua), 1) + ' thùng' : '') + (tong(d, m2Cua) ? ' (' + nghin(tong(d, m2Cua), 2) + ' m²)' : ''));
    if (D.c.dts != null) chu.push('Sau thuế: ' + nghin(tong(d, function (r) { return r.dts; })) + ' đ');
    if (x.gop) {
      var ca = tong(loc(goc).filter(function (r) { return r.nhom !== 'foc' && r.ngay >= dau && r.ngay <= het; }), dtCua); if (ca > T_) chu.push('Chiếm ' + phan(T_ / ca) + ' doanh số ' + tienChu(ca) + ' cùng kỳ này');
      var co = new Set(d), tung = x.gop.map(function (z) { return [z.ten, tong(locCT(goc, z).du.filter(function (r) { return co.has(r); }), dtCua)]; }).filter(function (z) { return z[1]; }).sort(function (a, b) { return b[1] - a[1]; }); chu.push('\nTheo chương trình:'); tung.slice(0, 8).forEach(function (z) { chu.push('• ' + z[0] + ': ' + tienChu(z[1])); }); if (tung.length > 8) chu.push('… còn ' + (tung.length - 8) + ' chương trình nữa');
      var oKy = new Set(loc(goc).filter(function (r) { return r.ngay >= dau && r.ngay <= het; })), kem = [], ngoai = [];
      (x.khac || []).forEach(function (z) { var h = locCT(goc, z).du.filter(function (r) { return oKy.has(r); }), a = tong(h.filter(function (r) { return co.has(r); }), dtCua), b = tong(h.filter(function (r) { return !co.has(r); }), dtCua); if (a) kem.push(z.ten + ' ' + tienChu(a)); if (b) ngoai.push(z.ten + ' ' + tienChu(b)); });
      if (kem.length) chu.push('Trong đó hưởng thêm: ' + kem.join('; ')); if (ngoai.length) chu.push('Không tính vào: ' + ngoai.join('; '));
    }
    if (khac(d, function (r) { return r.kvc; }) > 1) bang('Theo khu vực con', function (r) { return r.kvc; }, function (r) { return r.kvc; }, 9);
    bang('Theo khách', function (r) { return r.maKH; }, function (r) { return r.tenKH || r.maKH; }, 5); bang('Theo mã', function (r) { return r.maSP; }, function (r) { return r.sp.maDu || r.maSP; }, 5);
  }
  if (con.length) chu.push((d.length ? '\n' : '') + 'Mã trong danh mục nhưng đơn ' + (x.ghi ? 'không ghi chương trình' : 'dưới ' + x.toiThieu + ' thùng') + ', không tính vào: ' + tienChu(tong(con, dtCua)));
  chu.push((d.length || con.length ? '\n' : '') + 'Cách tính: ' + cachTinh(x) + '.');
  return { dau: d.length ? 'Doanh số ' + x.ten + cua + ' là ' + nghin(T_) + ' đ trước thuế.' : 'Chưa có đơn nào đủ điều kiện ' + x.ten + cua + '.', chu: chu, kieu: d.length ? 'ct' : '' };
}
function bcChuongTrinh(ds, y) {
  var kyFile = kyCua(ds), kv = tenKV(ds), dm = y.ctR && y.ctR.sap.length ? dmCT(y.ctR) : y.dungDM && DM ? DM : null, trongDM = {}; if (dm) dm.ds.forEach(function (x) { trongDM[x.ma] = x; });
  var x_ = y.ctR, ten = x_ ? x_.ten : '', d = x_ ? ds : ds.filter(function (r) { if (r.nhom === 'foc') return false; var c = ctDong(r); if (!c[y.ct]) return false; ten = ten || c[y.ct]; return true; }); if (!d.length) throw loi('khong', 'Kỳ này không có hóa đơn nào ghi chú chương trình đó.');
  d = d.slice().sort(function (a, b) { return a.ngay - b.ngay || (a.so < b.so ? -1 : a.so > b.so ? 1 : 0); }); ten = ten.toUpperCase(); var ky = kyCua(d), nhieuNam = tach(ky[0]).y !== tach(ky[1]).y, thg = function (r) { return 'T' + r.thang + (nhieuNam ? '/' + r.nam : ''); };
  var s = new So(), D1 = 5, D2 = 4 + d.length, vg = function (c) { return "'Chi tiết HĐ'!$" + c + '$' + D1 + ':$' + c + '$' + D2; }, phu = 'Nguồn: ' + D.ten + (x_ ? ' • ' + (x_.gop ? 'Các dòng hóa đơn bán theo giỏ hàng và Kích cầu' : x_.ghiChu || x_.ghi ? 'Chỉ lấy HĐ có ghi ' + (x_.ghi ? '"' + x_.ten + '"' : x_.tb) : 'Đơn đại lý' + (x_.toiThieu ? ' từ ' + x_.toiThieu + ' thùng' : '') + ' thuộc danh mục ' + x_.tb) : ' • Chỉ lấy HĐ có ghi chú "' + ten + '"') + (dm && !(x_ && x_.sap.length) ? ' • ' + dm.ds.length + ' SKU theo danh sách ' + dm.ten : '') + ' • Hóa đơn ' + khoang(ky[0], ky[1]) + ' • DT trước thuế', kvT = kv ? ' – ' + (/^KV\d+$/.test(kv) ? 'KHU VỰC ' + kv.slice(2) : kv) : '', kyT = hai(tach(ky[0]).d) + '/' + hai(tach(ky[0]).m) + '–' + vietNgay(ky[1]);
  var tm = tong(d, m2Cua), td = tong(d, dtCua), hd = khac(d, function (r) { return r.so; }), oC = o(), oT = o(T4), oM = o(M4), oP = o('0.0%'), dD = { b: 1, nen: NHAT }, eC = o('', dD), eT = o(T4, dD), eM = o(M4, dD), eP = o('0.0%', dD), e0 = o('0', dD), o0 = o('0');
  function sum(c, dk) { return 'SUMIFS(' + vg(c) + dk.map(function (x) { return ',' + vg(x[0]) + ',' + x[1]; }).join('') + ')'; }
  var kh = [...gop(d, function (r) { return r.maKH; })].map(function (x) { return { ma: x[0], ds: x[1], ten: x[1][x[1].length - 1].tenKH, dt: tong(x[1], dtCua) }; }).sort(function (a, b) { return b.dt - a.dt; }), theoSP = gop(d, function (r) { return r.maSP; });
  var sku = (dm ? dm.ds.slice() : []).concat([...theoSP.keys()].filter(function (m) { return !trongDM[m]; }).map(function (m) { var x = theoSP.get(m)[0]; return { ma: m, ten: x.sp.maDu, kt: x.kt, ngoaiDS: !!dm }; })); if (!dm) sku.sort(function (a, b) { return tong(theoSP.get(b.ma), dtCua) - tong(theoSP.get(a.ma), dtCua); });
  var coBan = theoSP.size, coKenh = [...gop(d, function (r) { return r.kenh; }).keys()].filter(function (x) { return x !== '(trống)'; });
  var t = s.them('Tổng hợp', { doc: 1, rong: [34, 17, 17, 17] }); t.dat(1, 1, 'BÁO CÁO ' + ten + kvT + ' (' + kyT + ')', K.tua); t.dat(2, 1, phu, K.phu); t.hang(4, ['Chỉ tiêu', 'Giá trị'], K.dau); t.cao[4] = 32;
  [['Doanh thu trước thuế (đ)', { f: 'SUM(' + vg('L') + ')', v: td }, oT], ['Sản lượng (m2)', { f: 'SUM(' + vg('K') + ')', v: tm }, oM], ['Số hóa đơn', hd, o0], [coKenh.length === 1 && /dai ly/.test(bo(coKenh[0])) ? 'Số đại lý' : 'Số khách hàng', kh.length, o0], ['Số SKU có bán' + (dm ? ' (/' + dm.ds.length + ')' : ''), coBan, o0]].forEach(function (x, i) { t.dat(5 + i, 1, x[0], oC); t.dat(5 + i, 2, x[1], x[2]); });
  var r = 11; [['Theo tháng', 'Tháng', 'M', thg, 1], ['Theo NVKD', 'NVKD', 'G', function (x) { return x.nv; }], ['Theo kích cỡ', 'Kích cỡ', 'J', function (x) { return x.kt || '(trống)'; }, 1]].forEach(function (b) {
    t.dat(r, 1, b[0], K.muc11); t.hang(r + 1, [b[1], 'DT trước thuế', 'm2', 'Tỷ trọng'], K.dau); t.cao[r + 1] = 32; var g = [...gop(d, b[3])], a = r + 2, z = r + 1 + g.length; if (b[2] === 'J') g.sort(function (p, q) { return p[0] < q[0] ? -1 : 1; }); else if (b[2] === 'G') g.sort(function (p, q) { return tong(q[1], dtCua) - tong(p[1], dtCua); });
    g.forEach(function (x, i) { var q = a + i; t.hang(q, [x[0], { f: sum('L', [[b[2], '$A' + q]]), v: tong(x[1], dtCua) }, { f: sum('K', [[b[2], '$A' + q]]), v: tong(x[1], m2Cua) }, { f: 'IF(SUM(' + vg('L') + ')=0,0,B' + q + '/SUM(' + vg('L') + '))', v: td ? tong(x[1], dtCua) / td : 0 }], [oC, oT, oM, oP]); }); t.hang(z + 1, ['Tổng', { f: cong('B', a, z), v: td }, { f: cong('C', a, z), v: tm }, { f: cong('D', a, z), v: td ? 1 : 0 }], [eC, eT, eM, eP]); r = z + 3;
  });
  var tra = d.filter(function (x) { return x.nhom === 'tra'; }).length, ngoaiDS = sku.filter(function (x) { return x.ngoaiDS; }).length; t.dat(r, 1, 'Ghi chú: ' + (x_ ? cachTinh(x_) + ', ' : 'chỉ tính HĐ có ghi chú "' + ten + '" trên SAP, ') + d.length + ' dòng' + (coKenh.length ? ', kênh ' + coKenh.join(', ') : '') + ', ngày ' + khoang(ky[0], ky[1]) + '; ' + (tra ? 'có ' + tra + ' dòng trả hàng/hủy đã trừ sẵn' : 'không có HĐ trả hàng/hủy') + (ngoaiDS ? '; ' + ngoaiDS + ' mã có bán nhưng không nằm trong danh sách, để ở cuối trang Theo SKU' : '') + '.', K.ghiX); r++;
  var RD = 5 + kh.length, RS = 5 + sku.length; t.dat(r, 1, 'Kiểm tra (Tổng hợp – Theo đại lý – Theo SKU = 0):', { sz: 9, i: 1, mau: '808080' }); t.dat(r, 2, { f: "ROUND((B5-'Theo đại lý'!H" + RD + ")+(B5-'Theo SKU'!I" + RS + '),0)', v: 0 }, { nf: T4 });
  var tt = ten + (kv ? ' – ' + kv : ''), p = s.them('Theo đại lý', { doc: 1, giu: 'D5', lap: '$4:$4', rong: [5, 9, 48, 22, 8, 8, 11, 16, 9] }); p.dat(1, 1, tt + ' – THEO ĐẠI LÝ', K.tua); p.dat(2, 1, phu, K.phu); p.hang(4, ['STT', 'Mã KH', 'Tên đại lý', 'NVKD', 'Số HĐ', 'Số SKU', 'm2', 'DT trước thuế', 'Tỷ trọng'], K.dau); p.cao[4] = 32;
  kh.forEach(function (k, i) { var q = 5 + i; p.hang(q, [i + 1, soHoac(k.ma), k.ten, hayNhat(k.ds, function (x) { return x.nv; }), khac(k.ds, function (x) { return x.so; }), khac(k.ds, function (x) { return x.maSP; }), { f: sum('K', [['E', '$B' + q]]), v: tong(k.ds, m2Cua) }, { f: sum('L', [['E', '$B' + q]]), v: k.dt }, { f: 'IF(H$' + RD + '=0,0,H' + q + '/H$' + RD + ')', v: td ? k.dt / td : 0 }], [oC, oC, oC, oC, o0, o0, oM, oT, oP]); }); p.hang(RD, ['', 'TỔNG', kh.length + ' đại lý', '', hd, coBan, { f: cong('G', 5, RD - 1), v: tm }, { f: cong('H', 5, RD - 1), v: td }, { f: cong('I', 5, RD - 1), v: td ? 1 : 0 }], [eC, eC, eC, eC, e0, e0, eM, eT, eP]);
  var u = s.them('Theo SKU', { doc: 1, giu: 'D5', lap: '$4:$4', loc: 'A4:I' + (RS - 1), rong: [5, 11, 30, 11, 12, 8, 9, 11, 16] }); u.dat(1, 1, tt + ' – THEO SKU', K.tua); u.dat(2, 1, phu, K.phu); u.hang(4, ['STT', 'Mã SAP', 'Tên sản phẩm', 'Kích cỡ', 'Giá NET m2 (có VAT)', 'Tỷ lệ giảm', 'Số ĐL mua', 'm2', 'DT trước thuế'], K.dau); u.cao[4] = 32;
  sku.forEach(function (x, i) { var q = 5 + i, a = theoSP.get(x.ma) || []; u.hang(q, [i + 1, soHoac(x.ma), x.ten, x.kt, x.net || '', x.giam ? (x.giam > 1 ? x.giam / 100 : x.giam) : '', khac(a, function (z) { return z.maKH; }), { f: sum('K', [['H', '$B' + q]]), v: tong(a, m2Cua) }, { f: sum('L', [['H', '$B' + q]]), v: tong(a, dtCua) }], [oC, oC, oC, oC, oT, o('0%'), o('0;-0;"-"'), oM, oT]); }); var duong = sku.filter(function (x) { return tong(theoSP.get(x.ma) || [], dtCua) > 0; }).length; u.hang(RS, ['', 'TỔNG ' + sku.length + ' SKU', { f: 'COUNTIF(I5:I' + (RS - 1) + ',">0")&" SKU có bán"', v: duong + ' SKU có bán' }, '', '', '', '', { f: cong('H', 5, RS - 1), v: tm }, { f: cong('I', 5, RS - 1), v: td }], [eC, eC, eC, eC, eC, eC, eC, eM, eT]);
  var c = s.them('Chi tiết HĐ', { giu: 'C5', lap: '$4:$4', loc: 'A4:M' + D2, rong: [5, 11, 12, 11, 9, 48, 20, 11, 28, 10, 10, 15, 9] }); c.dat(1, 1, 'CHI TIẾT HÓA ĐƠN ' + tt, K.tua); c.dat(2, 1, phu, K.phu); c.hang(4, ['STT', 'Ngày HĐ', 'Số HĐ', 'SO', 'Mã KH', 'Tên đại lý', 'NVKD', 'Mã SAP', 'Tên SP', 'Kích cỡ', 'm2', 'DT trước thuế', 'Tháng'], K.dau); c.cao[4] = 32;
  var kc = [oC, o(NG), o0, o0, oC, oC, oC, oC, oC, oC, oM, oT, oC]; d.forEach(function (x, i) { c.hang(5 + i, [i + 1, x.ngay, soHoac(x.so), soHoac(x.don), soHoac(x.maKH), x.tenKH, x.nv, soHoac(x.maSP), x.sp.maDu, x.kt || '(trống)', x.m2, x.dt, thg(x)], kc); }); c.hang(D2 + 1, ['', 'TỔNG', hd + ' HĐ', '', '', '', '', '', '', '', { f: cong('K', 5, D2), v: tm }, { f: cong('L', 5, D2), v: td }, ''], [eC, eC, eC, eC, eC, eC, eC, eC, eC, eC, eM, eT, eC]);
  var top = [...theoSP].map(function (x) { return [x[1][0].sp.maDu, tong(x[1], dtCua)]; }).sort(function (a, b) { return b[1] - a[1]; });
  return { so: s, tua: 'Báo cáo ' + ten, tep: 'BC_' + ten + (kv ? '_' + kv : '') + '_' + hai(tach(ky[0]).d) + '.' + hai(tach(ky[0]).m) + '-' + vietNgay(ky[1]).replace(/\//g, '.'), chu: ['Hóa đơn ' + khoang(ky[0], ky[1]) + ': ' + nghin(td) + ' đ (' + tienChu(td) + '), ' + nghin(tm, 2) + ' m²', hd + ' hóa đơn, ' + kh.length + ' khách, ' + coBan + (dm ? '/' + dm.ds.length : '') + ' mã có bán', 'Khách mua nhiều nhất: ' + kh.slice(0, 3).map(function (k, i) { return (i + 1) + '. ' + k.ten + ' ' + tienChu(k.dt); }).join('; '), 'Mã bán nhiều nhất: ' + top.slice(0, 3).map(function (x) { return x[0] + ' ' + tienChu(x[1]); }).join('; ')], lech: Math.round(tong(kh, function (k) { return k.dt; }) - td) };
}

/* ---------- hỏi thẳng số trong file (Yến 27/12/2026): "doanh thu tổng của kv27 là bao nhiêu", "khách nào mua nhiều nhất tháng 11" ---------- */
function chen(q, t) { return !!t && (' ' + q + ' ').indexOf(' ' + t + ' ') >= 0; }
function soKV(r) { var m = bo(r.kv).match(/(\d+)/) || r.kvc.match(/^KV\s?(\d+)/i); return m ? String(+m[1]) : ''; }
var CHU_THUA = /\b(cong ty|cty|tnhh|mtv|mot thanh vien|trach nhiem huu han|co phan|cp|thuong mai|tm|dich vu|dv|san xuat|sx|xay dung|xd|vat lieu|vlxd|trang tri noi that|trang tri|noi that|noi ngoai that|ho kinh doanh|hkd|dntn|doanh nghiep tu nhan|cua hang|kinh doanh|va|mot|thanh vien)\b/g;
function loiTen(t) { return bo(t).replace(CHU_THUA, ' ').replace(/ +/g, ' ').trim(); }
var HET_TEN = /\b(mua|ban|lay|doanh|thang|nam|quy|bao|la|duoc|trong|co|nao|nhieu|it|tu|ngay|tong|theo|hoa don|cua|o|thi|may|dat|cao|thap|lon|nhat|so voi|tra|kv\d*|khu vuc|nhan vien|san luong|cung ky)\b.*$/;
// Câu hỏi nhắc tới khu vực, nhân viên, khách, ngành, mã, cỡ nào thì lọc theo đó. Trả {loc: [{ten, f}], thieu: [câu báo không thấy]}
// Gõ KV con theo kiểu khác: "kv02-27", "kv 27.02", "kv2702", "kv 27 02" đều hiểu là KV27-02 (Yến 31/12/2026)
function chuanKVC(ds, q) {
  [...gop(ds, function (r) { return r.kvc; }).keys()].forEach(function (k) {
    var m = String(k).match(/^KV\s?(\d+)\s*-\s*(\d+)$/i); if (!m) return;
    var a = m[1], b = m[2], sep = '[ ./-]?', alt = [a + sep + b, b + sep + a].join('|');
    q = q.replace(new RegExp('\\b(?:kv|khu vuc) ?(?:' + alt + ')\\b', 'g'), bo(k));
  });
  return q;
}
function timLoc(ds, cau) {
  var q = chuanKVC(ds, bo(cau)).replace(/\b(?:kv|khu vuc) ?(\d+)/g, 'kv$1'), ra = [], thieu = [], m;
  function khacNhau(f) { return [...gop(ds, f).keys()]; }
  function them_(ten, gt, f) { if (gt.length) { var s = new Set(gt); ra.push({ ten: ten, f: function (r) { return s.has(f(r)); }, gt: gt, khoa: f }); } }
  var con = khacNhau(function (r) { return r.kvc; }).filter(function (k) { return k !== '(trống)' && chen(q, bo(k)); }); con = con.filter(function (k) { return !con.some(function (x) { return x !== k && bo(x).indexOf(bo(k) + ' ') === 0; }); });
  var kvs = [...q.matchAll(/\bkv(\d+)\b/g)].map(function (x) { return String(+x[1]); }); if (con.length) them_(con.join(', '), con, function (r) { return r.kvc; });
  else if (kvs.length) { kvs = [...new Set(kvs)]; var coKV = kvs.filter(function (k) { return ds.some(function (r) { return soKV(r) === k; }); }); if (coKV.length) them_(coKV.map(function (k) { return 'KV' + k; }).join(', '), coKV, soKV); if (coKV.length < kvs.length) thieu.push('File này không có ' + kvs.filter(function (k) { return coKV.indexOf(k) < 0; }).map(function (k) { return 'KV' + k; }).join(', ') + (tenKV(ds) ? ', chỉ có ' + tenKV(ds) : '')); }
  // nhân viên: đủ tên, hai chữ cuối, hoặc một chữ cuối khi có chữ "nhân viên", "anh", "chị"... đứng trước
  // Chữ đã khớp KV con thì không dùng để tìm nhân viên nữa ("kv27-sr cái răng" không lẫn với nhân viên "NVBH -SR CÁI RĂNG")
  var qNV = con.reduce(function (t, k) { return t.split(bo(k)).join(' '); }, q);
  var nvs = khacNhau(function (r) { return r.nv; }).filter(function (n) { return n !== '(trống)'; }), hop = nvs.filter(function (n) { return chen(qNV, bo(n)); });
  if (!hop.length) hop = nvs.filter(function (n) { var w = bo(n).split(' '); return w.length > 2 && chen(qNV, w.slice(-2).join(' ')); });
  if (!hop.length) hop = nvs.filter(function (n) { var w = bo(n).split(' ').pop(); return new RegExp('\\b(nhan vien|nv|nvkd|anh|chi|em|sale) ' + w + '\\b').test(qNV); }); them_('nhân viên ' + hop.join(', '), hop, function (r) { return r.nv; });
  // khách: mã khách, tên khách nằm trong câu, hoặc cụm chữ sau "khách", "đại lý", "công ty"
  var tenK = {}; ds.forEach(function (r) { tenK[r.maKH] = r.tenKH; }); var ma = Object.keys(tenK), kh = ma.filter(function (k) { return /^\d{4,}$/.test(k) && chen(q, k); });
  if (!kh.length) kh = ma.filter(function (k) { var t = loiTen(tenK[k]); return t.length > 5 && t.indexOf(' ') > 0 && !/^khach( hang)?$/.test(t) && chen(q, t) && !hop.some(function (n) { return bo(n).indexOf(t) >= 0; }); });
  if (!kh.length && (m = q.match(/\b(?:khach hang|khach|dai ly|cong ty|cty|cua hang) (.+)/))) { var c = loiTen(m[1].replace(/^hang\b/, '').replace(HET_TEN, '')); if (c.length > 1) { kh = ma.filter(function (k) { return chen(bo(tenK[k]), c); }); if (!kh.length && !hop.length) thieu.push('Trong file không có khách nào tên "' + c + '"'); } }
  if (kh.length) them_('khách ' + (kh.length > 3 ? kh.length + ' khách trùng tên' : kh.map(function (k) { return tenK[k]; }).join(', ')), kh, function (r) { return r.maKH; });
  // mã gạch, mã SAP, cỡ
  var lien = q.replace(/ /g, ''), gach = khacNhau(function (r) { return r.sp.ma; }).filter(function (g) { var t = bo(g).replace(/ /g, '').replace(/(fp|h)+$/, ''); return t.length > 6 && /\d/.test(t) && /[a-z]/.test(t) && lien.indexOf(t) >= 0; }); them_('mã ' + gach.join(', '), gach, function (r) { return r.sp.ma; });
  if (!gach.length) { var sap = khacNhau(function (r) { return r.maSP; }).filter(function (g) { return /^\d{6,}$/.test(g) && chen(q, g); }); them_('mã SAP ' + sap.join(', '), sap, function (r) { return r.maSP; });
    if (!sap.length && (m = String(cau).match(/\b(\d{4,6}[A-Za-z]{2,}\d*)/))) thieu.push('Trong file không có mã ' + m[1].toUpperCase());
    var cs = [], re = /\b(\d{2,4}) ?x ?(\d{2,4})\b|\b(30|40|60|80|20|15|10|25)(30|40|60|80|90|100|120)\b/g; while ((m = re.exec(q))) { var a = +(m[1] || m[3]), b = +(m[2] || m[4]), k = a >= 100 && b >= 200 ? 1 : 10; cs.push(a * k + 'x' + b * k); } them_('cỡ ' + cs.map(nhanCo).join(', '), cs, function (r) { return r.kt; }); }
  // "(trống)" bỏ dấu thành "trong", trùng chữ "trong" của câu: không bao giờ lọc theo giá trị trống (Yến 31/12/2026)
  var dsNg = khacNhau(function (r) { return r.nganh; }).filter(function (n) { return n !== '(trống)'; }), dsMg = khacNhau(function (r) { return r.mang; }).filter(function (n) { return n !== '(trống)'; });
  var ng = dsNg.filter(function (n) { var t = bo(n); return t.length > 2 && t !== 'gach' && chen(q, t); });
  // Gõ một phần tên ngành: "ngành keo" → KEO_DÁN_GẠCH, "ngành chà ron" → BỘT_CHÀ_RON. Không nhận ra thì báo, không trả tổng cả khu vực.
  if (!ng.length && (m = q.match(/\bnganh(?: hang)? (?!(?:cua|nam|thang|quy|trong|tai|o|kv|khu|la|bao|tu|den|nao|nhieu|it|lon|cao|thap)\b)(.+?)(?= (?:cua|nam|thang|quy|trong|tai|o|kv\d*|khu vuc|la|bao nhieu|tu|den|so voi|nhu the nao|the nao|sao)\b|$)/))) {
    var cum = m[1].trim();
    if (cum && !dsMg.some(function (n) { return bo(n) === cum; })) { ng = dsNg.filter(function (n) { return (' ' + bo(n) + ' ').indexOf(' ' + cum + ' ') >= 0; }); if (!ng.length) thieu.push('Trong file không có ngành "' + cum + '", chỉ có ' + dsNg.filter(function (n) { return n.charAt(0) !== '('; }).join(', ')); }
  }
  them_('ngành ' + ng.join(', '), ng, function (r) { return r.nganh; });
  if (!ng.length) { var mg = dsMg.filter(function (n) { var t = bo(n); return t.length > 2 && (t === 'gach' ? /\b(mang|nganh|doanh thu|doanh so|san luong|ban) gach\b/.test(q) : chen(q, t)); }); them_('mảng ' + mg.join(', '), mg, function (r) { return r.mang; }); }
  var ke = khacNhau(function (r) { return r.kenh; }).filter(function (n) { var t = bo(n); return t && n !== '(trống)' && (t === 'dai ly' ? /\bkenh dai ly\b/.test(q) : chen(q, t)); }); them_('kênh ' + ke.join(', '), ke, function (r) { return r.kenh; });
  if (/\b(tra hang|hang tra|huy hoa don|bi huy|doi hang)\b/.test(q)) ra.push({ ten: 'trả, hủy, đổi hàng', f: function (r) { return r.nhom === 'tra'; }, gt: [] }); else if (/\b(foc|hang mau)\b/.test(q)) ra.push({ ten: 'hàng mẫu FOC', f: function (r) { return r.nhom === 'foc'; }, gt: [] });
  return { loc: ra, thieu: thieu, q: q };
}
var CHIEU = [
  ['khach', 'khach hang|khach|dai ly', 'khách', function (r) { return r.maKH; }], ['nv', 'nhan vien|nvkd|nv|sale', 'nhân viên', function (r) { return r.nv; }], ['nganh', 'nganh hang|nganh', 'ngành', function (r) { return r.nganh; }],
  ['ma', 'ma gach|ma hang|ma|gach|san pham|mau|mat hang', 'mã gạch', function (r) { return r.sp.ma || r.maSP; }], ['thang', 'thang', 'tháng', function (r) { return r.nam * 100 + r.thang; }], ['nam', 'nam', 'năm', function (r) { return r.nam; }],
  ['kvc', 'khu vuc con|kv con|khu vuc|kv', 'khu vực', function (r) { return r.kvc; }], ['co', 'kich thuoc|kich co|co|size', 'cỡ', function (r) { return r.kt ? nhanCo(r.kt) : '(không phải gạch)'; }], ['kenh', 'kenh', 'kênh', function (r) { return r.kenh; }]
];
function chieuCua(q) {
  for (var i = 0; i < CHIEU.length; i++) { var a = '(?:' + CHIEU[i][1] + ')'; if (new RegExp('\\b' + a + ' nao\\b|\\b(?:theo|tung|moi|cac|top|top \\d+' + (/^(thang|nam)$/.test(CHIEU[i][0]) ? '' : '|\\d+') + ') ' + a + '(?! ?\\d)\\b|\\b' + a + ' (?:mua |ban )?(?:nhieu|it|cao|thap|lon) nhat\\b').test(q)) return CHIEU[i]; }
  if (/\b(?:kv|khu vuc) con\b(?! ?(?:kv)?\d)/.test(q)) return CHIEU[6]; // "doanh thu kv con năm 2026": chia theo KV con (Yến 31/12/2026)
  return /\bban chay\b/.test(q) ? CHIEU[3] : null;
}
async function traLoi(y) {
  if (!D) throw loi('chua', 'Bạn gửi file doanh thu cho mình trước nha.');
  if (y.ctR) return traCT(y);
  if (y.nhieu) return traNhieuCT(y);
  var goc = D.ds, kyFile = kyCua(goc), t = timLoc(goc, y.cau), q = t.q, m;
  if ((m = q.match(/\bhoa don (?:so )?(\d{4,})\b/))) {
    var hd = goc.filter(function (r) { return r.so === m[1]; }); if (!hd.length) return { dau: 'Trong file không có hóa đơn số ' + m[1] + '.', chu: [] };
    return { dau: 'Hóa đơn ' + m[1] + ' ngày ' + vietNgay(hd[0].ngay) + ': ' + nghin(tong(hd, dtCua)) + ' đ trước thuế.', chu: ['Khách: ' + hd[0].tenKH, 'Nhân viên: ' + hd[0].nv, 'Loại: ' + hd[0].loai].concat(hd.slice(0, 20).map(function (r) { return r.sp.maDu + ': ' + (r.sl ? nghin(r.sl, 2) + ' ' + r.dvt + ', ' : '') + nghin(r.m2, 2) + ' m², ' + nghin(r.dt) + ' đ'; }), hd.length > 20 ? ['… và ' + (hd.length - 20) + ' dòng nữa'] : []) };
  }
  if (t.thieu.length) return { dau: t.thieu.join('. ') + '.', chu: ['File có số liệu ' + khoang(kyFile[0], kyFile[1])] };
  function locKy(k) { return goc.filter(function (r) { return trongKy(r, k) && t.loc.every(function (l) { return l.f(r); }); }); }
  var ten = t.loc.map(function (l) { return l.ten; }).join(', '), chieu = chieuCua(q), kys = y.kys || [], k = kys[0] || null, chuKy = k ? k.ten : 'từ ' + vietNgay(kyFile[0]) + ' đến ' + vietNgay(kyFile[1]);
  // đại lượng cần tính
  var dem = q.match(/\b(?:bao nhieu|may|so luong|so|tong so) (khach|dai ly|hoa don|nhan vien|ma|san pham)/), D_ = /\b(m2|met vuong|san luong)\b/.test(q) || (/\bban chay\b/.test(q) && !/\bdoanh (thu|so)\b/.test(q)) ? ['Sản lượng', m2Cua, function (n) { return nghin(n, 1) + ' m²'; }] : /\bthung\b/.test(q) ? ['Số thùng', function (r) { return r.dvt === 'TH' ? r.sl : r.dvt === 'VIE' && r.vt ? r.sl / r.vt : 0; }, function (n) { return nghin(n, 1) + ' thùng'; }] : ['Doanh thu trước thuế', dtCua, function (n) { return nghin(n) + ' đ' + (Math.abs(n) >= 1e6 ? ' (' + tienChu(n) + ')' : ''); }];
  var la = D_[1], viet = D_[2], ngan = la === dtCua ? tienChu : viet, khongFoc = la !== dtCua && !/\b(foc|hang mau)\b/.test(q), ds = locKy(k); if (khongFoc) ds = ds.filter(function (r) { return r.nhom !== 'foc' && (la !== m2Cua || r.nhom !== 'dc'); });
  if (!ds.length) return { dau: 'Trong file không có dòng nào ' + (ten ? 'của ' + ten + ' ' : '') + chuKy + '.', chu: ['File có số liệu ' + khoang(kyFile[0], kyFile[1])] };
  var T_ = tong(ds, la), chu = [], cua = ten ? ' của ' + ten : tenKV(goc) ? ' của ' + tenKV(goc) : '';
  if (kys.length > 1) { var hai_ = kys.map(function (x) { return tong(locKy(x), la); }); return { dau: D_[0] + cua + ': ' + kys.map(function (x, i) { return x.ten + ' ' + viet(hai_[i]); }).join('; ') + '.', chu: hai_[0] && hai_[1] ? [kys[0].ten + ' ' + tangGiam(hai_[0], hai_[1]) + ' so với ' + kys[1].ten + ' (chênh ' + viet(hai_[0] - hai_[1]) + ')'] : [] }; }
  if (chieu && !dem) {
    var tenK = {}; ds.forEach(function (r) { tenK[r.maKH] = r.tenKH || r.maKH; });
    var tenG = function (g) { return chieu[0] === 'khach' ? tenK[g] : chieu[0] === 'thang' ? 'Tháng ' + g % 100 + '/' + Math.floor(g / 100) : chieu[0] === 'nam' ? 'Năm ' + g : g; }, it = /\b(it|thap|kem|nho) nhat\b/.test(q), nhat = /\bnhat\b|\bban chay\b|\btop\b/.test(q), n = +(q.match(/\btop (\d+)/) || q.match(/\b(\d{1,2}) (?:khach|dai ly|nhan vien|ma|gach|san pham|nganh|thang|mau)\b/) || [])[1] || (nhat ? 5 : 15);
    var bang = [...gop(ds, chieu[3])].map(function (x) { return [x[0], tong(x[1], la)]; }).filter(function (x) { return x[1]; }); if (!bang.length) return { dau: 'Phần này trong file bằng 0.', chu: [] };
    if ((chieu[0] === 'thang' || chieu[0] === 'nam') && !nhat) { bang.sort(function (a, b) { return a[0] - b[0]; }); n = 24; } else bang.sort(function (a, b) { return it ? a[1] - b[1] : b[1] - a[1]; });
    bang.slice(0, n).forEach(function (x, i) { chu.push((i + 1) + '. ' + tenG(x[0]) + ': ' + ngan(x[1]) + (T_ > 0 && x[1] > 0 ? ' (' + phan(x[1] / T_) + ')' : '')); }); if (bang.length > n) chu.push('… còn ' + (bang.length - n) + ' ' + chieu[2] + ' nữa'); chu.push('Tổng ' + viet(T_));
    return { dau: nhat ? (it ? 'Thấp' : 'Cao') + ' nhất là ' + tenG(bang[0][0]) + ', ' + viet(bang[0][1]) + (ten ? ' (' + ten + ')' : '') + ', ' + chuKy + '.' : D_[0] + ' theo ' + chieu[2] + (ten ? ' của ' + ten : '') + ', ' + chuKy + ':', chu: chu, kieu: chieu[0] === 'ma' ? 'banchay' : chieu[0] === 'khach' ? 'khach' : 'doanhso' };
  }
  if (dem) { var dm = { khach: [function (r) { return r.maKH; }, 'khách'], 'dai ly': [function (r) { return r.maKH; }, 'khách'], 'hoa don': [function (r) { return r.so; }, 'hóa đơn'], 'nhan vien': [function (r) { return r.nv; }, 'nhân viên'], ma: [function (r) { return r.maSP; }, 'mã hàng'], 'san pham': [function (r) { return r.maSP; }, 'mã hàng'] }[dem[1]]; if (dem[1] === 'hoa don' && D.c.so == null) return { dau: 'File này không có cột số hóa đơn nên mình chưa đếm được.', chu: [] }; return { dau: 'Có ' + nghin(khac(ds, dm[0])) + ' ' + dm[1] + (ten ? ' (' + ten + ')' : '') + ', ' + chuKy + '.', chu: ['Doanh thu trước thuế: ' + nghin(tong(ds, dtCua)) + ' đ'] }; }
  // một con số: kèm sản lượng, số khách, tỷ trọng, cùng kỳ năm trước
  if (/\bsau thue\b/.test(q) && la === dtCua) { if (D.c.dts == null) chu.push('File không có cột doanh thu sau thuế, đây là số trước thuế'); else { la = function (r) { return r.dts; }; D_[0] = 'Doanh thu sau thuế'; T_ = tong(ds, la); } }
  if (/\b(gia binh quan|gia trung binh|gia bq)\b/.test(q)) { var g_ = ds.filter(function (r) { return r.nhom !== 'foc' && r.m2; }), mm = tong(g_, m2Cua); return { dau: mm > 0 ? 'Giá bình quân' + cua + ' ' + chuKy + ' là ' + nghin(tong(g_, dtCua) / mm) + ' đ/m² trước thuế.' : 'File này không có số m² để tính giá bình quân.', chu: mm > 0 ? ['Trên ' + nghin(mm, 1) + ' m²'] : [] }; }
  if (la !== dtCua && D_[0] !== 'Doanh thu sau thuế') chu.push('Doanh thu trước thuế: ' + nghin(tong(ds, dtCua)) + ' đ'); else { var m2 = tong(ds.filter(function (r) { return r.nhom !== 'foc'; }), m2Cua); if (m2) chu.push('Sản lượng: ' + nghin(m2, 1) + ' m²'); }
  chu.push('Số khách: ' + nghin(khac(ds, function (r) { return r.maKH; })) + (D.c.so != null ? ', số hóa đơn: ' + nghin(khac(ds, function (r) { return r.so; })) : ''));
  if (t.loc.length) { var ca = tong(goc.filter(function (r) { return trongKy(r, k) && !(khongFoc && r.nhom === 'foc'); }), la); if (ca > 0 && Math.abs(ca - T_) > .5 && T_ > 0) chu.push('Chiếm ' + phan(T_ / ca) + ' tổng của file trong kỳ này'); }
  t.loc.forEach(function (l) { if (l.gt.length > 1 && l.gt.length < 9) { var tk = {}; ds.forEach(function (r) { tk[l.khoa(r)] = /^khách/.test(l.ten) ? r.tenKH : l.khoa(r); }); l.gt.forEach(function (g) { chu.push(tk[g] ? tk[g] + ': ' + ngan(tong(ds.filter(function (r) { return l.khoa(r) === g; }), la)) : ''); }); } });
  if (!k) { var ns = [...gop(ds, function (r) { return r.nam; })].sort(function (a, b) { return a[0] - b[0]; }); if (ns.length > 1) chu = ns.map(function (x) { var z = kyCua(goc.filter(function (r) { return r.nam === x[0]; })), c1 = tach(z[0]), c2 = tach(z[1]); return 'Năm ' + x[0] + (c1.m > 1 || c2.m < 12 ? ' (T' + c1.m + '–T' + c2.m + ')' : '') + ': ' + viet(tong(x[1], la)); }).concat(chu); }
  else { var tr = lui1(k, kyFile[1]); if (tr.tu >= kyFile[0]) { var cu = tong(locKy(tr), la); if (cu) chu.push('Cùng kỳ năm trước: ' + viet(cu) + ', ' + tangGiam(T_, cu)); } if (k.den > kyFile[1]) chu.push('Số liệu trong file mới tới ' + vietNgay(kyFile[1])); }
  return { dau: D_[0] + cua + ' ' + chuKy + ' là ' + viet(T_) + '.', chu: chu.filter(Boolean), kieu: 'doanhso' };
}
// Cùng khoảng ngày của năm trước; kỳ chưa hết thì chỉ so tới ngày cuối có trong file
function trongKy(r, k) { return !k || (r.ngay >= k.tu && r.ngay <= k.den && (!k.thang || k.thang.indexOf(r.thang) >= 0)); } // thang: các tháng rời nhau, "tháng 1, 3 và 5"
function lui1(k, het) { function l(n, cuoi) { var x = tach(n), d = x.d; if (cuoi && tach(n + 1).m !== x.m) d = 31; for (; d > 27; d--) { var z = soNgay(x.y - 1, x.m, d); if (z) return z; } return soNgay(x.y - 1, x.m, x.d); } return { tu: l(k.tu), den: l(Math.min(k.den, het), 1), thang: k.thang }; }

/* ---------- lập báo cáo ---------- */
// y: {kieu: 'doanhso' | 'banchay' | 'khach' | 'ct', tu, den, boNV, moiCo, theoTB, ct, dungDM, thue}
async function lap_(y) {
  if (!D) throw loi('chua', 'Bạn gửi file doanh thu cho mình trước nha.');
  var ds = D.ds, ky = kyCua(ds), kyTuChon = !!(y.tu || y.den);
  // Báo cáo mã bán chạy và theo khách hàng: file nhiều năm thì lấy năm mới nhất, trừ khi người dùng nói kỳ khác
  if (!kyTuChon && (y.kieu === 'banchay' || (y.kieu === 'khach' && !y.theoTB))) { var nam = tach(ky[1]).y; if (tach(ky[0]).y !== nam) y.tu = soNgay(nam, 1, 1); }
  if (y.ctR) { var lc = locCT(ds, y.ctR); ds = lc.du; y.ctR.ghi = lc.ghi; if (!ds.length) throw loi('khong', 'Chưa có đơn nào đủ điều kiện ' + y.ctR.ten + '.'); }
  if (y.tu || y.den) ds = ds.filter(function (r) { return (!y.tu || r.ngay >= y.tu) && (!y.den || r.ngay <= y.den) && (!y.thang || y.thang.indexOf(r.thang) >= 0); });
  if (!ds.length) throw loi('khong', 'File này có hóa đơn từ ' + khoang(ky[0], ky[1]) + ', không có dòng nào trong kỳ bạn chọn.');
  // "báo cáo doanh số kv27-02": chỉ lấy phần được nhắc tới, ghi rõ trên từng trang
  var chi = ''; if (y.cau) { var tl = timLoc(ds, y.cau); if (tl.thieu.length) throw loi('khong', tl.thieu.join('. ') + '.'); tl.loc.forEach(function (l) { ds = ds.filter(l.f); }); chi = tl.loc.map(function (l) { return l.ten; }).join(', '); if (!ds.length) throw loi('khong', 'Kỳ này không có dòng nào của ' + chi + '.'); }
  y.tenDT = y.tenDT || 'Doanh thu trước thuế';
  var k = { doanhso: bcDoanhSo, banchay: bcBanChay, khach: bcKhach, ct: bcChuongTrinh }[y.kieu](ds, y); if (chi) { k.chu.unshift('Chỉ tính: ' + chi); k.tep += '_loc'; k.so.trang.forEach(function (t) { var o = t.dong[2] && t.dong[2][1]; if (t.ten !== 'DATA' && o && typeof o[0] === 'string') o[0] += ' | Chỉ tính: ' + chi; }); }
  var b = await k.so.xuat();
  return { tua: k.tua, chu: k.chu, lech: k.lech, tep: tenTepSach(k.tep) + '.xlsx', b: b, kyGon: !kyTuChon && !y.ctR && ds.length !== D.ds.length ? khoang(kyCua(ds)[0], kyCua(ds)[1]) : '' };
}
var API = { traLoi: traLoi, mo: mo, lap: lap_, soNgay: soNgay, nhanCot: nhanCot, COT: COT, mucGia: mucGia, So: So };
if (typeof module !== 'undefined' && module.exports) module.exports = API;
else self.onmessage = function (e) {
  var y = e.data, bao = function (t) { self.postMessage({ id: y.id, bao: t }); };
  (y.lenh === 'mo' ? mo(y.tep, y.ep, bao) : y.lenh === 'hoi' ? traLoi(y.y) : lap_(y.y)).then(function (k) { self.postMessage({ id: y.id, k: k }); }, function (x) { self.postMessage({ id: y.id, loi: x.ma ? x.message : 'Mình đọc file này bị lỗi (' + x.message + '). Bạn mở bằng Excel, lưu lại thành .xlsx rồi thử lại nha.' }); });
};
})();
