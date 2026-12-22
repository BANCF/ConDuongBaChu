# O07: sảnh và chơi chung trên màn hình

> **Đổi ngày 22/12/2026, game thành thế giới chung ([23](23-the-gioi.md)).** Gói này viết cho phòng 4 người đánh theo đợt, chưa giao được. Còn dùng được phần đoán trước, làm mượt, câu nói có sẵn. Bỏ phòng chờ bằng mã, thay bằng mời tổ đội trong khu.

Cần O06 xong trước. Đọc [13](13-kien-truc-online.md).

## Việc cần làm

Người chơi mở phòng, gửi mã cho bạn, cùng vào đánh và thấy nhau mượt mà.

| Kết quả nộp | Đặt ở | Quy cách |
| --- | --- | --- |
| Nối máy chủ | `src/net/match-client.ts` | |
| Đoán trước và làm mượt | `src/net/predict.ts`, `src/net/interpolate.ts` | Không phụ thuộc Phaser, có bài kiểm |
| Sảnh và phòng chờ | `src/ui/lobby.ts`, `index.html`, `main.css` | |
| Vẽ nhiều nhân vật | `src/render/` | Tên trên đầu, thanh sinh lực nhỏ, dấu chỉ đồng đội ngoài màn hình |
| Bài kiểm | `cong-cu/test/luat/du-doan.test.ts`, `cong-cu/test/hinh/choi-chung.spec.ts` | Hai trang trình duyệt vào cùng phòng |

## Bối cảnh

Máy chủ quyết định mọi kết quả. Máy người chơi chỉ làm cho hình đẹp và phản hồi nhanh.

- **Nhân vật của mình:** đi, lướt, ra đòn hiện ngay khi bấm. Máy chủ báo về khác thì chỉnh lại.
- **Người khác và quái:** vẽ trễ 100 mili giây, nối mượt giữa hai lần nhận.
- **Đòn đánh của mọi người:** nhận sự kiện `dong` thì gọi lại đúng hàm chiêu trong `src/skills` ở chế độ chỉ vẽ. Ở chế độ này các hàm trong `core/damage.ts` không đổi sinh lực, trạng thái, ấn.

## Dữ liệu và số liệu

| Thứ | Giá trị |
| --- | --- |
| Gửi `nhap` | khi đổi, nhiều nhất 30 lần mỗi giây, ít nhất 5 lần mỗi giây |
| Lệch vị trí dưới 6 đơn vị | bỏ qua |
| Lệch 6 tới 40 | kéo dần về trong 0,15 giây |
| Lệch trên 40 | đặt thẳng về chỗ đúng |
| Mất tin quá 250 mili giây | dừng đoán quái, giữ nguyên chỗ |
| Mất tin quá 2 giây | hiện "Đang nối lại…" |
| Độ trễ hiện ở góc | xanh dưới 100, vàng dưới 200, đỏ từ 200 mili giây. Có số, không chỉ có màu |

**Màn hình**

| Màn | Có gì |
| --- | --- |
| Sau khi chọn nhân vật | "Chơi một mình", "Tạo phòng", "Vào phòng bằng mã", "Ghép nhanh" |
| Phòng chờ | Mã phòng cỡ lớn, nút "Chép link mời", danh sách người với đạo hiệu, xuất thân, vũ khí, sẵn sàng hay chưa. Chủ phòng chọn vùng và bấm "Bắt đầu" |
| Trong trận | Thanh sinh lực đồng đội ở mép trái. Người gục có vòng cứu và "Đứng gần để cứu" |
| Kết quả | Bảng từng người, "Đánh lại cùng nhóm", "Về sảnh" |

- Link mời dạng `...#phong=ABCDE`. Mở link mà chưa đăng nhập thì đăng nhập xong vào thẳng phòng.
- Nói chuyện bằng 6 câu có sẵn: "Tới đây", "Cẩn thận", "Cứu ta", "Đợi chút", "Đánh boss", "Đa tạ". Không có ô gõ chữ tự do, vì chat phải có người quản lý nội dung.
- Chỉ người của mình được rung màn hình, khựng hình. Hiệu ứng của đồng đội mờ còn 60% để không che đòn báo trước của quái.
- Đủ trạng thái lỗi: phòng không có, phòng đầy, trận đã bắt đầu, máy chủ tắt, khác bản.

## Nghiệm thu

- [ ] Hai máy thật khác mạng (một dùng 4G) đánh xong một trận, thấy đúng nhau. Quay màn hình.
- [ ] Giả lập trễ 150 mili giây, mất 2% gói: nhân vật mình không giật, bấm lướt là lướt ngay.
- [ ] Vùng đỏ báo trước hiện đủ thời gian để né ở độ trễ 150 mili giây. Đòn báo 0,85 giây phải còn ít nhất 0,6 giây.
- [ ] Né ra khỏi vùng đỏ trên màn hình mình thì không bị trúng, ở độ trễ dưới 150 mili giây. Nếu chưa đạt thì ghi số đo và đề xuất, không tự đổi luật.
- [ ] Đủ 6 vũ khí, đồng đội ra chiêu nhìn đúng như khi tự chơi.
- [ ] Tắt mạng 10 giây, bật lại, vẫn trong trận.
- [ ] Trận 4 người trên điện thoại tầm trung giữ từ 30 hình mỗi giây. Ghi tên máy.
- [ ] Sảnh, phòng chờ, trong trận, kết quả đẹp ở 3 cỡ, không đè nút.
- [ ] Chơi một mình không cần mạng vẫn như cũ.
- [ ] `npm run kiem-tra`, `kiem-tra:may-chu`, `test:hinh` xanh.

## Lưu ý

- Ngoài phạm vi: kết bạn, chat gõ chữ, giọng nói, tìm phòng theo danh sách.
- Tên trên đầu dùng `Be Vietnam Pro`, từ 13px, không che thanh báo đòn.
