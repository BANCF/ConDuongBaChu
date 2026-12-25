// Đo nội tại của bộ Huyền cấp (T46, docs/51): lúc cày đồng ở Kim Đan, mỗi nội tại thêm được bao nhiêu sát thương. Khung ghi ở docs/05-can-bang.md
import { afterAll, describe, expect, it } from 'vitest';
import { hurtHero } from '../../../src/core/damage';
import { spawnFoe } from '../../../src/core/foes';
import { dodgeRoll } from '../../../src/core/hero-actions';
import { keys } from '../../../src/core/input';
import { onKillPassive } from '../../../src/core/noi-tai';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { refreshHeroStats, skillSlots } from '../../../src/core/rules';
import { game } from '../../../src/core/state';
import { GEAR, PASSIVES } from '../../../src/data/trang-bi';
import { PASSIVES_HUYEN } from '../../../src/data/trang-bi-huyen';
import { castSlot } from '../../../src/skills';
import type { WeaponId } from '../../../src/types';
import { damageDuring, open, release, run } from '../san';

const GIAY = 60;

/** Cày đồng một phút ở Kim Đan Trung kỳ với đúng một món mang nội tại p. n con đứng trước mặt; cứ 2 giây ngã một con, 3 giây lướt một lần, 4 giây ăn một đòn. */
function cay(p: string, bat: boolean, n: number): number {
  const b = Object.keys(GEAR).find((k) => GEAR[k].p == p && (GEAR[k].cap == 1 || !(p in PASSIVES_HUYEN)) && !GEAR[k].dau)!;
  const w: WeaponId = GEAR[b].w ?? 'kiem';
  const v = PASSIVES[p].v;
  setProgress(defaultProgress());
  Object.assign(prog, { realm: 3, stage: 2 });
  open({ reg: 'tuyet', wp: [w], path: ['linh', 'the'], root: ['kim', 'bang', 'loi'], org: 'tien' }, 'world', 11);
  Object.assign(prog, { realm: 3, stage: 2 });
  prog.gear.eq = { [GEAR[b].k == 'vuKhi' ? 'wp' : GEAR[b].k]: { b, g: 7, r: 0, af: [] } };
  refreshHeroStats(true);
  const q = game.p;
  const goc = { x: 1130, y: 520 };
  Object.assign(q, goc);
  game.foes = [];
  const d = w == 'cung' ? 110 : w == 'truong' ? 80 : 30;
  for (const [x, y] of [
    [d, 0],
    [d + 14, -20],
    [d + 14, 20],
    [d + 34, 0],
  ].slice(0, n))
    Object.assign(spawnFoe('coc', goc.x + x, goc.y + y), { hp: 1e9, max: 1e9 });
  PASSIVES[p].v = bat ? v : 0;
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
    PASSIVES[p].v = v;
    release();
  }
}

describe('cân bằng nội tại Huyền cấp (T46)', () => {
  afterAll(() => setProgress(defaultProgress()));

  it('nội tại đánh nào cũng thêm được 3 tới 15% sát thương', () => {
    const phuThu = ['kim_giap', 'lien_duong', 'dap_van', 'toa_yeu'];
    const bang = [
      ...Object.keys(PASSIVES_HUYEN),
      'khai_phong',
      'suong_ngan',
      'dan_loi',
      'liet_hoa',
      'sat_y',
      'tan_anh',
      'phan_chan',
    ].map((p) => {
      const [mot, bon] = [1, 4].map((n) => (cay(p, true, n) / cay(p, false, n) - 1) * 100);
      return { p, n: PASSIVES[p].n, mot: +mot.toFixed(1), bon: +bon.toFixed(1) };
    });
    console.log('Sát thương thêm nhờ nội tại, phần trăm, 1 và 4 mục tiêu');
    console.table(bang);
    for (const { p, n, mot, bon } of bang.filter((q) => q.p in PASSIVES_HUYEN && !phuThu.includes(q.p))) {
      expect((mot + bon) / 2, `${n} ${p}`).toBeGreaterThan(3);
      expect(Math.max(mot, bon), `${n} ${p}`).toBeLessThan(15);
    }
  }, 200000);
});
