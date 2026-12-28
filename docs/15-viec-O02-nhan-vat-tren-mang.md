# O02: nhân vật trên mạng

Cần O01 và T15 xong trước. Đọc [13](13-kien-truc-online.md), [23](23-the-gioi.md).

**Đã làm ngày 24/12/2026, khác bản thiết kế ở ba chỗ:**

- Trần bản lưu trên mạng là 64.000 byte, không phải 20.000. Bản lưu to nhất người chơi có thể có đo được 24.402 byte (học hết công pháp và vũ kỹ, túi 60 món, xong mọi nhiệm vụ). `quyen.test.ts` sẽ đỏ khi con số này vượt 32.000, lúc đó thêm file SQL nâng trần. **28/12/2026:** bản lưu to nhất đã lên 38.526 byte, `0003_noi_tran_ban_luu.sql` nâng trần lên 128.000, bài kiểm canh ở 64.000.
- Phần tài khoản của màn chọn nằm ở `src/ui/tai-khoan.ts`, không dồn vào `saves.ts`.
- Đăng xuất khi còn phần chưa gửi thì hỏi lại. Phần đó nằm yên trên máy, lần sau đăng nhập đúng tài khoản thì gửi tiếp.

Thầy bật bằng [huong-dan/bat-luu-nhan-vat.md](huong-dan/bat-luu-nhan-vat.md). Chưa chạy SQL thì game tự lưu trên máy như trước.

**Đổi ngày 22/12/2026:** bản lưu lúc này đã có chỗ đứng, nhiệm vụ, mở khóa (xem mục Bản lưu ở [23](23-the-gioi.md)), và nhân vật mới có thể chưa có vũ khí. Khi hai máy lệch nhau thì lấy trọn một bản, không trộn nhiệm vụ của hai bản.

## Việc cần làm

Mỗi tài khoản có 3 nhân vật, mỗi nhân vật có đạo hiệu riêng. Đổi máy, đăng nhập lại là thấy đủ.

| Kết quả nộp | Đặt ở | Quy cách |
| --- | --- | --- |
| Bảng và quyền | `supabase/migrations/0001_nhan_vat.sql` | Đúng SQL bên dưới |
| Đọc ghi nhân vật | `src/net/characters.ts` | Giao diện `CharacterPort`, bản Supabase và bản giả |
| Đồng bộ | `src/save/sync.ts` | Ghi máy trước, gửi mạng sau |
| Đạo hiệu | `src/save/name.ts`, màn tạo nhân vật | Hàm kiểm dùng chung |
| Đưa bản chơi thử lên | `src/ui/saves.ts` | Hỏi, không tự làm |
| Bài kiểm | `cong-cu/test/luat/dong-bo.test.ts`, `cong-cu/test/csdl/quyen.test.ts`, `cong-cu/test/hinh/tai-khoan.spec.ts` | |

## Bối cảnh

- `SaveFile`, `validateSave`, `migrateSave` dùng bản mới nhất sau T15, nằm trọn trong cột `save`.
- Bộ nhớ máy của người đã đăng nhập dùng tiền tố `tk.<id>.` trước khóa cũ (ví dụ `tk.<id>.lkk.o1`), để hai tài khoản chung máy không lẫn nhau và không lẫn với bản chơi thử. Làm bằng một lớp bọc `SaveStorage`, không sửa `store.ts`.

## Dữ liệu và số liệu

```sql
create table public.testers (
  email text primary key check (email = lower(email))
);
alter table public.testers enable row level security;
revoke all on table public.testers from anon, authenticated;

create function public.is_tester() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.testers t where t.email = lower(auth.jwt() ->> 'email')
  );
$$;
revoke all on function public.is_tester() from public, anon;
grant execute on function public.is_tester() to authenticated;

create table public.characters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  slot smallint not null check (slot between 1 and 3),
  name text not null check (char_length(name) between 2 and 16 and name = btrim(name) and name is nfc normalized),
  save jsonb not null check (octet_length(save::text) <= 64000),
  revision integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, slot)
);
create unique index characters_name_unique on public.characters (lower(name));

create function public.characters_touch() returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.revision := old.revision + 1;
  new.updated_at := now();
  return new;
end;
$$;
create trigger characters_touch before update on public.characters
  for each row execute function public.characters_touch();

alter table public.characters enable row level security;
revoke all on table public.characters from anon, authenticated;
grant select, delete on table public.characters to authenticated;
grant insert (slot, name, save) on table public.characters to authenticated;
grant update (save) on table public.characters to authenticated;
grant select on table public.characters, public.testers to service_role;

create policy "xem nhân vật của mình" on public.characters for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "tạo nhân vật của mình" on public.characters for insert to authenticated
  with check ((select auth.uid()) = user_id and (select public.is_tester()));
create policy "sửa nhân vật của mình" on public.characters for update to authenticated
  using ((select auth.uid()) = user_id and (select public.is_tester()))
  with check ((select auth.uid()) = user_id);
create policy "xóa nhân vật của mình" on public.characters for delete to authenticated
  using ((select auth.uid()) = user_id);
```

**Đạo hiệu**
- 2 đến 16 ký tự sau khi chuẩn hóa NFC và gộp khoảng trắng. Chỉ chữ cái tiếng Việt, chữ số, khoảng trắng ở giữa. Không phân biệt hoa thường khi so trùng.
- Trùng thì báo "Đạo hiệu này đã có người dùng", giữ nguyên chữ đã gõ.
- Danh sách từ cấm và tên nhân vật trong truyện để ở `src/data/ten-cam.ts`, ghi `TODO-NOI-DUNG` chờ thầy điền.
- Chưa cho đổi đạo hiệu.

**Đồng bộ**
- Mỗi lần game lưu: ghi vào máy ngay, đánh dấu "chưa gửi", rồi gửi lên. Đang chơi thì gửi nhiều nhất 10 giây một lần. Hết trận, đổi bộ nhân vật, ẩn trang thì gửi luôn.
- Gửi hỏng: thử lại sau 2, 5, 15, 60 giây, rồi cứ 60 giây. Có mạng lại thì gửi ngay.
- Ghi kèm điều kiện `revision` đúng bằng số đang giữ. Không có dòng nào đổi nghĩa là máy khác đã ghi trước:
  - Máy này không có gì chưa gửi: lấy bản trên mạng.
  - Có: dừng gửi, hỏi người chơi "Nhân vật này vừa được chơi ở máy khác", cho xem lần chơi gần nhất và thời gian chơi của hai bản, chọn một. Bản không chọn được tải về dưới dạng file, không mất.
- Trạng thái hiện ở góc màn chọn và màn tạo nhân vật: "Đã lưu lên tài khoản", "Đang lưu…", "Chưa gửi được, đang giữ trên máy này".
- Mở nhân vật bằng bản trên mạng nếu tải được trong 6 giây, không thì dùng bản trên máy.

**Đưa bản chơi thử lên:** đăng nhập lần đầu mà máy có nhân vật chơi thử thì hỏi từng nhân vật có đưa lên không, đặt đạo hiệu, chọn chỗ trống. Bản trên máy giữ nguyên.

**Không có trong danh sách mời:** vẫn đăng nhập được nhưng tạo nhân vật thì báo "Game đang thử kín. Bạn vẫn chơi thử được trên máy này."

## Nghiệm thu

- [x] Tạo nhân vật ở máy A, đăng nhập ở máy B (hoặc cửa sổ ẩn danh) thấy đúng nhân vật. (với máy chủ giả; còn chờ thầy thử trên Supabase thật)
- [x] Tài khoản 1 không đọc, sửa, xóa được nhân vật của tài khoản 2, kể cả gọi thẳng API. Có bài kiểm.
- [x] Sửa `user_id`, `slot`, `name`, `revision` qua API bị từ chối. Có bài kiểm.
- [x] Người ngoài danh sách mời không tạo được nhân vật qua API. Có bài kiểm.
- [x] Hai người cùng đặt một đạo hiệu, khác hoa thường: người sau bị báo trùng.
- [x] Ngắt mạng, chơi một trận, bật lại: trận đó lên tài khoản, không cần tải lại trang.
- [x] Chơi cùng nhân vật ở hai máy: hiện bảng chọn, không bản nào mất.
- [x] Đăng xuất, tài khoản khác đăng nhập cùng máy: không thấy nhân vật của người trước.
- [x] Bản lưu trên mạng bị hỏng hoặc mới hơn game: xử lý như ô hỏng của T01, không ghi đè.
- [x] Chưa đăng nhập: mọi thứ như T01.
- [x] `npm run kiem-tra` và `npm run test:hinh` xanh.

## Lưu ý

- Bài kiểm quyền chạy Postgres thật trong bộ nhớ bằng `@electric-sql/pglite` (chỉ dùng khi phát triển), có lược đồ `auth` giả. Cách dựng mẫu ở cuối file này.
- `stats`, `playSeconds` trong `save` vẫn do máy người chơi ghi, chưa đáng tin. Không làm bảng xếp hạng ở việc này.
- Ngoài phạm vi: đổi đạo hiệu, xóa tài khoản (O03), chơi chung.
- **Thầy cần làm:** chạy file SQL trong Supabase, thêm email người thử vào bảng `testers` (viết thường).

Lược đồ `auth` giả cho bài kiểm:

```sql
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
create schema auth;
create table auth.users (id uuid primary key, email text);
create function auth.jwt() returns jsonb language sql stable
  as $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
create function auth.uid() returns uuid language sql stable
  as $$ select (auth.jwt() ->> 'sub')::uuid $$;
grant usage on schema auth, public to anon, authenticated, service_role;
grant execute on all functions in schema auth to anon, authenticated, service_role;
```
