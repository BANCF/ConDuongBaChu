// Bài đo cân bằng 60 vũ kỹ mới và 16 công pháp mới (T91, docs/97): chiêu cùng bậc g lệch dưới 12%, cùng vũ khí g cao hơn 6..12%/bậc; công pháp vào khung phần trăm theo cấp.
import { describe, expect, it } from 'vitest';
import { seedSeals } from '../../../src/combat/seals';
import { equipArt } from '../../../src/core/cong-phap';
import { hurtHero } from '../../../src/core/damage';
import { spawnFoe } from '../../../src/core/foes';
import { dodgeRoll } from '../../../src/core/hero-actions';
import { keys } from '../../../src/core/input';
import { enterZone } from '../../../src/core/packs';
import { capOf } from '../../../src/core/pham-cap';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { isCommon, refreshHeroStats } from '../../../src/core/rules';
import { game } from '../../../src/core/state';
import { ARTS } from '../../../src/data/cong-phap';
import { TAN_ARTS_B } from '../../../src/data/cong-phap-tan-b';
import { TU_VI_CAN } from '../../../src/data/linh-luc';
import { SKILLS_TAN } from '../../../src/data/skills-tan';
import { POWERS } from '../../../src/data/than-thong';
import { castNow, castSlot } from '../../../src/skills';
import type { WeaponId } from '../../../src/types';
import { WEAPONS_ALL, damageDuring, dummies, open, release, run } from '../san';

const IDS = Object.keys(SKILLS_TAN);
const RING: [number, number][] = [
  [36, 0],
  [48, 16],
  [48, -16],
  [-36, 6],
];
const SEEDS = [1, 2, 3, 4];
const mean = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length;
const weaponOf = (k: string): WeaponId => (isCommon(k) ? 'kiem' : (k.split('_')[0] as WeaponId));

/** Sát thương trung bình một lần tung chiêu lên bốn cọc gỗ */
function castPower(k: string): number {
  const w = weaponOf(k);
  return mean(
    SEEDS.map((n) => {
      open({ wp: [w], root: ['kim'], path: ['linh', 'the', 'hon'] }, 'train', n);
      dummies(RING);
      seedSeals(w, 3);
      return damageDuring(() => {
        castNow(k, game.foes[0]);
        run(5.5);
      });
    }),
  );
}

describe('cân bằng 60 vũ kỹ mới (T91)', () => {
  it('chiêu cùng bậc g ngang nhau (lệch dưới 12%), cùng vũ khí thì g cao hơn mạnh hơn 6 tới 12% mỗi bậc', () => {
    const dmg: Record<string, number> = {};
    for (const k of IDS) {
      dmg[k] = castPower(k);
    }

    const byG = new Map<number, string[]>();
    for (const k of IDS) {
      const g = SKILLS_TAN[k].g!;
      const arr = byG.get(g) ?? [];
      arr.push(k);
      byG.set(g, arr);
    }

    const badG: string[] = [];
    for (const [g, list] of [...byG.entries()].sort((a, b) => a[0] - b[0])) {
      const avg = mean(list.map((k) => dmg[k]));
      for (const k of list) {
        const diff = Math.abs(dmg[k] - avg) / avg;
        if (diff >= 0.12) {
          badG.push(`g=${g} ${k}: ${dmg[k].toFixed(1)} vs tb ${avg.toFixed(1)} (${(diff * 100).toFixed(1)}%)`);
        }
      }
    }

    const badStep: string[] = [];
    for (const w of WEAPONS_ALL) {
      const own = IDS.filter((k) => k.startsWith(w + '_')).sort((a, b) => SKILLS_TAN[a].g! - SKILLS_TAN[b].g!);
      for (let i = 0; i < own.length - 1; i++) {
        const lo = own[i];
        const hi = own[i + 1];
        const dg = SKILLS_TAN[hi].g! - SKILLS_TAN[lo].g!;
        const step = (dmg[hi] / dmg[lo]) ** (1 / dg) - 1;
        if (step < 0.06 || step > 0.12) {
          badStep.push(
            `${w} ${lo}(g${SKILLS_TAN[lo].g})=${dmg[lo].toFixed(1)} -> ${hi}(g${SKILLS_TAN[hi].g})=${dmg[hi].toFixed(1)}: ${(step * 100).toFixed(2)}%/bậc`,
          );
        }
      }
    }

    if (badG.length || badStep.length) {
      console.log(
        IDS.map(
          (k) => `${String(SKILLS_TAN[k].g).padStart(2)} ${k.padEnd(14)} luc=${SKILLS_TAN[k].luc ?? 1} dmg=${dmg[k].toFixed(1)}`,
        ).join('\n'),
      );
    }
    expect(badG, 'chiêu cùng g lệch dưới 12%').toEqual([]);
    expect(badStep, 'cùng vũ khí g cao hơn g thấp 6..12% mỗi bậc').toEqual([]);
  });
});

function artWorldDamage(art: string | null, g: number, n: number, withKill: boolean): number {
  setProgress(defaultProgress());
  open({ wp: ['kiem'], path: ['linh', 'the'], root: ['phong'], org: 'tien' }, 'world', n);
  enterZone('bt_nguyen', null);
  dummies(RING);
  [prog.realm, prog.stage] = TU_VI_CAN[g];
  refreshHeroStats(true);
  if (art) {
    prog.arts.known[art] = { t: 1, x: 0 };
    equipArt(art, 'chu');
  }
  Object.assign(game.p, { atk: 20, crit: 0.12, comboMul: 1, skillMul: 1, elMul: {}, pen: 0, max: 200 });
  const d = damageDuring(() => {
    keys.KeyJ = 1;
    run(24, (i) => {
      const p = game.p;
      p.hp = p.max * 0.65;
      p.mp = p.mpMax;
      p.x = 340;
      p.y = 330;
      if (i % 90 == 0) castSlot((i / 90) % 3);
      if (i % 300 == 150) dodgeRoll();
      if (i % 300 == 299) {
        p.shieldHp = 0;
        p.invulnT = 0;
        hurtHero(10);
      }
      if (withKill && i % 240 == 60) {
        const e = spawnFoe('da', p.x + 28, p.y, undefined, [1, 4]);
        e.born = 0;
        e.hp = 1;
      }
    });
  });
  release();
  setProgress(defaultProgress());
  return d;
}

describe('cân bằng 16 công pháp mới đợt 2 và 2 quyển chỉnh Phần 0 (T91)', () => {
  it('tieu_loi_soc_kinh và chu_diem_liet_kinh vào khung 12..28%, 16 công pháp mới vào đúng khung Địa 12..28%, Thiên 16..32%, Linh 20..36%', () => {
    const KHUNG: Record<number, [number, number]> = {
      2: [0.12, 0.28],
      3: [0.16, 0.32],
      4: [0.2, 0.36],
    };
    const baseCache = new Map<string, number>();
    const getBase = (g: number, withKill: boolean) => {
      const key = `${g}_${withKill ? 1 : 0}`;
      let v = baseCache.get(key);
      if (v === undefined) {
        v = mean([1, 2, 3].map((n) => artWorldDamage(null, g, n, withKill)));
        baseCache.set(key, v);
      }
      return v;
    };

    const bad: string[] = [];
    const rows: string[] = [];
    const checkList: [string, number, number][] = [
      ['tieu_loi_soc_kinh', 0.12, 0.28],
      ['chu_diem_liet_kinh', 0.12, 0.28],
      ...Object.keys(TAN_ARTS_B).map((id): [string, number, number] => {
        const [lo, hi] = KHUNG[capOf(TAN_ARTS_B[id].g)];
        return [id, lo, hi];
      }),
    ];

    for (const [id, lo, hi] of checkList) {
      const g = ARTS[id].g;
      const withKill = POWERS[id].when == 'ha';
      const base = getBase(g, withKill);
      const gain = mean([1, 2, 3].map((n) => artWorldDamage(id, g, n, withKill))) / base - 1;
      rows.push(
        `${id.padEnd(22)} g=${String(g).padStart(2)} ${POWERS[id].when.padEnd(7)} ${(gain * 100).toFixed(1)}% [${lo * 100}..${hi * 100}%]`,
      );
      if (gain < lo || gain > hi) {
        bad.push(`${id}: ${(gain * 100).toFixed(1)}% ngoài khung ${lo * 100}..${hi * 100}%`);
      }
    }
    if (bad.length) {
      console.log(rows.join('\n'));
    }
    expect(bad).toEqual([]);
  });
});
