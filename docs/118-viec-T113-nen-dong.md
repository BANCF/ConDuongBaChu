# 118. T113: nền động WebGL cho màn đầu trang chủ

Thay nền tĩnh phóng to thu nhỏ ở màn đầu `trang-chu.html` bằng một lớp WebGL thuần vẽ trực tiếp từ tranh gốc (`nen-ngang.webp`, `nen-doc.webp`) và tấm mặt nạ tương ứng (`dong-ngang.webp`, `dong-doc.webp`), giữ nguyên nét vẽ thủy mặc và không thêm thư viện.

## Đã làm

- **Tám lớp chuyển động trong shader (`src/trang-chu-shader.ts`):**
  1. Mây trời và biển sương trôi ngang bằng cách hòa hai pha lệch nửa chu kỳ (flow map), tốc độ mây trời và biển sương khác nhau, không kéo theo núi, bậc đá, cổng, rồng hay kiếm khách.
  2. Rồng nhấp nhô chậm, thân gợn sóng dọc theo thân, râu và bờm lay mà vẫn giữ nét sắc.
  3. Sét: tia vàng có sẵn bình thường tối bớt, thỉnh thoảng (4,3 tới 8,8 giây một lần, không đều) lóe hai nhịp dưới 3 lần mỗi giây và hắt sáng vào mây quanh nó, không chớp cả màn hình.
  4. Kiếm khách: tóc, dải áo và vạt áo bay theo gió từ gốc ra ngọn (ngang bay sang phải, dọc bay sang trái); đầu, thân, chân và kiếm đứng yên.
  5. Tán lá hai cây tùng rung khẽ, thân và gốc đứng yên.
  6. Cổng sơn môn thở ánh vàng chậm, vệt sáng ấm lan xuống bậc đá.
  7. Mười bốn hạt linh khí tròn mềm mép có quầng bay lên trong shader (phần dự phòng CSS `.md-khi` cũng đổi sang hạt tròn mềm mép, bỏ ô vuông).
  8. Lệch lớp nhẹ theo chuột có quán tính trên máy tính (tối đa khoảng 10 điểm ảnh ở tiền cảnh), tắt trên màn chạm.
- **Điều khiển, dự phòng và máy yếu (`src/trang-chu-nen.ts`):**
  - Chèn `<canvas class="md-canvas" aria-hidden="true">` vào `.md-nen` dưới `.md-phu`, chỉ hiện dần sau khi khung đầu vẽ xong, khớp đúng `object-fit: cover; object-position: center 42%` và tắt hoạt ảnh `tc-troi` khi đang chạy.
  - Tự đổi tranh và mặt nạ khi xoay ngang dọc, chỉnh cỡ theo `ResizeObserver`.
  - Giới hạn 30 khung mỗi giây, DPR tối đa 1,5 trên máy tính và 1,25 trên màn chạm, dừng hẳn khi cuộn khỏi màn đầu (`IntersectionObserver`) hoặc ẩn thẻ (`visibilitychange`). Tự đo 40 khung đầu: nếu trung bình quá 28 ms thì hạ độ phân giải một nấc, vẫn chậm thì về ảnh tĩnh.
  - Mất WebGL, `webglcontextlost`, lỗi tải mặt nạ hoặc bật `prefers-reduced-motion` sẽ lặng lẽ về ảnh tĩnh dự phòng, không lỗi trang.

## Cách mặt nạ chia kênh

Mỗi file `dong-ngang.webp` và `dong-doc.webp` là ảnh RGB không mất chất lượng (lossless WebP, không dùng alpha để tránh lem kênh), ghép hai nửa cùng cỡ khoảng 1/2 tranh gốc theo chiều dọc:

- **Nửa trên (`v` từ `0` tới `0,5`):**
  - Kênh `R`: mây trời và biển sương (`0` ở vật cố định, `1` ở vùng mây sương trôi).
  - Kênh `G`: tóc, dải áo, vạt áo kiếm khách và tán lá tùng (tăng từ `0` ở gốc lên `1` ở ngọn).
  - Kênh `B`: rồng (`0,55..0,68` thân và vuốt; `0,85..1,0` râu, bờm và chóp đuôi).
- **Nửa dưới (`v` từ `0,5` tới `1,0`):**
  - Kênh `R`: sét (`0,02..0,44` quầng mây hắt sáng; `0,45..1,0` lõi tia sét vàng).
  - Kênh `G`: cổng sơn môn (lòng cổng sáng và vệt sáng trên bậc đá).
  - Kênh `B`: độ sâu lệch lớp theo chuột (`0,06` trời xa tới `1,0` vách đá tiền cảnh).

## Cách sửa mặt nạ

1. Mở `cong-cu/hinh/mat_na_trang_chu.py`, chỉnh đa giác hoặc gốc và ngọn trong `build_landscape_masks` (tọa độ theo tranh ngang 1344x756) hoặc `build_portrait_masks` (tọa độ theo tranh dọc 756x1344).
2. Chạy lại `python cong-cu/hinh/mat_na_trang_chu.py`. Script tự lượng tử hóa nhẹ và xuất WebP lossless bảo đảm mỗi file dưới 40 KB, tổng hai file dưới 100 KB.
3. Nếu thay đổi vị trí kiếm khách đáng kể, cập nhật thêm hai hằng `KHUNG_VAI_NGANG` và `KHUNG_VAI_DOC` trong `src/trang-chu-nen.ts`.
