# Việc T75: Bóng đổ theo nắng

## Vì sao

Sau khi hình đã nét (T72), nhà, cây, người trông như dán lên nền vì chỉ có một vệt bóng tròn mờ dưới chân. Cần bóng đúng dáng để vật có sức nặng và cảnh có chiều sâu.

## Cách làm

- `src/render/bong-do.ts`: mỗi vật đứng trên đất (vẽ không tự đặt độ sâu, có ăn đèn) và người chơi in thêm một hình đen đúng khung đang vẽ, ngả sang phải về phía sau. Phaser không kéo xiên từng hình được, nên cả lớp bóng nằm trong một khung chung có phép biến đổi, tách ma trận kéo xiên thành xoay, co giãn, xoay.
- Bóng nằm dưới mọi vật (độ sâu 18), trên nền và mặt nước, nên không bao giờ làm tối người hay quái.
- Theo giờ trong ngày: sáng sớm và chiều muộn bóng dài, trưa bóng ngắn, đêm còn bóng trăng nhạt; trời mưa, mây thì nhạt đi; trong hang không có bóng.
- Vật nhảy lên hay bay thì bóng tách khỏi chân đúng theo độ cao.

## Tốc độ

Bể hình dùng lại, mỗi bóng là một hình trong cùng tấm với vật nên vẽ chung lượt. Vật thấp hơn 13 điểm nền (cỏ, hoa nhỏ) không in bóng.

## Bài kiểm

`luat/bong-do`: phép kéo xiên đúng. `hinh/bong-do`: ban ngày có bóng, trong hang không, bể không phình khi đổi khu.
