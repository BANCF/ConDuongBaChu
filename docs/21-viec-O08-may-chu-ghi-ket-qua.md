# O08: máy chủ ghi kết quả

> **Đổi ngày 22/12/2026, game thành thế giới chung ([23](23-the-gioi.md)).** Gói này viết cho phòng 4 người đánh theo đợt, chưa giao được. Còn dùng được cách phân quyền và chống cộng đôi. Viết lại: ghi theo tu vi, nhiệm vụ, đồ, vị trí thay cho kết quả từng trận.

Cần O07 xong trước. Đọc [13](13-kien-truc-online.md). Xong việc này thì tu vi, đồ, bảng xếp hạng mới có nền để làm.

## Việc cần làm

Thắng thua và tiến trình của người đã đăng nhập do máy chủ trận ghi. Sửa máy mình không làm mình mạnh lên được.

| Kết quả nộp | Đặt ở | Quy cách |
| --- | --- | --- |
| Bảng tiến trình, bảng trận | `supabase/migrations/0003_ket_qua.sql` | Đúng SQL bên dưới |
| Ghi kết quả | `may-chu/src/ghi-ket-qua.ts` | Ghi lại được khi hỏng, không cộng đôi |
| Chơi một mình có tính | `src/net/`, `src/ui/lobby.ts` | Là phòng một người trên máy chủ |
| Đọc tiến trình | `src/net/characters.ts`, màn chọn nhân vật | |
| Bài kiểm | `cong-cu/test/csdl/ket-qua.test.ts`, `may-chu/test/` | |

## Bối cảnh

| Cách chơi | Chạy ở đâu | Có tính tiến trình |
| --- | --- | --- |
| Chơi thử, chưa đăng nhập | Máy người chơi | Chỉ trong bản lưu trên máy |
| Đã đăng nhập, "Chơi một mình" | Phòng một người trên máy chủ | Có |
| Đã đăng nhập, chơi chung | Phòng trên máy chủ | Có |
| Sân luyện công | Máy người chơi | Không |

## Dữ liệu và số liệu

```sql
create table public.character_progress (
  character_id uuid primary key references public.characters (id) on delete cascade,
  realm smallint not null default 1 check (realm between 1 and 8),
  stage smallint not null default 1 check (stage between 1 and 4),
  exp bigint not null default 0 check (exp >= 0),
  fail_streak smallint not null default 0 check (fail_streak >= 0),
  wins integer not null default 0,
  losses integer not null default 0,
  kills integer not null default 0,
  boss_kills integer not null default 0,
  play_seconds bigint not null default 0,
  updated_at timestamptz not null default now()
);
create table public.match_results (
  match_id uuid not null,
  character_id uuid not null references public.characters (id) on delete cascade,
  win boolean not null,
  kills integer not null check (kills >= 0),
  boss_kills integer not null check (boss_kills >= 0),
  seconds integer not null check (seconds >= 0),
  party smallint not null check (party between 1 and 4),
  created_at timestamptz not null default now(),
  primary key (match_id, character_id)
);
create index match_results_character on public.match_results (character_id, created_at desc);

alter table public.character_progress enable row level security;
alter table public.match_results enable row level security;
revoke all on table public.character_progress, public.match_results from anon, authenticated;
grant select on table public.character_progress, public.match_results to authenticated;
grant select, insert, update on table public.character_progress, public.match_results to service_role;

create policy "xem tiến trình của mình" on public.character_progress for select to authenticated
  using (exists (select 1 from public.characters c where c.id = character_id and c.user_id = (select auth.uid())));
create policy "xem trận của mình" on public.match_results for select to authenticated
  using (exists (select 1 from public.characters c where c.id = character_id and c.user_id = (select auth.uid())));

create function public.record_match(
  p_match uuid, p_character uuid, p_win boolean, p_kills integer, p_boss_kills integer, p_seconds integer, p_party smallint
) returns boolean
language plpgsql security invoker set search_path = ''
as $$
begin
  insert into public.match_results (match_id, character_id, win, kills, boss_kills, seconds, party)
  values (p_match, p_character, p_win, p_kills, p_boss_kills, p_seconds, p_party)
  on conflict do nothing;
  if not found then
    return false;
  end if;
  insert into public.character_progress as cp (character_id, wins, losses, kills, boss_kills, play_seconds)
  values (p_character, p_win::int, (not p_win)::int, p_kills, p_boss_kills, p_seconds)
  on conflict (character_id) do update set
    wins = cp.wins + excluded.wins,
    losses = cp.losses + excluded.losses,
    kills = cp.kills + excluded.kills,
    boss_kills = cp.boss_kills + excluded.boss_kills,
    play_seconds = cp.play_seconds + excluded.play_seconds,
    updated_at = now();
  return true;
end;
$$;
revoke all on function public.record_match(uuid, uuid, boolean, integer, integer, integer, smallint) from public, anon, authenticated;
grant execute on function public.record_match(uuid, uuid, boolean, integer, integer, integer, smallint) to service_role;
```

- `match_id` sinh lúc trận bắt đầu. Gọi `record_match` lại với cùng mã thì trả `false` và không cộng nữa.
- Ghi hỏng: thử lại sau 1, 3, 10, 30 giây, rồi ghi vào file chờ trên máy chủ. Máy chủ bật lại thì ghi tiếp.
- Người rời trận giữa chừng: tính thua nếu tự thoát. Mất mạng quá 30 giây cũng tính thua, giữ số quái đã hạ.
- Người chơi thấy "Đang ghi kết quả…" rồi "Đã ghi". Chưa ghi được sau 10 giây thì "Máy chủ sẽ ghi sau, bạn cứ chơi tiếp".
- Số liệu cũ trong `save.stats` do máy người chơi ghi **không** chuyển sang bảng mới. Màn chọn nhân vật đổi sang đọc `character_progress`.

## Nghiệm thu

- [ ] Tài khoản thường gọi thẳng `record_match`, chèn, sửa `character_progress`: bị từ chối. Có bài kiểm.
- [ ] Gọi `record_match` hai lần cùng `match_id`: chỉ cộng một lần. Có bài kiểm.
- [ ] Sửa `localStorage`, sửa gói tin: thắng thua trên mạng không đổi.
- [ ] Tắt cơ sở dữ liệu giữa trận, bật lại sau 1 phút: kết quả vẫn được ghi, đúng một lần.
- [ ] Tắt máy chủ trận lúc đang chờ ghi, bật lại: kết quả vẫn được ghi.
- [ ] Chơi một mình khi đã đăng nhập: cảm giác như trước ở độ trễ dưới 100 mili giây. Thầy chơi thử và cho ý kiến.
- [ ] Mất mạng thì có lời mời "Ra sân luyện công" thay vì màn trống.
- [ ] Mọi bộ kiểm xanh.

## Lưu ý

- Từ việc này, T02 và T03 ghi tu vi vào `character_progress`, luật tính nằm trong lõi chạy ở máy chủ.
- Ngoài phạm vi: bảng xếp hạng, đồ rơi, tiền.
