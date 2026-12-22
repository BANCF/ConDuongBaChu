# T03: đột phá và Thiên Kiếp

Cần T14 xong trước. Đọc [23](23-the-gioi.md).

**Đổi ngày 22/12/2026 vì dựng thế giới trước:** Thiên Kiếp chạy trên máy người chơi, ở đài đá ngoài vùng an toàn của khu 1. Bắt đầu được khi Luyện Khí Viên mãn đầy tu vi và đã xong việc chính số 6. Từ O08 máy chủ gieo tỷ lệ và chấm kết quả.

## Việc cần làm

Luyện Khí Viên mãn đầy tu vi thì đột phá lên Trúc Cơ: ngưng tụ, rồi tự tay né sét trong 60 giây.

| Kết quả nộp | Đặt ở | Quy cách |
| --- | --- | --- |
| Số liệu đột phá | `src/data/tribulation.ts` | Đủ 7 lần đột phá tới Độ Kiếp |
| Luật Thiên Kiếp | `src/core/tribulation.ts` | Chế độ chơi mới `kiep`, chạy trong `stepGame` |
| Bảng ngưng tụ, bảng kết quả | `src/ui/screens.ts` | |
| Bài kiểm và bot né sét | `cong-cu/test/luat/thien-kiep.test.ts`, thêm vào `can-bang` | |

## Bối cảnh

Đây là cao trào của chương đầu, phải khác hẳn đánh quái: không có quái, chỉ có trời và người. Trụ được hay không là do tay chơi.

## Dữ liệu và số liệu

| Lên | Tỷ lệ ngưng tụ | Số đợt sét |
| --- | --- | --- |
| Trúc Cơ | 80% | 3 |
| Kim Đan | 75% | 5 |
| Nguyên Anh | 70% | 7 |
| Hóa Thần | 65% | 9 |
| Luyện Hư | 60% | 11 |
| Hợp Thể | 55% | 13 |
| Độ Kiếp | 50% | 15 |

- Trượt ngưng tụ: mất 10% tu vi của kỳ, lần sau cộng 10 điểm %, tối đa 95%. Bảng phải hiện rõ tỷ lệ trước khi bấm.
- Trong 60 giây chia đều các đợt. Giữa hai đợt nghỉ ít nhất 3 giây.
- **Các số dưới đây là đề xuất, đo bằng bot rồi báo thầy chốt:** mỗi tia báo trước 0,9 giây bằng vòng đỏ bán kính 30; trúng mất 20% sinh lực tối đa; đợt thứ n có 4 + 2n tia, một phần ba nhắm vào chỗ người chơi đang đứng, còn lại rải quanh trong 140 đơn vị.
- Sét không giết ngay: từ hơn 20% sinh lực trở lên không bao giờ gục vì một tia.
- Linh căn Lôi nhận ít hơn 20% sát thương sét. Ma tu thêm 2 đợt. Yêu tu không hóa hình được.
- Được dùng lướt né, bình hồi sinh lực, chiêu tạo khiên.
- Gục: coi như trượt, mất 10% tu vi, tỉnh ở vùng an toàn. Không mất nhân vật.
- Vượt qua: lên Trúc Cơ Sơ kỳ, hồi đầy, cột sáng lớn, bảng ghi chỉ số cũ và mới.

Hình và tiếng dùng thứ có sẵn: `pillarFx`, `boltFx`, `spikeFx` hệ Lôi, tiếng `explosion`, `boss_roar`. Trời tối dần theo đợt bằng màu ánh sáng nền.

## Nghiệm thu

- [ ] Chỉ mở khi Viên mãn đầy tu vi.
- [ ] Mọi tia đều có vòng báo ít nhất 0,9 giây trước khi đánh, có bài kiểm.
- [ ] Bot đứng yên: vượt dưới 5%. Bot đi ra khỏi vòng đỏ: vượt trên 90%. Mỗi loại 100 lượt.
- [ ] Trượt và gục trừ đúng 10%, tỷ lệ lần sau đúng, còn nguyên sau khi tải lại trang.
- [ ] Tắt trang giữa Thiên Kiếp: mở lại vẫn ở Viên mãn, không mất gì, không được gì.
- [ ] Máy bật giảm chuyển động: không rung, không chớp toàn màn hình.
- [ ] Không quá 3 lần chớp sáng mạnh trong một giây ở mọi trường hợp.
- [ ] Chơi được bằng cảm ứng ở cả màn hình dọc và ngang.

## Lưu ý

- Ngoài phạm vi: đan đột phá, Định Hồn Quan, ải tâm ma, lôi kiếp của Thể Tu.
- Chữ trên bảng để ngắn, lời dẫn của Hệ Thống ghi `TODO-NOI-DUNG`.
