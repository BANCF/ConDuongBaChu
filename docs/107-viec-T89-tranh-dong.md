# T89: Hiệu ứng mọi chiêu thức có tranh động vẽ tay

Thầy yêu cầu "nâng cấp toàn diện hiệu ứng tất cả các chiêu thức", tìm bộ hiệu ứng có sẵn trên GitHub và lấy cái nào hợp.

## Vì sao làm vậy

Trước T89 mọi nhịp nổ, cột, đạn đều do công thức trong shader vẽ ra: nét nhưng nhịp nào cũng tròn, mềm và giống nhau. Bộ KanaWorks SAKUGA VFX là hoạt họa từng khung, có hình dáng thật (lửa bung cánh, băng mọc gai, sét bổ nhánh), nên đặt tranh làm hình chính và để công thức cũ làm quầng sáng quanh nó (còn 38% độ đậm).

Đã xem và không lấy: eteru-threejs-vfx (Apache-2.0, viết cho cảnh 3D three.js, đưa vào phải thêm thư viện), 00GameDevs, TsubuNova, XSXB-Slash, pixel-vfx-codex, pixelfx-zh, vfx-js (khác lối vẽ, trùng thứ đang có, hoặc giấy phép không rõ phần hình).

## Cách chạy

| Phần | File |
| --- | --- |
| Cắt khung, thu nhỏ, xếp tấm và ghi bảng số | `cong-cu/hinh/dong_tranh_dong.py <thư mục gốc>` |
| Bảng số từng cảnh (máy ghi ra, đừng sửa tay) | `src/data/tranh-dong.ts` |
| Tấm hình: 9 tấm, 2,25 MB | `public/assets/hinh/tranh/` |
| Chọn cảnh theo linh căn, nạp dần, vẽ | `src/render/net/tranh.ts`, `shader-tranh.ts` |
| Đặt cảnh đúng chỗ của nhịp chiêu | `src/render/net/dat-tranh.ts` |

- Mọi chiêu đi qua `net.no`, `net.cot`, `net.cau`, `net.chem` nên vũ kỹ, thần thông, liên hoàn, đòn thường và chiêu của quái đều đổi theo, không sửa từng chiêu.
- Thêm `net.chung(cảnh, ...)` cho năm cảnh dùng chung nhuộm màu bất kỳ: `hao` (khí quanh chân), `tu` (tụ khí), `khien`, `chem`, `toi`.
- Chiêu hai linh căn: linh căn sau góp một lớp nhỏ bên trong.
- Tấm của linh căn đang tu nạp trước lúc vào màn, tấm khác nạp khi gặp. Chưa nạp xong thì vẽ kiểu cũ, không khựng.
- Tối đa 96 cảnh một khung hình. Lớp nét cao tắt thì mọi thứ như trước.
- `gfx.glow` là quầng sáng đứng yên nên đặt `mem: true`, không kèm tranh nổ.
- Đèn dồn lên người chơi có trần (`DEN_NGUOI` trong `src/render/view.ts`): trước đây sáu quả cầu quay quanh người làm thân cháy trắng, chỉ còn nét viền.

## Giấy phép

KanaWorks_AI VFX Asset License 1.0, xem [06](06-nguon-va-giay-phep.md). Phải giữ dòng `VFX: KanaWorks_AI (@KanaWorks_AI)` ở bảng "Nguồn và giấy phép" trong game và chân trang giới thiệu (bài kiểm `tranh-dong.test.ts` giữ hộ). Tổng thu một năm từ 1 triệu USD trở lên thì phải xin phép riêng. Bản quay clip đưa lên mạng cũng nên ghi dòng này.

## Bài kiểm

`cong-cu/test/luat/tranh-dong.test.ts`: tấm đúng cỡ, ô nằm gọn trong tấm, linh căn nào cũng có tranh cho nổ, cột, đạn, dung lượng dưới 2,6 MB, còn dòng ghi công.
