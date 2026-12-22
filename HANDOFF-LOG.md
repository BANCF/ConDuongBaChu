# Nhật ký bàn giao

Mới nhất ở trên. Mẫu:

```
## 2026-12-25, T01, Anti, Chờ duyệt
- Đã làm:
- File chính:
- Kiểm: lệnh nào, kết quả gì. Ô nghiệm thu chưa đạt:
- Tự quyết định:
- Đề xuất, chờ thầy:
```

## 2026-12-22, kế hoạch thế giới, Claude, Chờ duyệt nội dung
- Đã làm: thầy chốt game là thế giới theo cốt truyện, chọn đại lục nào thì có nhiệm vụ của đại lục đó, khởi đầu trắng tay. Viết lại `docs/08`, `docs/09`; thêm `docs/23` tới `docs/28`; sửa phụ thuộc ở `docs/11`, `12`, `13`, `15`, `16`; ghi chú phải viết lại ở `docs/17` tới `docs/21`.
- Kiểm: chỉ có tài liệu, không đụng `src/`.
- Tự quyết định: ghép 4 vùng cũ với 4 đại lục; tên khu, nhân vật phụ, nhiệm vụ; mọi số ghi "đề xuất".
- Thầy chốt thêm: tên ghi theo truyện, gồm cả "Hoàng Sa Đại Lục".
- Đề xuất, chờ thầy: 5 câu ở mục "Chờ tác giả hoặc thầy" của `docs/09`. Việc kế tiếp cho Anti: O01.

## 2026-12-22, T01 (sửa sau trả lại), Gemini Neon, Chờ duyệt
- Đã làm: sửa đúng 3 lỗi trả lại trên nhánh `viec/T01-luu-tien-trinh`:
  1. Bản lưu hỏng (`src/save/store.ts`, `src/ui/saves.ts`): theo dõi `backedUp` trên trạng thái `corrupt` và `hasCorruptBackup` trên trạng thái `empty`; thêm `discardCorruptSlot()` kiểm chắc `lkk.oX.hong` trùng nguyên văn trước khi xóa `lkk.oX`, chưa sao lưu được thì giữ nguyên `lkk.oX` và nhắc tải bản hỏng về trước; ô trống còn `lkk.oX.hong` vẫn hiện nút "Tải bản hỏng về".
  2. Bàn phím (`src/ui/saves.ts`): `renderSaves(focusTarget)` giữ/trả tiêu điểm đúng nút `(slot, data-act)` sau khi dựng lại (gồm xuất file, tải bản hỏng, nhập file bị từ chối, đóng hộp thoại bằng hủy hoặc `Esc`, hủy hộp chọn file). Ở sự kiện `cancel` của `<input type="file">`, chỉ trả tiêu điểm mà không xóa `pendingImportSlot` để không xung đột khi trình duyệt tự động gán file bằng `setInputFiles`.
  3. Cảnh báo lưu (`src/save/store.ts`): `writeError` tự tắt về `false` khi `setItem` ghi lại thành công và không còn ô nào nằm trong bộ nhớ tạm `memSlots`.
- File chính: `src/save/store.ts`, `src/ui/saves.ts`, `cong-cu/test/luat/luu.test.ts`, `cong-cu/test/hinh/luu.spec.ts`.
- Kiểm:
  - `npm.cmd run kiem-tra`: xanh (8 file, 125 bài kiểm; thêm bài kiểm `discardCorruptSlot` khi chặn chép `.hong`, `hasCorruptBackup`, và `writeError` chỉ tắt khi ghi lại hết ô tạm hoặc sau lỗi `setActiveSlot`).
  - `npm.cmd run test:hinh`: xanh (19 passed, 2 skipped trên mobile; thêm kiểm 3 lỗi trên trình duyệt thật). Đã mở xem lại 3 ảnh `chon-o-luu.png` (`1280×800`, `844×390`, `390×844`) bình thường, không vỡ bố cục.
  - Lưu ý: sau lần sửa cuối chỉ thay đổi selector `#saveDlg` trong `cong-cu/test/hinh/luu.spec.ts`, đã chạy lại `prettier --check` và `npm.cmd run test:hinh` xanh; `npm.cmd run kiem-tra` đã xanh ngay trước đó khi `src/` không đổi nữa.
- Tự quyết định: không sửa `docs/00` tới `docs/09`; `docs/08-lo-trinh-backlog.md` giữ trạng thái **Chờ duyệt**.
- Đề xuất, chờ thầy: duyệt và gộp nhánh `viec/T01-luu-tien-trinh` vào `main`.

## 2026-12-22, T01, Gemini Neon, Chờ duyệt
- Đã làm: thêm lớp lưu tiến trình 3 ô (`lkk.o1`, `lkk.o2`, `lkk.o3`, `lkk.dang`), kiểm khuôn chặt (`Object.hasOwn`, số lượng, trùng lặp, số hữu hạn không âm), nâng bản lưu theo từng bậc `n -> n+1`, chuyển khóa `lkk` cũ vào ô trống đầu tiên (giữ nguyên khi đầy 3 ô), sao lưu bản hỏng sang `lkk.oX.hong`, chặn ghi đè khi lỗi bộ nhớ nhưng vẫn chơi và xuất được file tạm, tự lưu (hết trận, đổi build gộp 0,5 giây, `visibilitychange`/`pagehide`), đếm `bossKills` tách khỏi trận thắng, `playSeconds` chỉ cộng trong trận/luyện công và không tính lúc tạm dừng, màn chọn ô lưu ở đầu game + nút "Đổi ô lưu" trong màn tạo nhân vật, hộp thoại `<dialog id="saveDlg">` cho xóa và ghi đè khi nhập file.
- File chính: `src/save/schema.ts`, `src/save/migrate.ts`, `src/save/store.ts`, `src/ui/saves.ts`, `src/ui/menu.ts`, `src/ui/screens.ts`, `src/core/state.ts`, `src/core/damage.ts`, `src/render/view.ts`, `src/main.ts`, `src/types.ts`, `index.html`, `src/styles/main.css`, `cong-cu/test/quy-chuan/kien-truc.test.ts`, `cong-cu/test/luat/luu.test.ts`, `cong-cu/test/hinh/man-hinh.spec.ts`, `cong-cu/test/hinh/luu.spec.ts`.
- Kiểm:
  - `npm.cmd run kiem-tra`: xanh (8 file, 124 bài kiểm; gồm 12 bài luật lưu/bossKills và 7 bài quy chuẩn kiến trúc mới chặn `core`, `combat`, `skills` import `save/`).
  - `npm.cmd run test:hinh`: xanh (18 passed, 2 skipped trên mobile như cấu hình cũ). Đã mở xem đủ 9 ảnh chụp trong `test-results/` ở cả 3 cỡ (`1280×800`, `844×390`, `390×844`) và tinh chỉnh CSS để màn chọn ô ở `844×390` vừa khít một khung hình.
  - `npm.cmd run build`: xanh (chạy trực tiếp trước khi chỉnh CSS và chạy lại tự động trong `webServer` của Playwright).
  - Ô nghiệm thu: tất cả 9/9 ô đạt (kiểm bằng `luu.test.ts` và `luu.spec.ts`). Chơi tay trực tiếp trên trình duyệt người dùng và điện thoại thật: chưa chạy.
- Tự quyết định:
  - Dùng `'error' in res` để thu hẹp kiểu union do `tsconfig.json` đang để `strict: false`, đảm bảo không dùng `any`.
  - Khi bấm "Bỏ, chơi mới" trên bản lưu hỏng, chỉ xóa `lkk.oX`, vẫn giữ lại bản sao lỗi `lkk.oX.hong` để người chơi có thể lấy lại nếu cần.
  - Trên `dien-thoai-doc` (`390×844`), ảnh `trong-tran.png` cho thấy nút `Âm: bật` hơi đè mép phải thanh máu `#hp` (lỗi có sẵn trước T01, chưa sửa để giữ đúng phạm vi).
- Đề xuất, chờ thầy:
  - Thêm lớp `save/` vào sơ đồ kiến trúc và thêm luật "`core`, `combat`, `skills` không import `save/`" vào `docs/01-kien-truc.md`.
  - Xem xét sửa vị trí `#top` / `#bars` ở cỡ dọc `390×844` trong một việc giao diện riêng.
  - Duyệt và gộp nhánh `viec/T01-luu-tien-trinh` vào `main`.

## 2026-12-22, kế hoạch online, Claude, Chờ duyệt
- Đã làm: thầy Bằng quyết định làm online trước. Viết `docs/13`, gói việc O01 tới O09 (`docs/14` tới `docs/22`), xếp lại backlog, sửa `docs/00`, `01`, `11`, `12`, `AGENTS.md` cho khớp. Không đổi code.
- Kiểm: SQL trong gói O02, O03, O08 chạy trên Postgres trong bộ nhớ với lược đồ `auth` giả, thử quyền bằng nhiều tài khoản. Chưa chạy trên Supabase thật. Lõi chạy bằng Node thuần, 12 trận xen kẽ khớp chạy riêng.
- Tự quyết định: giữ chế độ chơi thử không cần tài khoản; bỏ chợ giữa người chơi vì Điều 57 Nghị định 147/2024; T02, T03 đợi O08.
- Đề xuất, chờ thầy: số liệu đánh chung trong O05; nơi đặt trang và máy chủ; hỏi người rành luật về bản thử kín.

## 2026-12-22, khí tức và hư ảnh rồng, Claude, Chờ duyệt
- Đã làm: khi giao chiến có khí tức quanh chân và 2 tới 3 hư ảnh rồng bay vòng, màu và vụn khí theo linh căn. Ra chiêu thì rồng bung rộng, bay nhanh. Hết quái thì tắt dần.
- File chính: `src/render/aura.ts`, `src/data/aura.ts`, `cong-cu/hinh/rong.py`.
- Chỉ là hình, không đổi sát thương.
- Đề xuất, chờ thầy: thêm mục khí tức vào `docs/02` (rồng mờ tối đa 0,7 lúc thường, phía trước nhạt hơn phía sau, luôn bay cùng chiều); thêm nút tắt rồng vào T04.

## 2026-12-22, tách dự án, Claude, Chờ duyệt
- Đã làm: tách bản thử một file thành dự án TypeScript, chia theo lớp. Viết quy chuẩn, bài kiểm, công cụ tạo hình, gói việc T01 tới T03.
- Kiểm: so bản tách với bản thử ở 6 bộ nhân vật, mỗi bộ 70 giây, cùng hạt ngẫu nhiên, vị trí, sinh lực và số quái khớp hoàn toàn. Chụp màn hình ở 3 cỡ.
- Sửa kèm: câu mô tả Yêu tu ghi 10 giây trong khi chiêu là 9 giây.
- Chưa kiểm: điện thoại thật, Safari, máy cấu hình thấp. Phông chữ Google chưa xem được trên máy dựng.
- Đề xuất: duyệt thứ tự trong backlog, cập nhật phần chiêu thức của tài liệu thiết kế gốc theo hệ khí ấn.
