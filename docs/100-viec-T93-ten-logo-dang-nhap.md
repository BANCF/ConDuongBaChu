# 100. T93: đổi tên Con Đường Bá Chủ, logo, màn đăng nhập

Thầy giao ngày 27/12/2026: tên game là Con Đường Bá Chủ, giao Antigravity thiết kế logo và giao diện đăng nhập.

## Đã làm

- **Tên:** đổi "Linh Khư Ký" thành "Con Đường Bá Chủ" ở `index.html`, `public/rieng-tu.html`, thư báo lỗi, README, AGENTS.md, sổ tay. Khóa lưu `lkk.*` giữ nguyên, vì đổi thì người chơi cũ mất nhân vật.
- **Logo:** chữ khối kiểu bia đá, mảng phẳng màu ngà, sứt góc đỏ son, viền đen. Bản đầu là chữ cọ vàng dập nổi, thầy chê "AI slop" nên bỏ. Không dùng lại kiểu vàng kim loại, dập nổi, phông bút lông có sẵn.
- **Biểu tượng app:** vầng nguyệt bị chém đôi trên nền tím mực.
- **Màn đăng nhập:** tranh phủ kín màn, kéo chậm, đốm linh khí bay; logo bên trái, hai nút bên phải; điện thoại dọc thì xếp trên dưới. Không hộp khung. Tắt chuyển động thì tranh đứng yên. Ảnh hỏng thì còn chữ thay thế.
- **Thêm vào màn hình chính:** `public/app.webmanifest` và các thẻ ở `index.html`, để iPhone, Android mở toàn màn như app.

## File

- `cong-cu/hinh/ghep_logo.py`: tách nền tranh gốc, ra logo và biểu tượng.
- `public/assets/hinh/dang-nhap/`: `nen-ngang.webp`, `nen-doc.webp`, `logo.webp`, `app-*.png`.
- `src/styles/dang-nhap.css`, khối `#login` trong `index.html`, `src/ui/login.ts`.

## Kiểm

`hinh/dang-nhap`, `hinh/man-dang-nhap`, `hinh/tai-khoan`, `hinh/ban-thu`; đã xem ảnh ở năm cỡ màn.

## Để dành

Năm hướng chữ khác Antigravity chưa vẽ được vì hết lượt tạo ảnh. Có thì thầy chọn, đổi `logo.webp` là xong.
