---
name: chay-thu
description: Chạy đủ bài kiểm và xem tận mắt game Con Đường Bá Chủ. Dùng khi cần thử, kiểm tra, xem game chạy đúng không.
---
1. `npm run kiem-tra`.
2. Đụng chiêu, quái, chỉ số: `npm run can-bang`, giữ lại bảng số.
3. Đụng giao diện, hình, `main.ts`, `render/`: `npm run test:hinh`. Lần đầu trên máy cần `npx playwright install chromium`. Mở từng ảnh trong `test-results/` ra xem: chữ có dấu đủ không, có gì che nhân vật không, nút có đè nhau không.
4. `npm run dev`, chơi tay 2 phút phần vừa sửa. Mở Console, không được có lỗi đỏ.
5. Báo theo bảng: lệnh, kết quả, chỗ hỏng kèm lỗi nguyên văn. Lệnh nào chưa chạy thì ghi "chưa chạy".
