# T14: chương đầu, Băng Thiên

Cần T15 xong trước. Đọc [09](09-noi-dung-truyen.md), [23](23-the-gioi.md).

## Việc cần làm

Ghép mọi thứ thành một chương chơi được từ đầu tới cuối: tỉnh dậy ở Tuyết Khê Thôn, hạ Hàn Uyên Bạch Hổ, đầy Luyện Khí Viên mãn.

| Kết quả nộp | Đặt ở | Quy cách |
| --- | --- | --- |
| Sáu việc chính, ba việc phụ | `src/data/the-gioi/bang-thien/nhiem-vu.ts` | Đúng bảng trong [09](09-noi-dung-truyen.md) |
| Lời thoại | `src/data/the-gioi/bang-thien/thoai.ts` | Thầy duyệt trước khi gộp |
| Ba việc của Hệ Thống | `src/data/the-gioi/he-thong.ts` | Dùng chung bốn đại lục |
| Trùm có lớp lang | `src/core/packs.ts`, `foes.ts` | Vòng bắt đầu, còn 50% đổi nhịp, gục thì nằm lại, không nổ |
| Đo nhịp chơi | `cong-cu/test/can-bang/chuong-dau.test.ts` | Bot làm hết chương |
| Bài kiểm hình | `cong-cu/test/hinh/chuong-dau.spec.ts` | Chụp 6 cảnh chính |

## Dữ liệu và số liệu

**Đường tu vi:** cần 600 + 810 + 1.020 + 1.230 = 3.660. Nhiệm vụ cho 1.830, còn lại từ quái (10 mỗi con ở 1 linh căn). Nhịp mong muốn:

| Xong việc | Tu vi cộng dồn từ nhiệm vụ | Nên đang ở |
| --- | --- | --- |
| `bt2` | 180 | Sơ kỳ |
| `bt3` | 380 | cuối Sơ kỳ |
| `bt4` | 640, thêm việc phụ | Trung kỳ |
| `bt5` | 960, thêm việc phụ | Hậu kỳ |
| `bt6` | 1.320 | Viên mãn |

- Cổng vào Băng Phách Động cần xong `bt4`. Cổng vào Bạch Hổ Nhai cần xong `bt5`.
- Cả chương 60 tới 90 phút cho người mới, theo [00](00-thiet-ke-tong-the.md) là khoảng 1 giờ 15 phút. Không bắt đứng một bãi cày quá 6 phút liền.
- Ba việc phụ, mỗi việc 100 tu vi: Thạch Đại Ngưu nhờ nhặt 5 mảnh giáp của Thạch Khôi; Bạch Tố Cầm nhờ hái 6 cây hàn thảo; Tiểu Tuyết nhờ tìm con sói cũ (đến nơi, nói chuyện, không đánh).
- Lời thoại mỗi việc: 3 tới 6 câu lúc giao, 1 tới 2 câu khi hỏi lại, 2 tới 4 câu lúc trả. Theo cột tính cách và xưng hô. Chỗ gọi người chơi viết `{goi}`, để T07 thay theo giới tính; không viết cứng "anh" hay "chị".
- Không nhắc tên Lạc Nam cho tới khi câu "Chương đầu xảy ra trước hay sau" trong mục chờ của [09](09-noi-dung-truyen.md) có trả lời.

## Nghiệm thu

- [ ] Bot làm trọn chương từ nhân vật trắng tay, đủ 3 xuất thân × 3 đại đạo. Ghi bảng thời gian từng việc.
- [ ] 3 người chưa từng chơi đi hết chương mà không cần chỉ. Ghi chỗ họ dừng lại quá 1 phút.
- [ ] Bỏ dở ở từng việc, tải lại trang, chơi tiếp được.
- [ ] Làm việc phụ trước hay sau việc chính đều không kẹt.
- [ ] Sau khi hạ Bạch Hổ: đoạn khách áo tím chạy đúng một lần, thôn đổi lời chào.
- [ ] Mọi tên riêng trong code có trong [09](09-noi-dung-truyen.md). Có bài kiểm dò tên lạ.
- [ ] `npm run kiem-tra`, `can-bang`, `test:hinh` xanh.

## Lưu ý

- Lời thoại do AI viết nháp theo [09](09-noi-dung-truyen.md), thầy và tác giả sửa. Để trong một file để sửa không đụng code.
- T16 làm U Nguyên, Hoàng Sa, Hải Châu bằng đúng máy móc này: chỉ thêm dữ liệu và nền. Phải sửa code mới làm được thì ghi lại vì sao.

## Đã làm ngày 24/12/2026 (gồm T16 cho ba đại lục kia)

- Cả bốn đại lục làm bằng cùng một máy, khác nhau chỉ ở dữ liệu: `src/data/the-gioi/<đại lục>/nhiem-vu.ts`, lời thoại nằm luôn trong đó.
- Tu vi thưởng việc 3, 4, 5 tăng lên 240, 340, 460; việc phụ 140. Bảng nhịp ở trên là bản cũ.
- Bot (`can-bang/chuong-dau`) làm trọn chương từ trắng tay, đi bộ thật, tính cả giờ đọc thoại. Người mới chậm hơn bot khoảng 2 tới 3 lần. Bảng số ghi ở `HANDOFF-LOG.md`.
- Còn chờ người thật: 3 người chưa từng chơi đi hết chương (thầy nhờ học sinh), thầy và tác giả sửa lời thoại.
