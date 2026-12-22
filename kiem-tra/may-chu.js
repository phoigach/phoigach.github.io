// Máy chủ tệp nhỏ để chạy app trên máy kiểm tra
const http = require('http'), fs = require('fs'), path = require('path');
const LOAI = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg' };
module.exports = goc => new Promise(ok => {
  const s = http.createServer((q, r) => {
    let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html';
    const f = path.join(goc, path.normalize(u));
    fs.readFile(f, (loi, d) => { if (loi) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': LOAI[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
  });
  s.listen(0, '127.0.0.1', () => ok({ dong: () => s.close(), url: 'http://127.0.0.1:' + s.address().port + '/' }));
});
