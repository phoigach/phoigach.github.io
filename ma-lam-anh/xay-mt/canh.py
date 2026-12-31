import re
S='C:/Users/Admin/AppData/Local/Temp/claude/s/982674818686/scratchpad/'
m=[l.rstrip() for l in open(S+'ra2/mat.txt',encoding='utf-8') if l.startswith('  {')]
m=[l.replace("phanChieu: 0.35 }","rieng: 1, phanChieu: 0.35 }") if "'via'" in l else l for l in m]; m[-1]=m[-1].rstrip(',')
o='''// Nhà nào có hiệu ứng tự lát (xay-mt.html): lớp mái chưa lợp (tho), thứ tự lợp từng viên ngói (thuTu), o = góc trên trái của hai lớp đó theo phần của ảnh, tam = chỗ máy tiến tới.
// ngang: chính ảnh của màn Mặt tiền. doc: khung hình đứng cho điện thoại, dựng cùng một cảnh. Dựng bằng ma-lam-anh/nha-mai-thai/xay.py (NGOI=lito là mái chưa lợp), ghép bằng ma-lam-anh/xay-mt/
(function () {
var g = window.CANH_MT.find(function (c) { return c.id === 'm16'; });
window.XAY_MT = {
  m16: {
    ngang: { tho: 'mat-tien/m16g-tho.webp', thuTu: 'mat-tien/m16g-thu-tu.png', o: [0.17, 0.19], tam: [0.5, 0.56] },
    doc: { tho: 'mat-tien/m16x-tho.webp', thuTu: 'mat-tien/m16x-thu-tu.png', o: [0.08, 0.28022], tam: [0.5, 0.48],
      canh: { id: 'm16', ten: g.ten, w: 1200, h: 2134, mac: g.mac, kieuMo: g.kieuMo, tenV: g.tenV, ngoiGoc: g.ngoiGoc, anh: 'mat-tien/m16x.jpg', na: 'mat-tien/m16x-na.png', sang: 'mat-tien/m16x-sang.jpg', ngoi: 'mat-tien/m16x-ngoi.png', ngoiA: ['mat-tien/m16x-ngoiA.webp', 'mat-tien/m16x-ngoiB.png', [0.08, 0.28, 0.92, 0.48]], mat: [
'''+'\n'.join('      '+l.strip() for l in m)+'''
      ] } }
  }
};
})();
'''
open(S+'nha/xay-mt-canh.js','w',encoding='utf-8',newline='\n').write(o)
p=S+'nha/xay-mt.html'; t=open(p,encoding='utf-8').read()
def d(a,b):
    global t; assert t.count(a)==1,(t.count(a),a); t=t.replace(a,b)
d("var g = ch[m.vung]; if (!g) return; var la = m === san, k = la ?","var g = ch[m.vung]; if (!g) return; var la = m === san || m.vung === 'via', k = m === san ?")
d("if (!la) t = khoang[0]","if (!la || coVia) t = khoang[0]")
d("}[m.vung] || [0.2, 1];",", san: [0, 0.8], via: [0.72, 1] }[m.vung] || [0.2, 1];")
d("canh.mat.forEach(mat);","var coVia = canh.mat.some(function (m) { return m.vung === 'via' && ch.via; }); canh.mat.forEach(mat);")
d("var t = ['san', 'dam', 'tuong', 'bac', 'cot'];","var t = ['san', 'dam', 'via', 'tuong', 'bac', 'cot'];"); d("var o = v === san || v === 'dam' ?","var o = v === san || v === 'dam' || v === 'via' ?")
open(p,'w',encoding='utf-8',newline='\n').write(t)
