// Màn giới thiệu tính năng mới: mở app lên, mỗi tài khoản thấy một lần cho mỗi đợt tính năng mới (Yến 25/12/2026).
//
// RA TÍNH NĂNG MỚI thì thêm một mục lên ĐẦU danh sách DS bên dưới, không phải sửa gì khác:
//   ban   số bản có tính năng này (bằng BAN trong sw.js, phải lớn hơn mọi mục cũ thì tài khoản đã xem rồi mới thấy lại)
//   ten   tên ngắn;  chu  một hai câu nói dùng để làm gì
//   hinh  1 hoặc 2 ảnh ngang (2 ảnh thì quét qua lại để so);  luot: 1 = ảnh rất ngang, lướt từ trái sang phải
//   nut   chữ trên nút dùng thử;  thu  các bước bé bot dẫn tới đúng chỗ: { bam: 'css của nút', loi: 'lời bé nói', dt: 1 = chỉ trên điện thoại, chi: 1 = chỉ cho thấy, không bấm giúp }
//   dau   1, 2, 3 = luôn đứng đầu theo thứ tự này, dù có mục mới hơn (Yến 25/12/2026: Tạo Dự Án Riêng, link 360°, bé bot); vẫn chỉ hiện với tài khoản chưa xem mục đó
//   nv    1 = không giới thiệu với tài khoản khách đại lý (tính năng họ không có)
//   khi   css phải có trên trang thì mới giới thiệu (tính năng chỉ dành cho nhân viên hoặc quản lý)
// Sửa lỗi nhỏ, thêm ảnh, thêm mã gạch thì không cần thêm mục. Mục cũ quá vài tháng thì xoá cho gọn.
// Xem thử lại lúc nào cũng được: mở app với #gioi-thieu ở cuối địa chỉ.
(function () {
'use strict';
var DS = [
  { ban: 313, ten: 'Dán hình vào bé bot, hỏi mã gì', chu: 'Chép hình viên gạch bên Zalo, Ctrl+V vào khung chat (điện thoại bấm kẹp giấy) rồi hỏi mã gì, giá, còn hàng không. Chưa chắc thì bé đưa vài mã giống nhất để bạn chọn.',
    hinh: ['gioi-thieu/dan-hinh.webp'], nut: 'Hỏi bé thử', thu: [{ bam: '#tl-nut', loi: 'Bấm vào đây rồi dán hình, hoặc bấm kẹp giấy để chọn hình nha' }] },
  { ban: 312, ten: 'Chụp viên gạch, app nhận ra mã liền', chu: 'Chụp một tấm, app báo tên mã rồi lát lên phòng, gửi link 360° cho khách được. Mã chưa có trong app thì lát bằng chính ảnh bạn chụp.',
    hinh: ['gioi-thieu/gach-tu-chup-1.webp', 'gioi-thieu/gach-tu-chup-2.webp'], nut: 'Thêm thử một mẫu', thu: [{ bam: '#buoc-dt [data-b="1"]', dt: 1 }, { bam: '#nut-gr', loi: 'Bấm vào đây rồi chụp viên gạch nha' }] },
  { ban: 306, ten: 'Hỏi bé bot: 1 thùng mấy viên, nặng bao nhiêu?', chu: 'Gõ mã gạch rồi hỏi quy cách đóng gói. Bé trả lời số viên, số m², số kg mỗi thùng, tính luôn cho cả đơn. Có cả ngói, keo, bột chà ron, sơn.',
    hinh: ['gioi-thieu/quy-cach.webp'], nut: 'Hỏi bé thử', thu: [{ bam: '#tl-nut', loi: 'Bấm vào đây rồi gõ: 50 thùng 6060SNOW002 nặng bao nhiêu kg' }] },
  { ban: 299, ten: 'Tối giản: bớt đồ nhiều hay ít tuỳ bạn', chu: 'Trong 360°, bấm Tối giản rồi chọn Vừa, Nhiều hơn hoặc Tối đa. Mỗi mức mất thêm một ít đồ, sofa, giường, bếp, bồn rửa vẫn còn.',
    hinh: ['gioi-thieu/toi-gian-muc-1.webp', 'gioi-thieu/toi-gian-muc-2.webp'], nut: 'Thử bớt đồ', thu: [{ bam: '#nut-360', loi: 'Vào xem 360° trước nha' }, { bam: '#x360 [data-bay="gon"]', loi: 'Bấm Tối giản trước nè' }, { bam: '#x360 [data-muc="2"]', loi: 'Bấm Nhiều hơn để bớt thêm đồ, Tối đa là bớt nhiều nhất nha', chi: 1 }] },
  { ban: 297, ten: 'Xem phòng lúc nắng, chiều, mưa, tối', chu: 'Trong 360° phòng khách, ngủ, bếp, tắm mẫu Sang trọng ấm, bấm Ánh sáng để đổi nắng sáng, chiều vàng, trời mưa, buổi tối bật đèn. Màu gạch chuẩn là lúc Ban ngày.',
    hinh: ['gioi-thieu/anh-sang-1.webp', 'gioi-thieu/anh-sang-2.webp'], nut: 'Thử đổi ánh sáng', thu: [{ bam: '#buoc-dt [data-b="3"]', dt: 1 }, { bam: '#phong [data-p="khach"]', loi: 'Chọn phòng khách trước nha' }, { bam: '#nut-360', loi: 'Vào 360°, mẫu Sang trọng ấm nha' }, { bam: '#x360 .x-troi', loi: 'Bấm Ánh sáng ở đây nè' }, { bam: '#x360 .x-hang-troi', loi: 'Chọn nắng, chiều, mưa hay tối. Muốn xem đúng màu gạch thì bấm Ban ngày nha', chi: 1 }] },
  { ban: 296, ten: 'Hiệu ứng tự lát nhà ngay trên khung phối', chu: 'Chọn gạch, chọn phòng rồi bấm Hiệu ứng: phòng tự lát nền, ốp tường, bày nội thất với đúng mã bạn đang phối. Gửi Zalo để khách tự xem.',
    hinh: ['gioi-thieu/xay-nha-1.webp', 'gioi-thieu/xay-nha-2.webp'], nut: 'Xem hiệu ứng', thu: [{ bam: '#nut-hu', loi: 'Nút Hiệu ứng ở đây nha' }] },
  { ban: 295, ten: 'Tự tạo và theo dõi tài khoản đại lý', chu: 'Gõ tên là có tài khoản, chép gửi Zalo. Đại lý tự phối gạch, không thấy giá. Bạn xem được ai đang dùng, hay chọn mã nào.',
    hinh: ['gioi-thieu/dai-ly.webp'], nut: 'Tạo thử', khi: '#nut-dl:not([hidden])', thu: [{ bam: '#nut-them-dt', loi: 'Trên điện thoại, nằm trong nút này', dt: 1 }, { bam: '#menu-dt [data-n="nut-dl"], #nut-dl', loi: 'Tạo tài khoản đại lý ở đây nha' }] },
  { ban: 288, ten: 'Gạch nổi bật: hơn 90 mã, gửi video cho khách', chu: 'Chọn theo loại gạch hoặc tìm mã. Ưng mẫu nào bấm Gửi video: gạch xoay vào, phòng lát dần hiện ra, khách xem ngay trong Zalo.',
    hinh: ['gioi-thieu/noi-bat-1.webp', 'gioi-thieu/noi-bat-2.webp'], nut: 'Xem gạch nổi bật', thu: [{ bam: '#nut-them-dt', loi: 'Trên điện thoại, nằm trong nút này', dt: 1 }, { bam: '#menu-dt [data-n="m-nb"], #m-nb, #xem-nb', loi: 'Gạch nổi bật ở đây nha' }] },
  { ban: 287, ten: 'Thử mưa ngoài sân', chu: 'Khách hỏi gạch sân lúc mưa ra sao? Bấm một cái là trời mưa, gạch sẫm lại, bóng nước, soi hình căn nhà.',
    hinh: ['gioi-thieu/mua-1.webp', 'gioi-thieu/mua-2.webp'], nut: 'Thử mưa', thu: [{ bam: '#buoc-dt [data-b="3"]', dt: 1 }, { bam: '#phong [data-mt]', loi: 'Vào Mặt tiền & sân vườn nè' }, { bam: '#mt-ds [data-c="m17"]' }, { bam: '#mt-360', loi: 'Vào 360° rồi bấm Thử mưa nha', chi: 1 }] },
  { ban: 287, ten: 'Đổi mã là thấy lát từng viên', chu: 'Trong 360°, gạch mới tự lát lan ra khắp nền hoặc tường. Khách thấy rõ mình vừa đổi gì.',
    hinh: ['gioi-thieu/lat-lan.webp'], nut: 'Đổi thử một mã', thu: [{ bam: '#nut-360', loi: 'Vào 360° rồi chọn mã khác nha' }] },
  { ban: 282, ten: 'Chế độ Tối giản trong 360°', chu: 'Bớt thảm, đèn cây, tranh, kệ, vẫn giữ sofa, giường, bàn ăn, bồn rửa. Phòng thoáng, khách nhìn rõ gạch hơn.',
    hinh: ['gioi-thieu/toi-gian-1.webp', 'gioi-thieu/toi-gian-2.webp'], nut: 'Thử Tối giản', thu: [{ bam: '#nut-360', loi: 'Vào xem 360° trước nha' }, { bam: '#x360 [data-bay="gon"]', loi: 'Bấm Tối giản để bớt đồ, bấm Đủ đồ là hiện lại nha', chi: 1 }] },
  { ban: 280, ten: 'Hai nhà vệ sinh đủ đồ, quay hướng nào cũng đẹp', chu: 'Thêm cửa gỗ sồi, tranh, kệ khăn, giỏ mây, cây xanh ngoài cửa sổ. Gạch bóng soi êm hơn, nền sáng nhìn rõ vân.',
    hinh: ['phong-cach-lon/mau-wc.webp', 'phong-cach-lon/mau-vs.webp'], nut: 'Xem nhà vệ sinh', thu: [{ bam: '#buoc-dt [data-b="2"]', dt: 1 }, { bam: '#m-tv, #xem-tv', loi: 'Mẫu mới nằm đầu Thư viện nha' }, { bam: '#tv-ds [data-ap="wc/wc"]', loi: 'Bấm đây để phối gạch cho phòng này' }] },
  { ban: 254, ten: 'Bếp, phòng tắm 360° đủ đồ như nhà thật', chu: 'Cả 8 phong cách, xoay hướng nào cũng có đồ: góc cà phê, bộ trà, kệ, tranh, tủ treo, khăn. Gạch tường vẫn thấy rõ.',
    hinh: ['phong-cach-lon/mau-bep-sangam.webp', 'phong-cach-lon/mau-tam-marblekim.webp'], nut: 'Xem trong Thư viện', thu: [{ bam: '#buoc-dt [data-b="2"]', dt: 1 }, { bam: '#m-tv, #xem-tv', loi: 'Mẫu mới nằm đầu Thư viện nha' }] },
  { ban: 245, ten: 'Phòng khách, phòng ngủ 360° đầy đặn hơn', chu: 'Cả 8 phong cách có thêm thảm, đèn cây, ghế đọc sách, tranh treo tường. Muốn khách nhìn trọn nền gạch thì bấm Phòng trống.',
    hinh: ['phong-cach-lon/mau-khach-luxury.webp', 'phong-cach-lon/mau-ngu-indochine.webp'], nut: 'Xem trong Thư viện', thu: [{ bam: '#buoc-dt [data-b="2"]', dt: 1 }, { bam: '#m-tv, #xem-tv', loi: 'Mẫu mới nằm đầu Thư viện nha' }] },
  { ban: 244, nv: 1, ten: 'Bé bot đọc file doanh thu, trả lời và làm báo cáo', chu: 'Gửi file SAP một lần là bé nhớ. Hỏi "doanh thu kv27 tháng 11 là bao nhiêu" bé cộng ngay, cần file Excel thì bé xuất đúng mẫu',
    hinh: ['gioi-thieu/bao-cao.webp'], nut: 'Mở bé bot', thu: [{ bam: '#tl-nut', loi: 'Bấm vào bé nè' }, { bam: '#tl-tep', loi: 'Bấm kẹp giấy rồi chọn file doanh thu nha', chi: 1 }] },
  { ban: 235, ten: '360° nhà mặt tiền thẳng và thật hơn, thêm tường nhà sân giàn gỗ', chu: 'Xoay hướng nào mặt đường, mái, tường cũng thẳng, lá cây rõ. Mảng tường nâu ở sân giàn gỗ giờ chọn được gạch Đồng Tâm',
    hinh: ['phong-cach-lon/mau-m18n.webp'], nut: 'Vào xem sân', thu: [{ bam: '#buoc-dt [data-b="3"]', dt: 1 }, { bam: '#phong [data-mt]', loi: 'Vào Mặt tiền & sân vườn nè' }, { bam: '#mt-ds [data-c="m18"]' }, { bam: '#mt-360', loi: 'Bấm 360° rồi chọn Tường nhà để đổi gạch nha', chi: 1 }] },
  { ban: 228, ten: '360° của 8 nhà thật hơn, chọn được thêm gạch', chu: 'Đứng giữa sân nhìn quanh: gạch phủ kín bậc thềm, tường rào ốp được gạch Đồng Tâm, cây lá rõ hơn',
    hinh: ['phong-cach-lon/mau-m03g.webp', 'phong-cach-lon/mau-m10g.webp'], nut: 'Vào xem 360°', thu: [{ bam: '#buoc-dt [data-b="3"]', dt: 1 }, { bam: '#phong [data-mt]', loi: 'Vào Mặt tiền & sân vườn nè' }, { bam: '#mt-ds [data-c="m10"]' }, { bam: '#mt-360', loi: 'Bấm 360° rồi chọn từng vùng để đổi gạch nha', chi: 1 }] },
  { ban: 226, ten: '8 nhà nữa thật hơn, sân giàn gỗ đổi gạch được trong 360°', chu: 'Cây lá, đèn, cửa như ảnh thật, gạch rõ vân, đúng kích thước. Vào 360° sân giàn gỗ chọn được gạch sân, lối đi, mặt bậc và tường',
    hinh: ['phong-cach-lon/mau-m12g.webp', 'phong-cach-lon/mau-m13g.webp'], nut: 'Vào xem sân', thu: [{ bam: '#buoc-dt [data-b="3"]', dt: 1 }, { bam: '#phong [data-mt]', loi: 'Vào Mặt tiền & sân vườn nè' }, { bam: '#mt-ds [data-c="m18"]' }, { bam: '#mt-360', loi: 'Bấm 360° rồi chọn từng vùng để đổi gạch nha', chi: 1 }] },
  { ban: 225, ten: '5 mặt tiền thật hơn, chọn được thêm gạch', chu: '3 nhà cấp 4 và 2 nhà phố 3 tầng: cây lá đủ như ảnh thật, gạch rõ vân. Tam cấp, bồn cây và mảng điểm nhấn chọn được mã riêng',
    hinh: ['phong-cach-lon/mau-m05g.webp', 'phong-cach-lon/mau-m07g.webp'], nut: 'Vào xem nhà', thu: [{ bam: '#buoc-dt [data-b="3"]', dt: 1 }, { bam: '#phong [data-mt]', loi: 'Vào Mặt tiền & sân vườn nè' }, { bam: '#mt-ds [data-c="m05"]', loi: 'Chọn nhà rồi bấm từng vùng để đổi gạch nha' }] },
  { ban: 223, ten: 'Thân cột nhà mái ngói xanh ốp gạch', chu: 'Hai thân cột hiên giờ ốp gạch luôn, bấm Thân cột hiên trong bảng để chọn mã riêng, xem được cả hình thường và 360°',
    hinh: ['phong-cach-lon/mau-m19h.webp'], nut: 'Vào xem nhà', thu: [{ bam: '#buoc-dt [data-b="3"]', dt: 1 }, { bam: '#phong [data-mt]', loi: 'Vào Mặt tiền & sân vườn nè' }, { bam: '#mt-ds [data-c="m19"]' }, { bam: '#mt-360', loi: 'Bấm 360° để đứng ngắm xung quanh nha', chi: 1 }] },
  { ban: 218, ten: 'Nhà cột đá nâu bóng, nét hơn', chu: 'Tường, cột, tam cấp, mặt thềm và sân đều chọn được mã gạch, vân rõ, có soi bóng',
    hinh: ['phong-cach-lon/mau-m04n.webp'], nut: 'Vào xem nhà', thu: [{ bam: '#buoc-dt [data-b="3"]', dt: 1 }, { bam: '#phong [data-mt]', loi: 'Vào Mặt tiền & sân vườn nè' }, { bam: '#mt-ds [data-c="m04"]' }, { bam: '#mt-360', loi: 'Bấm 360° để đứng ngắm xung quanh nha', chi: 1 }] },
  { ban: 218, ten: 'Sân giàn gỗ thật hơn, đổi được 4 chỗ gạch', chu: 'Sân, lối đi, mặt bậc và tường đều chọn được mã, màu gạch theo đúng viên gốc',
    hinh: ['phong-cach-lon/mau-m18n.webp'], nut: 'Vào xem nhà', thu: [{ bam: '#buoc-dt [data-b="3"]', dt: 1 }, { bam: '#phong [data-mt]', loi: 'Vào Mặt tiền & sân vườn nè' }, { bam: '#mt-ds [data-c="m18"]' }, { bam: '#mt-360', loi: 'Bấm 360° để đứng ngắm xung quanh nha', chi: 1 }] },
  { ban: 214, ten: 'Nhà mái Thái dựng mới', chu: 'Sân rộng, mái ngói, chọn được gạch cổng, chân rào, tam cấp, tường, vỉa hè',
    hinh: ['phong-cach-lon/mau-m16g.webp'], nut: 'Vào xem nhà', thu: [{ bam: '#buoc-dt [data-b="3"]', dt: 1 }, { bam: '#phong [data-mt]', loi: 'Vào Mặt tiền & sân vườn nè' }, { bam: '#mt-ds [data-c="m16"]' }, { bam: '#mt-360', loi: 'Bấm 360° để đứng ngắm xung quanh nha', chi: 1 }] },
  { ban: 211, ten: 'Nhà mái ngói xanh dựng mới', chu: 'Nhìn thẳng chính diện, thấy rõ nhà và mái ngói. Chọn được gạch cho cả hàng cột rào, chân rào, tam cấp, chân trụ, tường và nền sân, đổi được màu ngói.',
    hinh: ['phong-cach-lon/mau-m19b.webp'], nut: 'Vào xem nhà', thu: [{ bam: '#buoc-dt [data-b="3"]', dt: 1 }, { bam: '#phong [data-mt]', loi: 'Vào Mặt tiền & sân vườn nè' }, { bam: '#mt-ds [data-c="m19"]' }, { bam: '#mt-360', loi: 'Bấm 360° để đứng giữa sân nha', chi: 1 }] },
  { ban: 206, ten: 'Nhà mái ngói đỏ dựng mới', chu: 'Cả nhà, vườn cây và bầu trời dựng lại từ đầu. Giờ chọn được gạch cho sân, tam cấp, thành bậc, chân tường và tường mặt tiền, đổi được cả màu ngói.',
    hinh: ['phong-cach-lon/mau-m17c.webp'], nut: 'Vào xem nhà', thu: [{ bam: '#buoc-dt [data-b="3"]', dt: 1 }, { bam: '#phong [data-mt]', loi: 'Vào Mặt tiền & sân vườn nè' }, { bam: '#mt-ds [data-c="m17"]' }, { bam: '#mt-360', loi: 'Bấm 360° để đứng giữa sân nha', chi: 1 }] },
  { ban: 203, ten: 'Bộ sưu tập của bạn', chu: 'Ưng bộ nào bấm Lưu bộ đó, ngay trên hình phối, trong màn 360° và ở Mặt tiền, sân vườn. Bấm Lưu, Tải ảnh hay Gửi link 360° đều cất vào Bộ sưu tập của bạn trên menu.',
    hinh: ['gioi-thieu/nut-luu.webp'], nut: 'Chỉ mình nút Lưu', thu: [{ bam: '#nut-luu-hinh', loi: 'Bấm trái tim này để lưu bộ đang xem', chi: 1 }, { bam: '#nut-360', loi: 'Trong 360° cũng có nút Lưu nha' }, { bam: '#x360 .x-luu', loi: 'Lưu đúng góc đang nhìn nè', chi: 1 }] },
  { ban: 187, ten: 'Ba sân vườn 360° như thật', chu: 'Như đang đứng giữa sân: xoay một vòng, đổi gạch ngay trước mắt khách. Hai nhà mái ngói đổi được cả màu ngói.',
    hinh: ['phong-cach-lon/mau-m17c.webp', 'phong-cach-lon/mau-m19b.webp'], nut: 'Xem trong Thư viện', thu: [{ bam: '#buoc-dt [data-b="2"]', dt: 1 }, { bam: '#m-tv, #xem-tv', loi: 'Ba mẫu mới nằm đầu Thư viện' }, { bam: '#tv-ds [data-ap="mt/m17"]', loi: 'Bấm đây để đổi gạch sân này' }] },
  { ban: 186, ten: 'Mặt tiền, sân vườn thật hơn', chu: '15 mẫu nhà có nắng, bóng cây, đường ron và sắc độ từng viên như sân lát thật, cả hình thường lẫn 360°.',
    hinh: ['gioi-thieu/nang-1.webp', 'gioi-thieu/nang-2.webp'], nut: 'Xem mặt tiền', thu: [{ bam: '#buoc-dt [data-b="3"]', dt: 1 }, { bam: '#phong [data-mt]', loi: 'Vào Mặt tiền & sân vườn nè' }, { bam: '#mt-ds [data-c="m10"]' }, { bam: '#mt-360', loi: 'Vào xem 360° nha', chi: 1 }] },
  { ban: 185, ten: 'Sân vườn 360° mới', chu: 'Nhà vườn mái Thái được dựng lại từ đầu: từng viên gạch, viên ngói, bậc tam cấp và cây xanh. Đứng ngoài cổng hay vào giữa sân đều xoay xem được.',
    hinh: ['phong-cach-lon/mau-m16.webp'], nut: 'Vào xem sân', thu: [{ bam: '#buoc-dt [data-b="3"]', dt: 1 }, { bam: '#phong [data-mt]', loi: 'Vào Mặt tiền & sân vườn nè' }, { bam: '#mt-ds [data-c="m16"]' }, { bam: '#mt-360', loi: 'Bấm Xem 360° rồi vào sân nha' }] },
  { ban: 178, dau: 2, ten: 'Gửi link 360° cho khách', chu: 'Phối xong, gửi khách một đường link. Khách mở trên điện thoại là xoay xem khắp phòng, có nhạc nhẹ, không cần cài app hay đăng nhập.',
    hinh: ['gioi-thieu/link-360.webp'], nut: 'Xem nút gửi link', thu: [{ bam: '#nut-360', loi: 'Vào xem 360° trước nha' }, { bam: '#x360 .x-link', loi: 'Bấm nút này để gửi link cho khách', chi: 1 }] },
  { ban: 178, nv: 1, dau: 3, ten: 'Bé bot trả lời giúp bạn', chu: 'Hỏi giá, tồn kho, lịch nhập hàng hay cách dùng app, gõ chữ hoặc nói đều được. Bé còn soạn sẵn hình gạch để gửi khách.',
    hinh: ['gioi-thieu/be-bot.webp'], nut: 'Hỏi bé bot', thu: [{ bam: '#tl-nut', loi: 'Bé bot ở đây nha' }] },
  { ban: 177, ten: 'Nhà vệ sinh tủ gỗ 360°', chu: 'Mẫu nhà vệ sinh mới: tủ gỗ, chậu đá, vòi sen. Đổi mã nào thì gạch trong gương đổi theo mã đó.',
    hinh: ['gioi-thieu/ve-sinh-1.webp', 'gioi-thieu/ve-sinh-2.webp'], nut: 'Xem nhà vệ sinh', thu: [{ bam: '#buoc-dt [data-b="2"]', dt: 1 }, { bam: '#m-tv, #xem-tv', loi: 'Mẫu mới nằm đầu Thư viện' }, { bam: '#tv-ds [data-ap="wc/vs"]', loi: 'Bấm đây để phối gạch cho phòng này' }, { bam: '#nut-360', loi: 'Rồi vào xem 360° nha' }] },
  { ban: 173, ten: 'Thư viện đủ mẫu, mẫu mới lên đầu', chu: 'Nhà vệ sinh nhỏ, dự án riêng, mặt tiền, sân vườn, phòng 360° đều có hình trong Thư viện. Bấm vào mẫu là mở ra phối gạch ngay.',
    hinh: ['phong-cach-lon/mau-m12.webp', 'phong-cach-lon/mau-tam-sangam.webp'], nut: 'Mở Thư viện', thu: [{ bam: '#buoc-dt [data-b="2"]', dt: 1 }, { bam: '#m-tv, #xem-tv', loi: 'Thư viện ở đây nha' }] },
  { ban: 171, ten: 'Đổi màu mái ngói', chu: 'Hai nhà mái Thái chọn được 24 mẫu ngói. Khách thấy ngay mái mới đi với gạch sân và gạch ốp ra sao.',
    hinh: ['gioi-thieu/ngoi-1.webp', 'gioi-thieu/ngoi-2.webp'], nut: 'Thử đổi ngói',
    thu: [{ bam: '#buoc-dt [data-b="3"]', dt: 1 }, { bam: '#phong [data-mt]', loi: 'Vào Mặt tiền & sân vườn nè' }, { bam: '#mt-ds [data-c="m16"]' }, { bam: '#mt-vung [data-v="ngoi"]', loi: 'Bấm ô Mái ngói để đổi màu' }] },
  { ban: 170, ten: 'Phòng 360° chân thật hơn', chu: 'Bốn phòng Sang trọng ấm có nội thất mới: vải, gỗ, đá rõ từng chi tiết.',
    hinh: ['gioi-thieu/phong-360.webp'], luot: 1, nut: 'Vào phòng 360°', thu: [{ bam: '#nut-360', loi: 'Nút 360° ở đây nha' }] },
  { ban: 165, dau: 1, ten: 'Tạo Dự Án Riêng', chu: 'Chọn căn hộ, nhà ở hoặc phòng trống, đặt tên công trình của khách rồi phối gạch riêng cho công trình đó.',
    hinh: ['og/nhago-sangam.jpg', 'og/canho-sangam.jpg'], nut: 'Tạo dự án thử',
    thu: [{ bam: '#nut-them-dt', loi: 'Trên điện thoại, nằm trong nút này', dt: 1 }, { bam: '#menu-dt [data-n="nut-da"], #m-da, #nut-da', loi: 'Tạo Dự Án Riêng ở đây nha' }] },
  { ban: 155, ten: 'Báo giá biết còn hàng hay không', chu: 'Gõ mã và số m², app báo đủ hàng, thiếu hay hết hàng. Chỉ bạn thấy, khách không thấy.',
    hinh: ['gioi-thieu/bao-gia-kho.webp'], nut: 'Mở Báo giá', khi: '#nut-bg:not([hidden])', thu: [{ bam: '#nut-bg', loi: 'Báo giá ở đây nha' }] }
];
var TOI_DA = 5; // lâu ngày mới mở app cũng chỉ giới thiệu bấy nhiêu mục mới nhất
var EM = matchMedia('(prefers-reduced-motion: reduce)').matches, XEM_THU = location.hash === '#gioi-thieu';

function tk() { try { return JSON.parse(localStorage.getItem('pg_tk')) || {}; } catch (e) { return {}; } }
function khoa() { return 'pg_moi_' + String(tk().u || '').toLowerCase(); }
function daXem() { try { return +localStorage.getItem(khoa()) || 0; } catch (e) { return 0; } }
function nhoXem() { try { localStorage.setItem(khoa(), String(Math.max(daXem(), DS[0].ban))); } catch (e) {} }
function chuaXem() { var n = XEM_THU ? 0 : daXem(); return DS.filter(function (m) { return m.ban > n && !(m.nv && DangNhap.khach()) && (!m.khi || document.querySelector(m.khi)); }).sort(function (a, b) { return (a.dau || 99) - (b.dau || 99); }).slice(0, TOI_DA); }
function hien(e) { return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; }

function kieu() {
  if (document.getElementById('gt-css')) return; var s = document.createElement('style'); s.id = 'gt-css'; s.textContent =
  '#gt{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:16px;border:0;overflow:auto;background:radial-gradient(120% 90% at 50% 0,rgba(52,44,30,.94),rgba(10,12,15,.97) 62%);color:#F3EEE4;font-family:inherit;box-shadow:none;border-radius:0}'
  + '#gt::backdrop{background:#0b0d10}#gt[open]{display:flex;animation:gt-hien .35s ease-out}#gt.tat{opacity:0;transition:opacity .22s}#gt canvas{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0}'
  // Màn mở đầu: bé bot bay vào, vòng sáng nở ra, dòng chữ hiện lên
  + '#gt .gt-mo{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:24px;text-align:center;z-index:2;transition:opacity .3s,transform .45s}#gt .gt-mo.di{opacity:0;transform:scale(1.08);pointer-events:none}'
  + '#gt .gt-be{position:relative;width:132px;height:132px}#gt .gt-be img{position:relative;width:100%;height:100%;border-radius:50%;box-shadow:0 14px 44px rgba(0,0,0,.5);animation:gt-bay .8s cubic-bezier(.2,1.4,.4,1) both}#gt .gt-be:before,#gt .gt-be:after{content:"";position:absolute;inset:0;border-radius:50%;border:2px solid #E9CC93;opacity:0;animation:gt-vong 1.5s .45s ease-out}#gt .gt-be:after{animation-delay:.7s}'
  + '#gt .gt-mo h2{margin:0;font:700 clamp(26px,5vw,42px)/1.25 "Playfair Display",Georgia,serif;color:#F3DDAA;animation:gt-len .5s .4s both}#gt .gt-mo p{margin:0;font-size:17px;animation:gt-len .5s .55s both}'
  // Thẻ giới thiệu
  + '#gt .gt-the{position:relative;z-index:1;margin:auto;width:100%;max-width:min(780px,calc((100vh - 250px)*1.78));min-width:min(100%,460px);border-radius:22px;overflow:hidden;background:#1A1D21;box-shadow:0 30px 90px rgba(0,0,0,.6),0 0 0 1px rgba(233,204,147,.28);animation:gt-the .55s cubic-bezier(.2,1.1,.3,1) both}'
  + '#gt .gt-hinh{position:relative;aspect-ratio:16/9;overflow:hidden;background:#0e1013}#gt .gt-hinh img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;animation:gt-gan 7s ease-out both}#gt .gt-hinh img.luot{width:auto;max-width:none;height:100%;animation:gt-luot 9s ease-in-out infinite alternate}'
  + '#gt .gt-hinh img.quet{animation:gt-quet 5s .9s ease-in-out infinite both}#gt .gt-vach{position:absolute;top:0;bottom:0;left:0;width:3px;margin-left:-1px;background:linear-gradient(#FFF3D2,#E9CC93);box-shadow:0 0 18px 3px rgba(240,214,156,.75);animation:gt-vach 5s .9s ease-in-out infinite both}'
  + '#gt .gt-loe{position:absolute;inset:0;background:linear-gradient(105deg,transparent 38%,rgba(255,244,214,.5) 50%,transparent 62%);transform:translateX(-100%);animation:gt-loe 1s .25s ease-out}'
  + '#gt .gt-moi{position:absolute;left:16px;top:16px;padding:6px 13px;border-radius:999px;background:linear-gradient(180deg,#F3DDAA,#D0A862);color:#14161a;font-size:13px;font-weight:700;animation:gt-nay .5s .3s cubic-bezier(.2,1.6,.4,1) both}'
  + '#gt .gt-x{position:absolute;right:12px;top:12px;min-height:44px;padding:0 18px;border:0;border-radius:999px;background:rgba(14,16,19,.78);color:#fff;font-weight:600;font-size:14px;line-height:1;font-family:inherit;cursor:pointer;z-index:2}'
  + '#gt .gt-chu{padding:20px 24px 22px}#gt h3{margin:0 0 8px;font:700 clamp(22px,3.4vw,29px)/1.3 "Playfair Display",Georgia,serif;color:#F3DDAA;outline:0;animation:gt-len .45s .12s both}#gt .gt-chu p{margin:0;min-height:3.1em;font-size:16px;line-height:1.55;color:#E4DED2;animation:gt-len .45s .2s both}'
  + '#gt .gt-day{display:flex;align-items:center;gap:12px;margin-top:18px}#gt .gt-cham{display:flex;gap:7px;margin-right:auto}#gt .gt-cham i{width:9px;height:9px;border-radius:9px;background:rgba(243,221,170,.3);transition:width .3s,background .3s}#gt .gt-cham i.nay{width:28px;background:#E9CC93}'
  + '#gt .gt-day button{min-height:48px;padding:0 22px;border-radius:12px;font-weight:600;font-size:15.5px;line-height:1.2;font-family:inherit;cursor:pointer;white-space:nowrap}#gt .gt-thu{border:1px solid rgba(233,204,147,.55);background:none;color:#F3DDAA}#gt .gt-tiep{border:0;background:linear-gradient(180deg,#F3DDAA,#D0A862);color:#14161a}'
  + '#gt button:focus-visible{outline:3px solid #fff;outline-offset:2px}'
  + '@media(max-width:560px){#gt{padding:12px}#gt .gt-the{min-width:0;max-width:none}#gt .gt-hinh{aspect-ratio:4/3}#gt .gt-chu{padding:18px 18px 20px}#gt .gt-chu p{min-height:6.2em}#gt .gt-day{flex-wrap:wrap}#gt .gt-cham{width:100%;justify-content:center;margin:0 0 4px}#gt .gt-day button{flex:1 1 0;padding:0 10px}}'
  + '@media(max-height:520px) and (min-width:561px){#gt .gt-the{display:flex;max-width:860px}#gt .gt-hinh{flex:0 0 46%;aspect-ratio:auto}#gt .gt-chu{flex:1}#gt .gt-x{background:#2b2f35}#gt h3{padding-right:90px}}'
  // Vòng sáng chỉ đúng nút lúc dùng thử
  + '#gt-chi{position:fixed;z-index:2147483000;border-radius:14px;pointer-events:none;box-shadow:0 0 0 3px #E9CC93,0 0 0 200vmax rgba(8,10,12,.62);animation:gt-tho .8s ease-in-out infinite alternate}#gt-loi{position:fixed;z-index:2147483001;display:flex;align-items:center;gap:10px;width:max-content;max-width:min(330px,calc(100vw - 20px));padding:8px 16px 8px 8px;border-radius:999px;background:#F3DDAA;color:#14161a;font-weight:600;font-size:15px;line-height:1.35;pointer-events:none;box-shadow:0 12px 34px rgba(0,0,0,.45);animation:gt-nay .4s cubic-bezier(.2,1.5,.4,1) both}#gt-loi img{width:40px;height:40px;border-radius:50%;flex:none}'
  + 'body:has(#gt-chi) #x360 .x-tin{visibility:hidden}'
  + '@keyframes gt-hien{from{opacity:0}}@keyframes gt-bay{from{opacity:0;transform:translateY(-60vh) rotate(-25deg) scale(.6)}}@keyframes gt-vong{0%{opacity:.9;transform:scale(1)}100%{opacity:0;transform:scale(2.5)}}@keyframes gt-len{from{opacity:0;transform:translateY(16px)}}@keyframes gt-the{from{opacity:0;transform:translateY(46px) scale(.94)}}'
  + '@keyframes gt-gan{from{transform:scale(1.12)}}@keyframes gt-luot{from{transform:translateX(0)}to{transform:translateX(calc(var(--du,0px)*-1))}}@keyframes gt-quet{0%,12%{clip-path:inset(0 100% 0 0)}45%,62%{clip-path:inset(0 0 0 0)}95%,100%{clip-path:inset(0 100% 0 0)}}@keyframes gt-vach{0%,12%{left:0}45%,62%{left:100%}95%,100%{left:0}}@keyframes gt-loe{to{transform:translateX(100%)}}@keyframes gt-nay{from{opacity:0;transform:scale(.4)}}@keyframes gt-tho{to{box-shadow:0 0 0 7px #E9CC93,0 0 0 200vmax rgba(8,10,12,.62)}}'
  + '@media(prefers-reduced-motion:reduce){#gt *,#gt[open],#gt-chi,#gt-loi{animation:none!important;transition:none!important}#gt .gt-hinh img.quet{clip-path:inset(0 0 0 50%)}#gt .gt-vach{left:50%}}';
  document.head.appendChild(s);
}

// Giấy vàng bay một đợt rồi tự dừng, không vẽ mãi cho máy khỏi nóng
function phao(cv) {
  if (EM) return; var t = Math.min(devicePixelRatio || 1, 2), W = cv.width = innerWidth * t, H = cv.height = innerHeight * t, g = cv.getContext('2d'), MAU = ['#F3DDAA', '#D0A862', '#FFF6DF', '#B4603C', '#8FB3A3'], ds = [], dau = 0;
  for (var i = 0; i < (W / t < 700 ? 70 : 130); i++) { var trai = i % 2; ds.push({ x: trai ? -10 : W + 10, y: H * (.55 + Math.random() * .3), vx: (trai ? 1 : -1) * W * (.15 + Math.random() * .65), vy: -H * (.65 + Math.random() * .75), r: (4 + Math.random() * 6) * t, q: Math.random() * 6, vq: (Math.random() - .5) * 12, m: MAU[i % 5] }); }
  requestAnimationFrame(function ve(luc) {
    if (!cv.isConnected) return; dau = dau || luc; var s = (luc - dau) / 1000; g.clearRect(0, 0, W, H); if (s > 3.2) return;
    g.globalAlpha = Math.min(1, (3.2 - s) / .8);
    ds.forEach(function (o) { g.save(); g.translate(o.x + o.vx * s * (1 - s * .12), o.y + o.vy * s + H * .62 * s * s); g.rotate(o.q + o.vq * s); g.scale(1, Math.abs(Math.cos(o.q + s * 7)) + .15); g.fillStyle = o.m; g.fillRect(-o.r, -o.r / 2, o.r * 2, o.r); g.restore(); });
    requestAnimationFrame(ve);
  });
}

function mo(ds) {
  kieu(); var d = document.createElement('dialog'), n = 0, dangThe = false, dong = false, truoc = document.activeElement;
  d.id = 'gt'; d.setAttribute('aria-label', 'Giới thiệu tính năng mới');
  d.innerHTML = '<div class="gt-mo"><div class="gt-be"><img src="tro-ly.webp" alt=""></div><h2></h2><p></p></div><canvas aria-hidden="true"></canvas>';
  var ten = String(tk().ten || '').trim(), man = d.querySelector('.gt-mo');
  man.querySelector('h2').textContent = 'Chào ' + (ten || 'bạn') + '!'; man.querySelector('p').textContent = ds.length > 1 ? 'App vừa có ' + ds.length + ' điều mới, xem nhanh nha' : 'App vừa có một điều mới, xem nhanh nha';
  document.body.appendChild(d); d.showModal(); phao(d.querySelector('canvas'));
  ds.forEach(function (m) { m.hinh.forEach(function (h) { new Image().src = h; }); });

  function xong(thu) {
    if (dong) return; dong = true; nhoXem(); document.removeEventListener('keydown', phim, true); d.classList.add('tat');
    if (XEM_THU) { XEM_THU = false; history.replaceState(null, '', location.pathname + location.search); }
    setTimeout(function () { d.close(); d.remove(); if (thu) dan(thu); else if (truoc && truoc.focus) truoc.focus({ preventScroll: true }); }, EM ? 0 : 220);
  }
  function the() {
    if (dong) return; dangThe = true; man.classList.add('di'); var m = ds[n], cu = d.querySelector('.gt-the'), t = document.createElement('section'), h, cuoi = n === ds.length - 1;
    t.className = 'gt-the'; t.innerHTML = '<div class="gt-hinh"></div><button type="button" class="gt-x"></button><div class="gt-chu"><h3 tabindex="-1"></h3><p></p><div class="gt-day"><span class="gt-cham" role="img"></span><button type="button" class="gt-thu"></button><button type="button" class="gt-tiep"></button></div></div>';
    h = t.firstChild; m.hinh.forEach(function (s, i) { var a = new Image(); a.alt = ''; a.src = s; a.draggable = false; h.appendChild(a); if (m.hinh.length > 1) a.style.animation = i ? '' : 'none'; if (i) a.className = 'quet';
      if (m.luot) { a.className = 'luot'; var du = function () { a.style.setProperty('--du', Math.max(0, a.offsetWidth - h.offsetWidth) + 'px'); }; if (a.complete) requestAnimationFrame(du); else a.onload = du; } });
    h.insertAdjacentHTML('beforeend', (m.hinh.length > 1 ? '<span class="gt-vach"></span>' : '') + '<span class="gt-loe"></span><span class="gt-moi">Mới</span>');
    t.querySelector('.gt-x').textContent = cuoi ? 'Đóng' : 'Bỏ qua'; t.querySelector('h3').textContent = m.ten; t.querySelector('p').textContent = m.chu;
    var c = t.querySelector('.gt-cham'); c.setAttribute('aria-label', 'Mục ' + (n + 1) + ' trên ' + ds.length); if (ds.length > 1) ds.forEach(function (x, i) { var o = document.createElement('i'); if (i === n) o.className = 'nay'; c.appendChild(o); });
    var b = t.querySelector('.gt-thu'), k = t.querySelector('.gt-tiep'); b.textContent = m.nut || 'Dùng thử'; b.hidden = !m.thu; k.textContent = cuoi ? 'Bắt đầu phối gạch' : 'Tiếp theo';
    b.onclick = function () { xong(m.thu); }; k.onclick = function () { if (cuoi) xong(); else sang(1); }; t.querySelector('.gt-x').onclick = function () { xong(); };
    if (cu) cu.replaceWith(t); else d.appendChild(t); t.querySelector('h3').focus({ preventScroll: true }); d.scrollTop = 0;
  }
  function sang(b) { if (!dangThe || dong || n + b < 0 || n + b >= ds.length) return; n += b; the(); }
  function phim(e) { if (e.key === 'ArrowRight') sang(1); else if (e.key === 'ArrowLeft') sang(-1); }
  document.addEventListener('keydown', phim, true); d.addEventListener('cancel', function (e) { e.preventDefault(); xong(); });
  man.onclick = function () { if (!dangThe) the(); }; setTimeout(function () { if (!dangThe) the(); }, EM ? 900 : 2100);
  var x0 = null, y0 = 0; d.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  d.addEventListener('touchend', function (e) { if (x0 == null) return; var x = e.changedTouches[0].clientX - x0, y = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(y) * 1.5) sang(x < 0 ? 1 : -1); }, { passive: true });
}

// Dùng thử: bé bot chỉ đúng nút rồi tự bấm giúp, để lần sau người dùng tự tìm được. Người dùng chạm vào đâu đó thì thôi ngay
function dan(buoc) {
  var ngung = false, dt = document.documentElement.classList.contains('co-dt'), ds = buoc.filter(function (b) { return !b.dt || dt; });
  function nguoiCham(e) { if (e.isTrusted) { ngung = true; don(); document.removeEventListener('pointerdown', nguoiCham, true); } }
  function don() { ['gt-chi', 'gt-loi'].forEach(function (i) { var e = document.getElementById(i); if (e) e.remove(); }); }
  document.addEventListener('pointerdown', nguoiCham, true);
  (function lam(i) {
    if (ngung) return; if (i >= ds.length) return document.removeEventListener('pointerdown', nguoiCham, true);
    var b = ds[i], het = Date.now() + 15000;
    (function tim() {
      if (ngung) return; var nut = function () { return [].filter.call(document.querySelectorAll(b.bam), hien)[0]; }, e = nut();
      if (!e) { if (Date.now() < het) setTimeout(tim, 120); else lam(ds.length); return; }
      if (!b.loi) { e.click(); return setTimeout(function () { lam(i + 1); }, 250); }
      e.scrollIntoView({ block: 'center', inline: 'center' });
      setTimeout(function () {
        if (ngung) return; e = nut() || e; var r = e.getBoundingClientRect(), v = document.createElement('div'), l = document.createElement('div'); v.id = 'gt-chi'; l.id = 'gt-loi'; l.setAttribute('role', 'status');
        v.style.cssText = 'left:' + (r.left - 5) + 'px;top:' + (r.top - 5) + 'px;width:' + (r.width + 10) + 'px;height:' + (r.height + 10) + 'px';
        l.innerHTML = '<img src="tro-ly.webp" alt=""><span></span>'; l.lastChild.textContent = b.loi; document.body.appendChild(v); document.body.appendChild(l);
        l.style.left = Math.max(10, Math.min(innerWidth - l.offsetWidth - 10, r.left + r.width / 2 - l.offsetWidth / 2)) + 'px'; l.style.top = (r.bottom + 18 + l.offsetHeight < innerHeight ? r.bottom + 18 : Math.max(10, r.top - l.offsetHeight - 18)) + 'px';
        setTimeout(function () { if (ngung) return; don(); if (!b.chi) (nut() || e).click(); lam(i + 1); /* tìm lại nút: màn có thể vừa vẽ lại lúc đang chỉ, nút cũ không còn trên trang */ }, b.chi ? 4500 : 1700);
      }, 350);
    })();
  })(0);
}

// Đợi đăng nhập và phòng hiện xong mới mở. Đang bận màn khác (hộp thoại, báo giá, 360°, link người khác gửi) thì để lần mở app sau
function ban() { return [].some.call(document.querySelectorAll('dialog[open],#ch-man,#x360,#mt,#bg,#pgh,#nb,#hu'), hien) || location.hash.indexOf('#b=') === 0; }
(function cho() {
  var dang = document.getElementById('dang');
  if (!document.documentElement.classList.contains('da-vao') || !window.PG || !dang || !dang.hidden || document.hidden) return setTimeout(cho, 300);
  // Năm mới 2027: khủng long chúc trước, mỗi máy một lần, từ 1/1 tới hết 7/1, xong mới tới màn giới thiệu. Xem lại: #nam-moi cuối địa chỉ.
  // Chỉ nhớ là đã chúc khi màn đã hiện và đóng lại: ghi lúc mới mở thì app tự cập nhật, tải lại trang giữa chừng là mất luôn (YẾN 1/1/2027 mở app không thấy)
  setTimeout(function () {
    var n = new Date(), het = n.getFullYear() === 2027 && n.getMonth() === 0 && n.getDate() <= 7, roi; try { roi = localStorage.getItem('pg_nam_2027_xem'); } catch (e) { roi = 1; }
    if (!((het && !roi) || location.hash === '#nam-moi') || ban() || !PG.chucMung) return gioiThieu();
    PG.chucMung({ nam: 1, phu: 'Chúc bạn năm mới nhiều sức khoẻ, đơn hàng về đều!', xong: function (daHien) { if (daHien) try { localStorage.setItem('pg_nam_2027_xem', '1'); } catch (e) {} gioiThieu(); } });
  }, 500);
  function gioiThieu() { setTimeout(function () { var ds = chuaXem(); if (ds.length && !ban() && window.HTMLDialogElement && HTMLDialogElement.prototype.showModal) mo(ds); }, 200); }
})();
})();
