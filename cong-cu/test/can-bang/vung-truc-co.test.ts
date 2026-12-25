// Đo khu Trúc Cơ của T35 (docs/42): người mới lên Trúc Cơ đánh có quá dễ hay quá khó so với lúc ở khu 2 không, và chúa vùng trụ được bao lâu.
import { afterAll, describe, expect, it } from 'vitest';
import { defaultProgress, setProgress } from '../../../src/core/progress';
import { CONTINENTS } from '../../../src/data/the-gioi/dai-luc';
import { fight } from '../danh-thu';

describe('khu Trúc Cơ (T35)', () => {
  afterAll(() => setProgress(defaultProgress()));

  // Bot đi thẳng nên có lúc kẹt sau vách đá; mỗi đại lục lấy vũ khí cày được nhiều hơn.
  it('người mới lên Trúc Cơ cày được 15 tới 90 con mỗi phút ở khu sau thành', () => {
    const rows: Record<string, unknown>[] = [];
    for (const c of CONTINENTS)
      for (const w of ['kiem', 'truong'] as const) {
        const old = fight(c.region, c.main[1], 1, 2, w, 60);
        const a = fight(c.region, c.far[0], 2, 1, w, 60);
        const b = fight(c.region, c.far[1], 2, 2, w, 60);
        rows.push({
          dai: c.region,
          w,
          khu2: +old.kills.toFixed(0),
          matKhu2: +old.lost.toFixed(2),
          khuA: +a.kills.toFixed(0),
          matA: +a.lost.toFixed(2),
          khuB: +b.kills.toFixed(0),
          matB: +b.lost.toFixed(2),
        });
      }
    console.table(rows);
    for (const c of CONTINENTS)
      for (const k of ['khuA', 'khuB']) {
        const best = Math.max(...rows.filter((r) => r.dai === c.region).map((r) => r[k] as number));
        expect(best, `${c.region} ${k}`).toBeGreaterThanOrEqual(15);
        expect(best, `${c.region} ${k}`).toBeLessThanOrEqual(90);
      }
  }, 240000);

  it('chúa vùng trụ được 15 giây tới 2 phút trước người Trúc Cơ Hậu kỳ, đứng yên 25 giây thì gục', () => {
    const rows: Record<string, unknown>[] = [];
    for (const c of CONTINENTS)
      for (const w of ['kiem', 'truong'] as const) {
        const r = fight(c.region, c.far[1], 2, 3, w, 170, true, false, true);
        const s = fight(c.region, c.far[1], 2, 3, w, 25, true, true);
        rows.push({ dai: c.region, w, giay: +r.t.toFixed(0), matMau: +r.total.toFixed(1), dungYen25s: +s.total.toFixed(1) });
      }
    console.table(rows);
    for (const r of rows) {
      expect(r.giay, JSON.stringify(r)).toBeGreaterThan(15);
      expect(r.giay, JSON.stringify(r)).toBeLessThan(120);
      expect(r.dungYen25s, `đứng yên trước chúa vùng thì phải gục ${JSON.stringify(r)}`).toBeGreaterThan(1);
    }
  }, 240000);
});
