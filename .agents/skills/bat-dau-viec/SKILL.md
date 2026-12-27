---
name: bat-dau-viec
description: Nhận một việc trong backlog của Con Đường Bá Chủ. Dùng khi thầy Bằng nói bắt đầu việc, làm T01, nhận việc.
---
1. Mở `docs/08-lo-trinh-backlog.md`, tìm mã việc. Kiểm việc phụ thuộc đã "Xong". Chưa có gói việc chi tiết thì dừng, viết bản nháp gói việc theo mẫu trong `docs/07-quy-trinh.md` và chờ duyệt.
2. Đọc trọn gói việc và các tài liệu quy chuẩn mà nó nhắc.
3. `git status` phải sạch. Tạo nhánh `viec/<Mã>-<ten-ngan>` từ `main`.
4. Chạy `npm ci` nếu chưa có `node_modules`, rồi `npm run kiem-tra`. Đỏ sẵn thì báo ngay, không làm chồng lên.
5. Nói lại bằng 5 dòng: sẽ làm gì, đụng file nào, không đụng gì, thử thế nào, điểm chưa rõ. Có điểm chưa rõ ảnh hưởng tới kết quả thì hỏi, còn lại thì làm.
6. Thêm một dòng "Đang làm" vào `HANDOFF-LOG.md`.
