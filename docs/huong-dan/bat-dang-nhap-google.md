# Hướng dẫn bật đăng nhập Google cho Con Đường Bá Chủ

Chỉ cần làm một lần trên trình duyệt. Tuyệt đối **không** đưa khóa `sb_secret_...` vào file `.env.local`, vào code hay lên kho git.

## Bước 1: Tạo dự án Supabase

1. Mở https://supabase.com/dashboard, đăng nhập và bấm **New project**.
2. Chọn vùng gần Việt Nam (gợi ý: **Southeast Asia (Singapore)**).
3. Đặt mật khẩu cơ sở dữ liệu mạnh, lưu ở nơi riêng (game không cần mật khẩu này).
4. Chờ dự án khởi tạo xong.

## Bước 2: Lấy địa chỉ dự án và khóa công khai

1. Vào **Project Settings** -> **API Keys** (hoặc **Data API**).
2. Chép hai giá trị:
   - **Project URL** (dạng `https://xxxxxxxx.supabase.co`)
   - **Publishable key** (bắt đầu bằng **`sb_publishable_`**)
3. **Không** chép khóa `sb_secret_...`. Dự án đã có lớp chặn tự dừng lệnh dựng nếu dán nhầm khóa này.

## Bước 3: Tắt đăng nhập bằng email

Danh sách mời ở O02 dựa vào email Google đã xác thực, nên cần tắt đăng nhập email thường:

1. Vào **Authentication** -> **Sign In / Providers**.
2. Chọn **Email**, tắt **Enable Email provider**, rồi bấm **Save**.

## Bước 4: Tạo OAuth Client trên Google Cloud

1. Mở https://console.cloud.google.com/apis/credentials.
2. Nếu chưa có, tạo Project mới và cấu hình **OAuth consent screen** (External, nhập tên app "Con Đường Bá Chủ", email hỗ trợ).
3. Bấm **Create Credentials** -> **OAuth client ID** -> chọn **Web application**.
4. Ở mục **Authorized redirect URIs**, dán đúng địa chỉ callback của Supabase:
   ```
   https://<ma-du-an-cua-ban>.supabase.co/auth/v1/callback
   ```
   (Thay `<ma-du-an-cua-ban>` bằng phần tên miền trong Project URL ở Bước 2.)
5. Bấm **Create**, chép **Client ID** và **Client Secret**.
6. Quay lại Supabase -> **Authentication** -> **Sign In / Providers** -> **Google**:
   - Bật **Enable Sign in with Google**.
   - Dán **Client ID** và **Client Secret**.
   - Bấm **Save**.

## Bước 5: Khai báo Redirect URLs

Trong Supabase -> **Authentication** -> **URL Configuration**:

1. Đặt **Site URL** là địa chỉ chính của game (khi thử trên máy: `http://localhost:5180/`).
2. Thêm vào **Redirect URLs**:
   - `http://localhost:5180/`
   - `http://localhost:4173/` (nếu thử bằng `npm run preview`)
   - Địa chỉ web thật khi đưa lên mạng ở O03.
3. Bấm **Save**.

## Bước 6: Dán khóa vào máy để chạy thử

1. Sao chép file `.env.example` ở thư mục dự án thành `.env.local` (file này đã nằm trong `.gitignore`).
2. Mở `.env.local` và dán hai giá trị ở Bước 2:
   ```env
   VITE_SUPABASE_URL=https://xxxxxxxx.supabase.co
   VITE_SUPABASE_KEY=sb_publishable_xxxxxxxx
   ```
3. Chạy `npm.cmd run dev -- --port 5180 --strictPort`. Không dùng cổng mặc định 5173, vì máy của thầy có dự án khác hay chiếm cổng này: đăng nhập xong sẽ bị đưa nhầm về trang đó.
4. Mở http://localhost:5180, bấm **Đăng nhập bằng Google**, chọn tài khoản Google, quay về sẽ thấy tên hiển thị và nút **Đăng xuất** ở màn chọn ô lưu.

## Lưu ý khi mở bằng ứng dụng chat

Trình duyệt bên trong Zalo, Facebook, Messenger thường bị Google chặn đăng nhập. Game sẽ tự nhận diện và nhắc người chơi mở bằng Chrome hoặc Safari kèm nút **Chép địa chỉ trang**.

## Khi muốn tắt đăng nhập để chơi thử như cũ

Xóa hoặc đổi tên `.env.local`, hoặc bỏ trống `VITE_SUPABASE_URL` / `VITE_SUPABASE_KEY`. Game sẽ tự vào thẳng màn chọn ô lưu.
