// O02: quyền đọc ghi bảng nhân vật, thử bằng nhiều tài khoản khác nhau trên Postgres thật.
import type { PGlite } from '@electric-sql/pglite';
import { beforeAll, describe, expect, it } from 'vitest';
import { createSupabaseCharacters, readDbError } from '../../../src/net/characters';
import { createNewSave } from '../../../src/save/schema';
import { biggestSave } from '../luu-lon';
import { as, restClient, startDb, type User } from './may-chu';

const A: User = { id: '00000000-0000-4000-8000-00000000000a', email: 'mot@thu.test' };
const B: User = { id: '00000000-0000-4000-8000-00000000000b', email: 'hai@thu.test' };
/** đăng nhập được nhưng không có trong danh sách mời */
const C: User = { id: '00000000-0000-4000-8000-00000000000c', email: 'ba@thu.test' };

/** Trần bản lưu trên mạng, byte: supabase/migrations/0003_noi_tran_ban_luu.sql */
const TRAN = 128_000;

let db: PGlite;
const port = (u: User | null) => createSupabaseCharacters(async () => restClient(db, u));
/** Mã lỗi khi chạy thẳng câu SQL với quyền của người chơi, null là chạy được */
const codeOf = (u: User | null, sql: string, args: unknown[] = []) =>
  as(db, u, (tx) => tx.query(sql, args)).then(
    () => null,
    (e: { code: string }) => e.code,
  );
const count = async (sql: string) => Number((await db.query<{ n: number }>(`select count(*) n from ${sql}`)).rows[0].n);

beforeAll(async () => {
  db = await startDb([A, B, C]);
  await db.query('insert into public.testers (email) values ($1), ($2)', [A.email, B.email]);
});

describe('nhân vật của ai người đó dùng', () => {
  it('tạo, đọc, ghi, xóa nhân vật của mình', async () => {
    const save = createNewSave(1734800000000, undefined, 'Vân Hạc');
    const row = await port(A).create(1, 'Vân Hạc', save);
    expect(row).toMatchObject({ slot: 1, name: 'Vân Hạc', revision: 1, save });
    expect(row.updatedAt).toBeGreaterThan(1_700_000_000_000);
    const next = await port(A).update(row.id, 1, { ...save, playSeconds: 60 });
    expect(next).toMatchObject({ revision: 2, save: { playSeconds: 60 } });
    expect(await port(A).update(row.id, 1, save), 'số bản cũ thì không ghi được').toBeNull();
    expect(await port(A).list()).toHaveLength(1);
  });

  it('tài khoản khác không đọc, sửa, xóa được', async () => {
    const [mine] = await port(A).list();
    expect(await port(B).list()).toEqual([]);
    expect(await port(B).update(mine.id, mine.revision, { hack: 1 })).toBeNull();
    await port(B).remove(mine.id);
    expect((await port(A).list())[0]).toEqual(mine);
  });

  it('chưa đăng nhập thì không đụng được gì', async () => {
    for (const sql of [
      'select * from public.characters',
      'delete from public.characters',
      'select * from public.testers',
      'select public.is_tester()',
      "insert into public.characters (slot, name, save) values (1, 'La Vân', '{}')",
    ]) {
      expect(await codeOf(null, sql), sql).toBe('42501');
    }
  });

  it('không tự sửa chủ, ô, đạo hiệu, số bản, giờ', async () => {
    const [mine] = await port(A).list();
    for (const set of [
      `user_id = '${B.id}'`,
      'slot = 2',
      "name = 'Tên Khác'",
      'revision = 99',
      'updated_at = now()',
      'id = gen_random_uuid()',
    ]) {
      expect(await codeOf(A, `update public.characters set ${set}`), set).toBe('42501');
    }
    expect(
      await codeOf(A, "insert into public.characters (user_id, slot, name, save) values ($1, 2, 'Giả Danh', '{}')", [B.id]),
      'không tạo nhân vật cho người khác',
    ).toBe('42501');
    expect(await codeOf(A, "insert into public.characters (slot, name, save, revision) values (2, 'Nhảy Số', '{}', 9)")).toBe(
      '42501',
    );
    expect((await port(A).list())[0]).toEqual(mine);
  });
});

describe('danh sách mời', () => {
  it('ngoài danh sách: đăng nhập được, không tạo được nhân vật, không đọc hay tự thêm mình vào danh sách', async () => {
    expect(await port(C).invited()).toBe(false);
    await expect(port(C).create(1, 'Lục Bình', {})).rejects.toMatchObject({ kind: 'khong_moi' });
    expect(await codeOf(C, 'select * from public.testers')).toBe('42501');
    expect(await codeOf(C, 'insert into public.testers (email) values ($1)', [C.email])).toBe('42501');
    expect(await count('public.characters')).toBe(1);
  });

  it('email Google viết hoa vẫn khớp', async () => {
    expect(await port({ ...B, email: 'HAI@Thu.Test' }).invited()).toBe(true);
  });

  it('bị rút khỏi danh sách: còn đọc và xóa được nhân vật của mình, không ghi thêm', async () => {
    const row = await port(B).create(1, 'Lâm Phong', { a: 1 });
    await db.query('delete from public.testers where email = $1', [B.email]);
    expect(await port(B).list()).toHaveLength(1);
    expect(await port(B).update(row.id, 1, { a: 2 })).toBeNull();
    await port(B).remove(row.id);
    expect(await port(B).list()).toEqual([]);
    await db.query('insert into public.testers (email) values ($1)', [B.email]);
  });
});

describe('đạo hiệu và ô', () => {
  it('trùng đạo hiệu, khác hoa thường, kể cả chữ có dấu: người sau bị báo trùng', async () => {
    await expect(port(B).create(1, 'VÂN HẠC', {})).rejects.toMatchObject({ kind: 'trung_ten' });
    await expect(port(B).create(1, 'vân hạc', {})).rejects.toMatchObject({ kind: 'trung_ten' });
  });

  it('ô đã có nhân vật thì báo đúng lỗi ô', async () => {
    await expect(port(A).create(1, 'Tô Diệp', {})).rejects.toMatchObject({ kind: 'day_o' });
  });

  it.each([
    ['một chữ', 'Á', 2],
    ['quá dài', 'Vân Hạc Trường Sa', 2],
    ['thừa khoảng trắng', ' Vân Du', 2],
    ['chữ tách dấu', 'Vân Du'.normalize('NFD'), 2],
    ['ô thứ tư', 'Vân Du', 4],
  ])('máy chủ tự chặn: %s', async (_, name, slot) => {
    expect(await codeOf(A, "insert into public.characters (slot, name, save) values ($1, $2, '{}')", [slot, name])).toBe('23514');
  });
});

describe('dung lượng', () => {
  it('bản lưu to nhất có thể có vẫn lưu được, còn dư ít nhất một nửa chỗ', async () => {
    const save = biggestSave();
    const row = await port(A).create(2, 'Bách Bảo', save);
    expect(row.save).toEqual(JSON.parse(JSON.stringify(save)));
    const { rows } = await db.query<{ n: number }>('select octet_length(save::text) n from public.characters where slot = 2');
    expect(rows[0].n).toBeLessThan(TRAN / 2);
  });

  it('quá trần thì bị từ chối', async () => {
    await expect(port(A).create(3, 'Quá Cỡ', { x: 'a'.repeat(TRAN) })).rejects.toMatchObject({ kind: 'qua_lon' });
  });
});

describe('xóa tài khoản (O03)', () => {
  it('chưa đăng nhập thì không gọi được; người chơi không xóa thẳng bảng tài khoản được', async () => {
    expect(await codeOf(null, 'select public.delete_my_account()')).toBe('42501');
    expect(await codeOf(A, 'delete from auth.users')).toBe('42501');
  });

  it('chỉ mất tài khoản của mình, nhân vật mất theo, đạo hiệu dùng lại được', async () => {
    await port(B).create(2, 'Người Khác', {});
    const others = await port(B).list();
    expect((await port(A).list()).map((r) => r.name)).toContain('Vân Hạc');
    await port(A).removeAccount();
    expect(await port(A).list()).toEqual([]);
    expect(await port(B).list()).toEqual(others);
    expect(await count('auth.users')).toBe(2);
    expect(await port(B).create(1, 'Vân Hạc', {})).toMatchObject({ name: 'Vân Hạc' });
  });

  it('phiên cũ còn mở ở máy khác không dựng lại được nhân vật', async () => {
    await expect(port(A).create(1, 'Hồi Sinh', {})).rejects.toMatchObject({ kind: 'khac' });
  });

  it('người ngoài danh sách mời cũng xóa được tài khoản của mình', async () => {
    await port(C).removeAccount();
    expect(await count('auth.users')).toBe(1);
  });
});

it('chưa chạy file SQL thì game nhận ra là chưa bật', async () => {
  await db.exec('drop table public.characters');
  const e = await as(db, B, (tx) => tx.query('select * from public.characters')).catch(
    (x: { code: string; message: string }) => x,
  );
  expect(readDbError(e as { code: string }, 404).kind).toBe('chua_bat');
});
