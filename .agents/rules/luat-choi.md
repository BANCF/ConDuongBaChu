---
trigger: glob
globs: "src/core/**, src/combat/**, src/skills/**"
description: "Luật khi sửa lõi luật chơi, đòn đánh và chiêu thức."
---
- Không import `ui/`, không import `phaser`. Báo giao diện bằng `emit` trong `core/events.ts`.
- Ngẫu nhiên dùng `rand()`, hẹn giờ dùng `later()`. Không dùng `Math.random`, `Date`, `performance`, `setTimeout`.
- Đổi sinh lực, khiên, trạng thái qua hàm trong `core/damage.ts`.
- Hàm `draw()` của hiệu ứng chỉ vẽ, không đổi trạng thái.
- Vũ khí quyết định hình, linh căn quyết định động từ, chiêu phải chạm vào khí ấn: `docs/04-he-chieu-thuc.md`.
- Khựng hình tối đa 0,12 giây, rung tối đa 14. Quái luôn báo trước đòn.
- Xong thì chạy `npm run kiem-tra` và `npm run can-bang`.
