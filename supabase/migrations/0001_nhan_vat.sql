-- O02: bảng nhân vật trên tài khoản, danh sách mời, quyền theo từng người. Chạy một lần trong SQL Editor của Supabase.
-- Đã chạy rồi thì không sửa file này, đổi gì thì thêm file mới (docs/13).
begin;

-- Người được mời thử kín. Email viết thường. Chỉ thầy thêm được, trong bảng điều khiển Supabase.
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
  -- Bản lưu to nhất đo được khoảng 24.400 byte (cong-cu/test/csdl/quyen.test.ts)
  save jsonb not null check (octet_length(save::text) <= 64000),
  revision integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, slot)
);
create unique index characters_name_unique on public.characters (lower(name));

-- Số bản và giờ do máy chủ ghi, trang game không ghi được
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

commit;
