// Bài đo cân bằng bộ binh khí riêng (T111, docs/117): tự đo mọi dạng trong BO_RIENG.
// Lĩnh ngộ: từng ô 85..115% loại gốc, tổng 5 ô 93..107%. Vũ kỹ sách g 6, 10, 14, 18: lệch < 12% trung bình cùng bậc. Thần thông g 10: 16..26%, g 17: 24..36%.
import { describe, expect, it } from 'vitest';
import { seedSeals } from '../../../src/combat/seals';
import { meCua } from '../../../src/core/bo-binh';
import { equipArt } from '../../../src/core/cong-phap';
import { hurtHero } from '../../../src/core/damage';
import { dodgeRoll } from '../../../src/core/hero-actions';
import { keys } from '../../../src/core/input';
import { enterZone } from '../../../src/core/packs';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { isCommon, refreshHeroStats } from '../../../src/core/rules';
import { game } from '../../../src/core/state';
import { BO_PRE, BO_RIENG } from '../../../src/data/bo-binh';
import { ARTS } from '../../../src/data/cong-phap';
import { TU_VI_CAN } from '../../../src/data/linh-luc';
import { SKILLS } from '../../../src/data/skills';
import { SKILLS_CAO } from '../../../src/data/skills-cao';
import { SKILLS_TAN } from '../../../src/data/skills-tan';
import { GEAR } from '../../../src/data/trang-bi';
import { castNow, castSlot } from '../../../src/skills';
import type { BoId, DangId, WeaponId } from '../../../src/types';
import { damageDuring, dummies, open, release, run } from '../san';

const BO = Object.keys(BO_RIENG) as DangId[];
const RING: [number, number][] = [
  [36, 0],
  [48, 16],
  [48, -16],
  [-36, 6],
];
const SEEDS = [1, 2, 3, 4];
const mean = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length;
const mon = (d: DangId) => Object.keys(GEAR).find((b) => GEAR[b].dang === d && GEAR[b].cap === 0)!;
const weaponOfRef = (k: string): WeaponId => (isCommon(k) ? 'kiem' : (k.split('_')[0] as WeaponId));

/** Sát thương trung bình một lần tung chiêu lên 4 cọc gỗ (4 hạt giống, xếp sẵn 3 ấn, trạng thái KHÔNG khéo) */
function castPowerBo(k: string, bo: BoId): number {
  const w = meCua(bo);
  const laDang = bo !== w;
  return mean(
    SEEDS.map((n) => {
      setProgress(defaultProgress());
      open({ wp: [w], root: ['kim'], path: ['linh', 'the', 'hon'] }, 'train', n);
      if (laDang) {
        prog.gear.eq.wp = { b: mon(bo as DangId), g: 0, r: 0, af: [] } as never;
      }
      dummies(RING);
      seedSeals(bo, 3);
      return damageDuring(() => {
        castNow(k, game.foes[0]);
        run(5.5);
      });
    }),
  );
}

/** Sát thương trung bình của vũ kỹ tham chiếu (SKILLS_TAN / SKILLS_CAO) */
function castPowerRef(k: string): number {
  return castPowerBo(k, weaponOfRef(k));
}

/** Sát thương 24 giây ngoài thế giới khi cầm đúng dạng d, có hoặc không vận công pháp art */
function artWorldDamageBo(d: DangId, art: string | null, g: number, n: number): number {
  const w = meCua(d);
  setProgress(defaultProgress());
  open({ wp: [w], path: ['linh', 'the', 'hon'], root: ['phong'], org: 'tien' }, 'world', n);
  enterZone('bt_nguyen', null);
  dummies(RING);
  [prog.realm, prog.stage] = TU_VI_CAN[g];
  prog.gear.eq.wp = { b: mon(d), g: 0, r: 0, af: [] } as never;
  prog.mastery[d] = 900;
  prog.mastery[w] = 900;
  refreshHeroStats(true);
  if (art) {
    prog.arts.known[art] = { t: 1, x: 0 };
    equipArt(art, 'chu');
  }
  // Chỉ đo thần thông, chuẩn hóa chỉ số nhân vật giống can-bang/vu-ky-tan.test.ts
  Object.assign(game.p, { atk: 20, crit: 0.12, comboMul: 1, skillMul: 1, elMul: {}, pen: 0, max: 200 });
  seedSeals(d, 3);
  const dmg = damageDuring(() => {
    keys.KeyJ = 1;
    run(24, (i) => {
      const p = game.p;
      p.hp = p.max * 0.65;
      p.mp = p.mpMax;
      p.x = 340;
      p.y = 330;
      if (i % 90 === 0) {
        castSlot((i / 90) % 3);
      }
      if (i % 300 === 150) {
        dodgeRoll();
      }
      if (i % 300 === 299) {
        p.shieldHp = 0;
        p.invulnT = 0;
        hurtHero(10);
      }
    });
  });
  release();
  setProgress(defaultProgress());
  return dmg;
}

describe('cân bằng bộ binh khí riêng (T111)', () => {
  it('chiêu lĩnh ngộ từng ô 85..115% và tổng 5 ô 93..107% so với vũ khí gốc', () => {
    const gocCache = new Map<WeaponId, Record<string, number>>();
    const layGoc = (w: WeaponId) => {
      let m = gocCache.get(w);
      if (!m) {
        m = {};
        for (const q of ['k', 'linh', 'the', 'hon', 'h']) {
          m[q] = castPowerBo(`${w}_${q}`, w);
        }
        gocCache.set(w, m);
      }
      return m;
    };

    const bad: string[] = [];
    const rows: string[] = [];
    for (const d of BO) {
      const pre = BO_PRE[d];
      const w = meCua(d);
      const goc = layGoc(w);
      let sumBo = 0;
      let sumGoc = 0;
      for (const q of ['k', 'linh', 'the', 'hon', 'h']) {
        const v = castPowerBo(`${pre}_${q}`, d);
        const r = v / goc[q];
        sumBo += v;
        sumGoc += goc[q];
        rows.push(
          `${d.padEnd(10)} ${q.padEnd(4)} ${v.toFixed(1).padStart(7)} vs ${w}_${q} ${goc[q].toFixed(1).padStart(7)} (${(r * 100).toFixed(1)}%)`,
        );
        if (r < 0.85 || r > 1.15) {
          bad.push(`${pre}_${q}: ${(r * 100).toFixed(1)}% ngoài khung 85..115%`);
        }
      }
      const tot = sumBo / sumGoc;
      rows.push(
        `${d.padEnd(10)} TONG ${sumBo.toFixed(1).padStart(7)} vs ${w.padEnd(6)} ${sumGoc.toFixed(1).padStart(7)} (${(tot * 100).toFixed(1)}%)`,
      );
      if (tot < 0.93 || tot > 1.07) {
        bad.push(`${d} tổng 5 ô: ${(tot * 100).toFixed(1)}% ngoài khung 93..107%`);
      }
    }
    if (bad.length || process.env.THU) {
      console.log(rows.join('\n'));
    }
    expect(bad).toEqual([]);
  });

  it('vũ kỹ sách g 6, 10, 14, 18 lệch dưới 12% so với trung bình cùng bậc của SKILLS_TAN và SKILLS_CAO', () => {
    const ALL_REF = { ...SKILLS_TAN, ...SKILLS_CAO };
    const refAvg = new Map<number, { dmg: number; cd: number; mp: number }>();
    for (const g of [6, 10, 14, 18]) {
      const list = Object.keys(ALL_REF).filter((k) => ALL_REF[k].g === g);
      refAvg.set(g, {
        dmg: mean(list.map((k) => castPowerRef(k))),
        cd: mean(list.map((k) => ALL_REF[k].cd)),
        mp: mean(list.map((k) => ALL_REF[k].mp)),
      });
    }

    const bad: string[] = [];
    const rows: string[] = [];
    for (const d of BO) {
      const pre = BO_PRE[d];
      const sach = Object.keys(SKILLS)
        .filter((k) => k.startsWith(pre + '_') && SKILLS[k].g !== undefined)
        .sort((a, b) => SKILLS[a].g! - SKILLS[b].g!);
      for (const k of sach) {
        const g = SKILLS[k].g!;
        const ref = refAvg.get(g)!;
        const v = castPowerBo(k, d);
        const diff = Math.abs(v - ref.dmg) / ref.dmg;
        rows.push(
          `g=${String(g).padStart(2)} ${k.padEnd(16)} dmg=${v.toFixed(1)} vs tb=${ref.dmg.toFixed(1)} (${((v / ref.dmg - 1) * 100).toFixed(1)}%) cd=${SKILLS[k].cd}/${ref.cd.toFixed(1)} mp=${SKILLS[k].mp}/${ref.mp.toFixed(0)}`,
        );
        if (diff >= 0.12) {
          bad.push(`${k}(g${g}): ${v.toFixed(1)} vs tb ${ref.dmg.toFixed(1)} (lệch ${(diff * 100).toFixed(1)}%)`);
        }
        if (Math.abs(SKILLS[k].cd - ref.cd) / ref.cd > 0.15) {
          bad.push(`${k}(g${g}): cd ${SKILLS[k].cd} lệch tb ${ref.cd.toFixed(1)}`);
        }
        if (Math.abs(SKILLS[k].mp - ref.mp) / ref.mp > 0.15) {
          bad.push(`${k}(g${g}): mp ${SKILLS[k].mp} lệch tb ${ref.mp.toFixed(0)}`);
        }
      }
    }
    if (bad.length || process.env.THU) {
      console.log(rows.join('\n'));
    }
    expect(bad).toEqual([]);
  });

  it('thần thông g 10 đạt 16..26% và g 17 đạt 24..36%', () => {
    const bad: string[] = [];
    const rows: string[] = [];
    for (const d of BO) {
      const phap = Object.keys(ARTS)
        .filter((id) => ARTS[id].bo === d)
        .sort((a, b) => ARTS[a].g - ARTS[b].g);
      for (const id of phap) {
        const g = ARTS[id].g;
        const [lo, hi] = g === 10 ? [0.16, 0.26] : [0.24, 0.36];
        const base = mean([1, 2, 3].map((n) => artWorldDamageBo(d, null, g, n)));
        const withArt = mean([1, 2, 3].map((n) => artWorldDamageBo(d, id, g, n)));
        const gain = withArt / base - 1;
        rows.push(`${id.padEnd(22)} g=${g} gain=${(gain * 100).toFixed(1)}% [${lo * 100}..${hi * 100}%]`);
        if (gain < lo || gain > hi) {
          bad.push(`${id}(g${g}): ${(gain * 100).toFixed(1)}% ngoài khung ${lo * 100}..${hi * 100}%`);
        }
      }
    }
    if (bad.length || process.env.THU) {
      console.log(rows.join('\n'));
    }
    expect(bad).toEqual([]);
  });
});
