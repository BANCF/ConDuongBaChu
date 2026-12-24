# Kiến trúc

Bốn lớp, lớp dưới không biết lớp trên. `cong-cu/test/quy-chuan/kien-truc.test.ts` kiểm các luật có dấu ✔.

```
data/      số liệu, tên gọi, mô tả. Không có hàm
           the-gioi/ khu, nhân vật phụ, nhiệm vụ, lời thoại của từng đại lục (từ T06)
  ↓
core/      trạng thái, bước mô phỏng 1/60 giây, sát thương, quái, va chạm
combat/    chuỗi đòn, trọng kích, đòn sau lướt, khí ấn, động từ linh căn, mẫu hiệu ứng
skills/    mỗi vũ khí một file chiêu
  ↓
render/    vẽ một khung hình từ trạng thái. scene.ts dựng Phaser
  ↓
ui/        màn tạo nhân vật, thanh máu, nút, bảng (HTML và CSS)
main.ts    nạp tài nguyên, nối sự kiện, chạy vòng lặp

save/      khuôn bản lưu, đọc ghi trên máy, đồng bộ. Chỉ dùng data/
net/       đăng nhập, nhân vật trên mạng, nối máy chủ trận (từ O01)
may-chu/   máy chủ trận, dùng lại data/, core/, combat/, skills/ (từ O06)
```

Thế giới: [23-the-gioi.md](23-the-gioi.md). Phần online: [13-kien-truc-online.md](13-kien-truc-online.md).

## Luật

- ✔ `core`, `combat`, `skills` không import `ui/`. Cần báo giao diện thì `emit(...)` trong `core/events.ts`, còn `main.ts` nối `on(...)`.
- ✔ `core`, `combat`, `skills` không import `save/`. Từ O01 thêm: không import `net/`.
- ✔ Chỉ `main.ts` và `render/scene.ts` import `phaser`.
- ✔ `data/` chỉ chứa dữ liệu, chỉ được `import type`.
- ✔ Ngẫu nhiên trong luật chơi luôn đi qua `rand()` của `core/math.ts`. Không đọc `Date`, `performance`, `setTimeout`; hẹn giờ bằng `later(giây, hàm)`. Nhờ vậy cùng hạt ngẫu nhiên thì ra cùng một trận, bot đo cân bằng được.
- ✔ Mỗi file dưới 750 dòng, dòng đầu là lời mô tả file.
- Máu, khiên, trạng thái quái chỉ đổi qua hàm trong `core/damage.ts`.
- `combat/fx.ts` và các chiêu được gọi `drawSprite`, `gfx` của `render/view.ts` bên trong hàm `draw()` của hiệu ứng. `draw()` không được đổi trạng thái game.
- Kiểu dữ liệu dùng chung nằm ở `src/types.ts`, kèm lời giải nghĩa cho trường viết tắt.
- `tsconfig` đang để `strict: false` vì code được tách từ bản thử. File mới viết không dùng `any` và phải khai kiểu tham số, để sau này bật `strict` dần theo thư mục.

## Đặt tên

- Tên biến, hàm, kiểu: tiếng Anh, rõ nghĩa (`addShield`, `spendSeals`).
- Mã dữ liệu: tiếng Việt không dấu, ngắn (`kiem`, `hoa`, `thuong_linh`). Mã đã phát hành thì không đổi, vì nằm trong bản lưu của người chơi.
- Tên file tài liệu, công cụ, nhánh: tiếng Việt không dấu, nối bằng gạch ngang.
- Lời chú thích: tiếng Việt, chỉ viết khi code không tự nói được.

## Đơn vị

| Thứ | Giá trị |
| --- | --- |
| Sân đấu | 720 × 560 đơn vị (`core/constants.ts`) |
| Điểm ảnh gốc | 1 đơn vị = 1,6 điểm ảnh (`UNIT` trong `render/view.ts`) |
| Phóng màn hình | luôn là số nguyên lần, để nét pixel không vỡ |
| Bước mô phỏng | 1/60 giây, cố định |
| Góc | radian, 0 là sang phải, tăng theo chiều kim đồng hồ trên màn hình |
| Thời gian, hồi chiêu | giây |

## Thư viện

Đang dùng: `phaser` 4.2.1 (ghim đúng bản). Được phép thêm khi có việc cần: `zod` (kiểm dữ liệu nhập từ ngoài), `inkjs` (lời thoại rẽ nhánh), `@supabase/supabase-js` (O01), `@electric-sql/pglite` (O02, chỉ để kiểm), `colyseus`, `@colyseus/sdk`, `@colyseus/schema`, `@colyseus/testing`, `jose` (O06). Ghim đúng bản khi thêm. Thư viện khác phải đề xuất và chờ duyệt.

Phaser có bản mới hơn 4.2.1. Nâng bản là một việc riêng: nâng xong phải chạy đủ `npm run kiem-tra` và `npm run test:hinh`, rồi so ảnh chụp trước và sau.

## Lệnh

| Lệnh | Làm gì |
| --- | --- |
| `npm run dev` | Chạy thử ở http://localhost:5180, sửa code là trang tự cập nhật. Có `window.T` trong Console |
| `npm run kiem-tra` | Kiểu, định dạng, luật chơi, quy chuẩn, quyền trên cơ sở dữ liệu (Postgres trong bộ nhớ). Phải xanh trước khi nộp |
| `npm run can-bang` | Bảng sát thương mỗi giây và tỷ lệ thắng của bot |
| `npm run test:hinh` | Mở game thật ở 4 cỡ màn hình và chụp ảnh vào `test-results/` |
| `npm run dinh-dang` | Tự sửa định dạng |
| `npm run build` | Dựng bản phát hành vào `dist/` |
| `node cong-cu/soat-ban.mjs dist` | Soát bản dựng trước khi đưa lên: không có `window.T`, đăng nhập giả, khóa bí mật. Lệnh Phát hành tự chạy |
| `node cong-cu/do-tai.mjs` | Đo lần mở đầu trên 4G giả lập, cần dựng trước với `VITE_GIA_LAP=1` |
| `npm run build:mot-file` | Gộp thành một file `dist/linh-khu-ky.html`, gửi ai cũng mở được |

Trong Console khi chạy `npm run dev`: `T.setBuild({wp:['cung','dao'],root:['loi']}); T.startMode('train')` mở sân luyện công với bộ khác. `T.seedSeals('cung', 4)` cho sẵn 4 khí ấn.
