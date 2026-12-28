// Xem phòng 360°: đứng giữa phòng, kéo để nhìn quanh, đổi gạch nền và tường ngay trong lúc xem.
// Nội thất, ánh sáng, phản chiếu dựng sẵn thành ảnh toàn cảnh (thư mục phong-360/); mặt gạch lát thật theo mm rồi chiếu bằng WebGL2.
(function () {
'use strict';
var V = window.VePhong, NHE = V.NHE, DEU = 0.85;
// MANH: máy tính, hoặc điện thoại đời mới (card hình nhận ảnh 8192, RAM từ 4 GB): cũng tải ảnh phòng và ảnh gạch nét sau khi phòng đã mở.
// Chỉ giữ ảnh nhẹ khi khách tự bật tiết kiệm dữ liệu. Không tin số đo tốc độ mạng của trình duyệt: wifi tốt nhiều lúc vẫn bị báo "2g", phòng mờ hẳn.
var MANG_IT = !!(navigator.connection && navigator.connection.saveData);
function manh(gl) { return !MANG_IT && gl.getParameter(gl.MAX_TEXTURE_SIZE) >= (NHE ? 8192 : 5120) && (navigator.deviceMemory || 4) >= 4; }
// may = chỗ đứng (mét), R = rộng, cao, sâu của phòng
// Mỗi phong cách một bộ ảnh; phong cách nào chưa dựng thì dùng Sang trọng ấm và ghi rõ trên tiêu đề
// Phong cách đã có ảnh 360° riêng; phong cách khác mượn phòng Sang trọng ấm. Ảnh: phong-360/<phòng>-<phong cách>360-<lớp>.webp
// DOI_TEP_360: ảnh dựng lại thì đặt tên tệp mới, máy khách không bị dính ảnh cũ đã lưu
var DOI_TEP_360 = { 'khach-sangam360': 'khach-sangam360t', 'ngu-sangam360': 'ngu-sangam360t', 'bep-sangam360': 'bep-sangam360v', 'tam-sangam360': 'tam-sangam360v', 'tam-marblekim360': 'tam-marblekim360v', 'khach-marblekim360': 'khach-marblekim360t', 'bep-marblekim360': 'bep-marblekim360v', 'ngu-marblekim360': 'ngu-marblekim360t', 'bep-luxury360': 'bep-luxury360v', 'ngu-luxury360': 'ngu-luxury360t', 'khach-luxury360': 'khach-luxury360t', 'tam-luxury360': 'tam-luxury360v', 'khach-modern360': 'khach-modern360t', 'ngu-modern360': 'ngu-modern360t', 'bep-modern360': 'bep-modern360v', 'tam-modern360': 'tam-modern360v', 'khach-heritage360': 'khach-heritage360t', 'ngu-heritage360': 'ngu-heritage360t', 'bep-heritage360': 'bep-heritage360v', 'tam-heritage360': 'tam-heritage360v', 'ngu-indochine360': 'ngu-indochine360t', 'bep-indochine360': 'bep-indochine360v', 'tam-indochine360': 'tam-indochine360v', 'khach-indochine360': 'khach-indochine360t', 'khach-scandinavian360': 'khach-scandinavian360t', 'ngu-scandinavian360': 'ngu-scandinavian360t', 'bep-scandinavian360': 'bep-scandinavian360v', 'tam-scandinavian360': 'tam-scandinavian360v', 'khach-tancodien360': 'khach-tancodien360t', 'ngu-tancodien360': 'ngu-tancodien360t', 'bep-tancodien360': 'bep-tancodien360v', 'tam-tancodien360': 'tam-tancodien360v' };
// DO_MOI_360: phòng có cảnh ngoài cửa sổ mới, chỉ lớp đồ đạc đổi (tệp -do2, -do2-nho)
// GUONG_360: gương trong phòng có sẵn trong ảnh soi đúng mã gạch đang ốp (Yến 27/12/2026). Mỗi gương: [trục tường (0: x, 2: z), vị trí mặt gương, tâm ngang, tâm cao (mét), độ cong (0 = phẳng), ô của gương trong ảnh 360° u, v, rộng, cao, ô trong tệp -guong.webp x, y, rộng, cao].
// Tệp <mã>-guong.webp: kênh trong suốt = phần tường, nền ốp gạch thấy trong gương; màu = ánh sáng trên phần đó. Ảnh phòng gốc giữ nguyên
var GUONG_360 = { 'tam-heritage360v': [[0, 0.03, 1.45, 1.6, 0, 0.262695, 0.424154, 0.07373, 0.119466, 0, 0, 1, 1]], 'tam-indochine360v': [[0, 0.03, 1.46, 1.61, 0, 0.267904, 0.422852, 0.06429, 0.129557, 0, 0, 1, 1]], 'tam-luxury360v': [[0, 0.03, 1.45, 1.63, 0, 0.26888, 0.422526, 0.062826, 0.131836, 0, 0, 1, 1]], 'tam-marblekim360v': [[0, 0.03, 1.45, 1.625, 0, 0.264974, 0.416992, 0.073568, 0.153971, 0, 0, 1, 1]], 'tam-modern360v': [[0, 0.03, 1.47, 1.63, 0, 0.25651, 0.413411, 0.084635, 0.136068, 0, 0, 1, 1]], 'tam-sangam360v': [[0, 0.03, 1.46, 1.64, 0, 0.251953, 0.408529, 0.095866, 0.145508, 0, 0, 1, 1]], 'tam-scandinavian360v': [[0, 0.03, 1.45, 1.61, 0, 0.265039, 0.424219, 0.074219, 0.114844, 0, 0, 1, 1]], 'tam-tancodien360v': [[0, 0.03, 1.45, 1.61, 0, 0.267773, 0.428906, 0.064453, 0.136328, 0, 0, 1, 1]], 'khach-heritage360t': [[2, 5.57, 1.83, 1.57, 0.5, 0.05306, 0.456055, 0.040527, 0.07487, 0, 0, 0.57907, 1], [0, 0.03, 2.13, 1.6, 0, 0.274414, 0.454102, 0.02946, 0.068034, 0.57907, 0, 0.42093, 0.908696]], 'khach-indochine360t': [[2, 5.57, 1.83, 1.57, 0.5, 0.05306, 0.45638, 0.040527, 0.074544, 0, 0, 1, 1]], 'khach-luxury360t': [[2, 5.57, 1.83, 1.57, 0.5, 0.051921, 0.45638, 0.041667, 0.07487, 0, 0, 0.520325, 0.995671], [0, 0.03, 2.7, 1.6, 0, 0.244792, 0.456055, 0.038411, 0.075195, 0.520325, 0, 0.479675, 1]], 'khach-marblekim360t': [[2, 5.57, 1.83, 1.5, 0.5, 0.051921, 0.460286, 0.04248, 0.080729, 0, 0, 1, 1]], 'khach-modern360t': [[2, 5.57, 1.83, 1.57, 0.5, 0.05306, 0.45638, 0.040527, 0.074544, 0, 0, 1, 1]], 'khach-sangam360t': [[2, 5.57, 1.83, 1.5, 0.5, 0.051921, 0.460286, 0.04248, 0.076823, 0, 0, 1, 1]], 'khach-scandinavian360t': [[2, 5.57, 1.83, 1.57, 0.5, 0.051562, 0.45625, 0.042188, 0.075781, 0, 0, 1, 1]], 'khach-tancodien360t': [[2, 5.57, 1.83, 1.57, 0.5, 0.052734, 0.458203, 0.041016, 0.071094, 0, 0, 1, 1]], 'ngu-sangam360t': [[2, 0.03, 4, 1.225, 0.75, 0.546549, 0.500326, 0.021484, 0.04362, 0, 0, 1, 1]], 'ngu-marblekim360t': [[0, 0.03, 1.97, 1.54, 0, 0.311361, 0.450195, 0.037109, 0.084635, 0, 0, 1, 1]] };
var DO_MOI_360 = { 'm01-anh4': 5, 'm02-anh3': 5, 'm03-anh2': 2, 'm03-anh7': 3, 'm04-anh3': 6, 'm05-anh2': 3, 'm05-anh8': 3, 'm06-anh2': 6, 'm07-anh2': 3, 'm07-anh7': 3, 'm08-anh2': 6, 'm09-anh2': 2, 'm09-anh7': 3, 'm10-anh3': 3, 'm10-anh7': 3, 'm11-anh2': 5, 'm12-anh3': 2, 'm13-anh2': 2, 'm14-anh2': 6, 'm15-anh3': 6, 'm12-anh7': 2, 'm13-anh7': 2, 'm18-anh4': 1 };
// Ảnh cửa kính, cửa sổ nét gấp đôi của nhà mẫu (phong-360/<mã>-cua.webp, dựng bằng ma-lam-anh/cua-360.py): [rộng, cao của tệp, rồi mỗi cửa: ô trong ảnh 5120x2560 (x0, y0, x1, y1), ô trong tệp (x, y, rộng, cao)]. In ra từ dan-cua-360.py
var CUA_360 = {
  'm01-anh4': [2140, 1558, [2090, 1043, 3152, 1814, 8, 8, 2124, 1542]],
  'm02-anh3': [1810, 1492, [2209, 1067, 3106, 1805, 8, 8, 1794, 1476]],
  'm03-anh7': [2186, 2794, [2313, 850, 3398, 1655, 8, 8, 2170, 1610], [1542, 838, 1887, 1414, 8, 1634, 690, 1152]],
  'm04-anh3': [1412, 2196, [2018, 949, 2716, 1551, 8, 8, 1396, 1204], [3271, 958, 3807, 1438, 8, 1228, 1072, 960]],
  'm05-anh8': [1852, 2222, [2385, 958, 3303, 1595, 8, 8, 1836, 1274], [1238, 960, 1738, 1418, 8, 1298, 1000, 916]],
  'm06-anh2': [1904, 1184, [2136, 1006, 3080, 1590, 8, 8, 1888, 1168]],
  'm07-anh7': [2148, 2598, [2346, 836, 3412, 1585, 8, 8, 2132, 1498], [1306, 912, 1945, 1446, 8, 1522, 1278, 1068]],
  'm08-anh2': [1594, 1120, [2192, 1108, 2981, 1660, 8, 8, 1578, 1104]],
  'm09-anh7': [1896, 1264, [2109, 1174, 3049, 1798, 8, 8, 1880, 1248]],
  'm10-anh7': [1872, 2524, [2112, 688, 3040, 1478, 8, 8, 1856, 1580], [1680, 789, 1834, 1245, 8, 1604, 308, 912]],
  'm11-anh2': [2140, 1374, [2022, 872, 3084, 1551, 8, 8, 2124, 1358]],
  'm12-anh7': [2544, 1516, [1920, 786, 3184, 1536, 8, 8, 2528, 1500]],
  'm13-anh7': [1894, 2420, [2249, 783, 3188, 1492, 8, 8, 1878, 1418], [1632, 783, 2008, 1268, 8, 1442, 752, 970]],
  'm14-anh2': [1600, 2102, [2228, 888, 3020, 1504, 8, 8, 1584, 1232], [1706, 910, 1988, 1329, 8, 1256, 564, 838]],
  'm15-anh3': [2866, 1564, [1845, 838, 3270, 1612, 8, 8, 2850, 1548]],
  'm18-anh4': [4060, 1624, [4084.29, 885.714, 5120, 1714.29, 0, 0, 2030, 1624], [0, 885.714, 1035.71, 1714.29, 2030, 0, 2030, 1624]]
};
// LOP_MOI: lớp ánh sáng, phản chiếu đã sửa thì đổi tên tệp để máy khách khỏi lấy bản cũ
var LOP_MOI = { 'm05-anh8-nang': 2, 'm05-anh8-phan': 2, 'm06-anh2-nang': 2, 'm03-anh7-phan': 2, 'm11-anh2-nang': 2, 'm14-anh2-nang': 2, 'm18-anh4-sang-san': 2 };
// NET_360: lớp dựng lại nét hơn. 1 = phản chiếu (tệp -phan2, -phan2-nho), 2 = ánh sáng trên gạch (tệp -sang2, chỉ máy tính tải)
var NET_360 = { 'vs-tugo360c': 3, 'wc-go360': 3, 'wc-gotrong360': 3, 'm16-net3': 3, 'm16-net3s': 3, 'm19-net2': 3, 'm17-net2': 3, 'm16-net2': 3, 'm16-net2s': 3, 'canho-jega360': 3, 'nhago-jega360': 3, 'khach-trong360': 3, 'ngu-trong360': 3, 'bep-trong360': 3, 'tam-trong360': 3, 'bep-heritage360v': 3, 'bep-indochine360v': 3, 'bep-luxury360v': 3, 'bep-marblekim360v': 3, 'bep-modern360v': 3, 'bep-sangam360v': 3, 'bep-scandinavian360v': 3, 'bep-tancodien360v': 3, 'khach-heritage360t': 3, 'khach-indochine360t': 3, 'khach-luxury360t': 3, 'khach-marblekim360t': 3, 'khach-modern360t': 3, 'khach-sangam360t': 3, 'khach-scandinavian360t': 3, 'khach-tancodien360t': 3, 'ngu-heritage360t': 3, 'ngu-indochine360t': 3, 'ngu-luxury360t': 3, 'ngu-marblekim360t': 3, 'ngu-modern360t': 3, 'ngu-sangam360t': 3, 'ngu-scandinavian360t': 3, 'ngu-tancodien360t': 3, 'tam-heritage360v': 3, 'tam-indochine360v': 3, 'tam-luxury360v': 3, 'tam-marblekim360v': 3, 'tam-modern360v': 3, 'tam-sangam360v': 3, 'tam-scandinavian360v': 3, 'tam-tancodien360v': 3 };
['m01', 'm02', 'm03', 'm04', 'm05'].forEach(function (m) { NET_360[m + '-net1'] = 3; }); // mặt tiền dựng 3D (ma-lam-anh/nha-*)
// NANG_360: nhà mẫu có lớp nắng, bóng cây, bóng chậu thật trên gạch (tệp -nang, làm bằng ma-lam-anh/nang-360.py); trị 0,8 trong ảnh = gạch đúng màu viên thật
var NANG_360 = /^m(0[1-9]|1[0-5])-anh\d+$/;
// TRONG: đang xem phòng trống (nút Bỏ nội thất), giữ khi chuyển phòng; CO_TRONG: phòng đã có bản trống
var TRONG = false, CO_TRONG = { khach: 1, ngu: 1, bep: 1, tam: 1, wc: 1 };
var CACH_360 = ['sangam', 'marblekim', 'heritage', 'luxury', 'modern', 'scandinavian', 'indochine', 'tancodien'], PHONG_360 = {
  khach: { ten: 'Phòng khách', R: [5.6, 2.8, 5.6], may: [3.15, 1.45, 3.0], nhin: [-0.35, -0.08] },
  ngu: { ten: 'Phòng ngủ', R: [4.6, 2.8, 5.6], may: [2.7, 1.45, 3.5], nhin: [-0.12, -0.12] },
  bep: { ten: 'Phòng bếp', R: [4.2, 2.7, 3.9], may: [2.75, 1.45, 2.45], nhin: [-0.35, -0.1] },
  tam: { ten: 'Phòng tắm', R: [2.8, 2.6, 3.2], may: [1.5, 1.45, 2.0], nhin: [-0.1, -0.1] },
  // wc: dựng lại 27/12/2026 cho đủ đồ như phòng thật (canh_wc.py), chỗ đứng gần cửa nên mở ra thấy trọn bồn cầu
  wc: { ten: 'WC nhỏ', R: [1.4, 2.6, 2.2], may: [0.84, 1.42, 1.93], nhin: [-0.2, -0.3], cua: 'tam', guong: [0.034, 0.985, 1.585, 1.14, 1.96] },
  // vs: nhà vệ sinh tủ gỗ theo mẫu Yến gửi 25/12/2026, dựng Blender (ma-lam-anh/nha-ve-sinh/). vach: trụ cạnh vòi sen. guong: mặt gương [x, z từ, đến, y từ, đến], gạch trong gương đổi theo mã đang chọn
  vs: { ten: 'Nhà vệ sinh tủ gỗ', R: [1.84, 2.6, 2.95], may: [1.17, 1.28, 2.6], nhin: [-0.74, -0.24], ma: 'vs-tugo360c', cua: 'tam', vach: [[2, 0.8, 0, 0.24], [0, 0.24, 0, 0.8]], guong: [0.15, 0.815, 2.935, 1.385, 2.27] },
  // rong: phòng khách + bếp ăn liền nhau còn trống (ảnh 360° thiết kế JEGA của Yến, 23/12/2026), chỉ mở từ "Tạo Dự Án Riêng", không nằm trong hàng chuyển phòng
  rong: { ten: 'Phòng khách + bếp ăn', R: [4.117, 2.817, 9.967], may: [1.733, 1.04, 8.667], nhin: [0, -0.12], ma: 'rong-jega360', rieng: 1 },
  // canho, nhago: hai căn mẫu JEGA có nội thất (24/12/2026), chỉ mở từ "Tạo Dự Án Riêng". vach: tường không nằm trên vỏ hộp phòng [trục, vị trí, từ, đến] (mét)
  canho: { ten: 'Căn hộ hiện đại', R: [8.138, 2.79, 12.028], may: [5.425, 1.55, 6.355], nhin: [0, -0.16], ma: 'canho-jega360', rieng: 1, vach: [[0, 3.281, 5.882, 12.028]] },
  nhago: { ten: 'Phòng khách ấm cúng', R: [8.099, 3.058, 5.732], may: [6.785, 1.475, 5.068], nhin: [-0.25, -0.12], ma: 'nhago-jega360', rieng: 1, vach: [[0, 4.457, 0, 3.519], [2, 3.519, 0, 4.457], [0, 4.457, 4.527, 5.732]] } };
// Sân trước nhà (mở từ màn Mặt tiền & sân vườn): nền sân + tường mặt tiền, không nằm trong hàng chuyển phòng
var SAN_360 = { san: { ten: 'Sân trước nhà', R: [8.0, 4.4, 8.0], may: [4.0, 1.5, 5.2], nhin: [0, -0.12], ma: 'san-capbon368' },
  pho: { ten: 'Mặt tiền nhà phố', R: [6.0, 12.0, 14.0], may: [3.0, 1.6, 5.0], nhin: [0, 0.2], ma: 'pho-3tang360' },
  // Nhà mẫu có 360° riêng (nha: 1): san = gốc mặt phẳng nền sân của ảnh mẫu, dai = dải ngang trên mặt tiền, mat = mặt phụ (bậc, trụ cổng)
  // m11: ảnh 360° tạo sẵn của chính căn nhà, gạch thay ở nền sân, tường trắng và dải điểm nhấn (tường đá bên phải giữ như ảnh)
  m11: { ten: 'Nhà cấp 4 có sân, hoa văn quả trám', kho: 1.32, khoN: 1.13, R: [6.4, 7, 8.7], may: [3.1, 1.6, 4.68], nhin: [0, 0.1], ma: 'm11-anh2', nha: 1, cuaNha: [0, 0.08, 0.65, 0.43], san: [0.13, 9.35], sanK: 0.9, dai: [['nhan', 1.73, 2.28]], // tường mặt tiền: chân tường, dải đá chạy ngang thẳng băng trong ảnh
    mat: [['tuong', 3, 4.635, -4.39, 0, -0.5, 1.73], ['nhan', 3, 4.635, -4.39, 0, 1.73, 2.28], ['tuong', 3, 4.635, -4.39, 0, 2.28, 7], ['tuong', 3, 4.635, 0, 4.6, -0.5, 1.73], ['nhan', 3, 4.635, 0, 4.6, 1.73, 2.28], ['tuong', 3, 4.635, 0, 4.6, 2.28, 7],
      // tường rào bên trái
      ['tuong', 4.6493, 3.254, -1.5, 3.3, -0.5, 1.73], ['nhan', 4.6493, 3.254, -1.5, 3.3, 1.73, 2.28], ['tuong', 4.6493, 3.254, -1.5, 3.3, 2.28, 4.6], ['tuong', 4.6493, 3.254, -6.3, -1.5, -0.5, 1.73], ['nhan', 4.6493, 3.254, -6.3, -1.5, 1.73, 2.28], ['tuong', 4.6493, 3.254, -6.3, -1.5, 2.28, 4.6]] },
  m14: { ten: 'Nhà cấp 4 có sân, khung viền nâu', them: { nhan: 'Dải đá nâu' }, kho: 1.6, khoN: 1.51, R: [7.8, 7, 9.5], may: [4.0, 1.6, 5.29], nhin: [0, 0.1], ma: 'm14-anh2', nha: 1, cuaNha: [0.08, 0.1, 0.49, 0.38], san: [0.4, 7.3], sanK: 1.25, khung: [['vien', 1.15, 6.65, 0.95, 7.3, 0.65], ['vien', 2.4, 5.4, 2.2, 5.7, 0.65]], dai: [['nhan', 1.38, 1.8]], // tường mặt tiền: chân tường, dải đá chạy ngang thẳng băng trong ảnh
    mat: [['tuong', 3, 5.67, -6.24, -1.44, -0.5, 1.38], ['nhan', 3, 5.67, -6.24, -1.44, 1.38, 1.8], ['tuong', 3, 5.67, -6.24, -1.44, 1.8, 7], ['tuong', 3, 5.67, -1.44, 3.36, -0.5, 1.38], ['nhan', 3, 5.67, -1.44, 3.36, 1.38, 1.8], ['tuong', 3, 5.67, -1.44, 3.36, 1.8, 7], ['tuong', 3, 5.67, 3.36, 4.14, -0.5, 1.38], ['nhan', 3, 5.67, 3.36, 4.14, 1.38, 1.8], ['tuong', 3, 5.67, 3.36, 4.14, 1.8, 7]] },
  // m04: mặt tiền rộng trong ảnh 360° coi như mặt trụ tròn quanh chỗ đứng (trục 3)
  m04: { muot: 1, ten: 'Nhà cấp 4 mái thái, cột đá nâu', R: [30.0, 12.0, 40.0], may: [15.0, 1.5, 25.15], nhin: [0, 0.08], nhinMai: 0.1, khungNha: [-0.62, 0.56, -0.27, 0.46], ma: 'm04-net1', nha: 1, cuaNha: [-0.19, 0.04, 0.26, 0.24], san: [0, 12], tam: 12, phuNet: 0.48, roVan: 1, them: { nhan: 'Cột, chân tường', bac: 'Tam cấp', via: 'Mặt thềm, bồn cây, chân rào' }, phu: 'Nền sân, tam cấp, tường, cột',
    mat: [['via', 0, 6.0, 3.65, 32.15, 0, 0.6], ['via', 0, 24.0, 3.65, 32.15, 0, 0.6], ['via', 2, 32.15, 6.0, 12.5, 0, 0.6], ['via', 2, 32.15, 17.5, 24.0, 0, 0.6], ['via', 2, 3.65, 6.0, 24.0, 0, 0.6], ['bac', 2, 17.36, 9.85, 15.9, 0.0, 0.15], ['bac', 1, 0.15, 9.85, 15.9, 17.02, 17.36], ['bac', 2, 17.02, 9.85, 15.9, 0.15, 0.3], ['bac', 1, 0.3, 9.85, 15.9, 16.68, 17.02], ['bac', 2, 16.68, 9.85, 15.9, 0.3, 0.45], ['via', 1, 0.45, 9.85, 15.9, 13.87, 16.68], ['bac', 0, 15.9, 13.87, 16.68, 0, 0.45], ['nhan', 2, 16.4, 10.3, 10.9, 0.45, 3.16], ['nhan', 0, 10.9, 15.8, 16.4, 0.45, 3.16], ['nhan', 2, 16.4, 14.8, 15.4, 0.45, 3.16], ['nhan', 0, 14.8, 15.8, 16.4, 0.45, 3.16], ['nhan', 2, 13.862, 10.1, 20.35, 0, 1.11], ['tuong', 2, 13.858, 10.1, 20.35, 1.16, 3.78], ['via', 2, 15.006, 15.9, 20.45, 0, 0.38], ['via', 0, 7.156, 5.15, 30.75, 0, 0.36], ['via', 2, 30.756, 6.02, 7.15, 0, 0.36], ['via', 0, 22.844, 5.15, 30.75, 0, 0.36], ['via', 2, 30.756, 22.85, 23.98, 0, 0.36]] },
  m01: { muot: 1, ten: 'Nhà phố 3 tầng terrazzo', R: [30.0, 12.0, 40.0], may: [15.0, 1.5, 25.15], nhin: [0, 0.08], khungNha: [-0.31, 0.31, -0.17, 0.6], ma: 'm01-net1', nha: 1, cuaNha: [0.0, 0.002, 0.325, 0.176], san: [0, 12], tam: 12, phuNet: 0.48, roVan: 1, them: { bac: 'Bậc cửa' },
    mat: [['via', 1, 0.003, 8.34, 21.66, 10.13, 19.55], ['bac', 2, 10.13, 11.16, 18.84, 0.0, 0.15], ['bac', 1, 0.15, 11.16, 18.84, 9.55, 10.13], ['tuong', 2, 9.54, 11.16, 18.84, 0, 3.55], ['tuong', 2, 10.15, 11.16, 17.0, 3.53, 4.27], ['tuong', 2, 8.91, 11.16, 17.0, 3.85, 7.0], ['tuong', 2, 10.15, 11.16, 18.84, 6.93, 7.67], ['tuong', 2, 8.91, 11.16, 18.84, 7.25, 10.47], ['tuong', 2, 10.15, 17.0, 18.84, 3.53, 4.27], ['chan', 2, 10.706, 11.24, 12.36, 0, 0.32], ['chan', 0, 12.366, 10.18, 10.7, 0, 0.32]] },
  m02: { muot: 1, ten: 'Nhà phố 3 tầng đá trắng', R: [30.0, 12.0, 40.0], may: [15.0, 1.5, 25.15], nhin: [0, 0.08], khungNha: [-0.31, 0.31, -0.17, 0.61], ma: 'm02-net1', nha: 1, cuaNha: [-0.012, 0.002, 0.31, 0.176], san: [0, 12], tam: 12, phuNet: 0.48, roVan: 1, them: { nhan: 'Mép ban công', bac: 'Bậc cửa' },
    mat: [['bac', 2, 10.13, 11.125, 18.875, 0.0, 0.15], ['bac', 1, 0.15, 11.125, 18.875, 9.55, 10.13], ['tuong', 2, 9.54, 11.125, 18.875, 0, 3.55], ['nhan', 2, 10.15, 11.125, 17.093, 3.4, 4.07], ['tuong', 2, 8.91, 11.125, 17.093, 3.85, 7.1], ['nhan', 2, 10.15, 11.125, 17.867, 6.9, 7.57], ['tuong', 2, 8.91, 11.125, 17.867, 7.35, 10.65], ['chan', 2, 10.906, 10.97, 12.133, 0, 0.5], ['chan', 0, 12.139, 10.2, 10.9, 0, 0.5]] },
  m08: { ten: 'Nhà phố 3 tầng đá xám, khung terrazzo', them: { nhan: 'Khung nhà, ban công', bac: 'Tam cấp' }, kho: 1.23, khoN: 1.36, R: [24.0, 20.0, 24.0], may: [12.0, 2.38, 12.0], nhin: [0, 0.3], ma: 'm08-anh2', nha: 1, cuaNha: [0.04, -0.13, 0.49, 0.35], san: [0, 24.0],
    mat: [['tuong', 3, 4.49, -3.55, 3.6, 0, 3.65], ['tuong', 3, 4.49, -3.55, 3.6, 4.2, 6.8], ['tuong', 3, 4.49, 1.0, 2.4, 8.7, 16],
      ['nhan', 3, 4.45, -4.05, 4.05, 3.5, 4.45], ['nhan', 3, 4.45, -3.7, 3.0, 6.6, 8.95],
      ['nhan', 3, 4.3, -5.6, -3.5, 0, 3.3], ['nhan', 3, 4.3, 4.3, 5.9, 0, 3.3], ['bac', 3, 4.3, -2.05, 2.32, 0, 0.3]] },
  m12: { ten: 'Nhà cấp 4 có sân, khung viền đen', them: { nhan: 'Khung và dải đá đậm' }, kho: 1.68, khoN: 1.65, R: [10.0, 4.6, 7.0], may: [5.0, 1.6, 5.02], nhin: [0, 0.1], ma: 'm12-anh7', nha: 1, cuaNha: [0, 0.13, 0.77, 0.46], san: [2.93, 8.31], sanK: 0.85, khung: [['vien', 2.93, 6.85, 2.51, 8.31, 0.51], ['tam', 3.87, 5.91, 4.49, 6.55, 0]],
    mat: [['nhan', 3, 5.02, -6.25, -0.89, 1.89, 2.39], ['nhan', 3, 5.02, -0.89, 4.46, 1.89, 2.39], ['nhan', 3, 5.02, 4.46, 5.8, 1.89, 2.39],
      ['tuong', 3, 5.02, -6.25, -0.89, 0, 1.89], ['tuong', 3, 5.02, -0.89, 4.46, 0, 1.89], ['tuong', 3, 5.02, 4.46, 5.8, 0, 1.89],
      ['tuong', 3, 5.02, -6.25, -0.89, 2.39, 6.51], ['tuong', 3, 5.02, -0.89, 4.46, 2.39, 6.51], ['tuong', 3, 5.02, 4.46, 5.8, 2.39, 6.51],
      // tuong rao
      ['nhan', 4.63793, 3.546, -0.53, 2.62, 1.985, 2.693], ['tuong', 4.63793, 3.546, -0.53, 2.62, 2.693, 3.75], ['tuong', 4.63793, 3.546, -0.53, 2.62, -0.3, 1.985], ['nhan', 4.27328, 3.145, -2.87, 0.22, -0.3, 2.489], ['tuong', 4.27328, 3.145, -2.87, 0.22, 2.489, 3.34]] },
  m13: { ten: 'Nhà cấp 4 có sân, ô vuông xám', them: { nhan: 'Dải đá đậm, chân cột', bac: 'Bậc tam cấp' }, kho: 1.5, khoN: 1.44, R: [10.0, 4.4, 7.0], may: [5.0, 1.6, 5.73], nhin: [0, 0.1], ma: 'm13-anh7', nha: 1, cong: [[-1.1781, 1], [1.2763, 1]], cuaNha: [0.19, 0.17, 0.57, 0.44], san: [2.8, 8.21], sanK: 0.8, khung: [['vien', 2.8, 7.2, 2.7, 8.21, 0.6], ['vien', 4.0, 6.0, 3.85, 6.6, 0.6]],
    mat: [['nhan', 3, 5.7, -9.4, -8.25, -0.5, 6.7], ['nhan', 3, 5.7, 6.18, 7.25, -0.5, 6.7],
      ['tuong', 3, 5.7, -8.4, -3.6, -0.5, 6.7], ['tuong', 3, 5.7, -3.6, 1.2, -0.5, 6.7], ['tuong', 3, 5.7, 1.2, 6.0, -0.5, 6.7], ['tuong', 3, 5.7, 6.0, 6.4, -0.5, 6.7],
      // tuong rao
      ['bac', 3.5, 3.82, -2.133, 4.43, -0.3, 0.2], ['bac', 5, 0.2, -2.133, 4.43, 3.82, 5.02], ['bac', 3.5, 4.05, -2.261, 4.697, 0.18, 0.41], ['bac', 5, 0.41, -2.261, 4.697, 4.05, 5.25], ['bac', 3.5, 3.82, -4.407, -2.133, -0.3, 0.482], ['bac', 5, 0.482, -4.407, -2.133, 3.82, 5.02], ['nhan', 4.56185, 2.934, 0.9, 2.61, 1.621, 2.048], ['tuong', 4.56185, 2.934, 0.9, 2.61, 2.048, 3.29], ['tuong', 4.56185, 2.934, 0.9, 2.61, -0.3, 1.621], ['nhan', 4.30407, 3.733, -4.82, -0.28, 1.642, 2.08], ['tuong', 4.30407, 3.733, -4.82, -0.28, 2.08, 3.31], ['tuong', 4.30407, 3.733, -4.82, -0.28, -0.3, 1.642]] },
  // chiNen: chỉ nền sân đổi gạch (không có tường ốp), hàng nút dưới ghi gạch nhạt và gạch đậm phối
  // m17: dựng Blender 26/12/2026 (ma-lam-anh/nha-mai-do/) thay ảnh ghép từ video: cây từng lá, hoa từng cánh; tam cấp, thành bậc, chân trụ, chân tường ốp được gạch
  // m19: dựng Blender 26/12/2026 (ma-lam-anh/nha-rao-trang/): nhà nhìn chính diện, sân, tam cấp, chân rào, cột rào, chân trụ, tường đều ốp được
  m19: { muot: 1, ten: 'Nhà vườn mái ngói xanh, rào trắng', R: [30.0, 12.0, 45.0], may: [15.0, 1.5, 24.0], nhin: [0, 0.03], nhinMai: 0.12, mo0: 1.35, ma: 'm19-net2', nha: 1, cuaNha: [0, 0.05, 0.2, 0.24], san: [0, 12], tam: 12, phuNet: 0.48, them: { dam: 'Gạch đậm phối', bac: 'Bậc tam cấp', chan: 'Chân rào, thành bậc', cot: 'Cột rào, chân trụ', than: 'Thân cột hiên' }, phu: 'Nền sân, tam cấp, tường, cột, rào',
    mat: [['than', 2, 14.14, 12.83, 13.21, 1.84, 3.61], ['than', 0, 13.21, 13.76, 14.14, 1.84, 3.61], ['than', 2, 14.14, 16.79, 17.17, 1.84, 3.61], ['than', 0, 16.79, 13.76, 14.14, 1.84, 3.61],
      ['cot', 0, 9.69, 1.81, 2.19, 0.58, 2.05], ['cot', 0, 20.31, 1.81, 2.19, 0.58, 2.05], ['chan', 2, 2.19, 4.0, 26.0, 0, 0.52], ['cot', 2, 2.19, 3.81, 26.19, 0.58, 2.05],
      ['cot', 2, 9.94, 3.81, 4.19, 0.58, 2.05], ['cot', 2, 9.94, 25.81, 26.19, 0.58, 2.05], ['cot', 2, 13.815, 3.81, 4.19, 0.58, 2.05], ['cot', 2, 13.815, 25.81, 26.19, 0.58, 2.05],
      ['tuong', 2, 11.608, 9.0, 12.65, 0.75, 4.45], ['tuong', 2, 11.608, 17.35, 21.0, 0.75, 4.45], ['chan', 2, 11.66, 17.35, 21.0, 0, 0.69], ['chan', 2, 11.66, 9.0, 12.65, 0, 0.69],
      ['cot', 2, 17.69, 3.81, 4.19, 0.58, 2.05], ['cot', 2, 17.69, 25.81, 26.19, 0.58, 2.05], ['tuong', 2, 11.608, 12.65, 17.35, 0.75, 4.4], ['cot', 2, 28.935, 3.81, 4.19, 0.58, 2.05],
      ['cot', 2, 28.935, 25.81, 26.19, 0.58, 2.05], ['cot', 2, 21.565, 3.81, 4.19, 0.58, 2.05], ['cot', 2, 21.565, 25.81, 26.19, 0.58, 2.05], ['cot', 0, 8.39, 32.81, 33.19, 0.58, 2.05],
      ['cot', 0, 21.61, 32.81, 33.19, 0.58, 2.05], ['cot', 2, 25.06, 3.81, 4.19, 0.58, 2.05], ['cot', 2, 25.06, 25.81, 26.19, 0.58, 2.05], ['chan', 0, 4.19, 2.0, 33.0, 0, 0.52],
      ['chan', 0, 25.81, 2.0, 33.0, 0, 0.52], ['cot', 0, 4.19, 1.81, 33.19, 0.58, 2.05], ['cot', 0, 25.81, 1.81, 33.19, 0.58, 2.05], ['cot', 2, 14.22, 12.75, 13.29, 0.75, 1.71],
      ['cot', 0, 13.29, 13.68, 14.22, 0.75, 1.71], ['cot', 2, 14.22, 16.71, 17.25, 0.75, 1.71], ['cot', 0, 16.71, 13.68, 14.22, 0.75, 1.71], ['bac', 2, 14.42, 13.45, 16.55, 0.6, 0.75],
      ['bac', 1, 0.75, 12.65, 17.35, 11.62, 14.42], ['bac', 2, 14.74, 13.45, 16.55, 0.45, 0.6], ['bac', 1, 0.6, 13.45, 16.55, 14.42, 14.74], ['chan', 2, 32.81, 17.6, 26.0, 0, 0.52],
      ['chan', 2, 32.81, 4.0, 12.4, 0, 0.52], ['cot', 2, 32.81, 3.81, 12.59, 0.58, 2.05], ['cot', 0, 12.59, 32.81, 33.19, 0.58, 2.05], ['cot', 2, 32.81, 17.41, 26.19, 0.58, 2.05],
      ['cot', 0, 17.41, 32.81, 33.19, 0.58, 2.05], ['bac', 2, 15.06, 13.45, 16.55, 0.3, 0.45], ['bac', 1, 0.45, 13.45, 16.55, 14.74, 15.06], ['chan', 2, 15.45, 12.65, 13.45, 0, 0.77],
      ['chan', 0, 13.45, 14.12, 15.45, 0, 0.77], ['chan', 2, 15.45, 16.55, 17.35, 0, 0.77], ['chan', 0, 16.55, 14.12, 15.45, 0, 0.77], ['bac', 2, 15.38, 13.45, 16.55, 0.15, 0.3],
      ['bac', 1, 0.3, 13.45, 16.55, 15.06, 15.38], ['bac', 2, 15.7, 13.45, 16.55, 0.0, 0.15], ['bac', 1, 0.15, 13.45, 16.55, 15.38, 15.7]] },
  // m18: ghép từ video sân tường vàng (hình dựng 3D trên kênh @vibui.dongtam), video chỉ quay 90° nên mặt nhà kính, mái hiên phía sau dựng thêm (dung18.py)
  m18: { ten: 'Sân tường vàng, giàn gỗ', R: [60.0, 12.0, 60.0], may: [30.0, 1.5, 30.15], nhin: [-0.72, -0.16], mo0: 0.78, goc: 1.15, sanPh: 0, phang: 0, ma: 'm18-anh4', muot: 1, nha: 1, cuaNha: [-3.05, -0.04, 0.3, 0.36], san: [0, 12], tam: 12, tenT: 'Tường sân', them: { nhan: 'Tường nhà', dam: 'Gạch đậm phối', via: 'Lối đi cao', bac: 'Mặt bậc' }, phu: 'Nền sân, lối đi, bậc, tường sân, tường nhà',
    // tường nhà quanh cửa kính (Yến 27/12/2026): 7 mảng chung một lưới gạch, số cuối [gốc x, chân, đỉnh]
    mat: [['via', 1, 0.08, 27.76, 32.24, 20.87, 28.278], ['bac', 2, 28.278, 27.76, 32.24, 0, 0.08], ['tuong', 2, 20.87, 28.09, 31.91, 0.08, 2.46], ['tuong', 2, 20.95, 19.65, 23.99, 0, 2.43], ['tuong', 2, 20.95, 36.01, 40.35, 0, 2.43],
      ['tuong', 2, 20.95, 26.8, 27.35, 0, 2.46], ['tuong', 2, 20.95, 32.65, 33.2, 0, 2.46], ['tuong', 0, 19.7, 20.95, 36.0, 0, 2.43], ['tuong', 0, 40.3, 20.95, 36.0, 0, 2.43],
      ['nhan', 2, 32.75, 21.865, 23.31, 0.1, 3.15, undefined, undefined, [21.865, 0.1, 3.15]], ['nhan', 2, 32.75, 23.31, 26.8, 2.605, 3.15, undefined, undefined, [21.865, 0.1, 3.15]], ['nhan', 2, 32.75, 26.8, 28.1, 0.1, 3.15, undefined, undefined, [21.865, 0.1, 3.15]], ['nhan', 2, 32.75, 28.1, 31.9, 2.605, 3.15, undefined, undefined, [21.865, 0.1, 3.15]], ['nhan', 2, 32.75, 31.9, 33.2, 0.1, 3.15, undefined, undefined, [21.865, 0.1, 3.15]], ['nhan', 2, 32.75, 33.2, 36.69, 2.605, 3.15, undefined, undefined, [21.865, 0.1, 3.15]], ['nhan', 2, 32.75, 36.69, 38.135, 0.1, 3.15, undefined, undefined, [21.865, 0.1, 3.15]]] },
  m17: { muot: 1, ten: 'Nhà vườn sân rộng, mái ngói đỏ', R: [30.0, 12.0, 30.0], may: [15.0, 1.5, 15.15], nhin: [0.13, 0.03], nhinMai: 0.14, mo0: 1.35, ma: 'm17-net2', nha: 1, cuaNha: [-0.023, 0.058, 0.2, 0.24], san: [0, 12], tam: 12, phuNet: 0.48, them: { dam: 'Gạch đậm phối', bac: 'Bậc tam cấp', chan: 'Thành bậc, chân tường' }, phu: 'Nền sân, tam cấp, tường, chân tường',
    mat: [['chan', 0, 21.6, 16.05, 18.55, 0, 0.52], ['chan', 2, 16.05, 21.6, 24.6, 0, 0.52], ['chan', 2, 4.25, 17.1, 25.55, 0, 0.77], ['tuong', 2, 2.958, 17.15, 25.55, 0.75, 5.0],
      ['tuong', 2, 2.258, 12.75, 16.65, 0.75, 5.2], ['chan', 0, 16.33, 4.61, 5.25, 0.75, 1.75], ['chan', 2, 5.25, 16.33, 16.97, 0.75, 1.75], ['chan', 0, 16.3, 4.55, 6.33, 0, 0.77],
      ['chan', 2, 6.33, 16.3, 17.1, 0, 0.77], ['chan', 0, 13.07, 4.61, 5.25, 0.75, 1.75], ['chan', 2, 5.25, 12.43, 13.07, 0.75, 1.75], ['chan', 0, 13.1, 4.55, 6.33, 0, 0.77],
      ['chan', 2, 6.33, 12.3, 13.1, 0, 0.77], ['bac', 1, 0.75, 12.3, 17.1, 2.27, 5.27], ['bac', 2, 5.27, 13.1, 16.3, 0.6, 0.75], ['bac', 1, 0.6, 13.1, 16.3, 5.27, 5.59],
      ['bac', 2, 5.59, 13.1, 16.3, 0.45, 0.6], ['bac', 1, 0.45, 13.1, 16.3, 5.59, 5.91], ['bac', 2, 5.91, 13.1, 16.3, 0.3, 0.45], ['bac', 1, 0.3, 13.1, 16.3, 5.91, 6.23],
      ['bac', 2, 6.23, 13.1, 16.3, 0.15, 0.3], ['bac', 1, 0.15, 13.1, 16.3, 6.23, 6.55], ['bac', 2, 6.55, 13.1, 16.3, 0.0, 0.15]] },
  // m16: nhà vườn mái Thái dựng Blender 25/12/2026 (ma-lam-anh/nha-vuon/), chuẩn là ba video sân thật Yến gửi. Toạ độ: x = x Blender + 8,6; z = 3,5 - y Blender.
  // Hai chỗ đứng dùng chung một sân: ngoài cổng (máy đứng trên vỉa hè) và trong sân; mặt phụ là ba bậc, chân tường, hai trụ cổng
  // m16: dựng Blender 27/12/2026 (ma-lam-anh/nha-mai-thai/), hai chỗ đứng: ngoài cổng và giữa sân. Trụ cổng, tường thấp hai bên cổng, vỉa hè, sân, tam cấp, chân tường, tường nhà đều ốp được
  m16: { muot: 1, ten: 'Nhà vườn mái Thái, sân rộng', R: [30.0, 12.0, 45.0], may: [15.0, 1.5, 24.0], nhin: [0, 0.04], nhinMai: 0.12, mo0: 1.45, ma: 'm16-net3', nha: 1, cuaNha: [0, 0.02, 0.13, 0.12], san: [0, 12], tam: 12, phuNet: 0.48, them: { dam: 'Gạch đậm phối', bac: 'Bậc tam cấp', cot: 'Trụ cổng', chan: 'Tường rào thấp, chân tường', via: 'Vỉa hè' }, phu: 'Nền sân, tam cấp, tường, cổng rào',
    mat: [['chan', 2, 9.452, 18.01, 21.3, 0, 0.44], ['chan', 2, 9.452, 8.7, 11.99, 0, 0.44], ['tuong', 2, 9.408, 8.8, 21.2, 0.45, 3.6], ['bac', 0, 12.65, 9.4, 11.85, 0.3, 0.45],
      ['bac', 0, 17.35, 9.4, 11.85, 0.3, 0.45], ['bac', 2, 11.85, 12.65, 17.35, 0.3, 0.45], ['bac', 1, 0.45, 12.65, 17.35, 9.4, 11.85], ['bac', 0, 12.32, 9.4, 12.18, 0.15, 0.3],
      ['bac', 0, 17.68, 9.4, 12.18, 0.15, 0.3], ['bac', 0, 11.99, 9.4, 12.51, 0.0, 0.15], ['bac', 0, 18.01, 9.4, 12.51, 0.0, 0.15], ['bac', 2, 12.18, 12.32, 17.68, 0.15, 0.3],
      ['bac', 1, 0.3, 12.32, 17.68, 9.4, 12.18], ['bac', 2, 12.51, 11.99, 18.01, 0.0, 0.15], ['bac', 1, 0.15, 11.99, 18.01, 9.4, 12.51], ['chan', 0, 6.406, 5.9, 20.6, 0, 0.22],
      ['chan', 0, 23.594, 5.9, 20.6, 0, 0.22], ['chan', 2, 20.8, 5.0, 12.2, 0, 0.7], ['chan', 2, 20.8, 17.8, 25.0, 0, 0.7], ['chan', 2, 21.0, 5.0, 12.2, 0, 0.7],
      ['chan', 2, 21.0, 17.8, 25.0, 0, 0.7], ['cot', 2, 20.6, 12.2, 12.8, 0, 2.25], ['cot', 2, 20.6, 17.2, 17.8, 0, 2.25], ['cot', 2, 21.2, 12.2, 12.8, 0, 2.25],
      ['cot', 0, 12.8, 20.6, 21.2, 0, 2.25], ['cot', 2, 21.2, 17.2, 17.8, 0, 2.25], ['cot', 0, 17.2, 20.6, 21.2, 0, 2.25], ['via', 1, 0.03, 4, 26, 21.0, 24.8], ['via', 1, 0.03, 0, 4, 21.0, 24.8], ['via', 1, 0.03, 26, 30, 21.0, 24.8]],
    diem2: { muot: 1, nut: ['Vào sân', 'Ra cổng'], R: [30.0, 12.0, 45.0], may: [15.0, 1.5, 24.0], nhin: [0, 0.03], mo0: 1.2, phongTo: 1.45, ma: 'm16-net3s', cuaNha: [0, 0.05, 0.25, 0.22], san: [0, 12], tam: 12, phuNet: 0.48,
      mat: [['chan', 0, 6.406, 13.9, 28.6, 0, 0.22], ['chan', 0, 23.594, 13.9, 28.6, 0, 0.22], ['chan', 2, 17.452, 18.01, 21.3, 0, 0.44], ['chan', 2, 17.452, 8.7, 11.99, 0, 0.44],
        ['tuong', 2, 17.408, 8.8, 21.2, 0.45, 3.6], ['chan', 2, 29.0, 5.0, 12.2, 0, 0.7], ['chan', 2, 29.0, 17.8, 25.0, 0, 0.7], ['cot', 2, 29.2, 12.2, 12.8, 0, 2.25],
        ['cot', 2, 29.2, 17.2, 17.8, 0, 2.25], ['chan', 2, 28.8, 5.0, 12.2, 0, 0.7], ['chan', 2, 28.8, 17.8, 25.0, 0, 0.7], ['via', 1, 0.03, 4, 26, 29.0, 32.8], ['via', 1, 0.03, 0, 4, 29.0, 32.8], ['via', 1, 0.03, 26, 30, 29.0, 32.8],
        ['cot', 2, 28.6, 12.2, 12.8, 0, 2.25], ['cot', 0, 12.8, 28.6, 29.2, 0, 2.25], ['cot', 2, 28.6, 17.2, 17.8, 0, 2.25], ['cot', 0, 17.2, 28.6, 29.2, 0, 2.25],
        ['bac', 0, 17.35, 17.4, 19.85, 0.3, 0.45], ['bac', 0, 12.65, 17.4, 19.85, 0.3, 0.45], ['bac', 0, 12.32, 17.4, 20.18, 0.15, 0.3], ['bac', 0, 17.68, 17.4, 20.18, 0.15, 0.3],
        ['bac', 0, 18.01, 17.4, 20.51, 0.0, 0.15], ['bac', 0, 11.99, 17.4, 20.51, 0.0, 0.15], ['bac', 2, 19.85, 12.65, 17.35, 0.3, 0.45], ['bac', 1, 0.45, 12.65, 17.35, 17.4, 19.85],
        ['bac', 2, 20.18, 12.32, 17.68, 0.15, 0.3], ['bac', 1, 0.3, 12.32, 17.68, 17.4, 20.18], ['bac', 2, 20.51, 11.99, 18.01, 0.0, 0.15], ['bac', 1, 0.15, 11.99, 18.01, 17.4, 20.51]] } },
  // m15: ảnh 360° có nhà trải gần 210° quanh máy, nhìn toàn cảnh 200° thấy nhà và cổng ở cả hai đầu màn hình (Yến báo 23/12/2026), nên thu góc nhìn còn khoảng 130°; sanPh 0: gạch nền tính theo mặt phẳng thật mọi hướng, hết cong vặn cạnh bồn trúc
  m15: { ten: 'Sân lát caro sọc dài', them: { dam: 'Nền sân, gạch đậm' }, kho: 1.5, khoN: 1.56, R: [9.3, 4.4, 9.3], may: [4.65, 1.6, 4.65], nhin: [0, 0.1], sanPh: 0, ma: 'm15-anh3', nha: 1, chiNen: 1, cuaNha: [-0.03, 0.05, 0.84, 0.4], san: [0.65, 8.65] },
  m03: { muot: 1, ten: 'Nhà cấp 4 ốp xám, mảng gạch đỏ', R: [30.0, 12.0, 40.0], may: [15.0, 1.5, 25.15], nhin: [0, 0.08], khungNha: [-0.6, 0.57, -0.25, 0.42], ma: 'm03-net1', nha: 1, cuaNha: [0.138, 0.033, 0.339, 0.284], san: [0, 12], tam: 12, phuNet: 0.48, roVan: 1, them: { nhan: 'Mảng gạch nhấn', bac: 'Tam cấp' },
    mat: [['chan', 0, 7.8, 3.65, 32.15, 0, 0.6], ['chan', 0, 22.2, 3.65, 32.15, 0, 0.6], ['chan', 2, 32.15, 7.8, 12.5, 0, 0.6], ['chan', 2, 32.15, 17.5, 22.2, 0, 0.6], ['chan', 2, 3.65, 7.8, 22.2, 0, 0.6], ['nhan', 2, 16.31, 10.1, 12.55, 0, 4.65], ['tuong', 2, 16.31, 12.55, 13.5, 0, 4.65], ['tuong', 0, 13.506, 15.55, 16.3, 0.45, 3.75], ['tuong', 2, 15.56, 13.51, 18.75, 0.45, 3.75], ['tuong', 2, 16.308, 13.5, 18.85, 4.15, 4.65], ['chan', 0, 18.744, 15.55, 17.78, 0.45, 0.75], ['tuong', 0, 10.092, 5.25, 16.3, 0, 4.65], ['bac', 2, 17.73, 13.55, 18.73, 0.0, 0.15], ['bac', 1, 0.15, 13.55, 18.73, 17.39, 17.73], ['bac', 2, 17.39, 13.55, 18.73, 0.15, 0.3], ['bac', 1, 0.3, 13.55, 18.73, 17.05, 17.39], ['bac', 2, 17.05, 13.55, 18.73, 0.3, 0.45], ['bac', 1, 0.45, 13.55, 18.73, 15.57, 17.05], ['bac', 0, 13.55, 15.57, 17.73, 0.0, 0.15], ['bac', 0, 13.55, 15.57, 17.39, 0.15, 0.3], ['bac', 0, 13.55, 15.57, 17.05, 0.3, 0.45], ['chan', 2, 17.406, 10.08, 12.53, 0, 0.58], ['chan', 0, 12.536, 16.33, 17.4, 0, 0.58], ['chan', 0, 10.074, 16.33, 17.4, 0, 0.58], ['chan', 0, 8.806, 5.15, 30.75, 0, 0.36], ['chan', 2, 30.756, 7.82, 8.8, 0, 0.36], ['chan', 0, 21.194, 5.15, 30.75, 0, 0.36], ['chan', 2, 30.756, 21.2, 22.18, 0, 0.36]] },
  m05: { muot: 1, ten: 'Nhà cấp 4 đá trắng, cột đá xám', R: [30.0, 12.0, 40.0], may: [15.0, 1.5, 25.15], nhin: [0, 0.08], khungNha: [-0.56, 0.7, -0.25, 0.42], ma: 'm05-net1', nha: 1, cuaNha: [0.192, 0.028, 0.288, 0.242], san: [0, 12], tam: 12, phuNet: 0.48, roVan: 1, them: { nhan: 'Cột, tường xám', bac: 'Tam cấp' },
    mat: [['chan', 0, 6.0, 3.65, 32.15, 0, 0.6], ['chan', 0, 24.0, 3.65, 32.15, 0, 0.6], ['chan', 2, 32.15, 6.0, 12.5, 0, 0.6], ['chan', 2, 32.15, 17.5, 24.0, 0, 0.6], ['chan', 2, 3.65, 6.0, 24.0, 0, 0.6], ['nhan', 2, 13.864, 9.7, 13.55, 0, 3.25], ['tuong', 2, 13.858, 9.7, 13.55, 3.25, 3.95], ['tuong', 2, 13.859, 13.55, 20.6, 0, 3.95], ['tuong', 0, 9.692, 5.25, 13.85, 0, 3.95], ['tuong', 0, 20.608, 5.25, 13.85, 0, 3.95], ['bac', 2, 17.49, 13.5, 21.3, 0.0, 0.15], ['bac', 1, 0.15, 13.5, 21.3, 17.13, 17.49], ['bac', 2, 17.13, 13.8, 21.0, 0.15, 0.3], ['bac', 1, 0.3, 13.8, 21.0, 16.77, 17.13], ['bac', 2, 16.77, 14.1, 20.7, 0.3, 0.45], ['bac', 1, 0.45, 14.1, 20.7, 13.87, 16.77], ['bac', 0, 13.5, 13.87, 17.49, 0.0, 0.15], ['bac', 1, 0.15, 13.5, 13.8, 13.87, 17.13], ['bac', 0, 13.8, 13.87, 17.13, 0.15, 0.3], ['bac', 1, 0.3, 13.8, 14.1, 13.87, 16.77], ['bac', 0, 14.1, 13.87, 16.77, 0.3, 0.45], ['bac', 0, 21.3, 13.87, 17.49, 0.0, 0.15], ['bac', 1, 0.15, 21.0, 21.3, 13.87, 17.13], ['bac', 0, 21.0, 13.87, 17.13, 0.15, 0.3], ['bac', 1, 0.3, 20.7, 21.0, 13.87, 16.77], ['bac', 0, 20.7, 13.87, 16.77, 0.3, 0.45], ['nhan', 2, 16.44, 14.46, 15.04, 0.45, 3.33], ['nhan', 0, 15.04, 15.86, 16.44, 0.45, 3.33], ['nhan', 2, 16.44, 19.66, 20.24, 0.45, 3.33], ['nhan', 0, 19.66, 15.86, 16.44, 0.45, 3.33], ['chan', 2, 15.006, 9.65, 13.55, 0, 0.38], ['chan', 0, 9.644, 13.88, 15.0, 0, 0.38], ['chan', 0, 7.156, 5.15, 30.75, 0, 0.36], ['chan', 2, 30.756, 6.02, 7.15, 0, 0.36], ['chan', 0, 22.844, 5.15, 30.75, 0, 0.36], ['chan', 2, 30.756, 22.85, 23.98, 0, 0.36]] },
  m07: { ten: 'Nhà cấp 4 terrazzo, đá đen vân vàng', them: { nhan: 'Mảng đá đen', bac: 'Tam cấp' }, kho: 1.11, khoN: 0.98, R: [10.0, 4.4, 7.0], may: [5.0, 1.6, 3.6], nhin: [0, 0.1], ma: 'm07-anh7', nha: 1, cong: [[-0.7486, 1], [0.8958, 1], [1.1536, 1.066], [1.399, 1.15], [1.626, 1.24]], cuaNha: [0.39, 0.08, 0.64, 0.47], san: [0, 7.0],
    mat: [['nhan', 3, 3.6, -1.7, -0.74, -0.5, 4.3], ['nhan', 3, 3.6, 0.2, 5.3, 3.6, 5.8], ['nhan', 3, 3.6, 3.68, 4.6, -0.5, 3.7],
      ['tuong', 3, 3.6, -6.2, -1.7, -0.5, 4.5],
      // tuong rao
      ['bac', 3.5, 2.2, -1.62, 3.602, -0.3, 0.19], ['bac', 5, 0.19, -1.62, 3.602, 2.2, 3.0], ['bac', 3.5, 2.34, -1.651, 3.63, 0.17, 0.368], ['bac', 5, 0.368, -1.651, 3.63, 2.34, 3.14], ['tuong', 4.49052, 1.55, 0.64, 3.45, -0.3, 2.32], ['tuong', 4.30958, 2.346, -1.81, 1.36, -0.3, 2.97]] },
  m06: { ten: 'Nhà phố 2 tầng có sân trước', them: { nhan: 'Mặt ban công' }, kho: 1.07, khoN: 1.11, R: [7.5, 4.4, 6.0], may: [3.0, 1.6, 3.9], nhin: [0, 0.24], ma: 'm06-anh2', nha: 1, cuaNha: [0.05, -0.02, 0.59, 0.37], san: [0.9, 4.4],
    mat: [['nhan', 3, 0.5, -1.212, -1.008, -0.5, 2.0], ['nhan', 3, 0.5, 0.994, 1.252, -0.5, 2.0],
      ['nhan', 3, 2.6, 2.07, 5.17, 0, 3.1], ['nhan', 3, 2.6, -4.29, -2.58, -0.5, 2.5],
      ['tuong', 3, 1.5, -1.63, 1.75, 2.86, 12.0, 2.67], ['tuong', 3, 4.0, -3.97, 3.18, -0.5, 4.96]] },
  m09: { ten: 'Nhà phố 3 tầng đá đen', them: { nhan: 'Mảng tường xám', bac: 'Tam cấp' }, kho: 0.68, khoN: 0.63, R: [6.0, 4.4, 4.5], may: [3.0, 1.6, 2.15], nhin: [0, 0.3], ma: 'm09-anh7', nha: 1, cuaNha: [0.02, -0.25, 0.59, 0.39], san: [0, 2.7],
    mat: [['bac', 3, 1.45, -1.18, 1.08, 0, 0.54],
      ['nhan', 3, 2.15, -2.195, 2.28, 2.1, 2.42], ['tuong', 3, 2.15, -1.984, 1.984, -0.5, 2.1],
      ['nhan', 3, 1.0, -0.997, 0.815, 2.72, 3.02, 2.15], ['nhan', 3, 1.0, -0.997, 0.972, 6.19, 10.1, 2.15],
      ['nhan', 3, 1.0, -0.997, -0.844, 3.0, 6.2, 2.15], ['nhan', 3, 1.0, 0.859, 0.972, 3.3, 6.2, 2.15],
      ['tuong', 3, 1.0, -1.03, 1.07, 1.98, 10.1, 2.15],
      // tuong rao
      ['nhan', 4.61874, 1.191, 0.06, 1.98, -0.3, 1.99], ['nhan', 4.28499, 1.15, -1.45, -0.02, -0.3, 1.98]] },
  m10: { ten: 'Nhà cấp 4 cổng trụ đá', them: { nhan: 'Dải đá điểm nhấn', cot: 'Trụ cổng', bac: 'Bậc tam cấp' }, kho: 1.93, khoN: 1.55, R: [10.0, 4.4, 7.0], may: [5.0, 1.6, 5.5], nhin: [0, 0.1], ma: 'm10-anh7', nha: 1, cong: [[-1.129, 1.04], [-0.8099, 1], [0.7363, 1], [1.0603, 1.11]], cuaNha: [0.02, 0.23, 0.57, 0.49], san: [2.52, 7.54], sanK: 0.9, khung: [['vien', 2.52, 7.48, 2.41, 7.54, 0.54], ['vien', 3.63, 6.37, 3.62, 6.22, 0.54]],
    mat: [['cot', 3, 0.56, -1.5, -1.07, 0, 2.48], ['cot', 3, 0.56, 1.05, 1.47, 0, 2.48],
      ['nhan', 3, 5.0, -8.0, -3.2, 2.15, 2.69], ['nhan', 3, 5.0, -3.2, 1.6, 2.15, 2.69], ['nhan', 3, 5.0, 1.6, 6.4, 2.15, 2.69], ['nhan', 3, 5.0, 6.4, 7.0, 2.15, 2.69],
      ['tuong', 3, 5.0, -8.0, -3.2, -0.5, 2.15], ['tuong', 3, 5.0, -3.2, 1.6, -0.5, 2.15], ['tuong', 3, 5.0, 1.6, 6.4, -0.5, 2.15], ['tuong', 3, 5.0, 6.4, 7.0, -0.5, 2.15],
      ['tuong', 3, 5.0, -8.0, -3.2, 2.69, 7.0], ['tuong', 3, 5.0, -3.2, 1.6, 2.69, 7.0], ['tuong', 3, 5.0, 1.6, 6.4, 2.69, 7.0], ['tuong', 3, 5.0, 6.4, 7.0, 2.69, 7.0],
      // tuong rao
      ['bac', 3.5, 3.99, -4.495, 4.231, -0.3, 0.27], ['bac', 5, 0.27, -4.495, 4.231, 3.99, 5.19], ['tuong', 4.25268, 3.967, -3.71, -0.65, -0.3, 6.53]] } };

// cảnh dựng từ ảnh 360° chụp tại cổng: mở rộng tầm nhìn cho thấy trọn mặt tiền, không quay từ dưới chân lên (chỗ chân máy trong ảnh)
// Tên các lớp ảnh của một phòng 360°: dau = 3 ảnh nhẹ để mở phòng (ánh sáng, phản chiếu, đồ đạc)
function tep360(ma) {
  var dg = 'phong-360/' + ma + '-', td = DO_MOI_360[ma] ? 'do' + (DO_MOI_360[ma] + 1) : 'do', net = NET_360[ma] || 0;
  return { dg: dg, td: td, net: net, dau: [dg + (NANG_360.test(ma) ? 'nang' + (LOP_MOI[ma + '-nang'] || '') + '.webp' : /^m\d+-anh\d+$/.test(ma) ? 'sang-san' + (LOP_MOI[ma + '-sang-san'] || '') + '.webp' : 'sang.webp'), dg + (net & 1 ? 'phan2-nho.webp' : 'phan' + (LOP_MOI[ma + '-phan'] || '') + '.webp'), dg + td + '-nho.webp'] };
}
function maPhong(phong, cach) { if (PHONG_360[phong] && PHONG_360[phong].ma) return PHONG_360[phong].ma; var rieng = CACH_360.indexOf(cach) >= 0, ma = phong + '-' + (rieng ? cach : 'sangam') + '360'; ma = DOI_TEP_360[ma] || ma; if (phong === 'wc') ma = 'wc-go360'; if (TRONG && CO_TRONG[phong]) ma = phong === 'wc' ? 'wc-gotrong360' : phong + '-trong360'; return ma; }
// Nhạc nhẹ trong link gửi khách, như link Jega (Yến 24/12/2026). Trình duyệt chỉ cho phát tiếng sau khi khách chạm màn hình,
// nên nhạc tự vào ở lần chạm đầu tiên. Khách tắt thì máy nhớ, lần sau không tự phát. Đổi phòng nhạc vẫn chạy tiếp.
// Tệp nhạc do ma-lam-anh/nhac-nen.py tạo: lặp từ giây 1 tới giây 61 để không hở tiếng ở chỗ nối.
var NHAC = { tep: 'nhac/nen-360.mp3', dau: 1, cuoi: 61, to: 0.55, bat: true, chay: false, nut: null, du: null, ctx: null, am: null };
try { NHAC.bat = localStorage.getItem('pg_nhac') !== '0'; } catch (e) {}
function taiNhac() { return NHAC.du || (NHAC.du = fetch(NHAC.tep).then(function (r) { if (!r.ok) throw new Error('nhạc ' + r.status); return r.arrayBuffer(); }).catch(function (e) { NHAC.du = null; throw e; })); }
function veNutNhac() { var n = NHAC.nut; if (!n) return; n.setAttribute('aria-pressed', NHAC.chay); n.setAttribute('aria-label', NHAC.chay ? 'Tắt nhạc' : 'Bật nhạc'); n.title = NHAC.chay ? 'Tắt nhạc' : 'Bật nhạc'; }
function phatNhac() {
  var A = window.AudioContext || window.webkitAudioContext; if (!A || NHAC.chay) return; NHAC.chay = true; veNutNhac();
  if (!NHAC.ctx) { // tạo ngay trong lúc khách chạm, iPhone mới cho phát
    var c = NHAC.ctx = new A(); NHAC.am = c.createGain(); NHAC.am.gain.value = 0; NHAC.am.connect(c.destination);
    taiNhac().then(function (d) { return new Promise(function (ok, loi) { c.decodeAudioData(d, ok, loi); }); }).then(function (b) {
      var s = c.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = NHAC.dau; s.loopEnd = NHAC.cuoi; s.connect(NHAC.am); s.start(0, NHAC.dau); NHAC.nguon = s; toNhac();
    }).catch(function () { NHAC.chay = false; NHAC.ctx = null; NHAC.du = null; c.close(); veNutNhac(); }); // mạng yếu: bấm nút để thử lại
  }
  if (NHAC.ctx.state !== 'running') NHAC.ctx.resume(); toNhac();
}
function toNhac() { if (!NHAC.nguon) return; var g = NHAC.am.gain, t = NHAC.ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(NHAC.chay ? NHAC.to : 0, t + (NHAC.chay ? 2.5 : 0.4)); }
function tatNhac() { NHAC.chay = false; veNutNhac(); toNhac(); setTimeout(function () { if (!NHAC.chay && NHAC.ctx) NHAC.ctx.suspend(); }, 500); }
function gheNhac(d) {
  var n = document.createElement('button'); n.type = 'button'; n.className = 'x-nhac'; NHAC.nut = n;
  n.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/><path class="gach" d="M4 4l16 16"/></svg>';
  n.onclick = function () { NHAC.bat = !NHAC.chay; try { localStorage.setItem('pg_nhac', NHAC.bat ? '1' : '0'); } catch (e) {} if (NHAC.bat) phatNhac(); else tatNhac(); };
  d.querySelector('.x-tren').appendChild(n); veNutNhac(); if (NHAC.san) return; NHAC.san = true;
  var cham = function (e) { if (e.target.closest && e.target.closest('.x-nhac')) return; ['pointerup', 'touchend', 'keydown'].forEach(function (k) { removeEventListener(k, cham, true); }); if (NHAC.bat) phatNhac(); };
  ['pointerup', 'touchend', 'keydown'].forEach(function (k) { addEventListener(k, cham, true); });
  // khách chuyển sang Zalo, tắt màn hình: nhạc ngừng, quay lại thì chạy tiếp
  document.addEventListener('visibilitychange', function () { if (NHAC.ctx) { if (document.hidden) NHAC.ctx.suspend(); else if (NHAC.chay) NHAC.ctx.resume(); } });
}
// Tải trước ảnh nhẹ của phòng (link 360° gọi ngay khi mở trang, song song với danh mục gạch); trình duyệt giữ lại, lúc mở phòng lấy ra ngay
var DA_TAI = {};
function taiTruoc(phong, cach, sau) { var P = PHONG_360[phong] || SAN_360[phong]; if (!P) return; taiDau(P.ma && SAN_360[phong] ? P.ma : maPhong(phong, cach), sau); }
function taiDau(ma, sau) { tep360(ma).dau.forEach(function (u) { if (DA_TAI[u]) return; DA_TAI[u] = 1; var i = new Image(); i.decoding = 'async'; if (sau) i.fetchPriority = 'low'; i.src = u; }); }
// Ảnh nhà mẫu nhìn toàn cảnh: nửa góc ngang rộng nhất 1,75 rad (cả màn khoảng 200°). Rộng hơn thì hai đầu màn hình cùng thấy một căn nhà, một cửa, trông như bị nhân đôi
var GOC_RONG = 1.75, RONG_KHOI = 2; // RONG_KHOI: nửa bề ngang rộng nhất (tang) của mẫu mặt tiền m01–m15. Mở ra phải thấy trọn mặt tiền như ảnh thường (Yến 28/12/2026)
// Nhà dựng từ ảnh trải phẳng: 1 = nền sân tính thẳng như ảnh chụp; 0 = tính theo mặt phẳng thật
// KHOI: ảnh nhà mẫu m01–m15 vẽ mặt tiền thẳng băng theo kinh độ, vĩ độ. Coi ảnh như bốn mặt phẳng quanh chỗ đứng (trước, sau, hai bên), rồi nhìn bằng phối cảnh thật:
// cửa, mái vẫn thẳng, còn nền sân là mặt phẳng thật nên xoay hướng nào viên gạch cũng vuông vức, nhận ra kích thước (Yến báo viên thành hình bình hành 26/12/2026).
// GOC_KHOI: [góc trái, góc phải, độ cong nhẹ của ảnh gốc, cuối tường trái, cuối tường phải, đỉnh nhà, độ phóng phía sau]: kinh độ, vĩ độ trong ảnh. Từ hướng chính diện tới góc là mặt tiền; từ góc tới cuối tường là tường bên, rào, bồn cây;
// sau đó là cổng, đường phố. Mỗi đoạn là một mặt phẳng thật nên mái, tường, bồn cây, cổng thẳng băng ở mọi hướng xoay (Yến báo cong 27/12/2026). Góc nhìn chỗ cuối tường tính sao cho cây lá hai bên giữ đúng dáng, không bị kéo vệt.
// raAnh: hướng nhìn thật -> hướng trong ảnh; tuAnh: ngược lại. Phải khớp đoạn khoi trong MAU
var Q4 = Math.PI / 4, GOC_KHOI = { m01: [1, 1.08, 0, 2.8, 2.8, 1.3], m02: [0.85, 1.12, 0, 2.8, 2.8, 1.3], m03: [1.6, 1.45, 0, 2.7, 2.7, 1.2], m04: [1.25, 1.75, 0, 2.95, 2.9], m05: [1.85, 1.5, 0, 2.8, 2.8], m06: [0.82, 1.02, 0, 2.42, 2.34, 1.3], m07: [1.75, 1.5, 0, 2.83, 2.85], m08: [0.95, 1, 0, 2.3, 2.2, 1.35], m09: [1, 1, 0, 2.5, 2.55, 1.35], m10: [1.1, 1.03, 0, 2.45, 2.36], m11: [1, 0.98, 0, 2.5, 2.5], m12: [1.2, 1.2, 0, 2.62, 2.6], m13: [1.68, 1.25, 0, 2.65, 2.68], m14: [1.1, 0.8, 0, 2.62, 2.57], m15: [1, 1.05, 0, 2.79, 2.78] };
function KHOI(P) { return NANG_360.test(P.ma || '') ? GOC_KHOI[P.ma.slice(0, 3)] : null; }
function benKhoi(P, x) { // một bên của phòng: A góc, B cuối tường hay cổng (kinh độ trong ảnh), a, b: góc nhìn thật của hai chỗ đó; tường bên là đoạn thẳng nối hai chỗ; k: khoảng cách tới mặt phẳng phía sau (mặt tiền là 1); f, p: hướng vuông góc và khoảng cách tới tường
  var K = KHOI(P), A = K[x < 0 ? 0 : 1], B = K[x < 0 ? 3 : 4], a = Math.atan(A / Q4), k = K[6] || 0.85, xB = (Math.PI - B) / Q4, b = Math.PI - Math.atan(xB / k), hA = 1 / Math.cos(a), dx = xB - A / Q4, dz = -k - 1, f = Math.atan2(-dz, dx);
  return { A: A, B: B, a: a, b: b, k: k, n: K[5] || 1.1, c: K[2], f: f, p: hA * Math.cos(f - a), L: Math.hypot(dx, dz) };
}
function vong(t, nguoc) { var T = Math.abs(t), g = Math.PI / 2 - Q4 * 1.25, e = nguoc ? (T <= Q4 * 1.25 ? T / Q4 : 1.25 - g / Q4 + g * g / Q4 / Math.max(Math.PI / 2 - T, 1e-4)) : T <= 1.25 ? Q4 * T : Math.PI / 2 - g * g / Q4 / (T - 1.25 + g / Q4); return t < 0 ? -e : e; } // độ cao trên tường (tính theo khoảng cách tường) -> vĩ độ trong ảnh
function em01(a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
function caoKhoi(k, yw, lo) { // [độ cao trên tường ứng với độ dốc 1 ở góc ngang yw, vĩ độ bắt đầu vùng cây và trời, độ phóng]: trên vùng này ảnh phóng đều hai chiều nên lá không bị kéo vệt
  var e = Math.min(lo, 0.9), w = em01(k.b, k.b + 0.35, yw), h = yw <= k.a ? 1 / Math.cos(yw) : yw <= k.b ? k.p / Math.cos(yw - k.f) : k.k / Math.cos(Math.PI - yw), r = Math.max(0.6, Math.min(1.2, yw <= k.a ? Q4 / Math.pow(Math.cos(yw), 2) : (k.B - k.A) * k.p / k.L / Math.pow(Math.cos(Math.min(yw, k.b) - k.f), 2)));
  return [h * (1 - k.c * e * e * (1 - em01(k.a, k.b, yw))), k.n + (0.9 - k.n) * em01(k.a - 0.1, k.a + 0.25, yw) - 0.15 * w, r + (Q4 * k.k - r) * w];
}
function raAnh(d, P) {
  var k = benKhoi(P, d[0]), yw = Math.atan2(Math.abs(d[0]), -d[2]), lo = yw <= k.a ? Q4 * Math.tan(yw) : yw <= k.b ? k.A + (k.B - k.A) * k.p / k.L * (Math.tan(yw - k.f) - Math.tan(k.a - k.f)) : Math.PI - Q4 * k.k * Math.tan(Math.PI - yw);
  var c = caoKhoi(k, yw, lo), tg = d[1] / Math.max(1e-6, Math.hypot(d[0], d[2])), la = vong(tg * c[0]); if (la > c[1]) la = Math.atan(Math.sinh(Math.asinh(Math.tan(c[1])) + c[2] * (Math.asinh(tg) - Math.asinh(vong(c[1], 1) / c[0]))));
  if (d[0] < 0) lo = -lo; return [Math.sin(lo) * Math.cos(la), Math.sin(la), -Math.cos(lo) * Math.cos(la)];
}
function tuAnh(d, P) {
  var k = benKhoi(P, d[0]), lo = Math.abs(Math.atan2(d[0], -d[2])), la = Math.atan2(d[1], Math.hypot(d[0], d[2]));
  var yw = lo <= k.A ? Math.atan(lo / Q4) : lo <= k.B ? k.f + Math.atan(Math.tan(k.a - k.f) + (lo - k.A) / (k.B - k.A) * k.L / k.p) : Math.PI - Math.atan((Math.PI - lo) / Q4 / k.k), c = caoKhoi(k, yw, lo);
  return [(d[0] < 0 ? -1 : 1) * Math.sin(yw), la > c[1] ? Math.sinh((Math.asinh(Math.tan(la)) - Math.asinh(Math.tan(c[1]))) / c[2] + Math.asinh(vong(c[1], 1) / c[0])) : vong(la, 1) / c[0], -Math.cos(yw)];
}
// keoKhoi: viên gạch ốp ở kinh độ lo trong ảnh bị dồn ngang bao nhiêu lần so với chiều đứng (ve360 dùng để lát đúng cỡ)
function keoKhoi(P, lo) { var k = benKhoi(P, lo); lo = Math.abs(lo); return lo <= k.A || lo > k.B ? 1 : k.L * Q4 / (k.B - k.A); }
// Ngước lên, cúi xuống bằng cách dời khung hình như ống kính chụp nhà (ngước tới 0,5 rad, cúi tới 0,16 rad), nên cửa, cột, chậu đứng thẳng không bị ngả; hơn nữa mới nghiêng máy. Cúi mà dời khung nhiều thì viên gạch dưới chân bị kéo dài, 30x60 nhìn như 30x30 (Yến báo 26/12/2026). Trả về [góc nghiêng, độ dời]
function nghieng(P, pit, e) { var s = KHOI(P) ? Math.max(-0.16, Math.min(0.5, pit)) * (1 - (e || 0)) : 0; return [pit - s, Math.tan(s)]; }
function sanPhang(P) { return P.sanPh != null ? P.sanPh : ANH360(P) && P.phang !== 0 ? 1 : 0; }
function ANH360(P) { return /-anh\d*$/.test(P.ma || ''); }
var DINH = '#version 300 es\nin vec2 p;out vec2 q;void main(){q=p;gl_Position=vec4(p,0.,1.);}';
var MAU = '#version 300 es\nprecision highp float;in vec2 q;out vec4 o;' +
  'uniform sampler2D tS,tP,tD,tN,tT,tE,tMN,tMT,tB,tZ,tG,tC;uniform int nC;uniform vec4 oC[2],uC[2];uniform int nG;uniform vec4 gM[2],gU[2],gV[2];uniform float gC[2];uniform vec4 oZ;uniform int mZ;uniform float gio,coM,vachE;uniform vec2 tam;uniform vec3 R,cM,s0,s1;uniform vec4 gO;uniform float gX;uniform vec4 nhin;uniform vec2 bo,mp;uniform float tl,hk,netNgoai,sanPh,ngoai;uniform vec4 khoi;uniform vec4 khoiB,khoiC;uniform vec2 khoiN;uniform int nB;uniform vec2 eB[12];uniform int nE;uniform vec4 eP[56],eQ[56],eT[56];' +
  // lấy mẫu cong (Catmull-Rom, 5 điểm) cho lớp đồ đạc: phóng to mép vẫn mượt và nét, không bị bậc thang
  'vec4 cong(sampler2D t,vec2 e){vec2 z=vec2(textureSize(t,0)),p=e*z,c=floor(p-.5)+.5,f=p-c,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,m=(c+w2/w)/z,a=(c-1.)/z,b=(c+2.)/z;' +
  ' vec4 k=textureLod(t,m,0.);float g0=w.x*w0.y,g1=w0.x*w.y,g2=w.x*w.y,g3=w3.x*w.y,g4=w.x*w3.y;vec4 r=textureLod(t,vec2(m.x,a.y),0.)*g0+textureLod(t,vec2(a.x,m.y),0.)*g1+k*g2+textureLod(t,vec2(b.x,m.y),0.)*g3+textureLod(t,vec2(m.x,b.y),0.)*g4;return clamp(r/(g0+g1+g2+g3+g4),0.,1.);}' +
  // gach: lấy mẫu mặt gạch t tại u. tZ là mảnh nét đúng cỡ ảnh gốc phủ lên chỗ khách đang phóng to (ô oZ của mặt l).
  // h, k: độ dốc của u theo màn hình, tính sẵn ở ngoài nhánh; nhân 2^độ mờ thay cho độ mờ của texture() (0,7071 = 2^-0,5; 2,639 = 2^1,4; 10,556 = 2^3,4; 3,0314 = 2^1,6)
  'vec3 gach(sampler2D t,vec2 u,vec2 h,vec2 k,int l){vec3 a=textureGrad(t,u,h*.70711,k*.70711).rgb,b=textureGrad(t,u,h*2.63902,k*2.63902).rgb,c4=textureGrad(t,u,h*10.5561,k*10.5561).rgb;if(mZ==l){vec2 z=(u-oZ.xy)*oZ.zw,e=min(z,1.-z);float w=smoothstep(0.,.06,min(e.x,e.y));if(w>0.){h*=oZ.zw;k*=oZ.zw;a=mix(a,textureGrad(tZ,z,h,k).rgb,w);b=mix(b,textureGrad(tZ,z,h*3.03143,k*3.03143).rgb,w);}}' +
  ' return a+netNgoai*(clamp(a-b,-.12,.14)+.3*clamp(b-c4,-.1,.1));}' +
  // s0, s1: trung bình ánh sáng trên sàn và tường. Ánh sáng chỉ làm gạch sáng tối, gần như không nhuộm màu, để màu gạch giống viên gốc (Yến báo lệch màu 24/12/2026)
  'vec3 sang(vec3 s,vec3 m){if(ngoai>1.5){float l0=max(dot(s,vec3(.2126,.7152,.0722)),.01);return mix(vec3(l0),s,.15)/l0*pow(l0*1.25,.36);}vec3 k=pow(max(s,vec3(.004))/m,vec3(' + DEU + '));float l=dot(k,vec3(.2126,.7152,.0722)),lech=(max(k.r,max(k.g,k.b))-min(k.r,min(k.g,k.b)))/max(l,.05);return mix(vec3(l),k,ngoai>.5?.5:mix(.15,.8,smoothstep(.14,.42,lech)));}' +
  'void main(){' +
  ' float cy=cos(nhin.x),sy=sin(nhin.x),cp=cos(nhin.y),sp=sin(nhin.y);vec3 f=vec3(sy*cp,sp,-cy*cp),r=vec3(cy,0.,sy),u=cross(r,f);' +
  // hk: 0 = nhìn thường, 1 = hành tinh nhỏ (chiếu nổi từ đỉnh cầu), dùng cho đoạn mở đầu
  ' float qa=q.x*nhin.z*tl;float qb=q.y*nhin.z+khoi.w,h1=1.+hk,A=qa*qa+qb*qb+h1*h1,tq=(hk*h1+sqrt(max(hk*hk*h1*h1-A*(hk*hk-1.),0.)))/A;vec3 d=f*(tq*h1-hk)+r*(qa*tq)+u*(qb*tq);' +
  // nhin.w: nhà dựng từ ảnh (nền sân tính như ảnh phối cảnh để đường gạch thẳng như ảnh), nhìn toàn cảnh trải phẳng như ảnh chụp (kinh độ, vĩ độ theo màn hình) thay cho nhìn phối cảnh
  ' if(nhin.w>0.){float K=atan(nhin.z),lo=nhin.x+q.x*tl*K,la=clamp(nhin.y+q.y*K,-1.56,1.56);d=normalize(mix(normalize(d),vec3(sin(lo)*cos(la),sin(la),-cos(lo)*cos(la)),nhin.w));}' +
  ' vec3 dW=d;if(khoi.x>0.){bool tr=d.x<0.;vec4 q=tr?khoiB:khoiC;float A=tr?khoi.x:khoi.y,B=q.x,kk=khoiN.y,ya=atan(A/.7853982),yb=3.1415927-atan((3.1415927-B)/.7853982/kk),yw=atan(abs(d.x),-d.z),tg=d.y/max(length(d.xz),1e-6),g=.5890486,lo=yw<=ya?.7853982*tan(yw):yw<=yb?A+(B-A)*q.z/q.w*(tan(yw-q.y)-tan(ya-q.y)):3.1415927-.7853982*kk*tan(3.1415927-yw),e=min(lo,.9),w=smoothstep(yb,yb+.35,yw),h=(yw<=ya?1./cos(yw):yw<=yb?q.z/cos(yw-q.y):kk/cos(3.1415927-yw))*(1.-khoi.z*e*e*(1.-smoothstep(ya,yb,yw)));float n=mix(khoiN.x,.9,smoothstep(ya-.1,ya+.25,yw))-.15*w,t=tg*h,T=abs(t),la=T<=1.25?.7853982*t:sign(t)*(1.5707963-g*g/.7853982/(T-.5));if(la>n){float tn=n<=.98174770?n/.7853982:.5+g*g/.7853982/(1.5707963-n);la=atan(sinh(asinh(tan(n))+mix(clamp(yw<=ya?.7853982/pow(cos(yw),2.):(B-A)*q.z/q.w/pow(cos(min(yw,yb)-q.y),2.),.6,1.2),.7853982*kk,w)*(asinh(tg)-asinh(tn/h))));}if(tr)lo=-lo;d=vec3(sin(lo)*cos(la),sin(la),-cos(lo)*cos(la));}' +
  // gương phẳng trên tường trái: tia gặp gương thì coi như nhìn từ chỗ đứng đối xứng qua gương, gạch trong gương là đúng mã đang chọn
  ' vec3 n=normalize(d),c=cM;if(gX>0.&&d.x<0.){vec3 g0=cM+d*((gX-cM.x)/d.x);if(g0.z>gO.x&&g0.z<gO.y&&g0.y>gO.z&&g0.y<gO.w){c.x=2.*gX-cM.x;d.x=-d.x;}}' +
  // gương treo tường (GUONG_360): điểm nào trong gương là tường, nền ốp gạch thì tia dội khỏi mặt gương (phẳng hoặc hơi lồi) rồi lấy gạch ở chỗ tia gặp
  ' vec4 G=vec4(0.);bool gL=false;for(int i=0;i<nG;i++){vec2 q=(vec2(atan(n.x,-n.z)/6.2831853+.5,.5-asin(clamp(n.y,-1.,1.))/3.14159265)-gU[i].xy)/gU[i].zw;if(q.x<=0.||q.y<=0.||q.x>=1.||q.y>=1.)continue;vec4 t=textureLod(tG,gV[i].xy+q*gV[i].zw,0.);if(t.a<.01)continue;G=t;gL=gC[i]>.6;bool gx=gM[i].x<1.;vec3 pg=cM+n*((gM[i].y-(gx?cM.x:cM.z))/(gx?n.x:n.z));float a=((gx?pg.z:pg.x)-gM[i].z)*gC[i],k=(gx?n.x:n.z)>0.?-1.:1.;c=pg;d=reflect(n,normalize(gx?vec3(k,(pg.y-gM[i].w)*gC[i],a):vec3(a,(pg.y-gM[i].w)*gC[i],k)));}' +
  // tia nhìn thẳng đúng trục thì chia cho 0, giữa màn hình hiện một vạch đen đứng
  ' if(abs(d.x)<1e-6)d.x=1e-6;if(abs(d.z)<1e-6)d.z=1e-6;if(abs(d.y)<1e-6)d.y=-1e-6;'+
  ' vec3 t3=vec3((d.x>0.?R.x-c.x:-c.x)/d.x,(d.y>0.?R.y-c.y:-c.y)/d.y,(d.z>0.?R.z-c.z:-c.z)/d.z);' +
  // toạ độ trên từng mặt tính cho mọi điểm ảnh để vân gạch không bị gợn ở góc tường
  ' float w=max(R.x,R.z);vec3 px=c+d*t3.x,pz=c+d*t3.z;vec3 dyP=d;' +
  // sanPh > 0: mặt tiền trong ảnh trải phẳng theo kinh độ, nên bậc và nền sân cũng tính theo cùng phép trải đó, hàng gạch thẳng ngang như ảnh chụp (Yến báo ron cong 24/12/2026).
  // Ra hai bên (quá 0,9 rad) đường ron dọc chuyển dần sang song song: vân gạch vẫn nằm ngang, không gãy ở góc sân và không bị kéo xiên. Phải khớp hàm traiPhang bên dưới
  ' vec3 py;if(khoi.x>0.){dyP=normalize(dW);py=c+dyP*(-c.y/min(dyP.y,-1e-4));}else if(sanPh>0.){float lh=max(length(d.xz),1e-5),pLo=atan(d.x,-d.z),aP=abs(pLo),la=atan(d.y,lh),z=min(-c.y/min(la,-1e-4),80.),s=aP<.9?pLo:sign(pLo)*(.9+.4*tanh((aP-.9)/.4));dyP=vec3(pLo,la,-1.)*(lh/length(vec2(pLo,1.)));py=vec3(c.x+z*s+c.y/.6*(pLo-s),0.,c.z-z);}else py=c+dyP*(-c.y/min(dyP.y,-1e-4));' +
  ' vec2 us=py.xz/tam,ux=vec2((d.x>0.?px.z:R.z-px.z)/w,1.-px.y/R.y),uz=vec2((d.z>0.?R.x-pz.x:pz.x)/w,1.-pz.y/R.y);' +
  ' vec2 e=vec2(atan(n.x,-n.z)/6.2831853+.5,.5-asin(clamp(n.y,-1.,1.))/3.14159265);' +
  // cây lá lay nhẹ, mặt nước ngoài cửa gợn: chỉ dời chỗ lấy ảnh vài phần nghìn, khung cửa và đồ đạc đứng yên
  ' vec3 fx=textureLod(tB,e,0.).rgb;vec2 ed=e;if(gio>0.){float pha=e.x*95.+e.y*60.;ed+=fx.g*vec2(sin(gio*1.3+pha)+.5*sin(gio*2.9+pha*2.3),.35*sin(gio*1.7+pha*1.4))*.00055;ed+=fx.b*vec2(sin(gio*1.6+e.y*900.+e.x*160.),.5*sin(gio*2.1+e.x*420.+e.y*700.))*.00036;}' +
  ' float ld=log2(max(length(dFdx(n)),length(dFdy(n)))*float(textureSize(tD,0).x)/6.2832+1e-6);vec4 D=ld>.15?textureLod(tD,ed,ld*.8):cong(tD,ed);if(D.a>.9){vec4 Dm=textureLod(tD,ed,1.8+max(ld,0.));vec4 D5=textureLod(tD,ed,4.4+max(ld,0.));float dd=smoothstep(.9,1.,D.a);vec3 m1=Dm.rgb/max(Dm.a,.01),m5=D5.rgb/max(D5.a,.01);D.rgb=clamp(D.rgb+dd*(.5*clamp(D.rgb-m1,-.2,.2)*smoothstep(.5,1.,Dm.a)+.16*clamp(m1-m5,-.25,.25)*smoothstep(.6,1.,D5.a)),0.,1.);}' +
  // ảnh cửa nét gấp đôi (CUA_360) đè lên lớp ảnh nhà: phóng gần khung cửa, rèm, phòng khách sau kính vẫn rõ
  ' if(nC>0){vec2 cx=dFdx(ed),cy=dFdy(ed);cx.x-=floor(cx.x+.5);cy.x-=floor(cy.x+.5);for(int i=0;i<nC;i++){vec2 o=(ed-oC[i].xy)*oC[i].zw;if(o.x>0.&&o.y>0.&&o.x<1.&&o.y<1.){vec4 C=textureGrad(tC,uC[i].xy+o*uC[i].zw,cx*oC[i].zw*uC[i].zw*.8,cy*oC[i].zw*uC[i].zw*.8);D=C+D*(1.-C.a);}}}' +
  // độ dốc theo màn hình phải tính trước khi rẽ nhánh. Mỗi điểm ảnh chỉ lấy gạch của đúng một mặt nhìn thấy (nền hoặc một tường), điện thoại xoay mới mượt
  ' bool laSan=t3.y<t3.x&&t3.y<t3.z,lX=!laSan&&t3.x<t3.z;vec2 dSx=dFdx(us),dSy=dFdy(us),dXx=dFdx(ux),dXy=dFdy(ux),dZx=dFdx(uz),dZy=dFdy(uz),uv=laSan?us:lX?ux:uz,hx=laSan?dSx:lX?dXx:dZx,hy=laSan?dSy:lX?dXy:dZy;vec3 dX=dFdx(d),dY=dFdy(d),dM=dyP,mX=dFdx(dM),mY=dFdy(dM),g=vec3(0.),m;' +
  // chỗ đồ đạc, trần che kín thì khỏi tính gạch phía sau
  ' if(D.a<.998||G.a>0.){' +
  // làm nét nhẹ lớp gạch: cộng phần chênh với bản mờ hơn một bậc, ron và vân gạch rõ hơn khi nhìn xa
  ' vec3 nd=normalize(d);float co,b;vec4 M;if(laSan){g=gach(tN,uv,hx,hy,1);M=textureGrad(tMN,uv,hx,hy);m=s0;co=abs(nd.y);b=bo.x;}else{g=gach(tT,uv,hx,hy,2);M=textureGrad(tMT,uv,hx,hy);m=s1;co=abs(lX?nd.x:nd.z);b=bo.y;}if(coM>.5)b=M.b;else M=vec4(.5,.5,b,1.);' +
  ' vec3 pp=c+d*min(t3.x,min(t3.y,t3.z));vec3 kc=min(pp,R-pp);bool ns=t3.y<t3.x&&t3.y<t3.z;float k0=ns?min(kc.x,kc.z):min(t3.x<t3.z?kc.z:kc.x,pp.y);float k1=ns?1e3:R.y-pp.y;g*=1.-.2*exp(-k0/.09)-.1*exp(-k1/.07);' +
  // kênh trong suốt của lớp ánh sáng < 0,9: chỗ này là nền sân thật (chân bậc, quanh chậu cây), không lấy gạch của mặt phụ. 0,9 đến 0,965: chỉ bỏ bậc (đầu bậc cắt xéo), tường phía sau vẫn hiện
  ' float aS=textureLod(tS,e,0.).a;bool chiNen=aS<.9; float coBac=smoothstep(.925,.975,aS);' +
  // hd: vân nổi của viên so với bản mờ của chính nó. Vỉa hè, bậc, chân trụ phải so với gạch của mình, so nhầm gạch nền thì hoa văn nền sân hiện mờ lên đó (28/12/2026)
  // mặt phụ (bậc tam cấp, trụ cổng): mặt phẳng thẳng trục gần hơn nền sân và tường mặt tiền thì lấy gạch của mặt đó
  ' vec3 hd=laSan?g-textureGrad(tN,us,hx*4.59479,hy*4.59479).rgb:vec3(0.),hw=vec3(0.);float dg=0.;float tr=d.y<0.?t3.y:1e9,tm=d.y<0.?-c.y/min(dM.y,-1e-5):1e9,te=d.z<0.?t3.z:1e9;float bk=1.;if(nB>0){float lo=atan(d.x,-d.z);bk=eB[0].y;for(int i=1;i<12;i++){if(i>=nB)break;bk=mix(bk,eB[i].y,clamp((lo-eB[i-1].x)/max(eB[i].x-eB[i-1].x,1e-4),0.,1.));}}for(int i=0;i<56;i++){if(i>=nE)break;int ax=int(eP[i].x);bool lb=ax==5||ax==3&&eP[i].x>3.2;if(lb&&coBac<=0.)continue;float t,a,bb;vec2 gx2,gy2;vec3 ch=ax==0?vec3(1.,0.,0.):ax==1?vec3(0.,1.,0.):vec3(0.,0.,1.);' +
  // trục 1,5: ô nằm ngang hình quả trám (đỉnh ở giữa bốn cạnh của ô chữ nhật), hoa văn sân m11
  // ch: chọn thành phần x, y, z bằng dot, KHÔNG viết dM[ax]: card hình một số điện thoại luôn đọc nhầm thành x, cả tam cấp và chân trụ biến mất (video Yến quay 27/12/2026)
  // độ dốc vân gạch tính bằng công thức (lấy dFdx trong vòng lặp thì nhiều máy ra 0): mép mặt phụ không bị đứt thành nét đen
  // ph: độ phủ ở mép mặt phụ, mép mờ dần trong 1 điểm ảnh nên không răng cưa (thảm giữa sân, bậc)
  // ax 5: mặt bậc nằm ngang ở độ cao eP.y (a = độ dài cung, b = khoảng cách); trục 3,5: cổ bậc cong. P.cong [[kinh độ, hệ số]] nắn bậc theo đúng đường cong trong ảnh
  // ax 4: tường rào đứng xiên bất kỳ (eP.x = 4 + góc pháp tuyến / 7, eP.y = khoảng cách), a = mét theo chân tường, b = độ cao
  // ax 3: mặt trụ tròn bán kính k quanh chỗ đứng (mặt tiền trong ảnh 360° chụp sẵn), a = độ dài cung tính từ hướng chính diện
  '  if(ax==3){float rr=max(length(d.xz),1e-4);t=eP[i].y*(eP[i].x>3.2?bk:1.)/rr;a=atan(d.x,-d.z)*eP[i].y;bb=(c+d*t).y;float r2=rr*rr;gx2=vec2(eP[i].y*(d.x*dX.z-d.z*dX.x)/r2,t*(dX.y-d.y*dot(d.xz,dX.xz)/r2));gy2=vec2(eP[i].y*(d.x*dY.z-d.z*dY.x)/r2,t*(dY.y-d.y*dot(d.xz,dY.xz)/r2));}else if(ax==5){float rr=max(length(d.xz),1e-4),dh=min(d.y,-1e-5);t=(eP[i].y-c.y)/dh;a=atan(d.x,-d.z)*eQ[i].x;bb=t*rr/bk;float r2=rr*rr;gx2=vec2(eQ[i].x*(d.x*dX.z-d.z*dX.x)/r2,t*(dot(d.xz,dX.xz)/rr-rr*dX.y/dh)/bk);gy2=vec2(eQ[i].x*(d.x*dY.z-d.z*dY.x)/r2,t*(dot(d.xz,dY.xz)/rr-rr*dY.y/dh)/bk);}else if(ax==4){float og=(eP[i].x-4.)*7.;vec2 nh=vec2(sin(og),-cos(og)),th=vec2(cos(og),sin(og));float dd=dot(d.xz,nh);if(dd<1e-4)continue;t=eP[i].y/dd;a=t*dot(d.xz,th);bb=c.y+t*d.y;gx2=vec2(t*(dot(dX.xz,th)-dot(d.xz,th)*dot(dX.xz,nh)/dd),t*(dX.y-d.y*dot(dX.xz,nh)/dd));gy2=vec2(t*(dot(dY.xz,th)-dot(d.xz,th)*dot(dY.xz,nh)/dd),t*(dY.y-d.y*dot(dY.xz,nh)/dd));}else{float dd=dot(dM,ch);if(abs(dd)<1e-5)dd=1e-5;t=(eP[i].y-dot(c,ch))/dd;vec3 p=c+dM*t;a=ax==0?p.z:p.x;bb=ax==1?p.z:p.y;vec3 qx=t*(mX-dM*dot(mX,ch)/dd),qy=t*(mY-dM*dot(mY,ch)/dd);gx2=vec2(ax==0?qx.z:qx.x,ax==1?qx.z:qx.y);gy2=vec2(ax==0?qy.z:qy.x,ax==1?qy.z:qy.y);}float fb=(bb-eQ[i].x)/(eQ[i].y-eQ[i].x);vec2 v=eT[i].xy+vec2((a-eP[i].z)/(eP[i].w-eP[i].z),ax==1?fb:1.-fb)*eT[i].zw,kt=vec2(eT[i].z/(eP[i].w-eP[i].z),(ax==1?1.:-1.)*eT[i].w/(eQ[i].y-eQ[i].x)),vx=gx2*kt,vy=gy2*kt;float fa=max(length(vec2(gx2.x,gy2.x)),1e-5),fh=max(length(vec2(gx2.y,gy2.y)),1e-5),wM=eQ[i].w,ph=wM<0.?min(min(a-eP[i].z,eP[i].w-a)/fa,min(bb-eQ[i].x,eQ[i].y-bb)/fh)+1.:min(min((a-eP[i].z)/fa+(mod(wM,2.)>.5?1.:.5),(eP[i].w-a)/fa+(mod(wM,4.)>1.5?1.:.5)),min((bb-eQ[i].x)/fh+(mod(wM,8.)>3.5?1.:.5),(eQ[i].y-bb)/fh+(wM>7.5?1.:.5)));if(ax==1&&eP[i].x>1.2)ph=min(ph,.5+(1.-abs(2.*a-eP[i].z-eP[i].w)/(eP[i].w-eP[i].z)-abs(2.*bb-eQ[i].x-eQ[i].y)/(eQ[i].y-eQ[i].x))/(2.*fa/(eP[i].w-eP[i].z)+2.*fh/(eQ[i].y-eQ[i].x)));if(chiNen||t<=0.||t>=min(te,(ax==5?1e9:ax>=3?tr:tm)*((lb||wM>=0.)&&ph<1.?1.03:1.)))continue;' +
  '  if(lb&&coBac<1.)ph=min(ph,1.)*coBac;if(ph<=0.)continue;v=clamp(v,eT[i].xy,eT[i].xy+eT[i].zw);vec3 gp;if(vachE>.5){gp=textureGrad(tT,v,vx*.7,vy*.7).rgb;vec3 g3=textureGrad(tT,v,vx*2.6,vy*2.6).rgb;gp+=netNgoai*(clamp(gp-g3,-.12,.14)+.3*clamp(g3-textureGrad(tT,v,vx*10.,vy*10.).rgb,-.1,.1));}else gp=textureGrad(tE,v,vx,vy).rgb;if(wM<0.){if(ph<1.){g=mix(g,gp,ph);if(ph<.5)continue;}else{te=t;g=gp;if(ngoai>1.5&&ax==2)g*=mix(.6,.8,clamp(fb,0.,1.));}ph=1.;}else{ph=min(ph,1.);g=mix(g,gp,ph);if(ph>=(ax==1?1.:.5))te=t;}' +
  '  bool nm=ax==1||ax==5;vec3 h4=vachE<.5?gp-textureGrad(tE,v,vx*4.59479,vy*4.59479).rgb:vec3(0.);hw=mix(hw,h4,ph);dg=mix(dg,nm?0.:1.,ph);hd=mix(hd,laSan&&nm?h4:vec3(0.),ph);m=mix(m,nm?s0:s1,ph);co=mix(co,ax==5?abs(n.y):ax>=3?length(n.xz):abs(dot(normalize(dM),ch)),ph);vec4 Mm=vec4(.5,.5,eQ[i].z,1.);if(vachE>.5&&coM>.5)Mm=textureGrad(tMT,v,vx,vy);if(ax==5)Mm.b*=.85;M=mix(M,Mm,ph);b=mix(b,Mm.b,ph);}' +
  // trong gương: bỏ phần sơn trơn của ảnh, giữ đồ vật và vệt bóng trên kính; phản chiếu lấy theo hướng của mảng tường thật
  ' vec3 S=textureLod(tS,e,0.).rgb;if(G.a>0.){S=G.rgb;D.rgb=max(D.rgb-G.a*G.rgb*1.07,0.)*(1.-smoothstep(.9,1.,G.a));D.a*=1.-G.a;vec3 h=normalize(pp-cM);e=vec2(atan(h.x,-h.z)/6.2831853+.5,.5-asin(clamp(h.y,-1.,1.))/3.14159265);}' +
  // Phản chiếu theo từng loại men. b = độ bóng của viên (0..1; ron = 0). Men bóng soi rõ như gương mờ, men mờ chỉ ửng sáng, nhoè dài theo chiều đứng.
  // M.rg: mỗi viên nghiêng khác nhau một chút như thợ lát thật, nên hình soi bị lệch nhẹ ở đường ron.
  // Gạch sáng màu trong phòng: hạ sáng chung một chút, chỗ tối đậm hơn, chỗ gần đèn bớt cháy, để thấy bóng đổ và vân như ảnh chụp (so với Jega 27/12/2026). tb = độ trắng trung bình của viên, gạch sậm giữ nguyên
  ' bool rv=ngoai>.05&&ngoai<.2;if(rv&&dg>.5)laSan=false;if(rv)g=max(g+clamp((laSan?hd:hw)*1.2,-.18,.18),0.);vec3 sg=sang(S,m);if(rv&&!laSan){float l1=max(dot(sg,vec3(.2126,.7152,.0722)),.02),l2=min(l1,.84+(1.-exp(-max(l1-.84,0.)*2.))*.12);sg*=l2/l1;}if(ngoai<.5){float tb=smoothstep(.6,.9,dot(laSan?textureLod(tN,uv,12.).rgb:textureLod(tT,uv,12.).rgb,vec3(.2126,.7152,.0722))),ls=max(dot(sg,vec3(.2126,.7152,.0722)),.02);sg*=mix(1.,(ls<1.?pow(ls,1.3):1.+(ls-1.)*.5)/ls*.955,tb);}g*=sg;float nh=1.-smoothstep(.2,.95,b),x=1.-co,x2=x*x;vec2 ep=e+(M.rg-.5)*.0052*b*min(co,.8);float lo=ngoai>1.5&&!laSan?5.6:mix(.15,5.2,nh),dv=.012*nh,dh=.007*nh;' +
  ' vec3 P=(textureLod(tP,ep,lo).rgb*2.+textureLod(tP,ep+vec2(dh,dv),lo).rgb+textureLod(tP,ep+vec2(-dh,-dv),lo).rgb+textureLod(tP,ep+vec2(dh*.6,-2.2*dv),lo).rgb)/5.;' +
  // nhìn gần như thẳng xuống nền thì men bóng soi ít hơn nhìn xiên, vân gạch không bị mảng bóng mờ che
  ' float F=mix(.05,laSan?.44:.23,b)+mix(.20,.60,b)*mix(x2*x2,x2*x,b);F*=smoothstep(0.,.10,b+.02);if(laSan)F*=mix(.4,1.,smoothstep(.12,.5,x));else if(ngoai>1.5)F*=.5;if(ngoai>.05&&ngoai<.2)F*=laSan?.42:.3;float lp=max(P.r,max(P.g,P.b));float Pd=smoothstep(.2,.5,(lp-min(P.r,min(P.g,P.b)))/max(lp,.05));P=mix(vec3(dot(P,vec3(.2126,.7152,.0722))),P,max(laSan?mix(.15,.85,smoothstep(.12,.5,x)):.35,.8*Pd));vec3 Q=P*P*(1.+2.2*smoothstep(.72,1.,lp));' +
  // gL: gương bàn trang điểm soi mảng tường khuất sau rèm, hình soi bóng dựng sẵn ở đó dính vành đèn của gương nên bỏ
  ' float hat=dot(hd,vec3(.2126,.7152,.0722));F*=clamp(1.+(1.-b)*7.*hat,.35,2.2);if(gL&&!laSan)F=0.;g=max(g,0.);g=sqrt(g*g*(1.-F*.86)+Q*F*1.2);' +
  // đường cong sáng kiểu máy ảnh: chỗ sáng dịu dần, vân gạch trắng không bị cháy; ngoài trời nắng gắt thì ép sớm hơn
  ' if(ngoai<.5)g*=.95;float mx=max(g.r,max(g.g,g.b)),kn=ngoai>1.5?.84:ngoai>.5?.72:.89,kd=ngoai>1.5?.14:ngoai>.5?.25:.105;if(mx>kn){float z=kn+kd*(1.-exp(-(mx-kn)/(kd*1.25)));g*=z/mx;}' +
  ' }' +
  ' vec3 C=D.rgb+g*(1.-D.a);' +
  // quầng sáng quanh đèn, cửa sổ; tương phản và màu rất nhẹ như ảnh chụp; rắc hạt mịn để mảng màu phẳng không bị sọc
  ' C=1.-(1.-C)*(1.-fx.r*vec3(.30,.275,.24));C=mix(C,C*C*(3.-2.*C),.16-.12*min(ngoai,1.)+(ngoai>.5?0.:.2*D.a));if(ngoai<.5)C=max(C-.01*D.a*(1.-C)*(1.-C),0.);float L=dot(C,vec3(.2126,.7152,.0722));C=mix(vec3(L),C,1.06);' +
  ' C+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;o=vec4(C,1.);}';

V.manKhac.push(function () { return Object.keys(CHO_TAI).length > 0; }); // đang chờ ảnh 360° thì app ngừng tải sẵn ảnh khác
function El(h) { var d = document.createElement('div'); d.innerHTML = h; return d.firstElementChild; }
var CHO_TAI = {}, LAN_TAI = 0;
function taiAnh(u) {
  return new Promise(function (ok, loi) {
    var lay = function (q) { var i = new Image(); i.onload = function () { delete CHO_TAI[u]; (i.decode ? i.decode().catch(function () {}) : Promise.resolve()).then(function () { ok(i); }); }; if (!q) i.onerror = function () { delete CHO_TAI[u]; loi(new Error('Chưa tải được ảnh phòng 360°. Xem lại mạng rồi thử lại.')); }; i.src = u + q; };
    CHO_TAI[u] = lay; lay('');
  });
}
// Nút "Thử lại" khi mạng đứng: xin lại các ảnh còn chờ, thêm ?l= để trình duyệt không nối vào lượt đang đứng
function taiLai() { LAN_TAI++; Object.keys(CHO_TAI).forEach(function (u) { CHO_TAI[u]('?l=' + LAN_TAI); }); V.taiLai(); }
function maGl(gl, loai, s) { var h = gl.createShader(loai); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); return h; }
function doc(im, w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, w, h); return x.getImageData(0, 0, w, h).data; }
function bong(z) { return !z ? 0 : { 'BÓNG': 1, 'DOUBLE_CHARGE': 0.92, 'ĐỒNG_CHẤT': 0.42 }[z.g.men] || 0.2; }

// Điện thoại này xoay mượt ở mức điểm ảnh nào: nhớ lại để lần sau mở 360° là mượt ngay, khỏi giật vài giây đầu
var TY_LE = 1; try { TY_LE = Math.max(0.5, Math.min(1, +localStorage.getItem('pg_tl360') || 1)); } catch (e) {}
function Xem(P, cv) {
  var gl = cv.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: true }); if (!gl) throw new Error('Máy này chưa hỗ trợ xem 360°. Bạn mở bằng Chrome, Edge hoặc Safari bản mới.');
  // Ngoại thất/nhà mẫu: mở rộng khung hình mặc định để thấy sân và trọn mặt tiền; người xem vẫn zoom bằng lăn/chụm tay.
  this.P = P; this.cv = cv; this.gl = gl; this.yaw = P.nhin[0]; this.pit = P.nhin[1]; this.mo = P.mo0 || (P.laNgoai ? 0.68 : ANH360(P) ? 0.54 : 1); this.dauGoc = ANH360(P) && P.phang !== 0; this.dauDoc = !P.mo0 && !P.laNgoai && !ANH360(P); this.U = {}; this.tyLe = TY_LE; this.tyLeTu = 1; this.maxVe = gl.getParameter(gl.MAX_RENDERBUFFER_SIZE);
  var ct = gl.createProgram(); gl.attachShader(ct, maGl(gl, gl.VERTEX_SHADER, DINH)); gl.attachShader(ct, maGl(gl, gl.FRAGMENT_SHADER, MAU)); gl.linkProgram(ct); if (!gl.getProgramParameter(ct, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(ct)); gl.useProgram(ct);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); var a = gl.getAttribLocation(ct, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  var self = this; ['R', 'tam', 'cM', 's0', 's1', 'nhin', 'bo', 'mp', 'tl', 'hk', 'sanPh', 'khoi', 'khoiB', 'khoiC', 'khoiN', 'ngoai', 'gio', 'coM', 'vachE', 'nE', 'eP', 'eQ', 'eT', 'nB', 'eB', 'netNgoai', 'oZ', 'mZ', 'gO', 'gX', 'nG', 'gM', 'gU', 'gV', 'gC', 'nC', 'oC', 'uC'].forEach(function (k) { self.U[k] = gl.getUniformLocation(ct, k); });
  this.T = ['tS', 'tP', 'tD', 'tN', 'tT', 'tE', 'tMN', 'tMT', 'tB', 'tZ', 'tG', 'tC'].map(function (k, i) { gl.uniform1i(gl.getUniformLocation(ct, k), i); var T = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, T); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(i > 7 ? [0, 0, 0, 255] : [128, 128, 0, 255])); return T; });
  gl.uniform3fv(this.U.R, P.R); gl.uniform2f(this.U.tam, P.tam || P.R[0], P.tam || P.R[2]); gl.uniform3fv(this.U.cM, P.may); gl.uniform1f(this.U.netNgoai, P.ma === 'm15-anh3' ? 0.95 : ANH360(P) ? 0.6 : 0.8); this.dh = gl.getExtension('EXT_texture_filter_anisotropic'); this.manh = manh(gl);
  if (P.guong) { gl.uniform1f(this.U.gX, P.guong[0]); gl.uniform4f(this.U.gO, P.guong[1], P.guong[2], P.guong[3], P.guong[4]); }
  if (P.vach) { var W = Math.max(P.R[0], P.R[2]), A = [], Q = [], E = []; P.vach.forEach(function (v) { A.push(v[0], v[1], v[2], v[3]); Q.push(0, P.R[1], 0.2, 0); E.push(0, 0, (v[3] - v[2]) / W, 1); }); gl.uniform1f(this.U.vachE, 1); gl.uniform1i(this.U.nE, P.vach.length); gl.uniform4fv(this.U.eP, A); gl.uniform4fv(this.U.eQ, Q); gl.uniform4fv(this.U.eT, E); }
}
// Tia nhìn d gặp mặt nào trước: k = 0, 2 tường; 1 nền hoặc trần. Tính cả tường lửng (vach)
Xem.prototype.gap = function (d) {
  var R = this.P.R, c = this.P.may, t = d.map(function (v, k) { return (v > 0 ? R[k] - c[k] : -c[k]) / v; }), k = t.indexOf(Math.min.apply(null, t)), g = t[k];
  (this.P.vach || []).forEach(function (v) { var q = (v[1] - c[v[0]]) / d[v[0]], o = 2 - v[0], a = c[o] + d[o] * q; if (q > 0 && q < g && a >= v[2] && a <= v[3]) { g = q; k = v[0]; } }); return { k: k, t: g };
};
Xem.prototype.nap = function (i, im, gach) {
  var gl = this.gl; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, this.T[i]); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, i === 2 || i === 11);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); var g360 = i === 3 && ANH360(this.P), lap = i === 3 && this.P.tam; // nền ảnh 360°: ra ngoài tấm gạch thì lát tiếp (soi gương), không kéo dài hàng cuối thành sọc
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, lap ? gl.REPEAT : g360 ? gl.MIRRORED_REPEAT : gach ? gl.CLAMP_TO_EDGE : gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, lap ? gl.REPEAT : g360 ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gach || i === 1 || i === 2 || i === 11 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (i === 1 || i === 2 || i === 11) gl.generateMipmap(gl.TEXTURE_2D); if (gach) { gl.generateMipmap(gl.TEXTURE_2D); if (this.dh) gl.texParameterf(gl.TEXTURE_2D, this.dh.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(NHE ? 8 : 16, gl.getParameter(this.dh.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); }
};
// Tải ảnh phòng rồi lấy trung bình ánh sáng, phản chiếu trên phần gạch nhìn thấy
Xem.prototype.tai = function () {
  var self = this, maT = this.P.ma, nho = !manh(this.gl), t0 = tep360(maT), dg = t0.dg, td = t0.td, net = t0.net;
  var gg = GUONG_360[maT]; this.gl.uniform1i(this.U.nG, 0); this.gl.uniform1i(this.U.nC, 0); // tệp gương nhẹ (3 đến 16 KB); mạng lỗi thì gương hiện như ảnh gốc
  return Promise.all(t0.dau.map(taiAnh).concat(this.taiMai(maT), gg ? new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = dg + 'guong.webp'; }) : null)).then(function (L) {
    var ig = L[L.length - 1]; L.length = 3;
    if (self.P.ma !== maT) return; // khách đã đổi chỗ đứng trong lúc tải
    if (gg && ig) { var g0 = self.gl, U = self.U, cot = function (a, b) { return [].concat.apply([], gg.map(function (g) { return g.slice(a, b); })); }; self.nap(10, ig); g0.uniform4fv(U.gM, cot(0, 4)); g0.uniform1fv(U.gC, cot(4, 5)); g0.uniform4fv(U.gU, cot(5, 9)); g0.uniform4fv(U.gV, cot(9, 13)); g0.uniform1i(U.nG, gg.length); }
    L.forEach(function (im, i) { self.nap(i, im); }); self.toMai(L[2]);
    var W = 512, H = 256, A = L.map(function (im) { return doc(im, W, H); }), n = [[0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0]];
    self.al = A[2]; self.hieuUng(A[2], W, H);
    for (var j = 0; j < H; j++) for (var i = 0; i < W; i++) {
      var o = (j * W + i) * 4; if (A[2][o + 3] > 12) continue;
      var lo = ((i + 0.5) / W - 0.5) * 2 * Math.PI, la = (0.5 - (j + 0.5) / H) * Math.PI, w = Math.cos(la), d = [Math.sin(lo) * w, Math.sin(la), -Math.cos(lo) * w];
      var k = self.gap(d).k; if (k === 1 && d[1] > 0) continue;
      var T = n[k === 1 ? 0 : 1], x = 1 - Math.abs(d[k]), b = w * (0.12 + 0.6 * x * x * x * x);
      for (var e = 0; e < 3; e++) T[e] += w * Math.pow(Math.max(A[0][o + e] / 255, 0.004), DEU); T[3] += w; T[4] += b; T[5] += b * (0.2126 * A[1][o] + 0.7152 * A[1][o + 1] + 0.0722 * A[1][o + 2]);
    }
    // ảnh 360° chỉ có gạch nền (tường là ảnh thật): mặt đứng như bậc, trụ lấy ánh sáng của nền
    if (!n[1][3]) n[1] = n[0].slice(); if (!n[0][3]) n[0] = n[1].slice();
    var gl = self.gl; n.forEach(function (T, i) { gl.uniform3fv(self.U['s' + i], [0, 1, 2].map(function (e) { return Math.pow(T[e] / T[3], 1 / DEU); })); });
    // mở phòng bằng ảnh nhẹ trước, máy tính thì thay ảnh nét sau khi đã xem được
    var them = function (i, t) { return function () { return self.dong || self.P.ma !== maT ? Promise.resolve() : taiAnh(dg + t + '.webp').then(function (im) { return self.ranh().then(function () { return im; }); }).then(function (im) { if (!self.dong && self.P.ma === maT) { self.nap(i, im); if (i === 2) self.toMai(im); self.ve(); } }, function () {}); }; };
    var cua = function () { // ảnh cửa nét, chỉ máy khoẻ và sau khi lớp ảnh nét đã lên
      var c = CUA_360[maT]; if (!c || self.dong || self.P.ma !== maT) return; return taiAnh(dg + 'cua.webp').then(function (im) { return self.ranh().then(function () { return im; }); }).then(function (im) { if (self.dong || self.P.ma !== maT) return; self.nap(11, im); var g = self.gl, o = [], u = []; c.slice(2).forEach(function (v) { o.push(v[0] / 5120, v[1] / 2560, 5120 / (v[2] - v[0]), 2560 / (v[3] - v[1])); u.push(v[4] / c[0], v[5] / c[1], v[6] / c[0], v[7] / c[1]); }); g.uniform4fv(self.U.oC, o); g.uniform4fv(self.U.uC, u); g.uniform1i(self.U.nC, c.length - 2); self.ve(); }, function () {});
    };
    // sau khi nét xong thì tải sẵn ảnh nhẹ các phòng khác trong hàng chuyển phòng: bấm đổi phòng là mở ngay
    var sau = function () { if (!self.dong && self.taiSau) setTimeout(self.taiSau, 1200); };
    if (!nho) setTimeout(function () { them(2, td)().then(net & 1 ? them(1, 'phan2') : null).then(net & 2 ? them(0, 'sang2') : null).then(cua).then(sau); }, NHE ? 600 : 300); else sau();
    gl.uniform2f(self.U.mp, n[0][5] / n[0][4] / 255, n[1][5] / n[1][4] / 255);
  });
};
// Mái ngói đổi màu theo mẫu đang chọn (o.ngoi = { hex, to: MatTien.toNgoi }). Mặt nạ mái phong-360/<mã>-ngoi.png, chỉ tô phần có mái rồi đè lên lớp đồ đạc
var MAI_360 = { 'm04-net1': 1, 'm16-net3': 1, 'm16-net3s': 1, 'm19-net2': 2, 'm17-net2': 2, 'm19-anh2': 1, 'm04-anh3': 1, 'm16-net2': 1, 'm16-net2s': 1 };
var MAI_PHANG = { 'm19-net2': [0.40871, 0.35779, 0.59129, 0.45731], 'm17-net2': [0.44061, 0.32524, 0.62905, 0.45731], 'm16-net3s': [0.35403, 0.20024, 0.64597, 0.4469], 'm16-net3': [0.41913, 0.37081, 0.58087, 0.47684]}; // ô mái ngói phẳng trong ảnh 360°: x0, y0, x1, y1 (phần của ảnh), in ra từ ghep_phang.py
Xem.prototype.taiMai = function (ma) {
  var self = this; if (!this.ngoi || !MAI_360[ma]) return []; this.mai = this.mai || {}; if (this.mai[ma]) return []; var oA = this.ngoi.phang && MAI_PHANG[ma];
  // ngói phẳng ALPHA: thay hẳn ô mái bằng ảnh dựng đúng hình viên phẳng, không tải được thì dùng mái ngói sóng
  if (oA) return [Promise.all([taiAnh('phong-360/' + ma + '-ngoiA.webp'), taiAnh('phong-360/' + ma + '-ngoiB.png')]).then(function (r) { self.mai[ma] = { im: r[1], A: r[0], o: oA }; }, function () { self.ngoi.phang = 0; return Promise.all(self.taiMai(ma)); })];
  return [taiAnh('phong-360/' + ma + '-ngoi' + (MAI_360[ma] > 1 ? MAI_360[ma] : '') + '.png').then(function (im) {
    var W = im.naturalWidth, H = im.naturalHeight, d = doc(im, W, H), x0 = W, y0 = H, x1 = 0, y1 = 0, i, j; for (j = 0; j < H; j++) for (i = 0; i < W; i++) if (d[(j * W + i) * 4]) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; }
    self.mai[ma] = { im: im, o: [x0 / W, y0 / H, (x1 + 1) / W, (y1 + 1) / H] };
  }, function () {})]; // thiếu mặt nạ thì giữ mái như ảnh
};
Xem.prototype.toMai = function (im) {
  var M = this.mai && this.mai[this.P.ma]; if (!M || !this.ngoi) return; var gl = this.gl, W = im.naturalWidth, H = im.naturalHeight, x = Math.floor(M.o[0] * W), y = Math.floor(M.o[1] * H), w = Math.min(W, Math.ceil(M.o[2] * W)) - x, h = Math.min(H, Math.ceil(M.o[3] * H)) - y;
  var ve = function (a, o) { var c = document.createElement('canvas'); c.width = w; c.height = h; var k = c.getContext('2d', { willReadFrequently: true }); k.imageSmoothingQuality = 'high'; if (o) k.drawImage(a, o[0] * W - x, o[1] * H - y, (o[2] - o[0]) * W, (o[3] - o[1]) * H); else k.drawImage(a, -x, -y, W, H); if (!o && M.A) k.drawImage(M.A, M.o[0] * W - x, M.o[1] * H - y, (M.o[2] - M.o[0]) * W, (M.o[3] - M.o[1]) * H); return k.getImageData(0, 0, w, h); };
  var a = ve(im), ra = new ImageData(new Uint8ClampedArray(a.data), w, h); this.ngoi.to({ w: w, h: h, _ngoi: ve(M.im, M.A && M.o).data }, a.data, ra.data, this.ngoi.hex);
  gl.activeTexture(gl.TEXTURE0 + 2); gl.bindTexture(gl.TEXTURE_2D, this.T[2]); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texSubImage2D(gl.TEXTURE_2D, 0, x, y, gl.RGBA, gl.UNSIGNED_BYTE, ra); gl.generateMipmap(gl.TEXTURE_2D);
};
// Bảng hiệu ứng 512x256: đỏ = quầng sáng quanh đèn và cửa sổ, lục = tán cây (lay nhẹ), lam = mặt nước ngoài cửa (gợn)
Xem.prototype.hieuUng = function (d, W, H) {
  var n = W * H, sg = new Float32Array(n), cay = new Float32Array(n), nuoc = new Float32Array(n), i, j, k, tong = 0, ngoaiCua = /^(khach|ngu)-/.test(this.P.ma) && !this.P.laNgoai, troi = ANH360(this.P) || this.P.laNgoai; // ngoài trời cây chiếm cả khung hình, lay ảnh là tán lá nhòe, song rào và khung cửa cong theo nên để yên
  for (j = 0; j < H; j++) for (i = 0; i < W; i++) {
    k = j * W + i; var o = k * 4, r = d[o], g = d[o + 1], b = d[o + 2], a = d[o + 3] / 255, l = Math.max(r, g, b) / 255 * a, la = 0.5 - (j + 0.5) / H;
    sg[k] = Math.pow(Math.max(0, (l - 0.86) / 0.14), 1.5);
    if (!troi && a > 0.3 && la > -0.3 && g > r * 1.06 && g > b * 1.12 && g > 14) { cay[k] = a; tong++; }
    if (ngoaiCua && a > 0.98 && la < -0.004 && la > -0.075 && Math.abs((i + 0.5) / W - 0.75) < 0.17 && b > r * 0.92 && l > 0.16 && (l < 0.66 || (b > r * 1.08 && l < 0.92))) nuoc[k] = 1;
  }
  // mặt nước chỉ gợn ở chỗ thoáng: lùi vào 2 điểm quanh khung cửa, rèm, bàn ghế, không thì cạnh khung bị răng cưa
  if (ngoaiCua) { var n0 = nuoc.slice(); for (k = 0; k < n; k++) if (n0[k]) for (j = -2; j <= 2 && nuoc[k]; j++) for (i = -2; i <= 2; i++) if (!n0[k + i + j * W]) { nuoc[k] = 0; break; } }
  var mo = function (v, r, lap) { var t = new Float32Array(n), x, y, q, s; while (lap--) {
    for (y = 0; y < H; y++) { s = 0; for (q = -r; q <= r; q++) s += v[y * W + (q + W) % W]; for (x = 0; x < W; x++) { t[y * W + x] = s / (2 * r + 1); s += v[y * W + (x + r + 1) % W] - v[y * W + (x - r + W) % W]; } }
    for (x = 0; x < W; x++) { s = 0; for (q = -r; q <= r; q++) s += t[Math.max(0, Math.min(H - 1, q)) * W + x]; for (y = 0; y < H; y++) { v[y * W + x] = s / (2 * r + 1); s += t[Math.min(H - 1, y + r + 1) * W + x] - t[Math.max(0, y - r) * W + x]; } }
  } return v; };
  var hep = mo(sg.slice(), 2, 2), rong = mo(sg, 9, 2); mo(cay, 1, 1); mo(nuoc, 1, 1);
  var p = new Uint8Array(n * 4); for (k = 0; k < n; k++) { p[k * 4] = Math.min(255, (hep[k] * 0.5 + rong[k] * 0.9) * 255); p[k * 4 + 1] = cay[k] * 255; p[k * 4 + 2] = nuoc[k] * 255; p[k * 4 + 3] = 255; }
  var gl = this.gl; gl.activeTexture(gl.TEXTURE8); gl.bindTexture(gl.TEXTURE_2D, this.T[8]); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, p);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  this.song = tong > 60 || nuoc.some(function (v) { return v > 0.5; });
};
// Lát gạch: 4 mặt tường dùng chung một mặt lát dài bằng tường dài nhất, mỗi tường bắt đầu từ góc trái
// ds = [{z: gạch, y, h}] theo mm tính từ trần xuống; nền và tường một mẫu thì chỉ có một phần
Xem.prototype.lat = function (san, ds) {
  var self = this, R = this.P.R, w = (san ? R[0] : Math.max(R[0], R[2])) * 1000, h = (san ? R[2] : R[1]) * 1000, luot = this['l' + san] = (this['l' + san] || 0) + 1;
  return Promise.all(ds.map(function (p) { return V.taiGach(p.z.g); })).then(function (anh) {
    var thieu = anh.findIndex(function (a) { return !a.length; }); if (thieu >= 0) throw new Error('Chưa tải được ảnh mã ' + ds[thieu].z.g.ma + '.'); if (luot !== self['l' + san]) return;
    var dam = anh.map(vanNhat), con = function () { return luot === self['l' + san] && !self.dong; }; return keoTung(anh, dam, con).then(function (anh) {
    if (!con()) return; self.boSoi(san); self.dam = dam;
    var c = self.veMat(san, ds, anh, w, h, Math.min(0.5, (NHE ? 1400 : 2800) / w)); self.nap(san ? 3 : 4, c, true); c.width = c.height = 1; self.napMen(san, ds, w, h);
    (self.cho2 = self.cho2 || {})[san] = function () { return Promise.all(ds.map(function (p) { return V.taiNet(p.z.g); })).then(function (net) {
      if (luot !== self['l' + san] || self.dong || net.some(function (a, i) { return a.length !== anh[i].length; })) return;
      return keoTung(net, dam, con).then(function (net) { return self.ranh().then(function () {
      if (!con()) return; (self.mat2 = self.mat2 || {})[san] = { ds: ds, net: NHE && !self.manh ? null : net, w: w, h: h }; // máy yếu không giữ ảnh gốc trong bộ nhớ
      // mịn nhất mà ảnh gạch và máy cho phép: máy tính tới 26 triệu điểm, điện thoại 9 triệu
      var it = (navigator.deviceMemory || 8) <= 4, canh = Math.min(self.gl.getParameter(self.gl.MAX_TEXTURE_SIZE), NHE ? (self.manh ? 6144 : 4096) : 8192), s = Math.min(1.5, canh / Math.max(w, h), Math.sqrt((NHE ? 9e6 : it ? 13e6 : 26e6) / w / h)); self.mat2[san].s = s; var c2 = self.veMat(san, ds, net, w, h, s);
      self.nap(san ? 3 : 4, c2, true); c2.width = c2.height = 1; self.ve();
      }); });
    }); };
    self.henNet();
    self['b' + san] = bong(ds[ds.length - 1].z); self.gl.uniform2f(self.U.bo, self.btrue || 0, (self.bfalse || 0) * 0.8); self.ve();
    });
  });
};
// Việc nặng (tải ảnh nét lên card hình, lát bản nét) chờ khách nhấc tay ra đã, để đang xoay không bị khựng; lâu nhất 6 giây
Xem.prototype.ranh = function () {
  var self = this, het = performance.now() + 6000;
  return new Promise(function (ok) { (function xem() { if (self.dong || performance.now() > het || !self.ban && !(self.dangDi && !self.tuXoay)) ok(); else setTimeout(xem, 120); })(); });
};
// Nhà mẫu: tấm gạch nền, tường vẽ sẵn theo cách phối của màn mặt tiền (kiểu lát, khung viền, dải điểm nhấn); mặt phụ ghép một tấm
Xem.prototype.latVe = function (loai, f, gb) {
  if (loai !== 'phu') this.boSoi(loai === 'nen');
  // P.tam (m): sân rất rộng thì vẽ một tấm vuông cạnh tam rồi lát lặp cho sắc nét; mat-tien.js chỉnh cạnh tấm (oLap) cho chẵn viên theo khổ gạch đang chọn
  var P1 = loai === 'nen' && this.P.tam ? Object.assign({}, this.P, { R: [this.P.tam, this.P.R[1], this.P.tam], san: [0, this.P.tam] }) : this.P;
  var self = this, R = P1.R, w = (loai === 'nen' ? R[0] : Math.max(R[0], R[2])) * 1000, luot = this['l' + loai] = (this['l' + loai] || 0) + 1, sanM15 = this.P.ma === 'm15-anh3', canhCong = ANH360(this.P) || this.P.laNgoai, s = loai === 'phu' ? (NHE ? 0.25 : 0.4) * (this.P.phuNet || 0.4) / 0.4 : Math.min(NHE ? (canhCong ? 0.48 : 0.3) : (canhCong ? 0.75 : 0.55), (NHE ? (canhCong ? 5600 : 2400) : (canhCong ? 7600 : 4600)) / w);
  // Card hình mỗi máy chỉ nhận ảnh tới một cỡ (nhiều máy là 8192 điểm), quá cỡ thì nền ra đen
  if (loai !== 'phu') s = Math.min(s, (this.gl.getParameter(this.gl.MAX_TEXTURE_SIZE) - 2) / (Math.max(w, R[loai === 'nen' ? 2 : 1] * 1000) * (this.P.tam ? 1.08 : 1)));
  else P1 = Object.assign({}, P1, { maxT: this.gl.getParameter(this.gl.MAX_TEXTURE_SIZE) }); // tấm ghép mặt phụ cũng phải lọt cỡ ảnh máy nhận được
  // Mới mở hoặc vừa đổi chỗ đứng: lát bản nhẹ cho hiện ngay, khách nhìn thấy rồi mới lát bản nét ở phía sau
  var P0 = P1, nhe = loai !== 'phu' && this.nhanh, net = function (r) {
    if (luot !== self['l' + loai] || self.dong) return; var gl = self.gl;
    if (loai !== 'phu') { if (r.oLap) gl.uniform2f(self.U.tam, r.oLap[0], r.oLap[1]); self.nap(loai === 'nen' ? 3 : 4, r, true); r.width = r.height = 1; var sn = loai === 'nen'; self['b' + sn] = bong(gb); gl.uniform2f(self.U.bo, self.btrue || 0, (self.bfalse || 0) * 0.8); return self.ve(); }
    var M = (P0.muot ? xepBac(r.mat) : r.mat).slice(0, 56), A = [], Q = [], T = []; self.nap(5, r.c, true);
    M.forEach(function (q) { var e = q.r; A.push(e[1], e[2], e[3], e[4]); Q.push(e[5], e[6], bong({ g: q.g }) * (e[1] === 5 ? 0.85 : (e[1] | 0) === 1 ? 1 : 0.8), P0.muot ? noiMep(M, q) : -1); T.push(q.t[0], q.t[1], q.t[2], q.t[3]); });
    var cb = P0.cong || []; gl.uniform1i(self.U.nB, cb.length); if (cb.length) gl.uniform2fv(self.U.eB, [].concat.apply([], cb));
    gl.uniform1i(self.U.nE, M.length); if (M.length) { gl.uniform4fv(self.U.eP, A); gl.uniform4fv(self.U.eQ, Q); gl.uniform4fv(self.U.eT, T); } self.ve();
  };
  return f(loai, P0, nhe ? s * 0.4 : s).then(net).then(function () {
    if (!nhe) return; var lan = 0, cho = function () {
      if (self.dong || luot !== self['l' + loai]) return; if (!self.san || self.ban || self.dangDi && ++lan < 12) return setTimeout(cho, 200); // khách đang kéo thì đợi dừng tay, khỏi khựng
      f(loai, P0, s).then(net, function () {});
    }; setTimeout(cho, loai === 'nen' ? 350 : 900);
  });
};
// Cảnh dựng mặt phụ khít nhau (P.muot, xếp từ xa tới gần): mép mỗi mặt hoà nửa điểm ảnh với mặt kế bên nên cạnh bậc thẳng mịn, không răng cưa.
// Trả về mép nào nối liền với một mặt cùng phẳng (1 trái, 2 phải, 4 dưới, 8 trên): mép đó phủ kín, khỏi hở nét nền
function noiMep(M, q) {
  var e = q.r, s = 0; M.forEach(function (z) {
    var g = function (a, b) { return Math.abs(a - b) < 0.003; }, f = z.r;
    if (e[1] === 1 && f[1] === 2 && g(f[2], e[6]) && g(f[6], e[2]) && ngangA(f, e)) s |= 8; // mép trước mặt bậc phủ kín tới cổ bậc, khỏi hở nền sân thành vệt đen
    if (z === q || f[1] !== e[1] || Math.abs(f[2] - e[2]) > 0.003) return; var ngang = f[5] < e[6] - 0.003 && f[6] > e[5] + 0.003, doc = f[3] < e[4] - 0.003 && f[4] > e[3] + 0.003;
    if (ngang && g(f[4], e[3])) s |= 1; if (ngang && g(f[3], e[4])) s |= 2; if (doc && g(f[6], e[5])) s |= 4; if (doc && g(f[5], e[6])) s |= 8;
  }); return s;
}
function ngangA(f, e) { return f[3] < e[4] - 0.003 && f[4] > e[3] + 0.003; }
// Bậc xếp từ thấp lên cao, mặt bậc trước rồi tới cổ bậc: mép cổ bậc hoà với đúng mặt bậc kề nó, không hoà với nền sân
function xepBac(mat) {
  var o = [], b = []; mat.forEach(function (q, i) { if (q.r[0] === 'bac') { o.push(i); b.push(q); } });
  var k = function (q) { return (q.r[1] | 0) === 1 ? q.r[2] * 10 : q.r[6] * 10 + 0.5; }; b.sort(function (a, c) { return k(a) - k(c); }); var kq = mat.slice(); o.forEach(function (i, j) { kq[i] = b[j]; }); return kq;
}
// Gạch sáng vân nhạt: ảnh chụp mặt gạch thường bị sáng quá, vân nhạt hơn viên thật. Trả về hệ số kéo đậm vân (1 = giữ nguyên, tối đa 1,85 để vẫn giống viên gốc)
function vanNhat(anh) {
  var n = 160, a = 0, s = 0; anh.forEach(function (im) {
    var d = doc(im, n, n), u = 0, b = 0, i, v; for (i = 0; i < d.length; i += 4) { v = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; u += v; b += v * v; }
    u /= n * n; a += u / anh.length; s += Math.sqrt(Math.max(0, b / n / n - u * u)) / anh.length;
  });
  return a < 185 || s < 0.6 ? 1 : 1 + (Math.max(1, Math.min(1.85, 3.8 / s)) - 1) * Math.min(1, (a - 185) / 25);
}
// Kéo vân của từng viên ra xa màu trung bình của chính viên đó: vân đậm lên, màu nền giữ nguyên. Lấy vân trên bản hơi mờ để không kéo theo hạt nhiễu của ảnh
function keoVan(anh, k) {
  if (k < 1.05) return anh; return anh.map(function (im) {
    var w = im.width, h = im.height, c = document.createElement('canvas'), m = document.createElement('canvas'), x, y, I, d, b, t, i, q, e, a, n = w * h;
    m.width = Math.ceil(w / 2); m.height = Math.ceil(h / 2); y = m.getContext('2d'); y.drawImage(im, 0, 0, m.width, m.height);
    c.width = w; c.height = h; x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(m, 0, 0, w, h); b = x.getImageData(0, 0, w, h).data; x.drawImage(im, 0, 0); I = x.getImageData(0, 0, w, h); d = I.data;
    for (i = 0, q = 0, e = 0, a = 0; i < d.length; i += 4) { q += b[i]; e += b[i + 1]; a += b[i + 2]; } t = [q, e, a].map(function (v) { return v / n; });
    var L = t.map(function (v) { var r = new Float64Array(256); for (q = 0; q < 256; q++) { e = (q - v) * (k - 1); r[q] = e > 28 ? 28 : e < -28 ? -28 : e; } return r; }), L0 = L[0], L1 = L[1], L2 = L[2];
    for (i = 0; i < d.length; i += 4) { d[i] += L0[b[i]]; d[i + 1] += L1[b[i + 1]]; d[i + 2] += L2[b[i + 2]]; }
    x.putImageData(I, 0, 0); m.width = m.height = 1; c.naturalWidth = w; c.naturalHeight = h; return c; // lát gạch xem naturalWidth, naturalHeight để biết ảnh đứng hay nằm
  });
}
// Như keoVan cho nhiều mã, nhưng mỗi lần một ảnh rồi nhường màn hình, để đang lát vẫn xoay và bấm được. con(): còn cần làm nữa không
function keoTung(ds, dam, con) {
  var kq = ds.map(function () { return []; }), viec = []; ds.forEach(function (a, i) { a.forEach(function (im) { viec.push(function () { kq[i].push(keoVan([im], dam[i])[0]); return dam[i] < 1.05; }); }); });
  return new Promise(function (ok, loi) { (function lam() { try { while (viec.length && con()) if (!viec.shift()()) break; } catch (e) { return loi(e); } if (viec.length && con()) setTimeout(lam, 0); else ok(kq); })(); });
}
// Thu ảnh gạch một lần về gần cỡ sẽ vẽ (gấp đôi) rồi mới lát: lát gần nghìn viên thẳng từ ảnh gốc 2000 điểm thì card màn hình bị treo, hình 3D bị ngắt (sân lớn)
function vuaCo(anh, g, s) {
  var can = Math.max(64, Math.ceil(Math.max(g.dai, g.rong) * s * 2)); return anh.map(function (im) {
    var w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, k = can / Math.max(w, h); if (!(k < 0.75)) return im;
    var c = document.createElement('canvas'), x; c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height);
    c.naturalWidth = c.width; c.naturalHeight = c.height; return c;
  });
}
// Khách phóng to: vẽ riêng mảnh mặt lát đang nhìn thấy ở đúng độ nét của ảnh gạch gốc, đè lên mặt lát chung (mặt chung phải trải cả phòng nên mỗi viên chỉ được vài trăm điểm)
Xem.prototype.boSoi = function (san) { if (this.oSoi && this.oSoi.san === san) { this.oSoi = null; this.gl.uniform1i(this.U.mZ, 0); } if (this.mat2) this.mat2[san] = null; };
// Điểm trên nền sân (x, z) theo phép trải phẳng, giống hệt công thức trong MAU
function traiPhang(d, c) { var lo = Math.atan2(d[0], -d[2]), a = Math.abs(lo), la = Math.atan2(d[1], Math.hypot(d[0], d[2])), z = Math.min(-c[1] / Math.min(la, -1e-4), 80), s = a < 0.9 ? lo : (lo < 0 ? -1 : 1) * (0.9 + 0.4 * Math.tanh((a - 0.9) / 0.4)); return [c[0] + z * s + c[1] / 0.6 * (lo - s), c[2] - z]; }
Xem.prototype.soi = function () {
  if (this.hk || this.w || !this.k || !this.mat2) return; var R = this.P.R, c = this.P.may, cy = Math.cos(this.yaw), sy = Math.sin(this.yaw), ng = nghieng(this.P, this.pit), cp = Math.cos(ng[0]), sp = Math.sin(ng[0]), W = Math.max(R[0], R[2]), D = { true: [], false: [] }, i, j;
  for (j = -4; j <= 4; j++) for (i = -4; i <= 4; i++) {
    var a = i / 4 * this.k * this.tl, b = j / 4 * this.k + ng[1], d = [sy * cp + cy * a - sy * sp * b, sp + cp * b, -cy * cp + sy * a + cy * sp * b], that = d; if (KHOI(this.P)) d = raAnh(d, this.P); var t = [0, 1, 2].map(function (q) { return ((d[q] > 0 ? R[q] : 0) - c[q]) / (d[q] || 1e-6); }), m = Math.min(t[0], t[1], t[2]);
    if (m === t[1] && d[1] < 0 && KHOI(this.P)) { var xa = -c[1] / Math.min(that[1], -1e-3); D[true].push([c[0] + that[0] * xa, c[2] + that[2] * xa, i * i + j * j]); continue; }
    if (m === t[1] && d[1] < 0 && sanPhang(this.P)) { var q0 = traiPhang(d, c); D[true].push([q0[0], q0[1], i * i + j * j]); continue; }
    var x = c[0] + d[0] * m, y = c[1] + d[1] * m, z = c[2] + d[2] * m;
    if (m === t[1]) { if (d[1] < 0) D[true].push([x, z, i * i + j * j]); } else D[false].push([m === t[0] ? (d[0] > 0 ? z : R[2] - z) : (d[2] > 0 ? R[0] - x : x), R[1] - y, i * i + j * j]);
  }
  // mặt chiếm nhiều màn hình hơn được trước; mặt đó đã đủ nét rồi thì tới mặt kia
  var self = this, net = function (k) { var M = self.mat2[k], s = 3; if (!M || !M.net || D[k].length < 12) return 0; M.ds.forEach(function (p, i) { M.net[i].forEach(function (im) { s = Math.min(s, Math.max(im.width, im.height) / Math.max(p.z.g.dai, p.z.g.rong)); }); }); return s < M.s * 1.12 ? 0 : s; };
  var san = D[true].length >= D[false].length, s = net(san); if (!s) { san = !san; s = net(san); } if (!s) return; var L = D[san], M = this.mat2[san];
  var canh = Math.min(NHE ? 2048 : 4096, this.gl.getParameter(this.gl.MAX_TEXTURE_SIZE)), g = L.reduce(function (u, v) { return v[2] < u[2] ? v : u; }), E = [0, 1].map(function (q) {
    var lo = Math.min.apply(null, L.map(function (v) { return v[q]; })) * 1000, hi = Math.max.apply(null, L.map(function (v) { return v[q]; })) * 1000, dai = canh / s, tam = g[q] * 1000, het = q ? M.h : M.w; lo -= 120; hi += 120;
    if (hi - lo > dai) { lo = Math.max(lo, Math.min(hi - dai, tam - dai / 2)); hi = lo + dai; } return [Math.max(-60, lo), Math.min(het + 60, hi)];
  });
  var o = this.oSoi; if (o && o.san === san && o.E[0][0] <= E[0][0] + 100 && o.E[0][1] >= E[0][1] - 100 && o.E[1][0] <= E[1][0] + 100 && o.E[1][1] >= E[1][1] - 100) return;
  var X = Math.round(E[0][0] * s), Y = Math.round(E[1][0] * s), C = document.createElement('canvas'); C.width = Math.min(canh, Math.round((E[0][1] - E[0][0]) * s)); C.height = Math.min(canh, Math.round((E[1][1] - E[1][0]) * s)); if (C.width < 16 || C.height < 16) return;
  var v = C.getContext('2d'); v.imageSmoothingQuality = 'high'; v.translate(-X, -Y); M.ds.forEach(function (p, k) { V.lat(v, s, { x: 0, y: p.y || 0, w: M.w, h: p.h || M.h }, p.z.g, M.net[k], p.z, !san, 2); });
  this.nap(9, C, true); this.gl.uniform4f(this.U.oZ, X / s / M.w, Y / s / M.h, M.w * s / C.width, M.h * s / C.height); this.gl.uniform1i(this.U.mZ, san ? 1 : 2); C.width = C.height = 1; this.oSoi = { san: san, E: E }; this.ve();
};
// Bảng men đi kèm mặt lát: mỗi viên một độ nghiêng riêng (đỏ, lục) và độ bóng (lam), đường ron không bóng
Xem.prototype.napMen = function (san, ds, w, h) {
  var s = tyLe16(w, h, Math.min(0.5, (NHE ? 1024 : 2048) / Math.max(w, h))), c = document.createElement('canvas'); c.width = Math.round(w * s); c.height = Math.round(h * s); var x = c.getContext('2d');
  ds.forEach(function (p) { V.lat(x, s, { x: 0, y: p.y || 0, w: w, h: p.h || h }, p.z.g, { length: 0, men: Math.round(bong(p.z) * 255) }, p.z, !san); });
  this.nap(san ? 6 : 7, c, true); c.width = c.height = 1; this.gl.uniform1f(this.U.coM, 1);
};
// Chọn tỉ lệ (nhỏ hơn s một chút) để tấm gạch rộng, cao đều chia hết cho 16 điểm: ảnh thu nhỏ của card màn hình không bỏ sót hàng điểm nào, ron không chỗ đậm chỗ mất
function tyLe16(w, h, s) {
  var a = Math.floor(w * s / 16), tot = s, sai = 9; for (var i = 0; i < 40 && a - i > a * 0.86; i++) { var k = (a - i) * 16 / w, b = h * k / 16, e = Math.abs(b - Math.round(b)) * 16 + i * 0.02; if (e < sai) { sai = e; tot = k; } } return tot;
}
Xem.prototype.veMat = function (san, ds, anh, w, h, s) {
  s = tyLe16(w, h, s); var c = document.createElement('canvas'); c.width = Math.round(w * s); c.height = Math.round(h * s); var x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
  ds.forEach(function (p, i) { V.lat(x, s, { x: 0, y: p.y || 0, w: w, h: p.h || h }, p.z.g, vuaCo(anh[i], p.z.g, s), p.z, !san, 2); }); return c;
};
// Lát lại bằng ảnh nét khi khách dừng tay: máy tính tự làm sau khi phòng đã mở, điện thoại chỉ làm khi khách phóng to
Xem.prototype.henNet = function () {
  var self = this; clearTimeout(this.hen2); if (this.dong || !this.cho2) return; if (!this.cho2[true] && !this.cho2[false]) { if (this.mo > 1.15) this.hen2 = setTimeout(function () { if (self.dong) return; if (self.ban) self.henNet(); else self.soi(); }, 220); return; } if (NHE && this.mo < 1.2 && !this.manh) return;
  this.hen2 = setTimeout(function () {
    if (self.dong) return; if (!self.san || self.hk || self.ban) return self.henNet(); var C = self.cho2, k = C[true] ? true : false, f = C[k]; if (!f) return; C[k] = null;
    f().catch(function () {}).then(function () { self.henNet(); });
  }, this.mo > 1.2 ? 250 : NHE ? 1500 : 900);
};
Xem.prototype.ve = function () {
  var self = this; if (this.cho || this.dong) return; this.cho = requestAnimationFrame(function () {
    self.cho = 0; if (!self.san) return; var gl = self.gl, cv = self.cv, mem = navigator.deviceMemory || 4;
    // Chất lượng hình 360° theo thiết bị: tăng mật độ điểm ảnh trên màn hình nét cao,
    // nhưng giới hạn máy ít RAM và giới hạn kích thước renderbuffer để tránh tràn bộ nhớ.
    // Đang xoay mà máy vẽ không kịp thì bớt điểm ảnh cho mượt, dừng tay là nét lại ngay. Màn hình thường (1 điểm) thì khi đứng yên vẽ dư 1,5 lần rồi thu lại cho mép mịn.
    var maxR = self.P.laNgoai ? (NHE ? (mem <= 2 ? 1.25 : 1.85) : (mem <= 4 ? 2.2 : 2.75)) : (NHE ? (mem <= 2 ? 1.25 : self.manh ? 2.25 : 1.75) : (mem <= 4 ? 2 : 2.5)), dp = window.devicePixelRatio || 1, r = self.dangDi ? Math.min(dp, maxR) * (self.tuXoay ? self.tyLeTu : self.tyLe) : Math.min(!NHE && mem > 4 && !self.chamMay ? Math.max(1.5, dp) : dp, maxR);
    var lim = self.maxVe, W = Math.round(cv.clientWidth * r), H = Math.round(cv.clientHeight * r), sc = Math.min(1, lim / Math.max(W, H)); W = Math.round(W * sc); H = Math.round(H * sc); if (!W || !H) return;
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } gl.viewport(0, 0, W, H);
    var tl = W / H; if (self.dauGoc) { self.dauGoc = 0; self.mo = Math.max(0.3, Math.min(Math.tan(Math.PI * 54 / 180) / tl, Math.tan(Math.PI * 43 / 180)) / Math.tan(Math.min((self.P.goc || GOC_RONG) / tl, 1.2))) * (self.P.phongTo || 1); } // phongTo: mở cảnh gần hơn mức rộng nhất, khách vẫn thu ra được
    if (KHOI(self.P) && !self.daKhung) { self.daKhung = 1; self.mo = Math.min(Math.tan(Math.PI * 54 / 180) / tl, Math.tan(Math.PI * 43 / 180)) / Math.min(RONG_KHOI / tl, 1.2); }
    if (self.P.khungNha && !self.daKhung) { // vừa mở là thấy trọn căn nhà: [mép trái, mép phải, chân nhà, đỉnh nhà] (rad nhìn từ chỗ đứng), màn ngang hay dọc đều vừa (Yến 28/12/2026)
      var kN = self.P.khungNha, giua = (kN[2] + kN[3]) / 2; self.daKhung = 1; self.yaw = (kN[0] + kN[1]) / 2; self.pit = giua;
      self.mo = Math.min(Math.tan(Math.PI * 54 / 180) / tl, Math.tan(Math.PI * 43 / 180)) / (1.08 * Math.max(Math.tan((kN[3] - kN[2]) / 2), Math.tan((kN[1] - kN[0]) / 2) / Math.cos(giua) / tl));
    }
    if (self.P.anhCao && !self.daKhung) { self.daKhung = 1; self.mo = Math.min(Math.tan(Math.PI * 54 / 180) / tl, Math.tan(Math.PI * 43 / 180)) / Math.max(self.P.anhCao, Math.min(1.05, 0.56 / tl)); } // mở đúng khung ảnh phối; màn dọc thì thấy đủ hai trụ cổng
    if (self.dauDoc) { self.dauDoc = 0; if (tl < 0.8) self.mo = 0.76; } // điện thoại cầm dọc: mở rộng góc nhìn cho thấy cả phòng (Yến 23/12/2026)
    var rong = Math.tan(Math.PI * 54 / 180) / self.mo, cao = Math.min(rong / tl, Math.tan(Math.PI * 43 / 180) / self.mo), e = self.hk || 0; if (ANH360(self.P) && self.P.phang !== 0) cao = Math.min(cao, KHOI(self.P) ? Math.min(RONG_KHOI / tl, 1.35) : Math.tan(Math.min((self.P.goc || GOC_RONG) / tl, 1.3))); self.k = cao; self.tl = tl; if (ANH360(self.P) && self.P.phang !== 0) self.giuKhung(cao); cao = cao + (Math.max(3, 3 / tl) - cao) * e; gl.uniform1f(self.U.hk, e);
    self.w = e ? 0 : self.phang(); var ng = nghieng(self.P, self.pit, e); gl.uniform4f(self.U.nhin, self.yaw, ng[0], cao, self.w); gl.uniform1f(self.U.sanPh, sanPhang(self.P)); gl.uniform4fv(self.U.khoi, (KHOI(self.P) || [0, 0]).concat(0).slice(0, 3).concat(ng[1])); if (KHOI(self.P)) { var kT = benKhoi(self.P, -1), kP = benKhoi(self.P, 1); gl.uniform4f(self.U.khoiB, kT.B, kT.f, kT.p, kT.L); gl.uniform4f(self.U.khoiC, kP.B, kP.f, kP.p, kP.L); gl.uniform2f(self.U.khoiN, kT.n, kT.k); } gl.uniform1f(self.U.ngoai, NANG_360.test(self.P.ma) ? 2 : ANH360(self.P) ? 1 : self.P.roVan ? 0.1 : 0); gl.uniform1f(self.U.gio, self.gioT || 0); gl.uniform1f(self.U.tl, tl); gl.clear(gl.COLOR_BUFFER_BIT); /* báo card điện thoại khỏi chép lại hình cũ */ gl.drawArrays(gl.TRIANGLES, 0, 3); if (self.sauVe && !self.chiGio) self.sauVe(); self.chiGio = 0;
  });
};
// Đo nhịp vẽ khi đang xoay: máy không kịp thì bớt điểm ảnh vừa đủ để mượt (không dưới 50%), nhanh lại thì tăng dần.
// Tay kéo cần mượt nên giữ khoảng 50 hình/giây trở lên; tự xoay chậm (tu) thì ưu tiên nét, 40 hình/giây là đủ
Xem.prototype.di = function (tu) {
  var self = this, t = performance.now(), k = tu ? 'tyLeTu' : 'tyLe', nguong = tu ? 25 : 20.5; if (!!tu !== !!this.tuXoay) { this.tuXoay = !!tu; this.nhip = 0; this.tDoi = t; }
  if (this.dangDi && this.tDi) { var dt = Math.min(200, t - this.tDi); this.nhip = this.nhip ? this.nhip * 0.85 + dt * 0.15 : dt;
    if (this.nhip > nguong && t - (this.tDoi || 0) > 300) {
      // bớt hai lần mà nhịp không khá hơn: máy bị khoá 30 hình/giây (tiết kiệm pin), không phải vẽ chậm. Trả lại độ nét, 10 giây sau mới xét lại
      if (this.haTu && this.haTu.k === k && this.haTu.n > 1 && this.nhip > this.haTu.nhip * 0.93) { this[k] = this.haTu.ty; this.haTu = null; this.chamMay = 0; this.tDoi = t + 1e4; this.nhip = 0; }
      else if (this[k] > 0.5) { if (!this.haTu || this.haTu.k !== k || this.nhip < this.haTu.nhip * 0.93) this.haTu = { k: k, n: 0, ty: this[k], nhip: this.nhip }; this.haTu.n++;
      this[k] = Math.max(0.5, this[k] * Math.max(0.7, Math.min(0.93, Math.sqrt(16.7 / this.nhip)))); this.tDoi = t; this.nhip = 0; if (this[k] < 0.8) this.chamMay = 1; } }
    else if (this.nhip && this.nhip < 18.5 && this[k] < 1 && t - (this.tDoi || 0) > 4000) { this[k] = Math.min(1, this[k] * 1.1); this.tDoi = t; } }
  this.dangDi = 1; this.tDi = t; clearTimeout(this.henDi); this.henDi = setTimeout(function () { self.dangDi = 0; self.tDi = 0; self.nhip = 0; self.ve(); if (!tu && self.tyLe !== TY_LE) { TY_LE = self.tyLe; try { localStorage.setItem('pg_tl360', TY_LE.toFixed(2)); } catch (e) {} } }, 160);
};
// Cây lá, mặt nước lay nhẹ khi khách đứng yên ngắm (24 hình/giây). Máy yếu, máy bật giảm chuyển động, tiết kiệm dữ liệu, hoặc trang đang ẩn thì đứng yên
Xem.prototype.batGio = function () {
  var self = this; if (this.coGio || !this.song || MANG_IT || (navigator.deviceMemory || 4) < 4 || matchMedia('(prefers-reduced-motion: reduce)').matches) return; this.coGio = 1;
  var truoc = 0, cham = 0, vong = function (t) {
    if (self.dong || !self.coGio) return; requestAnimationFrame(vong); if (document.hidden || self.hk || self.ban || t < (self.nghi || 0)) { truoc = t; return; }
    var dt = t - truoc; if (dt < 40) return; truoc = t; if (dt > 65 && dt < 1000) { if (++cham > 12) { self.coGio = 0; self.gioT = 0; self.chamMay = 1; self.ve(); return; } } else if (cham) cham -= 0.5;
    self.gioT = (self.gioT || 0.01) + Math.min(dt, 80) / 1000; if (!self.dangDi && !self.cho) { self.chiGio = 1; self.ve(); }
  }; requestAnimationFrame(vong);
};
// Ảnh 360° nhà mẫu: mép dưới, mép trên khung hình không vượt quá đỉnh cầu (vượt là nền gạch bị kéo thành sọc)
Xem.prototype.giuKhung = function (cao) { var K = Math.atan(cao), d = K - 1.3, t = 1.5 - K; this.pit = d > t ? (d + t) / 2 : Math.max(d, Math.min(t, this.pit));
  // Ảnh nhà mẫu: phía sau lưng máy là phần ảnh lấp bằng soi gương (đường gập chữ V, nhà bên kia đường bị nhân đôi; Yến báo 23/12/2026).
  // Không cho quay tới đường nối sau lưng: mép màn hình dừng trước đường nối, tự xoay thì quay ngược lại
  var hv = KHOI(this.P) ? Math.atan(cao * this.tl) : Math.max(this.tl * K, Math.atan(cao * this.tl)), lim = Math.max(0.3, Math.PI - hv - 0.08), y = Math.atan2(Math.sin(this.yaw), Math.cos(this.yaw));
  if (this.hk) return; if (y > lim) { y = lim; this.huong = -1; } else if (y < -lim) { y = -lim; this.huong = 1; } this.yaw = y;
};
// Ảnh khổ ngang đúng hướng đang nhìn (cho khung Zalo): điện thoại xem khổ đứng vẫn ra ảnh rộng, thấy cả nền lẫn tường
Xem.prototype.khung = function (W, H) {
  var gl = this.gl, cv = this.cv, w0 = cv.width, h0 = cv.height, tl = W / H, k = document.createElement('canvas'); k.width = cv.width = W; k.height = cv.height = H;
  gl.viewport(0, 0, W, H); gl.uniform1f(this.U.hk, 0); gl.uniform4f(this.U.nhin, this.yaw, nghieng(this.P, this.pit)[0], KHOI(this.P) ? Math.min(Math.tan(Math.PI * 54 / 180) / this.mo, RONG_KHOI) / tl : Math.tan(Math.PI * 54 / 180) / tl / Math.min(this.mo, this.P.anhCao ? 3 : 1.3), 0); gl.uniform1f(this.U.tl, tl); gl.uniform1f(this.U.gio, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
  k.getContext('2d').drawImage(cv, 0, 0); cv.width = w0; cv.height = h0; this.ve(); return k;
};
// Mức trải phẳng như ảnh (0..1): nhà dựng từ ảnh khi thu nhỏ hết cỡ trông như ảnh chụp cả cổng, nhà, sân; phóng to dần về nhìn phối cảnh
Xem.prototype.phang = function () { if (KHOI(this.P)) return 0; return ANH360(this.P) && this.P.phang !== 0 ? Math.max(0, Math.min(1, Math.max((0.9 - this.mo) / 0.4, (this.tl * Math.atan(this.k) - 0.9) / 0.5))) : 0; };
// Đổi chỗ đứng: khung phòng, hướng nhìn và góc mở lấy lại theo P mới
Xem.prototype.doiDiem = function () { var P = this.P, gl = this.gl; gl.uniform3fv(this.U.R, P.R); gl.uniform2f(this.U.tam, P.tam || P.R[0], P.tam || P.R[2]); gl.uniform3fv(this.U.cM, P.may); this.yaw = P.nhin[0]; this.pit = P.nhin[1]; this.mo = P.mo0 || 0.54; this.daKhung = 0; this.dauGoc = P.phang !== 0; };
Xem.prototype.gioi = function () { this.pit = Math.max(ANH360(this.P) ? -1.05 : -1.35, Math.min(1.2, this.pit)); this.mo = Math.max(ANH360(this.P) ? this.P.moNho || 0.3 : this.P.laNgoai ? 0.42 : this.P.moNho || 0.75, Math.min(3, this.mo)); this.ve(); if (this.cho2) this.henNet(); };
// Chiếu một điểm trong phòng (m) ra màn hình (0..1); null nếu ở sau lưng hoặc sát mép
Xem.prototype.chieu = function (p, het) {
  if (this.hk || !this.k) return null; var cy = Math.cos(this.yaw), sy = Math.sin(this.yaw), ng = nghieng(this.P, this.pit), cp = Math.cos(ng[0]), sp = Math.sin(ng[0]), c = this.P.may, d = [p[0] - c[0], p[1] - c[1], p[2] - c[2]]; if (KHOI(this.P) && p[1] > 0.02) d = tuAnh(d, this.P); // điểm trên nền sân đã là chỗ thật, không phải đổi
  if (this.w >= 0.5) { var K = Math.atan(this.k), dl = Math.atan2(d[0], -d[2]) - this.yaw; dl -= Math.round(dl / 2 / Math.PI) * 2 * Math.PI; var X0 = (dl / (this.tl * K) + 1) / 2, Y0 = (1 - (Math.atan2(d[1], Math.hypot(d[0], d[2])) - this.pit) / K) / 2; return !het && (X0 < 0.04 || X0 > 0.96 || Y0 < 0.12 || Y0 > 0.86) ? null : [X0, Y0]; }
  var tich = function (a) { return a[0] * d[0] + a[1] * d[1] + a[2] * d[2]; }, z = tich([sy * cp, sp, -cy * cp]); if (z <= 0.05) return null;
  var X = (tich([cy, 0, sy]) / z / (this.k * this.tl) + 1) / 2, Y = (1 - (tich([-sy * sp, cp, cy * sp]) / z - ng[1]) / this.k) / 2;
  return !het && (X < 0.04 || X > 0.96 || Y < 0.12 || Y > 0.86) ? null : [X, Y];
};
// Điểm này có bị đồ đạc che không (xem trên ảnh đồ đạc thu nhỏ), để nhãn mã luôn nằm trên mặt gạch
Xem.prototype.che = function (p) {
  if (!this.al) return false; var c = this.P.may, x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2], a; if (KHOI(this.P) && p[1] <= 0.02) { a = raAnh([x, y, z], this.P); x = a[0]; y = a[1]; z = a[2]; } var i = Math.floor((Math.atan2(x, -z) / 2 / Math.PI + 0.5) * 512) & 511, j = Math.min(255, Math.floor((0.5 - Math.atan2(y, Math.hypot(x, z)) / Math.PI) * 256));
  return this.al[(j * 512 + i) * 4 + 3] > 60;
};
// Điểm chạm (0..1): 'nen', null (trần) hoặc [độ cao trên tường]
// Hướng nhìn tại một điểm trên màn hình (0..1), trộn phối cảnh và trải phẳng y như MAU
Xem.prototype.huongTai = function (x, y) {
  var cy = Math.cos(this.yaw), sy = Math.sin(this.yaw), ng = nghieng(this.P, this.pit), cp = Math.cos(ng[0]), sp = Math.sin(ng[0]), a = (x * 2 - 1) * this.k * this.tl, b = (1 - y * 2) * this.k + ng[1];
  var f = [sy * cp, sp, -cy * cp], r = [cy, 0, sy], u = [-sy * sp, cp, cy * sp], d = f.map(function (v, i) { return v + r[i] * a + u[i] * b; }), n = Math.hypot(d[0], d[1], d[2]), K = Math.atan(this.k), lo = this.yaw + (x * 2 - 1) * this.tl * K, la = Math.max(-1.56, Math.min(1.56, this.pit + (1 - y * 2) * K)), w = this.w || 0, p = [Math.sin(lo) * Math.cos(la), Math.sin(la), -Math.cos(lo) * Math.cos(la)];
  if (KHOI(this.P)) return raAnh(d, this.P);
  return d.map(function (v, i) { return v / n * (1 - w) + p[i] * w; });
};
Xem.prototype.cham = function (x, y) {
  var c = this.P.may, d = this.huongTai(x, y), g = this.gap(d);
  return g.k === 1 ? (d[1] < 0 ? 'nen' : null) : [c[1] + d[1] * g.t];
};

// Tường chia 3 phần: gạch dưới cao 1,2 m, một hàng viền, gạch trên. Mặc định vẫn một mẫu cả tường, khách bấm nút mới chia.
var CHIA3 = true, TEN = { nen: 'Gạch nền', tuong: 'Gạch tường', vien: 'Viền', tren: 'Tường trên' }, nhoChia = {}, CAO_DUOI = 1200;
// Kiểu dải viền nhớ riêng từng phòng (máy khách)
var CUNG_TAM = { tam: 1, wc: 1, vs: 1 }; // dùng chung gạch phòng tắm: đổi qua lại ngay trong 360°, không qua app
var KIEU_P = { wc: 'nua', vs: 'nua', tam: 'nua', khach: 'giuatran', ngu: 'xen', bep: 'xen' }, LUU_DV = (function () { try { return JSON.parse(localStorage.getItem('dv360')) || {}; } catch (e) { return {}; } })();
function cfgP(p) { return LUU_DV[p] || (window.DaiVien ? DaiVien.mac({ kieu: KIEU_P[p] || 'nua', t: KIEU_P[p] === 'giuatran' ? -2 : -4 }) : null); }
function luuP(p, c) { if (!c) return; LUU_DV[p] = c; try { localStorage.setItem('dv360', JSON.stringify(LUU_DV)); } catch (e) {} }
var dang = null;
// o = { phong, B: { nen, tuong }, ds(vùng) -> [gạch], chon(vùng, gạch) -> {g, kieu, ngang, ron}, dong() }. Vùng: nen, tuong, và vien, tren khi chia 3
// Thứ tự tham quan sau khi vào nhà
var TOUR = ['khach', 'ngu', 'bep', 'tam'], NGOAI = null;
// Cánh cửa trong ảnh 360° từng phòng (theo tệp ảnh): [kinh độ, vĩ độ tâm cửa, nửa rộng, nửa cao] (rad). Chạm vào cửa là sang phòng kế (Yến 23/12/2026)
var CUA_PHONG = { 'khach-sangam360t': [2.67, -0.11, 0.2, 0.4], 'ngu-sangam360t': [2.61, -0.13, 0.21, 0.46], 'bep-sangam360v': [2.69, -0.16, 0.28, 0.62] };
// Tiến về phía trước (phóng to dần, quay về hướng cửa) trước khi mở cửa
function tienToi(x, yaw) {
  return new Promise(function (ok) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return ok();
    var m0 = x.mo, y0 = x.yaw, p0 = x.pit, t0 = performance.now(), T = 650;
    if (yaw != null) { var dy = ((yaw - y0) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI; yaw = y0 + dy; }
    (function b(t) { var k = Math.min(1, (t - t0) / T), e = k * k * (3 - 2 * k); x.mo = m0 * (1 + 0.9 * e); if (yaw != null) x.yaw = y0 + (yaw - y0) * e; x.pit = p0 * (1 - e); x.ve(); if (k < 1 && !x.dong) requestAnimationFrame(b); else ok(); })(t0);
  });
}
// Hai cánh cửa gỗ phủ màn hình: hiện lên, chờ phòng mới mở xong rồi mở ra hai bên
function cuaCss() {
  if (!document.getElementById('x-cua-css')) { var st = document.createElement('style'); st.id = 'x-cua-css'; st.textContent =
    '.x-cua{position:fixed;inset:0;z-index:230;perspective:1400px;pointer-events:none;opacity:0;transition:opacity .35s}.x-cua.hien{opacity:1}' +
    '.x-cua i{position:absolute;top:0;bottom:0;width:50%;background:linear-gradient(90deg,rgba(0,0,0,.25),transparent 12%,transparent 88%,rgba(0,0,0,.3)),repeating-linear-gradient(90deg,#6b4423 0 22px,#7a4f2a 22px 46px,#5f3c1f 46px 60px);box-shadow:inset 0 0 0 14px #4a2f17,inset 0 0 40px rgba(0,0,0,.5);transition:transform 1s cubic-bezier(.6,.05,.3,1)}' +
    '.x-cua i:first-child{left:0;transform-origin:left center}.x-cua i:nth-child(2){right:0;transform-origin:right center}' +
    '.x-cua i:first-child::after,.x-cua i:nth-child(2)::after{content:"";position:absolute;top:50%;width:10px;height:70px;margin-top:-35px;border-radius:6px;background:linear-gradient(#e9cf8f,#b48a3e);box-shadow:0 2px 6px rgba(0,0,0,.5)}' +
    '.x-cua i:first-child::after{right:28px}.x-cua i:nth-child(2)::after{left:28px}' +
    '.x-cua b{position:absolute;left:50%;top:64%;transform:translate(-50%,-50%);padding:10px 22px;border-radius:999px;background:rgba(10,11,12,.7);color:#F0D9A4;font:600 18px/1.2 inherit;white-space:nowrap;transition:opacity .3s}' +
    '.x-cua.mo i:first-child{transform:rotateY(-105deg)}.x-cua.mo i:nth-child(2){transform:rotateY(105deg)}.x-cua.mo b{opacity:0}' +
    '#x360 .x-vao{pointer-events:auto;display:flex;align-items:center;gap:6px;padding:9px 16px;border-radius:999px;border:1px solid #C8A46A;background:#C8A46A;color:#14161a;font:600 14px/1.2 inherit;cursor:pointer}#x360 .x-vao svg{width:18px;height:18px}#x360 .x-ra-o{border-color:#C8A46A}#x360 .x-vao:disabled{opacity:.6}';
    document.head.appendChild(st); }
}
function canhCua(ten) {
  cuaCss(); var c = document.createElement('div'); c.className = 'x-cua'; c.innerHTML = '<i></i><i></i><b>' + ten + '</b>'; document.body.appendChild(c);
  requestAnimationFrame(function () { c.classList.add('hien'); });
  return { mo: function () { if (c.classList.contains('mo')) return; c.classList.add('mo'); setTimeout(function () { c.style.opacity = 0; }, 800); setTimeout(function () { c.remove(); }, 1250); } };
}
var TEN_CACH = { sangam: 'Sang trọng ấm', heritage: 'Indochine Heritage', tancodien: 'Tân cổ điển', modern: 'Modern', scandinavian: 'Scandinavian', indochine: 'Indochine', luxury: 'Luxury', marblekim: 'Marble ánh kim' };
var MAU2 = {};
// Link gửi khách ở sân trước nhà: khách cũng bấm "Đi vào nhà" hoặc chạm cửa để vào phòng khách rồi đi tiếp các phòng, bấm "Mặt tiền" để quay ra (Yến 25/12/2026).
// Link không ghi gạch trong nhà nên dùng bộ gạch của mẫu Sang trọng ấm
var GACH_NHA = { nen: ['8080CATANIA003-FP-H+', 'thang', 0, 'cung'], tuong: ['60120STONE003-FP-H+', 'thang', 0, 'cung'] };
var NUT_APP = null;
function khachVaoNha(o) {
  var B = { nen: o.tim(GACH_NHA.nen), tuong: o.tim(GACH_NHA.tuong) }; if (!B.nen || !B.tuong) return;
  var qua = function (k) { return function (xong) { mo(Object.assign({ chuyen: 1, xong: xong }, k)); if (NUT_APP && dang) document.querySelector('#x360 .x-tab').appendChild(NUT_APP); }; }; // nút mở app ở góc dưới: mang theo sang cảnh mới
  o.gachNha = function () { return { cach: 'sangam', gach: [B.nen.g, B.tuong.g] }; };
  o.vaoNha = function (xong) { qua({ phong: 'khach', cach: 'sangam', tenCach: 'Sang trọng ấm', B: B, chiXem: true, tuXoay: o.tuXoay, logo: o.logo, tour: 1, ds: function (v) { return [(v === 'nen' ? B.nen : B.tuong).g]; }, chon: function () { return null; },
    raNgoai: function (xong2) { qua(Object.assign({}, o, { chuyen: 1, xong: xong2 }))(xong2); } })(xong); };
}
function mo(o) {
  var SAN = !!SAN_360[o.phong], rieng = CACH_360.indexOf(o.cach) >= 0, P = PHONG_360[o.phong] || SAN_360[o.phong]; if (!P || dang) return; P = Object.assign({ ma: maPhong(o.phong, o.cach), laNgoai: SAN }, P);
  if (SAN && o.chiXem && o.tim && !o.vaoNha) khachVaoNha(o);
  var trong = TRONG && !!CO_TRONG[o.phong]; if (trong) P.guong = null; if (o.nhin) P.nhin = o.nhin; else if (o.chiXem && !trong && o.phong === 'khach') { var doc = innerWidth < innerHeight * 0.8; if (o.cach === 'sangam') P.nhin = [doc ? 0.85 : 0.6, -0.13]; else if (doc && o.cach === 'marblekim') P.nhin = [-0.8, -0.1]; } // link khách: mở ra thấy ngay hoàng hôn soi xuống nền gạch
  var d = El('<div id="x360" role="dialog" aria-modal="true" aria-label="Xem ' + P.ten + ' 360 độ"><div class="x-hinh"><canvas tabindex="0" aria-label="Kéo để nhìn quanh phòng"></canvas><div class="x-nhans"></div><div class="x-ranh" hidden><svg preserveAspectRatio="none"><path/></svg><button role="slider" aria-label="Kéo đường ranh lên xuống để chia tường 2 mã"><i aria-hidden="true"></i><span></span></button></div><div class="x-phong" role="group" aria-label="' + (SAN ? 'Chuyển cảnh' : 'Chuyển phòng') + '">' + Object.keys(SAN ? SAN_360 : PHONG_360).filter(function (p) { if (!SAN && (P.rieng || PHONG_360[p].rieng)) return false; return !SAN || !P.nha && !SAN_360[p].nha; }).map(function (p) { return '<button data-p="' + p + '" aria-pressed="' + (p === o.phong) + '" style="background-image:url(' + (SAN ? 'phong-cach/ngoai-' + p + '.webp' : p === 'wc' || p === 'vs' ? 'phong-360/' + p + '-nho.webp' : 'phong-cach/' + (rieng ? o.cach : 'sangam') + '-' + p + '.webp') + ')"><span>' + (SAN ? SAN_360 : PHONG_360)[p].ten.replace(/^Nhà vệ sinh /, 'WC ').replace(/^Phòng /, '<em>Phòng </em>') + '</span></button>'; }).join('') + '</div>' +
    '<div class="x-tren">' + (o.chiXem ? '' : '<button class="x-dong" aria-label="Đóng xem 360 độ">' + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>') + (o.logo ? '<img class="x-logo" src="' + o.logo + '" alt="Phối Gạch">' : '') + '<b>' + P.ten + ' 360°<small>' + (SAN ? (P.phu || (o.phong === 'pho' ? 'Vỉa hè và tường mặt tiền' : 'Nền sân và tường mặt tiền')) : trong ? 'Phòng trống, chỉ xem gạch' : P.rieng ? o.tenCach || 'Dự án riêng' : 'Nội thất ' + (rieng && o.tenCach || 'Sang trọng ấm')) + '</small></b>' + (CO_TRONG[o.phong] ? '<button class="x-trong" aria-pressed="' + trong + '">' + (trong ? 'Hiện nội thất' : 'Bỏ nội thất') + '</button>' : '') + (o.guiLink ? '<button class="x-link" aria-label="Gửi link xem 360 độ cho khách"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4L12 5.6"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4L12 18.4"/></svg>Gửi link 360°</button>' : '') + (o.luu ? '<button class="x-luu" aria-label="Lưu mẫu đang phối" title="Lưu mẫu đang phối"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg><span>Lưu</span></button>' : '') + (window.DeviceOrientationEvent && matchMedia('(pointer: coarse)').matches ? '<button class="x-nghieng" aria-pressed="false" aria-label="Nghiêng điện thoại để nhìn quanh"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="3" width="10" height="18" rx="2"/><path d="M3 9c-1 2-1 4 0 6M21 9c1 2 1 4 0 6"/></svg>Nghiêng máy</button>' : '') + '</div><p class="x-tin" role="status">Đang mở phòng…</p></div>' +
    '<div class="x-duoi"><div class="x-tab"><div role="tablist" class="x-vung"></div><button class="x-chia" aria-pressed="false" hidden>Dải viền</button><button class="x-chia x-hai" aria-pressed="false" hidden>Ốp 2 mã</button><button class="x-chia x-lat" aria-pressed="false" hidden></button><label class="x-tim"><span class="an-chu">Tìm mã gạch</span><input type="search" placeholder="Tìm mã gạch" autocomplete="off"></label></div><div class="x-ds"></div></div></div>');
  var cv = d.querySelector('canvas'), tin = d.querySelector('.x-tin'), ds = d.querySelector('.x-ds'), tim = d.querySelector('input'), v = 'nen', hien = 24, x, B = { nen: o.B.nen, tuong: o.B.tuong }, chia = SAN || P.rieng ? null : o.chia3 ? (nhoChia[o.phong] = o.chia3) : CHIA3 && !o.chiXem && (nhoChia[o.phong] = nhoChia[o.phong] || { bat: false }), nutChia = d.querySelector('.x-chia'), cu = document.activeElement;
  if (SAN && P.them && o.gachV) Object.keys(P.them).forEach(function (k) { var g = o.gachV(k); if (g) B[k] = { g: g }; });
  var bao = function (t, lau) { tin.textContent = t || ''; tin.hidden = !t; clearTimeout(tin.hen); if (t && lau) tin.hen = setTimeout(function () { tin.hidden = true; }, lau); };
  var ba = function () { return !!(chia && chia.bat); }, dv = function () { return ba() && !!window.DaiVien && !!chia.cfg && chia.cfg.kieu !== 'chia3'; }, vungs = function () { return SAN ? (P.chiNen ? ['nen'] : ['nen', 'tuong']).concat(o.gachV && P.them ? Object.keys(P.them).filter(function (k) { return B[k]; }) : []) : ba() ? (dv() ? ['nen', 'tuong', 'vien'] : ['nen', 'tuong', 'vien', 'tren']) : window.DaiVien && chia && !o.chiXem ? ['nen', 'tuong', 'vien'] : ['nen', 'tuong']; }, KHONG = { g: { ma: 'Không dải viền', anh: [''] } }, bk = function (k) { return k === 'vien' && !ba() ? KHONG : B[k]; };
  // Tên vùng trên nhãn và thẻ: có dải viền thì tường là gạch chính, viền là gạch dải
  var tenV = function (k) { if (SAN && P.them && P.them[k]) return P.them[k]; if (SAN) return k === 'nen' ? (o.phong === 'pho' ? 'Vỉa hè' : 'Nền sân') : P.tenT || 'Mặt tiền'; return k === 'tuong' && ba() ? (dv() ? 'Gạch tường chính' : 'Tường dưới') : k === 'vien' && (dv() || !ba()) ? 'Gạch dải viền' : TEN[k]; };
  // Ốp 2 mã: dải kiểu "Tự do" chỉ có hàng gạch dưới, không dải mỏng; kéo đường ranh là đổi số hàng (luôn tròn viên, thợ khỏi cắt)
  var hai = function () { return dv() && chia.cfg.kieu === 'tudo' && chia.cfg.n > 0 && !chia.cfg.k && !chia.cfg.tran; }, tenV0 = tenV, nutHai = d.querySelector('.x-hai'), nutLat = d.querySelector('.x-lat'), moLat = false;
  tenV = function (k) { return hai() && k === 'tuong' ? 'Tường trên' : hai() && k === 'vien' ? 'Tường dưới' : tenV0(k); };
  if (chia && window.DaiVien && !o.chiXem) nutHai.hidden = false;
  var caoV = function () { return Math.min(B.vien.g.rong, B.vien.g.dai); }, toiDa = function () { return Math.max(1, Math.min(20, Math.ceil((P.R[1] * 1000 - 5) / caoV()) - 1)); };
  if (chia) { nutChia.hidden = !!o.chiXem; if (chia.vien) { B.vien = chia.vien; B.tren = chia.tren; } }
  if (o.chiXem) { d.classList.add('chi-xem'); d.querySelector('.x-tim').style.display = 'none'; d.querySelector('.x-ds').style.display = 'none'; }
  // Nhãn mã gạch gắn trên nền và tường (như phần mềm 3D): mỗi vùng hiện một nhãn ở chỗ gần giữa màn hình nhất, bấm vào để đổi gạch vùng đó
  var nhans = d.querySelector('.x-nhans'), anNhan = false;
  // Mặt phối từ hai mã trở lên: nhãn hiện thêm từng mã kèm tên vùng, vùng nào đã có nhãn riêng thì thôi
  var kemNhan = function (k) { if (!SAN || !o.nhanV || k !== 'nen' && k !== 'tuong') return ''; var rieng = vungs().filter(function (q) { return q !== k; }).map(function (q) { return B[q].g.ma; }), co = []; return o.nhanV(k, P).filter(function (r) { if (rieng.indexOf(r[1]) >= 0 || co.indexOf(r[1]) >= 0) return false; co.push(r[1]); return true; }).slice(0, 3).map(function (r) { return '<small>' + r[0] + ': <b>' + r[1] + '</b></small>'; }).join(''); };
  var veNhan = function () {
    nhans.innerHTML = vungs().filter(function (k) { return k !== 'vien' || ba(); }).map(function (k) { return '<button class="x-nhan" data-v="' + k + '" hidden aria-label="' + tenV(k) + ' ' + B[k].g.ma + (o.chiXem ? '' : ', bấm để đổi') + '"><i aria-hidden="true"></i><span>' + B[k].g.ma + kemNhan(k) + '</span></button>'; }).join('');
    datNhan();
  };
  var diemNhan = function (k) {
    var R = P.R, c = P.may, cao = k === 'nen' ? 0 : k === 'tren' ? Math.min(R[1] - 0.35, 2.2) : k === 'vien' ? (dv() ? (function (L) { return L.length ? (L[0].b + L[0].h / 2) / 1000 : 1.2; })(DaiVien.hang(chia.cfg, R[1] * 1000, DaiVien.caoHang(B.tuong), B.vien.g)) : CAO_DUOI / 1000 + (B.vien.ngang ? B.vien.g.rong : B.vien.g.dai) / 2000) : ba() ? (hai() ? (chia.cfg.n * caoV() / 1000 + R[1]) / 2 : dv() ? 1.9 : 0.65) : 1.55;
    var l = [], i, them = function (p) { if (!x.che(p)) l.push(p); };
    // Cảnh dựng đủ mặt phụ: nhãn nằm ngay trên mặt đang ốp mã đó (bậc, thành bậc, tường)
    if (P.nha && !P.muot && P.them && k !== 'nen' && k !== 'dam') {
      // Nhà ghép từ ảnh: mặt phụ nằm trên trụ quanh chỗ đứng (trục 3); dải viền trên tường (P.dai) thì lấy đúng độ cao của dải
      (P.mat || []).forEach(function (e) { if (e[0] !== k || e[1] === 5) return; [0.5, 0.25, 0.75, 0.1, 0.9].forEach(function (u) { var a = e[3] + (e[4] - e[3]) * u, b = Math.max(0.05, (Math.max(0, e[5]) + Math.min(e[6], 3)) / 2), g = a / e[2]; them(e[1] === 0 ? [e[2], b, a] : e[1] === 1 ? [a, e[2], b] : e[1] === 2 ? [a, b, e[2]] : e[1] >= 4 && e[1] < 5 ? (function (o) { return [c[0] + e[2] * Math.sin(o) + a * Math.cos(o), b, c[2] - e[2] * Math.cos(o) + a * Math.sin(o)]; })((e[1] - 4) * 7) : [c[0] + e[2] * Math.sin(g), b, c[2] - e[2] * Math.cos(g)]); }); });
      (P.dai || []).forEach(function (q) { if (q[0] === k) cao = (q[1] + q[2]) / 2; else if (k === 'tuong') cao = Math.max(cao, q[2] + 0.4); }); if (l.length || k !== 'tuong' && !(P.dai || []).some(function (q) { return q[0] === k; })) return l;
    }
    if (P.muot && P.mat && k !== 'nen' && k !== 'dam') { P.mat.forEach(function (e) { if (e[0] !== k) return; [0.5, 0.25, 0.75, 0.1, 0.9].forEach(function (u) { var a = e[3] + (e[4] - e[3]) * u, b = (e[5] + e[6]) / 2; them(e[1] === 0 ? [e[2], b, a] : e[1] === 1 ? [a, e[2], b] : [a, b, e[2]]); }); }); return l; }
    if (k === 'dam') k = 'nen';
    // nhãn gạch sân không đặt lên bậc tam cấp: trong khoảng có bậc thì chỉ lấy chỗ trước cổ bậc đầu tiên
    var bacT = (P.mat || []).filter(function (e) { return e[1] === 3.5; }).sort(function (e, f) { return e[2] - f[2]; })[0];
    if (k === 'nen') { for (i = 0; i < 16; i++) (P.muot ? [2, 2.7, 3.6, 4.6, 5.8, 7] : [0.9, 1.4, 2, 2.7].concat(bacT ? [bacT[2] - 0.08] : [])).forEach(function (r) { var gb = Math.atan2(Math.cos(i * Math.PI / 8), -Math.sin(i * Math.PI / 8)); if (bacT && r > bacT[2] - 0.05 && gb > bacT[3] / bacT[2] && gb < bacT[4] / bacT[2]) return; them([Math.max(0.3, Math.min(R[0] - 0.3, c[0] + Math.cos(i * Math.PI / 8) * r)), 0, Math.max(0.3, Math.min(R[2] - 0.3, c[2] + Math.sin(i * Math.PI / 8) * r))]); }); return l; }
    if (P.vach) P.vach.forEach(function (q) { for (i = 1; i < 6; i++) { var p = [0, cao, 0], s = c[q[0]] > q[1] ? 0.02 : -0.02; p[q[0]] = q[1] + s; p[2 - q[0]] = q[2] + (q[3] - q[2]) * i / 6; them(p); } });
    for (i = 1; i < 10; i++) { var u = i / 10; them([0.02, cao, R[2] * u]); them([R[0] - 0.02, cao, R[2] * u]); them([R[0] * u, cao, 0.02]); them([R[0] * u, cao, R[2] - 0.02]); } return l;
  };
  // Đường ranh trên tường + nút kéo
  var ranh = d.querySelector('.x-ranh'), nutR = ranh.querySelector('button'), keoN = 0, choR = false;
  var datRanh = function () {
    var on = x && x.san && !o.chiXem && !x.hk && hai(); if (!on) { ranh.hidden = true; return; } ranh.hidden = false;
    var W = ranh.clientWidth, Hh = ranh.clientHeight, n = keoN || chia.cfg.n, cao = n * caoV() / 1000, R = P.R, D = '', tot = null, kc = 9, noi = false;
    [[0, 0, 1, 0], [1, 0, 1, 1], [1, 1, 0, 1], [0, 1, 0, 0]].forEach(function (t) { noi = false; for (var i = 0; i <= 48; i++) {
      var u = i / 48, p = [Math.max(0.01, Math.min(R[0] - 0.01, R[0] * (t[0] + (t[2] - t[0]) * u))), cao, Math.max(0.01, Math.min(R[2] - 0.01, R[2] * (t[1] + (t[3] - t[1]) * u)))], q = x.che(p) ? null : x.chieu(p, true);
      if (!q || Math.abs(q[0] - 0.5) > 2 || Math.abs(q[1] - 0.5) > 2) { noi = false; continue; }
      D += (noi ? 'L' : 'M') + (q[0] * W).toFixed(1) + ' ' + (q[1] * Hh).toFixed(1); noi = true;
      if (q[0] > 0.08 && q[0] < 0.92 && q[1] > 0.1 && q[1] < 0.94) { var e = Math.abs(q[0] - (keoN ? nutR.neo : 0.62)); if (e < kc) { kc = e; tot = q; } }
    } });
    ranh.firstChild.setAttribute('viewBox', '0 0 ' + W + ' ' + Hh); ranh.querySelector('path').setAttribute('d', D);
    if (tot) { nutR.style.left = (tot[0] * W).toFixed(1) + 'px'; nutR.style.top = (tot[1] * Hh).toFixed(1) + 'px'; if (!keoN) nutR.neo = tot[0]; } nutR.cho = tot || [9, 9]; nutR.hidden = !tot;
    nutR.setAttribute('aria-valuemin', 1); nutR.setAttribute('aria-valuemax', toiDa()); nutR.setAttribute('aria-valuenow', n); nutR.setAttribute('aria-valuetext', n + ' hàng');
    nutR.lastChild.textContent = cao.toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' m · ' + n + ' hàng';
  };
  var datHang = function (n) { n = Math.max(1, Math.min(toiDa(), n)); if (n === chia.cfg.n) return datRanh(); chia.cfg = DaiVien.mac(Object.assign({}, chia.cfg, { n: n })); luuP(o.phong, chia.cfg); veNhan(); lam('tường', latTuong()); o.daiVien && o.daiVien(chia); };
  nutR.onpointerdown = function (e) { e.preventDefault(); e.stopPropagation(); dungXoay(); nutR.setPointerCapture(e.pointerId); keoN = chia.cfg.n; ranh.classList.add('keo'); nutR.focus({ preventScroll: true }); };
  nutR.onpointermove = function (e) {
    if (!keoN) return; var r = cv.getBoundingClientRect(), w = x.cham(nutR.neo, (e.clientY - r.top) / r.height);
    var n = w === 'nen' ? 1 : !w ? toiDa() : Math.max(1, Math.min(toiDa(), Math.round(w[0] * 1000 / caoV()))); if (n !== keoN) { keoN = n; datRanh(); }
  };
  nutR.onpointerup = nutR.onpointercancel = function (e) { if (!keoN) return; var n = keoN; keoN = 0; ranh.classList.remove('keo'); if (e.type === 'pointerup') datHang(n); else datRanh(); };
  nutR.onkeydown = function (e) { var m = { ArrowUp: 1, ArrowDown: -1 }[e.key]; if (!m) return; e.preventDefault(); datHang(chia.cfg.n + m); };
  nutHai.onclick = function () {
    if (!x || !x.san) return bao('Đợi một chút, phòng đang mở…', 2000);
    moLat = false;
    if (hai()) { chia.bat = false; v = 'tuong'; hien = 24; veTab(); veDs(); lam('tường', latTuong()); o.daiVien && o.daiVien(null); return; }
    if (!B.vien || B.vien.g.ma === B.tuong.g.ma) { // mã dưới gợi ý: cùng dòng, cùng khổ, màu trầm, đậm nhạt khác vừa đủ với mã trên
      var gc = B.tuong.g, sg = function (g) { return g.rgb ? 0.21 * g.rgb[0] + 0.72 * g.rgb[1] + 0.07 * g.rgb[2] : 0; }, dg = function (g) { return g.ma.replace(/\d+[^A-Z]*$/, ''); };
      var l = o.ds('tuong').filter(function (g) { return g.ma !== gc.ma && !g.chuaAnh; }).map(function (g) { return { g: g, d: (dg(g) === dg(gc) ? 0 : 200) + (g.rong === gc.rong && g.dai === gc.dai ? 0 : 150) + Math.abs(Math.abs(sg(g) - sg(gc)) - 60) + (g.rgb ? Math.max.apply(null, g.rgb) - Math.min.apply(null, g.rgb) : 0) }; }).sort(function (a, b) { return a.d - b.d; });
      if (!l.length) return; B.vien = o.chon('vien', l[0].g, 1);
    }
    if (!B.tren) B.tren = B.tuong; chia.bat = true; chia.vien = B.vien; chia.tren = B.tren; chia.cfg = DaiVien.mac({ kieu: 'tudo', t: 100, n: 1, k: 0, tran: 0 });
    chia.cfg.n = Math.max(1, Math.min(toiDa(), Math.round(1200 / caoV()))); luuP(o.phong, chia.cfg);
    v = 'vien'; hien = 24; veTab(); veDs(); ds.scrollLeft = 0; lam('tường', latTuong()); o.daiVien && o.daiVien(chia); bao('Kéo nút tròn lên xuống để dời đường ranh. Chọn mã cho phần tường dưới ở bên dưới.', 5000);
  };
  // Kiểu lát bằng hình: bấm nút thì hàng dưới hiện các kiểu lát của gạch đang chọn, bấm lại để về danh sách mã
  nutLat.onclick = function () { if (nutLat.hidden) return; moLat = !moLat; veTab(); veDs(); ds.scrollLeft = 0; };
  var datNhan = function () {
    if (!x) return; datRanh(); var W = nhans.clientWidth, H = nhans.clientHeight, da = [];
    // hai nhãn không đè lên nhau: chỗ nào vướng nhãn đã đặt thì lấy chỗ khác, hết chỗ thì xếp xuống dưới (Yến 26/12/2026)
    // Nhà ghép từ ảnh: nhãn bậc, tường ít chỗ nên đặt trước, nhãn nền sân rộng chỗ thì đặt sau
    var thuTu = [].slice.call(nhans.children); if (P.nha && !P.muot) thuTu.sort(function (a, b) { return (a.dataset.v === 'nen') - (b.dataset.v === 'nen'); });
    thuTu.forEach(function (n) {
      var w = n.offsetWidth || n.rongN || 150, cao = n.offsetHeight || n.caoN || 32, tot = null, kc = 99, neo = '';
      var vuong = function (l, t) { return da.some(function (z) { return l < z[0] + z[2] + 4 && z[0] < l + w + 4 && Math.abs(t - z[1]) < (cao + z[3]) / 2 + 3; }); };
      if (!anNhan && x.san) diemNhan(n.dataset.v).forEach(function (p) {
        var q = x.chieu(p); if (!q || hai() && !ranh.hidden && Math.abs(q[0] - nutR.cho[0]) * W < 190 && Math.abs(q[1] - nutR.cho[1]) * H < 46) return;
        var l = Math.max(26, Math.min(W - w + 14, q[0] * W)), e = Math.hypot(q[0] - 0.5, q[1] - 0.5) - (n.neo === String(p) ? 0.12 : 0) + (vuong(l, q[1] * H) ? 9 : 0); if (e < kc) { kc = e; tot = [l, q[1] * H]; neo = String(p); }
      });
      n.neo = neo; n.hidden = !tot; if (!tot) return;
      if (n.offsetWidth) { n.rongN = w = n.offsetWidth; n.caoN = cao = n.offsetHeight; tot[0] = Math.max(26, Math.min(W - w + 14, tot[0])); }
      var i = 0, y0 = tot[1]; while (vuong(tot[0], tot[1]) && i < (P.muot ? 2 : 5)) { i++; tot[1] = P.muot ? y0 + (i & 1 ? -1 : 1) * (cao + 5) : tot[1] + cao + 4; } if (vuong(tot[0], tot[1])) { n.hidden = true; return; }
      n.style.left = tot[0].toFixed(1) + 'px'; n.style.top = (tot[1] / H * 100).toFixed(2) + '%'; da.push([tot[0], tot[1], w, cao]);
    });
  };
  nhans.onclick = function (e) { var b = e.target.closest('.x-nhan'); if (!b || o.chiXem) return; dungXoay(); v = b.dataset.v; hien = 24; veTab(); veDs(); ds.scrollLeft = 0; bao('Chọn mã mới bên dưới để thay ' + tenV(v).toLowerCase() + '.', 2500); };
  var veTab = function () {
    nutChia.setAttribute('aria-pressed', ba() && !hai()); nutHai.setAttribute('aria-pressed', hai());
    var zl = bk(v), coLat = !SAN && !o.chiXem && o.kieuLat && window.KieuLat && v !== 'vien' && o.kieuLat(v, zl).length > 1; nutLat.hidden = !coLat; if (!coLat) moLat = false;
    else { nutLat.innerHTML = KieuLat.hinh(zl.g, zl.kieu, zl.ngang) + '<span>Kiểu lát</span>'; nutLat.setAttribute('aria-pressed', moLat); }
    veMau(); veNhan(); d.querySelector('.x-vung').innerHTML = vungs().map(function (k) { var z = bk(k); return '<button role="tab" data-v="' + k + '" aria-selected="' + (k === v) + '"><i style="background-image:url(' + V.anhNho(z.g) + ')"></i><span><small>' + tenV(k) + '</small>' + z.g.ma + '</span></button>'; }).join('');
  };
  var latTuong = function () {
    if (!ba()) return x.lat(false, [{ z: B.tuong }]);
    if (dv()) return x.lat(false, DaiVien.lop360(chia.cfg, P.R[1] * 1000, B.tuong, B.vien));
    var H = P.R[1] * 1000, z = B.vien, cv = z.ngang ? z.g.rong : z.g.dai, y = H - CAO_DUOI - cv; return x.lat(false, [{ z: B.tuong, y: H - CAO_DUOI, h: CAO_DUOI }, { z: z, y: y, h: cv }, { z: B.tren, y: 0, h: y }]);
  }, latVung = function (k) { return P.chiNen && o.ve360 ? x.latVe('nen', o.ve360, B.nen) : P.nha && o.ve360 ? k === 'dam' || k === 'tam' ? x.latVe('nen', o.ve360, B.nen) : P.them && P.them[k] ? x.latVe((P.dai || []).some(function (q) { return q[0] === k; }) ? 'tuong' : 'phu', o.ve360, B.tuong) : Promise.all([x.latVe(k === 'nen' ? 'nen' : 'tuong', o.ve360, B[k]), x.latVe('phu', o.ve360)]) : k === 'nen' ? x.lat(true, [{ z: B.nen }]) : latTuong(); };
  // Nhà mẫu: lát nền, tường, mặt phụ một lượt; bản nhẹ trước cho hiện ngay
  var latNha = function () { x.nhanh = 1; var v = P.nha && o.ve360 ? Promise.all([x.latVe('nen', o.ve360, B.nen), x.latVe('tuong', o.ve360, B.tuong), x.latVe('phu', o.ve360)]) : Promise.all([latVung('nen'), latTuong()]); x.nhanh = 0; return v; };
  var lam = function (ma, viec) { var hen = setTimeout(function () { bao('Đang lát ' + ma + '…'); }, 400); viec.then(function () { clearTimeout(hen); bao(''); }, function (er) { clearTimeout(hen); bao(er.message, 4000); }); };
  nutChia.onclick = function () {
    if (!x || !x.san) return bao('Đợi một chút, phòng đang mở…', 2000);
    // Dải viền: mở bảng chọn kiểu, gạch dải, kích thước phòng và tính gạch
    if (window.DaiVien) return DaiVien.mo({ chinh: B.tuong, nen: B.nen, dam: ba() && B.vien ? B.vien.g : null, cfg: chia.cfg || cfgP(o.phong), kt: chia.kt || { D: P.R[0], R: P.R[2], C: P.R[1], cua: 1.6 }, ds: o.ds('tuong'), co3: true, hao: o.hao, tien: o.tien,
      ap: function (cfg, g, kt) { luuP(o.phong, cfg); B.vien = o.chon('vien', g) || { g: g, kieu: 'thang', ngang: true, ron: 'cung' }; if (!B.tren) B.tren = B.tuong; chia.bat = true; chia.cfg = cfg; chia.kt = kt; chia.vien = B.vien; chia.tren = B.tren; v = 'vien'; hien = 24; veTab(); veDs(); ds.scrollLeft = 0; lam('tường', latTuong()); o.daiVien && o.daiVien(chia); },
      tat: ba() ? function () { chia.bat = false; v = 'tuong'; hien = 24; veTab(); veDs(); lam('tường', latTuong()); o.daiVien && o.daiVien(null); } : null });
    if (!B.vien) { B.vien = o.chon('vien', o.ds('vien')[0]); B.tren = B.tuong; }
    chia.bat = !chia.bat; chia.vien = B.vien; chia.tren = B.tren; v = ba() ? 'vien' : 'tuong'; hien = 24; veTab(); veDs(); ds.scrollLeft = 0; lam('tường', latTuong());
  };
  // Gạch dải chọn trong các mã gạch tường (không phải mã viền trang trí)
  var dsV = function () { return o.ds(v === 'vien' && (dv() || !ba()) ? 'tuong' : v); };
  var veDs = function () {
    if (moLat) { var z0 = bk(v); ds.innerHTML = o.kieuLat(v, z0).map(function (c) { return '<button class="x-kl" data-lat="' + c.kieu + '|' + (c.ngang ? 1 : 0) + '" aria-pressed="' + KieuLat.dang(z0, c) + '">' + KieuLat.hinh(z0.g, c.kieu, c.ngang) + '<span>' + c.ten + (c.phu ? '<br>' + c.phu : '') + '</span></button>'; }).join(''); return; }
    var k = tim.value.trim().toUpperCase().replace(/[\s.\-]/g, ''), cm = bk(v).g.ma, gn = o.gan ? o.gan() : [], hg = function (g) { var i = gn.indexOf(g.ma); return g.ma === cm ? -1 : i < 0 || i > 11 ? 99 : i; }, l = dsV().sort(function (a, b) { return hg(a) - hg(b); }).filter(function (g) { return !k || g.ma.replace(/[.\-]/g, '').indexOf(k) >= 0; });
    ds.innerHTML = (v === 'vien' && window.DaiVien && !hai() ? '<button data-khong="1" aria-pressed="' + !ba() + '" class="x-khong"><span>Không<br>dải viền</span></button>' + DaiVien.KIEU.map(function (k) { var on = ba() && !hai() && chia.cfg && chia.cfg.kieu === k[0]; return '<button data-kieu="' + k[0] + '" aria-pressed="' + !!on + '" class="x-khong" title="' + k[2] + '"><span>' + k[1].replace(' + ', '<br>+ ') + '</span></button>'; }).join('') : '') + l.slice(0, hien).map(function (g) { return '<button data-ma="' + g.ma + '" aria-pressed="' + (g.ma === cm) + '"><img src="' + V.anhNho(g) + '" onerror="this.onerror=null;this.src=\'' + g.anh[0] + '\'" alt="" loading="lazy"><span>' + g.ma.replace(/^(\d+)(.*)$/, '$1<br>$2') + '</span></button>'; }).join('') + (l.length > hien ? '<button class="x-them">Xem thêm</button>' : '') || '<p>Không có mã nào khớp.</p>';
  };
  var dongLai = function (chuyen) { if (!dang) return; dang = null; xoay = 0; NUT_APP = d.querySelector('.x-mo-app') || NUT_APP; if (ngh) removeEventListener('deviceorientation', theoMay); x && (x.dong = 1); removeEventListener('keydown', phim, true); removeEventListener('resize', co); if (x) { var mat = x.gl.getExtension('WEBGL_lose_context'); mat && mat.loseContext(); } d.remove(); document.documentElement.classList.remove('dang-360'); if (chuyen !== true) { cu && cu.focus && cu.focus(); o.dong && o.dong(); } };
  var co = function () { x && x.ve(); };
  var phim = function (e) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return dongLai(); }
    if (e.key === 'Tab') { var f = [].filter.call(d.querySelectorAll('button,input,canvas'), function (n) { return n.offsetParent; }), i = f.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1 || i < 0) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } return; }
    dungXoay(); if (e.target !== cv || !x) return; var m = { ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, 0.08], ArrowDown: [0, -0.08] }[e.key];
    if (m) dat(m[0], m[1], 0, 0.1); else if (e.key === '+' || e.key === '=') dat(0, 0, 0.12, 0.1); else if (e.key === '-') dat(0, 0, -0.12, 0.1); else return; e.preventDefault();
  };
  document.body.appendChild(d); document.documentElement.classList.add('dang-360'); dang = { dong: dongLai }; addEventListener('keydown', phim, true); addEventListener('resize', co);
  if (o.chiXem) gheNhac(d); else d.querySelector('.x-dong').onclick = dongLai;
  // Hình đang xem giữ trên màn hình, mờ dần khi hình mới đã mở xong
  var phuMo = function () {
    var phu = document.createElement('canvas'), r = cv.getBoundingClientRect(); phu.className = 'x-phu'; phu.width = cv.width; phu.height = cv.height;
    phu.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px'; if (x && x.san) x.ve(), phu.getContext('2d').drawImage(cv, 0, 0); document.body.appendChild(phu);
    var xong = function () { phu.style.opacity = 0; setTimeout(function () { phu.remove(); }, 500); }; setTimeout(xong, 12000); dongLai(true); return xong;
  };
  // Chụp hình đang xem đè lên khung 360°, để đổi cảnh bên dưới mà khách không thấy màn đen
  var chupHinh = function () { var r = cv.getBoundingClientRect(), phu = document.createElement('canvas'); phu.className = 'x-phu'; phu.width = cv.width; phu.height = cv.height; phu.style.cssText = 'left:0;top:0;width:' + r.width + 'px;height:' + r.height + 'px;position:absolute;z-index:0'; phu.getContext('2d').drawImage(cv, 0, 0); cv.after(phu); return phu; };
  // Bỏ nội thất: mở phòng trống cùng gạch, cùng hướng nhìn; bấm lại thì hiện nội thất
  var nutT = d.querySelector('.x-trong'); if (nutT) nutT.onclick = function () {
    if (!x || !x.san) return bao('Đợi một chút, phòng đang mở…', 2000);
    var app = d.querySelector('.x-mo-app'), c = ba() ? { bat: true, vien: B.vien, tren: B.tren, cfg: chia.cfg, kt: chia.kt } : null, nhin = [x.yaw, x.pit]; TRONG = !TRONG; var xong = phuMo();
    mo(Object.assign({}, o, { B: { nen: B.nen, tuong: B.tuong }, chia3: c, chuyen: 1, tin: TRONG ? 'Đã bỏ nội thất, chỉ còn gạch. Bấm "Hiện nội thất" để xem lại.' : '', xong: xong, nhin: nhin, tuXoay: false })); if (app && dang) document.querySelector('#x360 .x-tab').appendChild(app);
  };
  // Chuyển phòng ngay trong 360°: giữ gạch, phong cách đang xem; hình phòng cũ mờ dần khi phòng mới đã mở xong
  d.querySelector('.x-phong').onclick = function (e) {
    var b = e.target.closest('[data-p]'), p = b && b.dataset.p; if (!p || p === o.phong) return;
    if (CUNG_TAM[p] && CUNG_TAM[o.phong]) { var c2 = ba() ? { bat: true, vien: B.vien, tren: B.tren, cfg: window.DaiVien && chia.cfg && chia.cfg.kieu !== 'chia3' ? cfgP(p) : chia.cfg, kt: null } : null, x2 = phuMo(), ap2 = d.querySelector('.x-mo-app'); if (o.doiMau) o.doiMau(p); mo(Object.assign({}, o, { phong: p, B: { nen: B.nen, tuong: B.tuong }, chia3: c2, chuyen: 1, tin: '', xong: x2 })); if (ap2 && dang) document.querySelector('#x360 .x-tab').appendChild(ap2); return; }
    var app = d.querySelector('.x-mo-app'), c = ba() ? { bat: true, vien: B.vien, tren: B.tren, cfg: chia.cfg, kt: null } : null, xong = phuMo();
    if (c && window.DaiVien && chia.cfg && chia.cfg.kieu !== 'chia3') c.cfg = cfgP(p);
    if (o.doiPhong) o.doiPhong(p, { nen: B.nen, tuong: B.tuong }, c, xong);
    else {
      if (o.chiXem && !o.tour && /^#[a-z]+\.[a-z]+\./.test(location.hash)) try { history.replaceState(null, '', location.pathname.replace(/\/xem\/[a-z]+-/, '/xem/' + p + '-') + location.search + location.hash.replace(/^#[a-z]+/, '#' + p)); } catch (er) {}
      mo(Object.assign({}, o, { phong: p, B: { nen: B.nen, tuong: B.tuong }, chia3: c, chuyen: 1, tin: '', xong: xong })); if (app && dang) document.querySelector('#x360 .x-tab').appendChild(app);
    }
  };
  // Đang ở sân: tải sẵn ảnh chỗ đứng kia và phòng khách (ảnh phòng, ảnh gạch), bấm "Vào sân" hay "Đi vào nhà" là mở ngay
  var taiKe = function () { if (!SAN || MANG_IT || !x || x.dong) return; if (P.diem2) taiDau(P.diem2.ma); if (o.vaoNha) { var k = o.gachNha && o.gachNha(); taiDau(maPhong('khach', k && k.cach || 'sangam')); if (k) k.gach.forEach(function (g) { V.taiGach(g); }); } };
  // Hai mẫu phối trong một link (Yến 24/12/2026): khách bấm Mẫu 1, Mẫu 2 đổi bộ gạch tại chỗ, giữ nguyên hướng nhìn; trong app bấm "+ Mẫu 2" để soạn mẫu thứ hai trước khi gửi link
  var mau = SAN || P.rieng ? null : o.chiXem ? o.mau : o.guiLink ? MAU2[o.phong] : null, hangG = null, chupMau = function () { return { B: { nen: B.nen, tuong: B.tuong }, chia3: ba() ? { bat: true, vien: B.vien, tren: B.tren, cfg: chia.cfg, kt: chia.kt } : null }; };
  var taiMau = function () { if (mau) mau.ds.forEach(function (m, i) { if (i !== mau.i) [m.B.nen, m.B.tuong].concat(m.chia3 ? [m.chia3.vien] : []).forEach(function (z) { z.g.anh.forEach(function (u) { new Image().src = u; }); }); }); };
  var veMau = function () {
    if (!hangG) return; if (mau) mau.ds[mau.i] = chupMau(); hangG.classList.toggle('mot', !mau);
    hangG.innerHTML = mau ? mau.ds.map(function (m, i) { return '<button type="button" data-m="' + i + '" aria-pressed="' + (i === mau.i) + '"><i style="background-image:url(' + V.anhNho(m.B.tuong.g) + ')"></i><i style="background-image:url(' + V.anhNho(m.B.nen.g) + ')"></i><span>Mẫu ' + (i + 1) + '</span></button>'; }).join('') + (o.chiXem ? '' : '<button type="button" data-m="bo" aria-label="Bỏ mẫu phối còn lại">Bỏ</button>') : '<button type="button" data-m="them">+ Mẫu phối 2</button>';
  };
  if (mau || !o.chiXem && o.guiLink && !SAN && !P.rieng) {
    hangG = document.createElement('div'); hangG.className = 'x-hai-mau'; hangG.setAttribute('role', 'group'); hangG.setAttribute('aria-label', 'Chọn mẫu phối gạch'); d.querySelector('.x-hinh').appendChild(hangG); veMau();
    hangG.onclick = function (e) {
      var b = e.target.closest('[data-m]'), k = b && b.dataset.m; if (!k) return; if (!x || !x.san) { clearTimeout(hangG.hen); hangG.hen = setTimeout(function () { var n = dang && d.isConnected && hangG.querySelector('[data-m="' + k + '"]'); if (n) n.click(); }, 300); return bao('Đợi một chút, phòng đang mở…', 2000); }
      if (k === 'them') { mau = MAU2[o.phong] = { i: 1, ds: [chupMau(), chupMau()] }; veMau(); return bao('Đã giữ Mẫu 1. Giờ chọn gạch khác cho Mẫu 2, rồi bấm Gửi link 360° để khách xem được cả hai.', 7000); }
      if (k === 'bo') { mau = null; delete MAU2[o.phong]; veMau(); return bao('Chỉ còn mẫu đang xem.', 2500); }
      if (+k === mau.i || hangG.ban) return; mau.ds[mau.i] = chupMau(); mau.i = +k; var m = mau.ds[mau.i], c = m.chia3; hangG.ban = 1;
      var r = cv.getBoundingClientRect(), phu = document.createElement('canvas'); phu.className = 'x-phu'; phu.width = cv.width; phu.height = cv.height; phu.style.cssText = 'left:0;top:0;width:' + r.width + 'px;height:' + r.height + 'px;position:absolute;z-index:0'; x.ve(); phu.getContext('2d').drawImage(cv, 0, 0); cv.after(phu); xoay = 0;
      B.nen = m.B.nen; B.tuong = m.B.tuong; if (c) { chia = chia || {}; chia.bat = true; chia.cfg = c.cfg; chia.kt = c.kt; chia.vien = B.vien = c.vien; chia.tren = B.tren = c.tren; } else if (chia) chia.bat = false;
      if (o.doiLat) { o.doiLat('nen', B.nen); o.doiLat('tuong', B.tuong); } if (o.daiVien) o.daiVien(ba() ? chia : null);
      if (v !== 'nen') v = 'tuong'; moLat = false; veTab(); if (!o.chiXem) veDs(); var viec = Promise.all([latVung('nen'), latTuong()]), het = function () { hangG.ban = 0; phu.style.opacity = 0; setTimeout(function () { phu.remove(); }, 500); }; viec.then(het, het); lam('mẫu ' + (mau.i + 1), viec);
    };
  }
  // Link khách mở: đổi hẳn mẫu nội thất ngay trong 360°, giữ bộ gạch và hướng đang nhìn (Yến 23/12/2026)
  if (o.chiXem && !SAN && !P.rieng && !trong && /^(khach|ngu|bep)$/.test(o.phong)) {
    var nutM = document.createElement('button'), hangM = document.createElement('div'); nutM.type = 'button'; nutM.className = 'x-trong x-doi-mau'; nutM.textContent = 'Đổi mẫu phòng'; nutM.setAttribute('aria-expanded', 'false');
    hangM.className = 'x-mau'; hangM.hidden = true; hangM.setAttribute('role', 'group'); hangM.setAttribute('aria-label', 'Chọn mẫu nội thất');
    var dangC = rieng ? o.cach : 'sangam'; hangM.innerHTML = CACH_360.map(function (c) { return '<button type="button" data-c="' + c + '" aria-pressed="' + (c === dangC) + '"><i></i><span>' + TEN_CACH[c] + '</span></button>'; }).join('');
    d.querySelector('.x-tren').insertBefore(nutM, d.querySelector('.x-trong')); d.querySelector('.x-hinh').appendChild(hangM);
    nutM.onclick = function () { hangM.hidden = !hangM.hidden; nutM.setAttribute('aria-expanded', String(!hangM.hidden)); d.classList.toggle('mo-mau', !hangM.hidden);
      if (!hangM.hidden) { hangM.querySelectorAll('i').forEach(function (i) { i.style.backgroundImage = 'url(phong-cach/' + i.parentNode.dataset.c + '-' + o.phong + '.webp)'; }); var m = hangM.querySelector('[aria-pressed=true]'); if (m) hangM.scrollLeft = m.offsetLeft - 60; } };
    hangM.onclick = function (e) {
      var b = e.target.closest('[data-c]'), c = b && b.dataset.c; if (!c || c === dangC) return; if (!x || !x.san) return bao('Đợi một chút, phòng đang mở…', 2000);
      var app = d.querySelector('.x-mo-app'), c3 = ba() ? { bat: true, vien: B.vien, tren: B.tren, cfg: chia.cfg, kt: chia.kt } : null, nhin = [x.yaw, x.pit], xong = phuMo();
      if (!o.tour && /^#[a-z]+\.[a-z]+\./.test(location.hash)) try { history.replaceState(null, '', location.pathname.replace(/(\/xem\/[a-z]+-)[a-z]+/, '$1' + c) + location.search + location.hash.replace(/^(#[a-z]+\.)[a-z]+/, '$1' + c)); } catch (er) {}
      mo(Object.assign({}, o, { cach: c, tenCach: TEN_CACH[c], B: { nen: B.nen, tuong: B.tuong }, chia3: c3, chuyen: 1, tin: '', xong: xong, nhin: nhin, tuXoay: false })); if (app && dang) document.querySelector('#x360 .x-tab').appendChild(app);
    };
  }
  var nutN = d.querySelector('.x-nghieng'); if (nutN) nutN.onclick = function () { batNghieng(nutN); };
  // Tham quan nhà (Yến 23/12/2026): ở 360° mặt tiền bấm "Đi vào nhà" thì tiến tới cửa, cửa mở ra phòng khách; trong phòng bấm "Mở cửa sang …" đi tiếp phòng ngủ, bếp, nhà vệ sinh
  var diVao = null, DI = TOUR.indexOf(o.phong), sau = !SAN && DI >= 0 ? TOUR[DI + 1] || null : null;
  // Đã đi vào từ mặt tiền: thêm ô "Mặt tiền" ở hàng chọn phòng, bấm là quay ra đúng nhà mẫu vừa vào, giữ gạch mặt tiền đã phối (Yến 23/12/2026)
  if (SAN && P.nha) NGOAI = o.phong;
  if (!SAN && o.raNgoai) {
    cuaCss(); var nR = document.createElement('button'); nR.type = 'button'; nR.className = 'x-ra-o'; nR.setAttribute('aria-pressed', 'false');
    if (NGOAI) nR.style.backgroundImage = 'url(mat-tien/' + NGOAI + '.jpg)'; nR.innerHTML = '<span>Mặt tiền</span>';
    d.querySelector('.x-phong').insertBefore(nR, d.querySelector('.x-phong').firstChild);
    nR.onclick = function (e) { e.stopPropagation(); if (nR.disabled) return; nR.disabled = true; xoay = 0; try { o.raNgoai(phuMo()); } catch (er) { nR.disabled = false; } };
  }
  if ((SAN && o.vaoNha) || sau) {
    cuaCss(); var nV = document.createElement('button'); nV.type = 'button'; nV.className = 'x-vao';
    nV.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21V4a1 1 0 0 1 1-1h9v18"/><path d="M14 3l6 2v16h-6"/><circle cx="11" cy="12" r=".9" fill="currentColor"/></svg>' + (SAN ? 'Đi vào nhà' : 'Mở cửa sang ' + PHONG_360[sau].ten.replace(/^Phòng tắm$/, 'nhà vệ sinh').toLowerCase());
    if (SAN || o.tour) d.querySelector('.x-tren').appendChild(nV);
    // Đi vào: không chờ ảnh nét, lỗi ở bước hiệu ứng thì vẫn chuyển phòng; 20 giây chưa xong thì mở lại nút để bấm lần nữa
    diVao = function () {
      if (nV.disabled || !dang) return; nV.disabled = true; xoay = 0; setTimeout(function () { nV.disabled = false; }, 20000);
      var ten = SAN ? PHONG_360.khach.ten : PHONG_360[sau].ten.replace(/^Phòng tắm$/, 'Nhà vệ sinh'), cu = x, c = null;
      var di = function () {
        c = { mo: function () {} }; // Yến 23/12: vào thẳng, không hiện hình cánh cửa
        setTimeout(function () {
          try { if (SAN) o.vaoNha(phuMo()); else { var b = d.querySelector('.x-phong [data-p="' + sau + '"]'); if (b) b.click(); else { c.mo(); nV.disabled = false; return; } } }
          catch (e) { c.mo(); nV.disabled = false; bao('Chưa vào được, bạn bấm lại giúp mình.', 3000); if (window.console) console.error(e); return; }
          var t0 = Date.now(); (function cho() { var dg = dang && dang.x; if (dg && dg !== cu && dg.san) return setTimeout(c.mo, 250); if (Date.now() - t0 > 15000) return c.mo(); setTimeout(cho, 120); })();
        }, 0);
      };
      var xong = false, mot = function () { if (!xong) { xong = true; di(); } };
      mot();
    };
    nV.onclick = function () { diVao(); };
    if (SAN) bao('Chạm vào cửa nhà hoặc bấm "Đi vào nhà" để vào trong', 5000);
    else if (CUA_PHONG[P.ma]) bao('Chạm vào cánh cửa để sang ' + PHONG_360[sau].ten.replace(/^Phòng tắm$/, 'nhà vệ sinh').toLowerCase(), 4000);
  }
  // Hai chỗ đứng trong cùng một cảnh (nhà vườn mái Thái: trước cổng, trong sân): đổi ảnh nền và khung gạch, giữ nguyên bộ gạch đang phối
  if (P.diem2) {
    cuaCss(); var P1 = {}, P2 = P.diem2, o2 = 0, nD = document.createElement('button'); Object.keys(P2).forEach(function (k) { P1[k] = P[k]; });
    nD.type = 'button'; nD.className = 'x-vao x-diem'; nD.textContent = P2.nut[0]; d.querySelector('.x-tren').appendChild(nD);
    var cungSan = P1.san && P2.san && '' + P1.R + P1.san + (P1.sanK || 1) === '' + P2.R + P2.san + (P2.sanK || 1); // hai chỗ đứng trên cùng một mặt sân: gạch nền giữ nguyên, chỉ xếp lại bậc và trụ
    var doiCho = function (Q) { Object.assign(P, Q); if (Q === P2 && innerWidth < innerHeight * 0.8) { P.phang = 0; P.mo0 = 0.76; } x.san = 0; x.doiDiem(); return Promise.all([x.tai(), cungSan && o.ve360 ? x.latVe('phu', o.ve360) : latNha()]).then(function () { x.san = 1; }); }; // san = 0: chưa xong thì khỏi vẽ, hình cũ đang che
    nD.onclick = function () {
      if (!x || !x.san || nD.disabled) return; nD.disabled = true; dungXoay(); dich = null; var phu = chupHinh(); bao(o2 ? 'Đang ra cổng…' : 'Đang vào sân…');
      var het = function () { nD.disabled = false; nD.textContent = P2.nut[o2]; if (x && !x.dong) x.ve(); requestAnimationFrame(function () { requestAnimationFrame(function () { phu.style.opacity = 0; setTimeout(function () { phu.remove(); }, 500); }); }); };
      // Mạng hỏng: ở lại chỗ đang đứng, khách bấm lại được
      doiCho(o2 ? P1 : P2).then(function () { o2 = 1 - o2; bao(''); het(); }, function () { bao('Chưa mở được, bạn bấm lại giúp mình.', 3000); return doiCho(o2 ? P2 : P1).then(het, function () { x.san = 1; het(); }); });
    };
  }
  var catBst = function (tu) { var a; try { x.hk = 0; a = x.khung(480, 360).toDataURL('image/jpeg', 0.8); } catch (e) {} return o.luu(a, tu); };
  if (o.luu) d.querySelector('.x-luu').onclick = function () { if (!x || !x.san) return bao('Đang dựng phòng, chờ chút rồi bấm lại.', 3000); bao(catBst(), 3500); };
  if (o.guiLink) d.querySelector('.x-link').onclick = function () { var c = ba() ? { bat: true, vien: B.vien, tren: B.tren, cfg: chia.cfg } : null; if (o.luu && x && x.san) catBst(1); bao('Đang tạo link…'); Promise.resolve(o.guiLink({ nen: B.nen, tuong: B.tuong }, c, function () { return new Promise(function (ok) { var lan = 0; (function cho() { if (x && x.san) return ok(1); if (x && x.dong || ++lan > 60) return ok(0); setTimeout(cho, 200); })(); }).then(function (co) { return new Promise(function (ok) { /* phòng chưa vẽ xong thì chờ tối đa 12 giây, để link nào cũng có ảnh */ if (!co) return ok(null); x.hk = 0; x.khung(1200, 630).toBlob(ok, 'image/jpeg', 0.9); }); }); }, mau && (mau.ds[mau.i] = chupMau()) && mau.ds)).then(function (t) { bao(t, 6000); }, function () { bao('Chưa gửi được, bạn thử lại giúp mình.', 3000); }); }; veTab(); veDs(); cv.focus({ preventScroll: true });
  d.querySelector('.x-tab').onclick = function (e) { var b = e.target.closest('[data-v]'); if (!b || o.chiXem) return; v = b.dataset.v; hien = 24; moLat = false; veTab(); veDs(); ds.scrollLeft = 0; };
  tim.oninput = function () { hien = 24; if (moLat) { moLat = false; veTab(); } veDs(); ds.scrollLeft = 0; };
  ds.onclick = function (e) {
    var b = e.target.closest('button'); if (!b) return; if (b.className === 'x-them') { hien += 24; return veDs(); }
    if (!x || !x.san) return bao('Đợi một chút, phòng đang mở…', 2000);
    if (b.dataset.lat) {
      var tl = b.dataset.lat.split('|'), zc = B[v], zm = Object.assign({}, zc, { kieu: tl[0], ngang: zc.g.rong === zc.g.dai || tl[0] === 'xuongca' ? zc.ngang : tl[1] === '1' }); B[v] = zm; if (chia && v === 'tren') chia.tren = zm;
      o.doiLat && o.doiLat(v, zm); veTab(); veDs(); return lam(zm.g.ma, latVung(v));
    }
    if (b.dataset.kieu) { var kk = b.dataset.kieu, cf = kk === 'chia3' ? DaiVien.mac({ kieu: 'chia3' }) : (LUU_DV[o.phong] && LUU_DV[o.phong].kieu === kk ? LUU_DV[o.phong] : DaiVien.mac({ kieu: kk, t: kk === 'giuatran' ? -2 : kk === 'tudo' ? 100 : -4 })); if (!B.vien) B.vien = o.chon('vien', dsV()[0]); if (!B.tren) B.tren = B.tuong; chia.bat = true; chia.cfg = cf; chia.vien = B.vien; chia.tren = B.tren; luuP(o.phong, cf); veTab(); veDs(); lam('Dải viền', latTuong()); o.daiVien && o.daiVien(dv() ? chia : null); return; }
    if (b.dataset.khong) { if (ba()) { chia.bat = false; veTab(); veDs(); lam('tường', latTuong()); o.daiVien && o.daiVien(null); } return; }
    var moi = v === 'vien' && !ba() && window.DaiVien; var g = dsV().find(function (g) { return g.ma === b.dataset.ma; }), z = g && o.chon(v, g); if (!z) return;
    if (moi) { chia.bat = true; chia.cfg = cfgP(o.phong); if (!B.tren) B.tren = B.tuong; chia.tren = B.tren; }
    B[v] = z; if (chia && (v === 'vien' || v === 'tren')) chia[v] = z; if (dv() && o.daiVien) o.daiVien(chia); veTab(); ds.querySelectorAll('[data-ma]').forEach(function (n) { n.setAttribute('aria-pressed', n === b); }); lam(g.ma, moi ? latTuong() : latVung(v)); if (moi) veDs();
  };
  // kéo để xoay, thả tay còn trôi nhẹ; hai ngón hoặc lăn chuột để phóng to
  var ng = {}, vx = 0, vy = 0, tr = 0, di = 0, cach = 0;
  // Tự xoay chậm khi mới mở (link gửi khách); chạm, kéo, bấm phím là dừng. Điện thoại: bật nghiêng máy để nhìn quanh
  var xoay = 0, henXoay = 0, dungXoay = function () { xoay = 0; vXoay = 0; clearTimeout(henXoay); if (o.tuXoay && !ngh) henXoay = setTimeout(function () { if (!xoay && !ngh && x && !x.dong && !Object.keys(ng).length) { xoay = 1; requestAnimationFrame(chayXoay); } }, 4000); }, tXoay = 0, chayXoay = function (t) { if (!xoay || !x || x.dong) { tXoay = 0; return; } var dt = tXoay ? Math.min(60, t - tXoay) : 16; tXoay = t; vXoay += (1 - vXoay) * 0.03; x.yaw += 0.000096 * dt * vXoay * (x.huong || 1); x.di(1); x.ve(); requestAnimationFrame(chayXoay); }, vXoay = 0;
  var ngh = null, theoMay = function (e) {
    if (!x || x.dong || e.alpha == null) return; var gt = (screen.orientation && screen.orientation.angle) || window.orientation || 0, a = e.alpha * Math.PI / 180, b = e.beta * Math.PI / 180, g = e.gamma * Math.PI / 180;
    var nh = gt === 90 ? -g : gt === -90 || gt === 270 ? g : b, yw = -a; nh = nh - Math.PI / 2;
    if (!ngh.goc) ngh.goc = [yw, x.yaw]; x.yaw = ngh.goc[1] + (yw - ngh.goc[0]); x.pit = nh; x.gioi();
  };
  var batNghieng = function (nut) {
    if (ngh) { removeEventListener('deviceorientation', theoMay); ngh = null; nut.setAttribute('aria-pressed', 'false'); return; }
    var xin = window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission ? DeviceOrientationEvent.requestPermission() : Promise.resolve('granted');
    xin.then(function (r) { if (r !== 'granted') return bao('Máy chưa cho dùng cảm biến nghiêng.', 3000); dungXoay(); ngh = {}; addEventListener('deviceorientation', theoMay); nut.setAttribute('aria-pressed', 'true'); bao('Nghiêng, xoay điện thoại để nhìn quanh phòng.', 3000); }, function () { bao('Máy chưa cho dùng cảm biến nghiêng.', 3000); });
  };
  // Mở đầu: hành tinh nhỏ nhìn từ trên xuống, xoay nửa vòng rồi bung ra thành phòng, sau đó tự xoay chậm
  var moDau = function () {
    var y1 = x.yaw, p1 = x.pit, t0 = 0, dai = 3200; x.hk = 1; x.pit = -Math.PI / 2; x.yaw = y1 - Math.PI; x.ve();
    var buoc = function (t) {
      if (!x || x.dong) return; if (!t0) t0 = t; var k = Math.min(1, (t - t0) / dai), e = k < 0.25 ? 0 : (k - 0.25) / 0.75; e = e * e * (3 - 2 * e);
      if (!xoay && k > 0.05 && t0 !== -1) { x.hk = 0; x.yaw = y1; x.pit = p1; return x.gioi(); }
      x.hk = 1 - e; x.pit = -Math.PI / 2 + (p1 + Math.PI / 2) * e; x.yaw = y1 - Math.PI * (1 - k * (2 - k)); x.ve();
      if (k < 1) requestAnimationFrame(buoc); else { x.hk = 0; x.ve(); requestAnimationFrame(chayXoay); }
    };
    xoay = 1; requestAnimationFrame(buoc);
  };
  // Tay kéo đặt "đích", góc nhìn đuổi theo êm (không giật theo từng nấc chuột); thả tay thì trôi chậm dần rồi dừng, phóng to thu nhỏ cũng êm
  var dich = null, tMuot = 0, nhanh = 0.02, EM = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  var muot = function (t) {
    if (!dich || !x || x.dong) { dich = null; return; } var dt = Math.min(0.05, tMuot ? (t - tMuot) / 1000 : 0.016), k = EM ? 1 - Math.exp(-dt / nhanh) : 1; tMuot = t;
    var a = dich[0] - x.yaw, b = dich[1] - x.pit, c = dich[2] - Math.log(x.mo), het = Math.abs(a) + Math.abs(b) + Math.abs(c) < 0.0004; if (het) k = 1;
    x.yaw += a * k; var p1 = x.pit + b * k, m1 = x.mo * Math.exp(c * k); x.pit = p1; x.mo = m1; x.di(); x.gioi(); if (Math.abs(x.pit - p1) > 1e-6) dich[1] = x.pit; if (Math.abs(x.mo - m1) > 1e-6) dich[2] = Math.log(x.mo); // chạm giới hạn thì dừng ở đó
    if (het && !Object.keys(ng).length) { dich = null; return; } requestAnimationFrame(muot);
  }, dat = function (dy, dp, dm, tau) {
    if (!x || !x.san) return; var moi = !dich; if (moi) dich = [x.yaw, x.pit, Math.log(x.mo)]; nhanh = tau; dich[0] += dy; dich[1] = Math.max(-1.35, Math.min(1.2, dich[1] + dp)); dich[2] = Math.max(ANH360(P) ? -1.21 : SAN ? -0.87 : -0.29, Math.min(1.1, dich[2] + dm)); if (moi) { tMuot = 0; requestAnimationFrame(muot); }
  };
  cv.onpointerdown = function (e) { dungXoay(); cv.setPointerCapture(e.pointerId); ng[e.pointerId] = [e.clientX, e.clientY]; if (x) x.ban = 1; vx = vy = 0; dich = null; tr = e.timeStamp; if (Object.keys(ng).length === 1) di = 0; else di = 99; cach = 0; };
  cv.onpointermove = function (e) {
    var n = ng[e.pointerId]; if (!n || !x || !x.san) return; var dx = e.clientX - n[0], dy = e.clientY - n[1]; n[0] = e.clientX; n[1] = e.clientY; var k = Object.keys(ng); di += Math.abs(dx) + Math.abs(dy);
    if (k.length === 2) { var a = ng[k[0]], b = ng[k[1]], c = Math.hypot(a[0] - b[0], a[1] - b[1]); if (cach) dat(0, 0, Math.log(c / cach), 0.045); cach = c; return; }
    var s = 2 * Math.atan(x.k) / cv.clientHeight; var dt = Math.max(1, e.timeStamp - tr) / 1000, q = Math.min(1, dt / 0.05); vx += (-dx * s / dt - vx) * q; vy += (dy * s / dt - vy) * q; tr = e.timeStamp; dat(-dx * s, dy * s, 0, 0.035);
  };
  cv.onpointerup = cv.onpointercancel = function (e) {
    if (!ng[e.pointerId]) return; delete ng[e.pointerId]; if (x && !Object.keys(ng).length) x.ban = 0; cach = 0; if (e.timeStamp - tr > 60) vx = vy = 0;
    // Chạm vào cửa nhà (giữa mặt tiền, ngang tầm mắt) là đi vào; kéo xoay thì không tính. cuaNha: [kinh độ, vĩ độ, nửa rộng, nửa cao] (rad)
    if (e.type === 'pointerup' && di < (e.pointerType === 'mouse' ? 8 : 16) && diVao && x && x.san && (SAN || CUA_PHONG[P.ma])) { var rc = cv.getBoundingClientRect(), hd = x.huongTai((e.clientX - rc.left) / rc.width, (e.clientY - rc.top) / rc.height), lo = Math.atan2(hd[0], -hd[2]), la = Math.atan2(hd[1], Math.hypot(hd[0], hd[2])), cn = SAN ? P.cuaNha || [0, -0.2, 0.32, 0.4] : CUA_PHONG[P.ma];
      lo = Math.atan2(Math.sin(lo - cn[0]), Math.cos(lo - cn[0])); if (Math.abs(lo) < cn[2] && Math.abs(la - cn[1]) < cn[3]) return diVao(); }
    if (e.type === 'pointerup' && di < 8 && x && x.san && !o.chiXem) { var r = cv.getBoundingClientRect(), w = x.cham((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); if (w && w !== 'nen') w = dv() ? (DaiVien.hang(chia.cfg, P.R[1] * 1000, DaiVien.caoHang(B.tuong), B.vien.g).some(function (s) { return w[0] * 1000 >= s.b && w[0] * 1000 <= s.b + s.h; }) ? 'vien' : 'tuong') : !ba() || w[0] < CAO_DUOI / 1000 ? 'tuong' : w[0] < (CAO_DUOI + (B.vien.ngang ? B.vien.g.rong : B.vien.g.dai)) / 1000 ? 'vien' : 'tren'; if (w && w !== v) { v = w; hien = 24; veTab(); veDs(); ds.scrollLeft = 0; } } else if (EM && Math.hypot(vx, vy) > 0.05) dat(Math.max(-1.6, Math.min(1.6, vx * 0.32)), Math.max(-0.6, Math.min(0.6, vy * 0.32)), 0, 0.32);
  };
  cv.addEventListener('wheel', function (e) { e.preventDefault(); dungXoay(); dat(0, 0, -e.deltaY * (e.deltaMode === 1 ? 0.03 : 0.001), 0.09); }, { passive: false });
  try { x = new Xem(P, cv); } catch (e) { x = null; return bao(e.message); } dang.x = x; x.sauVe = datNhan; if (SAN && o.ngoi && /^#[0-9a-f]{6}$/i.test(o.ngoi.hex)) { x.ngoi = o.ngoi; if (P.nhinMai != null) x.pit = P.nhinMai; } // đã chọn ngói thì mở ra thấy mái
  if (!SAN && !MANG_IT) x.taiSau = function () { Object.keys(PHONG_360).forEach(function (p) { if (p !== o.phong) taiTruoc(p, o.cach, true); }); };
  cv.addEventListener('webglcontextlost', function () { if (dang) { bao('Máy vừa ngắt hình 3D. Bạn đóng rồi mở lại 360° giúp mình.'); } });
  // Trong lúc tải: hiện ảnh nhỏ của phòng thay cho màn đen (mạng yếu vẫn thấy phòng ngay)
  var hC, cC, nenCho = function () { if (cC || !/^(khach|ngu|bep|tam|wc|vs)$/.test(o.phong)) return; hC = d.querySelector('.x-hinh'); cC = hC.querySelector('canvas'); hC.style.background = '#1b1a18 url(' + (CUNG_TAM[o.phong] && o.phong !== 'tam' ? 'phong-cach-lon/mau-' + o.phong + '-nho' : 'phong-cach/' + (rieng ? o.cach : 'sangam') + '-' + o.phong) + '.webp) center/cover'; cC.style.opacity = 0; }; if (!o.chuyen) nenCho();
  // Quá lâu chưa mở được, hoặc tải hỏng: báo rõ và có nút "Thử lại" (Yến 25/12/2026 gặp màn đen, chờ mãi)
  var henLau, hong = 0, canhLau = function () { clearTimeout(henLau); henLau = setTimeout(function () { if (x.dong || x.san) return; nenCho(); baoLai('Mạng đang chậm, ảnh phòng chưa về hết.'); }, o.chuyen ? 12500 : 10000); };
  var baoLai = function (t) { bao(t + ' '); var n = document.createElement('button'); n.type = 'button'; n.className = 'x-lai'; n.textContent = 'Thử lại'; n.onclick = function () { bao('Đang mở phòng…'); if (hong) moPhong(); else { taiLai(); canhLau(); } }; tin.appendChild(n); };
  var moPhong = function () { hong = 0; canhLau(); Promise.all([x.tai(), latNha()]).then(function () { clearTimeout(henLau); if (x.dong) return; x.san = 1; x.ve(); if (cC) { cC.style.transition = 'opacity .35s'; cC.style.opacity = 1; setTimeout(function () { hC.style.background = ''; cC.style.transition = ''; }, 600); } x.batGio(); setTimeout(taiKe, 300); setTimeout(taiMau, 1500); if (o.chiXem && NHAC.bat && !MANG_IT) setTimeout(function () { taiNhac().catch(function () {}); }, 2500); if (o.xong) requestAnimationFrame(function () { requestAnimationFrame(o.xong); }); if (o.tuXoay && !matchMedia('(prefers-reduced-motion: reduce)').matches) { if (o.chuyen || ANH360(P)) { xoay = 1; requestAnimationFrame(chayXoay); } else moDau(); } if (o.chuyen) bao(o.tin || '', 6000); else if (!o.chiXem) bao('Kéo để nhìn quanh phòng. Chạm vào nền hoặc tường để đổi gạch.', 5000); else bao(''); }, function (e) { clearTimeout(henLau); hong = 1; o.xong && o.xong(); if (!x.dong) { nenCho(); baoLai(e.message); } }); };
  moPhong();
}
window.SAN_360 = SAN_360; // app.js đọc tên cảnh ngoài trời và nhà mẫu (tenPhong, laNgoai) khi gửi link
window.Xem360 = { gocKhoi: KHOI, benKhoi: benKhoi, keoKhoi: keoKhoi, vanNhat: vanNhat, keoVan: keoVan, vuaCo: vuaCo, chia3: function (b) { CHIA3 = b; }, co: function (p) { return !!(PHONG_360[p] || SAN_360[p]); }, mo: mo, taiTruoc: taiTruoc, dang: function () { return dang; } };
})();
