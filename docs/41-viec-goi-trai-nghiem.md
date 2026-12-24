# Gói trải nghiệm: T21, T04, T37, T25, T17

Làm ngày 24/12/2026. Bốn việc nhỏ và một việc sửa lỗi, gộp một gói vì cùng đụng màn hình chơi và Cài đặt.

## T21: tự đi

| Bấm vào | Thì |
| --- | --- |
| Một chỗ trên bản đồ lớn | Đi tới đúng chỗ đó, vòng qua nhà, nước, vách |
| Chấm hoặc tên một người (bản đồ, danh sách bên phải) | Đi tới, tới nơi thì người đó mở lời luôn |
| Cổng trên bản đồ | Đi qua cổng. Bí cảnh và cổng còn khóa thì chỉ tới trước cổng |
| Khu trên thẻ Thế giới, nút "Tự đi bộ tới đây" | Đi bộ qua các khu ở giữa |
| Dòng nhiệm vụ trên màn hình, nút "Tự đi tới" ở trang Nhiệm vụ, phím G | Tới người giao, chỗ tới, món; việc hạ quái thì dừng ngoài tầm quái thấy |

- Dừng khi: người chơi bấm phím đi, đánh, lướt, kéo cần ảo; bị đánh; ngồi thiền; nói chuyện; kẹt ba giây; bấm lại G hoặc nút "Đang tới ...".
- Đường đi tránh tầm nhìn của quái và các cổng không định qua khi còn chỗ trống; không còn thì đi xuyên. **Không tự đánh**, đúng mục "Không làm" ở docs/33.
- Đường đang đi vẽ nét đứt trên bản đồ lớn và bản đồ nhỏ, không vẽ quanh người.
- Mã: `src/core/tu-di.ts`, `src/core/tim-duong.ts` (thêm vòng nên tránh), `src/ui/tu-di-nut.ts`. Bài: `luat/tu-di`.

## T04: Cài đặt

- Thẻ mới **Hình, tiếng**: âm lượng 0 tới 100%, rung màn hình (Tắt, Nhẹ, Đủ), khí tức quanh người, cỡ nút chiêu trên máy cảm ứng (Nhỏ, Vừa, To).
- Thẻ **Phím** đổi được 25 việc. Trùng phím thì hai việc đổi cho nhau, nên không việc nào mất phím. Esc, mũi tên, dấu - và = giữ nguyên. Chữ phím trên ô chiêu, nút nói chuyện, sách, bản đồ đổi theo.
- Nhớ trên máy này ở khóa `lkk.tuyChon`, không nằm trong bản lưu nhân vật.
- Mã: `src/core/tuy-chon.ts`, `src/ui/tuy-chon-nho.ts`. Bài: `luat/tuy-chon`.

## T37: khí tức quanh người

Ba mức ở thẻ Hình, tiếng. **Gọn** là mặc định: lúc đánh nhau chỉ có một vòng sáng mỏng dưới chân, rồng theo linh căn bay lên khoảng 1,6 giây khi ra chiêu hợp rồi tan. **Đầy đủ** là bản cũ. **Tắt** là không có gì.

## T25: đồ giám yêu thú

- Phím U, thẻ thứ sáu của cuốn sách. Mỗi đại lục một trang, đủ mọi loài có trong bãi quái và bí cảnh; loài chưa gặp chỉ hiện bóng.
- Tới gần 170 đơn vị thì ghi tên. Hạ đủ 10, 50, 200 con thì mở dòng tập tính, cách đánh, chuyện bên lề. Trùm là 1, 3, 10.
- Lời do Văn Tử Kính chép (docs/09), nằm ở `src/data/do-giam.ts`. **Thêm loài mới thì phải thêm ba dòng**, bài kiểm `luat/do-giam` sẽ đỏ nếu quên.
- Chỉ để đọc, không cộng chỉ số. Bản lưu lên version 11, thêm `progress.quai`.

## T17: bản lưu hỏng

Tải đúng bản đang hỏng; đã tải về trong lần mở này thì bỏ được dù máy không cất được bản sao; màn thấp thì cuộn tới lời nhắc. Lỗi nút Âm đè thanh máu đã hết từ khi có hàng nút menu mới (T22), bài `man-hinh` đang giữ.
