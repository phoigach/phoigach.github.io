// quay(ten, w, h): 25 hình/giây, lái XAY.ve(s) như tay cuộn, có dòng chữ từng bước
window.quay = async function (ten, w, h) {
  if (!window.Mp4Muxer) await new Promise(function (o, l) { var s = document.createElement('script'); s.src = 'mp4-muxer.js'; s.onload = o; s.onerror = l; document.head.append(s); });
  await document.fonts.load('700 60px "Playfair Display"', 'Lát sân'); await document.fonts.load('500 30px "Be Vietnam Pro"', 'Lát sân');
  var FPS = 25, chu = [['Ngôi nhà lúc còn thô', 'Sân xi măng, tường tô, mái chưa lợp'], ['Lợp ngói', 'Từng hàng từ mép mái lên nóc'], ['Ốp gạch nhà', 'Tường, cột cổng rồi tới tam cấp'], ['Lát sân', 'Từng viên từ thềm nhà ra cổng'], ['Mời bạn vào nhà', 'Bấm Vào xem 360° để đi quanh sân']];
  var moc = [[0, 0], [1.6, 0], [5, 1], [5.8, 1], [9, 2], [9.8, 2], [13, 3], [13.6, 3], [14.6, 4], [17, 4]], sT = function (t) { for (var i = 1; i < moc.length; i++) if (t <= moc[i][0]) { var a = moc[i - 1], b = moc[i], k = (t - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * (.5 - Math.cos(Math.PI * k) / 2 * 1); } return 4; };
  var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'), M = new Mp4Muxer.Muxer({ target: new Mp4Muxer.ArrayBufferTarget(), video: { codec: 'avc', width: w, height: h, frameRate: FPS }, fastStart: 'in-memory' }), loi = null;
  var E = new VideoEncoder({ output: function (a, b) { M.addVideoChunk(a, b); }, error: function (e) { loi = e; } }), ok = 0;
  for (var cd of ['avc1.640028', 'avc1.4d0028', 'avc1.42E028']) { var cf = { codec: cd, width: w, height: h, bitrate: 9e6, framerate: FPS }; if ((await VideoEncoder.isConfigSupported(cf)).supported) { E.configure(cf); ok = 1; break; } }
  if (!ok) throw new Error('không có bộ nén'); var doc = h > w, n = 17 * FPS, nho = doc ? 1 : .8, cv = XAY.cv;
  for (var i = 0; i < n; i++) {
    var t = i / FPS, s = sT(t); XAY.ve(s); var k = Math.max(w / cv.width, h / cv.height), W = cv.width * k, H = cv.height * k; x.drawImage(cv, (w - W) / 2, (h - H) / 2, W, H);
    var y = doc ? h * .8 : h * .86, g = x.createLinearGradient(0, y - 190, 0, h); g.addColorStop(0, 'rgba(15,14,12,0)'); g.addColorStop(1, 'rgba(15,14,12,.78)'); x.fillStyle = g; x.fillRect(0, y - 190, w, h);
    var muc = t < 1.6 ? 0 : t < 5.4 ? 1 : t < 9.4 ? 2 : t < 13.6 ? 3 : 4, dau = [0, 1.6, 5.4, 9.4, 13.6][muc]; x.globalAlpha = muc ? Math.min(1, (t - dau) / .35) : 1; x.fillStyle = '#fff'; x.textAlign = 'center';
    x.font = '700 ' + 68 * nho + 'px "Playfair Display",serif'; x.fillText(chu[muc][0], w / 2, y); x.font = '500 ' + 34 * nho + 'px "Be Vietnam Pro",sans-serif'; x.fillText(chu[muc][1], w / 2, y + 58 * nho); x.globalAlpha = 1;
    var f = new VideoFrame(c, { timestamp: i * 1e6 / FPS, duration: 1e6 / FPS }); E.encode(f, { keyFrame: i % 50 === 0 }); f.close(); if (loi) throw loi;
    while (E.encodeQueueSize > 6) await new Promise(function (o) { var m = new MessageChannel(); m.port1.onmessage = o; m.port2.postMessage(0); });
  }
  await E.flush(); M.finalize(); var B = M.target.buffer; await fetch('/luu/' + ten + '.mp4', { method: 'POST', body: B }); return ten + ' ' + (B.byteLength / 1e6).toFixed(1) + ' MB';
};
