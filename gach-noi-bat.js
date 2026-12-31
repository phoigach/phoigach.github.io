// Màn Gạch nổi bật: vuốt qua từng mẫu. Mở trong app (nút Gạch nổi bật) hoặc từ link gửi khách noi-bat/<f>.html.
// THÊM, ĐỔI MẪU: sửa danh sách dưới đây rồi chạy `node ma-lam-anh/gach-noi-bat/tao.js` (chụp phòng, làm ảnh viên gạch, ảnh nhỏ, khung Zalo và trang link).
// THỨ TỰ: 20 mẫu đầu xếp đúng thứ tự Yến dặn 31/12/2026, đừng xáo. KHÔNG ghi số bán.
// Mỗi dòng: tên tệp | ảnh trong anh-gach-hd (chưa có ảnh nét thì lấy trong anh-gach) | tên | nhóm (NHOM_NB) | mã | men b bóng, m mờ, d đồng chất | n lát nền, t ốp tường | phòng-phong cách | mã phối cùng | màu nền
// Tệp này ai cũng mở được: KHÔNG ghi giá, KHÔNG ghi số tồn kho. Mẫu hết hàng thì chuyển dòng xuống CU: link đã gửi khách vẫn mở đúng, màn giới thiệu thì thôi không hiện.
var NHOM_NB = { van: 'Vân đá', tron: 'Trơn, xi măng', hat: 'Đá hạt', hoa: 'Hoa văn', go: 'Vân gỗ', san: 'Sân vườn' };
var GACH_NOI_BAT = (() => {
const DS = `
3060snow001|3060SNOW001-1|Snow trắng bóng 30×60|tron|3060SNOW001|b|t|tam-modern|3060NAPOLI003-H+|263c78
8080fansipan007|8080FANSIPAN007-FP-shop1-c|Fansipan trắng kem|van|8080FANSIPAN007-FP-H+|b|n|khach-sangam|60120NILE005-H+|4a3527
8080dongvan001|8080DONGVAN001-1-c|Đồng Văn trắng vân mây 80×80|van|8080DONGVAN001-FP-H+|b|n|khach-marblekim|60120NILE006-H+|1f5c45
4080travertine003|4080TRAVERTINE003-1|Travertine kem 40×80|van|4080TRAVERTINE003-H+|b|t|khach-luxury|8080CATANIA002-FP-H+|9c3f19
4080snow001|4080SNOW001-1|Snow trắng bóng 40×80|tron|4080SNOW001-H+|b|t|bep-scandinavian|6060TRUONGTHACH004-FP|1f5a63
6060snow001|6060SNOW001-FP-t2|Snow trắng bóng 60×60|tron|6060SNOW001-FP|b|n|khach-tancodien|60120NILE005-H+|55304f
8080cararas001|8080CARARAS001-1-c|Cararas trắng vân xám|van|8080CARARAS001-FP-H+|b|n|canho-sangam|3060VAMCOTAY007|2b2b30
8080catania004|8080CATANIA004-1-c|Catania xám đá|tron|8080CATANIA004-FP-H+|b|n|canho-sangam|60120NILE006-H+|3f4f63
6060dongvan001|6060DONGVAN001-1-c|Đồng Văn trắng vân mây|van|6060DONGVAN001-FP-H+|b|n|canho-sangam|60120NILE006-H+|263c78
6060vamcodong001|6060VAMCODONG001-1|Vàm Cỏ Đông trắng xám|tron|6060VAMCODONG001-FP|b|n|khach-marblekim|60120NILE006-H+|6d2433
4080cararas001|4080CARARAS001-1-c|Cararas trắng vân xám 40×80|van|4080CARARAS001-H+|b|t|tam-luxury|3060NAPOLI003-H+|2b2b30
3060cloud001|3060CLOUD001-1|Cloud trắng vân mây|van|3060CLOUD001|b|t|bep-sangam|6060MOMENT013|1f5c45
3060datanla006|3060DATANLA006-t1|Datanla nâu đỏ vân đá|van|3060DATANLA006|m|t|khach-sangam|8080CATANIA002-FP-H+|4a3527
6060trangan004|6060TRANGAN004-1-c|Tràng An trắng xám|van|6060TRANGAN004-FP|b|n|khach-sangam|60120NILE005-H+|263c78
8080snow001|8080SNOW001-FP-Hp-t2|Snow trắng bóng 80×80|tron|8080SNOW001-FP-H+|b|n|bep-modern|3060VAMCOTAY007|9c3f19
3060deluxe004|3060DELUXE004-1-c|Deluxe trắng sọc mảnh|van|3060DELUXE004|b|t|tam-scandinavian|6060MOMENT013|3f4f63
4080cararas005|4080CARARAS005-f1-c|Cararas trắng vân vàng 40×80|van|4080CARARAS005-H+|b|t|tam-heritage|3060NAPOLI003-H+|6d2433
3060moment001|3060MOMENT001-t1-c|Moment kem nhạt 30×60|tron|3060MOMENT001|m|t|bep-luxury|3060NAPOLI003-H+|6b5d50
3060cararas001|3060CARARAS001-shop1-c|Cararas trắng vân sọc xám|van|3060CARARAS001|b|t|tam-marblekim|3060NAPOLI003-H+|263c78
3060travertine001|3060TRAVERTINE001-t1|Travertine kem 30×60|van|3060TRAVERTINE001|b|t|bep-tancodien|6060MOMENT013|4c5f38
xanh-la|60120LANGBIANG004-1|Langbiang trắng vân xanh lá|van|60120LANGBIANG004FP-H+|b|t|khach-modern|8080CARARAS001-FP-H+|4c5f38
6060catania001|6060CATANIA001-1-c|Catania be đất|tron|6060CATANIA001-FP-H+|b|n|khach-sangam|60120NILE005-H+|4a3527
2080banyan003|2080BANYAN003-3-c|Banyan nâu nhạt|go|2080BANYAN003-H+|m|n|khach-tancodien|3060CLOUD012|9c3f19
60120stone004|60120STONE004-1-c|Stone đỏ vân trắng|van|60120STONE004-FP-H+|b|t|khach-sangam|8080CARARAS001-FP-H+|9c3f19
6060truongthach003|6060TRUONGTHACH003-FP-t1|Trường Thạch terrazzo xanh đen|hat|6060TRUONGTHACH003-FP|b|n|bep-modern|3060NAPOLI001-H+|263c78
4040pongour006|4040PONGOUR006-1|Pongour đá cuội nâu|san|4040PONGOUR006|m|n|vuon-sangam|3060THACHDONG001-H+|4a3527
sao|2020HOAMY006-1|Hoa Mỹ sao xanh cam|hoa|2020HOAMY006|m|n|bep-scandinavian|3060NAPOLI001-H+|9c3f19
8080catania003|8080CATANIA003-1-c|Catania xám khói|tron|8080CATANIA003-FP-H+|b|n|khach-heritage|60120NILE006-H+|3f4f63
6060sicily002|6060SICILY002-1-c|Sicily trắng vân ngọc|van|6060SICILY002-FP-H+|b|n|khach-sangam|60120NILE005-H+|1f5c45
3060thachdong001|3060THACHDONG001-Hp-t2|Thạch Động xanh vân sóng|van|3060THACHDONG001-H+|m|t|tam-modern|3060NAPOLI003-H+|3f4f63
den|60120LANGBIANG007-1|Langbiang đen vân vàng|van|60120LANGBIANG007FP-H+|b|t|khach-marblekim|8080CARARAS001-FP-H+|4a3527
6060truongthach004|6060TRUONGTHACH004-FP-t1|Trường Thạch terrazzo xanh rêu|hat|6060TRUONGTHACH004-FP|b|n|bep-scandinavian|3060VAMCOTAY007|4c5f38
6060moment013|6060MOMENT013-g1-c|Moment xám be|tron|6060MOMENT013|m|n|bep-sangam|3060NAPOLI001-H+|6b5d50
2020vintage003|2020VINTAGE003-v1|Vintage đan chéo xanh cam|hoa|2020VINTAGE003|m|n|bep-indochine|3060NAPOLI001-H+|1f5a63
4040pongour001|4040PONGOUR001-3|Pongour thảm cỏ|san|4040PONGOUR001|m|n|vuon-sangam|3060THACHDONG005-H+|1f5c45
6060vamcodong003|6060VAMCODONG003-1-c|Vàm Cỏ Đông trắng vân chỉ|van|6060VAMCODONG003-FP|b|n|khach-marblekim|3060CLOUD012|6d2433
60120langbiang003|60120LANGBIANG003-1|Langbiang đá cảnh nâu|van|60120LANGBIANG003FP-H+|b|t|khach-luxury|8080CATANIA002-FP-H+|4a3527
2080banyan002|2080BANYAN002-3-c|Banyan vàng sồi|go|2080BANYAN002-H+|m|n|khach-tancodien|60120NILE006-H+|d9bd93
6060catania004|6060CATANIA004-1-c|Catania xám|tron|6060CATANIA004-FP-H+|b|n|canho-sangam|3060VAMCOTAY007|2b2b30
8080platinum006|8080PLATINUM006-t2|Platinum xanh đêm hạt mịn|hat|8080PLATINUM006|b|n|khach-sangam|8080CARARAS001-FP-H+|263c78
6060moment012|6060MOMENT012-FP-t1|Moment kem vân đá|van|6060MOMENT012-FP|b|n|khach-tancodien|60120NILE006-H+|9c3f19
2020modern007|2020MODERN007-t1|Modern tam giác xanh|hoa|2020MODERN007|m|n|tam-scandinavian|3060NAPOLI001-H+|a9bfdb
8080stone001|8080STONE001-FP-Hp-t2|Stone nâu vân gỗ hoá thạch|van|8080STONE001-FP-H+|b|t|khach-sangam|8080CATANIA002-FP-H+|4a3527
6060hoabinh002|6060HOABINH002-FP-t1|Hoà Bình xám tím|tron|6060HOABINH002-FP|b|n|khach-marblekim|60120NILE005-H+|55304f
2020marina003|2020MARINA003-t2|Marina vỏ sò biển|hoa|2020MARINA003|b|t|tam-sangam|3060NAPOLI003-H+|d9bd93
6060vamcodong005|6060VAMCODONG005-1|Vàm Cỏ Đông trắng vân vàng|van|6060VAMCODONG005-FP|b|n|canho-sangam|3060CLOUD012|e3b9a6
6060dongvan007|6060DONGVAN007-FP-Hp-t2|Đồng Văn đen vân vàng|van|6060DONGVAN007-FP-H+|b|n|khach-heritage|8080CARARAS001-FP-H+|2b2b30
6060truongthach002|6060TRUONGTHACH002-FP-t1|Trường Thạch terrazzo trắng đốm màu|hat|6060TRUONGTHACH002-FP|b|n|bep-luxury|3060NAPOLI001-H+|1f5a63
3060napoli001|3060NAPOLI001-1-c|Napoli trắng vân chéo|van|3060NAPOLI001-H+|m|t|tam-marblekim|3060NAPOLI003-H+|3f4f63
8080bari001|8080BARI001-1-c|Bari trắng sữa|tron|8080BARI001-H+|m|n|khach-sangam|60120NILE006-H+|4c5f38
4040lyson001|4040LYSON001-1|Lý Sơn đá xếp xám xanh|san|4040LYSON001|m|n|vuon-sangam|3060THACHDONG004-H+|3f4f63
xanh-duong|60120LANGBIANG005-1-c|Langbiang xanh dương|van|60120LANGBIANG005FP-H+|b|t|ngu-marblekim|8080CARARAS001-FP-H+|263c78
2020vintage006|2020VINTAGE006-t1|Vintage vòng hoa xanh|hoa|2020VINTAGE006|m|n|tam-indochine|3060NAPOLI001-H+|3f4f63
6060trangan001|6060TRANGAN001-1-c|Tràng An xanh lam|van|6060TRANGAN001-FP|b|n|khach-marblekim|3060VAMCOTAY007|263c78
1560wood012|1560WOOD012-t2|Wood đen than|go|1560WOOD012|m|n|khach-tancodien|8080CARARAS001-FP-H+|2b2b30
6060dongvan002|6060DONGVAN002-1-c|Đồng Văn trắng sáng|van|6060DONGVAN002-FP-H+|b|n|canho-sangam|60120NILE006-H+|1f5c45
8080thienthach006|8080THIENTHACH006-g1-c|Thiên Thạch đen nhám|tron|8080THIENTHACH006-H+|m|n|khach-sangam|8080CARARAS001-FP-H+|2b2b30
6060trangan007|6060TRANGAN007-1-c|Tràng An xanh cốm|van|6060TRANGAN007-FP|b|n|bep-heritage|3060NAPOLI001-H+|4c5f38
3060gecko011|3060GECKO011-1-c|Gecko xám vân trắng|van|3060GECKO011|m|t|tam-sangam|3060NAPOLI003-H+|2b2b30
8080yaly003|8080YALY003-1|Yaly đen vân nâu|van|8080YALY003-FP-H+|b|n|khach-tancodien|8080CARARAS001-FP-H+|4a3527
8080rome005|8080ROME005-g1-c|Rome trắng hạt|hat|8080ROME005-H+|m|n|khach-marblekim|60120NILE005-H+|9c3f19
4040clg001|4040CLG001-1|Cỏ lá gừng|san|4040CLG001|m|n|vuon-sangam|3060THACHDONG006-H+|1f5c45
8080cararas002|8080CARARAS002-1-c|Cararas trắng vân đậm|van|8080CARARAS002-FP-H+|b|n|canho-sangam|3060CLOUD012|3f4f63
2020modern006|2020MODERN006-t1|Modern chấm giọt xanh|hoa|2020MODERN006|m|n|bep-modern|3060NAPOLI001-H+|263c78
8080catania002|8080CATANIA002-1-c|Catania xám sáng|tron|8080CATANIA002-FP-H+|b|n|khach-heritage|60120NILE006-H+|6b5d50
60120nile005|60120NILE005-1-c|Nile xanh khói|van|60120NILE005-H+|m|t|ngu-scandinavian|8080CARARAS001-FP-H+|a9bfdb
8080fansipan005|8080FANSIPAN005-2-c|Fansipan vàng nắng|van|8080FANSIPAN005-FP-H+|b|n|khach-sangam|3060VAMCOTAY007|d9bd93
8080platinum005|8080PLATINUM005-t2|Platinum xám đốm mây|hat|8080PLATINUM005|b|n|khach-marblekim|8080CARARAS001-FP-H+|3f4f63
6060trangan003|6060TRANGAN003-1-c|Tràng An xanh ngọc|van|6060TRANGAN003-FP|b|n|bep-modern|3060NAPOLI001-H+|1f5a63
3060napoli003|3060NAPOLI003-1-c|Napoli xám|tron|3060NAPOLI003-H+|m|t|tam-scandinavian|6060MOMENT013|6b5d50
3060thachdong002|3060THACHDONG002-Hp-t3|Thạch Động nâu xanh vân sóng|van|3060THACHDONG002-H+|m|t|bep-sangam|6060MOMENT013|4a3527
8080pharaon005|8080PHARAON005-1|Pharaon đen vân trắng|van|8080PHARAON005-H+|m|n|khach-tancodien|8080CARARAS001-FP-H+|2b2b30
2020vintage008|2020VINTAGE008-t1|Vintage hoa tulip xanh|hoa|2020VINTAGE008|m|n|bep-tancodien|3060NAPOLI001-H+|a9bfdb
4040pongour004|4040PONGOUR004-t1|Pongour sỏi trắng cỏ|san|4040PONGOUR004|m|n|vuon-sangam|3060THACHDONG001-H+|b7c7a9
100dongvan008|100DONGVAN008-1-c|Đồng Văn 1 mét vân lụa|van|100DONGVAN008-FP-H+|b|n|canho-sangam|60120NILE006-H+|4c5f38
3060cloud012|3060CLOUD012-t1|Cloud be rêu|van|3060CLOUD012|b|t|tam-heritage|3060NAPOLI003-H+|b7c7a9
6060victoria003|6060VICTORIA003-f1-c|Victoria đen hạt mịn|hat|6060VICTORIA003|d|n|bep-marblekim|3060NAPOLI001-H+|2b2b30
2080banyan001|2080BANYAN001-1-c|Banyan trắng sữa|go|2080BANYAN001-H+|m|n|khach-tancodien|3060CLOUD012|e3b9a6
8080fansipan006|8080FANSIPAN006-2-c|Fansipan trắng ngọc|van|8080FANSIPAN006-FP-H+|b|n|khach-marblekim|60120NILE006-H+|1f5c45
8080pharaon008|8080PHARAON008-1-c|Pharaon xám nhạt|tron|8080PHARAON008-H+|m|n|bep-luxury|3060THACHDONG001-H+|3f4f63
2020vintage001|2020VINTAGE001-1|Vintage hoa văn cổ xanh|hoa|2020VINTAGE001|m|n|bep-heritage|3060NAPOLI001-H+|1f5a63
8080dongvan008|8080DONGVAN008-1-c|Đồng Văn xanh rêu nhạt|van|8080DONGVAN008-FP-H+|b|n|canho-sangam|3060VAMCOTAY007|4c5f38
6060mnda009|6060MNDA009-t1|Hồng đất vân đá|tron|6060MNDA009|m|n|khach-heritage|60120NILE006-H+|e3b9a6
4040pongour005|4040PONGOUR005-t1|Pongour đá mài xanh lá|san|4040PONGOUR005|m|n|vuon-sangam|3060THACHDONG005-H+|1f5c45
60120nile006|60120NILE006-1-c|Nile xám vân xéo|van|60120NILE006-H+|m|t|khach-scandinavian|8080CATANIA003-FP-H+|3f4f63
6060dongvan006|6060DONGVAN006-1-c|Đồng Văn vàng mật ong|van|6060DONGVAN006-FP-H+|b|n|khach-sangam|60120NILE005-H+|d9bd93
8080bari004|8080BARI004-3-c|Bari đá granite đen|hat|8080BARI004-H+|m|n|bep-sangam|3060NAPOLI001-H+|2b2b30
3060thachdong005|3060THACHDONG005-Hp-t2|Thạch Động xanh biển vân sóng|van|3060THACHDONG005-H+|m|t|tam-luxury|3060NAPOLI003-H+|263c78
6060vamcodong002|6060VAMCODONG002-1-c|Vàm Cỏ Đông vân mây hồng|van|6060VAMCODONG002-FP|b|n|khach-marblekim|3060CLOUD012|e3b9a6
2020modern005|2020MODERN005-t1|Modern tam giác lớn|hoa|2020MODERN005|m|n|bep-scandinavian|3060NAPOLI001-H+|a9bfdb
3030gecko006|3030GECKO006-1-c|Gecko xanh khói|tron|3030GECKO006|m|n|tam-tancodien|3060NAPOLI001-H+|3f4f63
8080stone003|8080STONE003-1-c|Stone hồng vân đá|van|8080STONE003-FP-H+|b|n|khach-tancodien|60120NILE006-H+|e3b9a6
2080wood012|2080WOOD012-t2|Wood đen bản lớn|go|2080WOOD012|m|n|bep-luxury|3060NAPOLI001-H+|2b2b30
6060pharaon009|6060PHARAON009-1-c|Pharaon kem|van|6060PHARAON009-H+|m|n|bep-tancodien|3060THACHDONG002-H+|d9bd93
4040pongour002|4040PONGOUR002-1|Pongour đá phiến viền cỏ|san|4040PONGOUR002|m|n|vuon-sangam|3060THACHDONG006-H+|1f5c45
8080bari003|8080BARI003-3-c|Bari đá granite xám|hat|8080BARI003-H+|m|n|canho-sangam|3060VAMCOTAY007|6b5d50
4040gecko009|4040GECKO009-1-c|Gecko xanh đen vân trắng|van|4040GECKO009|m|n|tam-luxury|3060NAPOLI001-H+|2b2b30
6060dongvan005|6060DONGVAN005-1-c|Đồng Văn xám vân trắng|van|6060DONGVAN005-FP-H+|b|n|bep-indochine|3060NAPOLI001-H+|1f5a63
6060mnda002|6060MNDA002-t1|Vàng cát|tron|6060MNDA002|m|n|bep-heritage|3060THACHDONG002-H+|d9bd93
2020modern008|2020MODERN008-t1|Modern bậc thang xanh|hoa|2020MODERN008|m|n|bep-modern|3060NAPOLI001-H+|263c78
3060napoli004|3060NAPOLI004-2-c|Napoli đá sỏi xám|hat|3060NAPOLI004-H+|m|t|tam-modern|3060NAPOLI003-H+|6b5d50
4080cloud003|4080CLOUD003-1-c|Cloud trắng xanh 40×80|van|4080CLOUD003-H+|b|t|tam-sangam|6060MOMENT013|1f5a63
3060thachdong006|3060THACHDONG006-Hp-t3|Thạch Động xanh đen vân sóng|van|3060THACHDONG006-H+|m|t|bep-luxury|8080CATANIA003-FP-H+|263c78
2020hoamy004|2020HOAMY004-1|Hoa Mỹ cánh hoa đất nung|hoa|2020HOAMY004|m|n|bep-indochine|3060NAPOLI001-H+|9c3f19
6060pharaon001|6060PHARAON001-1-c|Pharaon trắng vân mảnh|van|6060PHARAON001-H+|m|n|bep-marblekim|3060THACHDONG005-H+|3f4f63
2020vintage004|2020VINTAGE004-1|Vintage sao hoa xanh|hoa|2020VINTAGE004|m|n|tam-heritage|3060NAPOLI001-H+|1f5a63
3060vamcotay007|3060VAMCOTAY007-1-c|Vàm Cỏ Tây xanh cốm|tron|3060VAMCOTAY007|m|t|bep-scandinavian|6060TRUONGTHACH004-FP|b7c7a9`, CU = `
hoa-xanh|T3GB1322QAB00-v1|Gạch bông cánh quạt xanh|hoa|T3GB1322QAB00|m|n|bep-indochine|3060PHUQUY002|1f6b4d
vang|60120LANGBIANG002-1-c|Langbiang vàng|van|60120LANGBIANG002FP-H+|b|t|tam-sangam|100MOMENT001-H+|eebd7c
canh-hoa|2020MODERN002-t1|Modern cánh hoa xanh đậm|hoa|2020MODERN002|m|n|tam-modern|3060PHUQUY002|a9bfdb
dat-nung|COTTOLA-l1|Cottola đỏ đất nung|tron|COTTOLA|m|n|bep-heritage|3060PHUQUY002|9c3f19`;
const CO = { 1020: [10, 20], 1530: [15, 30], 1560: [15, 60], 2020: [20, 20], 2080: [20, 80], 3030: [30, 30], 3060: [30, 60], 4040: [40, 40], 4080: [40, 80], 6060: [60, 60], 60120: [60, 120], 8080: [80, 80], 100: [100, 100] };
const PHONG = { khach: 'phòng khách', ngu: 'phòng ngủ', bep: 'bếp', tam: 'phòng tắm', vuon: 'sân vườn', canho: 'phòng khách' }, HO = { GB: 'GẠCH BÔNG', CLG: 'CỎ LÁ GỪNG', HOAMY: 'HOA MỸ', DONGVAN: 'ĐỒNG VĂN', VAMCODONG: 'VÀM CỎ ĐÔNG', VAMCOTAY: 'VÀM CỎ TÂY', TRANGAN: 'TRÀNG AN', HOABINH: 'HOÀ BÌNH', TRUONGTHACH: 'TRƯỜNG THẠCH', THIENTHACH: 'THIÊN THẠCH', THACHDONG: 'THẠCH ĐỘNG', LYSON: 'LÝ SƠN' };
const doc = (s, cu) => s.trim().split('\n').map(l => {
  const [f, anh, ten, nhom, ma, men, lat, h, kem, nen] = l.split('|'), [p, st] = h.split('-'), so = /^D?(\d+)[A-Z]/.exec(ma), ho = /[A-Z]{2,}/.exec(ma)[0], n = lat === 'n';
  const sang = [0, 2, 4].reduce((t, i, k) => t + parseInt(nen.substr(i, 2), 16) * [.3, .59, .11][k], 0) > 150;
  return { f, anh, ten, nhom, ma, cu, dong: HO[ho] || ho, kt: so ? CO[so[1]] : ma === 'COTTOLA' ? [40, 40] : [20, 20], men: { b: 'men bóng', m: 'men mờ', d: 'đồng chất' }[men], noi: (n ? 'Lát nền ' : 'Ốp tường ') + PHONG[p], cung: (n ? 'Tường ' : 'Nền ') + kem, nen: '#' + nen, chu: sang ? '#2a1d10' : '#fff', h: [p, st].concat(n ? [ma, kem] : [kem, ma]) };
});
return doc(DS, 0).concat(doc(CU, 1));
})();
if (typeof module !== 'undefined') module.exports = GACH_NOI_BAT;

if (typeof document !== 'undefined') {
const NGHI = 7500, EM = 'cubic-bezier(.2,.8,.2,1)', IT = matchMedia('(prefers-reduced-motion:reduce)').matches;
const $ = i => document.getElementById(i), san = $('san'), khung = $('khung'), nen = $('nen');
// Mở trong app: app.js đưa PG.noiBat để kiểm tra mã còn bán, phối mã, đóng màn. Khách mở link thì không có
const APP = /[?&]app/.test(location.search) && (() => { try { return parent !== window && parent.PG && parent.PG.noiBat; } catch (e) { return null; } })() || null;
const f0 = (location.pathname.match(/([\w-]+)(?:\.html)?$/) || [])[1], HET = GACH_NOI_BAT.filter(d => (!d.cu || d.f === f0) && (!APP || APP.co(d.ma)));
let DS = HET, nhom = ''; // mẫu đang xem, theo nhóm đã chọn
const ANH = {}, tai = u => ANH[u] ||= new Promise(ok => { const a = new Image(); a.onload = a.onerror = () => (a.decode ? a.decode().catch(() => {}) : Promise.resolve()).then(() => ok(a)); a.src = u; });
const link = h => (p => 'xem/' + p + '-' + h[1] + '.html#' + p + '.' + h[1] + '.' + h.slice(2).map(m => m.replace(/\+/g, 'c') + '_thang_0_cung').join('.'))(h[0] === 'vuon' ? 'san' : h[0]);
let i = -1, canh = null, luot = 0, chay = !IT && !!APP, /* khách mở link: đứng yên ở mẫu được gửi */ thanh = null;

// Ảnh nhỏ gộp một tấm (12 ô mỗi hàng, theo thứ tự danh sách) để mở màn không phải tải trăm tấm ảnh
const NHO = 'noi-bat/nho.webp?' + GACH_NOI_BAT.reduce((t, d) => (t * 31 + [...(d.f + d.anh)].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7)) >>> 0, 1), HANG = Math.ceil(GACH_NOI_BAT.length / 12);
const oNho = d => { const n = GACH_NOI_BAT.indexOf(d); return `background-image:url(${NHO});background-size:1200% ${HANG * 100}%;background-position:${n % 12 / 11 * 100}% ${(n / 12 | 0) / (HANG - 1) * 100}%`; };
function veDS() {
  $('ds').innerHTML = DS.map((d, k) => `<button data-k="${k}" aria-label="${d.ten}" style="${oNho(d)}"><s></s></button>`).join('');
  $('loc').innerHTML = [['', 'Tất cả']].concat(Object.entries(NHOM_NB)).map(([k, t]) => [k, t, HET.filter(d => !k || d.nhom === k).length]).filter(x => x[2]).map(([k, t, n]) => `<button data-n="${k}" aria-pressed="${k === nhom}">${t} <small>${n}</small></button>`).join('');
}
$('loc').onclick = e => { const b = e.target.closest('button'); if (!b || b.dataset.n === nhom) return; const cu = DS[i]; nhom = b.dataset.n; DS = nhom ? HET.filter(d => d.nhom === nhom) : HET; const con = DS.indexOf(cu), x = $('loc').scrollLeft; veDS(); $('loc').scrollLeft = x; i = -2; di(Math.max(0, con), 1); };
veDS();

function dung(d) {
  const e = document.createElement('section'), r = d.kt[0] / d.kt[1], rong = innerWidth >= 760;
  // cỡ viên gạch vừa ô của nó
  const cao = rong ? Math.min(innerHeight * .46, 400) : Math.min(Math.max(innerHeight * .25, 150), 220) - 4, h = r === 1 ? Math.min(cao * (rong ? .8 : .86), rong ? 999 : innerWidth * .34) : cao;
  e.className = 'canh'; e.setAttribute('aria-label', d.ten);
  e.innerHTML = `<div class="chu" style="font-size:${(d.dong.length > 10 ? 11 : d.dong.length > 7 ? 15.5 : 20)}vw" aria-hidden="true">${d.dong}</div>
<div class="phong"><img src="noi-bat/${d.f}-phong.webp" alt="${d.noi} bằng ${d.ma}"></div>
<div class="o-gach"><div class="bong"></div><div class="nghieng"><div class="gach" style="--w:${h * r}px;--h:${h}px;--bong:${/bóng/.test(d.men) ? .75 : .3}"><i class="lung"></i><i class="trai"></i><i class="phai"></i><i class="tren"></i><i class="duoi"></i><i class="mat" style="background-image:url(noi-bat/${d.f}.webp)"></i></div></div></div>
<div class="tin"><h2>${d.ten}</h2><p class="ma">${d.ma}</p><p>${d.kt[0]}×${d.kt[1]} cm, ${d.men}</p><p>${d.noi}</p><p class="cung">${d.cung}</p></div>
<div class="hang-nut">${APP ? '<button class="nut chinh" data-l="phoi">Phối mã</button>' : ''}<button class="nut${APP ? '' : ' chinh'}" data-l="360">${APP ? '360°' : 'Xem 360°'}</button><button class="nut" data-l="video">Gửi video</button><button class="nut" data-l="gui">Gửi link</button></div>`;
  return e;
}

// Ảnh phòng hiện ra từng ô như thợ đang lát gạch
function lat(p, anh, tre) {
  const W = p.clientWidth, H = p.clientHeight, img = p.firstElementChild, cot = W > 600 ? 8 : 6, hang = Math.max(3, Math.round(H / (W / cot))), t = Math.max(W / anh.width, H / anh.height), aw = anh.width * t, ah = anh.height * t, w = W / cot, h = H / hang, o = [];
  let het = 0;
  for (let y = 0; y < hang; y++) for (let x = 0; x < cot; x++) {
    const b = document.createElement('b'), X = Math.round(x * w), Y = Math.round(y * h);
    b.style.cssText = `left:${X}px;top:${Y}px;width:${Math.round((x + 1) * w) - X}px;height:${Math.round((y + 1) * h) - Y}px;background-image:url(${img.getAttribute('src')});background-size:${aw}px ${ah}px;background-position:${(W - aw) / 2 - X}px ${(H - ah) / 2 - Y}px`;
    const lui = tre + (x + (hang - 1 - y)) * 62 + Math.random() * 50; het = Math.max(het, lui);
    b.animate([{ opacity: 0, transform: 'translateY(-26px) scale(1.16) rotate(' + (Math.random() * 10 - 5) + 'deg)' }, { opacity: 1, offset: .45 }, { opacity: 1, transform: 'none' }], { duration: 430, delay: lui, easing: EM, fill: 'backwards' });
    o.push(b);
  }
  img.style.visibility = 'hidden'; p.append(...o); p.style.boxShadow = 'none';
  setTimeout(() => { img.style.visibility = ''; p.style.boxShadow = ''; requestAnimationFrame(() => o.forEach(b => b.remove())); }, het + 470);
}

async function di(k, huong = 1) {
  k = (k + DS.length) % DS.length; if (k === i) return;
  const lan = ++luot, d = DS[k], dau = i === -1; i = k; dungGio();
  $('so').textContent = (k + 1) + ' / ' + DS.length;
  document.querySelectorAll('#ds button').forEach((b, j) => { if (j !== k) return b.removeAttribute('aria-current'); b.setAttribute('aria-current', 'true'); $('ds').scrollTo({ left: b.offsetLeft + b.offsetWidth / 2 - $('ds').clientWidth / 2, behavior: dau || IT ? 'auto' : 'smooth' }); });
  if (!APP) try { history.replaceState(null, '', new URL('noi-bat/' + d.f + '.html', document.baseURI)); } catch (e) {}
  const [vien, phong] = await Promise.all([tai(`noi-bat/${d.f}.webp`), tai(`noi-bat/${d.f}-phong.webp`)]);
  if (lan !== luot) return;
  const B = document.body.style; B.setProperty('--chu', d.chu); B.setProperty('--nen', d.nen);
  // nền loang từ chỗ viên gạch
  const lop = document.createElement('i'); lop.style.background = d.nen; nen.append(lop);
  const don = () => { while (nen.firstChild !== lop && nen.contains(lop)) nen.firstChild.remove(); };
  const cu = canh, e = canh = dung(d);
  khung.querySelectorAll('.canh').forEach(x => x !== cu && x.remove());
  khung.append(e); bui.doi(vien, huong);
  if (IT) { don(); cu && cu.remove(); return; }
  if (dau) don(); else lop.animate([{ clipPath: `circle(0 at 50% 42%)` }, { clipPath: `circle(${Math.hypot(innerWidth, innerHeight) * .62}px at 50% 42%)` }], { duration: 850, easing: 'cubic-bezier(.5,0,.2,1)' }).onfinish = don;
  if (cu) {
    cu.style.pointerEvents = 'none';
    const ra = (q, kf, t) => cu.querySelector(q).animate(kf, { duration: t, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' });
    ra('.phong', { opacity: 0, transform: `translateX(${-huong * 90}px) scale(.94)` }, 380); ra('.tin', { opacity: 0, transform: `translateX(${-huong * 40}px)` }, 260); ra('.chu', { opacity: 0 }, 200); ra('.hang-nut', { opacity: 0 }, 200); ra('.bong', { opacity: 0 }, 150);
    ra('.nghieng', { opacity: 0, transform: `translate(${-huong * 60}px,-55vh) rotateY(${-huong * 140}deg) scale(.6)` }, 480);
    setTimeout(() => cu.remove(), 500);
  }
  // viên gạch xoay vào giữa màn, rồi về chỗ
  const g = e.querySelector('.gach'), a = e.querySelector('.nghieng').getBoundingClientRect(), b = khung.getBoundingClientRect(), dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height * .44 - a.top - a.height / 2;
  const to = Math.min(b.width * .62 / a.width, b.height * .72 / a.height, 2.1);
  g.animate([
    { transform: `translate3d(${dx + huong * 120}px,${dy + innerHeight * .8}px,0) scale(${to * .5}) rotateX(50deg) rotateY(${huong * 300}deg)`, easing: 'cubic-bezier(.15,.75,.25,1)' },
    { transform: `translate3d(${dx}px,${dy}px,0) scale(${to}) rotateX(4deg) rotateY(-16deg)`, offset: .56, easing: 'cubic-bezier(.6,0,.2,1)' },
    { transform: `translate3d(${dx}px,${dy}px,0) scale(${to}) rotateX(2deg) rotateY(-2deg)`, offset: .66, easing: 'cubic-bezier(.6,0,.15,1)' },
    { transform: 'translate3d(0,0,0) scale(1) rotateX(6deg) rotateY(-24deg)' }], { duration: 1750, fill: 'backwards' });
  e.querySelector('.mat').animate([{ backgroundPosition: 'center' }, { backgroundPosition: 'center' }], 1);
  try { e.querySelector('.mat').animate([{ backgroundPosition: '180% 0' }, { backgroundPosition: '-90% 0' }], { duration: 1300, delay: 650, pseudoElement: '::after' }); } catch (x) {}
  g.animate([{ translate: '0 0' }, { translate: '0 -7px' }, { translate: '0 0' }], { duration: 4200, delay: 1800, iterations: Infinity, easing: 'ease-in-out' });
  e.querySelector('.bong').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 1500, fill: 'backwards' });
  e.querySelector('.chu').animate([{ opacity: 0, transform: `translateX(${huong * 30}vw)` }, { opacity: .22, transform: 'none', offset: .45 }, { opacity: .22, transform: 'none', offset: .72 }, { opacity: 0, transform: 'none' }], { duration: 1700, delay: 100, easing: EM, fill: 'backwards' });
  [...e.querySelector('.tin').children].forEach((x, n) => x.animate([{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 1230 + n * 70, easing: EM, fill: 'backwards' }));
  [...e.querySelector('.hang-nut').children].forEach((x, n) => x.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: 1450 + n * 70, easing: EM, fill: 'backwards' }));
  lat(e.querySelector('.phong'), phong, 1180);
  henGio(1500);
  for (const s of [1, -1]) { const n = DS[(k + s + DS.length) % DS.length]; tai(`noi-bat/${n.f}.webp`); tai(`noi-bat/${n.f}-phong.webp`); }
}

// Tự chuyển mẫu, thanh chạy dưới ảnh nhỏ
function dungGio() { if (thanh) { thanh.onfinish = null; thanh.cancel(); thanh = null; } }
function henGio(tre = 0) {
  dungGio(); if (!chay || i < 0) return;
  thanh = document.querySelectorAll('#ds s')[i].animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: NGHI, delay: tre, fill: 'both' });
  thanh.onfinish = () => di(i + 1, 1); if (document.hidden) thanh.pause();
}
const nutDung = () => { $('dung').setAttribute('aria-label', chay ? 'Tạm dừng' : 'Tự chạy'); $('dung').querySelector('path').setAttribute('d', chay ? 'M9 6v12M15 6v12' : 'M8 5.5v13l10-6.5z'); };
$('dung').onclick = () => { chay = !chay; nutDung(); chay ? henGio() : dungGio(); }; nutDung();
$('toi').onclick = () => di(i + 1, 1); $('lui').onclick = () => di(i - 1, -1);
$('ds').onclick = e => { const b = e.target.closest('button'); if (b) di(+b.dataset.k, +b.dataset.k > i ? 1 : -1); };
addEventListener('keydown', e => { if ($('lop-360')) { if (e.key === 'Escape') dong360(); return; } if ($('lop-video')) { if (e.key === 'Escape') dongVideo(); return; } if (!$('tim').hidden) { if (e.key === 'Escape') dongTim(); return; } if (e.key === 'Escape' && APP) return APP.dong(); if (e.key === 'ArrowRight') di(i + 1, 1); else if (e.key === 'ArrowLeft') di(i - 1, -1); });
document.addEventListener('visibilitychange', () => { if (thanh) document.hidden || $('lop-360') || $('lop-video') || !$('tim').hidden ? thanh.pause() : thanh.play(); bui.chay(); });

// Vuốt ngang, lăn chuột; rê chuột thì gạch nghiêng theo
let cham = null, vuaVuot = 0, lan = 0;
san.addEventListener('pointerdown', e => { if (e.target.closest('footer,header,#loc,#lop-360,#lop-video,#tim')) return; cham = { x: e.clientX, y: e.clientY, id: e.pointerId }; if (thanh) thanh.pause(); });
addEventListener('pointermove', e => {
  if (cham && e.pointerId === cham.id) { const dx = e.clientX - cham.x; if (canh) { canh.style.transform = `translateX(${dx * .3}px)`; nghieng(dx / 160, 0); } }
  else if (e.pointerType === 'mouse') nghieng(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1);
});
const tha = e => {
  if (!cham || e.pointerId !== cham.id) return; const dx = e.clientX - cham.x, dy = e.clientY - cham.y; cham = null;
  if (canh) { if (!IT) canh.animate([{ transform: canh.style.transform || 'none' }, { transform: 'none' }], { duration: 300, easing: EM }); canh.style.transform = ''; nghieng(0, 0); }
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) { vuaVuot = Date.now(); di(i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); } else if (thanh && !document.hidden) thanh.play();
};
addEventListener('pointerup', tha); addEventListener('pointercancel', tha);
san.addEventListener('click', e => { if (Date.now() - vuaVuot < 350 && e.target.closest('[data-l]')) { e.preventDefault(); e.stopPropagation(); } }, true);
san.addEventListener('dragstart', e => e.preventDefault());
san.addEventListener('wheel', e => { if ($('lop-360') || $('lop-video') || !$('tim').hidden || e.target.closest('#ds,#loc')) return; const v = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (Math.abs(v) < 20 || Date.now() - lan < 900) return; lan = Date.now(); di(i + (v > 0 ? 1 : -1), v > 0 ? 1 : -1); }, { passive: true });
function nghieng(x, y) { const n = canh && canh.querySelector('.nghieng'); if (n && !IT) n.style.transform = `rotateY(${Math.max(-1, Math.min(1, x)) * 16}deg) rotateX(${-y * 9}deg)`; }

// Mảnh gạch vỡ bay quanh, cắt từ chính ảnh viên gạch; mảnh gần và xa thì nhòe
const bui = (() => {
  const cv = $('bui'), c = cv.getContext('2d'); let W, H, T = 1, m = [], raf = 0, t0 = 0;
  const co = () => { T = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = san.clientHeight; cv.width = W * T; cv.height = H * T; }; co(); addEventListener('resize', co);
  const manh = (anh, r, nhoe) => {
    const s = document.createElement('canvas'), R = (r + nhoe * 2) * T, k = s.getContext('2d'), n = 4 + Math.random() * 3 | 0; s.width = s.height = R * 2; if (nhoe && 'filter' in k) k.filter = `blur(${nhoe * T}px)`;
    const p = document.createElement('canvas'), q = p.getContext('2d'); p.width = p.height = R * 2; q.translate(R, R); q.beginPath();
    for (let a = 0; a < n; a++) { const g = (a + Math.random() * .5) / n * Math.PI * 2, l = r * T * (.65 + Math.random() * .35); q.lineTo(Math.cos(g) * l, Math.sin(g) * l); } q.closePath(); q.clip();
    const w = Math.min(anh.width, anh.height) * .4, x = Math.random() * (anh.width - w), y = Math.random() * (anh.height - w); q.drawImage(anh, x, y, w, w, -R, -R, R * 2, R * 2);
    q.strokeStyle = '#ffffff80'; q.lineWidth = 1.5 * T; q.stroke(); k.drawImage(p, 0, 0); return s;
  };
  const ve = t => {
    raf = 0; const dt = Math.min(.05, (t - t0) / 1000 || .016); t0 = t; c.setTransform(T, 0, 0, T, 0, 0); c.clearRect(0, 0, W, H);
    m = m.filter(o => {
      o.t += dt; if (o.t < 0) return true; const ham = Math.exp(-dt * 2.4); o.vx = o.vx * ham + o.tx * (1 - ham); o.vy = o.vy * ham + o.ty * (1 - ham); o.x += o.vx * dt; o.y += o.vy * dt; o.g += o.vg * dt;
      if (o.het) o.a -= dt * 2.5; else o.a = Math.min(1, o.a + dt * 3); if (o.a <= 0) return false; if (o.y < -60) o.y = H + 50; if (o.x < -60) o.x = W + 50; if (o.x > W + 60) o.x = -50;
      const s = o.s, r = s.width / T; c.save(); c.globalAlpha = o.a * o.mo; c.translate(o.x, o.y); c.rotate(o.g); c.scale(1, .55 + .45 * Math.cos(o.t * o.lat)); c.drawImage(s, -r / 2, -r / 2, r, r); c.restore(); return true;
    });
    chay();
  };
  const chay = () => { if (!raf && !document.hidden && m.length) raf = requestAnimationFrame(ve); };
  return { chay, doi(anh, huong) {
    if (IT || !anh.width) return; m.forEach(o => { o.het = 1; o.ty = -500; });
    const n = W > 760 ? 20 : 13;
    for (let j = 0; j < n; j++) {
      const z = Math.random(), gan = z > .8, r = gan ? 17 + Math.random() * 12 : 4 + z * 9, goc = Math.random() * Math.PI * 2, v = 180 + Math.random() * 520;
      m.push({ s: manh(anh, r, gan ? 4 : z < .25 ? 1.5 : 0), x: W / 2, y: H * .45, vx: Math.cos(goc) * v * (W > 760 ? 1.7 : 1), vy: Math.sin(goc) * v, tx: huong * -6 + Math.random() * 12 - 6, ty: -5 - z * 13, g: goc, vg: Math.random() * 1.2 - .6, lat: .5 + Math.random(), a: 0, mo: gan ? .75 : .92, t: -.5 });
    }
    chay();
  } };
})();
let hr; addEventListener('resize', () => { clearTimeout(hr); hr = setTimeout(() => { if (!canh) return; const n = dung(DS[i]); canh.replaceWith(n); canh = n; }, 200); });

// Ba nút của mỗi mẫu
khung.addEventListener('click', e => {
  const b = e.target.closest('[data-l]'), d = DS[i]; if (!b || !d) return;
  if (b.dataset.l === 'phoi') APP.phoi(d); else if (b.dataset.l === '360') mo360(d); else if (b.dataset.l === 'video') moVideo(d); else gui(d);
});
let henTin; function noi(t) { const o = $('tin-nho'); o.textContent = t; o.hidden = false; clearTimeout(henTin); henTin = setTimeout(() => { o.hidden = true; }, 3500); }
function mo360(d) {
  const o = document.createElement('div'); o.id = 'lop-360'; o.innerHTML = '<div><span></span><button type="button">Đóng</button></div><iframe allow="accelerometer; gyroscope; autoplay" title="Phòng 360 độ"></iframe>';
  o.querySelector('span').textContent = d.ten; o.querySelector('button').onclick = dong360;
  const f = o.querySelector('iframe'); f.onload = () => { try { const s = f.contentDocument.createElement('style'); s.textContent = '.x-mo-app{display:none!important}'; f.contentDocument.head.append(s); } catch (x) {} };
  f.src = new URL(link(d.h), document.baseURI).href; san.append(o); if (thanh) thanh.pause(); o.querySelector('button').focus();
}
// Gửi video: làm ngay trên máy rồi mở khung chia sẻ, khách xem trong Zalo khỏi bấm link
let huyVideo = null;
function moVideo(d) {
  if ($('lop-video')) return; let bo = false, url = ''; huyVideo = () => { bo = true; if (url) URL.revokeObjectURL(url); }; if (thanh) thanh.pause();
  const o = document.createElement('div'); o.id = 'lop-video'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Gửi video');
  o.innerHTML = '<div class="dau"><span></span><button type="button" data-v="dong">Đóng</button></div><div class="hinh"><canvas></canvas></div><p role="status">Đang làm video, đợi chút xíu</p><i class="muc"><b></b></i><div class="hang" hidden><button type="button" class="nut chinh" data-v="gui">Gửi qua Zalo</button><button type="button" class="nut" data-v="luu">Lưu video</button></div>';
  o.querySelector('span').textContent = d.ten; san.append(o); const q = s => o.querySelector(s), chu = q('p'); q('[data-v=dong]').onclick = dongVideo; q('[data-v=dong]').focus();
  const hong = t => { if (!bo) { chu.textContent = t; q('.muc').hidden = true; } };
  const nap = window.VIDEO_NB ? Promise.resolve() : new Promise((ok, loi) => { const s = document.createElement('script'); s.src = 'gach-noi-bat-video.js'; s.onload = ok; s.onerror = () => { s.remove(); loi(); }; document.head.append(s); });
  nap.then(() => VIDEO_NB.lam(d, q('canvas'), x => { q('.muc b').style.transform = `scaleX(${x})`; }, () => bo)).then(b => {
    if (bo || b === 'dung') return; if (!b) return hong('Máy này chưa làm được video. Bạn dùng nút Gửi link nha.');
    const tep = new File([b], 'gach-' + d.f + '.mp4', { type: 'video/mp4' }), v = document.createElement('video'); url = URL.createObjectURL(b);
    Object.assign(v, { src: url, muted: true, loop: true, autoplay: true, playsInline: true }); v.setAttribute('playsinline', ''); q('canvas').replaceWith(v); v.play().catch(() => {});
    const duoc = /Android|iPhone|iPad/i.test(navigator.userAgent) && navigator.canShare && navigator.canShare({ files: [tep] });
    const luu = () => { const a = document.createElement('a'); a.href = url; a.download = tep.name; document.body.append(a); a.click(); a.remove(); noi('Đã lưu video ' + tep.name); };
    q('.muc').hidden = true; q('.hang').hidden = false; chu.textContent = duoc ? 'Bấm Gửi qua Zalo rồi chọn Zalo và người nhận.' : 'Lưu video về máy, rồi kéo tệp vào khung chat Zalo.';
    q('[data-v=gui]').hidden = !duoc; q('[data-v=luu]').classList.toggle('chinh', !duoc); q('[data-v=luu]').onclick = luu;
    q('[data-v=gui]').onclick = () => navigator.share({ files: [tep] }).catch(e => { if (!e || e.name !== 'AbortError') { chu.textContent = 'Chưa mở được khung gửi. Bạn bấm Lưu video rồi gửi trong Zalo nha.'; } }); (duoc ? q('[data-v=gui]') : q('[data-v=luu]')).focus();
  }).catch(() => hong('Chưa làm được video. Bạn xem lại mạng rồi thử lại nha.'));
}
function dongVideo() { const o = $('lop-video'); if (!o) return; huyVideo(); o.remove(); if (thanh) thanh.play(); }

// Tìm mã: mẫu trong màn thì nhảy tới; trong app còn tìm được mọi mã khác
const bo = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toUpperCase(), an = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
const chiMuc = d => d.tim ||= bo([d.ma, d.ten, NHOM_NB[d.nhom], d.kt.join('X'), d.kt.join(''), d.men, d.noi].join(' ')) + ' ' + d.ma.replace(/[^A-Z0-9]/g, '');
function timMa(q) { const tu = bo(q).replace(/(\d)\s*[X×*]\s*(\d)/g, '$1X$2').split(/\s+/).filter(Boolean), lien = tu.join(''); if (!lien) return []; return HET.filter(d => chiMuc(d).includes(lien) || tu.every(t => chiMuc(d).includes(t))).sort((a, b) => b.ma.startsWith(lien) - a.ma.startsWith(lien)); }
function veTim() {
  const q = $('o-tim').value.trim(), a = q ? timMa(q) : HET, gon = m => m.replace(/-?FP|-H\+/g, ''), co = new Set(HET.map(d => gon(d.ma))), k = q && APP && APP.tim ? APP.tim(q).filter(g => !co.has(gon(g.ma))) : [];
  const dong = (thuoc, anh, ten, ma, phu) => `<button type="button" ${thuoc}><i style="${anh}"></i><span><b>${an(ten)}</b>${an(ma)}<small>${an(phu)}</small></span></button>`;
  $('kq-tim').innerHTML = (a.length ? a.map(d => dong(`data-f="${d.f}"`, oNho(d), d.ten, d.ma, `${d.kt.join('×')} cm, ${d.men}`)).join('') : '') + (k.length ? '<p>Mã khác trong app, bấm để phối</p>' + k.map(g => dong(`data-m="${an(g.ma)}"`, `background-image:url('${an(g.anh)}')`, g.ma, '', [g.kt + ' cm', g.men].filter(Boolean).join(', '))).join('') : '') || `<p>Không thấy mã “${an(q)}”. Thử gõ ít chữ hơn, ví dụ LANGBIANG hoặc 60x120.</p>`;
}
function dongTim() { $('tim').hidden = true; $('nut-tim').focus(); if (thanh) thanh.play(); }
$('nut-tim').onclick = () => { if (!$('tim').hidden) return dongTim(); $('tim').hidden = false; $('o-tim').value = ''; veTim(); $('kq-tim').scrollTop = 0; $('o-tim').focus(); if (thanh) thanh.pause(); };
$('o-tim').oninput = () => { veTim(); $('kq-tim').scrollTop = 0; }; $('tim').onsubmit = e => { e.preventDefault(); const b = $('o-tim').value.trim() && $('kq-tim').querySelector('button'); if (b) b.click(); }; $('dong-tim').onclick = dongTim;
$('kq-tim').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; if (b.dataset.m) return APP.moMa(b.dataset.m);
  const d = HET.find(x => x.f === b.dataset.f); if (!DS.includes(d)) { nhom = ''; DS = HET; veDS(); $('loc').scrollLeft = 0; i = -2; } dongTim(); const k = DS.indexOf(d); if (k !== i) di(k, k > i ? 1 : -1);
};
function dong360() { const o = $('lop-360'); if (o) o.remove(); if (thanh) thanh.play(); }
// Gửi Zalo: khung xem trước lấy ảnh og của trang noi-bat/<f>.html, khách bấm là mở đúng mẫu này
function gui(d) {
  const l = new URL('noi-bat/' + d.f + '.html', document.baseURI).href, t = `${d.ten}, mã ${d.ma}, ${d.kt[0]}×${d.kt[1]} cm, ${d.men}. Bấm link để xem gạch và phòng 360°:\n${l}`;
  const chepCu = () => { const o = document.createElement('textarea'); o.value = t; document.body.append(o); o.select(); const ok = document.execCommand('copy'); o.remove(); if (!ok) throw new Error('chép'); };
  const chep = () => (navigator.clipboard ? navigator.clipboard.writeText(t).catch(chepCu) : Promise.resolve().then(chepCu)).then(() => noi('Đã chép link, dán vào Zalo gửi khách'), () => noi('Chưa chép được, link là ' + l));
  if (/Android|iPhone|iPad/i.test(navigator.userAgent) && navigator.share) return navigator.share({ title: d.ten + ' · Phối Gạch Đồng Tâm', text: t }).catch(e => { if (!e || e.name !== 'AbortError') return chep(); });
  return chep();
}
if (APP) { $('dong').hidden = false; $('dong').onclick = () => APP.dong(); }
if (DS.length) di(APP ? 0 : Math.max(0, DS.findIndex(d => d.f === f0))); // trong app: mở từ mẫu đầu danh sách; link gửi khách: mở đúng mẫu được gửi
}
