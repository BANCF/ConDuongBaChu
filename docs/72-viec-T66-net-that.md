# 72. Việc T66: Màn chơi nét thật

**Trạng thái: đợt 1 chờ thầy duyệt (26/12/2026).** Thầy giao: đồ họa, nhân vật, món đồ phải đẹp ngang Bát Hoang Lục, dành cả đêm chỉ cho đồ họa. Trước T66, cảnh vẽ ở cỡ nhỏ rồi phóng 2 tới 4 lần nên mọi thứ đều vỡ hạt, dù tranh có đẹp tới đâu.

## 1. Đã làm

1. **Vẽ đúng từng điểm màn hình.** Canvas của game to bằng màn thật, camera phóng theo. Tọa độ, tầm đánh, tốc độ và bản lưu không đổi.
2. **Làm nét hình điểm ảnh bằng card đồ họa.** Cảnh vật, nền đất, quái, người trong thôn đang là hình điểm ảnh. Lúc nạp khu, mỗi tấm chạy qua một chương trình WebGL2: từng điểm con hỏi 25 điểm quanh nó xem màu nào thắng, nên đường chéo liền nét, mảng màu mịn, không nhòe. Mỗi tấm làm một lần rồi giữ lại, lúc chơi không tốn thêm.
3. **Nhân vật vẽ tay.** Dáng Hiệp khách có tranh cao 150 điểm, ba hướng, năm tư thế. Thở, bước, lao tới, trúng đòn, ngã, lướt là chuyển động tính ra từ tranh. Tóc, áo, viền và da đổi màu theo lựa chọn và theo đồ đang mặc. Dáng chưa có tranh dùng tấm cũ đã làm nét.
4. **Cầm đúng món đang đeo.** Vũ khí trên tay lấy từ tranh trong túi đồ, nghỉ thì hạ mũi, đánh thì vung theo đòn.
5. **Chín đôi cánh vẽ tay**, vỗ nhẹ khi đứng, vỗ mạnh khi chạy: lửa phượng, rồng đen, hào quang, băng, sét, vạn kiếm, cánh hoa, linh quạ, tinh hà.
6. **Trong sách:** hình đứng, chân dung, biểu tượng, mặt người bán, yêu thú trong Đồ giám đều nét và to hơn. Phòng thử đồ có cảnh trăng núi, người mẫu to gần gấp rưỡi. Thẻ Trọn bộ hết nền giấy sáng làm chìm chữ.
7. **Báo đòn của yêu thú.** Vùng sắp trúng không còn là vòng tròn viền răng cưa: có quầng đầy dần, viền kép, chữ V chạy theo hướng lao, hình quạt có nan. Màu theo hệ của con vật. Kích cỡ và thời gian báo giữ nguyên từng số.
8. **Số sát thương.** Số bật ra xếp thành quạt quanh mục tiêu nên không đè nhau khi đánh nhiều hit, chí mạng có màu chuyển và viền dày.
9. **Bớt chữ phím.** Nút Đóng của bản đồ, lời nhắc dưới bản đồ nhỏ và trang Nhân vật không còn in tên phím. Phím tắt vẫn bấm được.
10. **Máy yếu.** Cài đặt, thẻ "Hình, tiếng" có mục "Nét hình": Tự chọn, Nét, Nhẹ. Để Tự chọn thì game đo 8 giây đầu: chậm dưới 50 khung mỗi giây thì bớt hiệu ứng chiêu, đo lại vẫn chậm thì chuyển sang vẽ nhẹ và nhớ cho lần sau. Máy không có card đồ họa tự dùng cách vẽ cũ.

## 2. File

| File | Việc |
| --- | --- |
| `src/render/lam-net.ts` | chương trình làm nét, canvas WebGL2 dùng chung |
| `src/render/tam-net.ts` | thay tấm hình Phaser bằng bản làm nét |
| `src/render/nguoi-net.ts`, `ve-nguoi.ts` | nhuộm tranh nhân vật; dáng đứng, vung, cánh, binh khí trên màn chơi |
| `src/render/anh-net.ts` | cùng những thứ đó nhưng vẽ lên canvas của giao diện |
| `src/render/bao-don.ts` | vẽ bốn kiểu báo đòn: vùng tròn, đường lao, hình quạt, vành khăn |
| `src/data/nguoi-net.ts` | cỡ khung, chỗ tay cầm, món nào mang cánh nào, dải màu gốc của tóc, áo, viền từng dáng |
| `cong-cu/hinh/dong_nguoi.py`, `dong_canh.py` | đóng tấm từ tờ vẽ gốc |

Thêm dáng mới: đặt tờ vẽ vào `nguon-hinh-T65`, thêm một dòng ở `TO` trong `dong_nguoi.py`, một dòng ở `NGUOI_NET`, rồi chạy công cụ. Tờ vẽ tô mã màu: tóc lục, áo lam, viền đỏ; game tự nhuộm.

## 3. Luật giữ khi sửa tiếp

- Mọi vị trí vẽ làm tròn theo điểm màn hình, không làm tròn theo điểm ảnh cảnh, nếu không nhân vật giật khi đi chậm.
- Tấm Phaser đổi nội dung thì gọi `quenNet(tên)` để bản làm nét dựng lại.
- Chỗ nào vẽ tranh mới lên canvas phải dùng được khi `lamNetDuoc()` là sai.

## 4. Bài kiểm

- Mới: `luat/nguoi-net` (tranh khớp dữ liệu, tùy chọn), `hinh/net-that` (nét, nhẹ, nhớ lựa chọn, đổi cỡ màn liên tục).
- Sửa theo thiết kế mới: `hinh/chan-dung` chờ mặt người đã làm nét to gấp bốn và thu phóng mịn khi máy có card đồ họa; máy không có thì vẫn kiểm như cũ.
- `hinh/ngoai-hinh`: mặc thử mỗi dáng một lượt rồi mới đếm số tấm hình, vì tranh vẽ tay chỉ nạp khi cần tới. Con số vẫn phải đứng yên qua 160 lần đổi.
- `hinh/hieu-ung`: bộ dò hình hiệu ứng nhận thêm tấm đã làm nét (tên `v@`), điều kiện màu và số lượng giữ nguyên.
- `hinh/ban-do`: lời nhắc dưới bản đồ nhỏ là "Bấm: bản đồ lớn", không còn tên phím.

## 5. Đợt sau

- Sáu dáng còn lại, đồ đội đầu, mặt người trong thôn, yêu thú vẽ tay.
- Bìa sách công pháp, vũ kỹ.
