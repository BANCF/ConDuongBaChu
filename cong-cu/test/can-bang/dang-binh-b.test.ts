// Bài kiểm cân bằng T87 Đợt B: sát thương đòn thường mỗi giây của 8 dạng Đợt B trên 4 cọc nằm trong 95 tới 106% loại mẹ qua 4 hạt giống.
import { afterAll, describe, expect, it } from 'vitest';
import { heroAttack } from '../../../src/combat/attack';
import { defaultProgress, setProgress } from '../../../src/core/progress';
import { game } from '../../../src/core/state';
import { addGear, equipGear } from '../../../src/core/trang-bi';
import { DANG_BINH, DANG_IDS_B, type DangIdB } from '../../../src/data/dang-binh';
import type { WeaponId } from '../../../src/types';
import { damageDuring, dummies, open, run } from '../san';

const SEEDS = [11, 29, 53, 87] as const;
const DURATION = 18;

const COC_CAN: [number, number][] = [
  [24, 0],
  [28, 8],
  [28, -8],
  [32, 0],
];
const COC_XA: [number, number][] = [
  [68, 0],
  [84, 10],
  [84, -10],
  [100, 0],
];

function doDps(w: WeaponId, dang: DangIdB | null, seedVal: number): number {
  setProgress(defaultProgress());
  open({ reg: 'tuyet', org: 'tien', path: ['linh'], root: ['tho'], wp: [w] }, 'train', seedVal);
  const b = dang ? `${dang}_hoang` : `${w}_dau`;
  addGear({ b, g: 0, r: 0, af: [] });
  equipGear(0);
  dummies(w === 'cung' || w === 'truong' ? COC_XA : COC_CAN);
  Object.assign(game.p, { aim: 0, hp: game.p.max, mp: game.p.mpMax });
  const dmg = damageDuring(() => {
    run(DURATION, () => {
      game.p.x = 340;
      game.p.y = 330;
      game.p.aim = 0;
      heroAttack();
    });
  });
  return dmg / DURATION;
}

describe('cân bằng 8 dạng binh khí Đợt B so với loại mẹ (95% tới 106%)', () => {
  afterAll(() => setProgress(defaultProgress()));

  it('mọi dạng Đợt B có sát thương đòn thường mỗi giây trên 4 cọc nằm trong 95 tới 106% loại mẹ qua 4 hạt giống', () => {
    const bang: Record<string, { 'mẹ/s': number; 'dạng/s': number; 'tỉ lệ %': number }> = {};
    const ratios: [DangIdB, WeaponId, number][] = [];
    for (const dang of DANG_IDS_B) {
      const me = DANG_BINH[dang].me;
      let sumMe = 0;
      let sumDang = 0;
      for (const s of SEEDS) {
        sumMe += doDps(me, null, s);
        sumDang += doDps(me, dang, s);
      }
      const dpsMe = sumMe / SEEDS.length;
      const dpsDang = sumDang / SEEDS.length;
      const ratio = (dpsDang / dpsMe) * 100;
      ratios.push([dang, me, ratio]);
      bang[DANG_BINH[dang].n] = {
        'mẹ/s': Math.round(dpsMe * 10) / 10,
        'dạng/s': Math.round(dpsDang * 10) / 10,
        'tỉ lệ %': Math.round(ratio * 10) / 10,
      };
    }
    console.table(bang);
    for (const [dang, me, ratio] of ratios) {
      expect(ratio, `${dang} so với ${me}`).toBeGreaterThanOrEqual(95);
      expect(ratio, `${dang} so với ${me}`).toBeLessThanOrEqual(106);
    }
  }, 55_000);
});
