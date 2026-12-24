# Đưa game lên mạng, chạy thử kín

Làm xong file này thì người được mời mở một đường link là chơi được, trên máy tính và điện thoại.

Mặc định đặt ở **GitHub Pages**: miễn phí, có HTTPS, địa chỉ cố định `https://bancf.github.io/ConDuongBaChu/`. Cách này cần kho để công khai, như hiện nay. Muốn để kho riêng tư thì xem [Đổi sang Cloudflare Pages](#đổi-sang-cloudflare-pages).

Cần có trước: [bật đăng nhập Google](bat-dang-nhap-google.md), [bật lưu nhân vật](bat-luu-nhan-vat.md).

## Chuẩn bị, làm một lần

1. **Bật trang.** Kho trên GitHub, **Settings**, **Pages**, mục **Source** chọn **GitHub Actions**.
2. **Khai hai biến.** **Settings**, **Secrets and variables**, **Actions**, thẻ **Variables** (không phải Secrets), bấm **New repository variable**, thêm hai dòng với giá trị giống file `.env.local` trên máy:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_KEY`, là khóa công khai bắt đầu bằng `sb_publishable_`. **Không bao giờ** dán khóa `sb_secret_`.
3. **Cho phép địa chỉ mới đăng nhập.** Supabase, **Authentication**, **URL Configuration**:
   - **Site URL**: `https://bancf.github.io/ConDuongBaChu/`
   - **Redirect URLs**: thêm đúng địa chỉ đó, giữ nguyên các dòng `localhost` cũ.
4. **Bật xóa tài khoản.** Supabase, **SQL Editor**, **New query**, dán toàn bộ `supabase/migrations/0002_xoa_tai_khoan.sql`, bấm **Run**. Chạy sau file `0001`, và chỉ chạy một lần.
5. **Đọc lại trang riêng tư** ở `public/rieng-tu.html`. Trang này nói thay thầy với người chơi, chỗ nào chưa đúng thì sửa trước khi mời.
6. **Chọn nhãn độ tuổi** (Điều 38 Nghị định 147/2024) rồi điền vào `AGE_LABEL` trong `src/ui/ban-thu.ts`. Để trống thì màn mở đầu chỉ ghi "Bản thử kín".

## Đưa bản mới lên

1. Kho trên GitHub, thẻ **Actions**, bên trái chọn **Phát hành**, bấm **Run workflow**, ô "Để trống…" cứ để trống, bấm **Run workflow**.
2. Máy của GitHub chạy hết bài kiểm trước. Có bài đỏ thì dừng, không đưa gì lên.
3. Xong thì trang tóm tắt ghi **Tên bản**, dạng `ban-20261224-2130-af78ce3`. Mở địa chỉ game, bấm "Nguồn hình, âm thanh và giấy phép" để thấy số bản khớp.

Người đang chơi không bị ngắt. Trong vòng 10 phút game nhắn "Có bản mới, tải lại khi xong trận".

## Quay lại bản trước, dưới 5 phút

1. Tìm tên bản cũ: kho trên GitHub, bấm **Tags**, chọn tên `ban-…` trước bản đang hỏng.
2. **Actions**, **Phát hành**, **Run workflow**, dán tên đó vào ô, bấm **Run workflow**. Lần này không chạy lại bài kiểm vì bản cũ đã qua rồi.

Xem trước ở `HANDOFF-LOG.md`: nếu bản mới có tăng số bản lưu thì nhân vật vừa chơi ở bản mới sẽ hiện "Bản lưu thuộc phiên bản mới hơn" khi quay lại bản cũ. Nhân vật không mất, lên bản mới lại mở được.

Nên thử một lần trước khi mời người chơi.

## Thêm hoặc rút người thử

Xem Bước 2 của [bật lưu nhân vật](bat-luu-nhan-vat.md). Tin nhắn mời nên nhắc: mở bằng Chrome hoặc Safari, đừng mở ngay trong Zalo, Messenger, vì Google chặn đăng nhập ở đó.

## Sao lưu hằng tuần

Gói miễn phí của Supabase **không tự sao lưu**, và cho dự án ngủ khi khoảng một tuần không ai dùng. Mỗi tuần làm một lần, vừa giữ dữ liệu vừa giữ dự án thức:

1. **SQL Editor**, chạy `select * from public.characters;`
2. Dưới bảng kết quả bấm **Export**, **Download CSV**.
3. Cất vào ổ riêng của thầy, giữ bốn file gần nhất, xóa file cũ hơn. Trang riêng tư nói dữ liệu đã xóa có thể còn trong bản chép tối đa khoảng một tháng, nên đừng giữ lâu hơn.

File này có đạo hiệu và tiến trình của người chơi. Không để vào kho mã nguồn.

Khôi phục khi hỏng dữ liệu: nhờ Claude viết câu lệnh theo file CSV, chạy thử trước khi chạy thật. Đừng nhập đè cả bảng.

## Khi có người báo lỗi

Người chơi bấm **Báo lỗi** (màn mở đầu, màn chọn nhân vật, hoặc Cài đặt, thẻ Khác), bấm **Chép** rồi dán vào tin nhắn. Đoạn đó không có email, mã đăng nhập, đạo hiệu. Dán nguyên cho AI là đủ để tìm lỗi.

## Đổi sang Cloudflare Pages

Dùng khi muốn để kho riêng tư. Vẫn miễn phí.

1. Tạo tài khoản ở https://dash.cloudflare.com, vào **Workers & Pages**, tạo dự án **Pages**, nối với kho GitHub.
2. Lệnh dựng: `npm run build && node cong-cu/soat-ban.mjs dist`. Thư mục ra: `dist`. Biến môi trường: hai biến `VITE_…` ở trên, thêm `NODE_VERSION` là `22`.
3. Tắt tự đưa lên cho nhánh `main`, để chỉ lên khi thầy bấm.
4. Đổi địa chỉ ở bước 3 phần Chuẩn bị sang địa chỉ mới.

Quay lại bản trước: danh sách **Deployments**, chọn bản cũ, **Rollback**.
