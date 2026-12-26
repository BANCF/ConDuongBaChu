# 98. T90: hào quang lấp lánh cho thú và cánh

Thầy giao ngày 26/12/2026: các thần thú thêm hiệu ứng lấp lánh, hào quang xung quanh, kể cả mấy đôi cánh.

- `src/data/hao-thu.ts`: mười một con thú và chín đôi cánh nét cao, mỗi thứ một cặp màu, một kiểu hạt (sao, tàn lửa, tuyết, mây khói, lá ngọc, tia chớp) và độ mạnh. Thú, cánh mới thì thêm một dòng ở đây.
- `src/render/hao-thu.ts`: `quangOm` vẽ quầng sáng ôm đúng hình bằng vài bản sao nhuộm màu nằm sau hình gốc; `lapLanh` vẽ hai đốm sáng bay vòng kéo vệt và các hạt. Vị trí tính từ thời gian nên không giữ gì trong bộ nhớ.
- Bản đầu sáng quá: cánh trắng và lưng côn cháy mất nét. Vì vậy quầng chỉ nằm sau hình, không thêm đèn, lớp cộng sáng trên mặt cánh hạ còn bốn phần mười.
- Người chơi khác trong khu ít hạt hơn. Chọn giảm chuyển động thì chỉ còn quầng ôm đứng yên.
- Trang Thú: con trên sân khấu có quầng và sao cùng màu.

Kiểm: `thu-cuoi.spec.ts`, `ngoai-trang.spec.ts`; đã xem ảnh bảy tọa kỵ, bốn linh thú, chín cánh trên nền tuyết và nền gạch.
