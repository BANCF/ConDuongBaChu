# Đưa game lên mạng, chạy thử kín

Làm xong file này thì người được mời mở một đường link là chơi được, trên máy tính và điện thoại.

Địa chỉ game: **https://conduongbachu.io.vn/**. Tên miền mua ở P.A Việt Nam, máy chủ tên miền và chỗ đặt game đều ở **Cloudflare** (gói miễn phí, có HTTPS). Mã nguồn vẫn ở GitHub, Cloudflare lấy từ đó về dựng. Không dùng GitHub Pages nữa.

Cần có trước: [bật đăng nhập Google](bat-dang-nhap-google.md), [bật lưu nhân vật](bat-luu-nhan-vat.md).

## Chuẩn bị, làm một lần

1. **Trỏ tên miền về Cloudflare.** Trang quản lý của P.A Việt Nam, **DNS**, **Thay đổi DNS**, chỉ để hai dòng `anton.ns.cloudflare.com` và `gail.ns.cloudflare.com`, bỏ hết dòng cũ, bấm **Lưu cấu hình**. Ô địa chỉ IP để trống; còn dòng trống nào thì xóa, không thì trang báo "Host không hợp lệ". Chờ từ vài phút tới một ngày.
2. **Tạo dự án Pages.** Cloudflare, **Workers & Pages**, tạo dự án **Pages**, nối với kho `BANCF/ConDuongBaChu` (chỉ cấp quyền cho đúng kho này), nhánh chính `phat-hanh`, các nhánh khác không dựng:
   - Lệnh dựng: `npm run build && node cong-cu/soat-ban.mjs dist`
   - Thư mục ra: `dist`
   - Biến: `NODE_VERSION` là `22`; `VITE_SUPABASE_URL` và `VITE_SUPABASE_KEY` lấy giống file `.env.local` trên máy. Khóa là khóa công khai bắt đầu bằng `sb_publishable_`. **Không bao giờ** dán khóa `sb_secret_`.
   - Xong thì vào **Custom domains**, thêm `conduongbachu.io.vn`.
3. **Cho phép địa chỉ mới đăng nhập.** Supabase, **Authentication**, **URL Configuration**:
   - **Site URL**: `https://conduongbachu.io.vn/`
   - **Redirect URLs**: thêm đúng địa chỉ đó, giữ nguyên các dòng `localhost` cũ. Quên bước này thì bấm đăng nhập Google xong bị đưa về địa chỉ khác.
4. **Chạy hai file SQL.** Supabase, **SQL Editor**, mỗi file một **New query**, dán toàn bộ rồi bấm **Run**, theo đúng thứ tự: `supabase/migrations/0002_xoa_tai_khoan.sql` (cho người chơi tự xóa tài khoản), `supabase/migrations/0003_noi_tran_ban_luu.sql` (nâng trần bản lưu). Chạy sau file `0001`, và mỗi file chỉ chạy một lần.
5. **Đọc lại trang riêng tư** ở `public/rieng-tu.html`. Trang này nói thay thầy với người chơi, chỗ nào chưa đúng thì sửa trước khi mời.
6. **Chọn nhãn độ tuổi** (Điều 38 Nghị định 147/2024) rồi điền vào `AGE_LABEL` trong `src/ui/ban-thu.ts`. Để trống thì màn mở đầu chỉ ghi "Bản thử kín".

## Đổi tên miền sau này

Đổi ba chỗ: **Custom domains** ở Cloudflare, bước 3 ở trên, và địa chỉ ảnh chia sẻ trong `index.html`, `trang-chu.html` cùng bài kiểm `phat-hanh.spec.ts`.

Nhân vật đã lưu lên tài khoản không bị ảnh hưởng. Bản chơi thử chưa đăng nhập và các mục Cài đặt nằm trong trình duyệt theo từng địa chỉ, nên đổi địa chỉ là bắt đầu lại.

## Đưa bản mới lên

1. Kho trên GitHub, thẻ **Actions**, bên trái chọn **Phát hành**, bấm **Run workflow**, ô "Để trống…" cứ để trống, bấm **Run workflow**. Máy của GitHub chạy hết bài kiểm trước, có bài đỏ thì dừng.
2. Kiểm xong, nó chuyển nhánh `phat-hanh` sang bản mới của `main` và ghi **Tên bản**, dạng `ban-20261228-2130-af78ce3`. Cloudflare thấy nhánh đổi thì tự dựng trong vài phút. Lệnh dựng tự soát, có khóa bí mật hay cửa sổ thử lọt vào thì dừng, bản đang chạy giữ nguyên.
3. Mở địa chỉ game, bấm "Nguồn hình, âm thanh và giấy phép" để thấy số bản khớp.

Người đang chơi không bị ngắt. Trong vòng 10 phút game nhắn "Có bản mới, tải lại khi xong trận".

## Quay lại bản trước, dưới 5 phút

Cloudflare, dự án của game, **Deployments**, bấm dấu ba chấm ở bản cũ đang tốt, **Rollback to this deployment**. Cách khác: **Phát hành** trên GitHub, dán tên bản cũ vào ô rồi chạy.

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
