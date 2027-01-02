(function () {
'use strict';
var $ = function (id) { return document.getElementById(id); };
function beThay(el) { var r = el.getBoundingClientRect(), t = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2).filter(function (x) { return !x.closest('.be-chi'); })[0]; return !!t && el.contains(t); }
// Bé bot chỉ mục mới: bé ngồi trên góc phải nút, bong bóng lời bên dưới. Mỗi tài khoản thấy một lần cho mỗi khoá.
// ids: id nút, hoặc danh sách id để thử lần lượt (nút nào đang hiện thì chỉ nút đó, ví dụ menu điện thoại).
// Bấm vào bé, vào nút hoặc nút "Đã hiểu" là xong; tự ẩn sau 8 giây (lần sau mở app bé chỉ lại tới khi bấm).
// Nút ở đầu trang: chỉ đặt vòng sáng quanh nút, khung nhắc (có bé bên trong) nằm trên hình phòng, không che menu, thanh chọn phòng.
// Màn khác mở lên (Báo giá, Phiếu giao, 360°, bé trợ lý, hộp thoại) che nút đang chỉ thì bé ẩn ngay, không đè lên màn đó.
function beChi(ids, khoa, loi, lau) {
  var el = [].concat(ids).map($).find(function (e) { return e && (e.offsetParent || getComputedStyle(e).position === 'fixed') && e.getBoundingClientRect().width; });
  if (!el || document.querySelector('.be-chi') || !beThay(el)) return;
  var u = ''; try { u = JSON.parse(localStorage.getItem('pg_tk')).u || ''; } catch (e) {}
  var k = 'pg_chi_' + khoa + '_' + u; if (localStorage.getItem(k)) return;
  if (!$('be-chi-css')) { var st = document.createElement('style'); st.id = 'be-chi-css'; st.textContent =
    '.be-chi{position:fixed;left:0;top:0;width:0;height:0;z-index:9000;pointer-events:none}.be-chi img{position:absolute;width:36px;height:auto;pointer-events:auto;cursor:pointer;filter:drop-shadow(0 4px 8px rgba(0,0,0,.35));animation:be-chi-nhun 1.6s ease-in-out infinite}'
    + '.be-chi p{position:absolute;margin:0;width:max-content;max-width:min(220px,70vw);padding:8px 12px;border-radius:14px;background:var(--vang,#D7B57B);color:#14161a;font:600 13.5px/1.4 inherit;box-shadow:0 10px 30px rgba(0,0,0,.35);pointer-events:auto}'
    + '.be-chi p:before{content:"";position:absolute;top:-6px;left:var(--mui,24px);width:12px;height:12px;background:inherit;transform:rotate(45deg)}.be-chi p.duoi:before{top:auto;bottom:-6px}'
    + '.be-chi p button{display:block;margin:8px 0 0 auto;padding:4px 12px;border:0;border-radius:999px;background:#14161a;color:#F0D9A4;font:600 12px/1.4 inherit;cursor:pointer}'
    + '.be-chi i{display:none;position:absolute;border-radius:12px;border:2px solid var(--vang,#D7B57B);box-shadow:0 0 0 4px rgba(215,181,123,.35);animation:be-chi-sang 1.6s ease-in-out infinite}.be-chi.tren-hinh i{display:block}.be-chi.tren-hinh p{padding-left:56px;min-height:36px}.be-chi.tren-hinh p:before{display:none}.be-chi.tren-hinh img{animation:none;z-index:1}@keyframes be-chi-sang{50%{box-shadow:0 0 0 8px rgba(215,181,123,.12)}}'
    + '@keyframes be-chi-nhun{50%{transform:translateY(-4px)}}@media (prefers-reduced-motion:reduce){.be-chi img,.be-chi i{animation:none}}';
    document.head.appendChild(st); }
  var d = document.createElement('div'); d.className = 'be-chi'; d.setAttribute('role', 'status');
  d.innerHTML = '<img src="tro-ly.webp" alt="" draggable="false"><p></p><i></i>';
  var p = d.querySelector('p'); p.textContent = loi; var ok = document.createElement('button'); ok.type = 'button'; ok.textContent = 'Đã hiểu'; p.appendChild(ok);
  document.body.appendChild(d);
  var dat = function () {
    var r = el.getBoundingClientRect(), img = d.firstChild; if (!r.width) return xong();
    var cv = $('cv'), h = cv && cv.offsetParent && cv.getBoundingClientRect(), tr = !!h && h.width > 200 && r.bottom <= h.top + 4 && h.top + p.offsetHeight + 24 < innerHeight; d.classList.toggle('tren-hinh', tr);
    if (tr) {
      var v = d.lastChild.style, px = Math.min(Math.max(h.left + 12, r.left + r.width / 2 - p.offsetWidth / 2), h.right - p.offsetWidth - 12), py = Math.max(h.top, 0) + 12, tc = $('che-do'), c = tc && tc.offsetParent && tc.getBoundingClientRect();
      if (c && c.width && px + p.offsetWidth > c.left - 8 && px < c.right + 8 && py + p.offsetHeight > c.top - 8 && py < c.bottom) py = c.bottom + 10; // thanh công cụ nằm trên hình (máy tính)
      v.left = r.left - 3 + 'px'; v.top = r.top - 3 + 'px'; v.width = r.width + 2 + 'px'; v.height = r.height + 2 + 'px';
      p.style.left = px + 'px'; p.style.top = py + 'px'; img.style.left = px + 11 + 'px'; img.style.top = py + 10 + 'px'; return;
    }
    img.style.left = Math.min(innerWidth - 40, r.right - 16) + 'px'; img.style.top = Math.max(0, r.top - 22) + 'px';
    var w = p.offsetWidth, x = Math.min(Math.max(8, r.left + r.width / 2 - 30), innerWidth - w - 8);
    var tren = r.bottom + 10 + p.offsetHeight > innerHeight - 8; // nút sát đáy (bé trợ lý): bong bóng lên trên, mũi chỉ xuống
    p.style.left = x + 'px'; p.style.top = (tren ? Math.max(8, r.top - 34 - p.offsetHeight) : r.bottom + 10) + 'px'; p.classList.toggle('duoi', tren); p.style.setProperty('--mui', Math.max(10, Math.min(w - 22, r.left + r.width / 2 - x - 6)) + 'px');
  };
  var hen = setTimeout(function () { xong(true); }, lau || 8000), soi = setInterval(function () { if (!beThay(el)) xong(true); }, 250);
  function xong(tam) { clearTimeout(hen); clearInterval(soi); if (!tam) localStorage.setItem(k, '1'); d.remove(); removeEventListener('resize', dat); removeEventListener('scroll', dat, true); el.removeEventListener('click', bam); }
  function bam() { xong(); }
  d.firstChild.onclick = function () { xong(); el.click(); }; ok.onclick = bam; el.addEventListener('click', bam);
  addEventListener('resize', dat); addEventListener('scroll', dat, true); dat();
}
var VUNG = {
  khach: [['nen', 'Nền'], ['nhan', 'Gạch ốp tường']],
  ngu: [['nen', 'Nền'], ['nhan', 'Gạch ốp tường']],
  bep: [['nen', 'Nền'], ['duoi', 'Gạch ốp tường']],
  tam: [['nen', 'Nền'], ['duoi', 'Tường dưới'], ['vien', 'Viền'], ['tren', 'Tường trên'], ['nhan', 'Khu tắm']],
  vuon: [['nen', 'Sân, lối đi'], ['tuong', 'Gạch ốp tường']]
};
var MAC_DINH = {
  khach: { nen: '8080NAPOLEON014', nhan: '4080CARARAS001' },
  ngu: { nen: '20120BANYAN004', nhan: '8080BARI001' },
  bep: { nen: '6060SICILY002', duoi: '3060CLOUD001' },
  tam: { nen: '6060VAMCOTAY004', duoi: '3060AMBER008', vien: '2020HOAMY009', tren: '3060AMBER007' },
  vuon: { nen: '3060HOANGLIENSON001', tuong: '1020ROCK011' }
};
var M2_VUON = { nen: 30, tuong: 12 };
// Thư viện phong cách: mỗi phòng 4 mẫu. bo = mã gạch theo vùng, tuong = màu sơn phần tường không ốp (0..1)
var PHONG_CACH = {
  sangam: { ten: 'Sang trọng ấm', mo: 'Gỗ ấm, đèn hắt, đá vân vàng, nhẹ nhàng cao cấp', mau: ['#EFE6D8', '#C9A97C', '#6B4A33', '#C9A04A'], tuong: [0.93, 0.88, 0.8] },
  heritage: { ten: 'Indochine Heritage', mo: 'Đông Dương xưa, gỗ nâu đen, tường vàng nghệ, mây đan', mau: ['#D9A441', '#3A2418', '#EFE6D2', '#1F4D3A'], tuong: [0.93, 0.87, 0.74] },
  tancodien: { ten: 'Tân cổ điển', mo: 'Phào chỉ, đèn pha lê, nhung be, cửa vòm', mau: ['#F1EADD', '#CDB594', '#5B4032', '#A3212B'], tuong: [0.93, 0.9, 0.83] },
  modern: { ten: 'Modern', mo: 'Hiện đại, tối giản, tinh tế, tiện nghi', mau: ['#F4F4F2', '#B3B1AC', '#8A8680', '#3B3A38'], tuong: [0.91, 0.91, 0.9] },
  scandinavian: { ten: 'Scandinavian', mo: 'Bắc Âu, nhẹ nhàng, thoáng sáng, gần gũi', mau: ['#F7F5F0', '#DCC7A8', '#C8A06A', '#7E8F6E'], tuong: [0.95, 0.93, 0.89] },
  indochine: { ten: 'Indochine', mo: 'Đông Dương, hoài cổ, tinh hoa, sang trọng', mau: ['#F3EBDD', '#3F5B45', '#7A4A2A', '#C9A04A'], tuong: [0.94, 0.9, 0.81] },
  luxury: { ten: 'Luxury', mo: 'Sang trọng, đẳng cấp, tinh xảo, hiện đại', mau: ['#EFEDEA', '#D3BC94', '#8C8986', '#1F1F1F'], tuong: [0.91, 0.87, 0.81] },
  marblekim: { ten: 'Marble ánh kim', mo: 'Đá marble vân xám, nẹp vàng, gỗ óc chó, đèn hắt trần hai cấp', mau: ['#ECEBE8', '#CFC3B1', '#5A3523', '#D1A552'], tuong: [0.93, 0.9, 0.86] }
};
var BO_CACH = {"sangam": {"khach": {"nen": "8080CATANIA003-FP-H+", "nhan": "60120STONE003-FP-H+"}, "ngu": {"nen": "8080CATANIA003-FP-H+", "nhan": "60120LANGBIANG001FP-H+"}, "bep": {"nen": "8080CATANIA003-FP-H+", "duoi": "60120LANGBIANG001FP-H+"}, "tam": {"nen": "6060HONKHOAI007", "duoi": "60120LANGBIANG001FP-H+", "tren": "60120LANGBIANG001FP-H+", "nhan": "60120LANGBIANG008FP-H+"}}, "heritage": {"khach": {"nen": "2020VINTAGE002", "nhan": "2020VINTAGE001"}, "ngu": {"nen": "2020VINTAGE008", "nhan": "2020HOAMY003"}, "bep": {"nen": "2020VINTAGE002", "duoi": "60120SNOW001-FP-H+"}, "tam": {"nen": "2020VINTAGE008", "duoi": "1530DIAMOND010", "tren": "60120SNOW001-FP-H+"}}, "tancodien": {"khach": {"nen": "8080DONGVAN002-FP-H+", "nhan": "60120STONE004-FP-H+"}, "ngu": {"nen": "8080DONGVAN002-FP-H+", "nhan": "60120LANGBIANG001FP-H+"}, "bep": {"nen": "8080DONGVAN002-FP-H+", "duoi": "60120LANGBIANG001FP-H+"}, "tam": {"nen": "6060PHARAON009-H+", "duoi": "60120STONE004-FP-H+", "tren": "60120LANGBIANG001FP-H+"}}, "modern": {"khach": {"nen": "8080PHARAON006", "nhan": "100MOMENT002"}, "ngu": {"nen": "8080ROME002", "nhan": "100MOMENT004"}, "bep": {"nen": "8080THIENTHACH002", "duoi": "4080SAPA001"}, "tam": {"nen": "4080GECKO003", "duoi": "4080SAPA008", "tren": "4080SAPA001"}, "vuon": {"nen": "4080GECKO004", "tuong": "100MOMENT004"}}, "scandinavian": {"khach": {"nen": "20120BANYAN001", "nhan": "8080BARI001"}, "ngu": {"nen": "20120BANYAN002", "nhan": "6060HONKHOAI006"}, "bep": {"nen": "2080BANYAN001", "duoi": "3060NOBLE002"}, "tam": {"nen": "2080BANYAN001", "duoi": "6060HONKHOAI008", "tren": "6060HONKHOAI006"}, "vuon": {"nen": "3060GECKO016", "tuong": "4080TRAVERTINE002"}}, "indochine": {"khach": {"nen": "20120BANYAN003", "nhan": "2020HOAMY009"}, "ngu": {"nen": "20120BANYAN005", "nhan": "2020VINTAGE001"}, "bep": {"nen": "20120BANYAN004", "duoi": "1530DIAMOND010"}, "tam": {"nen": "2080BANYAN003", "duoi": "1530DIAMOND010", "vien": "2020HOAMY009", "tren": "1530DIAMOND003"}, "vuon": {"nen": "4040CLG001", "tuong": "1020ROCK014"}}, "luxury": {"khach": {"nen": "8080CATANIA001", "nhan": "60120LANGBIANG007"}, "ngu": {"nen": "8080STONE003", "nhan": "100STONE001"}, "bep": {"nen": "100STONE001", "duoi": "60120STONE003"}, "tam": {"nen": "6060HONKHOAI013", "duoi": "60120LANGBIANG007", "tren": "60120STONE003"}, "vuon": {"nen": "6060HONKHOAI010", "tuong": "60120STONE003"}}, "marblekim": {"khach": {"nen": "8080CATANIA002-FP-H+", "nhan": "60120LANGBIANG008FP-H+"}, "ngu": {"nen": "8080CATANIA002-FP-H+", "nhan": "60120LANGBIANG008FP-H+"}, "bep": {"nen": "8080CATANIA003-FP-H+", "duoi": "60120NILE002-H+"}, "tam": {"nen": "6060HONKHOAI009", "duoi": "60120LANGBIANG008FP-H+", "tren": "60120LANGBIANG008FP-H+"}}};
var CACH = {}, TRUOC = {};
var KIEU = { thang: 'Thẳng', sole2: 'So le 1/2', sole3: 'So le 1/3', cheo: 'Chéo 45°', xuongca: 'Xương cá' };
var HAO = { thang: CAU_HINH.haoHut, sole2: CAU_HINH.haoHut + 2, sole3: CAU_HINH.haoHut + 2, cheo: CAU_HINH.haoHut + 5, xuongca: CAU_HINH.haoHut + 7 };
var TEN_RON = { cung: 'Cùng màu', trang: 'Trắng', xam: 'Xám', den: 'Đen' };
var DS = [], THEO = {}, MA_AN = {}, MA_THIEU = {}, BO_HANG = [], ANH = {}, TK = null, cheDo = 'phong', dsAnh = [], iAnh = 0, chiAnh = false, bv, phong = 'khach', vung = 'nen', vong = 0, hien = 9, goi = [], loai = 'tat', goiChon = 0, tinhTien = false, KHACH = false; // KHACH: tài khoản khách đại lý (DangNhap.khach), không hiện giá, báo giá, phiếu giao
var BO = { khach: {}, ngu: {}, bep: {}, tam: {}, vuon: {} }, M2 = { khach: {}, ngu: {}, bep: {}, tam: {}, vuon: {} };

/* ---------- tiện ích ---------- */
function tien(n) { return Math.round(n).toLocaleString('vi-VN') + ' đ'; }
function giaNgan(g) { return KHACH ? '' : g.rieng ? 'Ảnh tự chụp' : g.gia ? Math.round(g.gia / 1000).toLocaleString('vi-VN') + 'k/m²' : g.shop ? 'Chưa có giá' : 'Liên hệ'; }
function giaM2(g) { return KHACH ? '' : g.rieng ? 'Ảnh tự chụp' : g.gia ? tien(g.gia) + '/m²' : g.shop ? 'Chưa có giá' : 'Giá: liên hệ'; }
function tenPhong(p) { return window.SAN_360 && SAN_360[p] ? SAN_360[p].ten : p === 'vuon' ? 'Sân vườn' : p === 'san' ? 'Sân trước nhà' : p === 'pho' ? 'Mặt tiền nhà phố' : VePhong.PHONG[p].ten; }
function laNgoai(p) { return p === 'san' || p === 'pho' || !!(window.SAN_360 && SAN_360[p]); }
function anhCua(g) { return ANH[g.ma] || []; }
var ICON_PHONG = {
  khach: '<path d="M4 18v-5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v5M3 18h18M6 11V8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3M5 18v2M19 18v2"/>',
  ngu: '<path d="M3 19v-8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8M3 15h18M7 9V6h10v3M3 19v1M21 19v1"/>',
  bep: '<path d="M4 10h16v10H4zM4 14h16M8 6h8M10 3h4M12 10V6"/>',
  tam: '<path d="M4 12h16v3a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM6 12V5a2 2 0 0 1 4 0M7 20l-1 2M17 20l1 2"/>',
  vuon: '<path d="M12 21v-8M12 13c0-4 3-7 7-7 0 4-3 7-7 7zM12 13c0-3-2.5-6-6-6 0 3.5 2.5 6 6 6zM5 21h14"/>'
};
var ICON_MT = '<path d="M3 21h18M5 21V10l7-5 7 5v11M9 21v-6h6v6M3 10.5 12 4l9 6.5"/>';
function icon(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; }
var THICH = [];
function laThich(ma) { return THICH.indexOf(ma) >= 0; }
var ICON_TIM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>';
var ICON_ANH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="m21 16-5-5-8 8"/></svg>';
function so(n) { return (Math.round(n * 10) / 10).toLocaleString('vi-VN'); }
function cm(g) { return g.rong / 10 + '×' + g.dai / 10; }
function chuMen(g) { return { 'BÓNG': 'men bóng', 'MỜ': 'men mờ', 'DOUBLE_CHARGE': 'hai da, bóng kính', 'ĐỒNG_CHẤT': 'đồng chất' }[g.men] || ''; }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
var hen; function bao(t) { var b = $('bao'); b.textContent = t; b.hidden = false; clearTimeout(hen); hen = setTimeout(function () { b.hidden = true; }, 3200); }
function tim(ma) { return THEO[ma] || /^TC-/.test(ma) ? THEO[ma] || null : DS.find(function (g) { return g.ma.indexOf(ma) === 0; }) || null; }
// Mã bỏ đuôi: 3060SNOW001-H+ và 3060SNOW001, 60120LANGBIANG005-FP-H+ và 60120LANGBIANG005FP-H+ coi như cùng gốc
function boDuoi(m) { return String(m).toUpperCase().replace(/[\s_-]+/g, '').replace(/H\+$/, '').replace(/FP$/, ''); }
function timDuoi(ma) { var k = boDuoi(ma); return k ? DS.filter(function (g) { return boDuoi(g.ma) === k; }).sort(function (a, b) { return !!b.sap - !!a.sap; }) : []; } // mã có số SAP đứng trước: dòng không có là dòng nhập trùng
function nho(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem('pg_' + k)); localStorage.setItem('pg_' + k, JSON.stringify(v)); return true; } catch (e) { return v === undefined ? null : false; } }
function tenVung(p, v) { return VUNG[p].find(function (x) { return x[0] === v; })[1]; }

/* ---------- bộ phối ---------- */
// Mỗi vùng: {g, kieu, ngang, ron}. Gạch chữ nhật: nền đặt dọc theo phòng, tường đặt nằm ngang.
function dat(g, v, cu) {
  var go = g.congNang === 'GẠCH_GỖ', cn = g.rong !== g.dai;
  var o = { g: g, kieu: go ? 'sole3' : 'thang', ngang: v !== 'nen', ron: cu ? cu.ron : 'cung' };
  if (cu && kieuDuoc(g, v).indexOf(cu.kieu) >= 0 && cu.g.rong === g.rong && cu.g.dai === g.dai) { o.kieu = cu.kieu; o.ngang = cu.ngang; }
  if (!cn) o.ngang = true;
  return o;
}
function kieuDuoc(g, v) {
  if (v === 'vien') return ['thang'];
  var r = ['thang'], cn = g.rong !== g.dai, tl = g.dai / g.rong;
  if (cn && tl < 4) r.push('sole2');
  if (cn && g.dai >= 800) r.push('sole3');
  if (!cn) r.push('cheo');
  if (cn && (tl >= 4 || g.dai <= 300)) r.push('xuongca');
  return r;
}
// Tường trên để trống thì dùng tiếp gạch tường dưới (ốp cao tới trần)
function boVe() {
  var b = Object.assign({}, BO[phong]);
  if (phong === 'tam' && b.duoi && !b.tren) b.tren = b.duoi;
  if (phong === 'tam' && b.dai && b.dai.cfg && b.dai.cfg.kieu !== 'chia3') { b.tren = b.duoi; delete b.vien; }
  return b;
}
// Phòng tắm đang hiện mẫu nhà vệ sinh nào: '' là phòng tắm theo phong cách, 'vs' nhà vệ sinh gỗ, 'wc' nhà vệ sinh nhỏ (khoá WC_TV). Gạch, chi phí, lưu mẫu vẫn dùng chung bộ của phòng tắm
var WCX = '';
function hinhP(p) { return p === 'tam' && WCX ? WCX : p; }
function tenDay(p) { return p === 'tam' && WCX ? WC_TV[WCX].ngan : tenPhong(p); }
function tenCachDay(p) { return !hinhLaWC(p) && PHONG_CACH[CACH[p]] ? PHONG_CACH[CACH[p]].ten : ''; }
function hinhLaWC(p) { return hinhP(p) !== p; }
// Diện tích theo phòng mẫu, trừ phần bị vùng sau che. Phòng tắm cộng thêm mặt tường có cửa.
function m2Mau(p) {
  if (p === 'vuon') return M2_VUON;
  var b = Object.assign({}, BO[p]), gop = p === 'tam' && b.duoi && (!b.tren || b.dai); if (gop) { b.tren = b.duoi; if (b.dai) delete b.vien; }
  var o = VePhong.PHONG[hinhP(p)].o(b, CACH[p]).filter(function (r) { return !r.an && b[r.v]; }), kq = {};
  o.forEach(function (r, i) {
    var s = r.w * r.h;
    o.slice(i + 1).forEach(function (q) {
      if (q.m !== r.m) return;
      s -= Math.max(0, Math.min(r.x + r.w, q.x + q.w) - Math.max(r.x, q.x)) * Math.max(0, Math.min(r.y + r.h, q.y + q.h) - Math.max(r.y, q.y));
    });
    if (p === 'tam' && r.m === 'sau' && r.v !== 'nhan') s += (r.w - 800) * r.h + (r.v === 'tren' ? 800 * 500 : 0); // cửa 0,8 × 2,1 m
    var v = gop && r.v === 'tren' ? 'duoi' : r.v;
    kq[v] = (kq[v] || 0) + s / 1e6;
  });
  return kq;
}
function tinh(p) {
  var mau = m2Mau(p), hang = [], tong = 0;
  VUNG[p].forEach(function (x) {
    var b = BO[p][x[0]]; if (!b) return;
    var m2 = M2[p][x[0]] != null ? M2[p][x[0]] : Math.round((mau[x[0]] || 0) * 10) / 10;
    // Tiền tính theo m² (m² cần mua = m² vùng + hao hụt) × giá/m². Số viên, số thùng chỉ để tham khảo khi đặt hàng.
    var dt = b.g.rong * b.g.dai / 1e6, mua = m2 * (1 + HAO[b.kieu] / 100), vien = Math.ceil(mua / dt - 1e-6);
    var thung = b.g.vien ? Math.ceil(vien / b.g.vien) : 0, t = mua * b.g.gia;
    tong += t;
    hang.push({ v: x[0], ten: x[1], b: b, m2: m2, mua: mua, vien: vien, thung: thung, tien: t, lienHe: !b.g.gia });
  });
  daiTinh(p, mau, hang).forEach(function (h) { tong += h.tien; hang.push(h); });
  return { hang: hang, tong: tong };
}
// Dải viền: đếm theo chiều dài tường có dải. Gạch cắt dải tính số viên cần cắt (1 viên cắt được mấy dải), không theo m²
function daiTinh(p, mau, hang) {
  var z = BO[p].dai, t = TUONG_CHINH[p], c = BO[p][t]; if (!z || !z.cfg || !c || !window.DaiVien || !mau.dai || z.cfg.kieu === 'chia3') return [];
  var H = VePhong.PHONG[hinhP(p)].R[1] * 1000, L = DaiVien.hang(z.cfg, H, DaiVien.caoHang(c), z.g), cao = L.reduce(function (s, x) { return s + x.h; }, 0); if (!cao) return [];
  var d = DaiVien.dem(z.cfg, z.g, mau.dai * 1e6 / cao, H, DaiVien.caoHang(c)), dt = z.g.rong * z.g.dai / 1e6, hao = 1 + HAO.thang / 100, r = [];
  var dong = function (ten, vien, m2, ghi) { vien = Math.ceil(vien * hao - 1e-6); var mua = vien * dt; r.push({ v: 'dai', ten: ten, ghi: ghi, b: z, m2: Math.round(m2 * 10) / 10, mua: mua, vien: vien, thung: z.g.vien ? Math.ceil(vien / z.g.vien) : 0, tien: mua * z.g.gia, lienHe: !z.g.gia }); };
  if (d.vienNguyen) dong('Dải viền nguyên viên', d.vienNguyen, d.soHang * Math.min(z.g.rong, z.g.dai) * (mau.dai * 1e6 / cao) / 1e6);
  if (d.vienDoi) dong('Dải viền cắt đôi', d.vienDoi, d.soDoi * d.hDoi * (mau.dai * 1e6 / cao) / 1e6, '1 viên cắt được 2 nửa ' + Math.round(d.hDoi / 10 * 10) / 10 + ' cm');
  if (d.dai) dong('Dải viền cắt dải', d.vienCat, d.soDai * d.t * (mau.dai * 1e6 / cao) / 1e6, '1 viên cắt được ' + d.dai1 + ' dải ' + Math.round(d.t / 10 * 10) / 10 + ' cm');
  return r;
}

/* ---------- vẽ hình ---------- */
function co() { var r = $('cv').getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, VePhong.NHE ? 1.75 : 2), k = Math.min(1, (VePhong.NHE ? 760 : 1200) / (r.width * d)); return [Math.max(1, r.width * d * k), Math.max(1, r.height * d * k)]; }
var lanVe = 0;
// Vừa chọn một mẫu: máy tính thì mở ảnh thực tế của mẫu đó (đủ 2 mẫu thì xem phòng phối chung),
// điện thoại luôn giữ phòng 3D, khách bấm nút "Ảnh thật của từng mã" mới xem ảnh
function laDienThoai() { return !!(window.matchMedia && matchMedia('(max-width:700px),(pointer:coarse) and (max-height:500px)').matches); }
function xemSauChon(g) { iAnh = 0; cheDo = !laDienThoai() && anhCua(g).length && !(GHIM.nen && GHIM.tuong) ? 'anh' : 'phong'; }
var dangBan = null; // đang lát gạch vào phòng: lưu ảnh, lưu mẫu phải chờ xong để hình đúng với mã
// Xem 360°: mở phần riêng (tải khi bấm lần đầu), gạch đổi trong đó được giữ lại khi đóng
function mo360(chuyen) {
  var p = phong, tai = window.Xem360 ? Promise.resolve() : new Promise(function (ok, loi) { var s = document.createElement('script'); s.src = 'xem-360.js'; s.onload = ok; s.onerror = function () { s.remove(); loi(); }; document.head.appendChild(s); });
  tai.then(function () {
    var t = TUONG_CHINH[p], vg = function (v) { return v === 'nen' ? 'nen' : t; }, lay = function (v) { if (BO[p][v]) return BO[p][v]; var g = tim(BO_CACH.sangam[p][v]); return dat(g, v, null); }, doiRoi = !!(chuyen && chuyen.xong);
    Xem360.mo({ phong: chuyen && chuyen.wc || hinhP(p), doiMau: function (q) { WCX = WC_TV[q] ? q : ''; doiRoi = true; }, cach: CACH[p] || 'sangam', tenCach: (PHONG_CACH[CACH[p]] || PHONG_CACH.sangam).ten, B: { nen: lay('nen'), tuong: lay(t) },
      ds: function (v) { var l = DS.filter(function (g) { return v === 'vien' ? GoiY.hopVung(g, 'tam', 'vien') : GoiY.hopVung(g, p, v === 'tren' ? t : vg(v)); }); return v === 'vien' ? l.sort(function (a, b) { return (b.congNang === 'TRANG_TRÍ') - (a.congNang === 'TRANG_TRÍ'); }) : l; },
      kieuLat: function (v, z) { return KieuLat.cach(z.g, kieuDuoc(z.g, v), v === 'nen'); }, doiLat: function (v, z) { if (v === 'nen' || v === 'tuong') { BO[p][vg(v)] = z; if (p === 'tam' && v === 'tuong' && BO[p].tren && BO[p].tren.g === z.g) BO[p].tren = Object.assign({}, z); doiRoi = true; } }, gan: function () { return GAN; },
      chon: function (v, g, tu) { if (!tu) demPhoi(g, p); if (v === 'vien' || v === 'tren') return dat(g, v, null); var k = vg(v); BO[p][k] = dat(g, k, BO[p][k]); ghim(p, k, g); if (v === 'nen') vong = 0; else if (p === 'tam') { delete BO[p].tren; delete BO[p].nhan; } doiRoi = true; return BO[p][k]; },
      luu: function (anh, tu) { return luuPhong(anh, tu); },
      guiLink: function (B, c, chup, hai) {
        var rg = c && [c.vien, c.tren].map(function (z) { return z && z.g; }).find(function (g) { return g && g.rieng; }); if (rg) return bao(loiRieng(rg));
        var doan = function (B, c) { var m = nen1(B), x = [m.nen, m.tuong]; if (c) { m = nen1({ vien: c.vien, tren: c.tren }); x.push(m.vien, m.tren); if (c.cfg && window.DaiVien) x.push(DaiVien.ma(c.cfg)); } return x.map(function (a) { return typeof a === 'string' ? a : a.join('_').replace(/\+/g, 'c'); }).join('.'); };
        // Đang xem nhà vệ sinh nhỏ (dùng chung gạch phòng tắm): link vẫn qua trang phòng tắm, phần sau dấu # mới là phòng khách sẽ thấy
        var dangO = document.querySelector('#x360 .x-phong [aria-pressed="true"]'), q = dangO && WC_TV[dangO.dataset.p] ? dangO.dataset.p : p;
        var k = CACH[p] || 'sangam', u = location.origin + location.pathname.replace(/[^/]*$/, '') + 'xem/' + p + '-' + k + '.html#' + q + '.' + k + '.';
        return guiLink360(u + (hai ? doan(hai[0].B, hai[0].chia3) + '~' + doan(hai[1].B, hai[1].chia3) : doan(B, c)) + Xem360.linkBay(), p, B, chup, k, null, hai); },
      chuyen: doiRoi, xong: chuyen && chuyen.xong, tour: chuyen && chuyen.tour, raNgoai: chuyen && chuyen.raNgoai, chia3: chuyen && chuyen.chia3 || (BO[p].dai && BO[p].dai.cfg ? { bat: true, vien: BO[p].dai, tren: lay(t), cfg: BO[p].dai.cfg, kt: KT[p] } : undefined), tin: chuyen && chuyen.tin, hao: HAO.thang, tien: tinhTien,
      daiVien: function (c) { if (c && c.bat && c.cfg && c.cfg.kieu !== 'chia3') { BO[p].dai = Object.assign({}, c.vien, { cfg: c.cfg }); if (c.kt) { KT[p] = c.kt; nho('kt', KT); } } else delete BO[p].dai; doiRoi = true; },
      // Chuyển phòng trong 360°: phòng mới dùng đúng gạch và phong cách đang xem (mẫu không hợp phòng mới thì giữ mẫu của phòng đó)
      // Hai nhà vệ sinh (WC_TV) dùng bộ gạch của phòng tắm: app coi là phòng tắm đang hiện mẫu đó
      doiPhong: function (p2, B, c, xong) {
        var wc = WC_TV[p2] ? p2 : ''; if (wc) p2 = 'tam';
        var st = CACH[p] || 'sangam', t2 = TUONG_CHINH[p2]; if (BO_CACH[st][p2] && CACH[p2] !== st) { BO[p2] = boCach(st, p2); CACH[p2] = st; M2[p2] = {}; }
        // Nhớ mẫu khách muốn: qua phòng không hợp thì tạm dùng mẫu của phòng đó, sang phòng hợp lại hiện đúng mẫu đã chọn
        var kho = chuyen && chuyen.muon || {}, muon = {}, tin = [];
        [['nen', B.nen, 'nen', 'Gạch nền'], [t2, B.tuong, 'tuong', 'Gạch tường']].forEach(function (a) {
          var k = kho[a[2]], z = k && k.tam === a[1].g.ma ? k.z : a[1]; muon[a[2]] = { z: z };
          if (GoiY.hopVung(z.g, p2, a[0])) BO[p2][a[0]] = Object.assign({}, z); else if (BO[p2][a[0]]) { muon[a[2]].tam = BO[p2][a[0]].g.ma; tin.push(a[3] + ' ' + z.g.ma); }
        }); if (p2 === 'tam') { delete BO[p2].tren; delete BO[p2].nhan; }
        phong = p2; WCX = wc; vung = 'nen'; loai = 'tat'; vong = 0; hien = 9; iAnh = 0; mo360({ chia3: c, xong: xong, muon: muon, tour: chuyen && chuyen.tour, raNgoai: chuyen && chuyen.raNgoai, tin: tin.length ? tin.join(', ') + ' không hợp ' + tenDay(p2).toLowerCase() + ', đang dùng mẫu khác.' : '' });
      },
      dong: function () { if (doiRoi) { cheDo = 'phong'; doi(true); } } });
  }).catch(function (e) { if (e) console.error(e); bao('Chưa mở được xem 360°. Kiểm tra mạng rồi thử lại.'); });
}
// Link xem 360° gửi khách: mở trang xem.html, không cần đăng nhập, chỉ xoay xem với đúng gạch đã chọn
// Gửi link 360° một lần. Có máy chủ link360: lưu ảnh góc đang xem (đúng gạch, có logo) để khung Zalo hiện đúng; không có thì khung hiện ảnh mẫu của phòng.
var linkSan = {};
// Các vùng thật sự có lát gạch trong cảnh: [tên vùng, gạch]. Nhà mẫu có thể lát thêm gạch phối kèm, hoặc không có tường mặt tiền
function vungGui(p, B, phoi) {
  var n = laNgoai(p), V = [[n ? (p === 'pho' ? 'Vỉa hè' : 'Nền sân') : 'Nền', B.nen.g]];
  if (phoi) V = V.concat(phoi.kem());
  if (!phoi || phoi.coTuong()) V.push([n ? 'Mặt tiền' : 'Tường', B.tuong.g]);
  return V;
}
// Máy chủ link360 chỉ nhận các phòng, nhà mẫu m01–m16, và phần sau dấu # phải bắt đầu đúng tên phòng đó, không có dấu %. Mẫu làm sau (m17 trở đi, hai nhà vệ sinh, phòng Tạo Dự Án Riêng)
// gửi nhờ tên sân vườn, phòng tắm hoặc phòng khách, link thật gói sau "0_". Trang xem của ba phòng đó mở gói rồi sang đúng mẫu, nên thêm mẫu mới không phải sửa máy chủ.
function goiMayChu(p, cach, h) {
  if (/^(khach|ngu|bep|tam|san|pho|m0\d|m1[0-6])$/.test(p) && h.indexOf(p + '.' + cach + '.') === 0 && /^[\w.~!-]+$/.test(h)) return { p: p, h: h };
  var q = p === 'tam' ? 'tam' : laNgoai(p) ? 'san' : 'khach';
  return { p: q, h: q + '.' + cach + '.0_' + btoa(h).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') };
}
// Gạch tự chụp (gach-rieng.js) chỉ có trên máy này, người nhận link không thấy được
function loiRieng(g) { return 'Gạch ' + g.ma + ' là ảnh bạn tự chụp, chỉ có trên máy này nên không gửi link được. Bạn bấm Tải ảnh hoặc Chia sẻ Zalo để gửi hình. Nếu viên này trùng mã có sẵn, mở Thêm ảnh gạch, bấm Sửa rồi chọn đúng mã là gửi link được.'; }
function coRieng(p) { return tinh(p).hang.some(function (h) { return h.b.g.rieng; }); }
// tenDA: tên dự án riêng (nếu có)
function guiLink360(u, p, B, chup, cach, phoi, hai, tenDA) {
  var V = vungGui(p, B, phoi), rg = V.map(function (r) { return r[1]; }).concat(hai ? [hai[0].B.nen.g, hai[0].B.tuong.g, hai[1].B.nen.g, hai[1].B.tuong.g] : []).find(function (g) { return g && g.rieng; }); if (rg) return bao(loiRieng(rg));
  var ca = [B.nen, B.tuong].concat(hai ? [hai[0].B.nen, hai[0].B.tuong, hai[1].B.nen, hai[1].B.tuong] : []).filter(function (z) { return z && z.g.chuaAnh; })[0]; if (ca) return bao('Mã ' + ca.g.ma + ' chưa có ảnh trong app nên chưa gửi link 360° được.');
  var tenP = tenDA ? 'Dự án ' + tenDA : tenPhong(p), s = tenDA ? tenP + ' 360°, gạch nền ' + B.nen.g.ma + ', gạch tường ' + B.tuong.g.ma + '. Bấm link để xoay xem khắp phòng:' : laNgoai(p) ? tenPhong(p) + ' 360°, gạch ' + V.map(function (r) { return r[0].toLowerCase() + ' ' + r[1].ma; }).join(', ') + '. Bấm link để xoay nhìn quanh:' : hai ? tenPhong(p) + ' 360°, 2 mẫu phối. ' + hai.map(function (m, i) { return 'Mẫu ' + (i + 1) + ': gạch nền ' + m.B.nen.g.ma + ', gạch tường ' + m.B.tuong.g.ma; }).join('. ') + '. Bấm link để xoay xem và đổi qua lại hai mẫu:' : tenPhong(p) + ' 360°, gạch nền ' + B.nen.g.ma + ', gạch tường ' + B.tuong.g.ma + '. Bấm link để xoay xem khắp phòng:', da = 'Đã chép link, dán vào Zalo gửi khách', dt = /Android|iPhone|iPad/i.test(navigator.userAgent) && navigator.share;
  // Điện thoại: gửi chữ + link (Zalo bỏ chữ khi kèm tệp ảnh, nên ảnh đi theo khung xem trước của link: máy chủ link360 lưu ảnh góc đang xem).
  // Máy tính: lưu ảnh về máy và chép chữ + link
  var gui = function (l, f) {
    if (dt) return navigator.share({ title: (tenDA || laNgoai(p) ? tenP : 'Phòng') + ' 360° · Phối Gạch Đồng Tâm', text: s + '\n' + l }).then(function () { return ''; }, function (e) { if (e && e.name === 'AbortError') return ''; if (e && e.name === 'NotAllowedError') return 'Ảnh đã sẵn sàng, bấm Gửi link 360° lần nữa để gửi'; return chep(l).then(function () { return da; }); });
    if (f) taiVe(f);
    // Máy tính: Safari (MacBook) không cho chép tự động sau khi chờ tạo link, nên luôn hiện hộp có link và nút Chép link
    hopLink(s + '\n' + l, f, tenDA ? 'Link dự án ' + tenDA : ''); return chep(s + '\n' + l).then(function () { return ''; }, function () { return ''; });
  };
  var tep = function (d) { if (!d) return null; try { var b = atob(d.split(',')[1]), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return new File([a], 'phong-360-' + p + '.jpg', { type: 'image/jpeg' }); } catch (e) { return null; } };
  if (!chup) return gui(u);
  if (linkSan[u]) return gui(linkSan[u].l, linkSan[u].f);
  return anhKhung(p, cach, V, chup, tenDA).then(function (anh) {
    var f = tep(anh); if (!anh || !CAU_HINH.link360) { if (f) linkSan[u] = { l: u, f: f }; return gui(u, f); }
    var h = u.slice(u.indexOf('#') + 1), may = CAU_HINH.link360.replace(/\/$/, ''), goi = goiMayChu(p, cach, h);
    var huy = new AbortController(); setTimeout(function () { huy.abort(); }, 8000);
    return fetch(may + '/up', { signal: huy.signal, method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ anh: anh, p: goi.p, c: cach, t: tenDA ? tenP.slice(0, 40) : (PHONG_CACH[cach] || {}).ten || '', h: goi.h }) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) { linkSan[u] = { l: may + '/x/' + d.id, f: f }; return gui(linkSan[u].l, f); }, function () { return gui(u, f); });
  });
}
// anh: tệp ảnh góc đang xem. Có ảnh thì hiện ảnh và nút Chép ảnh, vì Zalo máy tính không nhận ảnh và chữ trong một lần dán
function hopLink(t, anh, tieuDe) {
  var cu = document.getElementById('hop-link'); if (cu) cu.remove();
  var h = document.createElement('div'); h.id = 'hop-link'; h.setAttribute('role', 'dialog'); h.setAttribute('aria-label', tieuDe || 'Link xem 360 độ');
  h.style.cssText = 'position:fixed;inset:0;z-index:300;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px;font:14px/1.45 "Be Vietnam Pro",system-ui,sans-serif';
  h.innerHTML = '<div style="background:#fff;color:#2A2218;border-radius:16px;max-width:520px;width:100%;padding:18px;box-shadow:0 20px 60px rgba(0,0,0,.4)"><b style="font-size:16px;color:#7A5214">' + (tieuDe || 'Link xem 360° đã sẵn sàng') + '</b><p style="margin:6px 0 10px;color:#6B5D45">' + (anh ? 'Bấm Chép ảnh, sang Zalo bấm Ctrl+V. Rồi quay lại bấm Chép link, sang Zalo bấm Ctrl+V lần nữa. Ảnh cũng đã lưu vào máy.' : 'Bấm Chép link rồi dán vào Zalo gửi khách.') + '</p>' + (anh ? '<img alt="Ảnh gửi kèm link" style="display:block;width:100%;max-height:34vh;object-fit:contain;border-radius:10px;margin-bottom:10px;background:#15161a">' : '') + '<textarea readonly style="width:100%;box-sizing:border-box;min-height:96px;border:1px solid #D9CBAE;border-radius:10px;padding:8px;font:inherit;font-size:13px;color:#2A2218;background:#FFFDF9"></textarea><div style="display:flex;gap:8px;justify-content:flex-end;margin-top:10px"><button data-d style="border:1px solid #D9CBAE;background:#fff;border-radius:10px;padding:9px 16px;font:inherit;font-weight:600;cursor:pointer;color:#5A4C36">Đóng</button>' + (anh && chepAnhDuoc() ? '<button data-a style="border:0;background:#8C5F1E;color:#fff;border-radius:10px;padding:9px 18px;font:inherit;font-weight:600;cursor:pointer">Chép ảnh</button>' : '') + '<button data-c style="border:0;background:#8C5F1E;color:#fff;border-radius:10px;padding:9px 18px;font:inherit;font-weight:600;cursor:pointer">Chép link</button></div></div>';
  var ta = h.querySelector('textarea'); ta.value = t; document.body.appendChild(h);
  var ua = anh && URL.createObjectURL(anh); if (ua) h.querySelector('img').src = ua;
  var dong = function () { h.remove(); if (ua) URL.revokeObjectURL(ua); removeEventListener('keydown', phim, true); }, phim = function (e) { if (e.key === 'Escape') { e.stopPropagation(); dong(); } };
  addEventListener('keydown', phim, true);
  h.onclick = function (e) {
    if (e.target === h || e.target.hasAttribute('data-d')) return dong();
    var b = e.target;
    if (b.hasAttribute('data-a')) return void navigator.clipboard.write([new ClipboardItem({ 'image/png': anhPng(anh) })]).then(function () { b.textContent = 'Đã chép ảnh ✓'; setTimeout(function () { b.textContent = 'Chép ảnh'; }, 4000); }, function () { b.textContent = 'Chưa chép được, kéo ảnh đã lưu vào Zalo'; });
    if (!b.hasAttribute('data-c')) return;
    ta.focus(); ta.select(); var xong = function () { b.textContent = 'Đã chép ✓'; setTimeout(dong, 900); };
    (navigator.clipboard && window.isSecureContext ? navigator.clipboard.writeText(t) : Promise.reject()).then(xong, function () { try { if (document.execCommand('copy')) return xong(); } catch (x) {} b.textContent = 'Bấm Cmd+C (Ctrl+C) để chép'; });
  };
  setTimeout(function () { (h.querySelector('[data-a]') || h.querySelector('[data-c]')).focus(); }, 30);
}
function chepAnhDuoc() { return !!(window.isSecureContext && window.ClipboardItem && navigator.clipboard && navigator.clipboard.write); }
// Bộ nhớ tạm của trình duyệt chỉ nhận ảnh PNG
function anhPng(f) {
  return createImageBitmap(f).then(function (m) { var c = document.createElement('canvas'); c.width = m.width; c.height = m.height; c.getContext('2d').drawImage(m, 0, 0); return new Promise(function (ok, loi) { c.toBlob(function (b) { b ? ok(b) : loi(new Error('PNG')); }, 'image/png'); }); });
}
// Ảnh khung 1200×630: góc đang xem + logo + tên phòng, phong cách + mã gạch nền, tường
function anhKhung(p, cach, V, chup, da) {
  var du = V.length > 5 ? V.length - 4 : 0; if (du) V = V.slice(0, 4);
  var tai = function (u) { return new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = u; }); };
  return chup().then(function (b) {
    if (!b) return null; var u = URL.createObjectURL(b);
    return Promise.all([tai(u), tai('icon-192.png')].concat(V.map(function (r) { return r[1].anh && r[1].anh[0] ? tai(r[1].anh[0]) : null; }))).then(function (A) {
      URL.revokeObjectURL(u); var im = A[0]; if (!im) return null;
      var W = 1200, H = 630, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d'), k = Math.max(W / im.width, H / im.height);
      x.drawImage(im, (W - im.width * k) / 2, (H - im.height * k) / 2, im.width * k, im.height * k);
      var cao = V.length > 2 ? 90 + (V.length + (du ? 1 : 0)) * 46 : 190, g = x.createLinearGradient(0, H - cao, 0, H); g.addColorStop(0, 'rgba(15,16,18,0)'); g.addColorStop(0.4, 'rgba(15,16,18,.82)'); g.addColorStop(1, 'rgba(15,16,18,.9)'); x.fillStyle = g; x.fillRect(0, H - cao, W, cao);
      var bo = function (X, Y, w, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + w, r); x.arcTo(X + w, Y + w, X, Y + w, r); x.arcTo(X, Y + w, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); };
      if (A[1]) { x.save(); bo(32, H - 140, 108, 22); x.clip(); x.drawImage(A[1], 32, H - 140, 108, 108); x.restore(); }
      var cat = function (t, w) { if (x.measureText(t).width <= w) return t; while (t.length > 1 && x.measureText(t + '…').width > w) t = t.slice(0, -1); return t + '…'; };
      x.textBaseline = 'alphabetic'; x.fillStyle = '#EBD7AE'; var td = da ? 'Dự án ' + da : tenPhong(p) + ' 360°' + (laNgoai(p) ? '' : ' · ' + ((PHONG_CACH[cach] || {}).ten || '')), cd = 41; do { x.font = '700 ' + (--cd) + 'px "Be Vietnam Pro",system-ui,sans-serif'; } while (cd > 26 && x.measureText(td).width > 600); x.fillText(cat(td, 602), 162, H - 88);
      x.fillStyle = '#E8E4DC'; x.font = '400 24px "Be Vietnam Pro",system-ui,sans-serif'; x.fillText('Phối Gạch · Đồng Tâm', 164, H - 46);
      var hang = V.map(function (r, i) { return [r[0], r[1].ma, A[2 + i]]; }); if (du) hang.push(['Và', du + ' mã khác', null]);
      // 1 hoặc 2 mã: hàng lớn như cũ. Từ 3 mã: hàng nhỏ hơn, xếp từ dưới lên
      if (hang.length > 2) hang.forEach(function (r, i) {
        var X = 790, Y = H - 20 - (hang.length - i) * 46; if (r[2]) { x.save(); bo(X, Y, 38, 6); x.clip(); x.drawImage(r[2], X, Y, 38, 38); x.restore(); }
        x.fillStyle = '#C9C3B8'; x.font = '400 15px "Be Vietnam Pro",system-ui,sans-serif'; x.fillText(cat(r[0], 340), X + 50, Y + 14); x.fillStyle = '#fff'; var co = 20; do { x.font = '700 ' + (--co) + 'px "Be Vietnam Pro",system-ui,sans-serif'; } while (co > 13 && x.measureText(r[1]).width > 340); x.fillText(cat(r[1], 342), X + 50, Y + 35);
      });
      else hang.forEach(function (r, i) {
        var X = 790, Y = H - (hang.length > 1 ? 150 : 118) + i * 64; if (r[2]) { x.save(); bo(X, Y, 52, 8); x.clip(); x.drawImage(r[2], X, Y, 52, 52); x.restore(); }
        x.fillStyle = '#C9C3B8'; x.font = '400 18px "Be Vietnam Pro",system-ui,sans-serif'; x.fillText(r[0], X + 64, Y + 20); x.fillStyle = '#fff'; var co = 23; do { x.font = '700 ' + (--co) + 'px "Be Vietnam Pro",system-ui,sans-serif'; } while (co > 13 && x.measureText(r[1]).width > 330); x.fillText(cat(r[1], 332), X + 64, Y + 46);
      });
      var q = 0.85, d = c.toDataURL('image/jpeg', q); while (d.length > 600000 && q > 0.5) { q -= 0.1; d = c.toDataURL('image/jpeg', q); } return d;
    });
  }).catch(function () { return null; });
}
var CO_360 = { khach: 1, ngu: 1, bep: 1, tam: 1 };
function dungHinh() { var h = dangBan = dungHinh1(), x = function () { if (dangBan === h) dangBan = null; }; h.then(x, x); return h; }
function dungHinh1() {
  var lan = ++lanVe;
  if (veAnhThat()) { $('dang').hidden = true; return Promise.resolve(); }
  clearTimeout(henNet); henNet = 0; bv.thoi(); // hình cũ đang vẽ dở thì thôi, sắp có hình mới
  $('dang').hidden = false;
  var laWC = hinhLaWC(phong); bv.tuong = CACH[phong] && !laWC ? PHONG_CACH[CACH[phong]].tuong : null; bv.cach = laWC ? null : CACH[phong] || null;
  return bv.lat(hinhP(phong), boVe()).then(function (thieu) {
    if (thieu === false || lan !== lanVe) return;
    if (thieu.length) bao(thieu.length > 1 ? 'Chưa tải được ảnh ' + thieu.length + ' mẫu gạch, đang vẽ bằng màu gần đúng.' : 'Chưa tải được ảnh ' + thieu[0] + ', đang vẽ bằng màu gần đúng.');
    henTaiTruoc(); return veHien(function () { return lan === lanVe; });
  }).then(function () { if (lan === lanVe) $('dang').hidden = true; })
    .catch(function (e) { console.error(e); $('dang').hidden = true; bao('Chưa dựng được hình. Kiểm tra mạng rồi thử lại.'); });
}
// Hình đang xem xong rồi thì tải sẵn phía sau: phong cách khác của phòng này, hai góc bên, rồi các phòng khác
var henTruoc, daTruoc = {}, lanTruoc = 0;
function henTaiTruoc() {
  var mang = navigator.connection || {}; if (mang.saveData || /2g/.test(mang.effectiveType || '')) return;
  clearTimeout(henTruoc); var lan = ++lanTruoc, ds = [], p0 = phong, c0 = CACH[p0];
  var gach = function (st, p) { var b = boCach(st, p); return Object.keys(b).map(function (v) { return b[v].g; }); };
  var them = function (p, g, st, t) { ds.push([p, g, st, t]); };
  cachCua(p0).forEach(function (st) { if (st !== c0) them(p0, 1, st, gach(st, p0)); });
  var h0 = hinhP(p0); if (h0 !== p0) c0 = null; them(h0, 0, c0, []); them(h0, 2, c0, []); if (p0 === 'tam') Object.keys(WC_TV).forEach(function (k) { if (k !== h0) them(k, 1, null, []); });
  ['tam', 'bep', 'ngu', 'khach'].forEach(function (p) { if (p !== p0) them(p, 1, CACH[p], Object.keys(BO[p]).filter(function (v) { return BO[p][v]; }).map(function (v) { return BO[p][v].g; })); });
  henTruoc = setTimeout(function tiep() {
    var x; while ((x = ds.shift()) && daTruoc[x.slice(0, 3)]); if (lan !== lanTruoc) return; if (!x) return VePhong.khiRanh(function () { if (lan === lanTruoc) tai360Truoc(h0, CACH[p0]); });
    VePhong.khiRanh(function () { if (lan !== lanTruoc) return; VePhong.taiTruoc(x[0], x[1], x[2], x[3]).then(function () { daTruoc[x.slice(0, 3)] = 1; setTimeout(tiep, 30); }, function () {}); });
  }, 400);
}
// Cuối cùng tải sẵn phần xem 360° của phòng đang mở (khoảng 0,7 MB) để bấm nút 360° là vào ngay
function tai360Truoc(p, c) {
  if (!CO_360[p] && !WC_TV[p]) return;
  (window.Xem360 ? Promise.resolve() : napJS(['xem-360.js'])).then(function () { Xem360.taiTruoc(p, c, true); }, function () {});
}
// Vẽ nhanh bản nhỏ trước cho thấy ngay, rồi vẽ nét ở khung hình sau
var henNet = 0;
// Ảnh sắp lưu hay gửi đi phải là bản nét: đang vẽ dở thì vẽ nốt ngay
function veNet() { if (henNet || bv.dangVe()) veLai(); }
function veLai(nhanh, hien) {
  if ($('cv').hidden) return; var c = co(); clearTimeout(henNet); henNet = 0;
  if (nhanh && c[0] > 420) bv.ve(c[0] / 2, c[1] / 2, function () { if (hien) hien(); henNet = setTimeout(function () { henNet = 0; if (!$('cv').hidden) { var d = co(); bv.ve(d[0], d[1], function () {}); } }, 30); });
  else bv.ve(c[0], c[1]);
}
// Vẽ rồi chờ tới khi hình đã hiện, để chữ "đang dựng hình" không tắt lúc khung còn trống (máy chậm). con: false là đã có lượt vẽ mới hơn, khỏi chờ
function veHien(con) {
  return new Promise(function (ok) {
    veLai(true, ok); (function cho() { if (!con() || !bv.dangVe()) ok(); else setTimeout(cho, 40); })();
  });
}
/* ---------- ảnh phối thực tế ---------- */
// Xem riêng từng mã: khách vừa đổi mẫu nào thì hiện ảnh thật của mẫu đó, bấm thẻ mã để xem mẫu kia
var vAnh = null, maTruoc = null;
function maCoAnh() {
  var b = BO[phong], co = {}; return [vung].concat(VUNG[phong].map(function (x) { return x[0]; })).filter(function (v) { var z = b[v]; if (!z || co[z.g.ma] || !anhCua(z.g).length) return false; return (co[z.g.ma] = 1); })
    .sort(function (x, y) { return thuTu(x) - thuTu(y); });
}
function thuTu(v) { return VUNG[phong].findIndex(function (x) { return x[0] === v; }); }
function vungAnh() {
  var ds = maCoAnh(), b = BO[phong], nay = { p: phong, vung: vung, m: {} };
  Object.keys(b).forEach(function (v) { if (b[v]) nay.m[v] = b[v].g.ma; });
  if (!maTruoc || maTruoc.p !== phong || maTruoc.vung !== vung) vAnh = null;
  if (maTruoc && maTruoc.p === phong) ds.forEach(function (v) { if (maTruoc.m[v] !== nay.m[v]) vAnh = v; });
  maTruoc = nay;
  if (ds.indexOf(vAnh) < 0) vAnh = ds.indexOf(vung) >= 0 ? vung : ds[0] || null;
  return vAnh;
}
function gomAnh() {
  var v = vungAnh(); if (!v) return [];
  var g = BO[phong][v].g; return anhCua(g).map(function (a) { return { f: a.f, mat: a.mat, ma: g.ma }; }).sort(function (a, c) { return a.mat - c.mat; }); // ảnh phối cảnh trước, ảnh mặt gạch sau
}
function veAnhThat() {
  dsAnh = gomAnh(); var n = dsAnh.length, vuon = phong === 'vuon', hien = vuon || (cheDo === 'anh' && n > 0);
  $('so-anh').textContent = n || ''; $('cd-anh').disabled = !n; $('che-do').hidden = vuon; $('nut-360').hidden = $('nut-hu').hidden = !CO_360[phong];
  var nutAnh = $('cd-anh').querySelector('.ah'); nutAnh.hidden = !n; if (n) { nutAnh.style.backgroundImage = 'url(anh-phoi/nho/' + dsAnh[0].f + ')'; $('cd-anh').title = 'Ảnh thật của ' + dsAnh[0].ma; }
  $('che-do').querySelectorAll('[data-c]').forEach(function (b) { b.setAttribute('aria-selected', String((b.dataset.c === 'anh') === hien)); });
  $('anh-that').hidden = !hien; $('cv').hidden = hien; $('g-trai').hidden = $('g-phai').hidden = hien; $('meo').hidden = hien || !!$('meo').dataset.tat;
  if (!hien) return false;
  var im = $('at-img');
  var ds = n ? maCoAnh() : []; $('at-ma').hidden = !n; $('at-nhan').hidden = !!n;
  if (!n) {
    var z = BO[phong][vung] || BO[phong].nen; im.style.background = ''; im.onload = null; im.src = z ? z.g.anh[0] : '';
    $('at-nhan').textContent = z ? z.g.ma + ': chưa có ảnh phối cảnh, đang xem mặt gạch' : 'Chọn một mẫu gạch bên dưới';
    $('at-nho').innerHTML = ''; $('at-trai').hidden = $('at-phai').hidden = true; return true;
  }
  if (iAnh >= n || iAnh < 0) iAnh = 0;
  hinhThat(im, dsAnh[iAnh].f); var a = dsAnh[iAnh];
  $('at-ma').innerHTML = ds.map(function (v) {
    var g = BO[phong][v].g, k = anhCua(g), d = v === vAnh, o = k.filter(function (x) { return !x.mat; })[0] || k[0];
    return '<button data-v="' + v + '" aria-pressed="' + d + '"><i style="background-image:url(anh-phoi/nho/' + o.f + ')"></i><span><small>' + tenVung(phong, v) + '</small><b>' + esc(g.ma) + '</b><em>' + (d ? (a.mat ? 'Mặt gạch ' : 'Ảnh phối thật ') + (iAnh + 1) + '/' + n : k.length + ' ảnh thật') + '</em></span></button>';
  }).join('');
  $('at-trai').hidden = $('at-phai').hidden = n < 2;
  $('at-nho').innerHTML = n < 2 ? '' : dsAnh.map(function (x, i) { return '<button data-a="' + i + '" aria-label="Ảnh ' + (i + 1) + '" aria-current="' + (i === iAnh) + '" style="background-image:url(anh-phoi/nho/' + x.f + ')"></button>'; }).join('');
  var nut = $('at-nho').children[iAnh]; if (nut && nut.scrollIntoView) nut.scrollIntoView({ block: 'nearest', inline: 'center' });
  return true;
}
// Ảnh thật: hiện ngay ảnh nhỏ (nền), ảnh nét tải xong thì đè lên; rồi tải sẵn ảnh kế và ảnh trước để bấm là có
function hinhThat(im, f) {
  var u = 'anh-phoi/' + f; if (im.getAttribute('src') === u) return;
  im.style.background = 'url("anh-phoi/nho/' + f + '") center/contain no-repeat'; im.style.color = 'transparent'; im.removeAttribute('src');
  im.onload = function () {
    im.style.background = ''; var mang = navigator.connection || {}, n = dsAnh.length; if (mang.saveData || n < 2) return;
    [1, n - 1].forEach(function (k) { var x = dsAnh[(iAnh + k) % n]; if (x && x.f !== f) { var i = new Image(); i.crossOrigin = 'anonymous'; i.src = 'anh-phoi/' + x.f; } });
  };
  im.src = u;
}
function doiAnh(d) { if (dsAnh.length < 2) return; iAnh = (iAnh + d + dsAnh.length) % dsAnh.length; veAnhThat(); }
function nguonAnh() { if (!$('anh-that').hidden) return $('at-img'); veNet(); return $('cv'); }
// Đổi phòng hoặc phong cách: về góc giữa để thấy trọn thiết kế, giống ảnh nhỏ khách vừa bấm
function veGocGiua() { bv.goc = 1; $('g-trai').disabled = $('g-phai').disabled = false; }
function xoay(d) {
  var g = Math.max(0, Math.min(2, bv.goc + d)); if (g === bv.goc) return;
  $('dang').hidden = false; bv.xoay(g).then(function (ok) { if (!ok) return; var lan = lanVe, con = function () { return lan === lanVe && bv.goc === g; }; veHien(con).then(function () { if (con()) $('dang').hidden = true; }); });
  $('g-trai').disabled = g === 0; $('g-phai').disabled = g === 2;
}

/* ---------- giao diện ---------- */
var NHOM_PHONG = [['Sinh hoạt', ['khach', 'ngu']], ['Bếp & phòng tắm', ['bep', 'tam']], ['Ngoài trời', ['vuon']]];
function nutWC(p, hinh, phu) { return p !== 'tam' ? '' : Object.keys(WC_TV).filter(function (k) { return WC_TV[k].thanh; }).map(function (k) { return '<button role="tab" data-wc="' + k + '" aria-selected="' + hinhLaWC(phong) + '">' + hinh(k) + '<span>' + WC_TV[k].thanh + phu + '</span></button>'; }).join(''); }
function vePhongTab() {
  if (document.documentElement.classList.contains('cao-cap')) {
    $('phong').innerHTML = NHOM_PHONG.map(function (n) {
      return '<p class="nhom">' + n[0] + '</p>' + n[1].filter(function (p) { return VUNG[p]; }).map(function (p) {
        return nutWC(p, function (k) { return '<span class="anh-p" style="background-image:url(phong-cach-lon/mau-' + k + '-nho.webp)"></span>'; }, '<small>Nền · Gạch ốp tường · Dải viền</small>') + '<button role="tab" data-p="' + p + '" aria-selected="' + (p === phong && !hinhLaWC(p)) + '"><span class="anh-p" style="background-image:url(phong-cach/' + (CACH[p] || cachCua(p)[0]) + '-' + p + '.webp)"></span><span>' + tenPhong(p) + '<small>' + VUNG[p].map(function (x) { return x[1]; }).join(' · ') + '</small></span></button>';
      }).join('') + (n[1].indexOf('vuon') >= 0 ? '<button data-mt="1"><span class="anh-p" style="background-image:url(mat-tien/nho/m12.jpg)"></span><span>Mặt tiền &amp; sân vườn<small>Phối trên ảnh nhà mẫu · ốp tường · lát sân · tam cấp</small></span></button>' : '');
    }).join('');
    return;
  }
  $('phong').innerHTML = Object.keys(VUNG).map(function (p) { return nutWC(p, function () { return icon(ICON_PHONG.tam); }, '') + '<button role="tab" data-p="' + p + '" aria-selected="' + (p === phong && !hinhLaWC(p)) + '">' + icon(ICON_PHONG[p]) + '<span>' + tenPhong(p) + '</span></button>'; }).join('') + '<button data-mt="1">' + icon(ICON_MT) + '<span>Mặt tiền &amp; sân</span></button>';
}
// Dải viền & tính gạch: chọn kiểu dải, gạch dải, kích thước phòng; áp vào phòng 3D, 360° và bảng chi phí
var KT = nho('kt') || {};
// Kiểu dải viền nhớ theo phòng (dùng chung với 360°)
var KIEU_P = { tam: 'nua', khach: 'giuatran', ngu: 'xen', bep: 'xen' };
function cfgP(p) { try { var l = JSON.parse(localStorage.getItem('dv360')) || {}; if (l[p]) return l[p]; } catch (e) {} return window.DaiVien ? DaiVien.mac({ kieu: KIEU_P[p] || 'nua', t: KIEU_P[p] === 'giuatran' ? -2 : -4 }) : null; }
function luuP(p, c) { try { var l = JSON.parse(localStorage.getItem('dv360')) || {}; l[p] = c; localStorage.setItem('dv360', JSON.stringify(l)); } catch (e) {} }
function moDai() {
  var p = phong, t = TUONG_CHINH[p], c = BO[p][t], R = VePhong.PHONG[hinhP(p)].R; if (!c) return bao('Chọn gạch tường trước, rồi thêm dải viền.');
  DaiVien.mo({ chinh: c, nen: BO[p].nen, dam: BO[p].dai && BO[p].dai.g, cfg: BO[p].dai && BO[p].dai.cfg || cfgP(p), kt: KT[p] || { D: R[0], R: R[2], C: R[1], cua: 1.6 }, hao: HAO.thang, tien: tinhTien,
    ds: DS.filter(function (g) { return GoiY.hopVung(g, p, t); }),
    ap: function (cfg, g, kt) { luuP(p, cfg); var cu = BO[p].dai; BO[p].dai = Object.assign(dat(g, 'vien', null), { ron: cu ? cu.ron : c.ron, cfg: cfg }); KT[p] = kt; nho('kt', KT); doi(); bao('Đã thêm dải viền ' + g.ma + '.'); },
    tat: BO[p].dai ? function () { delete BO[p].dai; doi(); bao('Đã bỏ dải viền.'); } : null });
}
function veVung() {
  var dvM = phong === 'tam' && BO[phong].dai && BO[phong].dai.cfg && BO[phong].dai.cfg.kieu !== 'chia3';
  $('vung').innerHTML = [['tat', 'Tất cả']].concat(VUNG[phong].filter(function (x) { return (!dvM || (x[0] !== 'vien' && x[0] !== 'tren')) && (x[0] !== 'nhan' || !hinhLaWC(phong)); }).map(function (x) { return dvM && x[0] === 'duoi' ? ['duoi', 'Gạch ốp tường'] : x; })).map(function (x) {
    return '<button role="tab" data-v="' + x[0] + '" aria-selected="' + (x[0] === loai) + '">' + x[1] + '</button>';
  }).join('') + (TUONG_CHINH[phong] && phong !== 'vuon' && window.DaiVien ? '<button class="nut-dai" data-dai="1" aria-pressed="' + !!BO[phong].dai + '">' + (BO[phong].dai ? 'Dải viền ✓' : '+ Dải viền') + '</button>' : '');
  var b = BO[phong][vung]; $('tuy-ten').textContent = tenVung(phong, vung) + (b ? ': ' + b.g.ma : '');
}
function chips(k, ds, ten, dang) { return ds.map(function (v) { return '<button class="chip" data-k="' + k + '" data-x="' + v + '" aria-pressed="' + (String(v) === String(dang)) + '">' + ten[v] + '</button>'; }).join(''); }
function veChon() {
  var b = BO[phong][vung], t = tenVung(phong, vung), h;
  if (!b) h = '<div class="ten"><div><b>' + t + '</b><p>' + (vung === 'tren' ? 'Đang dùng tiếp gạch tường dưới. Chọn mẫu khác bên dưới nếu muốn.' : 'Chưa có gạch. Chọn một mẫu bên dưới.') + '</p></div></div>';
  else {
    var g = b.g, kd = kieuDuoc(g, vung);
    h = '<div class="ten"><div><b>' + t + ': ' + esc(g.ma) + '</b><p>' + cm(g) + ' cm, ' + chuMen(g) + (g.tinhNang === 'KHÁNG_KHUẨN' ? ', kháng khuẩn' : g.tinhNang === 'CHỐNG_TRƯỢT' ? ', chống trượt' : '') + (KHACH ? '' : '. ' + giaM2(g)) + (anhCua(g).length ? ' · ' + anhCua(g).length + ' ảnh thực tế' : '') + '</p></div>' + (vung !== 'nen' && vung !== 'duoi' ? '<button class="bo" data-k="bo">Bỏ ra</button>' : '') + '</div>';
    var cl = KieuLat.cach(g, kd, vung === 'nen'); if (cl.length > 1) h += '<div class="kl-hang" role="group" aria-label="Kiểu lát">' + cl.map(function (c) { return '<button data-k="lat" data-x="' + c.kieu + '|' + (c.ngang ? 1 : 0) + '" aria-pressed="' + KieuLat.dang(b, c) + '">' + KieuLat.hinh(g, c.kieu, c.ngang) + '<b>' + c.ten + '</b><small>' + c.phu + '</small></button>'; }).join('') + '</div>';
    h += '<div class="hang"><span class="nhan">Màu ron</span>' + chips('ron', Object.keys(TEN_RON), TEN_RON, b.ron) + '</div>';
  }
  $('dang-chon').innerHTML = h;
}
function khacVung() { return VUNG[phong].filter(function (x) { return x[0] !== vung && BO[phong][x[0]]; }).map(function (x) { return BO[phong][x[0]].g; }); }
function hopPhong(g) { return VUNG[phong].some(function (x) { return GoiY.hopVung(g, phong, x[0]); }); }
function dsHop() { return DS.filter(function (g) { return loai === 'tat' ? hopPhong(g) : GoiY.hopVung(g, phong, loai); }); }
// Bấm một mẫu ở thẻ "Tất cả": dùng cho vùng đang chọn nếu hợp, không thì vùng đầu tiên hợp
// Khách bấm "Thay đổi" ở thẻ gạch nền hay gạch tường: mẫu chọn tiếp theo vào đúng vùng đó, dù mẫu không thuộc loại khuyên dùng (có nhắc)
var epVung = null;
function vungCho(g) { if (epVung && epVung === loai) return loai; if (loai !== 'tat' && GoiY.hopVung(g, phong, loai)) return loai; if (loai === 'tat' && GoiY.hopVung(g, phong, 'nen')) return 'nen'; if (GoiY.hopVung(g, phong, vung)) return vung; var x = VUNG[phong].find(function (x) { return GoiY.hopVung(g, phong, x[0]); }); return x ? x[0] : vung; }
// Vùng đang mang mẫu g do khách chọn. Nền và tường chính tính theo mẫu đã chọn, gạch có sẵn của phòng không tính
function vungMang(g) {
  var mot = loai !== 'tat' && (epVung === loai || GoiY.hopVung(g, phong, loai));
  return VUNG[phong].find(function (x) { var z = BO[phong][x[0]], k = loaiGhim(phong, x[0]); return (!mot || x[0] === loai) && z && z.g.ma === g.ma && (k ? GHIM[k] === g.ma : x[0] === loai); });
}
function dangDung(g) { return !!vungMang(g); }
function veLoc() {
  var d = dsHop(), dem = function (f) { var o = {}; d.forEach(function (g) { var k = f(g); if (k) o[k] = (o[k] || 0) + 1; }); return o; };
  var dien = function (id, ten, o, nhan) {
    var cu = $(id).value, k = Object.keys(o).sort(function (a, b) { return o[b] - o[a]; });
    $(id).innerHTML = '<option value="">' + ten + '</option>' + k.map(function (x) { return '<option value="' + x + '">' + nhan(x) + ' (' + o[x] + ')</option>'; }).join('');
    $(id).value = o[cu] ? cu : '';
  };
  var dep = function (s) { s = s.replace(/^VÂN_/, '').replace(/_/g, ' ').toLowerCase(); return s.charAt(0).toUpperCase() + s.slice(1); };
  dien('l-kho', 'Kích thước', dem(function (g) { return cm(g); }), function (x) { return x; });
  dien('l-mau', 'Màu sắc', dem(function (g) { return g.mau; }), dep);
  dien('l-van', 'Vân gạch', dem(function (g) { return g.van; }), dep);
  dien('l-men', 'Bề mặt', dem(function (g) { return g.men; }), function (x) { var t = chuMen({ men: x }); return t.charAt(0).toUpperCase() + t.slice(1); });
}
function veGach() {
  var q = $('tim').value.trim(), k = $('l-kho').value, m = $('l-mau').value, v = $('l-van').value, mn = $('l-men').value, khac = khacVung(), kq = q ? timNhanh(q, 999) : null;
  // đang gõ tìm: tìm trong mọi loại gạch của phòng, không bó theo thẻ Nền/Tường
  var d = (kq ? DS.filter(hopPhong) : dsHop()).filter(function (g) { return (!kq || kq.indexOf(g) >= 0) && (!mn || g.men === mn) && (!k || cm(g) === k) && (!m || g.mau === m) && (!v || g.van === v) && (!chiAnh || anhCua(g).length); });
  // mẫu có ảnh thực tế được ưu tiên lên trước một chút
  if (!kq) d = d.map(function (g) { return { g: g, d: GoiY.diemChung(g, khac) + (anhCua(g).length ? 12 : 0) }; }).sort(function (a, b) { return b.d - a.d; }).map(function (x) { return x.g; });
  else d.sort(function (a, b) { return kq.indexOf(a) - kq.indexOf(b); });
  if (!kq) d = d.filter(function (g) { return g.rieng; }).concat(d.filter(function (g) { return !g.rieng; })); // ảnh tự chụp đứng trước cho dễ tìm
  // mẫu đang lát trong phòng luôn đứng đầu để bấm bỏ chọn được ngay
  if (!kq) { var dl = []; VUNG[phong].forEach(function (x) { var z = BO[phong][x[0]]; if (z && (loai === 'tat' || loai === x[0]) && dl.indexOf(z.g) < 0) dl.push(z.g); }); d = dl.concat(d.filter(function (g) { return dl.indexOf(g) < 0; })); }
  $('dem').innerHTML = kq ? d.length + ' mẫu khớp' : d.length + ' mẫu · cho <b>' + tenVung(phong, vung).toLowerCase() + '</b>';
  $('ds-gach').innerHTML = d.slice(0, hien).map(function (g) {
    var h = khac.some(function (x) { return GoiY.daPhoi(x, g); });
    return '<button class="the" data-ma="' + esc(g.ma) + '" aria-pressed="' + dangDung(g) + '"><i data-u="' + g.anh[0] + '" style="background-color:rgb(' + g.rgb + ')"></i>' + (h ? '<span class="dau">Hãng phối</span>' : g.chuaAnh ? '<span class="dau">Chưa có ảnh</span>' : '') + (anhCua(g).length ? '<span class="dau-anh" title="Có ảnh thực tế">' + ICON_ANH + anhCua(g).length + '</span>' : '') + '<span class="thich" role="button" tabindex="0" aria-label="Yêu thích" aria-pressed="' + laThich(g.ma) + '">' + ICON_TIM + '</span>' + '<b>' + esc(g.ma) + '</b><small>' + cm(g) + ' cm</small><small class="gia">' + giaNgan(g) + '</small></button>';
  }).join('') + (kq ? phongKhac(kq.filter(function (g) { return !hopPhong(g); }).slice(0, 6)) : '') || '<p style="grid-column:1/-1">Không có mẫu nào khớp. Thử bỏ bớt điều kiện lọc.</p>';
  $('them').hidden = d.length <= hien;
  luoi($('ds-gach'));
}
// Mã tìm được nhưng không dùng cho phòng đang xem: chỉ sang phòng dùng được
function phongKhac(ds) {
  var h = ds.map(function (g) {
    var o = hopO(g), ph = {}; o.forEach(function (x) { if (!ph[x[0]]) ph[x[0]] = x; });
    var nut = Object.keys(ph).map(function (p) { var x = ph[p]; return '<button class="chip" data-g="' + esc(g.ma) + '" data-p="' + p + '" data-v="' + x[1] + '">' + tenPhong(p) + ' · ' + x[2].toLowerCase() + ' ›</button>'; }).join('');
    return '<div class="tt-dong"><span class="o" style="background-color:rgb(' + g.rgb + ');background-image:url(' + VePhong.anhNho(g) + ')"></span><div><b>' + esc(g.ma) + '</b><small>' + cm(g) + ' cm · ' + (chuMen(g) || '') + (KHACH ? '' : ' · ' + giaM2(g)) + '</small><div class="hang">' + (nut || '<small>Gạch đặc thù, chưa có phòng mẫu phù hợp.</small>') + '</div></div></div>';
  }).join('');
  return h ? '<div class="khac-phong"><p>Không dùng cho ' + tenPhong(phong).toLowerCase() + ', bấm để mở ở phòng khác:</p>' + h + '</div>' : '';
}
// Đã chọn gần đây: mã khách tự chọn (phòng, 360°, mặt tiền), mới nhất đứng đầu, nhớ trên máy
var GAN = nho('gan') || [], GAN_DAI = 24;
function nhoGan(g) { if (!g) return; GAN = [g.ma].concat(GAN.filter(function (m) { return m !== g.ma; })).slice(0, GAN_DAI); nho('gan', GAN); }
// Mẫu tương tự: gần màu, cùng vân, cùng khổ, cùng bề mặt với mẫu đang chọn; bỏ mã trùng gốc
function tuongTu(g, hop, n) {
  var goc = boDuoi(g.ma), co = {}; co[goc] = 1;
  return DS.filter(function (x) { return x !== g && hop(x) && !x.chuaAnh && !x.rieng; }).map(function (x) {
    var d = Math.hypot(x.rgb[0] - g.rgb[0], x.rgb[1] - g.rgb[1], x.rgb[2] - g.rgb[2]) + (x.van === g.van ? 0 : 45) + (x.rong === g.rong && x.dai === g.dai ? 0 : 22) + (x.men === g.men ? 0 : 14) + (x.mau === g.mau ? 0 : 10) + Math.min(20, Math.abs((x.rung || 0) - (g.rung || 0)));
    return { g: x, d: d };
  }).sort(function (a, b) { return a.d - b.d; }).filter(function (x) { var k = boDuoi(x.g.ma); if (co[k]) return false; return co[k] = 1; }).slice(0, n).map(function (x) { return x.g; });
}
function soGia(x, g) { if (!x.gia || !g.gia) return ''; var d = Math.round((x.gia - g.gia) / 1000); return d ? (d < 0 ? 'rẻ hơn ' : 'cao hơn ') + Math.abs(d).toLocaleString('vi-VN') + 'k' : 'bằng giá'; }
function oDay(g, chu) { return '<button data-ma="' + esc(g.ma) + '" aria-pressed="' + dangDung(g) + '"><i style="background-color:rgb(' + g.rgb + ');background-image:url(' + VePhong.anhNho(g) + ')"></i><b>' + esc(g.ma) + '</b><small>' + chu + '</small></button>'; }
function veDay() {
  var hop = dsHop(), l = GAN.map(function (m) { return THEO[m]; }).filter(function (g) { return g && hop.indexOf(g) >= 0; }).slice(0, 12), e = $('gan-day'), z = BO[phong][vung], t = $('tuong-tu');
  e.hidden = l.length < 2; if (!e.hidden) e.innerHTML = '<p>Đã chọn gần đây</p><div>' + l.map(function (g) { return oDay(g, giaNgan(g)); }).join('') + '</div>';
  var s = z ? tuongTu(z.g, function (x) { return GoiY.hopVung(x, phong, vung); }, 8) : [];
  t.hidden = !s.length; if (s.length) t.innerHTML = '<p>Mẫu tương tự ' + esc(z.g.ma) + ' <small>' + tenVung(phong, vung).toLowerCase() + '</small></p><div>' + s.map(function (g) { return oDay(g, cm(g) + ' cm<br>' + (soGia(g, z.g) || giaNgan(g))); }).join('') + '</div>';
}
// Ghi lượt phối cho trang thống kê (thong-ke.js): chỉ mã nhân viên tự chọn, không tính gạch app đặt sẵn
function demPhoi(g, p) { nhoGan(g); if (g && !g.rieng && window.ThongKe) ThongKe.phoi(g.ma, p || phong); }
function dungO(g, p, v) {
  demPhoi(g, p);
  if (p !== phong) { phong = p; WCX = ''; vong = 0; }
  vung = v; loai = 'tat'; BO[p][v] = dat(g, v, BO[p][v]); ghim(p, v, g); chonPhu(p, v, g); if (v === 'nen') vong = 0;
  xemSauChon(g);
  hien = 9; doi(v === 'nen'); bao('Đã dùng ' + g.ma + ' cho ' + tenVung(p, v).toLowerCase() + ', ' + tenPhong(p).toLowerCase());
}
// Mẫu đang hiện trên màn hình: tải sẵn các mặt gạch lúc rảnh để bấm là lát được ngay
var choMat = [], henMat;
function taiMat(o) {
  var mang = navigator.connection || {}, g = o && THEO[o.dataset.ma]; if (!g || mang.saveData || /2g/.test(mang.effectiveType || '')) return;
  choMat.push(g); clearTimeout(henMat);
  henMat = setTimeout(function tiep() { var x = choMat.shift(); if (x) VePhong.khiRanh(function () { VePhong.taiGach(x, true).then(function (a) { a.forEach(function (i) { if (i.decode) i.decode().catch(function () {}); }); setTimeout(tiep, 20); }); }); }, 300);
}
// Danh sách dùng ảnh nhỏ (anh-gach/nho/, cùng tên tệp) cho nhanh; mã mới chưa có ảnh nhỏ thì lấy ảnh thường
function hinhNho(o) {
  var u = o.dataset.u, n = u.replace(/^anh-gach\/(?!nho\/)/, 'anh-gach/nho/'), i = new Image(), dat1 = function (x) { o.style.backgroundImage = 'url(' + x + ')'; };
  if (n === u) return dat1(u);
  i.onload = function () { dat1(n); }; i.onerror = function () { dat1(u); }; i.src = n;
}
// Chỉ tải ảnh mẫu khi cuộn tới
var mat = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { hinhNho(e.target); mat.unobserve(e.target); taiMat(e.target.closest('[data-ma]')); } }); }, { rootMargin: '300px' }) : null;
function luoi(g) { g.querySelectorAll('[data-u]').forEach(function (i) { if (mat) mat.observe(i); else hinhNho(i); }); }
function oGach(v, g) { var m = (chuMen(g) || '').replace(/^men /, ''); return '<div class="goi-o"><span class="o" style="background-color:rgb(' + g.rgb + ');background-image:url(' + VePhong.anhNho(g) + ')"></span><small>' + v + '</small><b title="' + esc(g.ma) + '">' + esc(g.ma) + '</b><small>' + (g.rong / 10) + 'x' + (g.dai / 10) + (m ? ' - ' + m.charAt(0).toUpperCase() + m.slice(1) : '') + '</small></div>'; }
function boDung(x) { return VUNG[phong].every(function (v) { v = v[0]; if (v === 'nen') return true; var a = BO[phong][v], b = x.B[v]; return (!a && !b) || (a && b && a.g.ma === b.ma); }); }
function veGoi(moi) {
  var nen = BO[phong].nen; if (!nen) return;
  if (moi) { goi = GoiY.goiY(DS.filter(function (g) { return !g.rieng; }), phong, nen.g, vong).slice(0, 4); goiChon = Math.max(0, goi.findIndex(boDung)); }
  $('goi-ten').innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 2l2.2 6.3L20.5 10l-6.3 2.2L12 18.5l-2.2-6.3L3.5 10l6.3-1.7zM19 15l.9 2.3 2.1.7-2.1.8L19 21l-.9-2.2-2.1-.8 2.1-.7z"/></svg><span>Bộ phối gợi ý <b>' + esc(nen.g.ma) + '</b></span>';
  $('goi-tab').innerHTML = goi.map(function (x, i) { return '<button role="tab" data-i="' + i + '" aria-selected="' + (i === goiChon) + '">Bộ ' + (i + 1) + (boDung(x) ? ' <i>✓</i>' : '') + '</button>'; }).join('') + '<button class="lam" id="goi-khac" title="Gợi ý bộ khác" aria-label="Gợi ý bộ khác">↻</button>';
  var x = goi[goiChon];
  if (!x) { $('goi-ct').innerHTML = '<p class="ghi">Chưa có bộ gợi ý cho mẫu nền này.</p>'; return; }
  var dung = boDung(x);
  $('goi-ct').innerHTML = '<div class="goi-ds">' + oGach(tenVung(phong, 'nen'), nen.g) + Object.keys(x.B).map(function (v) { return oGach(tenVung(phong, v), x.B[v]); }).join('') + '</div><div class="goi-chan"><p class="goi-ly"><b>' + x.ten + '.</b> ' + x.ly + '</p>' + (dung ? '<button class="chip" disabled>✓ Đang dùng</button>' : '<button class="chip" aria-pressed="true" data-dung="' + goiChon + '">Dùng bộ này</button>') + '</div>';
}
function veBang() {
  var t = tinh(phong), link = BO_HANG.filter(function (x) { var c = t.hang.map(function (h) { return h.b.g.ma; }); return x.ma.filter(function (m) { return c.indexOf(m) >= 0; }).length > 1; });
  var o = function (g) { return '<span class="o" style="background-color:rgb(' + g.rgb + ');background-image:url(' + VePhong.anhNho(g) + ')"></span>'; };
  $('bang').innerHTML = '<table><tr><th>Vùng</th><th>m²</th>' + (KHACH ? '' : '<th>Thành tiền</th>') + '</tr>' + t.hang.map(function (h) {
    return '<tr><td><b>' + h.ten + '</b><small>' + esc(h.b.g.ma) + (KHACH ? '' : ' · ' + giaM2(h.b.g)) + '</small><small>' + 'Cần ' + so(h.mua) + ' m² (gồm hao hụt ' + HAO[h.b.kieu] + '%)</small><small>' + h.vien.toLocaleString('vi-VN') + ' viên' + (h.thung ? ', khoảng ' + h.thung + ' thùng' : '') + '</small></td><td><input class="m2" type="number" min="0" step="0.1" inputmode="decimal" data-v="' + h.v + '" value="' + h.m2 + '" aria-label="Diện tích ' + h.ten + '"></td>' + (KHACH ? '' : '<td>' + (h.lienHe ? giaNgan(h.b.g) : tien(h.tien)) + '</td>') + '</tr>';
  }).join('') + (KHACH ? '' : '<tr class="tong"><td colspan="2"><b>Tạm tính</b></td><td><b id="tong2">' + tien(t.tong) + '</b></td></tr>') + '</table>' + (!KHACH && t.hang.some(function (h) { return h.lienHe; }) ? '<p class="ghi">Mẫu ghi "Liên hệ" hoặc "Chưa có giá" là chưa có giá niêm yết, chưa cộng vào tạm tính.</p>' : '') + link.map(function (x) { return '<p class="ghi"><a href="' + esc(x.anh) + '" target="_blank" rel="noopener">Xem ảnh hãng phối ' + esc(x.ma.join(' và ')) + '</a></p>'; }).join('');
  // Ô chi phí ngắn: tắt tính tiền thì chỉ hiện tên gạch và giá niêm yết/m²
  $('bat-tien').checked = tinhTien; $('tien-ten').innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h1M12 11h1M16 11h0M8 15h1M12 15h1M8 18h1M12 18h1M16 15v3"/></svg>' + (KHACH ? 'Gạch đang phối' : tinhTien ? 'Ước tính chi phí' : 'Giá niêm yết');
  $('tien-ct').innerHTML = tinhTien
    ? '<ul class="gia-ds bat">' + t.hang.map(function (h) { return '<li>' + o(h.b.g) + '<div><small>' + h.ten + ' · hao hụt ' + HAO[h.b.kieu] + '%</small><b>' + esc(h.b.g.ma) + '</b></div><input class="m2" type="number" min="0" step="0.1" inputmode="decimal" data-v="' + h.v + '" value="' + h.m2 + '" aria-label="Diện tích ' + h.ten + ' (m²)"><em>' + (h.lienHe ? giaNgan(h.b.g) : tien(h.tien)) + '</em></li>'; }).join('') + '</ul><div class="tong-dong"><span>Tổng tạm tính</span><b>' + tien(t.tong) + '</b></div><p class="ghi">Ô số là diện tích (m²), sửa theo nhà mình. Bấm "Tính chi phí chi tiết" để xem số viên, số thùng.</p>'
    : '<ul class="gia-ds">' + t.hang.map(function (h) { return '<li>' + o(h.b.g) + '<div><small>' + h.ten + '</small><b>' + esc(h.b.g.ma) + '</b><small>' + cm(h.b.g) + ' cm · ' + (chuMen(h.b.g) || '') + '</small></div>' + (KHACH ? '' : '<em>' + (h.b.g.gia ? tien(h.b.g.gia) + '<small>/m²</small>' : giaNgan(h.b.g)) + '</em>') + '</li>'; }).join('') + '</ul><p class="ghi">' + (KHACH ? 'Bấm "Tính số lượng gạch" để nhập diện tích, xem số viên và số thùng.' : 'Giá bán lẻ niêm yết theo m². Bật "Tính tiền" để nhập diện tích và xem tổng.') + '</p>';
  $('tong').textContent = tien(t.tong); $('day-p').hidden = !tinhTien;
}
function veThich() {
  $('so-thich').textContent = THICH.length || '';
  $('ds-thich').innerHTML = THICH.map(tim).filter(Boolean).map(function (g) {
    return '<button class="the" data-ma="' + esc(g.ma) + '"><i style="background-color:rgb(' + g.rgb + ');background-image:url(' + VePhong.anhNho(g) + ')"></i>' + '<span class="thich" role="button" tabindex="0" aria-label="Bỏ yêu thích" aria-pressed="true">' + ICON_TIM + '</span><b>' + esc(g.ma) + '</b><small>' + cm(g) + ' cm</small><small class="gia">' + giaM2(g) + '</small></button>';
  }).join('') || '<p class="ghi" style="grid-column:1/-1">Bấm hình trái tim trên mẫu gạch để giữ lại đây, tiện so sánh và gửi khách.</p>';
}
function doiThich(ma) { var i = THICH.indexOf(ma); if (i >= 0) THICH.splice(i, 1); else THICH.unshift(ma); nho('thich', THICH); veThich(); document.querySelectorAll('#ds-gach .the[data-ma="' + ma + '"] .thich').forEach(function (x) { x.setAttribute('aria-pressed', laThich(ma)); }); }
function veHet(moiGoi) { vePhongTab(); veCach(); veVung(); veChon(); veLoc(); veGach(); veDay(); veGoi(moiGoi); veBang(); veThich(); }
// Bộ gợi ý và bảng giá nằm xa phía dưới: tính sau khi gạch đã hiện lên hình để lúc bấm không bị khựng
// Cho dấu tích và mã gạch hiện lên màn hình trước, rồi mới lát gạch vào phòng
function sauHien(f) { var roi = false, g = function () { if (!roi) { roi = true; f(); } }; dangBan = new Promise(function (ok) { setTimeout(ok, 150); }); requestAnimationFrame(function () { setTimeout(g, 0); }); setTimeout(g, 120); }
var henPhu, goiMoi = false;
function vePhu(moi) { goiMoi = goiMoi || moi; clearTimeout(henPhu); henPhu = setTimeout(function () { var m = goiMoi; goiMoi = false; veGoi(m); setTimeout(veBang, 0); }, laDienThoai() ? 350 : 0); }
function ghiTam() { nho('dang', { phong: phong, bo: nen2(BO), m2: M2, cach: CACH, wc: WCX }); veDaChon(); }
function nen2(B) { var r = {}; Object.keys(B).forEach(function (p) { r[p] = nen1(B[p]); }); return r; }
function nen1(b) { var r = {}; Object.keys(b).forEach(function (v) { if (b[v]) r[v] = [b[v].g.ma, b[v].kieu, b[v].ngang ? 1 : 0, b[v].ron]; if (b[v] && b[v].cfg && window.DaiVien) r[v].push(DaiVien.ma(b[v].cfg)); }); return r; }
function mo1(o, p, het) {
  var r = {}; Object.keys(o || {}).forEach(function (v) {
    var a = o[v], g = tim(a[0]); if (v === 'dai') { var cf = g && window.DaiVien && DaiVien.doc(a[4]); if (cf && TUONG_CHINH[p] && p !== 'vuon') r.dai = { g: g, kieu: 'thang', ngang: true, ron: TEN_RON[a[3]] ? a[3] : 'cung', cfg: cf }; return; }
    if (!g || !VUNG[p].some(function (x) { return x[0] === v; }) || !(het || GoiY.hopVung(g, p, v) || GHIM[loaiGhim(p, v)] === g.ma)) return;
    r[v] = { g: g, kieu: kieuDuoc(g, v).indexOf(a[1]) >= 0 ? a[1] : 'thang', ngang: !!a[2], ron: TEN_RON[a[3]] ? a[3] : 'cung' };
  }); return r;
}
function doi(moiGoi) { veHet(moiGoi); ghiTam(); return dungHinh(); }
function cachCua(p) { return Object.keys(PHONG_CACH).filter(function (st) { return BO_CACH[st][p]; }); }
function boCach(st, p) { var o = {}; Object.keys(BO_CACH[st][p]).forEach(function (v) { var g = tim(BO_CACH[st][p][v]); if (g && GoiY.hopVung(g, p, v)) o[v] = dat(g, v, null); }); return o; }
// Mẫu đang giữ: mã nền + mã tường khách đã chọn, giữ nguyên khi đổi phong cách hoặc đổi phòng, đến khi bỏ chọn
var GHIM = nho('ghim') || {}, TUONG_CHINH = { khach: 'nhan', ngu: 'nhan', bep: 'duoi', tam: 'duoi', vuon: 'tuong' };
function loaiGhim(p, v) { return v === 'nen' ? 'nen' : TUONG_CHINH[p] === v ? 'tuong' : null; }
function ghim(p, v, g) { var k = loaiGhim(p, v); if (!k) return; if (g) GHIM[k] = g.ma; else { traMau(p, k, GHIM[k]); delete GHIM[k]; } nho('ghim', GHIM); }
// Bỏ chọn một mẫu: các phòng khác đang mang mẫu đó cũng trở về gạch của phong cách (hoặc bộ mặc định)
function traMau(p, k, ma) {
  if (ma) Object.keys(VUNG).forEach(function (q) {
    var v = k === 'nen' ? 'nen' : TUONG_CHINH[q], c = BO[q] && BO[q][v]; if (q === p || !c || c.g.ma !== ma) return;
    var m = CACH[q] ? boCach(CACH[q], q) : {}, md = function (x) { var z = tim(MAC_DINH[q][x]); return z ? dat(z, x, null) : null; }, moi = m[v] || md(v);
    if (moi) BO[q][v] = moi; else if (v === 'nhan') delete BO[q][v];
    if (v === 'duoi' && !BO[q].tren) { var t = m.tren || (VUNG[q].some(function (x) { return x[0] === 'tren'; }) && md('tren')); if (t) BO[q].tren = t; if (m.nhan) BO[q].nhan = m.nhan; }
  });
}
// Dùng nguyên một bộ (gợi ý, đã lưu, liên kết): nền và tường chính của bộ đó thành mẫu đã chọn
function ghimBo(p) { ['nen', TUONG_CHINH[p]].forEach(function (v) { if (BO[p][v]) ghim(p, v, BO[p][v].g); }); }
function apGhim(p) {
  var lo = [];
  ['nen', 'tuong'].forEach(function (k) {
    if (!GHIM[k]) return; var v = k === 'nen' ? 'nen' : TUONG_CHINH[p], g = THEO[GHIM[k]] || tim(GHIM[k]);
    if (!g) return; var cu = BO[p][v]; BO[p][v] = dat(g, v, cu);
    if (v === 'duoi' && !(cu && cu.g.ma === g.ma)) { delete BO[p].tren; delete BO[p].nhan; } // phòng tắm: mẫu tường phủ cả tường trên và khu tắm
    if (!GoiY.hopVung(g, p, v)) lo.push([g, v]);
  });
  return lo;
}
// Mẫu đang giữ mà không đúng loại cho phòng này: vẫn lát để xem màu, nhưng nhắc khách
function baoGhim(p, lo) {
  if (lo.length) bao(lo.map(function (x) {
    return p === 'tam' && x[1] === 'nen' && x[0].men !== 'MỜ' ? x[0].ma + ' bề mặt ' + chuMen(x[0]).toLowerCase() + ', dễ trơn khi ướt: chỉ nên xem màu, nền phòng tắm nên chọn gạch mờ.' : x[0].ma + ' không phải loại dùng cho ' + tenVung(p, x[1]).toLowerCase() + ' ' + tenPhong(p).toLowerCase() + ', chỉ để xem màu.';
  }).join(' '));
}
function apDung(st, p) {
  veGocGiua(); WCX = ''; phong = p; BO[p] = boCach(st, p); var loG = apGhim(p); M2[p] = {}; CACH[p] = st; vung = 'nen'; vong = 0; iAnh = 0; cheDo = 'phong';
  if ($('d-cach').open) $('d-cach').close();
  doi(true); bao('Đã áp dụng phong cách ' + PHONG_CACH[st].ten + ' cho ' + tenPhong(p).toLowerCase() + (GHIM.nen || GHIM.tuong ? ', giữ mẫu gạch bạn đã chọn.' : '. Bạn đổi tiếp từng vùng nếu muốn.')); baoGhim(p, loG);
  if (window.innerWidth < 1100) $('khung').scrollIntoView({ block: 'start', behavior: 'smooth' });
}
function chamMau(m) { return '<span class="cham">' + m.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join('') + '</span>'; }
function veCach() {
  $('ds-cach').innerHTML = (phong === 'tam' ? Object.keys(WC_TV) : []).map(function (k) { // mẫu nhà vệ sinh nằm trên đầu, bấm là hiện hình phòng để phối gạch
    return '<button class="cach" data-wc="' + k + '" aria-pressed="' + (WCX === k) + '"><i style="background-image:url(phong-cach-lon/mau-' + k + '-nho.webp)"></i><b>' + WC_TV[k].ngan + '</b><small class="mo-cach">' + WC_TV[k].mo + '</small></button>';
  }).join('') + cachCua(phong).map(function (st) {
    var c = PHONG_CACH[st];
    return '<button class="cach" data-st="' + st + '" aria-pressed="' + (CACH[phong] === st && !hinhLaWC(phong)) + '"><i style="background-image:url(phong-cach/' + st + '-' + phong + '.webp)"></i><b>' + c.ten + '</b><small class="mo-cach">' + c.mo + '</small>' + chamMau(c.mau) + '</button>';
  }).join('');
}
var thuVien = 'khach';
// Yến 25/12/2026: mẫu mới nào cũng đưa vào thư viện và nằm trên đầu. Thư viện mở ra ở mục "Mới nhất".
// THÊM MẪU MỚI:
//   1. Khai mẫu: nhà vệ sinh ở WC_TV, phòng 360° dựng lại nội thất ở MOI_TV; mẫu trong MAU_DA (dự án) và CANH_MT (nhà mẫu) tự có thẻ. Mẫu mới ghi lên đầu.
//   2. Để 2 ảnh 4:3 trong phong-cach-lon/: mau-<khoá>.webp (1600×1200) và mau-<khoá>-nho.webp (560×420), lát đúng gạch ghi trên thẻ.
//   3. Ghi '<mục>/<khoá>' lên ĐẦU MOI_NHAT, bỏ bớt mẫu cũ ở cuối.
var MOI_NHAT = ['wc/wc', 'wc/vs', 'moi/bep-sangam', 'moi/tam-sangam', 'moi/tam-marblekim', 'moi/bep-marblekim', 'moi/bep-luxury', 'moi/tam-luxury', 'moi/tam-scandinavian', 'moi/bep-scandinavian', 'moi/bep-modern', 'moi/tam-modern', 'moi/tam-indochine', 'moi/bep-indochine', 'moi/bep-heritage', 'moi/tam-heritage', 'moi/tam-tancodien', 'moi/bep-tancodien', 'moi/khach-modern', 'moi/ngu-luxury', 'moi/khach-indochine', 'moi/ngu-heritage', 'moi/khach-luxury', 'moi/ngu-tancodien', 'moi/khach-scandinavian', 'moi/khach-marblekim', 'moi/ngu-indochine', 'moi/khach-heritage', 'moi/khach-tancodien', 'moi/ngu-modern', 'mt/m17', 'mt/m19', 'mt/m18', 'mt/m16', 'duan/canho', 'duan/nhago'];
// ngan: tên trên thẻ Phong cách của phòng tắm; thanh: tên nút riêng trên thanh chọn phòng, đứng ngay trước Phòng tắm (Yến chọn)
// gach: bộ gạch riêng của mẫu (không ghi thì dùng bộ phòng tắm Sang trọng ấm); vien + dai: gạch và kiểu dải viền
var WC_TV = { vs: { ten: 'Nhà vệ sinh tủ gỗ', ngan: 'Nhà vệ sinh gỗ', thanh: 'Nhà vệ sinh', mo: 'Tủ gỗ sồi, gương lớn soi đúng mã gạch, tường ốp nửa dưới đậm', gach: { nen: '3060NOBLE005-H+', tuong: '3060NOBLE003-H+', vien: '3060NOBLE005-H+', dai: { kieu: 'nua', t: -4 } } },
  wc: { ten: 'WC nhỏ 1,4 × 2,2 m', ngan: 'Nhà vệ sinh nhỏ', mo: 'Tủ chậu treo, gương đèn hắt, vòi sen; phòng hẹp mà đủ đồ' } }; // khoá trùng PHONG_360 trong xem-360.js
var MOI_TV = ['khach-tancodien', 'ngu-tancodien', 'bep-tancodien', 'tam-tancodien', 'khach-scandinavian', 'ngu-scandinavian', 'bep-scandinavian', 'tam-scandinavian', 'khach-indochine', 'ngu-indochine', 'bep-indochine', 'tam-indochine', 'khach-heritage', 'ngu-heritage', 'bep-heritage', 'tam-heritage', 'khach-modern', 'ngu-modern', 'bep-modern', 'tam-modern', 'khach-luxury', 'ngu-luxury', 'bep-luxury', 'tam-luxury', 'khach-marblekim', 'ngu-marblekim', 'bep-marblekim', 'tam-marblekim', 'tam-sangam', 'bep-sangam', 'ngu-sangam', 'khach-sangam']; // <phòng>-<phong cách> đã dựng lại nội thất 360°
var NHOM_TV = { nhat: { ten: 'Mới nhất', hinh: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/>' }, wc: { ten: 'Nhà vệ sinh nhỏ', icon: 'tam' }, duan: { ten: 'Dự án riêng', hinh: '<path d="M4 20V8l8-4 8 4v12zM9 20v-6h6v6M8 10h.01M16 10h.01M12 10h.01"/>' }, mt: { ten: 'Mặt tiền & sân vườn' }, moi: { ten: 'Phòng 360°', hinh: '<circle cx="12" cy="12" r="9"/><path d="M3 12c0 2 4 3.6 9 3.6s9-1.6 9-3.6M12 3c-2.4 2.4-3.6 5.4-3.6 9s1.2 6.6 3.6 9"/>' } };
function tenTV(p) { return NHOM_TV[p] ? NHOM_TV[p].ten : tenPhong(p); }
// Các mẫu của mục đang xem: ảnh nhỏ, ảnh lớn, gạch đang lát trong ảnh, việc làm khi bấm nút
function mauTV(p) {
  p = p || thuVien; var dong = function (ds) { return ds.filter(function (x) { return x[1]; }); }, anh = function (k) { return 'phong-cach-lon/mau-' + ({ m17: 'm17c', m16: 'm16g', m18: 'm18n', m04: 'm04n', m19: 'm19h', m01: 'm01g', m02: 'm02g', m03: 'm03g', m05: 'm05g', m07: 'm07g', m06: 'm06g', m08: 'm08g', m09: 'm09g', m10: 'm10g', m12: 'm12g', m13: 'm13g', m14: 'm14g', m15: 'm15g' }[k] || k); }; // ảnh làm lại thì đặt tên mới, máy khách khỏi giữ ảnh cũ
  var mau = function (k, ten, mo, gach, nut, ap) { return { k: k, ten: ten, mo: mo, gach: dong(gach), nho: anh(k) + '-nho.webp', lon: anh(k) + '.webp', nut: nut, ap: function () { if ($('d-cach').open) $('d-cach').close(); ap(); } }; };
  var phong2 = function (st, r) { var b = BO_CACH[st][r]; return [['Nền', b.nen], ['Gạch ốp tường', b[TUONG_CHINH[r]]]]; };
  if (p === 'nhat') return MOI_NHAT.map(function (x) { var i = x.indexOf('/'), m = mauTV(x.slice(0, i)).find(function (m) { return m.k === x.slice(i + 1); }); return m && Object.assign(m, { k: x }); }).filter(Boolean);
  if (p === 'wc') return Object.keys(WC_TV).map(function (k) { var b = WC_TV[k].gach; return mau(k, WC_TV[k].ten, WC_TV[k].mo, b ? [['Nền', b.nen], ['Gạch ốp tường', b.tuong], ['Gạch dải viền', b.vien]] : phong2('sangam', 'tam'), 'Phối gạch theo mẫu này', function () { chonWC(k); }); });
  if (p === 'moi') return MOI_TV.map(function (k) { var x = k.split('-'), r = x[0], st = x[1]; return mau(k, tenPhong(r) + ' ' + PHONG_CACH[st].ten, 'Nội thất dựng lại, vải, gỗ, đá rõ từng chi tiết', phong2(st, r), 'Mở 360° và phối gạch', function () { apDung(st, r); mo360(); }); });
  if (p === 'duan') return Object.keys(MAU_DA).map(function (k) { var m = MAU_DA[k], b = BO_CACH.sangam.khach; return mau(k, m.ten, m.phu, [['Nền', m.nen || b.nen], ['Gạch ốp tường', m.tuong || b[TUONG_CHINH.khach]]], 'Tạo dự án với mẫu này', function () { mauDa = k; veDuAn(); $('d-da').showModal(); $('da-ten').focus(); }); });
  if (p === 'mt') return (window.CANH_MT || []).map(function (c) { var T = CANH_MT.TEN; return mau(c.id, c.ten, c.mo || (c.loai === 'san' ? 'Sân vườn' : 'Mặt tiền, bấm để đổi từng vùng gạch'), Object.keys(c.mac).map(function (v) { return [T[v] || v, c.mac[v]]; }), 'Phối gạch theo mẫu này', function () { moMatTien({ xem: c.id }); }); });
  // Ảnh phòng chụp từ chính phòng trong app, lát đúng bộ gạch ghi bên dưới; sân vườn chỉ có ảnh nhỏ
  return cachCua(p).map(function (st) {
    var c = PHONG_CACH[st], b = BO_CACH[st][p], u = p === 'vuon' ? ['phong-cach/' + st + '-vuon.webp', 'phong-cach/' + st + '-vuon.webp'] : ['phong-cach-lon/' + st + '-' + p + '-nho.webp', 'phong-cach-lon/' + st + '-' + p + '.webp'];
    return { k: st, ten: c.ten, mo: c.mo, mau: c.mau, gach: dong(VUNG[p].map(function (x) { return [x[1], b[x[0]]]; })), nho: u[0], lon: u[1], nut: 'Phối gạch theo mẫu này', ap: function () { apDung(st, p); } };
  });
}
// Hiện một mẫu nhà vệ sinh trên trang Phối gạch, dùng chung gạch với phòng tắm. giu: đang phối dở phòng tắm thì giữ nguyên gạch và dải viền
function chonWC(k, giu) {
  var lo = [], b = WC_TV[k].gach, moi = !(giu && phong === 'tam' && (GHIM.nen || GHIM.tuong || BO.tam.dai));
  veGocGiua(); phong = 'tam'; WCX = k; vung = 'nen'; loai = 'tat'; vong = 0; hien = 9; iAnh = 0; cheDo = 'phong';
  if (moi) { BO.tam = boCach('sangam', 'tam'); CACH.tam = 'sangam'; M2.tam = {}; lo = apGhim('tam'); if (b) boRieng(b); }
  delete BO.tam.tren; delete BO.tam.nhan; // tường nhà vệ sinh lát một mã tới trần, muốn hai mã thì thêm tường trên hoặc dải viền
  doi(true); bao('Đang xem ' + WC_TV[k].ngan.toLowerCase() + (GHIM.nen || GHIM.tuong ? ', giữ mẫu gạch bạn đã chọn.' : '. Bạn chọn gạch nền, gạch tường bên cạnh.')); baoGhim('tam', lo);
  if (window.innerWidth < 1100) $('khung').scrollIntoView({ block: 'start', behavior: 'smooth' });
}
// Lát bộ gạch riêng của mẫu nhà vệ sinh; mã khách đã ghim thì giữ, không đè lên
function boRieng(b) {
  var B = BO.tam, n = tim(b.nen), t = tim(b.tuong), v = tim(b.vien);
  if (n && !GHIM.nen) B.nen = dat(n, 'nen', null);
  if (t && !GHIM.tuong) { B.duoi = dat(t, 'duoi', null); delete B.tren; delete B.nhan; if (v && window.DaiVien) B.dai = Object.assign({}, dat(v, 'vien', null), { cfg: DaiVien.mac(b.dai) }); }
}
function veThuVien() {
  $('tv-phong').innerHTML = Object.keys(NHOM_TV).concat(Object.keys(VUNG)).map(function (p) { var n = NHOM_TV[p]; return '<button role="tab" data-p="' + p + '" aria-selected="' + (p === thuVien) + '">' + icon(!n ? ICON_PHONG[p] : n.hinh || (n.icon ? ICON_PHONG[n.icon] : ICON_MT)) + '<span>' + esc(tenTV(p)) + '</span></button>'; }).join('');
  var can = thuVien === 'mt' || thuVien === 'nhat', muc = thuVien;
  if (can && !window.CANH_MT) {
    $('tv-ds').innerHTML = '<p class="ghi">Đang tải các mẫu…</p>';
    napJS(['mat-tien-canh.js']).then(function () { if (thuVien === muc && window.CANH_MT) veThuVien(); }, function () { if (thuVien === muc) $('tv-ds').innerHTML = '<p class="ghi">Chưa tải được các mẫu. Kiểm tra mạng rồi bấm lại mục này.</p>'; });
    return;
  }
  $('tv-ds').innerHTML = mauTV().map(function (m) {
    var gach = m.gach.map(function (x) { var g = tim(x[1]); return g ? '<li><span class="o" style="background-color:rgb(' + g.rgb + ');background-image:url(' + VePhong.anhNho(g) + ')"></span><span><small>' + esc(x[0]) + '</small><b>' + esc(g.ma) + '</b></span></li>' : ''; }).join('');
    return '<article class="tv-the"><img src="' + m.nho + '" alt="' + esc(m.ten + ' – ' + tenTV(thuVien)) + '" loading="lazy"><div><h3 class="serif">' + esc(m.ten) + '</h3><p>' + esc(m.mo) + '</p>' + (m.mau ? chamMau(m.mau) : '') + '<ul>' + gach + '</ul><button class="nut rong" data-ap="' + m.k + '">' + m.nut + '</button></div></article>';
  }).join('');
}
// Bấm ảnh trong thư viện: xem ảnh lớn, lướt qua các mẫu của mục đang xem (vuốt, phím mũi tên)
function xemAnhLon(k) {
  var ds = mauTV(), i = Math.max(0, ds.findIndex(function (m) { return m.k === k; })), d = $('d-anh-lon');
  if (!d) {
    d = document.createElement('dialog'); d.id = 'd-anh-lon'; d.className = 'anh-lon';
    d.innerHTML = '<button class="dong" aria-label="Đóng">×</button><figure><img alt=""><figcaption><b class="serif"></b><small></small></figcaption></figure><button class="al-lui" aria-label="Mẫu trước">‹</button><button class="al-toi" aria-label="Mẫu sau">›</button><button class="nut al-ap"></button>';
    document.body.appendChild(d);
    d.querySelector('.dong').onclick = function (e) { e.stopPropagation(); d.close(); };
    d.onclick = function (e) { if (e.target === d) d.close(); };
    var x0 = null; d.addEventListener('pointerdown', function (e) { x0 = e.clientX; }); d.addEventListener('pointerup', function (e) { if (x0 !== null && Math.abs(e.clientX - x0) > 50) d.lat(e.clientX < x0 ? 1 : -1); x0 = null; });
    d.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') d.lat(1); else if (e.key === 'ArrowLeft') d.lat(-1); });
  }
  var ve = function () {
    var m = ds[i], h = d.querySelector('img'), t = new Image();
    // hiện ngay ảnh nhỏ, ảnh nét tải xong thì thay
    h.className = thuVien === 'vuon' ? 'nho' : ''; h.src = m.nho; h.alt = m.ten + ' – ' + tenTV(thuVien); d.dataset.u = m.lon;
    t.onload = function () { if (d.dataset.u !== m.lon) return; h.src = m.lon; new Image().src = ds[(i + 1) % ds.length].lon; }; t.src = m.lon;
    d.querySelector('figcaption b').textContent = m.ten + ' · ' + tenTV(thuVien); d.querySelector('figcaption small').textContent = m.mo + '  (' + (i + 1) + '/' + ds.length + ')';
    var n = d.querySelector('.al-ap'); n.textContent = m.nut; n.onclick = function () { d.close(); m.ap(); };
    d.querySelector('.al-lui').hidden = d.querySelector('.al-toi').hidden = ds.length < 2;
  };
  d.lat = function (k) { i = (i + k + ds.length) % ds.length; ve(); };
  d.querySelector('.al-lui').onclick = function () { d.lat(-1); }; d.querySelector('.al-toi').onclick = function () { d.lat(1); };
  ve(); if (!d.open) d.showModal();
}
function moThuVien(p) { thuVien = p || 'nhat'; veThuVien(); $('d-cach').showModal(); $('tv-phong').scrollLeft = 0; $('tv-ds').scrollTop = 0; }
/* ---------- tìm nhanh mã gạch ---------- */
function boDau(x) { return String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toUpperCase(); }
function chiMuc(g) { return g._tim || (g._tim = boDau([g.ma, GoiY.dong(g), cm(g).replace('×', 'X'), (g.rong / 10) + 'X' + (g.dai / 10), g.mau, g.van, chuMen(g), g.congNang, g.tinhNang].join(' ').replace(/_/g, ' '))); }
function timNhanh(q, toiDa) {
  q = boDau(q).trim(); if (!q) return [];
  var kt = q.match(/^(\d{2,3})\s*[X×*\s]\s*(\d{2,3})$/), tu = q.split(/\s+/);
  return DS.map(function (g) {
    var d = 0, ma = g.ma, c = chiMuc(g);
    if (kt) { var a = +kt[1] * 10, b = +kt[2] * 10; if ((g.rong === a && g.dai === b) || (g.rong === b && g.dai === a)) d = 50; else return null; }
    else {
      var q2 = q.replace(/\s/g, '');
      if (ma === q2) d = 100; else if (ma.indexOf(q2) === 0) d = 80; else if (ma.indexOf(q2) >= 0) d = 60;
      else if (tu.every(function (t) { return c.indexOf(t) >= 0; })) d = 30; else return null;
    }
    return { g: g, d: d + (anhCua(g).length ? 3 : 0) };
  }).filter(Boolean).sort(function (a, b) { return b.d - a.d || a.g.ma.localeCompare(b.g.ma); }).slice(0, toiDa || 40).map(function (x) { return x.g; });
}
function hopO(g) { var r = []; Object.keys(VUNG).forEach(function (p) { VUNG[p].forEach(function (x) { if (GoiY.hopVung(g, p, x[0])) r.push([p, x[0], x[1]]); }); }); return r; }
function veTimNhanh() {
  var q = $('tt-o').value, ds = timNhanh(q);
  $('tt-kq').innerHTML = !q.trim() ? '<p class="ghi">Gõ mã (BARI, 6060HONKHOAI), khổ (60x60, 30x60), màu hoặc vân (xám, vân gỗ, marble).</p>' : ds.length ? ds.map(function (g) {
    var o = hopO(g), day = o.filter(function (x) { return x[0] === phong; }), khac = o.filter(function (x) { return x[0] !== phong; });
    var nut = day.map(function (x) { return '<button class="chip" data-g="' + esc(g.ma) + '" data-p="' + x[0] + '" data-v="' + x[1] + '">' + x[2] + '</button>'; }).join('');
    var ph = {}; khac.forEach(function (x) { if (!ph[x[0]]) ph[x[0]] = x; });
    nut += Object.keys(ph).map(function (p) { var x = ph[p]; return '<button class="chip phu-chip" data-g="' + esc(g.ma) + '" data-p="' + p + '" data-v="' + x[1] + '">' + tenPhong(p) + ' ›</button>'; }).join('');
    return '<div class="tt-dong"><span class="o" style="background-color:rgb(' + g.rgb + ');background-image:url(' + VePhong.anhNho(g) + ')"></span><div><b>' + esc(g.ma) + (anhCua(g).length ? ' <span class="tt-anh">' + ICON_ANH + anhCua(g).length + '</span>' : '') + '</b><small>' + cm(g) + ' cm · ' + (chuMen(g) || '') + (KHACH ? '' : ' · ' + giaM2(g)) + '</small><div class="hang">' + (nut || '<small>Không dùng cho phòng trong app (gạch hồ bơi, đặc thù).</small>') + '</div></div></div>';
  }).join('') : '<p class="ghi">Không tìm thấy mẫu nào. Thử gõ ít ký tự hơn.</p>';
}
function moTimNhanh() { $('d-tim').showModal(); $('tt-o').value = ''; veTimNhanh(); setTimeout(function () { $('tt-o').focus(); }, 30); }
function chonVung(v, cuon) { epVung = null; vung = v; loai = v; hien = 9; iAnh = 0; veVung(); veChon(); veLoc(); veGach(); veDay(); if (!$('anh-that').hidden || phong === 'vuon') veAnhThat(); if (cuon) $('b1').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }

/* ---------- lưu, gửi ---------- */
function anhNho() { var c = document.createElement('canvas'); c.width = 480; c.height = 360; try { phu(c.getContext('2d'), nguonAnh(), 0, 0, 480, 360); return c.toDataURL('image/jpeg', 0.78); } catch (e) { return 'icon-192.png'; } }
function phu(x, im, X, Y, W, H) { var w = im.naturalWidth || im.width, h = im.naturalHeight || im.height; if (!w || !h) return; var s = Math.max(W / w, H / h), a = W / s, b = H / s; x.drawImage(im, (w - a) / 2, (h - b) / 2, a, b, X, Y, W, H); }
// chung = true: bản chia sẻ cho người khác, không kèm tên, số điện thoại, ghi chú của khách
function tinNhan(chung) {
  var t = tinh(phong), k = chung ? '' : [$('k-ten').value.trim(), $('k-sdt').value.trim()].filter(Boolean).join(', '), g = chung ? '' : $('k-ghi').value.trim();
  return 'BỘ PHỐI GẠCH: ' + tenDay(phong) + '\n' + (k ? 'Khách: ' + k + '\n' : '') + t.hang.map(function (h) {
    if (!tinhTien) return h.ten + ': ' + h.b.g.ma + ' (' + cm(h.b.g) + ' cm, ' + (chuMen(h.b.g) || '') + ')' + (KHACH ? '' : h.b.g.rieng ? ', ảnh tự chụp' : ', giá niêm yết ' + giaM2(h.b.g));
    return h.ten + ': ' + h.b.g.ma + ' (' + cm(h.b.g) + ' cm), ' + so(h.m2) + ' m², ' + 'cần ' + so(h.mua) + ' m², ' + h.vien + ' viên' + (h.thung ? ' (~' + h.thung + ' thùng)' : '') + ', lát ' + KIEU[h.b.kieu].toLowerCase() + ', ron ' + TEN_RON[h.b.ron].toLowerCase();
  }).join('\n') + (tinhTien ? '\nTạm tính theo giá bán lẻ niêm yết: ' + tien(t.tong) : '') + (g ? '\nGhi chú: ' + g : '') + (TK && !chung ? '\nNgười tư vấn: ' + TK.ten : '') + (/^https/.test(location.protocol) && !coRieng(phong) ? '\nXem lại: ' + lienKet() : '');
}
function lienKet() { return location.origin + location.pathname + '#b=' + encodeURIComponent(JSON.stringify({ p: phong, b: nen1(BO[phong]), c: CACH[phong] || '', w: hinhLaWC(phong) ? WCX : '' })); }
function taoAnh() {
  var t = tinh(phong), k2 = ['nen', 'tuong'].every(function (k) { var z = BO[phong][vungDC(k)]; return z && GHIM[k] === z.g.ma; });
  var W = 1200, H0 = 840, DAU = 138, cao = 112, H = H0 + DAU + t.hang.length * cao + 84, c = document.createElement('canvas'), x; c.width = W; c.height = H; x = c.getContext('2d');
  var F = '"Be Vietnam Pro","Segoe UI",Roboto,sans-serif', chu = function (f, m, s, X, Y, r) { x.font = f + ' ' + F; x.fillStyle = m; x.textAlign = r ? 'right' : 'left'; x.fillText(s, X, Y); };
  return Promise.all(t.hang.map(function (h) { return VePhong.taiGach(h.b.g); })).then(function (A) {
    x.fillStyle = '#FBF8F2'; x.fillRect(0, 0, W, H); x.imageSmoothingQuality = 'high'; phu(x, nguonAnh(), 0, 0, W, H0);
    x.fillStyle = '#C9A96A'; x.fillRect(0, H0, W, 5);
    x.font = '700 40px "Playfair Display",Georgia,serif'; x.fillStyle = '#8A6A34'; x.textAlign = 'left'; x.fillText(k2 ? 'BỘ PHỐI GẠCH CỦA BẠN' : 'BỘ PHỐI GẠCH', 40, H0 + 68);
    chu('500 25px', '#6F675B', tenDay(phong) + (tenCachDay(phong) ? ' · Phong cách ' + tenCachDay(phong) : ''), 40, H0 + 108);
    t.hang.forEach(function (h, i) {
      var y = H0 + DAU + i * cao, g = h.b.g, im = A[i][0], s = im && Math.min(88 / im.width, 88 / im.height);
      x.fillStyle = '#E8DFCF'; x.fillRect(40, y, W - 80, 1);
      if (im) x.drawImage(im, 40 + (88 - im.width * s) / 2, y + 12 + (88 - im.height * s) / 2, im.width * s, im.height * s);
      chu('600 19px', '#A07C40', h.ten.toUpperCase(), 152, y + 34); chu('700 28px', '#23201B', g.ma, 152, y + 66);
      chu('400 21px', '#6F675B', cm(g) + ' cm' + (chuMen(g) ? ' · ' + chuMen(g) : '') + (tinhTien ? ' · ' + so(h.m2) + ' m², ' + h.vien + ' viên' : '') + ' · lát ' + KIEU[h.b.kieu].toLowerCase(), 152, y + 97);
      chu('600 25px', '#23201B', tinhTien ? (h.lienHe ? giaNgan(h.b.g) : tien(h.tien)) : giaM2(g), W - 40, y + 62, true);
    });
    var y = H - 84; x.fillStyle = '#2A241B'; x.fillRect(0, y, W, 84);
    chu('600 28px', '#EBD7AE', tinhTien ? 'Tạm tính ' + tien(t.tong) : t.hang.some(function (h) { return h.b.g.rieng; }) ? 'Phối Gạch' : 'Phối Gạch · gạch Đồng Tâm', 40, y + 53);
    chu('400 20px', '#D8D0C2', KHACH ? 'Màu thật xem tại đại lý' : 'Giá bán lẻ niêm yết, màu thật xem tại đại lý', W - 40, y + 51, true);
    return new Promise(function (ok) { c.toBlob(ok, 'image/jpeg', 0.92); });
  });
}
function tepAnh() { return taoAnh().then(function (b) { return new File([b], 'phoi-gach-' + phong + '.jpg', { type: 'image/jpeg' }); }); }
function taiVe(f) { var a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000); bao('Đã lưu ảnh ' + f.name); }
function chiaDuoc(f) { return /Android|iPhone|iPad/i.test(navigator.userAgent) && navigator.canShare && navigator.canShare({ files: [f] }); }
function luuAnh() { return tepAnh().then(function (f) { if (chiaDuoc(f)) return navigator.share({ files: [f] }).catch(function () {}); taiVe(f); }); }
// Điện thoại: mở bảng chia sẻ của máy (chọn Zalo rồi chọn người nhận). Máy tính: lưu ảnh, chép nội dung, mở Zalo Web.
function chiaSe() {
  var s = tinNhan(true); bao('Đang tạo ảnh…');
  return tepAnh().then(function (f) {
    if (chiaDuoc(f)) return navigator.share({ files: [f], title: 'Bộ phối gạch', text: s }).catch(function (e) { if (e.name !== 'AbortError') { $('xem-chia').textContent = s; $('d-chia').showModal(); } });
    $('xem-chia').textContent = s; $('d-chia').showModal();
  });
}
function chep(s) {
  if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(s).catch(function () { return chepCu(s); });
  return chepCu(s);
}
function chepCu(s) {
  var t = document.createElement('textarea'); t.value = s; (document.querySelector('dialog[open]') || document.body).appendChild(t); t.select(); var ok = document.execCommand('copy'); t.remove(); return ok ? Promise.resolve() : Promise.reject();
}
// Lưu một bộ vào bộ sưu tập (nút Lưu dưới hình, trên hình, trong 360° và ở Mặt tiền & sân vườn đều dùng chung). anh = ảnh nhỏ góc đang xem
// Lưu, tải ảnh, gửi link 360° đều cất vào đây (Yến 26/12/2026), cùng một bộ chỉ nằm một ô. tu = 1: app tự cất lúc tải ảnh, gửi link, không báo gì
function ghiBst(x, tu) {
  var d = nho('luu') || [], n, k = function (y) { return JSON.stringify([y.p, y.cach, y.w, y.b, y.mt && [y.mt.id, y.mt.kieu, y.mt.ngoi], y.ma]); }, kx = k(x); if (tu && d.some(function (y) { return k(y) === kx; })) return '';
  d = d.filter(function (y) { return k(y) !== kx; }); d.unshift(x); n = Math.min(d.length, 24); while (n && !nho('luu', d.slice(0, n))) n--; // máy hết chỗ thì bỏ bớt bộ cũ nhất
  if (!n) return 'Máy không cho lưu. Hãy tắt chế độ ẩn danh rồi thử lại.'; if (tu) { veLuu(); return ''; }
  veLuu(); return d.length > 24 ? 'Đã lưu vào bộ sưu tập. Bộ sưu tập giữ 24 bộ mới nhất, bộ cũ nhất vừa được bỏ ra.' : 'Đã lưu vào bộ sưu tập của bạn';
}
function luuPhong(anh, tu) { return ghiBst({ p: phong, cach: CACH[phong] || '', w: hinhLaWC(phong) ? WCX : '', b: nen1(BO[phong]), m2: M2[phong], tong: tinhTien ? tinh(phong).tong : 0, anh: anh || anhNho() }, tu); }
function luuMT(m, ten, ma, anh, tu) { return ghiBst({ p: 'mt', mt: m, ten: ten, ma: ma, b: {}, anh: anh }, tu); }
function veLuu() {
  var d = nho('luu') || []; veBst(d); $('so-luu').textContent = $('so-bst').textContent = d.length || '';
  $('ds-luu').innerHTML = d.map(function (x, i) {
    return '<div><img src="' + x.anh + '" alt=""><p><b>' + (x.mt ? esc(x.ten) : x.p === 'tam' && WC_TV[x.w] ? WC_TV[x.w].ngan : VUNG[x.p] ? tenPhong(x.p) : '') + '</b><br>' + (x.mt ? (x.ma || []).map(esc) : Object.keys(x.b).map(function (v) { return esc(x.b[v][0]); })).join(', ') + (x.tong && !KHACH ? '<br>' + tien(x.tong) : '') + '</p><div class="hang"><button class="chip" data-mo="' + i + '">Mở lại</button><button class="bo" data-xoa="' + i + '">Xoá</button></div></div>';
  }).join('') || '<p style="grid-column:1/-1">Chưa có bộ nào. Bộ nào bạn bấm Lưu, Tải ảnh hoặc Gửi link 360° sẽ nằm ở đây. Có hai bộ trở lên thì so sánh cạnh nhau được.</p>';
}

/* ---------- Tạo Dự Án Riêng (Yến 23/12/2026): chọn mẫu phòng, chọn gạch nền, tường, xoay 360°, lưu, gửi link ---------- */
// Mẫu phòng của dự án (Yến 24/12/2026): khoá trùng với PHONG_360 trong xem-360.js và trang xem/<khoá>-sangam.html. nen, tuong: gạch lát sẵn khi mới mở
var MAU_DA = { canho: { ten: 'Căn hộ hiện đại', phu: 'Đủ nội thất', nen: '8080BARI004-H+', tuong: '60120NILE001-H+' }, nhago: { ten: 'Phòng khách ấm cúng', phu: 'Đủ nội thất', nen: '2080BANYAN004-H+', tuong: '3060SAHARA005' }, rong: { ten: 'Phòng khách + bếp ăn', phu: 'Phòng trống' } }, mauDa = 'canho';
function phongDa(x) { return Object.prototype.hasOwnProperty.call(MAU_DA, x.p) ? x.p : 'rong'; } // dự án lưu trước 24/12/2026 đều là phòng trống
function veMauDa() { $('da-mau').innerHTML = Object.keys(MAU_DA).map(function (k) { var m = MAU_DA[k]; return '<button type="button" data-p="' + k + '" aria-pressed="' + (k === mauDa) + '"><img src="phong-cach/da-' + k + '.webp" alt="" width="480" height="270" loading="lazy"><b>' + m.ten + '</b><small>' + m.phu + '</small></button>'; }).join(''); }
var DA_TOI_DA = 40;
function duAn() { return nho('duan') || []; }
function veDuAn() {
  veMauDa(); var d = duAn(), ngay = function (t) { var x = new Date(t); return x.getDate() + '/' + (x.getMonth() + 1) + '/' + x.getFullYear(); };
  $('ds-da').innerHTML = d.map(function (x, i) {
    var g1 = tim(x.b.nen[0]), g2 = tim(x.b.tuong[0]), anh = function (g) { return g ? '<img src="' + esc(anhGoc(g)) + '" alt="">' : ''; };
    return '<div class="da-mot"><div class="da-anh">' + anh(g1) + anh(g2) + '</div><p><b>' + esc(x.ten) + '</b><br><small>' + MAU_DA[phongDa(x)].ten + '</small><br>Nền ' + esc(x.b.nen[0]) + '<br>Tường ' + esc(x.b.tuong[0]) + '<br><small>Sửa ' + ngay(x.ngay) + '</small></p><div class="hang"><button class="chip" data-mo="' + i + '">Mở 360°</button><button class="bo" data-ten="' + i + '">Đổi tên</button><button class="bo" data-xoa="' + i + '">Xoá</button></div></div>';
  }).join('') || '<p style="grid-column:1/-1">Chưa có dự án nào. Chọn một mẫu phòng ở trên, gõ tên khách rồi bấm Tạo dự án để chọn gạch nền, gạch tường và xoay 360°.</p>';
}
function anhGoc(g) { return (g.anh && g.anh[0]) || ('anh-gach/' + g.ma + '-1.webp'); }
function taoDuAn(ten) {
  ten = String(ten || '').trim().slice(0, 60); if (!ten) { bao('Gõ tên dự án (ví dụ tên khách) trước nha'); $('da-ten').focus(); return; }
  var t = TUONG_CHINH.khach, gn = (BO.khach && BO.khach.nen && BO.khach.nen.g) || tim(BO_CACH.sangam.khach.nen), gt = (BO.khach && BO.khach[t] && BO.khach[t].g) || tim(BO_CACH.sangam.khach[t]), m = MAU_DA[mauDa];
  if (m.nen) { gn = tim(m.nen) || gn; gt = tim(m.tuong) || gt; }
  var d = duAn(); d.unshift({ id: Date.now().toString(36), ten: ten, p: mauDa, ngay: Date.now(), b: nen1({ nen: dat(gn, 'nen', null), tuong: dat(gt, t, null) }) });
  if (d.length > DA_TOI_DA) { bao('Giữ ' + DA_TOI_DA + ' dự án mới nhất, dự án cũ nhất vừa được bỏ ra.'); d = d.slice(0, DA_TOI_DA); }
  if (!nho('duan', d)) return bao('Máy không cho lưu. Hãy tắt chế độ ẩn danh rồi thử lại.');
  $('da-ten').value = ''; veDuAn(); moDuAn(0);
}
function moDuAn(i) {
  var d = duAn(), s = d[i]; if (!s) return; var id = s.id, t = TUONG_CHINH.khach, phong = phongDa(s);
  var z = function (a, v) { var g = tim(a[0]); if (!g) return null; var o = dat(g, v, null); if (kieuDuoc(g, v).indexOf(a[1]) >= 0) o.kieu = a[1]; o.ngang = !!a[2] || g.rong === g.dai; if (TEN_RON[a[3]]) o.ron = a[3]; return o; };
  var B = { nen: z(s.b.nen, 'nen') || dat(tim(BO_CACH.sangam.khach.nen), 'nen', null), tuong: z(s.b.tuong, t) || dat(tim(BO_CACH.sangam.khach[t]), t, null) };
  var luu = function () { var d2 = duAn(), j = d2.findIndex(function (x) { return x.id === id; }); if (j < 0) return; d2[j].b = nen1({ nen: B.nen, tuong: B.tuong }); d2[j].ngay = Date.now(); d2.unshift(d2.splice(j, 1)[0]); nho('duan', d2); };
  var tai = window.Xem360 ? Promise.resolve() : new Promise(function (ok, loi) { var sc = document.createElement('script'); sc.src = 'xem-360.js'; sc.onload = ok; sc.onerror = function () { sc.remove(); loi(); }; document.head.appendChild(sc); });
  if ($('d-da').open) $('d-da').close();
  tai.then(function () {
    Xem360.mo({ phong: phong, cach: 'sangam', tenCach: 'Dự án ' + s.ten, B: B, hao: HAO.thang,
      ds: function (v) { return DS.filter(function (g) { return GoiY.hopVung(g, 'khach', v === 'nen' ? 'nen' : t); }); },
      kieuLat: function (v, z) { return KieuLat.cach(z.g, kieuDuoc(z.g, v === 'nen' ? 'nen' : t), v === 'nen'); }, doiLat: function (v, z) { B[v === 'nen' ? 'nen' : 'tuong'] = z; luu(); }, gan: function () { return GAN; },
      chon: function (v, g) { demPhoi(g, 'khach'); var k = v === 'nen' ? 'nen' : 'tuong'; B[k] = dat(g, k === 'nen' ? 'nen' : t, B[k]); luu(); return B[k]; },
      luu: function () { luu(); return 'Đã lưu vào dự án ' + s.ten; },
      // Link gửi khách: trang xem/<mẫu phòng>-sangam.html, không cần đăng nhập, tên dự án đi sau dấu ~
      guiLink: function (B2, c, chup) {
        var m = nen1({ nen: B2.nen, tuong: B2.tuong }), ma = function (a) { return a.join('_').replace(/\+/g, 'c'); };
        var l = location.origin + location.pathname.replace(/[^/]*$/, '') + 'xem/' + phong + '-sangam.html#' + phong + '.sangam.' + ma(m.nen) + '.' + ma(m.tuong) + '~' + encodeURIComponent(s.ten);
        return guiLink360(l, phong, B2, chup, 'sangam', null, null, s.ten);
      },
      dong: function () { veDuAn(); } });
  }).catch(function (e) { if (e) console.error(e); bao('Chưa mở được xem 360°. Kiểm tra mạng rồi thử lại.'); });
}

/* ---------- bộ gạch đã chọn, bộ phối của bạn, bộ sưu tập ---------- */
// Chỉ đọc dữ liệu thật của mã gạch (gach.json, Sheet): không tự đặt tên hay thông số
var ICON_NEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M2 18 7 9h10l5 9z"/><path d="M9.5 9 8 18M14.5 9l1.5 9M4.8 13.5h14.4"/></svg>';
var ICON_TUONG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="1"/><path d="M3 9.3h18M3 14.7h18M9 4v5.3M15 9.3v5.4M9 14.7V20"/></svg>';
function chuDep(s) { s = String(s || '').replace(/_/g, ' ').toLowerCase(); return s; }
function tenSP(g) {
  if (g.rieng) return g.ten;
  var x = g.xuong === 'porcelain' ? 'Gạch porcelain' : g.xuong === 'ceramic' ? 'Gạch ceramic' : 'Gạch';
  var v = g.van && g.van !== 'KHÔNG_HOA_VĂN' ? ' ' + chuDep(g.van) : '';
  return x + v + (g.mau ? ', màu ' + chuDep(g.mau) : '');
}
function vungDC(k) { return k === 'nen' ? 'nen' : TUONG_CHINH[phong]; }
function theDC(k) {
  var v = vungDC(k), z = v && BO[phong][v], g = z && z.g, chon = !!(g && GHIM[k] === g.ma), loai = k === 'nen' ? 'Gạch nền' : 'Gạch ốp tường';
  var dau = '<div class="dc-loai">' + (k === 'nen' ? ICON_NEN : ICON_TUONG) + '<span>' + loai + '</span>' + (g ? '<em class="dc-tt-chon">' + (chon ? '✓ Đã chọn' : 'Chưa chọn') + '</em>' : '') + '</div>';
  if (!g) return '<article class="dc-the dc-' + k + ' dc-trong">' + dau + '<p class="dc-rong">Chưa có gạch cho vùng này.</p>' + (v ? '<div class="dc-nut"><button class="chip" data-doi="' + k + '">Chọn mẫu</button></div>' : '') + '</article>';
  var men = chuMen(g);
  return '<article class="dc-the dc-' + k + (chon ? ' da-chon' : '') + '">' + dau +
    '<div class="dc-than"><div class="dc-anh"><img src="' + esc(g.anh[0]) + '" alt="Mặt gạch ' + esc(g.ma) + '" loading="lazy" style="background-color:rgb(' + g.rgb + ')"></div>' +
    '<div class="dc-tt"><b class="dc-ten">' + esc(tenSP(g)) + '</b><span class="dc-ma">Mã <b>' + esc(g.ma) + '</b></span>' +
    '<span class="dc-kt">' + cm(g) + ' cm' + (men ? ' · ' + men.charAt(0).toUpperCase() + men.slice(1) : '') + '</span>' +
    (chon ? '' : '<span class="dc-san">Đang dùng mẫu có sẵn của phòng</span>') + '</div></div>' +
    '<div class="dc-nut"><button class="chip" data-doi="' + k + '">Thay đổi</button><button class="bo" data-xoa="' + k + '"' + (chon ? '' : ' disabled') + '>Xoá lựa chọn</button></div></article>';
}
function veDaChon() {
  if (!$('dc-ds') || !BO[phong]) return;
  $('dc-phong').textContent = tenDay(phong);
  $('dc-ds').innerHTML = theDC('nen') + theDC('tuong');
  var du = ['nen', 'tuong'].every(function (k) { var z = BO[phong][vungDC(k)]; return z && GHIM[k] === z.g.ma; });
  $('bp-khoi').hidden = !du;
  if (du) {
    $('bp-ma').innerHTML = ['nen', 'tuong'].map(function (k) { var g = BO[phong][vungDC(k)].g; return '<span><i style="background-color:rgb(' + g.rgb + ');background-image:url(' + VePhong.anhNho(g) + ')"></i><small>' + (k === 'nen' ? 'Nền' : 'Tường') + '</small><b>' + esc(g.ma) + '</b></span>'; }).join('');
    $('bp-phong').textContent = tenDay(phong) + (tenCachDay(phong) ? ' · ' + tenCachDay(phong) : '');
  }
  hinhBP();
}
var henBP; function hinhBP() { clearTimeout(henBP); henBP = setTimeout(function () { if (henNet || bv.dangVe()) return hinhBP(); if (!$('bp-khoi').hidden && $('dang').hidden && ($('anh-that').hidden || phong === 'vuon')) $('bp-anh').src = anhNho(); }, 400); }
function veBst(d) {
  if (!$('bst-ds')) return; d = d || nho('luu') || [];
  $('bst-so').textContent = d.length ? '(' + d.length + ')' : '';
  $('bst-ds').innerHTML = d.length ? d.slice(0, 6).map(function (x, i) { return '<button data-mo="' + i + '" title="Mở lại bộ này"><img src="' + x.anh + '" alt="Bộ phối đã lưu ' + (i + 1) + '"></button>'; }).join('') : '<p>Chưa có ảnh nào. Chọn đủ gạch nền và gạch tường rồi bấm <b>Lưu bộ sưu tập</b> để giữ lại ảnh đã phối.</p>';
}
function xoaChon(k) {
  var ma = GHIM[k]; if (!ma) return;
  traMau('', k, ma); delete GHIM[k]; nho('ghim', GHIM);
  if (cheDo === 'anh') cheDo = 'phong';
  doi(k === 'nen'); bao('Đã xoá lựa chọn ' + (k === 'nen' ? 'gạch nền ' : 'gạch tường ') + ma + ', phòng trở về mẫu có sẵn.');
}
function ganDaChon() {
  $('dc-mo').onclick = function () { var mo = $('dc-khoi').classList.toggle('mo'); this.setAttribute('aria-expanded', mo); this.textContent = mo ? 'Thu gọn' : 'Chi tiết'; };
  $('dc-ds').onclick = function (e) {
    var d = e.target.closest('[data-doi]'), x = e.target.closest('[data-xoa]');
    if (x && !x.disabled) return xoaChon(x.dataset.xoa);
    if (!d) return; var v = vungDC(d.dataset.doi); if (!v) return;
    var m = document.querySelector('main'); m.dataset.t = 'vl'; $('tab-cc').querySelectorAll('[data-t]').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.t === 'vl'); });
    chonVung(v); epVung = v; if (window.innerWidth < 1100) $('b1').scrollIntoView({ block: 'start', behavior: 'smooth' }); else $('b1').scrollTop = 0; bao('Chọn mẫu ' + (d.dataset.doi === 'nen' ? 'gạch nền' : 'gạch tường') + ' mới trong danh sách');
  };
  // Đang xem ảnh thật thì quay về phòng phối chung trước, để ảnh lưu và gửi đi có đủ hai mẫu
  var tu3D = function (id) { return function () { var xong = function () { $(id).click(); }; if (cheDo === 'anh' && phong !== 'vuon') { cheDo = 'phong'; dungHinh().then(xong); } else xong(); }; };
  $('bp-luu').onclick = $('nut-luu-hinh').onclick = tu3D('nut-ghi'); $('bp-tai').onclick = tu3D('nut-tai'); $('bp-zalo').onclick = tu3D('nut-gui');
  $('bst-xem').onclick = $('nut-luu').onclick;
  $('bst-ds').onclick = function (e) { var b = e.target.closest('[data-mo]'); if (!b) return; veLuu(); var n = document.querySelector('#ds-luu [data-mo="' + b.dataset.mo + '"]'); if (n) n.click(); };
  new MutationObserver(function () { if ($('dang').hidden) hinhBP(); }).observe($('dang'), { attributes: true, attributeFilter: ['hidden'] });
  veDaChon(); veBst();
}

/* ---------- báo giá (tài khoản được phép): tải bao-gia.js khi bấm lần đầu ---------- */
function anhPhoi() {
  var cho = cheDo === 'anh' && phong !== 'vuon' ? (cheDo = 'phong', dungHinh()) : Promise.resolve(dangBan);
  return cho.then(function () { var c = document.createElement('canvas'); c.width = 1000; c.height = 625; try { phu(c.getContext('2d'), nguonAnh(), 0, 0, 1000, 625); return c.toDataURL('image/jpeg', 0.8); } catch (e) { return ''; } }, function () { return ''; });
}
// Nhân viên được báo giá: khớp tên đăng nhập hoặc tên hiển thị (không phân biệt dấu, hoa thường)
// Số điện thoại lấy từ máy chủ (DuLieu.nv), khớp theo tên đăng nhập hoặc tên hiển thị
function nvSdt() {
  var nv = DuLieu.nv(), c = function (x) { return boDau(x || '').toLowerCase().trim(); };
  (CAU_HINH.baoGia || []).forEach(function (x) { if (typeof x !== 'object') return; var y = nv.find(function (z) { return (x.u && c(z.u) === c(x.u)) || (x.ten && c(z.ten) === c(x.ten)); }); if (y) { if (y.sdt) x.sdt = String(y.sdt); if (y.ten && !x.khongLuu) x.ten = y.ten; } });
}
function nvBG(tk) { var u = String(tk.u || '').toLowerCase(), t = boDau(tk.ten || '').trim(); return (CAU_HINH.baoGia || []).find(function (x) { return typeof x === 'string' ? x.toLowerCase() === u : (x.u && x.u.toLowerCase() === u) || (x.ten && t && boDau(x.ten).trim() === t); }) || null; }
// Ảnh phối cho báo giá: lát lại phòng bằng đúng các mã trong báo giá rồi chụp. Nền và tường chính ưu tiên hai mã khác nhau.
// Lát thử, chụp xong thì trả phòng về đúng như khách đang phối: mã trong báo giá không thành mã khách đã chọn
var chupBG = Promise.resolve();
function anhTheoMa(mas) { var viec = chupBG.then(function () { return chupTheoMa(mas); }); chupBG = viec.catch(function () {}); return viec; }
function chupTheoMa(mas) {
  var ds = mas.map(function (m) { return THEO[m]; }).filter(Boolean); if (!ds.length) return Promise.resolve(null);
  var hop = function (p) { return ds.some(function (g) { return GoiY.hopVung(g, p, 'nen'); }) && ds.some(function (g) { return VUNG[p].some(function (v) { return v[0] !== 'nen' && GoiY.hopVung(g, p, v[0]); }); }); };
  var p = hop(phong) ? phong : Object.keys(VUNG).filter(function (x) { return x !== 'vuon'; }).find(hop) || Object.keys(VUNG).find(hop) || phong, B = {}, dung = [];
  var chon = function (v) { var cu = BO[p][v], l = ds.filter(function (g) { return GoiY.hopVung(g, p, v); }); if (!l.length) return null; if (cu && l.indexOf(cu.g) >= 0) return cu.g; return l.find(function (g) { return dung.indexOf(g) < 0; }) || l[0]; };
  ['nen', TUONG_CHINH[p]].concat(VUNG[p].map(function (v) { return v[0]; })).forEach(function (v) { if (B[v] !== undefined || !v) return; var g = chon(v); B[v] = g ? dat(g, v, BO[p][v]) : null; if (g) dung.push(g); });
  Object.keys(B).forEach(function (v) { if (!B[v]) delete B[v]; }); if (!B.nen) return Promise.resolve(null);
  if (BO[p].dai && mas.indexOf(BO[p].dai.g.ma) >= 0 && B[TUONG_CHINH[p]]) B.dai = BO[p].dai;
  var cu = { phong: phong, bo: BO[p], m2: M2[p], cheDo: cheDo, vung: vung }, tra = function () { if (BO[p] === B) { BO[p] = cu.bo; M2[p] = cu.m2; } phong = cu.phong; cheDo = cu.cheDo; vung = cu.vung; return doi(true); };
  phong = p; BO[p] = B; M2[p] = {}; cheDo = 'phong'; vung = 'nen';
  return doi(true).then(function () { return anhPhoi(); }).then(function (a) { var kq = a ? { anh: a, phoi: { p: p, b: nen1(B), c: CACH[p] || '', w: hinhLaWC(p) ? WCX : '', m2: {} } } : null; return tra().then(function () { return kq; }); }, function (e) { tra(); throw e; });
}
function coBaoGia() { return !!TK && !KHACH && (TK.quyen === 'quan-ly' || !!nvBG(TK)); }
// Vùng khách đã tự chọn gạch: nền và tường chính theo GHIM, vùng khác theo CHON_PHU. Gạch có sẵn của phong cách mẫu thì không tính
var CHON_PHU = {};
function chonPhu(p, v, g) { if (!loaiGhim(p, v)) CHON_PHU[p + v] = g ? g.ma : ''; }
function daChon(p, v, g) { var k = loaiGhim(p, v); return v === 'dai' || (k ? GHIM[k] : CHON_PHU[p + v]) === g.ma; }
// Gạch đang phối đưa sang báo giá, phiếu giao. chiChon: chỉ mã khách đã chọn. Số m² chỉ có khi khách đã tự nhập diện tích, diện tích phòng mẫu thì để trống
function dongPhoiBG(chiChon) {
  var r = [];
  tinh(phong).hang.forEach(function (h) {
    var g = h.b && h.b.g; if (!g || g.rieng || (chiChon && !daChon(phong, h.v, g))) return;
    var m2 = M2[phong][h.v] == null ? '' : Math.round((h.thung ? h.thung * g.vien * g.rong * g.dai / 1e6 : h.mua) * 100) / 100, c = r.find(function (x) { return x.ma === g.ma; });
    if (c) c.m2 = c.m2 === '' || m2 === '' ? '' : Math.round((c.m2 + m2) * 100) / 100; else r.push({ ma: g.ma, m2: m2 });
  });
  return r;
}
// Phiếu giao hàng: cùng quyền với báo giá. bg = báo giá chuyển sang (bấm từ màn hình Báo giá)
function moPhieuGiao(bg) {
  layGia();
  napJS(window.PhieuGiao ? [] : ['phieu-giao.js']).then(function () { PhieuGiao.mo({ tk: TK, ds: DS.filter(function (g) { return !g.rieng; }), tim: function (m) { return THEO[m] || null; }, timGan: tim, dongPhoi: dongPhoiBG, thuGia: thuGia, bg: bg && bg.dong ? bg : null }); })
    .catch(function (e) { console.error(e); bao('Chưa mở được phiếu giao hàng. Kiểm tra mạng rồi thử lại.'); });
}
// Tự tạo tài khoản khách đại lý: máy chủ tài khoản (bản 7) trả dl = 1 cho người được phép, máy chủ bản cũ không trả thì nút ẩn
function moDaiLy() { napJS(window.DaiLy ? [] : ['dai-ly.js']).then(function () { DaiLy.mo(TK); }).catch(function () { bao('Chưa mở được. Kiểm tra mạng rồi thử lại.'); }); }
function quyenDaiLy(dl) { TK.dl = dl; $('nut-dl').hidden = KHACH || !dl || !TK.h; }
function moThongKe() { ThongKe.mo({ theo: THEO }); }
function moBaoGia(ghiDe) {
  ghiDe = ghiDe && ghiDe.dongPhoi ? ghiDe : null;
  var tai = window.BaoGia ? Promise.resolve() : new Promise(function (ok, loi) { var s = document.createElement('script'); s.src = 'bao-gia.js'; s.onload = ok; s.onerror = function () { s.remove(); loi(); }; document.head.appendChild(s); });
  layGia(); // giá đã lấy quá lâu thì hỏi lại Sheet, có giá mới là báo giá tự đổi
  tai.then(function () {
    BaoGia.mo(Object.assign({ tk: TK, nv: nvBG(TK), ds: DS.filter(function (g) { return g.gia; }), tim: function (m) { return THEO[m] || null; }, timGan: tim, timDuoi: timDuoi, maAn: function (m) { return !!MA_AN[m] && !THEO[m]; }, maThieu: function (m) { return !!MA_THIEU[m]; }, thuGia: thuGia, tenSP: tenSP, tuongTu: function (g) { return tuongTu(g, function (x) { return x.gia && x.men === g.men && x.rong === g.rong && x.dai === g.dai; }, 12); }, anhPhoi: anhPhoi, anhTheoMa: anhTheoMa, phieuGiao: moPhieuGiao, thongKe: TK.quyen === 'quan-ly' ? moThongKe : null,
      dongPhoi: dongPhoiBG,
      phoi: function () { return { p: phong, b: nen1(BO[phong]), c: CACH[phong] || '', w: hinhLaWC(phong) ? WCX : '', m2: M2[phong] || {} }; },
      moPhoi: function (s) { if (s && s.mt) return moMatTien(s.mt); if (!s || !VUNG[s.p]) return; phong = s.p; BO[phong] = mo1(s.b, phong, true); M2[phong] = s.m2 || {}; if (PHONG_CACH[s.c]) CACH[phong] = s.c; WCX = WC_TV[s.w] ? s.w : ''; ghimBo(phong); cheDo = 'phong'; vung = 'nen'; doi(true); } }, ghiDe || {}));
  }).catch(function () { bao('Chưa mở được báo giá. Kiểm tra mạng rồi thử lại.'); });
}

// Gạch nổi bật: cùng một trang với link gửi khách (noi-bat/<mẫu>.html), mở trong khung phủ kín app; trang đó gọi lại NOI_BAT qua PG.noiBat
function moNoiBat() {
  if ($('nb')) return; var o = document.createElement('div'); o.id = 'nb'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Gạch nổi bật');
  o.style.cssText = 'position:fixed;inset:0;z-index:250;background:#263c78'; o.innerHTML = '<iframe title="Gạch nổi bật" allow="web-share; clipboard-write; accelerometer; gyroscope; autoplay" style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe>';
  var k = o.firstChild; k.onload = function () { k.contentWindow.focus(); }; k.src = 'noi-bat/3060snow001.html?app'; document.body.appendChild(o); document.documentElement.style.overflow = 'hidden';
}
var NOI_BAT = {
  co: function (ma) { return !!THEO[ma]; }, // mã đã ẩn khỏi bảng giá thì không giới thiệu
  // ô tìm mã trong màn: mọi mã của app, không kèm giá
  tim: function (q) { return timNhanh(q, 30).filter(function (g) { return anhCua(g).length; }).map(function (g) { return { ma: g.ma, ten: GoiY.dong(g), kt: cm(g), men: chuMen(g) || '', anh: VePhong.anhNho(g) }; }); },
  moMa: function (ma) { NOI_BAT.dong(); moTimNhanh(); $('tt-o').value = ma; veTimNhanh(); }, // mã chưa có trong màn: mở ô tìm của app để chọn chỗ lát
  dong: function () { var o = $('nb'); if (o) o.remove(); document.documentElement.style.overflow = ''; },
  // d.h = [phòng, phong cách, mã nền, mã tường]: mở đúng phòng trong hình, gạch được giữ lại như khi khách tự chọn
  phoi: function (d) {
    var p = d.h[0] === 'canho' ? 'khach' : d.h[0], st = d.h[1], t = TUONG_CHINH[p], n = THEO[d.h[2]], w = THEO[d.h[3]]; NOI_BAT.dong();
    veGocGiua(); WCX = ''; phong = p; CACH[p] = st; BO[p] = boCach(st, p); M2[p] = {}; vong = 0; iAnh = 0; cheDo = 'phong';
    if (n) BO[p].nen = dat(n, 'nen', null); if (w) { BO[p][t] = dat(w, t, null); if (p === 'tam') { delete BO[p].tren; delete BO[p].nhan; } }
    vung = d.ma === d.h[2] ? 'nen' : t; if (THEO[d.ma]) demPhoi(THEO[d.ma], p); ghimBo(p);
    doi(true); bao('Đã đưa ' + d.ten + ' vào ' + tenPhong(p).toLowerCase() + '. Bạn đổi tiếp gạch khác nếu muốn.');
    if (window.innerWidth < 1100) $('khung').scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
};

// Hiệu ứng tự lát nhà (Yến 30/12/2026; 31/12/2026 dời về thanh nút trên khung phối): phòng thô tự lát nền, ốp tường, bày nội thất, đúng phòng, phong cách và gạch đang phối.
// Cùng một trang với link gửi khách (xay-nha.html), phần sau dấu # viết như link xem.html: phòng.phongcách.nền.tường[.viền.trên[.kiểu dải]]
// Màn chúc mừng có bé bot và con vật nhảy múa (chuc-mung.js, chỉ tải khi cần). Mất mạng hay lỗi thì bỏ qua, không được chặn việc đang làm
function chucMung(o) { return napJS(['chuc-mung.js']).then(function () { ChucMung.mo(o); }).catch(function (e) { console.error(e); if (o.xong) o.xong(); }); }
// Lưu mẫu thì hay bấm nhiều lần, nên khủng long chỉ nhảy ở lần lưu đầu tiên trong ngày
function mungLuuMau() {
  var d = nho('luu') || [], h = new Date().toDateString(), b; if (!d.length || nho('mungLuu') === h) return; nho('mungLuu', h); b = d[0].b || {};
  chucMung({ con: 'long', chu: 'Phối đẹp quá!', phu: 'Mẫu đã nằm trong bộ sưu tập của bạn', o: [['Mã gạch', Object.keys(b).filter(function (v) { return b[v] && b[v][0]; }).length], ['Đã lưu', d.length, ' bộ'], ['Mẫu này', 'Mới']] });
}
var HIEU_UNG = {
  dong: function () { var o = $('hu'); if (o) o.remove(); document.documentElement.style.overflow = ''; if ($('nut-hu').offsetParent) $('nut-hu').focus({ preventScroll: true }); },
  // Gạch của phòng: phòng đang phối lấy đúng bộ đang chọn; bấm sang phòng khác trong màn Hiệu ứng thì mang theo mẫu đã chọn, như khi đổi phòng ở khung phối
  gach: function (p) {
    var t = TUONG_CHINH[p], b = Object.assign({}, BO[p]);
    if (p !== phong) [['nen', 'nen'], ['tuong', t]].forEach(function (k) { var g = GHIM[k[0]] && (THEO[GHIM[k[0]]] || tim(GHIM[k[0]])), cu = b[k[1]]; if (!g || cu && cu.g.ma === g.ma) return; b[k[1]] = dat(g, k[1], cu); if (k[1] === 'duoi') { delete b.tren; delete b.nhan; } });
    var z = function (v) { return b[v] || dat(tim(BO_CACH.sangam[p][v]), v, null); }, r = { nen: z('nen'), tuong: z(t) }, d = b.dai;
    if (d && d.cfg && d.cfg.kieu !== 'chia3' && window.DaiVien) return Object.assign(r, { vien: d, tren: r.tuong, cfg: d.cfg });
    if (p !== 'tam') return r;
    // phòng tắm ốp nhiều mã: có viền thì ba phần; chỉ hai mã thì tường dưới thành các hàng đậm từ sàn lên
    if (b.vien) return Object.assign(r, { vien: b.vien, tren: b.tren || r.tuong });
    if (b.tren && b.tren.g !== r.tuong.g && window.DaiVien) return { nen: r.nen, tuong: b.tren, vien: r.tuong, tren: b.tren, cfg: DaiVien.mac({ kieu: 'tudo', t: -4, n: Math.max(1, Math.round(1200 / Math.min(r.tuong.g.rong, r.tuong.g.dai))), k: 0, tran: 0 }) };
    return r;
  },
  mo: function (p) {
    var wc = WC_TV[p] ? p : ''; if (wc) p = 'tam'; if (!CO_360[p]) return;
    var r = HIEU_UNG.gach(p), v = ['nen', 'tuong'].concat(r.vien ? ['vien', 'tren'] : []), ca = v.map(function (k) { return r[k]; }).find(function (z) { return !z.g.anh.length || z.g.chuaAnh; });
    if (ca) return bao('Mã ' + ca.g.ma + ' chưa có ảnh trong app nên chưa xem hiệu ứng được. Bạn chọn mã khác nha.');
    HIEU_UNG.dong(); var o = document.createElement('div');
    o.id = 'hu'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Hiệu ứng tự lát gạch'); o.style.cssText = 'position:fixed;inset:0;z-index:250;background:#1b1a18';
    o.innerHTML = '<iframe title="Hiệu ứng tự lát gạch" allow="web-share; clipboard-write; accelerometer; gyroscope; autoplay" style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe>';
    var k = o.firstChild; k.onload = function () { k.contentWindow.focus(); };
    k.src = 'xay-nha.html?app#' + [wc || p, CACH[p] || 'sangam'].concat(v.map(function (x) { return nen1({ z: r[x] }).z.slice(0, 4).join('_').replace(/\+/g, 'c'); }), r.cfg ? [DaiVien.ma(r.cfg)] : []).join('.');
    document.body.appendChild(o); document.documentElement.style.overflow = 'hidden';
  }
};

// Mặt tiền & sân vườn: phối trên ảnh nhà mẫu (tải phần riêng khi bấm lần đầu)
function napJS(ds) { return ds.reduce(function (p, u) { return p.then(function () { if (document.querySelector('script[src="' + u + '"]')) return; return new Promise(function (ok, loi) { var s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = function () { s.remove(); loi(); }; document.head.appendChild(s); }); }); }, Promise.resolve()); }
var xongRa = null; // "Ra mặt tiền" từ phòng khách 360°: lớp chuyển cảnh chờ mặt tiền hiện xong mới tắt
function moMatTien(lai) {
  napJS(['mat-tien.js', 'mat-tien-canh.js', 'mat-tien-man.js']).then(function () {
    MatTienMan.mo({ luu: luuMT, demPhoi: function (g) { demPhoi(g, 'mat-tien'); }, ds: DS, theo: THEO, tenSP: tenSP, hao: CAU_HINH.haoHut, bao: bao, mo: lai && lai.id ? lai : null, xem: lai && lai.xem, khach: KHACH, baoGia: coBaoGia() ? moBaoGia : null,
      guiLink: function (chu, l) {
        var rg = window.GachRieng && GachRieng.ds().find(function (g) { return new RegExp('(^|[^A-Z0-9-])' + g.ma + '([^A-Z0-9-]|$)').test(chu); }); if (rg) return bao(loiRieng(rg));
        if (/Android|iPhone|iPad/i.test(navigator.userAgent) && navigator.share) return navigator.share({ title: 'Mặt tiền & sân vườn · Phối Gạch Đồng Tâm', text: chu + '\n' + l }).catch(function (e) { if (e && e.name !== 'AbortError') chep(chu + '\n' + l).then(function () { bao('Đã chép link, dán vào Zalo gửi khách'); }); });
        hopLink(chu + '\n' + l, false, 'Link xem mặt tiền đã sẵn sàng'); chep(chu + '\n' + l).catch(function () {});
      },
      // Xem 360° sân trước nhà: nền sân và tường mặt tiền lấy theo gạch đang phối, đổi trong 360° thì màn mặt tiền đổi theo
      xem360: function (nen, tuong, chon, canh360, id, phoi) {
        var tai = window.Xem360 ? Promise.resolve() : napJS(['xem-360.js']);
        tai.then(function () {
          var rieng = id && Xem360.co(id); if (rieng) canh360 = id;
          var xr = xongRa; xongRa = null;
          Xem360.mo({ phong: canh360 || 'san', cach: 'sangam', xong: xr || undefined, luu: phoi && phoi.luu,
            guiLink: function (B2, c, chup) { var p2 = document.querySelector('#x360 .x-phong [aria-pressed="true"]'), q = p2 && p2.dataset.p || canh360 || 'san', m = nen1(B2), x = [q, 'sangam', m.nen, m.tuong]; if (rieng && phoi && q === id) x.push(phoi.link()); return guiLink360(location.origin + location.pathname.replace(/[^/]*$/, '') + 'xem/' + q + '-sangam.html#' + x.map(function (a) { return typeof a === 'string' ? a : a.join('_').replace(/\+/g, 'c'); }).join('.'), q, B2, chup, 'sangam', rieng && phoi && q === id ? phoi : null); }, B: { nen: dat(nen, 'nen', null), tuong: dat(tuong, 'tuong', null) },
            ds: function (v) { return DS.filter(function (g) { return g.anh && g.anh.length && (v === 'nen' || v === 'tam' || v === 'bac' ? /LÁT/.test(g.congNang || 'LÁT') : true); }); },
            chon: function (v, g) { chon(v, g); return dat(g, v === 'nen' ? 'nen' : 'tuong', null); }, dong: function () {},
            // "Đi vào nhà": từ sân mở cửa vào phòng khách 360° (gạch đang phối của phòng khách), rồi đi tiếp các phòng
            gachNha: function () { var k = CACH.khach || 'sangam', b = BO.khach || {}, m = BO_CACH.sangam.khach; return { cach: k, gach: [(b.nen || {}).g || tim(m.nen), (b.nhan || {}).g || tim(m.nhan)].filter(Boolean) }; },
            vaoNha: function (xong) { phong = 'khach'; WCX = ''; vung = 'nen'; loai = 'tat'; vong = 0; hien = 9; iAnh = 0; mo360({ xong: xong, tour: 1, raNgoai: function (xong) { var b = document.getElementById('mt-360'); if (!b) { xong(); throw 0; } xongRa = xong; b.click(); } }); }, ve360: rieng && phoi ? phoi.ve : null, ngoi: rieng && phoi ? phoi.ngoi : null, gachV: rieng && phoi ? phoi.gach : null, nhanV: rieng && phoi ? phoi.nhan : null });
        }).catch(function () { bao('Chưa mở được xem 360°. Kiểm tra mạng rồi thử lại.'); });
      } });
  }).catch(function () { bao('Chưa mở được phần mặt tiền. Kiểm tra mạng rồi thử lại.'); });
}

/* ---------- sự kiện ---------- */
function gan() {
  $('gia-cu').querySelector('button').onclick = thuGia;
  document.addEventListener('visibilitychange', function () { if (!document.hidden) layGia(); });
  $('nut-bg').onclick = moBaoGia; $('nut-pgh').onclick = moPhieuGiao; $('nut-tk').onclick = moThongKe; $('nut-dl').onclick = moDaiLy;
  $('nut-sang').onclick = function () { var h = document.documentElement, on = !h.classList.contains('sang'); h.classList.toggle('sang', on); try { localStorage.setItem('pg_sang', on ? '1' : '0'); } catch (e) {} bao(on ? 'Đã chuyển sang giao diện sáng' : 'Đã chuyển sang giao diện tối'); };
  $('tab-cc').onclick = function (e) { var b = e.target.closest('[data-t]'); if (!b) return; document.querySelector('main').dataset.t = b.dataset.t; $('tab-cc').querySelectorAll('[data-t]').forEach(function (x) { x.setAttribute('aria-selected', x === b); }); };
  $('phong').onclick = function (e) { if (e.target.closest('[data-mt]')) return moMatTien(); var w = e.target.closest('[data-wc]'); if (w) return hinhLaWC(phong) ? 0 : chonWC(w.dataset.wc, true); var b = e.target.closest('[data-p]'); if (!b || b.dataset.p === phong && !hinhLaWC(phong)) return; veGocGiua(); WCX = ''; phong = b.dataset.p; vung = 'nen'; loai = 'tat'; vong = 0; hien = 9; iAnh = 0; var loG = apGhim(phong); if (GHIM.nen || GHIM.tuong) cheDo = 'phong'; doi(true); baoGhim(phong, loG); };
  $('vung').onclick = function (e) { if (e.target.closest('[data-dai]')) return moDai(); var b = e.target.closest('[data-v]'); if (!b) return; if (b.dataset.v === 'tat') { loai = 'tat'; vung = 'nen'; hien = 9; veChon(); veVung(); veLoc(); veGach(); veDay(); } else chonVung(b.dataset.v); };
  $('dang-chon').onclick = function (e) {
    var b = e.target.closest('[data-k]'); if (!b) return; var k = b.dataset.k, o = BO[phong][vung];
    if (k === 'bo') { delete BO[phong][vung]; ghim(phong, vung, null); } else if (k === 'lat') { var kl = b.dataset.x.split('|'); o.kieu = kl[0]; if (o.g.rong !== o.g.dai) o.ngang = kl[0] === 'xuongca' ? o.ngang : kl[1] === '1'; } else o[k] = b.dataset.x;
    doi(false);
  };
  $('ds-thich').onclick = function (e) {
    var b = e.target.closest('[data-ma]'); if (!b) return; if (e.target.closest('.thich')) return doiThich(b.dataset.ma);
    var g = THEO[b.dataset.ma]; if (hopPhong(g)) { loai = 'tat'; vung = vungCho(g); } if (!GoiY.hopVung(g, phong, vung)) return bao('Mẫu ' + g.ma + ' không dùng cho ' + tenVung(phong, vung).toLowerCase() + ' của ' + tenPhong(phong).toLowerCase() + '.');
    BO[phong][vung] = dat(g, vung, BO[phong][vung]); ghim(phong, vung, g); if (vung === 'nen') vong = 0;
    xemSauChon(g);
    $('d-thich').close(); nhoGan(g); doi(vung === 'nen'); bao('Đã dùng ' + g.ma + ' cho ' + tenVung(phong, vung).toLowerCase());
  };
  $('ds-cach').onclick = function (e) { var w = e.target.closest('[data-wc]'); if (w) return chonWC(w.dataset.wc); var b = e.target.closest('[data-st]'); if (b) apDung(b.dataset.st, phong); };
  $('xem-tv').onclick = function () { moThuVien(); };
    $('tv-phong').onclick = function (e) { var b = e.target.closest('[data-p]'); if (b) { thuVien = b.dataset.p; var cuon = $('tv-phong').scrollLeft; veThuVien(); $('tv-phong').scrollLeft = cuon; $('tv-phong').querySelector('[aria-selected=true]').scrollIntoView({ block: 'nearest', inline: 'center' }); $('tv-ds').scrollTop = 0; } };
  $('tv-ds').onclick = function (e) { var b = e.target.closest('[data-ap]'); if (b) return mauTV().find(function (m) { return m.k === b.dataset.ap; }).ap(); var h = e.target.closest('.tv-the img'); if (h) xemAnhLon(h.closest('.tv-the').querySelector('[data-ap]').dataset.ap); };
  $('nut-tim').onclick = moTimNhanh;
  document.addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); moTimNhanh(); } else if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && !document.querySelector('dialog[open]')) { e.preventDefault(); moTimNhanh(); } });
  var hTim; $('tt-o').oninput = function () { clearTimeout(hTim); hTim = setTimeout(veTimNhanh, 120); };
  $('tt-kq').onclick = function (e) {
    var b = e.target.closest('[data-g]'); if (!b) return; var g = THEO[b.dataset.g], p = b.dataset.p, v = b.dataset.v;
    if (p !== phong) { phong = p; WCX = ''; vong = 0; }
    vung = v; loai = 'tat'; BO[p][v] = dat(g, v, BO[p][v]); ghim(p, v, g); chonPhu(p, v, g); if (v === 'nen') vong = 0;
    xemSauChon(g);
    $('d-tim').close(); hien = 9; nhoGan(g); doi(v === 'nen'); bao('Đã dùng ' + g.ma + ' cho ' + tenVung(p, v).toLowerCase() + ', ' + tenPhong(p).toLowerCase());
  };
    $('nut-to').onclick = function () { var k = document.documentElement; if (document.fullscreenElement) document.exitFullscreen(); else if (k.requestFullscreen) k.requestFullscreen().catch(function () { bao('Máy này không hỗ trợ xem toàn màn hình.'); }); else bao('Máy này không hỗ trợ xem toàn màn hình.'); };
  document.addEventListener('fullscreenchange', function () { document.documentElement.classList.toggle('toan-man', document.fullscreenElement === document.documentElement); setTimeout(veLai, 120); });
  $('nut-lai').onclick = function () { if (hinhLaWC(phong)) { GHIM = {}; nho('ghim', GHIM); chonWC(WCX); return bao('Đã đặt lại ' + tenDay(phong).toLowerCase() + ' về bộ mẫu ban đầu'); } var o = {}, st = BO_CACH.sangam[phong] ? 'sangam' : null; if (st) o = boCach(st, phong); else Object.keys(MAC_DINH[phong]).forEach(function (v) { var g = tim(MAC_DINH[phong][v]); if (g) o[v] = dat(g, v, null); }); BO[phong] = o; M2[phong] = {}; CACH[phong] = st; traMau(phong, 'nen', GHIM.nen); traMau(phong, 'tuong', GHIM.tuong); GHIM = {}; nho('ghim', GHIM); vung = 'nen'; vong = 0; iAnh = 0; doi(true); bao('Đã đặt lại ' + tenPhong(phong).toLowerCase() + ' về bộ mẫu ban đầu'); };
  // Bấm lưu ngay khi gạch vừa chọn còn đang lát: chờ hình mới xong rồi làm tiếp
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#nut-tai,#nut-ghi,#g-anh,#c-anh'); if (!b || !dangBan) return;
    e.stopPropagation(); e.preventDefault(); bao('Đợi một chút, đang lát gạch vừa chọn…');
    (function cho() { var d = dangBan; if (d) d.then(function () { setTimeout(cho, 0); }, function () { setTimeout(cho, 0); }); else b.click(); })();
  }, true);
  $('nut-tai').onclick = function () { bao('Đang tạo ảnh…'); if (cheDo !== 'anh') luuPhong(null, 1); luuAnh(); };
  $('ds-gach').onclick = function (e) {
    var c = e.target.closest('[data-g]'); if (c) return dungO(THEO[c.dataset.g], c.dataset.p, c.dataset.v);
    var b = e.target.closest('[data-ma]'); if (!b) return; if (e.target.closest('.thich')) return doiThich(b.dataset.ma);
    var g = THEO[b.dataset.ma], dangCo = vungMang(g);
    if (dangCo) {
      // bấm lại mẫu đang tích: bỏ tích, trả vùng đó về mẫu trước (hoặc mẫu mặc định)
      vung = dangCo[0]; var kg = loaiGhim(phong, vung); chonPhu(phong, vung, null);
      if (kg) { traMau('', kg, g.ma); delete GHIM[kg]; nho('ghim', GHIM); }
      else { var ngan = TRUOC[phong + vung] || [], tr = ngan.pop(); while (tr && tr.g.ma === g.ma) tr = ngan.pop();
      if (tr && tr.g.ma !== g.ma) BO[phong][vung] = tr;
      else if (vung !== 'nen' && vung !== 'duoi') delete BO[phong][vung];
      else { var md = tim(MAC_DINH[phong][vung]); BO[phong][vung] = dat(md && md.ma !== g.ma ? md : DS.find(function (x) { return x.ma !== g.ma && GoiY.hopVung(x, phong, vung); }), vung, null); } }
      if (cheDo === 'anh' && !gomAnh().length) cheDo = 'phong';
      veVung(); veChon(); vePhu(vung === 'nen'); ghiTam(); sauHien(dungHinh);
      $('ds-gach').querySelectorAll('[data-ma]').forEach(function (x) { x.setAttribute('aria-pressed', dangDung(THEO[x.dataset.ma])); });
      return bao('Đã bỏ chọn ' + g.ma + (BO[phong][vung] && BO[phong][vung].g.ma !== g.ma ? ', ' + tenVung(phong, vung).toLowerCase() + ' trở lại ' + BO[phong][vung].g.ma : ''));
    }
    vung = vungCho(g); var cu = BO[phong][vung];
    if (cu) (TRUOC[phong + vung] = TRUOC[phong + vung] || []).push(cu);
    BO[phong][vung] = dat(g, vung, cu); ghim(phong, vung, g); chonPhu(phong, vung, g); demPhoi(g);
    if (vung === 'nen') vong = 0;
    // giữ nguyên danh sách để khách không bị nhảy chỗ khi đang lướt
    $('ds-gach').querySelectorAll('[data-ma]').forEach(function (x) { x.setAttribute('aria-pressed', dangDung(THEO[x.dataset.ma])); });
    // mẫu có ảnh phối sẵn: hiện ảnh thực tế trước
    // mẫu vừa tích có ảnh thực tế thì xem ảnh của chính mẫu đó, không có thì xem phòng 3D (không hiện ảnh của mã khác)
    xemSauChon(g);
    veVung(); veChon(); vePhu(vung === 'nen'); ghiTam(); sauHien(dungHinh);
    bao('Đã dùng ' + g.ma + ' cho ' + tenVung(phong, vung).toLowerCase() + '. Bấm lần nữa để bỏ.'); veDay();
    if (!GoiY.hopVung(g, phong, vung)) baoGhim(phong, [[g, vung]]);
    if (window.innerWidth < 1100) $('khung').scrollIntoView({ block: 'start', behavior: 'smooth' });
  };
  // Hàng "Đã chọn gần đây" và "Mẫu tương tự": thay gạch vùng đang chọn
  $('gan-day').onclick = $('tuong-tu').onclick = function (e) {
    var b = e.target.closest('[data-ma]'), g = b && THEO[b.dataset.ma]; if (!g || (BO[phong][vung] && BO[phong][vung].g === g)) return;
    var v = this.id === 'tuong-tu' || GoiY.hopVung(g, phong, vung) ? vung : vungCho(g), cu = BO[phong][v]; vung = v;
    if (cu) (TRUOC[phong + v] = TRUOC[phong + v] || []).push(cu);
    BO[phong][v] = dat(g, v, cu); ghim(phong, v, g); chonPhu(phong, v, g); demPhoi(g); if (v === 'nen') vong = 0;
    xemSauChon(g); veVung(); veChon(); veGach(); veDay(); vePhu(v === 'nen'); ghiTam(); sauHien(dungHinh);
    bao('Đã dùng ' + g.ma + ' cho ' + tenVung(phong, v).toLowerCase() + '.');
  };
  $('goi-tab').onclick = function (e) { if (e.target.closest('#goi-khac')) { vong++; return veGoi(true); } var b = e.target.closest('[data-i]'); if (b) { goiChon = +b.dataset.i; veGoi(false); } };
  $('goi-ct').onclick = function (e) {
    var b = e.target.closest('[data-dung]'); if (!b) return; var x = goi[+b.dataset.dung], n = { nen: BO[phong].nen };
    Object.keys(x.B).forEach(function (v) { n[v] = dat(x.B[v], v, null); demPhoi(x.B[v]); }); BO[phong] = n; ghimBo(phong); doi(false);
  };
  $('chi-anh').onclick = function () { chiAnh = !chiAnh; this.setAttribute('aria-pressed', chiAnh); hien = 9; veGach(); };
  $('che-do').onclick = function (e) { var b = e.target.closest('[data-c]'); if (!b || b.disabled) return; cheDo = b.dataset.c; iAnh = 0; dungHinh(); };
  $('nut-360').onclick = mo360; $('nut-gr').onclick = moRieng;
  $('nut-hu').onclick = function () { HIEU_UNG.mo(hinhP(phong)); };
  $('at-trai').onclick = function () { doiAnh(-1); }; $('at-phai').onclick = function () { doiAnh(1); };
  $('at-ma').onclick = function (e) { var b = e.target.closest('[data-v]'); if (b && b.dataset.v !== vAnh) { vAnh = b.dataset.v; iAnh = 0; veAnhThat(); } };
  $('at-nho').onclick = function (e) { var b = e.target.closest('[data-a]'); if (b) { iAnh = +b.dataset.a; veAnhThat(); } };
  var ax = null; $('anh-that').onpointerdown = function (e) { ax = e.clientX; };
  $('anh-that').onpointerup = function (e) { if (ax === null) return; var d = e.clientX - ax; ax = null; if (Math.abs(d) > 40) doiAnh(d > 0 ? -1 : 1); };
  $('at-img').onerror = function () { if (this.src && !/icon-192/.test(this.src)) $('at-nhan').textContent += ' (chưa tải được ảnh)'; };
  $('nut-thoat').onclick = function () { if (confirm('Đăng xuất khỏi app?')) DangNhap.thoat(); };
  $('chu-tk').onclick = function () { if (confirm((TK ? TK.ten + ': ' : '') + 'đăng xuất khỏi app?')) DangNhap.thoat(); };
  ['l-kho', 'l-mau', 'l-van', 'l-men'].forEach(function (i) { $(i).onchange = function () { hien = 9; veGach(); }; });
  var g; $('tim').oninput = function () { clearTimeout(g); g = setTimeout(function () { hien = 9; veGach(); }, 180); };
  $('them').onclick = function () { hien += 12; veGach(); };
  var doiM2 = function (e) { if (!e.target.dataset.v) return; var n = parseFloat(e.target.value); if (n >= 0) M2[phong][e.target.dataset.v] = n; else delete M2[phong][e.target.dataset.v]; veBang(); ghiTam(); };
  $('bang').onchange = doiM2; $('tien-ct').onchange = doiM2;
  $('bat-tien').onchange = function () { tinhTien = this.checked; nho('tinhTien', tinhTien); veBang(); };
  $('nut-ct').onclick = function () { if (!tinhTien && !KHACH) { tinhTien = true; nho('tinhTien', true); veBang(); } $('d-tien').showModal(); };
  $('m-tien').onclick = $('nut-ct').onclick;
  $('m-tv').onclick = function () { moThuVien(); };
  $('m-nb').onclick = $('xem-nb').onclick = moNoiBat;
  $('m-bst').onclick = function () { $('nut-luu').click(); };
  $('m-thich').onclick = function () { veThich(); $('d-thich').showModal(); };
  $('m-phoi').onclick = function () { $('tim').focus(); };
  $('m-chu').onclick = function () { window.scrollTo({ top: 0, behavior: 'smooth' }); $('trai').scrollTo({ top: 0, behavior: 'smooth' }); };
  $('nut-ghi').onclick = function () { var c = luuPhong(); bao(c); if (/^Đã lưu/.test(c)) mungLuuMau(); };
  $('nut-luu').onclick = function () { veLuu(); $('d-luu').showModal(); };
  $('nut-da').onclick = function () { veDuAn(); $('d-da').showModal(); };
  $('m-da').onclick = $('nut-da').onclick;
  // Mục mới có bé bot chỉ cho từng tài khoản (Yến 24/12/2026): thêm mục mới thì gọi beChi(id nút, khoá, lời)
  setTimeout(function () { beChi(['m-da', 'nut-them-dt', 'nut-da'], 'du-an', 'Tạo dự án phối riêng khác biệt mới ở đây nha!'); }, 2500);
  // Đang có lời chỉ khác hay hộp thoại che thì chờ rồi thử lại, mỗi lần mở app chỉ hiện một lần
  setTimeout(function chi(n) { n = n || 0; var ban = document.querySelector('.be-chi'); beChi('nut-hu', 'hieu-ung', 'Chọn gạch, chọn phòng xong bấm đây: phòng tự lát đúng gạch đó cho bạn xem!', 12000); if (n < 20 && (ban || !document.querySelector('.be-chi'))) setTimeout(chi, 4000, n + 1); }, 3500);
  setTimeout(function chi(n) { n = n || 0; var ban = document.querySelector('.be-chi'); beChi('nut-gr', 'gach-rieng', 'Thấy viên gạch đẹp mà chưa biết mã? Chụp rồi thêm ở đây, mình nhận mã và lát lên phòng cho bạn xem nha!', 12000); if (n < 20 && (ban || !document.querySelector('.be-chi'))) setTimeout(chi, 4000, n + 1); }, 4500);
  $('da-mau').onclick = function (e) { var b = e.target.closest('button'); if (b) { mauDa = b.dataset.p; veMauDa(); $('da-mau').querySelector('[data-p=' + mauDa + ']').focus(); } };
  $('da-tao').onclick = function () { taoDuAn($('da-ten').value); };
  $('da-ten').onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); taoDuAn($('da-ten').value); } };
  $('ds-da').onclick = function (e) {
    var b = e.target.closest('button'); if (!b) return; var d = duAn();
    if (b.dataset.mo != null) moDuAn(+b.dataset.mo);
    if (b.dataset.xoa != null) { var x = d[+b.dataset.xoa]; if (x && confirm('Xoá dự án "' + x.ten + '"?')) { d.splice(+b.dataset.xoa, 1); nho('duan', d); veDuAn(); } }
    if (b.dataset.ten != null) { var y = d[+b.dataset.ten], m = y && prompt('Tên mới cho dự án', y.ten); if (m && m.trim()) { y.ten = m.trim().slice(0, 60); nho('duan', d); veDuAn(); } }
  };
  $('ds-luu').onclick = function (e) {
    var d = nho('luu') || [], m = e.target.dataset.mo, x = e.target.dataset.xoa;
    if (x != null) { if (!confirm('Xoá bộ phối này khỏi bộ sưu tập? Link 360° đã gửi khách vẫn xem được.')) return; d.splice(+x, 1); nho('luu', d); veLuu(); }
    if (m != null && d[+m].mt) { $('d-luu').close(); return moMatTien(d[+m].mt); }
    if (m != null) { var s = d[+m]; phong = s.p; BO[phong] = mo1(s.b, phong, true); M2[phong] = s.m2 || {}; if (PHONG_CACH[s.cach]) CACH[phong] = s.cach; WCX = WC_TV[s.w] ? s.w : ''; ghimBo(phong); cheDo = 'phong'; vung = 'nen'; $('d-luu').close(); doi(true); }
  };
  $('nut-gui').onclick = function () { $('xem-tin').textContent = tinNhan(); $('d-gui').showModal(); };
  ['k-ten', 'k-sdt', 'k-ghi'].forEach(function (i) { $(i).oninput = function () { $('xem-tin').textContent = tinNhan(); }; });
  $('nut-chia').onclick = function () { $('d-gui').close(); chiaSe(); };
  $('c-anh').onclick = function () { tepAnh().then(taiVe); };
  $('c-zalo').onclick = function () { var mo = function () { window.open('https://chat.zalo.me/', '_blank', 'noopener'); }; chep(tinNhan(true)).then(function () { bao('Đã chép nội dung, chọn người nhận rồi dán'); mo(); }, function () { bao('Chưa chép được, bạn bôi đen nội dung để chép'); mo(); }); };
  $('g-anh').onclick = function () { luuAnh(); };
  $('g-zalo').onclick = function () {
    var so = window.TroLy && TroLy.soZalo && TroLy.soZalo(), mo = function () { window.open(so ? 'https://zalo.me/' + so : 'https://chat.zalo.me/', '_blank', 'noopener'); }; // số Zalo của tài khoản đang đăng nhập, không có thì mở Zalo để tự chọn người nhận (không dùng số riêng của Yến)
    chep(tinNhan()).then(function () { bao('Đã chép nội dung, dán vào Zalo nhé'); mo(); }, function () { bao('Chưa chép được, bạn bôi đen nội dung để chép'); mo(); });
  };
  document.querySelectorAll('dialog').forEach(function (d) { d.onclick = function (e) { if (e.target === d || e.target.className === 'dong') d.close(); }; });
  // Vuốt ngang để đổi góc nhìn, chạm để chọn vùng
  var cv = $('cv'), x0 = null;
  cv.onpointerdown = function (e) { x0 = e.clientX; };
  cv.onpointerup = function (e) {
    if (x0 === null) return; var d = e.clientX - x0; x0 = null;
    if (Math.abs(d) > 40) return xoay(d > 0 ? -1 : 1); if (Math.abs(d) > 10) return;
    var r = cv.getBoundingClientRect(), v = bv.cham((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); $('meo').hidden = true; $('meo').dataset.tat = 1; if (v) chonVung(v, true);
  };
  cv.onpointercancel = function () { x0 = null; };
  $('g-trai').onclick = function () { xoay(-1); }; $('g-phai').onclick = function () { xoay(1); };
  var h; window.addEventListener('resize', function () { clearTimeout(h); h = setTimeout(veLai, 150); });
  // Cài app
  // Chrome, Edge: bấm là hiện bảng cài của trình duyệt. Không có bảng đó thì chỉ cách cài đúng với máy đang dùng
  $('nut-cai').onclick = function () {
    var m = window.moiCai, ua = navigator.userAgent; window.moiCai = null;
    if (m) { m.prompt(); m.userChoice.then(function (r) { if (r.outcome === 'accepted') bao('Đang cài, biểu tượng Phối Gạch sẽ hiện trên máy bạn'); else bao('Chưa cài. Khi cần, tải lại trang rồi bấm Cài app.'); }); return; }
    $('cai-ly').textContent = /Zalo|FBAN|FBAV|Instagram/i.test(ua) ? 'Bạn đang mở trong Zalo hoặc Facebook nên chưa cài được. Hãy mở trang này bằng Chrome (Android) hoặc Safari (iPhone) rồi cài.'
      : /iPhone|iPad/i.test(ua) ? 'iPhone, iPad không cho web tự cài, bạn làm 2 bước ở dòng iPhone bên dưới.'
      : 'Trình duyệt chưa cho cài tự động. Có thể app đã được cài rồi, bạn tìm biểu tượng Phối Gạch trên máy. Nếu chưa có, làm theo cách dưới đây.';
    $('d-cai').showModal();
  };
  window.addEventListener('appinstalled', function () { $('nut-cai').hidden = true; });
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) $('nut-cai').hidden = true;
}

$('ten-app').textContent = CAU_HINH.ten;
function lay(u) { return fetch(u, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }); }
// Gạch tự chụp đứng chung danh sách với mã Đồng Tâm; DS_GACH (bé bot, báo giá) chỉ có mã Đồng Tâm
function gopRieng() { if (!window.GachRieng) return; var l = GachRieng.ds(); DS = l.concat(DS.filter(function (g) { return !g.rieng; })); l.forEach(function (g) { THEO[g.ma] = g; }); }
function moRieng() {
  GachRieng.mo({ cho: loaiGhim(phong, vung) === 'tuong' ? 'tuong' : 'nen', bao: bao, ds: function () { return DS; }, them: gopRieng, xoa: xoaRieng, thay: thayRieng, dung: function (g, k) {
    var v = k === 'nen' ? 'nen' : TUONG_CHINH[phong], cu = BO[phong][v]; if (cu && cu.g !== g) (TRUOC[phong + v] = TRUOC[phong + v] || []).push(cu);
    demPhoi(g); vung = v; loai = 'tat'; hien = 9; cheDo = 'phong'; if (v === 'nen') vong = 0; $('tim').value = ''; BO[phong][v] = dat(g, v, cu); ghim(phong, v, g);
    if (v === 'duoi') { delete BO[phong].tren; delete BO[phong].nhan; } // phòng tắm: mẫu tường phủ cả tường trên và khu tắm
    doi(v === 'nen'); bao('Đã ' + (k === 'nen' ? 'lát ' : 'ốp ') + g.ma + ' lên ' + (phong === 'vuon' ? (k === 'nen' ? 'sân' : 'tường') : k === 'nen' ? 'nền' : 'tường') + ' ' + tenDay(phong).toLowerCase() + '.'); if (!GoiY.hopVung(g, phong, v)) baoGhim(phong, [[g, v]]);
    if (window.innerWidth < 1100) $('khung').scrollIntoView({ block: 'start', behavior: 'smooth' });
  } });
}
// Mẫu tự chụp hoá ra trùng mã có sẵn: chỗ nào đang dùng mẫu đó thì đổi sang mã thật
function thayRieng(g, that) {
  ['nen', 'tuong'].forEach(function (k) { if (GHIM[k] === g.ma) { GHIM[k] = that.ma; nho('ghim', GHIM); } });
  Object.keys(BO).forEach(function (p) { Object.keys(BO[p]).forEach(function (v) { var z = BO[p][v]; if (z && z.g === g) BO[p][v] = v === 'dai' ? Object.assign({}, dat(that, 'vien', null), { cfg: z.cfg }) : dat(that, v, z); }); });
}
// Xoá mẫu tự chụp: chỗ nào đang dùng thì trở về gạch có sẵn của phòng
function xoaRieng(g) {
  delete THEO[g.ma]; gopRieng(); DS = DS.filter(function (x) { return x !== g; }); ['nen', 'tuong'].forEach(function (k) { if (GHIM[k] === g.ma) { delete GHIM[k]; nho('ghim', GHIM); } });
  GAN = GAN.filter(function (m) { return m !== g.ma; }); nho('gan', GAN); THICH = THICH.filter(function (m) { return m !== g.ma; }); nho('thich', THICH);
  Object.keys(TRUOC).forEach(function (k) { TRUOC[k] = TRUOC[k].filter(function (z) { return z.g !== g; }); });
  Object.keys(BO).forEach(function (p) { var m = CACH[p] ? boCach(CACH[p], p) : {}; Object.keys(BO[p]).forEach(function (v) { var z = BO[p][v], md; if (!z || z.g !== g) return; md = tim((MAC_DINH[p] || {})[v]); if (v !== 'dai' && (m[v] || md)) BO[p][v] = m[v] || dat(md, v, null); else delete BO[p][v]; }); });
  doi(true);
}
// Áp nội dung Sheet vào danh mục đang dùng (du-lieu.js). GOC = mọi mã có trong tệp app
var GOC = [];
function apSheet(t) {
  var k = t ? DuLieu.ap(GOC, t) : null; if (!k) return false;
  DS = k.ds; MA_AN = k.an; MA_THIEU = k.thieu; THEO = {}; DS.forEach(function (g) { THEO[g.ma] = g; }); window.DS_GACH = DS; /* bé trợ lý (tro-ly.js) tra hình, giá theo mã */ gopRieng();
  return true;
}
// Dải báo giá cũ dưới thanh đầu trang; giá mới thì ẩn đi. Màn Báo giá, Phiếu giao nghe sự kiện pg-gia để tự cập nhật
function veGiaCu() { nvSdt(); var k = DuLieu.tinhTrang(), e = $('gia-cu'); e.hidden = KHACH || !k.cu || k.cho; e.querySelector('span').textContent = k.chu; $('gia-luc').textContent = k.chu; window.dispatchEvent(new Event('pg-gia')); }
function nhanGia(t) {
  if (t && apSheet(t)) { DuLieu.nhanMoi(t); THICH = (nho('thich') || []).filter(function (m) { return THEO[m]; }); if (bv) { veLoc(); veGach(); veDay(); veBang(); veThich(); veDaChon(); } veGiaCu(); return true; }
  veGiaCu(); return false;
}
function layGia() { return DuLieu.moi() ? Promise.resolve(true) : DuLieu.dangTai() || DuLieu.hoi().then(nhanGia); }
function thuGia() { var b = $('gia-cu').querySelector('button'); b.disabled = true; b.textContent = 'Đang lấy…'; return DuLieu.hoi().then(nhanGia).then(function (ok) { b.disabled = false; b.textContent = 'Lấy lại giá'; bao(ok ? 'Đã cập nhật giá mới.' : 'Vẫn chưa lấy được bảng giá. Kiểm tra mạng rồi thử lại.'); return ok; }); }
// App đang mở lúc đổi mức thuế: lấy lại bảng giá để tính theo mức mới, không cần tắt mở app
(function () { var con = DuLieu.mocThue() - Date.now(); if (con > 0 && con < 2e9) setTimeout(function () { DuLieu.hoi().then(nhanGia); }, con + 1000); })();
// Bé bot báo thuế GTGT 10% từ 0h 1/1/2027 giờ Việt Nam (Yến 26/12/2026). Mỗi tài khoản bấm "Đã hiểu" là thôi; hiện đến hết 15/1/2027.
(function () {
  var moc = DuLieu.mocThue(), het = moc + 14 * 864e5, c = window.CAU_HINH && CAU_HINH.thue;
  if (!c || !isFinite(moc) || Date.now() > het) return;
  var loi = 'Từ hôm nay ' + c.tu.split('-').reverse().map(Number).join('/') + ' thuế GTGT tăng lên ' + c.moi + '%. App đã cập nhật giá theo thuế mới rồi nhé!';
  function bao() { // màn khác đang che (giới thiệu, 360°, bong bóng khác) thì chờ rồi thử lại; mỗi lần mở app hiện một lần
    if (Date.now() > het) return; beChi(['tl-nut'], 'thue-' + c.tu, loi, 30000);
    var b = document.querySelector('.be-chi p'); if (!(b && b.textContent.indexOf(loi) === 0)) setTimeout(bao, 5000);
  }
  var con = moc - Date.now();
  if (con <= 0) setTimeout(bao, 12000); // chờ bong bóng mục mới (8 giây) nếu có
  else if (con < 2e9) setTimeout(bao, con + 3000);
})();
// Khách đại lý: đổi chữ ở những chỗ có sẵn trong index.html nói về giá, tiền
function giaoDienKhach() {
  document.documentElement.classList.add('khach'); // index.html ẩn công tắc Tính tiền, ô giá, dòng giờ lấy giá
  document.querySelector('#tab-cc [data-t="cp"]').textContent = 'Số lượng';
  [].forEach.call($('nut-ct').childNodes, function (n) { if (n.nodeType === 3 && n.nodeValue.trim()) n.nodeValue = 'Tính số lượng gạch'; });
  $('m-tien').querySelector('span').textContent = 'Tính số lượng';
  $('d-tien').querySelector('h2').textContent = 'Số lượng gạch';
  $('gia-luc').nextElementSibling.textContent = 'Diện tích đang theo phòng mẫu, bạn sửa lại theo nhà mình. Số viên, số thùng đã cộng hao hụt. Màu trên màn hình có thể khác gạch thật, nên xem mẫu tại đại lý.';
}
var SHEET_TRE = null; // bảng giá về trong lúc app còn đang dựng
DangNhap.cho().then(function (tk) {
  TK = tk; KHACH = DangNhap.khach(tk); if (KHACH) giaoDienKhach(); var cc = true; /* giao diện cao cấp cho mọi tài khoản */ document.documentElement.classList.toggle('cao-cap', cc); try { localStorage.setItem('pg_cc', cc ? '1' : ''); } catch (e) {}
  var sg = null; try { sg = localStorage.getItem('pg_sang'); } catch (e) {} document.documentElement.classList.toggle('sang', cc && sg !== '0');
  $('nut-tk').hidden = KHACH || tk.quyen !== 'quan-ly'; ThongKe.bat(tk); quyenDaiLy(tk.dl); window.addEventListener('pg-quyen', function (e) { quyenDaiLy(e.detail.dl); });
  $('nut-pgh').hidden = $('nut-bg').hidden = !coBaoGia();
  $('chu-tk').textContent = (tk.ten || tk.u).trim().split(/\s+/).pop().charAt(0).toUpperCase(); $('chu-tk').title = tk.ten || tk.u;
  return Promise.all([lay('gach.json'), lay('anh-phoi.json').catch(function () { return { bo: [], them: [] }; }), DuLieu.moDau(function (t) { SHEET_TRE = [t]; if (bv) nhanGia(t); }), window.GachRieng ? GachRieng.nap(tk.u) : 0]); // bản lưu trên máy có ngay, bảng giá mới về sau
}).then(function (r) {
  var d = r[0], a = r[1];
  GOC = d.gach.concat(a.them || []); GOC.forEach(function (g) { g.gia = 0; }); // giá chỉ có sau khi đăng nhập, lấy từ Sheet
  BO_HANG = d.boHang || [];
  if (!apSheet(r[2])) { DS = GOC; DS.forEach(function (g) { THEO[g.ma] = g; }); window.DS_GACH = DS; gopRieng(); }
  (a.bo || []).forEach(function (b) { ANH[b.ma] = b.anh; });
  THICH = (nho('thich') || []).filter(function (m) { return THEO[m]; }); tinhTien = !KHACH && !!nho('tinhTien');
  var cu = nho('dang'), lk = null;
  Object.keys(MAC_DINH).forEach(function (p) {
    var o = {}; Object.keys(MAC_DINH[p]).forEach(function (v) { var g = tim(MAC_DINH[p][v]); if (g) o[v] = dat(g, v, null); });
    var c = cu && cu.bo && mo1(cu.bo[p], p); if (c && c.nen && !GoiY.hopVung(c.nen.g, p, 'nen') && GHIM.nen !== c.nen.g.ma) c = null; BO[p] = c && c.nen ? c : o; if (c && c.nen && cu.m2) M2[p] = cu.m2[p] || {};
  });
  // Lần đầu mở app: 4 phòng trong nhà hiện phong cách đứng đầu danh sách
  if (!cu) Object.keys(MAC_DINH).forEach(function (p) { var st = cachCua(p)[0]; if (BO_CACH.sangam[p]) { BO[p] = boCach(st, p); CACH[p] = st; } });
  if (cu && VUNG[cu.phong]) phong = cu.phong;
  if (cu && WC_TV[cu.wc]) WCX = cu.wc;
  if (cu && cu.cach) Object.keys(cu.cach).forEach(function (p) { if (VUNG[p] && PHONG_CACH[cu.cach[p]]) CACH[p] = cu.cach[p]; });
  // Máy dùng từ trước mà chưa chọn phong cách: hiện nội thất mới, giữ nguyên gạch đang lát
  Object.keys(BO_CACH.sangam).forEach(function (p) { if (!CACH[p]) CACH[p] = 'sangam'; });
  try { lk = location.hash.indexOf('#b=') === 0 && JSON.parse(decodeURIComponent(location.hash.slice(3))); } catch (e) { lk = null; }
  if (lk && VUNG[lk.p]) { var m = mo1(lk.b, lk.p, true); if (m.nen) { phong = lk.p; BO[phong] = m; M2[phong] = {}; if (PHONG_CACH[lk.c]) CACH[phong] = lk.c; WCX = WC_TV[lk.w] ? lk.w : ''; ghimBo(phong); } }
  bv = new VePhong.BoVe($('cv')); gan(); ganDaChon(); veLuu(); window.PG = { chucMung: chucMung, noiBat: NOI_BAT, hieuUng: HIEU_UNG, bv: bv, BO: BO, tinh: tinh, thuVien: { muc: Object.keys(NHOM_TV).concat(Object.keys(VUNG)), nhat: MOI_NHAT, mau: mauTV } }; if (SHEET_TRE) nhanGia(SHEET_TRE[0]); else veGiaCu(); return doi(true);
}).catch(function (e) { console.error(e); $('dang').textContent = 'Chưa tải được dữ liệu gạch. Kiểm tra mạng rồi mở lại.'; });
// App mở ngay từ bản đã lưu trong máy (sw.js). Có bản mới: khách chưa chạm gì thì tự mở lại bằng bản mới, đang dùng thì chỉ báo, lần mở sau sẽ là bản mới
if ('serviceWorker' in navigator && /^http/.test(location.protocol)) {
  var daCham = false, coBanCu = !!navigator.serviceWorker.controller;
  ['pointerdown', 'keydown'].forEach(function (k) { addEventListener(k, function () { daCham = true; }, { once: true, capture: true }); });
  navigator.serviceWorker.addEventListener('controllerchange', function () {
    if (!coBanCu) { coBanCu = true; return; }
    // Đang chúc mừng thì để chúc xong đã, đừng tải lại giữa chừng
    var cm = document.getElementById('cm'); if (cm) return cm.addEventListener('close', function () { location.reload(); });
    if (daCham) nutBanMoi(); else location.reload();
  });
  // Đang dùng mà có bản mới: hiện nút nổi "Có bản mới, bấm để cập nhật" (khỏi phải Ctrl+Shift+R hay đóng app)
  var nutBanMoi = function () {
    if (document.getElementById('ban-moi')) return;
    var b = document.createElement('button'); b.id = 'ban-moi'; b.type = 'button'; b.textContent = '✨ Có bản mới, bấm để cập nhật';
    // Đặt ở mép dưới giữa màn: trên cùng thì che hàng chọn phòng và nút "Đi vào nhà" (Yến 23 và 24/12/2026)
    b.style.cssText = 'position:fixed;left:50%;bottom:calc(96px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:99999;padding:10px 18px;border-radius:999px;border:1px solid #C8A46A;background:#C8A46A;color:#14161a;font:600 14px/1.2 inherit;box-shadow:0 6px 24px rgba(0,0,0,.35);cursor:pointer';
    b.onclick = function () { b.textContent = 'Đang cập nhật…'; location.reload(); }; document.body.appendChild(b);
  };
  // App để mở cả ngày (nhất là app cài trên điện thoại) thì cứ 30 phút và mỗi lần quay lại app hỏi xem có bản mới không
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (r) {
    if (!r) return; var hoi = function () { r.update().catch(function () {}); }; hoi();
    setInterval(hoi, 30 * 60e3); document.addEventListener('visibilitychange', function () { if (!document.hidden) hoi(); });
  }, function () {});
}
})();
