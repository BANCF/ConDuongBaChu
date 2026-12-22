# O05: luật đánh chung

> **Đổi ngày 22/12/2026, game thành thế giới chung ([23](23-the-gioi.md)).** Gói này viết cho phòng 4 người đánh theo đợt, chưa giao được. Còn dùng được phần chọn mục tiêu, gục, cứu, phản ứng chung cho phòng trùm của tổ đội. Viết lại: ở khu chung quái không nhân sinh lực theo số người, ai có đánh trúng đều được tu vi và tính nhiệm vụ.

Cần O04 xong trước. Đọc [13](13-kien-truc-online.md).

## Việc cần làm

Đặt luật cho 2 tới 4 người cùng đánh, thử bằng bot trên máy, chưa có mạng.

| Kết quả nộp | Đặt ở | Quy cách |
| --- | --- | --- |
| Số liệu đánh chung | `src/data/coop.ts` | Chỉ dữ liệu |
| Chọn mục tiêu, gục, cứu | `src/core/coop.ts`, `foes.ts`, `damage.ts` | |
| Kết quả từng người | `GameState.over.heroes` | Sát thương, hạ quái, lần gục, lần cứu |
| Bài kiểm và bot | `cong-cu/test/luat/danh-chung.test.ts`, thêm vào `can-bang` | |

## Dữ liệu và số liệu

**Các số dưới đây là đề xuất, đo bằng bot rồi báo thầy chốt.** `n` là số người lúc trận bắt đầu.

| Thứ | Luật |
| --- | --- |
| Sinh lực quái thường | nhân `1 + 0,6 × (n − 1)` |
| Sinh lực boss | nhân `1 + 0,85 × (n − 1)` |
| Công của quái | không đổi |
| Số quái | không đổi, để điện thoại chạy nổi |
| Quái chọn ai | người còn đứng gần nhất, giữ ít nhất 2 giây |
| Boss chọn ai | mỗi đòn chọn lại, không nhắm một người quá 2 đòn liền khi còn người khác |
| Đánh trúng đồng đội | không bao giờ |
| Ấn thuộc tính trên quái | dùng chung: người này đóng Hỏa, người kia đánh Lôi thì nổ phản ứng, công tính theo người kích |
| Hồi sinh lực, khiên | chỉ cho mình |
| Gục | sinh lực về 0: nằm lại, không bị nhắm, không làm gì được |
| Cứu | đứng trong 40 đơn vị đủ 3 giây, bị trúng đòn thì đếm lại. Dậy với 30% sinh lực, bất tử 1,5 giây |
| Thua | mọi người cùng gục |
| Sang đợt mới | người đang gục tự dậy với 30% sinh lực |
| Rời trận | nhân vật biến mất, `n` không đổi |
| Khựng hình | chỉ là hình trên máy từng người, trận không dừng |
| Tạm dừng | trận chung không dừng được |

Quái không hiện ra trong 130 đơn vị quanh **bất kỳ** người nào.

## Nghiệm thu

- [ ] Trận một người vẫn khớp `vang.json` 100%.
- [ ] Bot 2, 3, 4 người, mỗi loại 36 trận: tỷ lệ thắng và thời gian trận ghi thành bảng, thời gian không lệch quá 30% so với một người.
- [ ] Một bot đứng yên trong nhóm 2 người: người còn lại vẫn thắng được trên 40% số trận.
- [ ] Gục, cứu, bị ngắt khi cứu, cùng gục, rời trận: mỗi thứ một bài kiểm.
- [ ] Phản ứng thuộc tính giữa hai người chạy đủ 7 phản ứng trong bảng `REACTIONS`.
- [ ] Khi đủ 4 người, mọi đòn của quái vẫn báo trước đúng thời gian trong [02](02-chuan-my-thuat.md).
- [ ] `npm run kiem-tra` và `npm run can-bang` xanh.

## Lưu ý

- Ngoài phạm vi: đánh nhau giữa người chơi, tổ đội cố định, chia đồ.
- Đổi số thì ghi số cũ, số mới vào `HANDOFF-LOG.md`.
