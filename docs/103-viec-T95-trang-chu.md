# 103. T95: trang chủ tĩnh giới thiệu Con Đường Bá Chủ

Trang web tĩnh đứng trước màn chơi (`trang-chu.html`), dùng tranh vẽ tay và dữ liệu có sẵn của dự án, không kéo Phaser hay mã lõi game vào.

## Đã làm

- **Màn đầu:** tranh `nen-ngang.webp` (điện thoại dọc dùng `nen-doc.webp`), `logo.webp` lớn kèm chữ thay thế khi ảnh hỏng, dải điều hướng mảnh mép trên, câu dẫn 13 từ, ba nút: Chơi ngay (`./index.html`), Tải bản Android (`./tai/con-duong-ba-chu.apk`, `download`), Chơi trên iPhone (cuộn tới mục hướng dẫn). Mép dưới hé tranh mục kế tiếp để báo còn cuộn.
- **Chọn binh khí:** sáu món kiếm, đao, thương, quyền, cung, trượng. Bấm hoặc dùng phím mũi tên sẽ đổi tên, khí ấn, câu mô tả ngắn theo `src/data/weapons.ts` và đổi nguồn `<video>` tới `./assets/trang-chu/<ma>.webm` cùng `poster` `<ma>.webp`. Sáu phim 1,5 giây quay từ game ngày 27/12 (lớp nền và lớp nét cao gộp lại, 720 x 440, khoảng 110 KB mỗi phim). Phim không nạp được thì ô lớn vẫn hiện nền tranh bản đồ và tên vũ khí. Chỉ phát clip khi ô vào khung nhìn và tắt tự chạy khi bật giảm chuyển động.
- **Thế giới:** bản đồ toàn cảnh `the-gioi.webp` và bảy tranh `the-gioi-*.webp` cho bốn đại lục, Hiểm Địa Tứ Lục, Thượng Không Phù Châu và Tinh Không Cổ Chiến Trường, mỗi nơi một dòng theo `src/data/regions.ts` và `src/data/the-gioi/dai-luc.ts`.
- **Đường tu hành:** tám đại cảnh giới (`src/data/realms.ts`) kèm tên Thể tu song hành, dựng thành tám bậc đi lên.
- **Vào game trong một phút:** ba lối (trình duyệt, Android, iPhone), mỗi lối ba bước ngắn.
- **Hỏi đáp và chân trang:** bảy câu bằng `<details>` bám đúng mã hiện tại; chân trang ghi Bản thử kín, liên kết `./rieng-tu.html` và dòng dẫn bối cảnh truyện.

## File

- `trang-chu.html`, `src/styles/trang-chu.css`, `src/trang-chu.ts`
- `vite.config.ts` (thêm `build.rollupOptions.input` gồm `index.html` và `trang-chu.html`)
- `cong-cu/test/hinh/trang-chu.spec.ts`
