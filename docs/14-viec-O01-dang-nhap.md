# O01: đăng nhập

Cần T01 xong trước. Đọc [13](13-kien-truc-online.md).

## Việc cần làm

Người chơi mở trang, đăng nhập bằng Google rồi vào màn chọn nhân vật. Ai chưa muốn đăng nhập vẫn chơi thử được.

| Kết quả nộp | Đặt ở | Quy cách |
| --- | --- | --- |
| Cổng tài khoản | `src/net/auth.ts` | Giao diện `AuthPort`, bản Supabase và bản giả để kiểm |
| Đọc cấu hình | `src/net/config.ts`, `.env.example` | Thiếu cấu hình thì trả `null`, game chạy như cũ |
| Màn mở đầu | `src/ui/login.ts`, `index.html`, `main.css` | Hiện trước màn chọn ô |
| Bài kiểm | `cong-cu/test/luat/dang-nhap.test.ts`, `cong-cu/test/hinh/dang-nhap.spec.ts` | Không gọi mạng thật |
| Hướng dẫn bật | `docs/huong-dan/bat-dang-nhap-google.md` | Từng bước cho thầy, kèm chỗ dán khóa |

## Bối cảnh

- Màn chọn ô (`src/ui/saves.ts`) và `main.ts` đã có từ T01. Đăng nhập chỉ đứng trước màn đó, chưa đổi cách lưu. Lưu lên mạng là O02.
- Thêm thư viện `@supabase/supabase-js`. Bản hiện tại đòi Node từ 22, nên đổi `engines` trong `package.json` thành `>=22` và sửa câu "Cần Node.js" trong `README.md`.
- Nạp thư viện này bằng `import()` khi có cấu hình, để bản chơi thử không nặng thêm.

## Dữ liệu và số liệu

```ts
interface Account { id: string; name: string }   // name: tên hiện trên màn, không phải email
type AuthState =
  | { status: 'off' }                             // chưa cấu hình
  | { status: 'loading' }
  | { status: 'guest' }
  | { status: 'in'; account: Account }
  | { status: 'error'; message: string };

interface AuthPort {
  state(): AuthState;
  onChange(f: (s: AuthState) => void): () => void;
  signIn(): Promise<void>;                        // chuyển sang trang Google
  signOut(): Promise<void>;
  accessToken(): Promise<string | null>;          // O06 dùng
}
```

- Biến môi trường: `VITE_SUPABASE_URL`, `VITE_SUPABASE_KEY` (loại `sb_publishable_`). Gặp khóa bắt đầu bằng `sb_secret_` thì dừng khi dựng và báo lỗi.
- Gọi `signInWithOAuth({ provider: 'google', options: { redirectTo } })`, luồng PKCE. `redirectTo` là địa chỉ trang đang mở, bỏ phần `?` và `#`. Địa chỉ này phải có trong danh sách Redirect URLs, không thì Supabase đưa về trang mặc định.
- Quay về xong thì xóa `code` khỏi thanh địa chỉ bằng `history.replaceState`.
- Chờ phiên cũ tối đa 6 giây. Quá thì hiện lỗi kèm hai nút "Thử lại" và "Chơi thử".
- Trình duyệt trong Zalo, Facebook, Messenger thường bị Google chặn đăng nhập. Nhận ra qua `navigator.userAgent` thì hiện "Mở trang này bằng Chrome hoặc Safari để đăng nhập" và nút "Chép địa chỉ trang".
- Bản một file (`build:mot-file`) mở bằng `file://` không đăng nhập được: ẩn nút, vào thẳng chơi thử.

| Trạng thái | Màn mở đầu hiện |
| --- | --- |
| `off` | Không hiện, vào thẳng màn chọn ô |
| `loading` | "Đang tìm tài khoản của bạn…" |
| `guest` | Nút chính "Đăng nhập bằng Google", nút phụ "Chơi thử không cần tài khoản" |
| `in` | Không hiện. Màn chọn ô có tên tài khoản và nút "Đăng xuất" |
| `error` | Chuyện gì xảy ra, "Thử lại", "Chơi thử không cần tài khoản" |

Dưới nút đăng nhập có một câu: "Game chỉ lấy tên và email từ Google để giữ nhân vật cho bạn."

## Nghiệm thu

- [ ] Không có biến môi trường: game chạy y như sau T01, mọi bài kiểm cũ xanh.
- [ ] Đăng nhập thật trên máy thầy: bấm, chọn tài khoản Google, quay về đúng trang, thấy tên mình.
- [ ] Tải lại trang vẫn còn đăng nhập. Đăng xuất rồi tải lại thì về màn mở đầu.
- [ ] Bấm "Hủy" ở trang Google: quay về có lời báo, không kẹt.
- [ ] Mất mạng lúc mở trang: vẫn vào chơi thử được.
- [ ] Đang đăng nhập mà vào trận rồi về, phiên không mất.
- [ ] Đặt nhầm khóa `sb_secret_`: lệnh dựng dừng lại. Tìm `sb_secret_` trong `dist/` không có.
- [ ] Màn mở đầu đẹp ở 3 cỡ, dùng được bằng bàn phím, đủ 4 trạng thái trong ảnh chụp.
- [ ] `npm run kiem-tra` và `npm run test:hinh` xanh.

## Lưu ý

- Bài kiểm hình dùng `AuthPort` giả, bật bằng `VITE_GIA_LAP=1` trong lệnh dựng của Playwright. Bản phát hành không được có đoạn giả này, có bài kiểm.
- Ngoài phạm vi: đăng nhập bằng email, Facebook, số điện thoại (số điện thoại là P01).
- **Thầy cần làm:** tạo dự án Supabase, tạo OAuth client ở Google Cloud, dán khóa. Tắt cách đăng nhập bằng email trong Supabase, vì danh sách mời ở O02 dựa vào email Google đã xác thực.
- Thêm dòng cho thư viện mới vào [06](06-nguon-va-giay-phep.md), giấy phép MIT.
