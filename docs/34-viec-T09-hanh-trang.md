# T09 Hành trang: trang bị và túi đồ

> Từ 24/12/2026, giao diện ở trang này và cả phần B đã thay bằng cuốn sách của [T31](37-viec-T31-sach-trang-bi.md). Giữ lại để tra.

Thầy muốn bảng Hành trang giống kiểu thầy chụp từ Bát Hoang Lục (23/12): người ở giữa, ô trang bị bao quanh, túi dạng lưới ở dưới. Ở đây chỉ học **bố cục**. Khung, biểu tượng ô và hình nền tự vẽ theo docs/02, không lấy hình hay giao diện của game kia (AGENTS.md).

| Mục | Nội dung |
| --- | --- |
| Phụ thuộc | T02 (món rơi Yêu đan, Tinh huyết, Yêu hồn), T22 (hàng nút menu, cách bảng nhân vật mở và đóng) |
| Phím | B, nút Túi đồ ở hàng menu (đang mờ, báo "Sắp có") |
| Chia làm | Phần A: khung Hành trang và túi chứa món T02. Phần B: trang bị thật, rơi đồ, phẩm cấp (cần T14) |

## 1. Bố cục

Một bảng đứng, tiêu đề "Hành trang" giữa mép trên, nút đóng 44 điểm ảnh ở góc phải.

**Nửa trên: nhân vật và ô trang bị**

- Giữa: khung lớn vẽ nhân vật đang chơi, đứng thẳng, đúng ngoại hình đã chọn (T13). Mặc đồ gì thì hình đổi theo khi T13 có lớp áo.
- Hai ô lớn bên trái nhân vật: **vũ khí cầm tay** và **vũ khí đổi** (phím Q). Phần A hiện sẵn hai món đang có.
- Ba ô lớn bên phải nhân vật: **mũ**, **áo**, **giày**.
- Cột nhỏ ngoài cùng bên trái: **pháp bảo** (T10), **găng**, **đai**, **ngọc bội**.
- Cột nhỏ ngoài cùng bên phải: hai ô **dùng nhanh** gắn phím Z và X (bình hồi sinh lực, đan dược sau này).
- Ô trống hiện biểu tượng mờ của loại đồ nên đặt vào, rê chuột hay chạm giữ thì ghi tên ô.

Tổng 8 ô mặc đồ (2 vũ khí, mũ, áo, giày, găng, đai, ngọc bội), 1 ô pháp bảo, 2 ô dùng nhanh.

**Nửa dưới: túi**

- Hàng thẻ túi bên trái: túi đầu tiên, và nút "+" để mở thêm túi (mở bằng gì làm ở Phần B).
- Lưới 10 cột × 4 hàng mỗi trang. Mỗi ô vuông, viền tối, món có số đếm góc dưới phải khi chồng được.
- Dòng cuối: hai ô tiền (Linh thạch, và một loại tiền hiếm đặt tên sau), số món đang có trên sức chứa ("1/300"), ô Tìm, nút Sắp xếp.

## 2. Điện thoại ngang

Màn ngang chỉ cao chừng 390 điểm ảnh, nên chia hai cột: trái là nhân vật và ô trang bị, phải là lưới túi cuộn dọc (6 cột). Ô nhỏ nhất 44 điểm ảnh. Điện thoại dọc vẫn hiện dòng nhắc xoay màn như T22.

## 3. Phần A (làm sau T02)

- Mở và đóng bằng B, nút Túi đồ, Esc; theo đúng thứ tự Esc và cách bị đánh thì đóng trên cảm ứng như bảng nhân vật (docs/31).
- Ô vũ khí hiện hai vũ khí trong `build.wp`. Ô dùng nhanh Z hiện bình hồi sinh lực và số bình.
- Túi hiện các món T02: Yêu đan, Tinh huyết, từng loại Yêu hồn theo hệ, đọc từ `progress.items`. Rê chuột hay chạm thì ghi công dụng và "Luyện hóa khi ngồi thiền".
- Sắp xếp: theo loại rồi theo hệ. Tìm: lọc theo tên, bỏ dấu khi so.
- Chưa có mặc và tháo đồ, chưa có kéo thả. Bản lưu không đổi.

## 4. Phần B (cùng T14)

Rơi trang bị, phẩm cấp và màu viền theo phẩm, mặc và tháo (chạm hai lần hoặc kéo thả), so chỉ số khi rê lên, tiền tệ thật, mở thêm túi, bản lưu thêm `bag` và `equip`.

## Nghiệm thu Phần A

- [ ] B mở và đóng; Esc đóng Hành trang trước rồi mới mở Cài đặt.
- [ ] Ô vũ khí và ô Z khớp với nhân vật; số món T02 trong túi khớp `progress.items`.
- [ ] Ba cỡ màn hình: không ô nào dưới 44 điểm ảnh trên cảm ứng, không đè nhau, nằm gọn trong màn, chữ không nhỏ hơn 13 điểm ảnh.
