// Đo sức của thần thông và vũ kỹ mới (T33, docs/39): mạnh lên theo phẩm nhưng không vượt khung. THU=1 thì in bảng.
import { describe, expect, it } from 'vitest';
import { seedSeals } from '../../../src/combat/seals';
import { equipArt } from '../../../src/core/cong-phap';
import { hurtHero } from '../../../src/core/damage';
import { dodgeRoll } from '../../../src/core/hero-actions';
import { keys } from '../../../src/core/input';
import { enterZone } from '../../../src/core/packs';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { game } from '../../../src/core/state';
import { ARTS } from '../../../src/data/cong-phap';
import { TU_VI_CAN } from '../../../src/data/linh-luc';
import { SKILLS } from '../../../src/data/skills';
import { POWERS } from '../../../src/data/than-thong';
import { castNow, castSlot } from '../../../src/skills';
import type { WeaponId } from '../../../src/types';
import { WEAPONS_ALL, damageDuring, dummies, open, release, run } from '../san';

const RING: [number, number][] = [
  [34, 0],
  [44, 16],
  [44, -16],
  [-34, 6],
];
const SEEDS = [1, 2, 3, 4];
const mean = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length;

/** Đánh cọc 24 giây trong thế giới: đánh thường liên tục, ra ba chiêu, thỉnh thoảng lướt và bị đánh */
function worldDamage(art: string | null, w: WeaponId, n: number, [realm, stage]: readonly [number, number] = [1, 4]) {
  setProgress(defaultProgress());
  prog.realm = realm;
  open({ wp: [w], path: ['linh', 'the'], root: ['phong'], org: 'tien' }, 'world', n);
  enterZone('bt_nguyen', null);
  dummies(RING);
  prog.stage = stage;
  if (art) {
    prog.arts.known[art] = { t: 1, x: 0 };
    equipArt(art, 'chu');
    // chỉ đo thần thông, bỏ phần cộng chỉ số
    Object.assign(game.p, { atk: 20, crit: 0.1, comboMul: 1, skillMul: 1, elMul: {}, pen: 0 });
  }
  Object.assign(game.p, { atk: 20, max: 200 });
  const d = damageDuring(() => {
    keys.KeyJ = 1;
    run(24, (i) => {
      const p = game.p;
      p.hp = p.max * 0.65;
      p.x = 340;
      p.y = 330;
      if (i % 90 == 0) castSlot((i / 90) % 3);
      if (i % 300 == 150) dodgeRoll();
      if (i % 300 == 299) {
        p.shieldHp = 0;
        p.invulnT = 0;
        hurtHero(10);
      }
    });
  });
  release();
  setProgress(defaultProgress());
  return d;
}

/** Sát thương một lần ra chiêu lên bốn cọc, chia cho giờ hồi */
function castPower(k: string, w: WeaponId) {
  return mean(
    SEEDS.map((n) => {
      open({ wp: [w], root: ['kim'], path: ['linh', 'the', 'hon'] }, 'train', n);
      dummies(RING);
      seedSeals(w, 3);
      return damageDuring(() => {
        castNow(k, game.foes[0]);
        run(3.5);
      });
    }),
  );
}

describe('thần thông', () => {
  it('cộng thêm 2% tới 45% sát thương, phẩm cao hơn thì trung bình mạnh hơn', () => {
    const gain: Record<string, number> = {};
    // người đo phải đủ tu vi luyện công pháp (T85): chưa đủ thì là đo cưỡng vận, không phải đo thần thông
    const tuVi = (g: number) => (TU_VI_CAN[g][0] > 1 ? TU_VI_CAN[g] : ([1, 4] as const));
    const nen: Record<string, number> = {};
    for (const id of Object.keys(POWERS)) {
      const tv = tuVi(ARTS[id].g);
      const base = (nen[tv.join('.')] ??= mean(SEEDS.slice(0, 3).map((n) => worldDamage(null, 'kiem', n, tv))));
      gain[id] = mean(SEEDS.slice(0, 3).map((n) => worldDamage(id, 'kiem', n, tv))) / base - 1;
    }
    if (process.env.THU)
      console.log(
        Object.entries(gain)
          .map(([id, v]) => `${ARTS[id].g} ${id.padEnd(12)} ${POWERS[id].when.padEnd(7)} ${(v * 100).toFixed(1)}%`)
          .sort()
          .join('\n'),
      );
    // không gây sát thương, hoặc chỉ chạy khi hạ quái (cọc không chết)
    const skip = ['dan_khi', 'thiet_cot', 'thanh_moc', 'u_minh', 'da_du'];
    const by = [0, 1, 2, 3, 4, 5, 6].map((g) =>
      mean(
        Object.keys(gain)
          .filter((id) => ARTS[id].g == g && !skip.includes(id))
          .map((id) => gain[id]),
      ),
    );
    for (const [id, v] of Object.entries(gain)) if (!skip.includes(id)) expect(v, id).toBeLessThan(0.45);
    expect(by[0]).toBeGreaterThan(0.02);
    expect(by[1]).toBeGreaterThan(by[0]);
    expect(by[2]).toBeGreaterThan(by[1]);
    expect(by[3]).toBeGreaterThan(by[1]);
    // Huyền cấp (T36): Hạ phẩm đã hơn Thượng phẩm Hoàng cấp, rồi mạnh dần theo phẩm
    expect(by[4]).toBeGreaterThan(by[2]);
    expect(by[5]).toBeGreaterThan(by[4]);
    expect(by[6]).toBeGreaterThan(by[5]);
  });
});

describe('vũ kỹ từ sách', () => {
  it('sát thương mỗi giây hồi: Trung phẩm ngang chiêu nối sẵn có, Thượng phẩm hơn vừa phải', () => {
    const rows: string[] = [];
    const bad: string[] = [];
    for (const w of WEAPONS_ALL) {
      const rate = (k: string) => castPower(k, w) / SKILLS[k].cd;
      const old = ['linh', 'the', 'hon'].map((q) => rate(`${w}_${q}`));
      const best = Math.max(...old);
      const mid = mean(old);
      rows.push(`${w}: cũ ${old.map((v) => v.toFixed(1)).join(' ')} (tb ${mid.toFixed(1)})`);
      for (const k of Object.keys(SKILLS).filter(
        (q) => SKILLS[q].g !== undefined && (q.startsWith(w + '_') || (w == 'kiem' && q.startsWith('chung_'))),
      )) {
        const r = rate(k);
        rows.push(`   ${k} phẩm ${SKILLS[k].g}: ${r.toFixed(1)}`);
        if (k.startsWith('chung_')) continue;
        // Huyền cấp phải hơn hẳn mức trung bình của ba chiêu nối, nhưng không quá xa chiêu mạnh nhất
        if (SKILLS[k].g! >= 4) {
          if (r < mid * 1.2 || r > best * 1.6)
            bad.push(`${k} ${r.toFixed(1)} (tb ${mid.toFixed(1)}, cao nhất ${best.toFixed(1)})`);
          continue;
        }
        if (r < mid * 0.8 || r > best * (SKILLS[k].g == 2 ? 1.6 : 1.35))
          bad.push(`${k} ${r.toFixed(1)} (tb ${mid.toFixed(1)}, cao nhất ${best.toFixed(1)})`);
      }
    }
    if (process.env.THU) console.log(rows.join('\n'));
    expect(bad).toEqual([]);
  });
});
