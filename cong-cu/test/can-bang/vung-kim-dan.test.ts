// Đo Hiểm Địa Tứ Lục của T35 bước 3 (docs/42): người Kim Đan cày được bao nhiêu, mất máu ra sao, chúa vùng trụ bao lâu.
import { afterAll, describe, expect, it } from 'vitest';
import { defaultProgress, setProgress } from '../../../src/core/progress';
import { MIDDLE } from '../../../src/data/the-gioi/dai-luc';
import type { RegionId } from '../../../src/types';
import { fight } from '../danh-thu';

/** khu, tiểu cảnh giới người vào */
const KHU = [
  [MIDDLE.far[0], 1],
  [MIDDLE.far[1], 2],
  [MIDDLE.far[2], 3],
  [MIDDLE.hiem, 4],
] as const;
const REG: RegionId = 'tuyet';

describe('Hiểm Địa Tứ Lục (T35 bước 3)', () => {
  afterAll(() => setProgress(defaultProgress()));

  it('người Kim Đan cày được 15 tới 90 con mỗi phút, khu hiểm 10 trở lên', () => {
    const rows = KHU.flatMap(([id, st]) =>
      (['kiem', 'truong'] as const).map((w) => {
        const r = fight(REG, id, 3, st, w, 45, false, false, true);
        return { id, w, con: +r.kills.toFixed(0), mat: +r.lost.toFixed(3) };
      }),
    );
    console.table(rows);
    for (const [id] of KHU) {
      const best = Math.max(...rows.filter((r) => r.id === id).map((r) => r.con));
      expect(best, id).toBeGreaterThanOrEqual(id === MIDDLE.hiem ? 10 : 15);
      expect(best, id).toBeLessThanOrEqual(90);
    }
  }, 240000);

  it('chúa vùng trụ được 20 giây tới 4 phút 30 giây trước người cùng cảnh giới, đứng yên 25 giây thì gục', () => {
    const rows = KHU.flatMap(([id, st]) =>
      (['kiem', 'truong'] as const).map((w) => {
        const r = fight(REG, id, 3, st, w, 300, true);
        const s = fight(REG, id, 3, st, w, 25, true, true);
        return { id, w, giay: +r.t.toFixed(0), matMau: +r.total.toFixed(1), dungYen25s: +s.total.toFixed(1) };
      }),
    );
    console.table(rows);
    for (const r of rows) {
      expect(r.giay, JSON.stringify(r)).toBeGreaterThan(20);
      // T78: thầy chốt trùm khó hẳn nên máu chúa vùng dày lên, trần giờ nới theo (docs/84); tỉ lệ thắng thua đo ở trum-vung.test.ts
      expect(r.giay, JSON.stringify(r)).toBeLessThan(270);
      expect(r.dungYen25s, `đứng yên trước chúa vùng thì phải gục ${JSON.stringify(r)}`).toBeGreaterThan(1);
    }
  }, 240000);
});
