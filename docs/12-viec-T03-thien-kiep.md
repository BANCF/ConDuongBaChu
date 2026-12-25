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
- **Các số dưới đây là đề xuất, đo bằng bot rồi báo thầy chốt:** mỗi tia báo trước 0,9 giây bằng vòng đỏ bán kính 30; trúng mất 22% sinh lực tối đa (T55 nâng từ 20%; giáp, mạch Thể, Thể tu làm nhẹ bớt, nhẹ nhất còn một phần tư); đợt thứ n có 4 + 2n tia, một phần ba nhắm vào chỗ người chơi đang đứng, còn lại rải quanh trong 140 đơn vị.
- Sét không giết ngay: từ hơn 22% sinh lực trở lên không bao giờ gục vì một tia.
- Linh căn Lôi nhận ít hơn 20% sát thương sét. Ma tu thêm 2 đợt. Yêu tu không hóa hình được.
- Được dùng lướt né, bình hồi sinh lực, chiêu tạo khiên.
- Gục: coi như trượt, mất 10% tu vi, tỉnh ở vùng an toàn. Không mất nhân vật.
- Vượt qua: lên Trúc Cơ Sơ kỳ, hồi đầy, cột sáng lớn, bảng ghi chỉ số cũ và mới.

Hình và tiếng dùng thứ có sẵn: `pillarFx`, `boltFx`, `spikeFx` hệ Lôi, tiếng `explosion`, `boss_roar`. Trời tối dần theo đợt bằng màu ánh sáng nền.

## Đã làm (24/12/2026), khác với đề bài chỗ nào

- Đài là một khu riêng tên **Vấn Kiếp Đài** trên biển mây, bốn đại lục dùng chung một nền; cổng đá ở khu 1 của mỗi đại lục. Đứng giữa đài nhấn E (hoặc nút Ngưng tụ). Tên và lời dẫn tự đặt, `TODO-NOI-DUNG`.
- Không thêm chế độ chơi mới: chạy ngay trong thế giới, trạng thái ở `game.kiep`. File thật: `src/data/thien-kiep.ts`, `src/core/thien-kiep.ts`, `src/render/thien-kiep.ts`, `src/ui/thien-kiep.ts`.
- Ngưng tụ mất 2,2 giây rồi mới biết thành hay trượt.
- Mỗi đợt đánh thành từng loạt chứ không rải lẻ từng tia: **rải** (một tia nhắm người, hai tia quanh), **đuổi** (ba tia theo chân), **vòng** (vòng tia chừa một lối), và **tia chính** to gấp đôi, báo trước 1,5 giây, luôn khép lại đợt. Đợt thứ n có 4 + 2n loạt, hai loạt cách nhau ít nhất 1,15 giây.
- Mỗi đợt dài ít nhất 12 giây để còn chỗ thở, nên từ Nguyên Anh trở lên cả trận dài hơn 60 giây (Độ Kiếp 15 đợt là 3 phút).
- Đang ngưng tụ hay đang bị sét đánh thì cổng xuống núi khóa, không ngồi thiền được, không tự hồi sinh lực.

Bot đo 100 lượt mỗi loại: đứng yên 0%; bước ra khỏi vòng đỏ (phản xạ 0,25 giây và 0,5 giây, chỉ đi bộ) 100%; Ma tu 5 đợt 100% (40 lượt).

## Nghiệm thu

- [x] Chỉ mở khi Viên mãn đầy tu vi.
- [x] Mọi tia đều có vòng báo ít nhất 0,9 giây trước khi đánh, có bài kiểm.
- [x] Bot đứng yên: vượt dưới 5%. Bot đi ra khỏi vòng đỏ: vượt trên 90%. Mỗi loại 100 lượt.
- [x] Trượt và gục trừ đúng 10%, tỷ lệ lần sau đúng, còn nguyên sau khi tải lại trang.
- [x] Tắt trang giữa Thiên Kiếp: mở lại vẫn ở Viên mãn, không mất gì, không được gì.
- [x] Máy bật giảm chuyển động: không rung, không chớp toàn màn hình.
- [x] Không quá 3 lần chớp sáng mạnh trong một giây ở mọi trường hợp.
- [x] Chơi được bằng cảm ứng ở cả màn hình dọc và ngang.

## Lưu ý

- Ngoài phạm vi: đan đột phá, Định Hồn Quan, ải tâm ma, lôi kiếp của Thể Tu.
- Chữ trên bảng để ngắn, lời dẫn của Hệ Thống ghi `TODO-NOI-DUNG`.
