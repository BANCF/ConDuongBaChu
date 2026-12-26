# 86. Việc T58: Săn dị vật thiên địa

**Trạng thái: chờ thầy duyệt (26/12/2026).** Thầy giao 25/12: chỗ săn, sự kiện, luyện hóa để bổ trợ và nâng chiêu, bán được, theo truyện.

## 1. Lấy gì từ truyện

Đọc trong bản epub của thầy, chỉ lấy dữ kiện:

- Mỗi người thường chỉ luyện hóa nổi một dị thuộc tính, thêm thứ nữa dễ hỏng thân thể. Vì vậy trong game có thể luyện nhiều thứ nhưng **chỉ mang một thứ**.
- Dị vật có linh trí, hóa hình được. Vì vậy muốn lấy phải đấu với hình hóa của nó.
- Tin tức và bản thân dị vật đều rất đắt. Vì vậy tinh hoa thừa bán được giá cao.
- Dị Hỏa Bảng: mười hai loại đã rõ tên, đặt trong thẻ Dị vật để đọc, không săn được. Hạng 1, 2, 14, 16 truyện chưa cho tên dùng được nên bỏ trống.

Tám dị vật săn được là **tự đặt**, đã dò cả truyện không trùng ([09](09-noi-dung-truyen.md)). Người chơi không lấy đồ của nhân vật truyện.

## 2. Vòng chơi

1. **Lần dấu vết.** Hạ yêu thú trong đúng khu: thường 1, tinh anh 6, trùm 12. Bảng tin báo ở 15, 30, 45.
2. **Dị tượng.** Đủ 60 thì cột sáng hiện ở một trong ba chỗ của khu, có chấm trên hai bản đồ.
3. **Hóa hình.** Lại gần thì dị vật thành trùm. Dấu vết tụt ngay còn 30: thắng thì lấy một phần tinh hoa, gục hoặc rời khu thì phải lần lại nửa đường. Thoát game giữa trận cũng vậy.
4. **Luyện hóa** ở trang Công pháp, thẻ Dị vật.

| Dị vật | Hệ | Khu | Thấp nhất | Bán một phần |
| --- | --- | --- | --- | --- |
| Vạn Cổ Hàn Tủy | Băng | Vô Quang Băng Uyên | Trúc Cơ Viên mãn | 3000 |
| Xích Tủy Địa Viêm | Hỏa | Phần Thiên Hỏa Ngục | Trúc Cơ Viên mãn | 3000 |
| Minh Hà Trọng Thủy | Thủy | Vô Đáy Hải Uyên | Trúc Cơ Viên mãn | 3000 |
| Khô Vinh Mộc Tâm | Mộc | Vạn Mộ Lĩnh | Trúc Cơ Viên mãn | 3000 |
| Táng Cốt Mẫu Thổ | Thổ | Táng Cốt Cổ Đạo | Kim Đan Hậu kỳ | 7000 |
| Thái Bạch Canh Kim | Kim | Phùng Thiên Đài | Kim Đan Viên mãn | 7000 |
| Thanh Tiêu Lôi Tương | Lôi | Lôi Trì Vân Uyên | Nguyên Anh Hậu kỳ | 14000 |
| Vô Thanh Phong Tủy | Phong | Đoạn Tinh Nhai | Nguyên Anh Viên mãn | 14000 |

Người tới có cảnh giới cao hơn khu thì hình hóa mạnh theo người, nên lên cao rồi quay lại vẫn phải đánh thật.

## 3. Luyện hóa

| Tầng | Tinh hoa | Tinh thạch cùng hệ | Sức công năng | Sát thương cùng hệ |
| --- | --- | --- | --- | --- |
| 1 | 1 | 0 | 60% | +4% |
| 2 | 1 | 4 | 70% | +5% |
| 3 | 2 | 8 | 80% | +6% |
| 4 | 3 | 12 | 90% | +8% |
| 5 | 4 | 16 | 100% | +10% |

Hợp linh căn thì công năng mạnh thêm 15%. Đổi thứ đang mang lúc nào cũng được, trừ trong bí cảnh. Công năng là nội tại hai nhịp, dùng khuôn của kỳ trân ([85](85-viec-T56-ky-tran.md)).

## 4. Số đo

Hình hóa đo cùng thước với chúa vùng ([84](84-viec-T78-trum-kho.md)): chuẩn bị đủ, để ý được 8 phần 10 vùng đỏ thì thắng từ 46% tới 67%. Đồ xịn mà đứng ì thì thua, kể cả khi hình hóa mạnh theo người ở Nguyên Anh Viên mãn (đã đo bốn con ở mức này).

Công năng tầng 5 lúc cày đồng, tính cả phần sát thương cùng hệ:

| Dị vật | Thêm sát thương |
| --- | --- |
| Hàn Tủy | 19,8% |
| Địa Viêm | 19,2% |
| Canh Kim | 19,0% |
| Phong Tủy | 18,4% |
| Lôi Tương | 18,4% |
| Trọng Thủy | 15,2%, kèm giảm đòn |
| Mộc Tâm | 12,5%, kèm hồi máu |
| Mẫu Thổ | 10,0%, kèm khiên |

## 5. Chỗ nối trong mã

| Phần | File |
| --- | --- |
| Dữ liệu, lối đánh, hình hóa, công năng | `src/data/di-vat.ts` |
| Săn, luyện hóa | `src/core/di-vat.ts`; tính sức ở `src/core/di-vat-luc.ts` |
| Vẽ dị tượng | `src/render/di-vat.ts` |
| Thẻ Dị vật | `src/ui/the-di-vat.ts`, `src/styles/di-vat.css` |
| Bản lưu | `SAVE_VERSION` 18, `src/save/di-vat.ts`. Nhân vật cũ: sổ trống |
| Bài kiểm | `luat/di-vat`, `can-bang/trum-di-vat`, `can-bang/di-vat`, `hinh/di-vat` |

Bộ đòn của hình hóa để ở `LORDS_DI`, không gộp vào `LORDS`, vì Vấn Tâm Tháp bốc trùm từ bảng đó.

Nhân vật thử của thầy (`?thu&nhanvat`) có đủ tám dị vật tầng 5 và còn thiếu một con là dị tượng hiện, để đấu thử ngay.

## 6. Còn lại

- Hình hóa đang mượn hình có sẵn (hổ, chim lửa, rùa, cây yêu, đá, bọ ngựa, rồng, cáo). Biểu tượng tám dị vật cũng đang mượn. Vẽ tranh riêng khi có lượt vẽ.
- Các loại khác trong truyện (dị lôi, dị thủy, dị thổ có tên) để dành cho trang Giang hồ hoặc đợt sau.
