# 71. Việc T65: Đại tu đồ họa giao diện

**Trạng thái: đợt 1 chờ thầy duyệt (26/12/2026).** Thầy giao: chỉnh giao diện đẹp như Bát Hoang Lục, không cần chữ phím tắt để mở đồ, item và đồ họa phải đẹp; đẹp xong mới làm phần khác. Chỉ học cách bày trí và mức hoàn thiện, không lấy hình, tên hay màu khung của game nào.

## 1. Đợt 1 đã làm

1. **Tranh nét cao.** 116 biểu tượng (vũ khí, đồ mặc, pháp bảo, nguyên liệu, đan, chiêu, nút menu) vẽ 96 điểm, nằm trong `public/assets/hinh/vat.webp`. Chỗ nào có tranh mới thì mọi nơi trong game dùng tranh mới; chưa có thì dùng hình atlas cũ.
2. **Bộ khung chung** ở `public/assets/hinh/khung/`: vòng chân dung, thanh máu, ô chiêu, biển son, nút vàng, nút gỗ, nút đóng, vòng bản đồ, thanh máu trùm, chỉ sen, biển đen, khung bảng.
3. **Màn chơi.** Chân dung nhân vật trong vòng đồng, ba thanh có khung, ô chiêu sơn mài góc vàng sáng theo hệ, hồi chiêu quét tròn, xong thì lóe. Bản đồ nhỏ thành hình tròn, cổng là mũi tên trên vòng, rê chuột mới hiện tên khu bên kia. Thanh máu trùm đầu rồng. Tên khu có chỉ sen.
4. **Cuốn sách và mọi bảng.** Nền sơn mài đen, góc bịt vàng, tên trang trên biển son, thẻ trang có hình kèm tên và không còn chữ phím tắt. Sau lưng nhân vật là cảnh trăng núi. Hộp thoại, bảng đột phá, tùy chọn, bản đồ lớn, đăng nhập, chọn và tạo nhân vật cùng một kiểu.
5. **Cảnh sáng hơn**: sáng 1,17, đậm màu thêm 0,2, tối góc 0,2 xuống 0,12; bóng dưới chân mềm.

## 2. File

| File | Việc |
| --- | --- |
| `cong-cu/hinh/tach_nen.py`, `dong_vat.py`, `dong_khung.py`, `to_vat.json` | tách nền, cắt ô, đóng tấm; ghi `src/data/hinh-net.ts` |
| `src/ui/hinh-net.ts` | cắt biểu tượng, đặt khung vào biến CSS `--k-<tên>`; tấm biểu tượng tải phía sau |
| `src/ui/canh-dem.ts` | cảnh trăng núi vẽ bằng canvas |
| `src/styles/net.css` | màn chơi; nạp `sach-net.css` (sách) và `man-net.css` (bảng khác, màn ngoài) |
| `src/render/sac-canh.ts` | chỉnh sáng, bóng mềm |

Tờ vẽ gốc nằm ngoài kho, ở thư mục `nguon-hinh-T65` cạnh kho. Có tờ mới thì chạy lại hai công cụ đóng tấm.

## 3. Số đã đổi

| Số | Cũ | Mới | Vì sao |
| --- | --- | --- | --- |
| Hình bản đồ nhỏ | 236 × 190, 190 × 150, 120 × 80 | tròn 204, 168, 84 | bản đồ tròn; bề ngang gần như cũ |
| Trần `public/assets/` | 40 MB | 50 MB | thêm tranh nét cao; người chơi vẫn chỉ tải khu đang đứng |
| Tải lúc mở game | dưới 5 MB | dưới 5 MB, tính cả khung vẽ | không nới |

## 4. Bài kiểm đã sửa theo thiết kế mới

- `luat/ban-do`, `hinh/ban-do`: cỡ bản đồ nhỏ. Trên bản đồ lớn đặt ba người chơi khác thay vì một, vì nhãn tên đất có thể che đúng một người.
- `hinh/it-chu`: khung ô chiêu giờ là tranh nền, nên kiểm tranh nạp được và hình nằm giữa lòng khung, thay cho kiểm màu bốn góc.
- `hinh/troi`: điện thoại ngang cất dòng giờ dưới bản đồ, nhường chỗ cho nút chiêu.
- `quy-chuan/giao-dien`: thêm trần cho khung vẽ (400 KB) và tấm biểu tượng (2,5 MB).

## 5. Đợt sau

- Vẽ nốt biểu tượng còn thiếu, bìa sách, nút menu, chân dung người, tranh màn đăng nhập.
- Vẽ lại bảy dáng nhân vật, yêu thú, cảnh vật; ghép hiệu ứng chiêu nét cao (T64) và ngoại trang (T63).
