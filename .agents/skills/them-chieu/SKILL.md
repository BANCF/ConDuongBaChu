---
name: them-chieu
description: Thêm hoặc sửa một chiêu thức, đòn đánh, vũ khí của Con Đường Bá Chủ cho đúng hệ khí ấn và linh căn.
---
1. Đọc `docs/04-he-chieu-thuc.md`. Trả lời ba câu trước khi viết code: chiêu tạo, dùng hay nổ khí ấn nào; hình của đòn là gì; đổi linh căn thì người chơi thấy khác gì.
2. Số liệu và tên vào `src/data/skills.ts`, biểu tượng vào `src/data/icons.ts`.
3. Hành động vào `src/skills/<vũ khí>.ts`. Dùng lại `skills/shared.ts`, `combat/fx.ts`, `elementVerb`.
4. Tên có số thì số vật bay ra phải đúng số đó.
5. Chạy `npm run kiem-tra` và `npm run can-bang`.
6. Xem trong sân luyện công với Hỏa, Băng, Lôi, có 0 ấn và có 6 ấn. Chụp ảnh lúc chiêu trúng.
