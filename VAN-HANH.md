# Hướng dẫn vận hành app Phối Gạch

Trang này để người khác (hoặc Yến sau này) giữ app chạy được khi không có người làm code bên cạnh. Web: https://phoigach.github.io/ · Mã nguồn: repo GitHub `phoigach/phoigach.github.io`, nhánh `main`.

## Những việc làm trên Google Sheet (không cần sửa code)

| Việc | Làm ở đâu | Ghi chú |
| --- | --- | --- |
| Thêm, khoá tài khoản; quyền báo giá; số Zalo nhân viên | Sheet tài khoản riêng của Yến | Gõ dòng mới là xong, khách đăng nhập lại là có |
| Tạo tài khoản khách đại lý | Trong app: nút Tài khoản đại lý (nhân viên), hoặc Sheet tài khoản, trang `TaiKhoan` | Tên đăng nhập bắt đầu bằng `daily` (ví dụ `dailyminh`), cột Quản lý để trống. Xem mục dưới |
| Đổi giá niêm yết, thêm mã gạch, ẩn mã | Sheet mã gạch, trang `MaGach` | Ghi X ở cột "Ẩn khỏi app" để ẩn. Mã mới chưa có ảnh sẽ hiện ô màu trơn |
| Thêm câu hỏi cho bé bot | Sheet mã gạch, trang `HoiDap` | Cột: Câu hỏi, Từ khoá, Trả lời, Hiện đầu (X) |
| Xem câu bé bot chưa hiểu | Sheet sale, trang `CauChuaHieu` | Mỗi tuần xem một lần, thêm câu trả lời vào `HoiDap`, ghi X ở cột cuối |
| Bảng sale tháng mới | Sheet sale, dán đè trang đầu | Trang `Quyen`: ai xem giá C2, khách lẻ hay cả hai |
| Tồn kho | File "Thông tin tồn kho" | Bé và màn Báo giá đọc lại sau tối đa 10 phút |

## Báo cáo Excel từ file doanh thu

Trong khung chat của bé bot, bấm kẹp giấy (máy tính thì kéo thả cũng được) rồi chọn file doanh thu **chi tiết từng hóa đơn** xuất từ SAP, đuôi `.xlsx`. Bé làm 4 dạng: doanh số theo tháng, ngành, KV con; mã gạch bán chạy; theo khách hàng và mã hàng; chương trình bán hàng. Gõ được luôn: "báo cáo mã bán chạy tháng 11", "báo cáo doanh số từ 1/7 đến 3/8".

- Hỏi thẳng số trong file: "doanh thu tổng của kv27 là bao nhiêu", "khách nào mua nhiều nhất tháng 11", "doanh thu tháng 11 so với tháng 10", "cộng doanh thu tháng 1, 3 và 5". Bé cộng từ các dòng hóa đơn theo khu vực, nhân viên, khách, ngành, mã, cỡ, kênh, kỳ (`traLoi` trong `bao-cao-tinh.js`).
- Theo thông báo giá: gửi thêm file có cột Mã hàng, Giá từ 1 thùng, Giá từ 200 thùng; tên file nên có số thông báo (ví dụ `TB17.2024.xlsx`). Chương trình bán hàng lọc theo cột ghi chú (Texts) của SAP; gửi thêm danh sách mã thì trang Theo SKU có cả mã chưa bán.
- Loại trừ nhân viên khỏi báo cáo doanh số: nút "Loại trừ nhân viên", máy đó nhớ cho lần sau. Không ghi tên nhân viên, tên khách hay số liệu vào mã nguồn.
- Bé nhớ file doanh thu và danh sách giá gửi gần nhất theo từng tài khoản, ngay trên máy đó (IndexedDB `pg_bao_cao`): lần sau hỏi khỏi tải lại, gửi file mới thì thay file cũ, bấm "Quên file này" thì xoá. Đổi máy khác phải gửi lại file.
- File đọc ngay trên máy người dùng, không gửi lên mạng. Khách đại lý không thấy tính năng này.
- Mã nguồn: `bao-cao.js` (phần chat), `bao-cao-tinh.js` (đọc file, tính, dựng Excel). SAP đổi tên cột thì thêm cách gọi mới vào bảng `COT` trong `bao-cao-tinh.js`; bé cũng tự hỏi người dùng chọn cột ngày và cột doanh thu khi không nhận ra.
- Thử lại: `node kiem-tra/bao-cao.js` (dùng số liệu bịa).

## Tài khoản khách đại lý

Tài khoản có tên đăng nhập bắt đầu bằng `daily` (không tính dấu và khoảng trắng) chỉ phối gạch: chọn gạch, xem 360°, Thư viện, dự án riêng, mặt tiền, lưu mẫu, gửi link, tính số viên và số thùng. App ẩn Báo giá, Phiếu giao, Thống kê, mọi chỗ ghi giá; bé bot không trả lời giá, sale, tồn kho, lịch nhập kho. Mỗi đại lý nên có một tài khoản riêng để khoá riêng được (ghi x ở cột Khoá).

Nhân viên tự tạo, khoá, đổi mật khẩu và theo dõi tài khoản đại lý trong app (`dai-ly.js`): lần vào app gần nhất, số lần vào, lượt chọn gạch và mã hay chọn trong 30 ngày. Hạn dùng (cột J, ghi `dd/MM/yyyy`) để trống là không giới hạn, có ngày thì từ 0 giờ ngày đó đại lý không vào được nữa. Nhân viên chỉ thấy đại lý mình tạo, quản lý thấy hết. Tài khoản nhân viên thêm sau này tự có tính năng này; ai không được dùng thì ghi tên đăng nhập vào `KHONG_TAO_DAI_LY` trong Apps Script của Sheet tài khoản (bản 7 trở lên) rồi triển khai phiên bản mới.

Nhân viên thì đừng đặt tên đăng nhập bắt đầu bằng `daily`. Mã nhận ra khách đại lý: `laKhach` trong `dang-nhap.js`.

## Thuế GTGT 10% từ 1/1/2027

Giá trên Sheet `MaGach` và giá keo, ron, ngói (`phu-kien.json`) đang gồm thuế 8%. Từ 0 giờ ngày 1/1/2027 app và bé bot **tự** đổi sang giá gồm 10% (giá ÷ 1,08 × 1,10, làm tròn 100 đ), không phải sửa Sheet.

- **Khi dán bảng giá mới của công ty đã gồm 10%:** đổi tên cột giá thành `Giá niêm yết VAT 10% (đ/m²)`. Có chữ "10%" thì app lấy đúng số trên Sheet (dán sớm trước 1/1 cũng được, app tự quy về giá 8% tới hết 31/12); quên đổi thì app cộng thuế thêm lần nữa.
- **Dán bảng giá mới trước ngày áp dụng (cách nên dùng):** giữ nguyên cột B, thêm một cột ở cuối bảng, tên cột ghi đúng kiểu `Giá niêm yết từ 01/01/2027, VAT 10% (đ/m²)`. Tới 0 giờ ngày đó app và bé bot tự dùng cột này; trước ngày đó thẻ mã của bé ghi thêm giá sắp áp dụng. Ô để trống nghĩa là mã không có trong bảng giá mới: app vẫn hiện giá cũ đổi thuế và bé nhắc hỏi lại trước khi báo.
- Cột giá chỉ theo một mức thuế: đổi tên cột thì mọi dòng trong bảng phải là giá 10%.
- Bảng sale dán sớm được: thêm dòng mới ngay dưới bảng cũ, ghi đúng Từ ngày, Đến ngày. Chưa tới ngày thì bé không tính là đang sale.
- Bảng sale không tự đổi: dán bảng tháng mới là dùng đúng số trong bảng. Báo giá đã lưu giữ nguyên giá lúc báo.
- Mức thuế và ngày nằm ở dòng `thue` trong `cau-hinh.js`.

## Khi khách báo "app chưa có bản mới"

App tự hỏi bản mới mỗi 30 phút và mỗi lần mở lại. Có bản mới thì hiện nút vàng **"Có bản mới, bấm để cập nhật"** ở đầu màn hình. Nếu vẫn không thấy: trên máy tính bấm Ctrl+Shift+R; trên điện thoại đóng hẳn app rồi mở lại.

## Giới thiệu tính năng mới

Mở app lên, mỗi tài khoản thấy màn giới thiệu **một lần** cho mỗi đợt tính năng mới (nhớ theo từng máy: cùng tài khoản mở trên máy khác thì thấy thêm một lần ở máy đó).

- Ra tính năng mới: thêm một mục lên đầu danh sách `DS` trong `tinh-nang-moi.js` (tên, một hai câu, ảnh, nút dùng thử), `ban` bằng số bản mới trong `sw.js`. Ảnh để ở `gioi-thieu/`.
- Sửa lỗi nhỏ, thêm ảnh hay mã gạch thì không cần thêm mục, khách sẽ không bị hỏi.
- Xem lại bất cứ lúc nào: mở https://phoigach.github.io/#gioi-thieu

## Gạch tự chụp (ảnh người dùng thêm)
- Nút **Thêm ảnh gạch bạn chụp** (`nut-gr`, dưới ô tìm mã) mở màn trong `gach-rieng.js`: chụp hoặc chọn ảnh, kéo 4 góc viên gạch, chọn kích thước, bề mặt, rồi lát lên phòng. Mẫu có mã bắt đầu bằng `TC-`, `g.rieng = 1`, dùng được ở phòng, 360°, Hiệu ứng, mặt tiền.
- Ảnh nằm trong IndexedDB `pg_rieng` của máy, theo từng tài khoản, tối đa 60 mẫu, không gửi lên mạng và không vào kho mã nguồn. Đổi máy hoặc xoá dữ liệu trình duyệt thì mất.
- **Nhận mã từ ảnh** (`gach-nhan.js`, bản 312): đưa ảnh lên là app tự tìm 4 góc, so vân, độ gợn, màu với `van-gach.json` rồi báo mã; không chắc thì hiện tối đa 6 mã giống nhất. Người dùng phải bấm xác nhận, app không tự gán. Xác nhận thì phòng dùng chính mã có sẵn (không lưu ảnh), nên link 360°, giá, tồn kho như mã bình thường. Chạy trên máy người dùng, ảnh không gửi đi đâu.
- Mẫu mới phải có trong `van-gach.json` thì app mới nhận ra: chạy `python kiem-tra/van-gach.py --thieu` (cần Pillow, numpy). Việc tự thêm mẫu mới trên GitHub đã chạy lệnh này. Sửa cách tính trong `gach-nhan.js` thì sửa y hệt trong `van-gach.py` và làm lại hết.
- **Hỏi bé bot bằng hình** (`hinh-be.js`, bản 314): dán Ctrl+V, kéo thả hoặc nút kẹp giấy. Hình viên gạch thì dùng chung `GachRieng.hoiMa` và `van-gach.json`; không chắc thì hiện tối đa 9 mẫu để chạm chọn, chọn xong bé trả lời như khi gõ mã. Hình chụp màn hình có chữ thì đọc mã bằng Tesseract trong `doc-chu/` (mã nguồn mở Apache 2.0, chỉ đọc mã và số lượng, tải khoảng 7 MB lần đầu). Tất cả chạy trên máy người dùng, không tốn phí, không gửi hình ra ngoài.
- Mẫu không trùng mã nào thì app chặn gửi link (360°, mặt tiền, Hiệu ứng) và nhắc gửi ảnh. Gạch này không vào báo giá, phiếu giao, thống kê, bé bot.

## Hiệu ứng xây nhà, gạch lát lan, Thử mưa
- Nút **Hiệu ứng** (`nut-hu`, trên thanh nút của khung phối, cạnh 360°) mở `xay-nha.html?app` trong khung `#hu` và tự chạy, đúng phòng, phong cách, gạch đang phối (`HIEU_UNG` trong `app.js`). Khách mở thẳng `xay-nha.html#phòng.phongcách.nền.tường[.viền.trên[.kiểu dải]]`, không cần đăng nhập, không có giá. Dùng cho khach, ngu, bep, tam, wc, vs (vs không có ảnh phòng trống nên tủ, bồn hiện từ đầu).
- Đổi mã gạch trong 360°: gạch tự lát lan ra từng viên (`lam`, `xinLan`, `chayLan` trong `xem-360.js`, thời gian là `LAN_GIAY`). Máy bật giảm chuyển động thì đổi ngay.
- Nút **Thử mưa** (`.x-mua`) chỉ hiện ở cảnh sân vườn, mặt tiền.

## Màn chúc mừng (bé bot nhảy với con vật)
- Lưu mẫu lần đầu trong ngày: khủng long. Lưu báo giá: mèo. Lưu phiếu giao: lạc đà. Mỗi báo giá, mỗi phiếu chỉ nhảy một lần; bấm bất kỳ chỗ nào là đóng, không bấm thì tự đóng sau 7 giây.
- Lời chúc năm mới 2027 hiện mỗi máy một lần, từ 1/1 tới hết 7/1/2027 (cuối tinh-nang-moi.js). Xem lại: thêm #nam-moi cuối địa chỉ.
- Chữ và số nằm ở chỗ gọi `PG.chucMung` trong app.js, bao-gia.js, phieu-giao.js. Video ở chuc-mung/, 60 hình mỗi giây; đổi video thì giữ tên tệp và tăng BAN.

## Gạch nổi bật

Màn vuốt qua hơn 100 mẫu gạch. 20 mẫu đầu xếp đúng thứ tự Yến dặn 31/12/2026 (chỉ xếp thứ tự, không ghi số bán vì repo công khai), sau đó là các mẫu còn nhiều hàng (Yến dặn 30/12/2026), lọc theo loại, có ô tìm mã. Mở từ nút **Gạch nổi bật** trong app. "Gửi video" làm video MP4 8 giây ngay trên máy rồi gửi thẳng vào Zalo (`gach-noi-bat-video.js`); "Gửi link" gửi `noi-bat/<mẫu>.html`, khách mở không cần đăng nhập. Danh sách này ai cũng mở được nên không ghi giá, không ghi tồn kho. Mẫu hết hàng thì chuyển dòng xuống phần `CU`, link đã gửi vẫn mở đúng. Đổi mẫu: sửa danh sách ở đầu `gach-noi-bat.js` rồi chạy `node ma-lam-anh/gach-noi-bat/tao.js` (tự chụp phòng 360° với đúng mã, làm khung Zalo và trang link). Mã bị ẩn trên Sheet thì tự biến khỏi màn này trong app.

## Thư viện: mẫu mới nào cũng đưa vào, nằm trên đầu

Thư viện mở ra ở mục **Mới nhất**. Mỗi lần có mẫu phòng, mẫu nhà mới (Yến dặn 25/12/2026):

1. Khai mẫu trong `app.js`: nhà vệ sinh ở `WC_TV`, phòng 360° dựng lại nội thất ở `MOI_TV`; mẫu trong `MAU_DA` (dự án) và `CANH_MT` (nhà mẫu) tự có thẻ. Mẫu mới ghi lên đầu.
2. Để 2 ảnh trong `phong-cach-lon/`, lát đúng gạch ghi trên thẻ: `mau-<khoá>.webp` (1600×1200) và `mau-<khoá>-nho.webp` (560×420).
3. Ghi `'<mục>/<khoá>'` lên đầu danh sách `MOI_NHAT`.

Thiếu ảnh hay ghi sai khoá thì bước "Dùng thử app" báo không đạt.

## Link dự phòng (phoigach.pages.dev)

Link chính vẫn là phoigach.github.io. Khi link này hỏng, app đã cài vẫn mở được từ bản lưu trong máy và khoảng 1 phút sau tự hiện thanh vàng **"Chuyển ngay"**: bấm là mở link dự phòng, mang theo đăng nhập, gạch yêu thích, bộ phối, dự án, báo giá và phiếu giao chưa lên máy chủ. Link cũ chạy lại thì thanh vàng tự ẩn. Mã ở `chuyen-app.js`.

- Muốn chuyển hẳn mọi người: `appMoiHien: 'luon'` trong `cau-hinh.js`. Muốn tắt: để trống.
- Xem thử thanh vàng: mở https://phoigach.github.io/#thu-chuyen
- Người chưa cài app và chưa từng mở link cũ thì phải tự gửi link dự phòng cho họ.

## Sửa code và đẩy lên web (trên laptop)

1. Sửa tệp trong thư mục mã nguồn.
2. Tăng số bản trong `sw.js` (dòng `var BAN = 'phoi-gach-…'`), không tăng thì khách giữ tệp cũ.
3. Commit, rồi chạy `python kiem-tra/len-web.py`. Lệnh này kiểm tra trên máy, đưa lên nhánh `thu` cho GitHub dùng thử app (báo giá, tồn kho, phiếu giao, bé bot, gửi link 360°), **đạt mới đưa lên `main`**. Hỏng thì web giữ nguyên bản cũ.
4. Sau 1 đến 3 phút web đổi. Muốn thử mà chưa đưa lên web: `python kiem-tra/len-web.py thu`.

Gom nhiều thay đổi vào một lần đẩy (1 đến 2 lần mỗi ngày) để khách ít phải cập nhật.

## Cập nhật dữ liệu lấy từ web Đồng Tâm

| Dữ liệu | Lệnh | Khi nào |
| --- | --- | --- |
| Thông số kỹ thuật (bé bot trả lời, hình thông số) | `python kiem-tra/lay-thong-so.py` | Mỗi tháng; bước kiểm tra sẽ nhắc khi quá 35 ngày |
| Ảnh mặt gạch cho mã mới trên bảng giá | `python kiem-tra/them-anh-dongtamshop.py` | Khi thêm mã mới vào trang `MaGach` |

Chạy xong thì làm tiếp bước 2 đến 4 ở trên.

## Mẫu gạch mới tự lên app

Cứ 3 ngày, GitHub tự xem dongtamshop.com (khoảng 3 giờ sáng, không cần laptop). Có mẫu mới thì tự thêm ảnh, thông số, tăng số bản và đưa lên web.

- Mẫu chưa có trên Sheet `MaGach`: app ghi "Chưa có giá". Thêm dòng vào Sheet là app theo Sheet. Không muốn hiện: thêm dòng đó và ghi X ở cột "Ẩn khỏi app".
- Mẫu chưa chắc ảnh đúng mặt gạch: nằm ở mục `cho` trong `kiem-tra/mau-moi.json`, lần sau tự xét lại.
- Chỉ thêm, không xoá mã đang có. Web Đồng Tâm lỗi thì dừng, hôm sau thử lại, GitHub gửi email báo lỗi.
- Chạy ngay, tắt, bật: trang GitHub của repo → Actions → "Mẫu gạch mới".
- Người làm code: máy tự đẩy lên `main`, nên luôn kéo `main` mới nhất trước khi đẩy. Trùng ở `gach.json` thì giữ cả hai phần gạch.

## Máy chủ Apps Script của bé bot

Tệp `be-bot-ton-kho.gs` (giữ trên laptop, không để trong repo vì có mã Sheet riêng). Sửa xong: dán đè vào dự án Apps Script → Triển khai → Quản lý bản triển khai → Phiên bản mới (giữ nguyên địa chỉ /exec).

## Bé bot: quy cách đóng gói và mở khóa trợ lý đặc biệt

- **Quy cách đóng gói** (số viên, m², kg mỗi thùng) ở `quy-cach.json`, không có giá, tài khoản nào hỏi bé cũng trả lời. Có thông báo mới thì chép lại tệp này.
- **Mở khóa:** bấm hình ổ khóa ở đầu khung chat (hoặc gõ "mở khóa"), nhập mật khẩu. Đúng thì bé trả lời thêm giá đại lý, chính sách, tính giá giao theo mã và số lượng; không nhập thì bé như bình thường. Bấm ổ khóa lần nữa hoặc gõ "khóa lại" để khóa.
- **Mật khẩu** ở ô B1, trang `MoKhoa` của Sheet sale (từ 6 ký tự; trang này máy chủ tự tạo). Đổi mật khẩu thì mọi máy phải nhập lại. Nhập sai 5 lần thì tài khoản đó chờ 10 phút.
- **Tài khoản đại lý** (tên bắt đầu bằng `daily` hoặc quyền khách) không thấy ổ khóa; máy chủ cũng từ chối dù gõ đúng mật khẩu.
- Giá và nội dung thông báo chỉ nằm trong `be-bot-ton-kho.gs` (hằng `DT_C2`), **không** đưa vào repo. Phần trả lời ở `mo-khoa.js`.

## Sao lưu

- Mỗi tháng: trong Google Drive, chuột phải từng Sheet (tài khoản, mã gạch, sale) → Tạo bản sao, đặt tên kèm tháng.
- Mã nguồn đã nằm trên GitHub; tệp `be-bot-ton-kho.gs` nên chép thêm một bản lên Drive riêng của Yến.

## Nguyên tắc an toàn

- Repo công khai: không ghi giá C2, giá sale, số điện thoại riêng hay mật khẩu vào code. Dữ liệu riêng chỉ để ở Sheet riêng và máy chủ Apps Script (máy chủ kiểm tra tài khoản trước khi trả).
- Bước kiểm tra tự chặn nếu lỡ có số điện thoại riêng của Yến trong code.
