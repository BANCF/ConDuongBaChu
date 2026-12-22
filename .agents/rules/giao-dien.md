---
trigger: glob
globs: "src/ui/**, src/styles/**, index.html"
description: "Luật khi sửa màn hình, nút, bảng, chữ."
---
- Theo `docs/03-chuan-giao-dien.md`. Màu lấy từ biến trong `main.css`, không viết mã màu mới trong file ui.
- Chữ từ 13px, tương phản từ 4,5:1, nút từ 44px, chừa tai thỏ.
- Mỗi màn có đủ trạng thái tải, trống, lỗi, dùng được bằng bàn phím và cảm ứng.
- Xong thì chạy `npm run test:hinh` và mở ảnh trong `test-results/` ra xem ở cả ba cỡ.
