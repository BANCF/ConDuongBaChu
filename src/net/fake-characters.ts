// CharacterPort giả cho bài kiểm khi dựng với VITE_GIA_LAP=1, "máy chủ" nằm trong localStorage. Không có trong bản phát hành.
import type { SlotId } from '../save/schema';
import { CloudError, type CharacterPort, type CloudChar } from './characters';

/** Bài kiểm sửa thẳng khóa này để giả làm máy khác, mất mạng, ngoài danh sách mời */
export const FAKE_CLOUD_KEY = 'lkk.gia-lap.mang';

interface FakeRow extends CloudChar {
  owner: string;
}

export interface FakeCloud {
  rows: FakeRow[];
  down?: boolean;
  noTable?: boolean;
  notInvited?: boolean;
  /** mili giây mỗi lần hỏi */
  delay?: number;
}

export function createFakeCharacters(storage: Pick<Storage, 'getItem' | 'setItem'>, owner = 'gia-1'): CharacterPort {
  const read = (): FakeCloud => ({ rows: [], ...JSON.parse(storage.getItem(FAKE_CLOUD_KEY) ?? '{}') });
  const write = (c: FakeCloud) => storage.setItem(FAKE_CLOUD_KEY, JSON.stringify(c));
  const reach = async (): Promise<FakeCloud> => {
    await new Promise((r) => setTimeout(r, read().delay ?? 20));
    const c = read();
    if (c.down) {
      throw new CloudError('mang');
    }
    if (c.noTable) {
      throw new CloudError('chua_bat');
    }
    return c;
  };
  const key = (n: string) => n.toLocaleLowerCase('vi');
  const out = ({ owner: _, ...row }: FakeRow): CloudChar => row;
  return {
    invited: async () => !(await reach()).notInvited,
    list: async () => (await reach()).rows.filter((r) => r.owner === owner).map(out),
    async create(slot: SlotId, name, save) {
      const c = await reach();
      if (c.notInvited) {
        throw new CloudError('khong_moi');
      }
      // máy chủ thật báo trùng đạo hiệu với mọi người chơi, không riêng của mình
      if (c.rows.some((r) => key(r.name) === key(name))) {
        throw new CloudError('trung_ten');
      }
      if (c.rows.some((r) => r.owner === owner && r.slot === slot)) {
        throw new CloudError('day_o');
      }
      const row: FakeRow = { owner, id: `${owner}-${slot}-${name}`, slot, name, save, revision: 1, updatedAt: Date.now() };
      write({ ...c, rows: [...c.rows, row] });
      return out(row);
    },
    async update(id, revision, save) {
      const c = await reach();
      const row = c.rows.find((r) => r.owner === owner && r.id === id && r.revision === revision);
      if (!row || c.notInvited) {
        return null;
      }
      Object.assign(row, { save, revision: revision + 1, updatedAt: Date.now() });
      write(c);
      return out(row);
    },
    async remove(id) {
      const c = await reach();
      write({ ...c, rows: c.rows.filter((r) => r.owner !== owner || r.id !== id) });
    },
    async removeAccount() {
      const c = await reach();
      write({ ...c, rows: c.rows.filter((r) => r.owner !== owner) });
    },
  };
}
