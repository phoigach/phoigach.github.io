// Xuất khung phòng các nhà mẫu 360° cho san-360.py
const s = require('fs').readFileSync(__dirname + '/../xem-360.js', 'utf8'), i = s.indexOf('SAN_360 = {'), R = {};
const P = new Function('return ' + s.slice(i + 10, s.indexOf('\n};', i) >= 0 ? s.indexOf('\n};', i) + 2 : s.indexOf('};', i) + 1))();
Object.values(P).forEach(p => { [p, p.diem2].forEach(q => { if (q && /-anh\d+$/.test(q.ma)) R[q.ma] = { R: q.R, may: q.may, mat: q.mat || [] }; }); });
console.log(JSON.stringify(R));
