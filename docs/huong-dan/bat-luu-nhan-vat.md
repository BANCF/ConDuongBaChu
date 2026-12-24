# Bật lưu nhân vật lên tài khoản

Làm xong file này thì người được mời đăng nhập ở máy nào cũng thấy nhân vật của mình. Chưa làm thì game vẫn chạy, nhân vật chỉ lưu trên từng máy, và màn chọn nhân vật ghi "Chỉ lưu trên máy này".

Cần có trước: đã bật đăng nhập Google theo [bat-dang-nhap-google.md](bat-dang-nhap-google.md).

## Bước 1: Tạo bảng

1. Mở https://supabase.com/dashboard, chọn dự án của game.
2. Bên trái chọn **SQL Editor**, bấm **New query**.
3. Mở file `supabase/migrations/0001_nhan_vat.sql` trong thư mục dự án, chép toàn bộ, dán vào, bấm **Run**.
4. Thấy **Success. No rows returned** là xong.

Mỗi file SQL chỉ chạy một lần. Chạy lần hai sẽ báo `relation "testers" already exists`; không sao, không có gì bị đổi.

## Bước 2: Thêm người được mời

Vẫn trong **SQL Editor**, mở query mới, thay email thật vào rồi bấm **Run**:

```sql
insert into public.testers (email) values
  ('email-cua-thay@gmail.com'),
  ('nguoi-choi-2@gmail.com');
```

- Đúng email dùng để đăng nhập Google, **viết thường hết**. Viết hoa thì Supabase báo lỗi và không thêm.
- Nhớ thêm cả email của thầy, không thì chính thầy cũng không tạo được nhân vật.
- Email người chơi chỉ nằm trong Supabase. Đừng ghi vào kho mã nguồn hay file ghi chú.

Rút một người khỏi danh sách: `delete from public.testers where email = '...';`. Người đó vẫn xem và xóa được nhân vật cũ, nhưng không lưu thêm được.

## Bước 3: Kiểm lại

1. Mở game, đăng nhập bằng email vừa mời.
2. Góc trên bên phải màn chọn nhân vật phải ghi **Đã lưu lên tài khoản**.
3. Tạo một nhân vật, chơi một lát, về màn chọn, chờ dòng đó hiện lại.
4. Mở game ở máy khác hoặc cửa sổ ẩn danh, đăng nhập cùng email: phải thấy đúng nhân vật đó.

| Màn chọn ghi | Nghĩa là | Làm gì |
| --- | --- | --- |
| Đã lưu lên tài khoản | Ổn | |
| Chỉ lưu trên máy này, "chưa bật lưu nhân vật" | Chưa chạy Bước 1 | Chạy file SQL, tải lại trang |
| Chỉ lưu trên máy này, "Game đang thử kín" | Email chưa có trong danh sách | Làm Bước 2, tải lại trang |
| Chưa gửi được, đang giữ trên máy này | Mất mạng, hoặc dự án Supabase đang ngủ | Có mạng lại là game tự gửi |

## Lưu ý

- Gói miễn phí của Supabase cho dự án ngủ khi khoảng một tuần không ai dùng, và không tự sao lưu. Vào bảng điều khiển bấm **Restore** để đánh thức. Cách sao lưu tay ở [phat-hanh.md](phat-hanh.md#sao-lưu-hằng-tuần).
- Nhân vật chơi thử trên máy không tự lên tài khoản. Đăng nhập xong, dưới ba ô lưu có mục "Nhân vật chơi thử trên máy này", bấm **Đưa lên tài khoản**.
- Tiến trình do máy người chơi ghi nên sửa được. Chưa dùng để xếp hạng hay phát thưởng.
