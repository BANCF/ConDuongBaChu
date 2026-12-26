// Đo kỳ trân của Vòng quay (T56 đợt 3, docs/85): lúc cày đồng ở đúng cảnh giới của món, nội tại hai nhịp thêm được bao nhiêu sát thương so với món cùng cấp, cùng ô.
import { afterAll, describe, expect, it } from 'vitest';
import { hurtHero } from '../../../src/core/damage';
import { spawnFoe } from '../../../src/core/foes';
import { dodgeRoll } from '../../../src/core/hero-actions';
import { keys } from '../../../src/core/input';
import { onKillPassive } from '../../../src/core/noi-tai';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { refreshHeroStats, skillSlots } from '../../../src/core/rules';
import { game } from '../../../src/core/state';
import { GEAR_KY } from '../../../src/data/ky-tran';
import { CAP } from '../../../src/data/pham-cap';
import { GEAR, PASSIVES } from '../../../src/data/trang-bi';
import { castSlot } from '../../../src/skills';
import type { WeaponId } from '../../../src/types';
import { damageDuring, open, release, run } from '../san';

const GIAY = 40;
const goc = { x: 1130, y: 520 };

/** Sát thương mỗi giây khi mang đúng một món. Cứ 2 giây ngã một con, 3 giây lướt một lần, 4 giây ăn một đòn. */
function cay(b: string, bat: boolean, n: number): number {
  const d = GEAR[b];
  const w: WeaponId = d.w ?? 'kiem';
  const p = PASSIVES[d.p];
  const v = p.v;
  const realm = CAP[d.cap].realm[0];
  setProgress(defaultProgress());
  Object.assign(prog, { realm, stage: 2 });
  open({ reg: 'tuyet', wp: [w], path: ['linh', 'the'], root: ['kim', 'bang', 'loi'], org: 'tien' }, 'world', 11);
  Object.assign(prog, { realm, stage: 2 });
  prog.gear.eq = { [d.k == 'vuKhi' ? 'wp' : d.k]: { b, g: d.cap * 4 + 3, r: 0, af: [] } };
  refreshHeroStats(true);
  const q = game.p;
  Object.assign(q, goc);
  game.foes = [];
  const xa = w == 'cung' ? 110 : w == 'truong' ? 80 : 30;
  for (const [x, y] of [
    [xa, 0],
    [xa + 14, -20],
    [xa + 14, 20],
    [xa + 34, 0],
  ].slice(0, n))
    Object.assign(spawnFoe('coc', goc.x + x, goc.y + y), { hp: 1e12, max: 1e12 });
  p.v = bat ? v : 0;
  const slots = skillSlots();
  keys.KeyJ = 1;
  try {
    return (
      damageDuring(() =>
        run(GIAY, (i) => {
          if (!q.dash) {
            q.x += (goc.x - q.x) * 0.2;
            q.y += (goc.y - q.y) * 0.2;
          }
          q.hp = q.max;
          if (i % 120 == 60) onKillPassive(game.foes[0]);
          if (i % 180 == 90) dodgeRoll();
          if (i % 240 == 120) {
            q.invulnT = 0;
            hurtHero(1);
          }
          if (i % 30) return;
          for (let j = slots.length - 1; j >= 0; j--) {
            const truoc = game.casts ?? 0;
            castSlot(j);
            if ((game.casts ?? 0) > truoc) break;
          }
        }),
      ) / GIAY
    );
  } finally {
    p.v = v;
    release();
  }
}

/** Phần trăm sát thương nội tại thêm được, trung bình giữa một con và bốn con */
const them = (b: string) => {
  const [a, c] = [1, 4].map((n) => (cay(b, true, n) / cay(b, false, n) - 1) * 100);
  return (a + c) / 2;
};

describe('cân bằng kỳ trân (T56 đợt 3)', () => {
  afterAll(() => setProgress(defaultProgress()));

  it('vũ khí kỳ trân thêm sát thương hơn món thường cùng cấp, nhưng không quá gấp rưỡi món mạnh nhất', () => {
    const rows: Record<string, unknown>[] = [];
    for (const b of Object.keys(GEAR_KY)) {
      const d = GEAR[b];
      const ban = Object.keys(GEAR).filter((k) => !GEAR[k].ky && GEAR[k].k == d.k && GEAR[k].cap == d.cap && GEAR[k].w == d.w);
      const so = ban.map(them);
      rows.push({ b, cap: d.cap, them: +them(b).toFixed(1), ban: so.map((x) => x.toFixed(1)).join(' '), max: Math.max(...so) });
    }
    console.table(rows);
    for (const r of rows as { b: string; them: number; max: number }[]) {
      if (GEAR[r.b].k == 'vuKhi') expect(r.them, r.b).toBeGreaterThan(3);
      expect(r.them, r.b).toBeLessThan(Math.max(8, r.max * 1.5));
    }
  }, 240000);
});
