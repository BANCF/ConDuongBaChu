// CharacterPort giả cho bài kiểm hình khi dựng với VITE_GIA_LAP=1, "máy chủ" nằm trong localStorage. Không có trong bản phát hành.
import type { SlotId } from '../save/schema';
import { CloudError, type CharacterPort, type CloudChar } from './characters';

/** Bài kiểm sửa thẳng khóa này để giả làm máy khác, mất mạng, ngoài danh sách mời */
export const FAKE_CLOUD_KEY = 'lkk.gia-lap.mang';

interface FakeCloud {
  rows: CloudChar[];
  /** đạo hiệu của người khác */
  names?: string[];
  down?: boolean;
  noTable?: boolean;
  notInvited?: boolean;
  delay?: number;
}

export function createFakeCharacters(storage: Pick<Storage, 'getItem' | 'setItem'>): CharacterPort {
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
  return {
    invited: async () => !(await reach()).notInvited,
    list: async () => (await reach()).rows,
    async create(slot: SlotId, name, save) {
      const c = await reach();
      if (c.notInvited) {
        throw new CloudError('khong_moi');
      }
      if ([...c.rows.map((r) => r.name), ...(c.names ?? [])].some((n) => key(n) === key(name))) {
        throw new CloudError('trung_ten');
      }
      if (c.rows.some((r) => r.slot === slot)) {
        throw new CloudError('day_o');
      }
      const row: CloudChar = { id: `gia-${slot}-${name}`, slot, name, save, revision: 1, updatedAt: Date.now() };
      write({ ...c, rows: [...c.rows, row] });
      return row;
    },
    async update(id, revision, save) {
      const c = await reach();
      const row = c.rows.find((r) => r.id === id && r.revision === revision);
      if (!row || c.notInvited) {
        return null;
      }
      Object.assign(row, { save, revision: revision + 1, updatedAt: Date.now() });
      write(c);
      return row;
    },
    async remove(id) {
      const c = await reach();
      write({ ...c, rows: c.rows.filter((r) => r.id !== id) });
    },
  };
}
