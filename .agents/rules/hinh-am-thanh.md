---
trigger: glob
globs: "public/assets/**, cong-cu/hinh/**, src/render/**, src/assets.ts"
description: "Luật khi thêm hoặc sửa hình, âm thanh, cách vẽ."
---
- Theo `docs/02-chuan-my-thuat.md`: kiểu pixel, cỡ khung, bảng màu linh căn, atlas tối đa 2048 x 4096, tổng dưới 5 MB.
- Không sửa `atlas.png` bằng tay, chạy lại `cong-cu/hinh/dong-goi-atlas.py`.
- Không trộn bộ hình khác kiểu khi chưa được duyệt.
- File mới phải có dòng trong `docs/06-nguon-va-giay-phep.md`, giấy phép đọc tận trang nguồn. Hình có AI tham gia thì ghi rõ.
