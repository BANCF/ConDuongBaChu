# 85. Việc T56 đợt 3: Kỳ trân của Vòng quay

**Trạng thái: chờ thầy duyệt (26/12/2026).** Claude làm luật và giao diện, bộ tạo ảnh của Antigravity vẽ tranh. Thầy giao từ T57: món "hiếm và mạnh" cho Vòng quay, khoảng hai tuần một vòng với một, hai món.

## 1. Mười hai món, sáu đôi

Mỗi kỳ quay là một đôi: một vũ khí ở ô đỉnh, một pháp bảo ở ô đáy, đều Cực phẩm. Sáu kỳ đủ sáu loại vũ khí rồi quay lại từ đầu.

| Kỳ | Tên | Cấp | Vũ khí | Pháp bảo |
| --- | --- | --- | --- | --- |
| 1 | Dạ Vũ Thính Phong | Địa | Dạ Vũ Kiếm | Thính Vũ Tán |
| 2 | Tàn Dương Bất Tắt | Địa | Vãn Chiếu Đao | Trường Minh Đăng |
| 3 | Kinh Trập Xuân Lôi | Thiên | Kinh Trập Thương | Xuân Lôi Cổ |
| 4 | Lạc Nguyệt Đảo Dược | Thiên | Lạc Nguyệt Cung | Đảo Dược Thố |
| 5 | Di Sơn Trấn Nhạc | Linh | Di Sơn Thủ | Trấn Nhạc Ấn |
| 6 | Sinh Diệt Âm Dương | Linh | Sinh Diệt Trượng | Âm Dương Ngư |

Tên đều tự đặt, đã dò với truyện, không trùng vật có chủ. Dữ liệu ở `src/data/ky-tran.ts`.

## 2. Khác món thường ở đâu

- **Chỉ có ở Vòng quay:** không rơi, không bày bán, không mua thẳng được, tinh luyện không ra. Trường `ky` trong dữ liệu đánh dấu; mọi chỗ rơi, bán, rèn hỏi chung một hàm `monThuong`.
- **Nội tại hai nhịp:** nhịp đầu là một trong 17 khuôn sẵn có, nhịp sau (`phu`) là một khuôn khác, chạy cùng lúc hoặc chậm hơn `cho` giây. Độ lớn nhịp sau theo cùng tương hợp và cấp với nhịp đầu.
- **Cộng hưởng:** cầm vũ khí và mang pháp bảo cùng đôi thì mọi sát thương +6%. Thẻ món ghi hai món của đôi, món nào đang mang thì có dấu ✓.
- Chỉ số chính bằng món thường cùng cấp, cùng ô. Đồ vượt cảnh giới vẫn theo luật docs/63 mục 1. Trước trùm vẫn chịu luật T78 (docs/84), nên kỳ trân không thay được tay nghề.

## 3. Số đo

`can-bang/ky-tran`: cày đồng ở đúng cảnh giới của món, trung bình giữa một con và bốn con. Phần trăm sát thương nội tại thêm được, so với món thường cùng cấp, cùng ô.

| Món | Kỳ trân | Món thường mạnh nhất |
| --- | --- | --- |
| Dạ Vũ Kiếm | 17,9 | 14,1 |
| Vãn Chiếu Đao | 13,1 | 11,1 |
| Kinh Trập Thương | 11,5 | 22,0 |
| Lạc Nguyệt Cung | 13,3 | 17,4 |
| Di Sơn Thủ | 16,8 | 12,4 |
| Sinh Diệt Trượng | 15,8 | 13,1 |
| Thính Vũ Tán | 1,8 | 11,4 |
| Trường Minh Đăng | 12,3 | 11,4 |
| Xuân Lôi Cổ | 10,2 | 12,1 |
| Đảo Dược Thố | 0 | 12,1 |
| Trấn Nhạc Ấn | 8,9 | 16,2 |
| Âm Dương Ngư | 16,0 | 16,2 |

Thính Vũ Tán, Đảo Dược Thố, Trấn Nhạc Ấn thiên về giữ mạng nên phần sát thương thấp. Bài kiểm giữ: vũ khí thêm trên 3%, không món nào quá gấp rưỡi món thường mạnh nhất.

## 4. Tranh

- Tờ `kt-1` 12 kỳ trân; `vk-1`, `vk-2` biểu tượng riêng cho 27 vũ kỹ cấp cao; `h4`, `h5`, `h6` là 48 món Thiên, Linh cấp trước đây mượn hình Huyền cấp. Vậy cả 96 món cấp cao và 27 vũ kỹ đều có tranh riêng.
- `cong-cu/hinh/dong_vat.py --noi`: chỉ cắt thêm mã mới, giữ nguyên các ô cũ, dùng khi máy không đủ tờ gốc.
- `"quang": 1` trong `to_vat.json`: bỏ quầng sáng lẫn nền hồng, không thì mép món bị ám xanh.

## 5. Bài kiểm

- `luat/ky-tran`: đủ sáu đôi khớp với sáu kỳ quay, tranh riêng, không rơi, không bán, không rèn ra, từng nhịp có tác dụng, cộng hưởng chỉ khi đủ đôi.
- `can-bang/ky-tran`, `hinh/ky-tran` (chụp hai nhịp của 12 món, thẻ món).
- `hinh/vong-quay` đổi tên món mong đợi ở ô đầu từ Tinh Lạc Kiếm (Huyền cấp) sang Dạ Vũ Kiếm (Địa cấp), vì danh sách kỳ tạm đã thay bằng danh sách thật.

## 6. Biết rồi, để đó

Hàm `later` bỏ mất việc hẹn 0 giây khi được gọi từ trong một việc hẹn khác. Thử sửa ở gốc thì bốn trùm lệch khỏi khung vừa cân ở T78, nên chỉ chặn trong nội tại trang bị (`henSau`). Muốn sửa ở gốc thì phải cân lại trùm.
