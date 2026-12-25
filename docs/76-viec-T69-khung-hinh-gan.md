# 76. Việc T69: Khung hình gần hơn, góc trái có khung, game không đứng hình

**Trạng thái: chờ thầy duyệt (26/12/2026).** Tiếp T66, T67, T68 trong đợt đại tu đồ họa.

## 1. Khung hình gần hơn

1. Trước đây hình điểm ảnh chỉ phóng được số nguyên lần, nên màn 1920 x 1080 và 1366 x 768 cùng phóng 2 lần: màn càng to nhân vật càng bé. Từ T66 hình đã vẽ nét thật nên phóng được nấc nửa.
2. Mức **Vừa** nay là 2 ở 1366 x 768 (như cũ), 2,5 ở 1920 x 1080, 3,5 ở 2560 x 1440. Nhân vật cao chừng một phần tám màn hình ở mọi cỡ máy.
3. Mức Gần, Xa giữ nguyên. Máy vẽ kiểu điểm ảnh (không có card đồ họa) không đổi gì.

## 2. Góc trái màn chơi

1. **Đài sen thiền** treo ngay dưới vòng chân dung, không còn đè lên hàng ngọc.
2. **Ngọc liên hoàn** cắt cạnh, viền vàng. Viên vừa sáng thì lóe một nhịp; đủ sáu viên thì cả dải cùng thở sáng.
3. **Công pháp đang vận, trạng thái** to hơn một chút, số giây có nền tối. Vẫn là hình đứng một mình, không khung không nền, theo lời thầy ở T52.
4. **Dòng chỉ dẫn và việc đang theo** có dải nền tối, đọc được trên cỏ, tuyết và lửa.
5. Điện thoại dọc: nút gập menu trước là hình tòa tháp, nay là ba vạch vàng.

## 3. Không đứng hình

1. **Một lỗi trong một khung hình không còn làm chết cả game.** Lỗi vẫn hiện ở Console và vào bản báo lỗi như cũ, mỗi giây nhiều nhất một lần, nhưng vòng lặp chạy tiếp.
2. **Card đồ họa khởi động lại** (máy ngủ dậy, cập nhật driver): trước đây mất nền, mất người, mất hiệu ứng cho tới khi tải lại trang. Nay tự dựng lại trong khoảng một giây.
3. Hư ảnh lớn của chiêu sét và chiêu bóng không còn lộ mép vuông.

## 4. File

| File | Việc |
| --- | --- |
| `src/render/view.ts` | `zoomVuaNet`, `doiNet` |
| `src/net/report.ts` | `chayAn`, bọc nhịp cập nhật trong `main.ts` |
| `src/render/net/he.ts`, `tam-net.ts`, `scene.ts` | dựng lại sau khi mất ngữ cảnh đồ họa |
| `src/render/net/shader-chieu.ts` | mép hư ảnh |
| `src/styles/goc-trai.css`, `src/ui/hud.ts` | cụm góc trái |

## 5. Bài kiểm

- `luat/khung-hinh`: cỡ nhân vật theo màn hình, ba mức vẫn đúng thứ tự, máy cũ không đổi, nhịp hỏng thì nhịp sau vẫn chạy.
- `hinh/ban-do`, `hinh/it-chu`: mức Vừa ở 1920 x 1080 là 2,5 khi vẽ nét thật; phần "không nền" của ngọn đèn chỉ dẫn chỉ xét lúc đã thu gọn, vì lúc đang hiện câu chữ thì có dải tối.
- `hinh/net-that`: cho mất rồi trả lại ngữ cảnh đồ họa, nền và lớp hiệu ứng phải hiện lại.

## 6. Nghiệm thu cho thầy

1. Mở trên máy 1920 x 1080: nhân vật và quái to, rõ hơn. Muốn nhìn rộng thì lăn chuột ra.
2. Đánh vài đòn cho ngọc sáng dần, đủ sáu viên thì cả dải nhấp nháy.
3. Cho máy ngủ rồi mở lại khi đang chơi: hình vẫn còn.
