# 68. Việc T61: nhân vật thử mở sẵn mọi thứ

**Trạng thái: chờ duyệt (25/12/2026).** Thầy giao: "tiện thể tạo cho t 1 nhân vật cố định, mở full mọi thứ để t test cho dễ".

## 1. Cách mở

1. Mở game trên máy thầy: `http://localhost:5180/`.
2. Ở màn mở đầu hoặc màn chọn nhân vật có dòng **Nhân vật thử**. Bấm **Vào bằng nhân vật thử**. Muốn về như mới thì bấm **Dựng lại từ đầu**.
3. Trong game, nút **Thử** ở góc trái dưới (hoặc phím **F2**) mở bảng chỉnh:
   - Cảnh giới: đủ 32 mốc, Luyện Khí Sơ kỳ tới bậc cao nhất.
   - Mức đồ: *Mở hết* (Cực phẩm +5, mạch và công pháp tối đa, vũ khí bản mệnh Cửu trọng), *Người chơi thường* (Trung phẩm +2), *Vừa lên cảnh giới* (Hạ phẩm, chưa luyện mạch).
   - Vũ khí chính và phụ, xuất thân (cả năm tộc của Yêu tu), đại đạo, ba linh căn.
   - Tới thẳng một khu bất kỳ, bật tắt không mất máu, hồi đầy và xóa hồi chiêu.

Mức *Mở hết* đánh trùm rất dễ, nên muốn thử độ khó thật thì chọn *Người chơi thường* và cảnh giới ngang trùm.

## 2. Có sẵn gì

Mọi công pháp, vũ kỹ, thuần thục vũ khí tối đa; đủ chín ô đồ đúng cấp và 48 món khác trong túi; linh thạch, Duyên Ngọc, yêu cốt, tinh thạch, đan, Bí cảnh lệnh đầy; mọi Truyền Tống Trận đã mở; nhiệm vụ đã xong; đồ giám đủ; đủ ngoại trang. Tu vi để ở 98% cho thầy ngồi thiền vài giây là thấy lên kỳ hoặc gọi được Thiên Kiếp. Chưa vào tông môn nào, để thầy thử phần xin vào.

## 3. Không ảnh hưởng gì tới nhân vật thật

- Bản lưu nằm ở khóa riêng (`thu.` đứng trước), không chạm ba ô lưu, không lên tài khoản.
- Chỉ gắn khi địa chỉ là `localhost`, `127.0.0.1`. Bản mở trên mạng không tải phần này.
- Bản dựng cho bài kiểm (`VITE_GIA_LAP=1`) thì phải thêm `nhanvat` trên địa chỉ mới có.

## 4. File

`src/dev/nhan-vat-thu.ts` (dựng bản lưu), `src/dev/bang-thu.ts` (nút và bảng), `src/dev/kho-thu.ts`, `src/dev/may-nha.ts`, `src/styles/thu.css`, `src/main.ts` (`playTest`). Thêm món, chiêu, khu mới vào dữ liệu thì nhân vật thử tự có, không phải sửa ở đây. Thêm trường mới vào bản lưu mà cần "mở sẵn" thì thêm vào `nhanVatThu()`.

## 5. Bài kiểm

`luat/nhan-vat-thu` (32 mốc × 3 mức đồ, mọi cặp vũ khí × xuất thân đều qua đúng cửa kiểm của bản lưu thật, không rơi món nào; kho riêng; chỉ hiện trên máy này), `hinh/nhan-vat-thu` (vào chơi, đổi nhân vật, tới khu khác, về nhân vật thật; máy tính và điện thoại ngang).
