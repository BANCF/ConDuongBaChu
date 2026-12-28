# O03: đưa lên mạng, chạy thử kín

Cần O02 và T14 xong trước. Đọc [13](13-kien-truc-online.md). **Mốc 1:** đăng nhập, tạo nhân vật, chơi được từ một địa chỉ web.

## Việc cần làm

Người được mời mở một đường link là chơi được, trên máy tính và điện thoại.

| Kết quả nộp | Đặt ở | Quy cách |
| --- | --- | --- |
| Tự dựng và đưa lên | `.github/workflows/phat-hanh.yml` | Chỉ chạy khi thầy bấm tay, chỉ từ `main`, sau khi mọi bài kiểm xanh; chuyển nhánh `phat-hanh` cho Cloudflare dựng |
| Thông tin riêng tư | `public/rieng-tu.html`, link ở màn mở đầu | Lấy gì, để làm gì, giữ bao lâu, xóa thế nào |
| Xóa tài khoản | `supabase/migrations/0002_xoa_tai_khoan.sql`, màn chọn nhân vật | Hỏi lại, gõ đúng đạo hiệu mới xóa |
| Báo lỗi | `src/net/report.ts` | Người chơi bấm mới gửi |
| Sổ tay vận hành | `docs/huong-dan/phat-hanh.md` | Đưa lên, quay lại bản trước, thêm người thử, sao lưu |

## Bối cảnh

Trang là file tĩnh, `vite.config.ts` đã để `base: './'` nên đặt ở đâu cũng chạy. Nơi đặt trang do thầy chọn: phải có HTTPS, địa chỉ cố định, dùng được khi kho để riêng tư.

## Dữ liệu và số liệu

```sql
create function public.delete_my_account() returns void
language sql security definer set search_path = ''
as $$ delete from auth.users where id = (select auth.uid()); $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
```

- Nhân vật mất theo nhờ `on delete cascade`. Bộ nhớ máy có tiền tố `tk.<id>.` cũng xóa.
- Trang hiện số bản và mã commit ở góc bảng "Nguồn và giấy phép".
- Có bản mới khi người chơi đang mở trang: hiện "Có bản mới, tải lại khi xong trận". Không tự tải lại giữa trận.
- Báo lỗi gồm: số bản, trình duyệt, cỡ màn hình, 20 dòng lỗi gần nhất. Không có email, mã đăng nhập, đạo hiệu. Chép vào bộ nhớ tạm để người chơi tự gửi, chưa cần máy chủ nhận.
- Màn mở đầu ghi "Bản thử kín" và nhãn độ tuổi. Nhãn nào do thầy chọn theo Điều 38.
- Gói miễn phí của Supabase (xem ngày 22/12/2026): dừng dự án sau 1 tuần không ai dùng, 500 MB dữ liệu, **không tự sao lưu**. Sổ tay phải có cách sao lưu tay hằng tuần.

## Nghiệm thu

- [ ] Từ điện thoại Android thật và iPhone thật: mở link, đăng nhập, tạo nhân vật, làm xong ba việc chính đầu, mở lại trên máy tính thấy đủ.
- [ ] Mở link từ Zalo và Messenger: có hướng dẫn mở bằng trình duyệt ngoài. *(Đã có và có bài kiểm giả lập từ O01, còn thử trên máy thật.)*
- [x] Lần mở đầu trên 4G tới lúc bấm được nút dưới 10 giây. *(Đo bằng `cong-cu/do-tai.mjs`, máy tính chậm đi 4 lần: 4G thường 3,3 giây, trước là 8,3; 4G yếu 1,6 Mbit/giây là 7,6 giây, trước là 28,5. Tải xong hết: 6,8 và 19,1 giây. Trên điện thoại thật thì đo lại ở T05.)*
- [x] Người ngoài danh sách mời: chơi thử được, không tạo được nhân vật trên mạng. *(Bài kiểm trên Postgres trong bộ nhớ và trên trình duyệt.)*
- [ ] Xóa tài khoản: đăng nhập lại là tài khoản trống, đạo hiệu cũ dùng lại được. *(Đạt trên bản giả và Postgres trong bộ nhớ, còn thử trên Supabase thật.)*
- [ ] Quay lại bản trước được trong 5 phút theo sổ tay, thầy tự làm thử một lần.
- [x] Bản đưa lên không có `window.T`, `sb_secret_`, đoạn đăng nhập giả. *(`cong-cu/soat-ban.mjs`, chạy trong lệnh Phát hành và trong `npm run kiem-tra`.)*
- [ ] 5 người được mời chơi 3 ngày, ghi lại lỗi và góp ý vào `HANDOFF-LOG.md`.

## Lưu ý

- `?thu` chỉ mở được `window.T` ở bản dựng để kiểm (`VITE_GIA_LAP=1`) và khi chạy `npm run dev`.
- Hàm xóa tài khoản phải thử trên dự án Supabase thật, vì quyền trên `auth.users` không giống bản giả.
- Ngoài phạm vi: mở công khai, quảng cáo, nhận donate. Ba thứ đó chờ P01.
- **Thầy cần làm:** chọn nơi đặt trang, mua tên miền nếu muốn, lập danh sách mời, đọc lại trang riêng tư.
