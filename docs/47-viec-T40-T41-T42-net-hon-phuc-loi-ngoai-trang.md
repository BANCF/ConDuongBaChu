# T40, T41, T42: nhân vật nét hơn, phúc lợi và sự kiện, ngoại trang

Thầy giao ngày 25/12/2026 sau khi xem Bát Hoang Lục: game đó "nhiều sự kiện, quà cho người chơi", nhân vật "nhìn sắc nét hơn của mình nhiều", có "vụ skin để bán". Chỉ học ý và cách sắp xếp, không lấy hình, tên hay lời của game đó ([33](33-tinh-nang-bo-sung.md)).

## Đã xem gì, học gì

| Phần của game tham khảo | Điều đáng học | Áp vào game mình |
| --- | --- | --- |
| Nhân vật | Viền tối rõ, mắt to, vẽ đúng cỡ màn hình | T40 |
| Cửa sổ Sự kiện | Danh sách bên trái kèm trạng thái và giờ đếm ngược; bên phải là quà, giờ mở, nút đi tới | T41 |
| Điểm danh tháng | 28 ô, rương ở mốc 7, 14, 21, 28 | T41 |
| Lễ theo mùa | Vật phẩm riêng của lễ, mốc thưởng, quầy đổi | T41 |
| Sự kiện theo giờ | Có lịch, có đồng hồ, có chỗ để tới | T41 |
| Trang phục | Chia ô: áo, sau lưng, hào quang, vết chân, danh hiệu. Chỉ đổi hình, không thêm sức mạnh; ẩn hiện từng món | T42 |

## T40: nhân vật nét hơn

**Trạng thái: chờ thầy duyệt.**

- Khung đứng yên của hiệp khách trước đây phóng từ tấm hình nhỏ, mặt chỉ có vài điểm ảnh. Nay dựng lại từ khung thế thủ, cùng độ nét với lúc ra đòn (`cong-cu/hinh/dung_yen.py`).
- Chấm lại mắt cho mọi dáng, mọi hướng nhìn.
- Lúc ghép ảnh, game thêm một nét viền tối quanh người và nâng nhẹ tương phản (`src/render/got-net.ts`). Chỉ làm một lần khi dựng nhân vật nên không tốn thêm khung hình nào.

## T41: phúc lợi và sự kiện

**Trạng thái: chờ thầy duyệt** (làm ngày 25/12/2026).

Nút hộp quà ở hàng nút góc phải, hoặc phím N, mở trang **Phúc lợi**. Có quà chờ thì nút hiện chấm đỏ. Trang chia hai nửa: bên trái năm mục kèm trạng thái, bên phải là nội dung của mục đang chọn.

| Mục | Cách chạy |
| --- | --- |
| Điểm danh | 28 ô mỗi tháng, tính theo số lần, nghỉ một hôm không mất gì. Rương cộng thêm ở lần 7, 14, 21, 28. Nhân vật mới còn có quà bảy ngày đầu, nhận cùng lúc điểm danh |
| Vòng quay | Đĩa sáu ô đổi kỳ mỗi 14 ngày (2 món hiếm, 4 ô quà thường); trúng ô nào mất ô đó, giá lượt sau gấp đôi, tặng 1 lượt miễn phí mỗi kỳ (để dành tối đa 3), xem [64](64-viec-T57-vong-quay.md) |
| Nhật khóa | 11 việc trong ngày, việc nào cũng là thứ vốn đang chơi (hạ quái, ngồi thiền, qua bí cảnh, trả việc tông môn, rèn, uống đan). Đủ 30, 60, 100 điểm thì mở rương. Tổng các việc là 135 điểm nên bỏ vài việc vẫn đủ |
| Kỳ ngộ | Lịch bốn sự kiện theo giờ, có đồng hồ đếm và nút Đi tới |
| Lễ hội | Lễ đang mở: mốc quà, quầy đổi, ngày còn lại; không có lễ thì ghi lễ sắp tới |
| Quà tiến cảnh | Mỗi kỳ một phần, bước vào đại cảnh giới mới thì phần to hơn. Không có hạn, bản lưu cũ cũng nhận bù được |

### Kỳ ngộ theo giờ

Cứ 20 phút một lần, mỗi lần mở 8 phút, báo trước 3 phút, ở một khu hợp sức trong đại lục đang đứng. Giờ lấy theo đồng hồ thật nên ai cũng thấy cùng một lịch, sau này chơi chung không phải đồng bộ thêm.

| Kỳ ngộ | Làm gì |
| --- | --- |
| Linh Triều | Hứng 24 đốm linh khí bay quanh người; ngồi thiền trong khu đó hấp thụ nhanh gấp đôi |
| Thú Triều | Giữ một bãi qua bốn đợt yêu thú |
| Mưa Sao Sa | Tránh vòng đỏ, rồi đứng cạnh năm khối đá trời để lấy tinh thạch |
| Thú Vương | Hạ con đầu đàn to gấp rưỡi, máu gấp năm |

Dự xong có linh thạch, tinh thạch, vật của lễ. Duyên Ngọc chỉ cho năm lần đầu trong ngày, để không ai phải ngồi canh cả ngày.

### Lễ theo mùa

| Lễ | Vật nhặt | Lần tới | Món riêng |
| --- | --- | --- | --- |
| Hội Tuyết Đông Chí | Băng Hoa | 21/12/2026 tới 6/1/2027 | Mũ Lông Tuyết, Vết Tuyết, Tuyết Hồ Cừu, Tuyết Vũ Hoàn |
| Hội Xuân | Đào Phù | 30/1 tới 22/2/2027 | Trâm Hoa Mai, Hồng Nhạn Y |
| Hội Đoan Ngọ | Ngũ Sắc Tuyến | 4/6 tới 14/6/2027 | Trúc Ảnh Bào |
| Hội Thất Tịch | Lông Thước | 3/8 tới 13/8/2027 | Hạc Vũ Dực |
| Hội Trăng Rằm | Nguyệt Đăng | 8/9 tới 20/9/2027 | Cần Trúc Lồng Đèn |

Trong lễ, quái thường rơi vật với tỉ lệ 14%, tinh anh 2 vật, trùm 8 vật. Mốc quà ở 20, 60, 120, 220, 360 vật. Hết lễ, vật dư tự đổi thành Duyên Ngọc (8 vật được 1 viên), món riêng của lễ chuyển sang bày bán ở Vân Cẩm Các nên lỡ lễ vẫn có đường lấy. Lịch đã ghi sẵn tới hết 2028; thêm lễ hay thêm năm chỉ cần thêm dòng ở `src/data/le-hoi.ts`.

### Giữ cho công bằng

- Không có quà nào làm người vắng mặt thua sức: quà điểm danh là linh thạch, đan, vật liệu, vài món trang bị cùng cỡ với đồ đánh quái rơi ra.
- Không có vé tháng, không có rương mở may rủi bằng ngọc, không có thời hạn ép phải vào hằng ngày.
- Vặn đồng hồ máy lùi lại không nhận được lần thứ hai. Máy từng chạy nhầm tới trước nhiều ngày thì sổ tự chữa khi đồng hồ đúng lại, không bị khóa mãi. Đây là game chạy trên máy người chơi, nên chống gian lận thật phải đợi máy chủ ([21](21-viec-O08-may-chu-ghi-ket-qua.md)).

Số liệu ở `src/data/phuc-loi.ts`, `ky-ngo.ts`, `le-hoi.ts`; luật ở `src/core/phuc-loi.ts`, `nhat-khoa.ts`, `ky-ngo.ts`, `ky-ngo-lich.ts`, `le-hoi.ts`; đồng hồ ở `src/core/gio.ts` (lõi không tự đọc giờ máy). Bản lưu lên số 14. Kiểm bằng `luat/phuc-loi` và `hinh/phuc-loi`.

## T42: ngoại trang

**Trạng thái: chờ thầy duyệt** (làm ngày 25/12/2026).

Phím Y, hoặc thẻ **Ngoại trang** trong sách. Bên trái là nhân vật mặc thử, xoay được bốn hướng, và sáu ô đang mặc, ô nào cũng ẩn hiện riêng. Bên phải là tủ và quầy Vân Cẩm Các; bấm vào món chưa có thì nhân vật mặc thử trước khi đổi.

| Ô | Món | Giá Duyên Ngọc |
| --- | --- | --- |
| Y phục (8) | Nguyệt Bạch Bào, Đào Yêu Y, Tùng Lam Bào, Mặc Vân Bào, Tàn Dương Bào, Điệp Vũ Y, Hồng Nhạn Y, Trúc Ảnh Bào | 160 tới 460 |
| Trên đầu (4) | Vòng Hoa Dại, Dải Lụa Đỏ, Trâm Hoa Mai, Mũ Lông Tuyết | 80 tới 260 |
| Sau lưng (7) | Bầu Rượu Lớn, Kiếm Hạp, Ô Giấy, Tuyết Hồ Cừu, Cần Trúc Lồng Đèn, Hạc Vũ Dực, Băng Điệp Dực | 100 tới 560 |
| Hào quang (5) | Lam Diễm Hoàn, Kiếm Ảnh Hoàn, Đài Sen Sáng, Tuyết Vũ Hoàn, Vòng Sao Đêm | 220 tới 460 |
| Vết chân (5) | Lá Trúc, Cánh Đào, Mực Loang, Đốm Lửa, Vết Tuyết | 100 tới 260 |
| Danh hiệu (9) | Lấy từ mốc quà và thành tích, không bán | |

- **Chỉ đổi hình, không thêm chỉ số nào.** Có bài kiểm giữ luật này.
- Đổi bằng **Duyên Ngọc**, kiếm từ điểm danh, nhật khóa, kỳ ngộ, lễ hội, quà tiến cảnh.
- **Không bán bằng tiền thật.** [33](33-tinh-nang-bo-sung.md) đã ghi không nạp tiền, [13](13-kien-truc-online.md) ghi trước khi có giấy phép thì không nhận tiền dưới mọi hình thức, và cần giấy đồng ý của tác giả truyện. Nếu sau này thầy muốn bán thì phần ô, tủ đồ, mặc thử đã sẵn, chỉ thêm cách trả tiền.
- Hình tự vẽ bằng mã, không lấy của game nào: `cong-cu/hinh/ve_lung.py` (đồ lưng, đồ đầu), `ve_hao.py` (hào quang, vết chân), `ve_le.py` (vật của lễ, Duyên Ngọc).
- Đồ lưng ghép vào thân một lần lúc thay đồ, không vẽ thêm lớp mỗi khung. Hào quang và vết chân vẽ từ tấm hình chung nên không thêm lượt nạp hình.

Số liệu ở `src/data/ngoai-trang.ts`; luật ở `src/core/ngoai-trang.ts`; phần vẽ ở `src/render/ngoai-trang.ts` và `src/render/ngoai-hinh.ts`; giao diện ở `src/ui/trang-ngoai-trang.ts`.

Từ việc **T63** ([69](69-viec-T63-ngoai-trang-ruc-ro.md)), hệ ngoại trang được dựng lại theo cách vẽ pixel art bằng mã lúc cần (`src/render/nt-hinh.ts`, `nt-ve-canh.ts`, `nt-ve-hao.ts`, `nt-ve-phu.ts`) và lớp lệnh chung (`nt-lop.ts`, `nt-lop-hao.ts`) dùng cho cả game lẫn tủ ngoại trang, mở rộng thêm 37 món mới (tổng 77 món), bậc 4 Thần phẩm (`NT_PHAM`), viền sáng áo quý, 7 trọn bộ (`NT_BO`) và sân khấu tủ đồ chạy thật.
