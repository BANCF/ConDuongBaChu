// Đo sức của vũ khí bản mệnh (T10, docs/43): thêm được bao nhiêu sát thương ở Tam, Lục, Cửu trọng, một quái và bốn quái.
import { afterAll, describe, expect, it } from 'vitest';
import { keys } from '../../../src/core/input';
import { enterZone } from '../../../src/core/packs';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { game } from '../../../src/core/state';
import { gearChanged } from '../../../src/core/trang-bi';
import { BM } from '../../../src/data/ban-menh';
import { castSlot } from '../../../src/skills';
import type { WeaponId } from '../../../src/types';
import { WEAPONS_ALL, damageDuring, dummies, open, release, run } from '../san';

const SEEDS = [1, 2, 3, 4];
const mean = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length;

/** Đánh cọc 30 giây ở Trúc Cơ, vũ khí Thượng phẩm; lv là trọng linh tính, 0 là món thường */
function total(w: WeaponId, lv: number, at: [number, number][], n: number) {
  setProgress(defaultProgress());
  prog.realm = 2;
  prog.stage = 2;
  open({ wp: [w], path: ['linh', 'the'], root: ['hoa'], org: 'tien' }, 'world', n);
  enterZone('bt_nguyen', null);
  prog.gear.eq.wp = { b: `${w}_dau`, g: 2, r: 0, af: [], ...(lv ? { bm: BM.need[lv - 1] } : {}) };
  gearChanged();
  dummies(at);
  const d = damageDuring(() => {
    keys.KeyJ = 1;
    run(30, (i) => {
      const p = game.p;
      p.hp = p.max;
      p.x = 340;
      p.y = 330;
      if (i % 90 == 0) castSlot((i / 90) % 3);
    });
  });
  release();
  return d;
}

describe('vũ khí bản mệnh', () => {
  afterAll(() => setProgress(defaultProgress()));

  it('Tam trọng thêm 3% tới 12% sát thương, Cửu trọng không quá 18%, trọng cao luôn hơn trọng thấp', () => {
    const rows = WEAPONS_ALL.map((w) => {
      const row: Record<string, string | number> = { w };
      for (const [name, at] of [
        ['mot', [[34, 0]]],
        [
          'bon',
          [
            [34, 0],
            [44, 16],
            [44, -16],
            [-34, 6],
          ],
        ],
      ] as [string, [number, number][]][]) {
        const base = mean(SEEDS.map((n) => total(w, 0, at, n)));
        for (const lv of [3, 6, 9]) row[name + lv] = +((mean(SEEDS.map((n) => total(w, lv, at, n))) / base - 1) * 100).toFixed(1);
      }
      return row;
    });
    console.table(rows);
    for (const k of ['mot', 'bon']) {
      const by = [3, 6, 9].map((lv) => mean(rows.map((r) => r[k + lv] as number)));
      expect(by[1]).toBeGreaterThan(by[0]);
      expect(by[2]).toBeGreaterThan(by[1]);
      expect(by[0], k).toBeGreaterThan(3);
      expect(by[0], k).toBeLessThan(12);
      expect(by[2], k).toBeLessThan(18);
    }
  }, 240000);
});
