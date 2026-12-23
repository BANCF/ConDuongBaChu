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
| 1 | U Nguyên 4 khu | Rừng và đêm, gần Băng Thiên nhất về cách vẽ nền |
| 2 | Hoàng Sa 4 khu | Cần thêm cách vẽ cát, cồn, thành cổ |
| 3 | Hải Châu 4 khu | Cần thêm biển nhiều, cầu ván, xác thuyền |
| 4 | Bản đồ thế giới và truyền tống | Làm khi đã có ít nhất hai đại lục |

Mỗi đợt nghiệm thu như T06 và T20: đi thông 4 khu bằng bot, ảnh 3 cỡ màn hình, khung hình trên 55 lần mỗi giây ở khu đông nhất, nền khu trong Phaser tối đa 2, không vật nào đè lối đi.

## Ngoài phạm vi

Nhiệm vụ và lời thoại các đại lục mới (T16), khu Trúc Cơ trở lên, thời tiết và ngày đêm (xem [33](33-tinh-nang-bo-sung.md)).
