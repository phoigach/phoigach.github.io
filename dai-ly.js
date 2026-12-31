// Tài khoản đại lý: nhân viên tự tạo tài khoản cho khách đại lý đặt hạn dùng và theo dõi đại lý có dùng app không (Yến 31/12/2026).
// Ai được tạo do máy chủ tài khoản quyết định (duocTaoDL trong Apps Script bản 7, lúc đăng nhập trả dl = 1). Tài khoản tạo ra luôn là khách đại lý:
// tên đăng nhập bắt đầu bằng "daily", chỉ phối gạch, không có giá, tồn kho, báo giá, phiếu giao. Mật khẩu chỉ hiện một lần lúc tạo hoặc đổi, không lưu trên máy.
(function () {
'use strict';
var TK = null, d = null, DS = null, SUA = '', MOI = null, dangGoi = false, lan = 0, LINK = 'https://phoigach.github.io/';
var LOI = { KHONG_DU_QUYEN: 'Tài khoản của bạn chưa được phép tạo tài khoản đại lý.', TEN: 'Tên đại lý cần có chữ hoặc số.', MAT_KHAU: 'Mật khẩu cần từ 6 ký tự, viết liền, không dấu.', HAN: 'Hạn dùng phải là một ngày sau hôm nay.', KHONG_THAY: 'Không thấy tài khoản này nữa. Đóng màn này rồi mở lại.', QUA_NHIEU: 'Danh sách tài khoản đã quá dài, báo quản lý dọn bớt.', LENH_LA: 'Máy chủ chưa bật phần tạo tài khoản đại lý.' };
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function goi(lenh, them) {
  var g = fetch(CAU_HINH.taiKhoan, { method: 'POST', body: JSON.stringify(Object.assign({ u: TK.u, h: TK.h, lenh: lenh }, them)) }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  return Promise.race([g, new Promise(function (ok) { setTimeout(function () { ok(null); }, 30000); })]);
}
function loiCua(k) { return LOI[k.loi] || (k.ok === false ? 'Máy chủ không nhận. Đăng xuất, đăng nhập lại rồi thử lần nữa.' : LOI.LENH_LA); }
function tin(chu, xau) { if (!d) return; var e = d.querySelector('.dl-tin'); e.textContent = chu; e.classList.toggle('xau', !!xau); }
function thuGui() { return 'Tài khoản xem và phối gạch Đồng Tâm\n' + LINK + '\nTên đăng nhập: ' + MOI.id + '\nMật khẩu: ' + MOI.mk; }

function mo(tk) {
  if (d) return; TK = tk; MOI = null; DS = null; SUA = ''; dangGoi = false;
  d = document.createElement('div'); d.id = 'dl'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Tài khoản đại lý');
  d.innerHTML = '<header><b>Tài khoản đại lý</b><button class="dl-x" aria-label="Đóng">×</button></header><div class="dl-than">'
    + '<section><h3>Tạo tài khoản mới</h3><form><label>Tên đại lý<input name="ten" maxlength="60" autocomplete="off" placeholder="Ví dụ: Minh Phát" required></label><label>Mật khẩu <small>(để trống thì app tự đặt)</small><input name="mk" maxlength="30" autocomplete="off" autocapitalize="none" spellcheck="false"></label><label>Hạn dùng <small>(để trống là không giới hạn)</small><input name="han" type="date" min="' + ngayMai() + '"></label><button class="dl-chinh" type="submit">Tạo tài khoản</button></form>'
    + '<p class="dl-chu">Có hạn dùng thì tới ngày đó tài khoản tự khoá, bạn gia hạn lúc nào cũng được. Đại lý phối gạch, xem 360°, lưu mẫu, gửi link và hỏi bé bot cách dùng app. Không thấy giá, tồn kho, báo giá, phiếu giao.</p></section>'
    + '<p class="dl-tin" role="status"></p><div class="dl-moi"></div><section><h3>Theo dõi đại lý</h3><div class="dl-ds"></div></section></div>';
  document.body.appendChild(d); d.addEventListener('click', bam); d.querySelector('form').onsubmit = tao; document.addEventListener('keydown', phim); d.querySelector('[name=ten]').focus(); tai();
}
function dong() { document.removeEventListener('keydown', phim); if (d) d.remove(); d = null; MOI = null; lan++; var n = document.getElementById('nut-dl'); if (n) n.focus(); }
function phim(e) { if (e.key === 'Escape') dong(); }
function tai() {
  var l = ++lan; veDs();
  return goi('dlDs').then(function (k) { if (!d || l !== lan) return; if (k && k.dl === 1 && k.ds) DS = k.ds; else { DS = DS || false; tin(k ? loiCua(k) : 'Chưa tải được danh sách. Kiểm tra mạng rồi thử lại.', true); } veDs(); });
}
// Ngày theo giờ Việt Nam
function homNay() { return new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10); }
function ngayMai() { return new Date(Date.now() + 31 * 36e5).toISOString().slice(0, 10); }
function conHan(x) {
  if (x.het) return '<span class="chua">Đã hết hạn từ ' + esc(x.han) + '</span>'; if (!x.han) return '<span>Hạn dùng: không giới hạn</span>';
  var n = Math.round((luc(x.han + ' 00:00') - Math.floor((Date.now() + 252e5) / 864e5) * 864e5 + 252e5) / 864e5); return '<span' + (n <= 7 ? ' class="chua"' : '') + '>Hạn dùng: tới ' + esc(x.han) + (n > 0 ? ', còn ' + n + ' ngày' : '') + '</span>';
}
// Giờ máy chủ ghi: dd/MM/yyyy HH:mm, giờ Việt Nam
function luc(t) { var m = /^(\d\d)\/(\d\d)\/(\d{4}) (\d\d):(\d\d)/.exec(t || ''); return m ? Date.UTC(+m[3], m[2] - 1, +m[1], m[4] - 7, +m[5]) : 0; }
function cachDay(t) {
  var x = luc(t); if (!x) return 'Chưa vào app'; var ngay = function (y) { return Math.floor((y + 7 * 36e5) / 864e5); }, n = ngay(Date.now()) - ngay(x);
  return 'Vào app gần nhất: ' + (n <= 0 ? 'hôm nay ' + t.slice(11, 16) : n === 1 ? 'hôm qua ' + t.slice(11, 16) : n <= 30 ? n + ' ngày trước' : t.slice(0, 10));
}
function theoDoi(x) {
  if (x.lan == null) return '';
  return '<p class="dl-td">' + conHan(x) + '<span' + (luc(x.vao) ? '' : ' class="chua"') + '>' + esc(cachDay(x.vao)) + (x.lan ? ', tổng ' + x.lan + ' lần' : '') + '</span><span>30 ngày qua: ' + (x.luot ? 'chọn gạch ' + x.luot + ' lượt' : 'chưa chọn gạch') + '</span>' + ((x.ma || []).length ? '<span>Hay chọn: ' + x.ma.map(function (m) { return esc(m[0]) + (m[1] > 1 ? ' (' + m[1] + ')' : ''); }).join(', ') + '</span>' : '') + '</p>';
}
function veDs() {
  var o = d.querySelector('.dl-ds');
  if (DS === null) { o.innerHTML = '<p class="dl-chu">Đang tải danh sách…</p>'; return; }
  if (DS === false) { o.innerHTML = '<button data-v="tai">Tải lại</button>'; return; }
  var ql = TK.quyen === 'quan-ly', dung = DS.filter(function (x) { return Date.now() - luc(x.vao) < 30 * 864e5; }).length;
  o.innerHTML = DS.length ? (DS[0].lan == null ? '' : '<p class="dl-chu dl-tong">' + DS.length + ' đại lý, ' + dung + ' có vào app trong 30 ngày qua.</p>') + '<ul>' + DS.map(function (x, i) {
    return '<li' + (x.khoa || x.het ? ' class="khoa"' : '') + '><div><b>' + esc(x.ten || x.id) + '</b><span>' + esc(x.id) + (x.khoa ? ' · Đang khoá' : x.het ? ' · Hết hạn' : '') + '</span>' + (x.ngay || (ql && x.nguoi) ? '<small>' + esc([x.ngay && 'Tạo ' + x.ngay, ql && x.nguoi && 'bởi ' + x.nguoi].filter(Boolean).join(' ')) + '</small>' : '') + theoDoi(x) + '</div><button data-v="mk" data-i="' + i + '">Đổi mật khẩu</button><button data-v="han" data-i="' + i + '" aria-expanded="' + (SUA === x.id) + '">Hạn dùng</button><button data-v="khoa" data-i="' + i + '">' + (x.khoa ? 'Mở khoá' : 'Khoá') + '</button>'
      + (SUA === x.id ? '<p class="dl-han"><label>Tới ngày này thì khoá (chọn hôm nay là khoá ngay)<input type="date" min="' + homNay() + '" value="' + (x.het ? '' : esc((x.han || '').split('/').reverse().join('-'))) + '"></label><button class="dl-chinh" data-v="luuhan" data-i="' + i + '">Lưu hạn</button>' + (x.han ? '<button data-v="bohan" data-i="' + i + '">Bỏ hạn</button>' : '') + '</p>' : '') + '</li>';
  }).join('') + '</ul>' : '<p class="dl-chu">Chưa có tài khoản nào.</p>';
}
function veMoi() {
  d.querySelector('.dl-moi').innerHTML = MOI ? '<section><h3>' + esc(MOI.tua) + '</h3><dl><dt>Tên đăng nhập</dt><dd>' + esc(MOI.id) + '</dd><dt>Mật khẩu</dt><dd>' + esc(MOI.mk) + '</dd></dl><div class="dl-nut"><button class="dl-chinh" data-v="chep">Chép để gửi Zalo</button>' + (navigator.share && /Android|iPhone|iPad/i.test(navigator.userAgent) ? '<button data-v="gui">Gửi</button>' : '') + '</div><p class="dl-chu">Mật khẩu chỉ hiện lần này. Quên thì bấm Đổi mật khẩu để lấy mật khẩu mới.</p></section>' : '';
}
// Mỗi lúc chỉ một lệnh ghi, khỏi tạo trùng khi bấm nhanh hai lần
function lam(lenh, them, nut, dang) {
  if (dangGoi) return Promise.resolve(null); dangGoi = true; var cu = nut.textContent; nut.disabled = true; nut.textContent = dang; tin('');
  return goi(lenh, them).then(function (k) {
    dangGoi = false; nut.disabled = false; nut.textContent = cu; if (!d) return null;
    if (k && k.dl === 1) return k;
    if (k) tin(loiCua(k), true); else { tai(); tin('Mạng chậm, chưa nhận được trả lời. Xem danh sách bên dưới đã có thay đổi chưa rồi hãy làm lại.', true); }
    return null;
  });
}
function tao(e) {
  e.preventDefault(); var f = e.target, ten = f.ten.value.trim(), mk = f.mk.value.trim(), han = f.han.value;
  if (!/[a-z0-9]/i.test(ten.normalize('NFD').replace(/đ/gi, 'd'))) return tin(LOI.TEN, true);
  if (mk && !/^[A-Za-z0-9][A-Za-z0-9@#._-]{5,29}$/.test(mk)) return tin(LOI.MAT_KHAU, true);
  if (f.han.validity.badInput || (han && han < ngayMai())) return tin(LOI.HAN, true);
  lam('dlTao', { ten: ten, mk: mk, han: han }, f.querySelector('button'), 'Đang tạo…').then(function (k) { if (!k) return; f.reset(); hienMoi(k, 'Đã tạo tài khoản cho ' + k.ten); tai(); });
}
function hienMoi(k, tua) { MOI = { id: k.id, mk: k.mk, tua: tua }; veMoi(); d.querySelector('.dl-moi').scrollIntoView({ block: 'nearest' }); }
function chep(chu) {
  return (navigator.clipboard ? navigator.clipboard.writeText(chu) : Promise.reject()).catch(function () { var t = document.createElement('textarea'); t.value = chu; d.appendChild(t); t.select(); var ok = document.execCommand('copy'); t.remove(); if (!ok) throw 0; });
}
function bam(e) {
  var b = e.target.closest('button'); if (!b) return; if (b.classList.contains('dl-x')) return dong();
  var v = b.dataset.v, x = DS && DS[b.dataset.i];
  if (v === 'tai') { DS = null; tin(''); tai(); }
  if (v === 'chep') chep(thuGui()).then(function () { b.textContent = 'Đã chép, dán vào Zalo'; }, function () { tin('Máy không cho chép. Bạn chụp màn hình hoặc ghi lại giúp.', true); });
  if (v === 'gui') navigator.share({ text: thuGui() }).catch(function () {});
  if (v === 'khoa' && x && (x.khoa || confirm('Khoá tài khoản ' + (x.ten || x.id) + '? Đại lý sẽ không vào app được nữa, tới khi bạn mở khoá.'))) lam('dlKhoa', { id: x.id, khoa: x.khoa ? 0 : 1 }, b, 'Đang lưu…').then(function (k) { if (!k) return; x.khoa = x.khoa ? 0 : 1; tin(x.khoa ? 'Đã khoá ' + (x.ten || x.id) + '.' : 'Đã mở khoá ' + (x.ten || x.id) + '.'); veDs(); });
  if (v === 'han' && x) { SUA = SUA === x.id ? '' : x.id; veDs(); var o = d.querySelector('.dl-han input'); if (o) o.focus(); }
  if ((v === 'luuhan' || v === 'bohan') && x) {
    var h = v === 'bohan' ? '' : d.querySelector('.dl-han input').value; if (v === 'luuhan' && (!h || h < homNay())) return tin('Chọn hôm nay hoặc một ngày sau hôm nay.', true);
    lam('dlHan', { id: x.id, han: h }, b, 'Đang lưu…').then(function (k) { if (!k) return; x.han = k.han; x.het = k.het; SUA = ''; tin(k.het ? 'Đã khoá ' + (x.ten || x.id) + '. Muốn mở lại thì đổi hạn dùng.' : k.han ? (x.ten || x.id) + ' dùng được tới ' + k.han + '.' : 'Đã bỏ hạn dùng của ' + (x.ten || x.id) + '.'); veDs(); });
  }
  if (v === 'mk' && x && confirm('Đặt mật khẩu mới cho ' + (x.ten || x.id) + '? Mật khẩu cũ sẽ hết dùng được.')) lam('dlMk', { id: x.id }, b, 'Đang đổi…').then(function (k) { if (k) hienMoi(k, 'Mật khẩu mới của ' + (k.ten || k.id)); });
}
var s = document.createElement('style');
s.textContent = '#dl{text-align:left;position:fixed;inset:0;z-index:96;background:#F4EFE6;color:#2A2218;display:flex;flex-direction:column;font:15px/1.5 "Be Vietnam Pro",system-ui,sans-serif}#dl *{box-sizing:border-box}'
  + '#dl header{display:flex;align-items:center;padding:10px 16px;background:#fff;border-bottom:1px solid #E6DCC8}#dl header b{flex:1;font-size:17px;color:#7A5214}#dl .dl-x{border:0;background:#F2ECE0;width:44px;height:44px;padding:0;border-radius:50%;font-size:22px;color:#5A4C36}'
  + '#dl .dl-than{flex:1;overflow:auto;padding:14px 16px 28px;max-width:760px;width:100%;margin:0 auto}#dl section{background:#fff;border:1px solid #E2D6BE;border-radius:14px;padding:16px;margin-bottom:14px}#dl h3{margin:0 0 10px;font:700 16px/1.4 "Be Vietnam Pro",system-ui,sans-serif;color:#7A5214}'
  + '#dl form{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:end}#dl form button{justify-self:start}#dl label{display:block;font-size:14px;color:#5A4C36}#dl label small{font-size:13px}#dl input{display:block;width:100%;margin-top:5px;min-height:44px;padding:0 12px;border:1px solid #D9CBAE;border-radius:10px;background:#fff;color:#2A2218;font:inherit;font-size:16px}'
  + '#dl button{min-height:44px;padding:0 16px;border:1px solid #D9CBAE;border-radius:999px;background:#fff;color:#5A4C36;font:inherit;font-weight:600;white-space:nowrap;cursor:pointer}#dl button.dl-chinh{background:#8C5F1E;border-color:#8C5F1E;color:#fff}#dl button:disabled{opacity:.6;cursor:default}#dl button:focus-visible,#dl input:focus-visible{outline:2px solid #8C5F1E;outline-offset:2px}'
  + '#dl .dl-chu{margin:10px 0 0;font-size:14px;color:#6B5D45}#dl .dl-tin{margin:0 0 14px;font-weight:600;color:#24693A}#dl .dl-tin.xau{color:#A83232}#dl .dl-tin:empty{display:none}#dl .dl-moi section{border:2px solid #8C5F1E}#dl dl{display:grid;grid-template-columns:auto 1fr;gap:4px 16px;margin:0 0 14px}#dl dt{color:#6B5D45}#dl dd{margin:0;font-weight:700;font-size:18px;overflow-wrap:anywhere;user-select:all}#dl .dl-nut{display:flex;flex-wrap:wrap;gap:8px}'
  + '#dl ul{list-style:none;margin:0;padding:0}#dl .dl-han{display:flex;flex-wrap:wrap;gap:8px;align-items:end;flex:1 0 100%;margin:4px 0 0}#dl li{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:12px 0;border-top:1px solid #F0E8D8}#dl li:first-child{border-top:0;padding-top:0}#dl li div{flex:1;min-width:0;overflow-wrap:anywhere}#dl li b,#dl li span,#dl li small{display:block}#dl li span{color:#5A4C36}#dl li small{font-size:13px;color:#6B5D45}#dl .dl-tong{margin:0 0 12px}#dl .dl-td{margin:6px 0 0;font-size:14px}#dl .dl-td .chua{color:#A8501E;font-weight:600}#dl li.khoa b{color:#6B5D45}#dl li.khoa div>span{color:#A83232}'
  + '@media(max-width:700px){#dl form{grid-template-columns:1fr}#dl form button{justify-self:stretch}#dl li div{flex:1 0 100%}}';
document.head.appendChild(s);
window.DaiLy = { mo: mo };
})();
