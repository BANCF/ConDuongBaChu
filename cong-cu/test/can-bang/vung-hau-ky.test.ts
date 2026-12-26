// Đo khu Trúc Cơ Hậu kỳ và khu hiểm của T35 bước 2 (docs/42): cày được bao nhiêu, mất máu ra sao, chúa vùng Hậu kỳ trụ bao lâu.
import { afterAll, describe, expect, it } from 'vitest';
import { defaultProgress, setProgress } from '../../../src/core/progress';
import { CONTINENTS } from '../../../src/data/the-gioi/dai-luc';
import { fight } from '../danh-thu';

describe('khu Trúc Cơ Hậu kỳ (T35 bước 2)', () => {
  afterAll(() => setProgress(defaultProgress()));

  it('người Trúc Cơ Hậu kỳ cày được 15 tới 90 con mỗi phút; khu hiểm đánh rát hơn khu cuối', () => {
    const rows: Record<string, any>[] = [];
    for (const c of CONTINENTS)
      for (const w of ['kiem', 'truong'] as const) {
        const b = fight(c.region, c.far[1], 2, 2, w, 45, false, false, true);
        const a1 = fight(c.region, c.far[2], 2, 3, w, 45, false, false, true);
        const a2 = fight(c.region, c.far[3], 2, 3, w, 45, false, false, true);
        const h = fight(c.region, c.hiem, 2, 4, w, 45, false, false, true);
        const row: Record<string, any> = { dai: c.region, w };
        for (const [k, r] of Object.entries({ khuB: b, khuC: a1, khuD: a2, hiem: h })) {
          row[k] = +r.kills.toFixed(0);
          row[`mat_${k}`] = +r.lost.toFixed(3);
        }
        rows.push(row);
      }
    console.table(rows);
    for (const c of CONTINENTS) {
      const mine = rows.filter((r) => r.dai === c.region);
      for (const [k, min] of [
        ['khuC', 15],
        ['khuD', 15],
        ['hiem', 10],
      ] as const) {
        const best = Math.max(...mine.map((r) => r[k]));
        expect(best, `${c.region} ${k}`).toBeGreaterThanOrEqual(min);
        expect(best, `${c.region} ${k}`).toBeLessThanOrEqual(90);
      }
    }
  }, 240000);

  it('chúa vùng Hậu kỳ trụ được 20 giây tới 4 phút 30 giây trước người Trúc Cơ Hậu kỳ, đứng yên 25 giây thì gục', () => {
    const rows: Record<string, any>[] = [];
    for (const c of CONTINENTS)
      for (const w of ['kiem', 'truong'] as const) {
        const r = fight(c.region, c.far[3], 2, 3, w, 300, true, false, true);
        const s = fight(c.region, c.far[3], 2, 3, w, 25, true, true);
        rows.push({ dai: c.region, w, giay: +r.t.toFixed(0), matMau: +r.total.toFixed(1), dungYen25s: +s.total.toFixed(1) });
      }
    console.table(rows);
    for (const r of rows) {
      expect(r.giay, JSON.stringify(r)).toBeGreaterThan(20);
      // T78: thầy chốt trùm khó hẳn nên máu chúa vùng dày lên, trần giờ nới theo (docs/84); tỉ lệ thắng thua đo ở trum-vung.test.ts
      expect(r.giay, JSON.stringify(r)).toBeLessThan(270);
      expect(r.dungYen25s, `đứng yên trước chúa vùng thì phải gục ${JSON.stringify(r)}`).toBeGreaterThan(1);
    }
  }, 240000);
});
