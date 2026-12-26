// Đo công năng của dị vật (T58, docs/86): lúc cày đồng ở đúng cảnh giới của khu, mang dị vật tầng 5 thì thêm được bao nhiêu sát thương.
import { afterAll, describe, expect, it } from 'vitest';
import { hurtHero } from '../../../src/core/damage';
import { spawnFoe } from '../../../src/core/foes';
import { dodgeRoll } from '../../../src/core/hero-actions';
import { keys } from '../../../src/core/input';
import { onKillPassive } from '../../../src/core/noi-tai';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { refreshHeroStats, skillSlots } from '../../../src/core/rules';
import { game } from '../../../src/core/state';
import { DI_IDS, DI_VAT, type DiId } from '../../../src/data/di-vat';
import { castSlot } from '../../../src/skills';
import { damageDuring, open, release, run } from '../san';

const GIAY = 40;
const goc = { x: 1130, y: 520 };

/** Sát thương mỗi giây của một người cầm kiếm, có hoặc không mang dị vật. Cứ 2 giây ngã một con, 3 giây lướt một lần, 4 giây ăn một đòn. */
function cay(id: DiId, mang: boolean, n: number): number {
  const [realm, stage] = DI_VAT[id].rs;
  setProgress(defaultProgress());
  Object.assign(prog, { realm, stage });
  open({ reg: 'tuyet', wp: ['kiem'], path: ['linh', 'the'], root: [DI_VAT[id].el], org: 'tien' }, 'world', 11);
  Object.assign(prog, { realm, stage });
  prog.di = { dau: {}, phan: {}, tang: { [id]: 5 }, dung: mang ? id : null };
  refreshHeroStats(true);
  const q = game.p;
  Object.assign(q, goc);
  game.foes = [];
  const xa = 30;
  for (const [x, y] of [
    [xa, 0],
    [xa + 14, -20],
    [xa + 14, 20],
    [xa + 34, 0],
  ].slice(0, n))
    Object.assign(spawnFoe('coc', goc.x + x, goc.y + y), { hp: 1e12, max: 1e12 });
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
    release();
  }
}

describe('cân bằng dị vật (T58)', () => {
  afterAll(() => setProgress(defaultProgress()));

  it('dị vật nào cũng đáng mang, nhưng không thứ nào thay được tay nghề', () => {
    const rows = DI_IDS.map((id) => {
      const [mot, bon] = [1, 4].map((n) => (cay(id, true, n) / cay(id, false, n) - 1) * 100);
      return { id, mot: +mot.toFixed(1), bon: +bon.toFixed(1), them: (mot + bon) / 2 };
    });
    console.table(rows);
    for (const r of rows) {
      expect(r.them, r.id).toBeGreaterThan(4);
      expect(r.them, r.id).toBeLessThan(22);
    }
  }, 240000);
});
