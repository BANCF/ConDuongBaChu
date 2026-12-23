# Nhật ký dùng AI

Ghi mỗi lần AI làm ra thứ nằm lại trong dự án.

| Ngày | Công cụ | Làm gì | Người duyệt |
| --- | --- | --- | --- |
| 22/12/2026 | Claude | Thiết kế hệ thống, viết bản thử, tách dự án, viết quy chuẩn, bài kiểm và gói việc | chờ thầy Bằng |
| 22/12/2026 | Claude | Kế hoạch online: `docs/13` và gói việc O01 tới O09, đổi thứ tự backlog | chờ thầy Bằng |
| 22/12/2026 | Có sẵn trong bộ hình | Hình Jade Pass được tác giả gốc vẽ có AI hỗ trợ | |
| 22/12/2026 | Gemini Neon | T01: lớp lưu tiến trình `src/save/`, màn chọn 3 ô lưu `src/ui/saves.ts`, sửa các bẫy lưu/đếm `bossKills`, bài kiểm luật/quy chuẩn/hình | chờ thầy Bằng |
| 22/12/2026 | Gemini Neon | O01: đăng nhập Google qua Supabase (`src/net/`, `src/ui/login.ts`), chặn khóa `sb_secret_`, hướng dẫn bật đăng nhập, bài kiểm luật/quy chuẩn/hình | chờ thầy Bằng |
| 22/12/2026 | Claude | Kế hoạch thế giới: `docs/23` tới `docs/28`, viết lại `docs/08`, `docs/09`. Tên khu, nhân vật phụ, nhiệm vụ, mạch chuyện chương đầu do AI đặt | thầy Bằng duyệt hướng, tác giả chưa xem |
| 22/12/2026 | Gemini Neon | O01 (sửa sau trả lại): cô lập `.env.local` trong `playwright.config.ts`, đổi cổng dev sang `5180` (`strictPort: true`) trong `vite.config.ts`, `README.md`, `docs/01-kien-truc.md` | chờ thầy Bằng |
| 22/12/2026 | Claude | Kế hoạch ngoại hình: `docs/29`, sửa `docs/02`, `08`, `09`, `23`, `24`, `25`, `27`, `28`. Tên dáng và bản thể do AI đặt | thầy Bằng duyệt hướng |
| 23/12/2026 | Gemini Neon | T06 đợt 1: dữ liệu 4 khu Băng Thiên (`src/data/the-gioi/bang-thien/khu.ts`), thay hằng cỡ sân bằng `world.w`/`world.h`, đóng gói thêm nhà `jade-pass/town` vào atlas, sinh 3 nền khu mới bằng `tao-nen.py`, cập nhật luật dung lượng và thêm bài kiểm `the-gioi.test.ts` | chờ thầy Bằng |
| 23/12/2026 | Gemini Neon | T06 đợt 2: chế độ chơi `world`, `buildMap` theo khu, `src/core/packs.ts` (bãi quái, bỏ cuộc, hồi bãi, vùng an toàn, qua cổng, tỉnh lại ở thôn), nạp/giải phóng tối đa 2 texture nền trong Phaser, chiếu sáng tối `bt_dong`, đổi nút `"Bước vào thế giới"`, 7 bài kiểm luật mới và thử đi thông 4 khu trên Chrome | chờ thầy Bằng |
| 23/12/2026 | Gemini Neon | T06 đợt 3: bản đồ nhỏ `src/ui/minimap.ts`, biển chỉ đường `src/ui/signpost.ts`, bản lưu `version` 2 + migrate v1->v2 + tự lưu/khôi phục chỗ đứng, bỏ `p/vplank` & chừa mặt cầu `bt_nguyen` + dời vật giữa đường + nối bờ đầu cầu nam `bt_nguyen`, bài kiểm `the-gioi.spec.ts`, đo bộ nhớ 20 lượt, FPS và dung lượng | chờ thầy Bằng |
| 23/12/2026 | Gemini Neon | T06 sửa sau kiểm đợt 3: dùng chung `handleSignpostTap` cho `#hit` và `#stick` (`src/ui/input.ts`) để chạm nhanh (< 250 ms, < 10 px) trên `#stick` mở/đóng biển chỉ đường mà không ảnh hưởng kéo cần điều khiển; thêm bài kiểm cảm ứng 4 khu + kéo cần ở `390×844` và `844×390` (`cong-cu/test/hinh/the-gioi.spec.ts`) | chờ thầy Bằng |
| 23/12/2026 | Gemini Neon | T20 đợt 1: ba mức khung hình số nguyên (`src/render/view.ts`, `src/render/frame.ts`, bảng tạm dừng, lăn chuột `#hit`, phím `-`/`=`, lưu `lkk.khung`), hồi quái `350` đơn vị (`src/core/packs.ts`), kiểu `Folk`/`ZonePlace`/`ZoneNpc`/`OtherPlayer` và `places` 4 khu (`src/data/the-gioi/bang-thien/khu.ts`), nền khu thu nhỏ dùng chung (`src/ui/ban-do-nen.ts`), bản đồ nhỏ mới (`src/ui/minimap.ts`), bản đồ lớn chống đè chữ không dừng game và tự đóng khi bị đánh (`src/ui/ban-do.ts`, `src/core/damage.ts`), bài kiểm `ban-do.test.ts` và `ban-do.spec.ts` | chờ thầy Bằng |
