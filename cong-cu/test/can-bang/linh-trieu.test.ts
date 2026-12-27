// Đo T96 (docs/102): khu Luyện Khí, Trúc Cơ sau khi linh triều dâng vẫn cày được ở bậc cao, chúa vùng cũ không thành quá dễ hay quá khó.
import { afterAll, describe, expect, it } from 'vitest';
import { defaultProgress, setProgress } from '../../../src/core/progress';
import type { RegionId } from '../../../src/types';
import { fight } from '../danh-thu';

const KHU: [RegionId, string, number][] = [
  ['tuyet', 'bt_nguyen', 1],
  ['truc', 'un_tu', 3],
  ['viem', 'hs_thanh', 2],
  ['dao', 'hc_long', 3],
];
const CHUA: [RegionId, string][] = [
  ['tuyet', 'bt_ho'],
  ['viem', 'hs_kinh'],
];

describe('linh triều (T96)', () => {
  afterAll(() => setProgress(defaultProgress()));

  for (const r of [3, 5, 8]) {
    it(`bậc ${r}: cày được 12 tới 90 con mỗi phút ở khu cũ`, () => {
      const rows = KHU.flatMap(([reg, id, st]) =>
        (['kiem', 'truong'] as const).map((w) => {
          const f = fight(reg, id, r, st, w, 30, false, false, true);
          return { id, w, con: +f.kills.toFixed(0), mat: +f.lost.toFixed(3) };
        }),
      );
      console.table(rows);
      for (const [, id] of KHU) {
        const best = Math.max(...rows.filter((q) => q.id === id).map((q) => q.con));
        expect(best, id).toBeGreaterThanOrEqual(12);
        expect(best, id).toBeLessThanOrEqual(90);
      }
    }, 240000);
  }

  it('chúa vùng Trúc Cơ gặp người bậc cao hơn: trụ 20 giây tới 4 phút 30 giây, đứng yên thì gục', () => {
    const rows = CHUA.flatMap(([reg, id]) =>
      [3, 5].map((r) => {
        const f = fight(reg, id, r, 4, 'kiem', 300, true);
        const s = fight(reg, id, r, 4, 'kiem', 25, true, true);
        return { id, r, giay: +f.t.toFixed(0), matMau: +f.total.toFixed(1), dungYen25s: +s.total.toFixed(1) };
      }),
    );
    console.table(rows);
    for (const q of rows) {
      expect(q.giay, JSON.stringify(q)).toBeGreaterThan(20);
      expect(q.giay, JSON.stringify(q)).toBeLessThan(270);
      expect(q.dungYen25s, JSON.stringify(q)).toBeGreaterThan(1);
    }
  }, 240000);
});
