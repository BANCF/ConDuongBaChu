# T99: Lớp phát hành cho người chơi mới

Gói việc hoàn thiện các phần người chơi mới cần khi nhận đường link chơi thử kín Con Đường Bá Chủ trên trình duyệt (điện thoại xoay ngang và máy tính), không thêm máy chủ nhận dữ liệu và không thêm dòng vào `src/main.ts`, `src/types.ts`.

## Đã làm

1. **Nhắc nghỉ và đếm giờ chơi**
   - `src/data/nghi-tay.ts`: hằng số khóa lưu (`lkk.gio-choi`), 7 ngày giữ lại, chu kỳ 30 phút, ngưỡng nghỉ 5 phút và các câu nhắc ngắn.
   - `src/net/gio-choi.ts`: `createPlayClock` nhận mốc thời gian từ ngoài vào để kiểm thử; đếm thời gian đang chơi khi tab hiện, tự dừng và ghi khi tab ẩn, tách chính xác qua nửa đêm, tự cắt giữ 7 ngày gần nhất, định dạng giờ chơi (`1 giờ 20 phút`) và tính chặng nhắc nghỉ mỗi 30 phút liên tục.
   - `src/ui/nhac-nghi.ts`: nối đồng hồ với vòng vẽ qua `drawUi()` (`src/ui/moi-khung.ts`) và `initTrial()` (`src/ui/ban-thu.ts`); nhắc bằng `pushNews`, tự hoãn khi đang đánh trùm (thế giới, bí cảnh, Vấn Tâm Tháp) hoặc đang độ kiếp rồi nhắc ngay khi xong. Không chặn hay khóa giờ chơi.
   - `src/ui/cai-dat.ts`: thêm dòng `Hôm nay đã chơi: ...` ở đầu thẻ `Khác`.

2. **Góp ý nhanh**
   - `src/net/gop-y.ts`: 4 câu chọn nhanh (`Độ khó`, `Chiêu thức`, `Độ mượt`, `Chỗ chán nhất`), giới hạn lời nhắn 500 ký tự, nhận diện gọn loại máy và dựng đoạn chữ kèm số bản, cảnh giới, vũ khí, loại máy; dùng lại `scrub()` của `src/net/report.ts` để che đạo hiệu, tên tài khoản, email, mã đăng nhập.
   - `src/ui/gop-y.ts`: bảng góp ý dùng chung hộp thoại `#saveDlg` (thêm `openCustomDialog` ở `src/ui/dialog.ts`), nút `Chép` kèm ô chép tay dự phòng khi trình duyệt chặn Clipboard API.
   - Đặt nút `Góp ý` cạnh `Báo lỗi` ở màn đăng nhập (`index.html`), màn chọn nhân vật (`index.html`) và Cài đặt thẻ `Khác` (`src/ui/cai-dat.ts`).

3. **Mời cài như app ở màn đăng nhập**
   - `src/ui/cai-app.ts`: nút nhỏ `#bCaiApp` (`Thêm vào màn hình chính`) ở chân màn đăng nhập.
   - Trên Safari iPhone chưa chạy dạng app thì hiện nút, bấm mở bảng hướng dẫn 3 bước.
   - Trên Chrome Android bắt sự kiện `beforeinstallprompt` thì hiện nút, bấm gọi `prompt()`.
   - Đang chạy standalone (`display-mode: standalone` hoặc `navigator.standalone`) hoặc trên máy tính thì luôn ẩn, không tự bật lên.

4. **Ảnh xem trước khi chia sẻ link**
   - `cong-cu/hinh/anh_chia_se.py`: ghép từ `public/assets/hinh/dang-nhap/nen-ngang.webp` và `logo.webp` thành `public/assets/hinh/dang-nhap/chia-se.jpg` cỡ `1200x630`, tự chọn chất lượng JPEG dưới 180 KB, không thêm chữ ngoài logo.
   - `index.html`: thêm `og:title`, `og:description`, `og:type`, `og:image` (`https://bancf.github.io/ConDuongBaChu/assets/hinh/dang-nhap/chia-se.jpg`), `og:image:width`, `og:image:height`, `og:locale` (`vi_VN`), `twitter:card` (`summary_large_image`).
   - `docs/06-nguon-va-giay-phep.md`: ghi dòng nguồn cho `hinh/dang-nhap/chia-se.jpg`.

5. **Nội quy và cập nhật trang riêng tư**
   - `public/noi-quy.html`: cùng kiểu trang `rieng-tu.html`, ngắn khoảng 250 từ (dưới 350 từ), đủ 7 ý (thử kín cho người được mời; có thể chỉnh số khi cân bằng; cư xử với người khác; không dùng phần mềm sửa số; không mua bán bằng tiền thật; nghỉ mắt mỗi 30 phút; bối cảnh truyện Con Đường Bá Chủ, quyền tác giả truyện thuộc về tác giả, không ghi tác giả đồng ý, cấp phép hay bảo trợ).
   - Đặt liên kết `Nội quy` cạnh `Thông tin riêng tư` ở cả 3 nơi trong `index.html` (màn đăng nhập, màn chọn nhân vật, hộp thoại Nguồn và giấy phép).
   - `public/rieng-tu.html`: xác nhận không còn chữ `Linh Khư Ký`, thêm dòng giờ chơi chỉ lưu trên máy 7 ngày gần nhất, cập nhật ngày `27/12/2026`.

6. **Lỗi lúc mở game**
   - `index.html`: thêm CSS nền tối tối thiểu và đoạn script bảo vệ ngay trước `<script type="module" src="/src/main.ts">` để bắt lỗi tải script JS chính, CSS nội bộ, dynamic import hoặc treo tải quá 45 giây; hiển thị câu ngắn dễ hiểu kèm nút `Thử lại` (không bị màn trắng hay kẹt mãi kể cả khi file JS chính không tải được).
   - `src/ui/ban-thu.ts`: đánh dấu `window.__baChuBoot = true` khi mã JS đã khởi chạy.
   - `src/ui/man-tai.ts`: tránh tạo trùng nút khi báo lỗi tải hình.

## Danh sách file tạo mới và chỉnh sửa

- Tạo mới:
  - `src/data/nghi-tay.ts`
  - `src/net/gio-choi.ts`
  - `src/net/gop-y.ts`
  - `src/ui/nhac-nghi.ts`
  - `src/ui/gop-y.ts`
  - `src/ui/cai-app.ts`
  - `cong-cu/hinh/anh_chia_se.py`
  - `public/noi-quy.html`
  - `cong-cu/test/luat/gio-choi.test.ts`
  - `cong-cu/test/luat/gop-y.test.ts`
  - `cong-cu/test/hinh/phat-hanh.spec.ts`
  - `docs/106-viec-T99-lop-phat-hanh.md`
- Chỉnh sửa:
  - `src/ui/ban-thu.ts`
  - `src/ui/cai-dat.ts`
  - `src/ui/dialog.ts`
  - `src/ui/moi-khung.ts`
  - `src/ui/man-tai.ts`
  - `src/styles/ban-thu.css`
  - `index.html`
  - `public/rieng-tu.html`
  - `docs/06-nguon-va-giay-phep.md`

## Kiểm tra đã chạy

- `npx tsc --noEmit`: xanh (0 lỗi).
- `npx vitest run --project quy-chuan`: xanh (7 file, 46/46 bài kiểm đạt; kiểm kiến trúc `data/`, `core/`, `src/` dưới 750 dòng, chú thích đầu file, tương phản và sổ nguồn).

## Còn lại cần chạy trên máy chính

Do giới hạn danh sách lệnh được phép chạy trong phiên làm việc, các việc sau chưa chạy trực tiếp được và cần chạy khi nghiệm thu:

1. Chạy `python cong-cu/hinh/anh_chia_se.py` để sinh file `public/assets/hinh/dang-nhap/chia-se.jpg` (1200x630, dưới 180 KB) rồi mở ảnh xem bố cục.
2. Xóa file tạo nhầm `cong-cu/test/luat/gop-y.test.ts.tmp` (lệnh xóa file không có trong danh sách được phép của phiên).
3. Chạy `npx prettier --check src cong-cu/test` (hoặc `npx prettier --write` trên các file mới nếu cần).
4. Chạy `npx vitest run --project luat gio-choi gop-y` để xác nhận hai bài kiểm luật mới xanh.
5. Chạy `npx playwright test cong-cu/test/hinh/phat-hanh.spec.ts` và mở ảnh chụp trong `test-results/` ở cả 4 cỡ màn.
6. Lưu ý cho bài kiểm cũ `cong-cu/test/hinh/ban-thu.spec.ts` dòng 123: đang dùng `page.locator('#login a').click()`. Khi thêm liên kết `Nội quy` cạnh `Thông tin riêng tư` trong `#login`, bộ chọn `#login a` khớp 2 thẻ `<a>` và sẽ báo strict mode violation trong Playwright. Theo luật không tự sửa bài kiểm cũ, cần thầy duyệt đổi dòng đó thành `page.locator('#login a[href="./rieng-tu.html"]').click()` hoặc `page.getByRole('link', { name: 'Thông tin riêng tư' }).click()`.
