-- Bản lưu to nhất nay khoảng 40.000 byte (thêm mười sáu bộ binh khí, trang bị, linh thú), nâng trần từ 64.000 lên 128.000 để luôn dư ít nhất một nửa.
-- Chạy một lần, sau 0001_nhan_vat.sql. Không đụng tới nhân vật đã có.
begin;

alter table public.characters drop constraint characters_save_check;
alter table public.characters add constraint characters_save_check check (octet_length(save::text) <= 128000);

commit;
