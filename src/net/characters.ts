// Cổng đọc ghi nhân vật trên tài khoản (O02): giao diện CharacterPort và bản Supabase. Không ghi email, mã đăng nhập ra ngoài.
import type { SlotId } from '../save/schema';

/** Một dòng trong bảng characters. `save` là dữ liệu từ ngoài, dùng xong phải qua migrateSave. */
export interface CloudChar {
  id: string;
  slot: SlotId;
  name: string;
  save: unknown;
  revision: number;
  updatedAt: number;
}

/**
 * mang: không tới được máy chủ, thử lại sau. chua_bat: máy chủ chưa có bảng. trung_ten: đạo hiệu đã có người dùng.
 * khong_moi: tài khoản ngoài danh sách mời. day_o: chỗ này đã có nhân vật. qua_lon: bản lưu quá cỡ. khac: lỗi khác.
 */
export type CloudErrorKind = 'mang' | 'chua_bat' | 'trung_ten' | 'khong_moi' | 'day_o' | 'qua_lon' | 'khac';

export class CloudError extends Error {
  kind: CloudErrorKind;
  constructor(kind: CloudErrorKind) {
    super(kind);
    this.kind = kind;
  }
}

export const cloudKind = (e: unknown): CloudErrorKind => (e instanceof CloudError ? e.kind : 'mang');

export interface CharacterPort {
  /** Tài khoản có trong danh sách mời không */
  invited(): Promise<boolean>;
  list(): Promise<CloudChar[]>;
  create(slot: SlotId, name: string, save: unknown): Promise<CloudChar>;
  /** Ghi khi trên mạng vẫn đúng số `revision` đang giữ. null: không có dòng nào đổi. */
  update(id: string, revision: number, save: unknown): Promise<CloudChar | null>;
  remove(id: string): Promise<void>;
  /** Xóa hẳn tài khoản đang đăng nhập cùng mọi nhân vật (O03) */
  removeAccount(): Promise<void>;
}

interface DbError {
  code?: string;
  message?: string;
}

interface DbResult {
  data: unknown;
  error: DbError | null;
  status?: number;
}

interface DbFilter extends PromiseLike<DbResult> {
  eq(column: string, value: unknown): DbFilter;
  select(columns: string): DbFilter;
}

/** Phần của thư viện Supabase mà file này dùng */
export interface DbClient {
  from(table: string): {
    select(columns: string): DbFilter;
    insert(row: Record<string, unknown>): DbFilter;
    update(row: Record<string, unknown>): DbFilter;
    delete(): DbFilter;
  };
  rpc(name: string): PromiseLike<DbResult>;
}

const TABLE = 'characters';
const COLUMNS = 'id,slot,name,save,revision,updated_at';

/** Đổi lỗi của Postgres và PostgREST ra loại lỗi game hiểu được */
export function readDbError(error: DbError, status = 0): CloudError {
  const code = error.code ?? '';
  if (code === '23505') {
    return new CloudError(/name/.test(error.message ?? '') ? 'trung_ten' : 'day_o');
  }
  if (code === '42501') {
    return new CloudError('khong_moi');
  }
  if (code === '23514') {
    return new CloudError(/save/.test(error.message ?? '') ? 'qua_lon' : 'khac');
  }
  // thiếu bảng, thiếu hàm: thầy chưa chạy file SQL
  if (code === '42P01' || code === '42883' || code === 'PGRST205' || code === 'PGRST202') {
    return new CloudError('chua_bat');
  }
  // không có mã là chưa tới được máy chủ; 401, 408, 429, 5xx thì lát nữa thử lại
  if (!code || status === 0 || status === 401 || status === 408 || status === 429 || status >= 500) {
    return new CloudError('mang');
  }
  return new CloudError('khac');
}

function readRow(raw: unknown): CloudChar | null {
  const r = raw as Record<string, unknown> | null;
  const slot = r?.slot;
  if (!r || typeof r.id !== 'string' || typeof r.revision !== 'number' || (slot !== 1 && slot !== 2 && slot !== 3)) {
    return null;
  }
  return {
    id: r.id,
    slot,
    name: String(r.name ?? ''),
    save: r.save,
    revision: r.revision,
    updatedAt: Date.parse(String(r.updated_at)) || 0,
  };
}

const rowsOf = (data: unknown): CloudChar[] => (Array.isArray(data) ? data : []).map(readRow).filter((r) => r !== null);

export function createSupabaseCharacters(getClient: () => Promise<DbClient>): CharacterPort {
  const ask = async (f: (db: DbClient) => PromiseLike<DbResult>): Promise<unknown> => {
    let res: DbResult;
    try {
      res = await f(await getClient());
    } catch {
      throw new CloudError('mang');
    }
    if (res.error) {
      throw readDbError(res.error, res.status);
    }
    return res.data;
  };
  return {
    invited: async () => (await ask((db) => db.rpc('is_tester'))) === true,
    list: async () => rowsOf(await ask((db) => db.from(TABLE).select(COLUMNS))),
    async create(slot, name, save) {
      const row = rowsOf(await ask((db) => db.from(TABLE).insert({ slot, name, save }).select(COLUMNS)))[0];
      if (!row) {
        throw new CloudError('khac');
      }
      return row;
    },
    async update(id, revision, save) {
      const data = await ask((db) => db.from(TABLE).update({ save }).eq('id', id).eq('revision', revision).select(COLUMNS));
      return rowsOf(data)[0] ?? null;
    },
    async remove(id) {
      await ask((db) => db.from(TABLE).delete().eq('id', id));
    },
    async removeAccount() {
      await ask((db) => db.rpc('delete_my_account'));
    },
  };
}
