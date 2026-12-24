// Postgres thật chạy trong bộ nhớ (pglite) với lược đồ auth giả như Supabase, và một DbClient nhỏ thay PostgREST. Không gọi mạng.
import { readFileSync, readdirSync } from 'node:fs';
import { PGlite, type Transaction } from '@electric-sql/pglite';
import type { DbClient } from '../../../src/net/characters';

/** Supabase mặc định cấp mọi quyền trên bảng, hàm mới cho anon và authenticated, nên file SQL phải tự thu lại */
const FAKE_AUTH = `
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
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
`;

export interface User {
  id: string;
  email: string;
}

const DIR = 'supabase/migrations';

export async function startDb(users: User[]): Promise<PGlite> {
  const db = await PGlite.create();
  await db.exec(FAKE_AUTH);
  for (const f of readdirSync(DIR).sort()) {
    await db.exec(readFileSync(`${DIR}/${f}`, 'utf8'));
  }
  for (const u of users) {
    await db.query('insert into auth.users (id, email) values ($1, $2)', [u.id, u.email]);
  }
  return db;
}

/** Chạy như người đang đăng nhập (null: chưa đăng nhập), đúng quyền mà PostgREST dùng */
export const as = <T>(db: PGlite, user: User | null, f: (tx: Transaction) => Promise<T>): Promise<T> =>
  db.transaction(async (tx) => {
    const claims = user ? { sub: user.id, email: user.email, role: 'authenticated' } : { role: 'anon' };
    await tx.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(claims)]);
    await tx.exec(`set local role ${user ? 'authenticated' : 'anon'}`);
    return f(tx);
  }) as Promise<T>;

/** Phần PostgREST mà src/net/characters.ts dùng */
export function restClient(db: PGlite, user: User | null): DbClient {
  const run = async (sql: string, args: unknown[]) => {
    try {
      return { data: (await as(db, user, (tx) => tx.query(sql, args))).rows as unknown, error: null, status: 200 };
    } catch (e) {
      const { code, message } = e as { code: string; message: string };
      return { data: null, error: { code, message }, status: 400 };
    }
  };
  const build = (head: string, args: unknown[], returning = '') => {
    const where: string[] = [];
    let cols = returning;
    const q = {
      eq(column: string, value: unknown) {
        args.push(value);
        where.push(`${column} = $${args.length}`);
        return q;
      },
      select(columns: string) {
        cols = ` returning ${columns}`;
        return q;
      },
      then: (ok: any, bad: any) =>
        run(`${head}${where.length ? ` where ${where.join(' and ')}` : ''}${cols}`, args).then(ok, bad),
    };
    return q as any;
  };
  const values = (row: Record<string, unknown>) => Object.values(row).map((v) => (typeof v === 'object' ? JSON.stringify(v) : v));
  return {
    from: (table) => ({
      select: (columns) => build(`select ${columns} from public.${table}`, []),
      insert: (row) =>
        build(
          `insert into public.${table} (${Object.keys(row).join(',')}) values (${Object.keys(row).map((_, i) => `$${i + 1}`)})`,
          values(row),
        ),
      update: (row) =>
        build(
          `update public.${table} set ${Object.keys(row)
            .map((k, i) => `${k} = $${i + 1}`)
            .join(',')}`,
          values(row),
        ),
      delete: () => build(`delete from public.${table}`, []),
    }),
    rpc: async (name) => {
      const res = await run(`select public.${name}() as kq`, []);
      return { ...res, data: (res.data as { kq: unknown }[] | null)?.[0]?.kq ?? null };
    },
  };
}
