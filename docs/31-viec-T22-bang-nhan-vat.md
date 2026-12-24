# T22: bảng nhân vật, gom nút vào Cài đặt

> Từ 24/12/2026: Bảng nhân vật cột dọc ở trang này đã thay bằng trang Nhân vật trong cuốn sách của [T31](37-viec-T31-sach-trang-bi.md); luật "máy tính bị đánh vẫn để mở" cũng bỏ. Giữ lại để tra.

Làm trên nhánh `viec/T22-bang-nhan-vat`, tách từ `main` (`6f6b532`). Đọc [03](03-chuan-giao-dien.md), [00](00-thiet-ke-tong-the.md) mục Sức mạnh nhân vật, [11](11-viec-T02-tu-vi-canh-gioi.md).

**Thầy Bằng chốt ngày 23/12/2026:**

- Cần một bảng chỉ số nhân vật như các game khác.
- Các nút trên màn hình gọn lại, đưa vào Cài đặt. Game phải chơi được cả trên web lẫn trên điện thoại; bản web đang ổn.
- Cảnh giới một thang: Luyện Khí tới Độ Kiếp, mỗi đại cảnh giới 4 kỳ. **Thang Thể tu (Nhất Chuyển…) giữ nguyên**: cùng bậc, cùng sức mạnh, chỉ khác tên. Ai chọn đại đạo đầu tiên là Thể thì hiện tên Thể tu.
- Không cộng điểm tự do. Lên kỳ được điểm đạo, cộng vào ba mạch Linh, Thể, Hồn đã chọn. Phần này làm ở T02; T22 chỉ chừa chỗ. (Sau đó thầy đổi: bỏ điểm đạo, ba mạch lớn bằng thứ rơi từ yêu thú, xem [11](11-viec-T02-tu-vi-canh-gioi.md). Nút "+" trên bảng giữ nguyên, dùng để luyện hóa.)

## Việc cần làm

Người chơi bấm C (hoặc ô đạo hiệu góc trái trên) là thấy mình là ai, mạnh tới đâu, mạnh ở mạch nào. Màn chơi chỉ còn những nút cần khi đánh; mọi thứ bật tắt nằm trong Cài đặt.

| Kết quả nộp | Đặt ở |
| --- | --- |
| Bảng nhân vật | `src/ui/nhan-vat.ts`, `index.html`, `src/styles/main.css` |
| Hàng nút menu, Cài đặt thay cho Tạm dừng | `src/ui/screens.ts`, `src/ui/input.ts`, `src/ui/minimap.ts` |
| Tên cảnh giới theo đại đạo | `src/data/realms.ts` (chỉ tên, chưa có tu vi) |
| Số quái hạ trong thế giới được lưu | `src/main.ts` |
| Bài kiểm | `cong-cu/test/luat/nhan-vat.test.ts`, `cong-cu/test/hinh/nhan-vat.spec.ts`, sửa các bài cũ đang bấm `#bPause`, `#bAim`, `#bSnd` |

## Bố cục

Tham khảo cách các game nhập vai chơi trên điện thoại xếp nút: di chuyển góc trái dưới, chiêu góc phải dưới, menu và bản đồ ở góc trên; nút chạm rộng ít nhất 44 điểm ảnh; lúc đánh chỉ để lại nút cần dùng. Không chép hình hay giao diện của game nào.

Máy tính, 1280 × 800:

```
┌──────────────────────────────────────────────────────────────┐
│[Vân Hạc · Luyện Khí Sơ kỳ]           [Nhân vật][Túi][Nhiệm vụ][⚙]│
│[██████ sinh lực     ]                         ┌──────────────┐ │
│[██████ linh lực     ]                         │ bản đồ nhỏ   │ │
│ khí ấn ◆◆◆  tên khu                           └──────────────┘ │
│                                                                │
│                         (cảnh)                                 │
│                                                                │
│          [J][K][1][2][3][4][␣][Q][H]   thanh chiêu như cũ      │
└──────────────────────────────────────────────────────────────┘
```

Điện thoại ngang, 844 × 390 (cách chơi chính trên điện thoại, thầy chốt 23/12): như máy tính, hàng nút menu chỉ còn biểu tượng; cần di chuyển góc trái dưới, cụm chiêu góc phải dưới như hiện nay.

Điện thoại dọc, 390 × 844: hàng menu gập thành một nút Mục ở góc phải trên, bấm thì xổ xuống thành cột. Bản đồ nhỏ vẫn ẩn sau nút Bản đồ như T06. Vẫn chơi được, nhưng lúc vào trận hiện dòng "Xoay ngang màn hình để chơi" giữa màn, tự mờ sau 7 giây, không chặn thao tác.

- **Ô đạo hiệu** góc trái trên, ngay trên thanh máu: đạo hiệu và cảnh giới. Bấm vào thì mở bảng nhân vật.
- **Hàng nút menu** góc phải trên, ngay trên bản đồ nhỏ: Nhân vật (C), Túi đồ (B), Nhiệm vụ (T), Cài đặt (Esc). Túi đồ và Nhiệm vụ mờ, bấm thì báo "Sắp có" (T09, T08).
- **Bỏ** ba nút Tự ngắm, Âm, Tạm dừng ở góc phải trên. Lỗi nút Âm đè thanh máu trên điện thoại dọc (T17 mục 4) hết theo.

## Cài đặt

Thay cho bảng Tạm dừng, mở bằng Esc hoặc nút ⚙. Đang một người chơi nên vẫn dừng game khi mở.

| Thẻ | Có gì |
| --- | --- |
| Chung | Tự ngắm bật tắt, Âm bật tắt, Khung hình gần, vừa, xa |
| Phím | Bảng phím như bảng Tạm dừng cũ, thêm C mở bảng nhân vật |
| Khác | Ra sân luyện công (hoặc Về thế giới), Về chọn nhân vật, Nguồn và giấy phép |

Nút "Chơi tiếp" luôn ở dưới cùng. T04 sau này thêm âm lượng, độ rung, cỡ nút, đổi phím vào thẻ Chung và thẻ Phím.

## Bảng nhân vật

Mở bằng C, ô đạo hiệu, hoặc nút Nhân vật. Đóng bằng C, Esc, nút Đóng. Không dừng game, như bản đồ lớn.

Sửa ngày 23/12 theo ý thầy: bảng là một cột dọc sát cạnh trái, rộng tối đa 360 điểm ảnh, cao hết màn, game vẫn thấy và chơi được bên phải (cách xếp thường gặp ở game võ hiệp; chỉ học cách xếp, màu, khung, chữ là của Linh Khư Ký). Trên máy tính bị đánh vẫn để mở để xem số đổi; trên máy cảm ứng bảng che cần di chuyển nên bị đánh thì tự đóng.

| Phần | Nội dung |
| --- | --- |
| Đầu | Đạo hiệu, cảnh giới, xuất thân, đại đạo, đại lục. Thanh tu vi để trống, ghi sắp có |
| Ba mạch | Ba ô Linh, Thể, Hồn cạnh nhau, mỗi ô có nút cộng điểm đạo (tắt cho tới T02). Mạch đã chọn hiện phần sức mạnh đang nhận, dưới ghi các chỉ số mạch đó nâng. Mạch chưa chọn mờ đi |
| Linh căn | Mỗi linh căn một ô, tên tô màu hệ |
| Chỉ số | Chia ba nhóm. Tấn công: Công, Bạo kích, Xuyên giáp, Giảm hồi chiêu, Thưởng linh căn. Phòng thủ: Sinh lực, Thủ. Hồi phục: Linh lực, Hút sinh lực |
| Vũ khí | Món đang cầm, món dự phòng, các chiêu. Tay không thì ghi rõ và nhắc tới thợ rèn |
| Thành tích | Số quái đã hạ, số trùm đã hạ, thời gian chơi |

- Số trên bảng lấy đúng giá trị trận đang dùng (`game.p`), làm tròn một lần khi hiện, để bảng không lệch với lúc đánh.
- Phần trăm ghi một chữ số thập phân nếu dưới 10%, còn lại số nguyên.
- Mạch nâng gì, theo công thức đang chạy ở `src/core/rules.ts`: Linh nâng Công, bớt Sinh lực; Thể nâng Sinh lực và Thủ, bớt Công; Hồn nâng Bạo kích, Xuyên giáp, Giảm hồi chiêu, bớt chút Sinh lực.

## Tên cảnh giới

| Bậc | Linh tu, Hồn tu | Thể tu |
| --- | --- | --- |
| 1 | Luyện Khí | Nhất Chuyển |
| 2 | Trúc Cơ | Nhị Chuyển |
| 3 | Kim Đan | Tam Chuyển |
| 4 | Nguyên Anh | Tứ Chuyển |
| 5 | Hóa Thần | Ngũ Chuyển |
| 6 | Luyện Hư | Lục Chuyển |
| 7 | Hợp Thể | Thất Chuyển |
| 8 | Độ Kiếp | Bát Chuyển |

Kỳ: Sơ kỳ, Trung kỳ, Hậu kỳ, Viên mãn. Chưa có T02 thì mọi nhân vật ở bậc 1 Sơ kỳ.

## Số quái hạ

Hiện chỉ cộng vào bản lưu khi trận `fight` kết thúc, đánh trong thế giới thì mất. Cộng phần mới hạ vào `stats.kills`, `stats.bossKills` mỗi lần tự lưu, không cộng trùng.

## Nghiệm thu

- [ ] C, ô đạo hiệu, nút Nhân vật đều mở bảng; C, Esc, Đóng đều đóng; máy cảm ứng bị đánh thì tự đóng, máy tính để mở.
- [ ] Số trên bảng khớp `game.p` của trận đang chạy với 6 bộ nhân vật khác nhau (bài kiểm luật).
- [ ] Đại đạo đầu là Thể thì hiện "Nhất Chuyển Sơ kỳ", còn lại "Luyện Khí Sơ kỳ".
- [ ] Hạ quái trong thế giới, tải lại trang: số quái hạ còn nguyên, không cộng trùng khi tự lưu nhiều lần.
- [ ] Esc khi không có bảng nào mở thì mở Cài đặt và dừng game; Esc lần nữa thì chơi tiếp. Esc khi đang mở bảng nhân vật, bản đồ lớn, biển chỉ đường thì chỉ đóng bảng đó.
- [ ] Tự ngắm, Âm, Khung hình trong Cài đặt làm đúng như nút cũ.
- [ ] Ở 1280 × 800, 844 × 390, 390 × 844: không nút nào đè nhau, không ra ngoài màn hình, nút chạm trên điện thoại rộng ít nhất 44 điểm ảnh, bảng nhân vật đọc được không phải cuộn ngang.
- [ ] `npm run kiem-tra`, `npm run can-bang`, `npm run test:hinh` xanh; `can-bang` không đổi bảng số.

## Lưu ý

- Ngoài phạm vi: tu vi, điểm đạo, thiên phú (T02); túi đồ, trang bị (T09); nhiệm vụ (T08); âm lượng, đổi phím (T04).
- Muốn có bản cài lên điện thoại như ứng dụng thì làm sau thành việc riêng: trước là bản web cài được (PWA, có biểu tượng trên màn hình chính, mở toàn màn hình, khóa ngang), sau mới tính đóng gói lên kho ứng dụng.
