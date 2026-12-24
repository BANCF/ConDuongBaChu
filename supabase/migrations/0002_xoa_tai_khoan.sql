-- O03: người chơi tự xóa tài khoản của mình. Chạy một lần, sau 0001_nhan_vat.sql.
-- Nhân vật mất theo nhờ "on delete cascade" ở bảng characters, đạo hiệu dùng lại được.
begin;

create function public.delete_my_account() returns void
language sql security definer set search_path = ''
as $$
  delete from auth.users where id = (select auth.uid());
$$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

commit;
