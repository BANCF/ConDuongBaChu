---
trigger: glob
globs: "src/data/**"
description: "Luật khi sửa số liệu, tên gọi và mô tả."
---
- Chỉ có dữ liệu, không có hàm, chỉ `import type`.
- Không đổi mã đã có. Thêm mã mới: tiếng Việt không dấu, ngắn.
- Tên chiêu 3 đến 5 chữ Hán Việt, không trùng, không mượn game khác. Mô tả tối đa 110 ký tự, là câu trọn.
- Đổi số thì chạy `npm run can-bang` và ghi số cũ, số mới vào `HANDOFF-LOG.md`.
- Tên lấy từ truyện phải có trong `docs/09-noi-dung-truyen.md`. Chưa có thì để `TODO-NOI-DUNG`.
