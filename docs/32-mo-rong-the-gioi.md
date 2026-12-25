# Mở rộng thế giới: bản đồ thế giới và khu của ba đại lục

Thầy Bằng yêu cầu ngày 23/12/2026: vẽ thêm bản đồ, nới rộng thế giới, trước mắt là các đại lục, khu thuộc đại lục. Đọc [23](23-the-gioi.md) và [09](09-noi-dung-truyen.md) trước.

Hiện có: Băng Thiên đủ 4 khu (T06, T20). Ba đại lục còn lại mới có tên khu trong [09](09-noi-dung-truyen.md) và quái, trùm từ chế độ đấu cũ (`src/data/regions.ts`).

## Cách xếp

| Cấp | Bản này |
| --- | --- |
| Việt Long Tinh | 1 bản đồ thế giới, chỉ để xem và truyền tống |
| Đại lục | 4: Băng Thiên, U Nguyên, Hoàng Sa, Hải Châu |
| Khu | 4 mỗi đại lục cho Luyện Khí. Khu cho Trúc Cơ trở lên thêm sau, mỗi cảnh giới 2 tới 3 khu mỗi đại lục |

Mỗi khu ghi **dải cảnh giới khuyên dùng**, hiện trên bản đồ lớn, bản đồ thế giới và lúc bước vào khu:

| Khu | Vai trò | Dải cảnh giới | Quái |
| --- | --- | --- | --- |
| Khu 1 | Thôn trấn, vùng an toàn, linh tuyền, thợ rèn, thầy thuốc | Luyện Khí Sơ kỳ | Không có trong vùng an toàn; rìa khu có vài bãi nhỏ Sơ kỳ |
| Khu 2 | Đồng hoang | Sơ kỳ tới Trung kỳ | 3 loại thường, 1 tinh anh |
| Khu 3 | Nơi hiểm | Hậu kỳ | 2 loại thường, 1 tinh anh, ánh sáng tối hoặc địa hình riêng |
| Khu 4 | Hang ổ linh thú | Viên mãn | Trùm linh thú, vòng bắt đầu trận |

## Ba đại lục mới

Tên khu theo [09](09-noi-dung-truyen.md). Cảnh vật theo cột "Cảnh vật" ở đó.

| Đại lục | Khu 1 | Khu 2 | Khu 3 | Khu 4, trùm |
| --- | --- | --- | --- | --- |
| U Nguyên (`un_`) | Đăng Hỏa Trại: trại gỗ giữa rừng, đèn lồng, đêm dài | Thanh Lam Trúc Hải: rừng trúc, lối mòn, suối | Cổ Mộc Khư: cổ thụ khổng lồ, rễ cây làm vách, tối | Thương Long Đàm: đầm sâu, Thanh Lam Thương Long |
| Hoàng Sa (`hs_`) | Nguyệt Tuyền Trấn: trấn quanh ốc đảo, giếng, chợ | Xích Sa Viêm Cốc: cát đỏ, đá nham, cột lửa | Trầm Sa Cổ Thành: thành cổ vùi cát, cột đá đổ, cát lún | Chu Tước Đài: đài đá trên đỉnh cồn, Xích Sa Chu Tước |
| Hải Châu (`hc_`) | Vọng Triều Ngư Thôn: làng chài, bến, thuyền | Thương Lãng Vân Đảo: quần đảo nối cầu ván, bãi cát | Trầm Chu Loan: vịnh xác thuyền, nước nông, rạn | Huyền Vũ Tiều: rạn đá giữa biển, Thương Lãng Huyền Vũ |

- Mỗi khu làm theo đúng khuôn Băng Thiên: một hàm sinh nền trong `cong-cu/hinh/tao-nen.py` (kèm mặt nạ nước), một file dữ liệu khu trong `src/data/the-gioi/<đại lục>/`, cổng nối hai chiều, bãi quái có `realm` và `stage`, cảnh vật và dân làng từ hình Jade Pass đã có.
- Quái: dùng quái của vùng trong `regions.ts`, thêm 1 tinh anh và 2 loại quái mỗi đại lục (đúng việc T11, kéo lên làm cùng).
- Nhân vật phụ ở khu 1 đặt đúng chỗ theo [09](09-noi-dung-truyen.md) nhưng chưa có lời thoại nhiệm vụ (nhiệm vụ làm ở T16).
- Người tạo nhân vật chọn đại lục nào thì tỉnh dậy ở khu 1 của đại lục đó. Hiện tại mọi người đều về Băng Thiên; xong việc này thì chọn đại lục có tác dụng thật.

## Khu phụ (thầy cho tự đặt, 23/12)

Ngoài 4 khu chính, mỗi đại lục có thêm một khu phụ cho người muốn đổi chỗ luyện. Khu phụ nối với khu 2 hoặc khu 3, cùng dải cảnh giới, có quái riêng và một Bí Cảnh Môn.

| Đại lục | Khu phụ | Nối với | Dải cảnh giới | Cảnh vật, luật riêng |
| --- | --- | --- | --- | --- |
| Băng Thiên | Hàn Vụ Lâm (`bt_lam`) | Tuyết Nguyên | Trung kỳ | Rừng thông phủ sương băng, tầm nhìn ngắn, hồ băng nứt |
| U Nguyên | Mê Vụ Chiểu (`un_chieu`) | Cổ Mộc Khư | Hậu kỳ | Đầm sương độc: đứng lâu trong vũng tím mất máu dần |
| Hoàng Sa | Phong Thực Thạch Lâm (`hs_thach`) | Xích Sa Viêm Cốc | Trung kỳ | Rừng cột đá gió mài, lốc cát đi ngang đẩy người |
| Hải Châu | Lưu Huỳnh Tiêu Đảo (`hc_dao`) | Trầm Chu Loan | Hậu kỳ | Đảo núi lửa nhỏ, khe dung nham, đá nóng |

## Bí cảnh

Bí cảnh là một khu nhỏ chỉ một người vào, có giờ đếm, đánh xong thì mở rương. Đây là chỗ lấy nhiều món T02 một lúc và chỗ thử tay khó nhất trước khi gặp trùm khu 4.

**Luật chung**

- **Cửa vào:** Bí Cảnh Môn, một cổng đá có vòng sáng đặt trong khu thường. Bước vào cần 1 **Bí cảnh lệnh** của đại lục đó. Tinh anh rơi lệnh 20%, trùm khu 4 rơi chắc 1. Không dùng giờ thật, nên không cần đồng hồ máy chủ.
- **Bên trong:** một khu cỡ khoảng 960 × 720, dùng đúng khuôn `Zone` có thêm cờ `instance`. Chỉ có một cửa ra dẫn về Bí Cảnh Môn; bước vào cửa ra giữa chừng là bỏ cuộc. Vào là bắt đầu đếm giờ (Băng Tinh Quật 3 phút), giữa mép trên hiện tên, đợt đang đánh và giờ còn lại. Tải lại trang khi đang trong bí cảnh thì đứng ở Bí Cảnh Môn.
- **Thua:** hết giờ hoặc gục thì về đứng cạnh Bí Cảnh Môn, mất lệnh, giữ tu vi và món đã nhặt.
- **Thắng:** mở Rương Bí Cảnh: 4 tới 6 món T02 theo các mạch đã chọn, một luồng linh khí đầy đan điền, và lần đầu qua được thêm 1 lệnh. Quái trong bí cảnh cho tu vi gấp 1,5 nhưng không rơi lẻ.
- **Không ngồi thiền** trong bí cảnh khi còn quái.
- **Bản lưu:** trong `progress` thêm `lenh: Partial<Record<RegionId, number>>` (lệnh theo vùng, mã vùng cũ như `tuyet`) và `secrets: Record<string, number>` (số giây nhanh nhất). Vẫn là version 4 vì T02 chưa phát hành; bản 4 thiếu hai trường này thì lấy rỗng.
- **Đã làm ở bản mẫu (23/12):** Bí Cảnh Môn ở Tuyết Nguyên (760, 860), cần Luyện Khí Trung kỳ; ba đợt quái và Băng Tinh Thủ Vệ đập sàn (vòng báo đỏ 1,1 giây, dưới nửa máu thì vòng to hơn và đập dày hơn); rương; lệnh rơi; nhãn trên bản đồ lớn. **Chưa làm:** sàn băng trượt khi lướt.
- **Số đo bot không né (`can-bang/bi-canh.test.ts`):** Trung kỳ thắng 4/8, Hậu kỳ 6/8, Viên mãn 8/8; lượt thắng mất 50 tới 80 giây. Lượt thua đều thua ở Thủ Vệ.

- **Sáu nơi còn lại (24/12/2026):** luật từng nơi ở `src/core/bi-canh-luat.ts`, trùm ở `bi-canh-trum.ts`, số ở `src/data/bi-canh-moi.ts`. Đang đánh dở mà bước vào cổng ra thì phải đứng 1,6 giây mới rời, tránh lùi nhầm mất lệnh.
- **Số đo bot né chậm 0,4 giây, không trang bị (`can-bang/bi-canh-moi.test.ts`), thắng trên 8 lượt, kỳ khuyên dùng rồi Viên mãn:** Vạn Đằng 4 và 8; Huyết Nguyệt 8; Sa Táng 6 và 8; Hỏa Linh 8; Thận Lâu 7 và 8; Cự Kình 6. Lượt thắng 36 tới 108 giây, riêng Huyết Nguyệt luôn 180 giây.

**Tám bí cảnh** (đã làm đủ)

| Đại lục | Bí cảnh | Cửa ở | Dải | Luật riêng | Cuối |
| --- | --- | --- | --- | --- | --- |
| Băng Thiên | Băng Tinh Quật | Tuyết Nguyên | Trung kỳ | 3 đợt quái băng; sàn băng làm trượt khi lướt | Băng Tinh Thủ Vệ, tinh anh lớn đập sàn thành vòng băng |
| Băng Thiên | Tuyết Vực Kiếm Trủng | Hàn Vụ Lâm | Viên mãn | Phá 4 kiếm bia quanh mộ, mỗi bia gọi một đợt kiếm hồn bay | Kiếm Hồn cổ, phóng kiếm theo hàng |
| U Nguyên | Vạn Đằng Mê Lộ | Thanh Lam Trúc Hải | Trung kỳ | Lối dây leo chia ngả; nhặt đủ 3 linh quả để mở cửa giữa | Đằng Yêu, rễ trồi từ đất theo đường thẳng |
| U Nguyên | Huyết Nguyệt Lâm | Mê Vụ Chiểu | Viên mãn | Sống qua 3 phút; mỗi phút trăng đỏ hơn, quái nhanh hơn | Không trùm; sống tới cuối là thắng |
| Hoàng Sa | Sa Táng Địa Cung | Trầm Sa Cổ Thành | Hậu kỳ | Hành lang có bẫy cát lún; giẫm phiến đá để tắt bẫy | Thi Vương bọc vải, gọi xác khô |
| Hoàng Sa | Hỏa Linh Hạp | Phong Thực Thạch Lâm | Viên mãn | Cột lửa phun theo nhịp, báo trước bằng vạch đỏ trên đất | Hỏa Linh hợp từ ba đốm lửa, đánh tan thì tách lại |
| Hải Châu | Thận Lâu Hải Cung | Thương Lãng Vân Đảo | Hậu kỳ | Bọt khí trôi lên hồi sinh lực; nước dâng thu hẹp sân | Ảnh Long, rồng ảo chỉ đánh trúng khi hiện rõ |
| Hải Châu | Cự Kình Cốt Động | Lưu Huỳnh Tiêu Đảo | Viên mãn | Đi trong bộ xương cá voi khổng lồ; xương sườn chắn đạn | Cốt Kình Hồn, lao từ đầu hang tới cuối hang |

- Tên bí cảnh, trùm, luật đều tự đặt cho game này. Hình dùng lại sprite Jade Pass đã có, đổi màu và cỡ; nền vẽ bằng `tao-nen.py` như khu thường.
- Làm **Băng Tinh Quật trước** làm mẫu cho toàn bộ cơ chế (cửa, lệnh, giờ đếm, đợt, rương, bản lưu), ngay sau T02. Các bí cảnh khác làm cùng đợt đại lục của nó.

## Bản đồ thế giới

Thêm thẻ "Thế giới" vào bản đồ lớn (phím M), cạnh thẻ "Khu này".

- Vẽ Việt Long Tinh là bốn đại lục tách nhau bởi biển, **không** giống bản đồ thật nào (xem lưu ý về tên Hoàng Sa ở [09](09-noi-dung-truyen.md)).
- Mỗi khu là một ô hình nhỏ cắt từ nền khu (đã có sẵn cách thu nhỏ nền ở `src/ui/ban-do-nen.ts`), ghi tên và dải cảnh giới.
- Đánh dấu: chỗ mình đang đứng, khu có trùm, khu chưa tới (mờ).
- Bấm một khu: hiện đường đi và dải cảnh giới. Bấm lần nữa: truyền tống nếu được (mục dưới).

## Truyền tống

- Mỗi khu 1 có một Truyền Tống Trận. Khu 3 có thêm một trận nhỏ. Đi ngang qua trận là kích hoạt, ghi vào bản lưu.
- Trong một đại lục: truyền tống miễn phí giữa các trận đã kích hoạt.
- Sang đại lục khác: chỉ khi đã lên Trúc Cơ, đúng như mạch truyện ở [23](23-the-gioi.md). Trước đó ô đại lục khác hiện "Lên Trúc Cơ để vượt biển".
- Đang đánh hoặc vừa bị đánh 5 giây thì không truyền tống được.
- Bản lưu thêm `gates: string[]` các trận đã kích hoạt, gộp vào lần tăng version của T02 nếu làm cùng lúc, không thì lần sau.

## Thứ tự làm

| Đợt | Việc | Ghi chú |
| --- | --- | --- |
| 0 | Bí cảnh mẫu Băng Tinh Quật, khu phụ Hàn Vụ Lâm và Tuyết Vực Kiếm Trủng | Dựng xong cơ chế bí cảnh trên Băng Thiên đã có. Xong 24/12/2026; Hàn Vụ Lâm có sương mù quanh người chơi, Kiếm Trủng có trùm phóng kiếm theo vạch |
| 1 | U Nguyên 4 khu, Mê Vụ Chiểu, hai bí cảnh | Rừng và đêm, gần Băng Thiên nhất về cách vẽ nền |
| 2 | Hoàng Sa 4 khu, Phong Thực Thạch Lâm, hai bí cảnh | Cần thêm cách vẽ cát, cồn, thành cổ |
| 3 | Hải Châu 4 khu, Lưu Huỳnh Tiêu Đảo, hai bí cảnh | Cần thêm biển nhiều, cầu ván, xác thuyền |
| 4 | Bản đồ thế giới và truyền tống | Làm khi đã có ít nhất hai đại lục |

Mỗi đợt nghiệm thu như T06 và T20: đi thông 4 khu bằng bot, ảnh 3 cỡ màn hình, khung hình trên 55 lần mỗi giây ở khu đông nhất, nền khu trong Phaser tối đa 2, không vật nào đè lối đi.

## Lần mở rộng thứ hai (T35)

Thầy giao ngày 24/12/2026, sau khi xem đủ bốn đại lục: năm khu mỗi đại lục là ít, sau này phải mở rộng thêm, thế giới phải hoành tráng. **Cả ba bước đã làm, xem [42](42-viec-T35-the-gioi-lon.md).**

| Bước | Thêm gì | Mỗi đại lục có |
| --- | --- | --- |
| 1 | Hai khu Trúc Cơ và một khu thành lớn (đông dân, nhiều cửa hàng) | 8 khu |
| 2 | Hai khu Trúc Cơ Hậu kỳ, một khu hiểm ít người tới | 11 khu |
| 3 | Hiểm Địa Tứ Lục, vùng hoang ở giữa bốn đại lục theo truyện ([45](45-du-lieu-truyen.md)) | thêm 5 khu chung |
| 4 | Thượng Không Phù Châu, đảo nổi cho Nguyên Anh ([54](54-viec-T49-phu-chau.md), việc T49) | thêm 5 khu chung |

- Làm bước 1 sau T03 (lên được Trúc Cơ), nếu không thì khu mới không có ai đủ sức vào.
- **Dung lượng phải tính trước.** Cả `public/assets` đang khoảng 17,8 MB trên trần 20 MB, riêng nền khu 14,7 MB cho 20 khu và 2 bí cảnh. Nền đã tải theo từng khu nên thêm khu không làm mở game chậm đi; trước khi làm T35 phải chọn một trong hai: vẽ nền từ ô ghép dùng chung (nhẹ hơn nhiều, nên làm), hoặc nâng trần có lý do.
- Bản đồ thế giới hiện vẽ năm ô khu mỗi đại lục; thêm khu thì thẻ Thế giới phải chia hai mức: cả Việt Long Tinh, rồi từng đại lục.
- Khu mới dựng bằng `cong-cu/hinh/khu_moi.py` như T24, qua cùng bộ kiểm.

## Ngoài phạm vi

Nhiệm vụ và lời thoại các đại lục mới (T16), khu Trúc Cơ trở lên, thời tiết và ngày đêm (T26, xem [33](33-tinh-nang-bo-sung.md)).
