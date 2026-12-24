// Đo khu Trúc Cơ của T35 (docs/42): người mới lên Trúc Cơ đánh có quá dễ hay quá khó so với lúc ở khu 2 không, và chúa vùng trụ được bao lâu.
// Bot như cay-quai: đuổi con gần nhất, ra chiêu khi hồi, không né, máu đầy lại mỗi nhịp; đo sinh lực mất trên mỗi con hạ được.
import { readFileSync } from 'node:fs';
import { afterAll, describe, expect, it } from 'vitest';
import { WATER_MASK } from '../../../src/assets';
import { keys } from '../../../src/core/input';
import { enterZone } from '../../../src/core/packs';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { skillSlots } from '../../../src/core/rules';
import { game } from '../../../src/core/state';
import { CONTINENTS, ZONES } from '../../../src/data/the-gioi/dai-luc';
import { QUAI } from '../../../src/data/quai';
import { castSlot } from '../../../src/skills';
import type { RegionId, WeaponId } from '../../../src/types';
import { ROOT, open, release, run } from '../san';

const FAR: Partial<Record<WeaponId, number>> = { cung: 110, truong: 100 };

/** Đánh trong khu này một lúc; `lord` thì chỉ nhắm chúa vùng và dừng khi nó gục; `still` thì đứng yên chịu đòn */
function fight(reg: RegionId, zone: string, realm: number, stage: number, w: WeaponId, sec: number, lord = false, still = false) {
  WATER_MASK[zone] = new Uint8Array(readFileSync(`${ROOT}public/assets/nen/${ZONES[zone].bg ?? zone}.nuoc.bin`));
  setProgress({ ...defaultProgress(), realm, stage });
  open({ reg, org: 'tien', path: ['linh', 'the'], root: ['hoa', 'loi'], wp: [w] }, 'world', 7);
  enterZone(zone, ZONES[zone].gates[0].id);
  const boss = lord ? game.foes.find((e) => e.loai && QUAI[e.loai].elite && e.stage === 4) : null;
  if (boss) {
    game.foes = [boss];
    game.p.x = boss.x;
    game.p.y = boss.y + 70;
  }
  run(0.6);
  const seen = new Set<any>();
  const slots = skillSlots();
  let lost = 0;
  let t = 0;
  let last = game.p.hp;
  run(sec, (i) => {
    const p = game.p;
    if (boss && (boss.dead || boss.hp <= 0)) return;
    t = i / 60;
    lost += Math.max(0, last - p.hp);
    p.hp = p.max;
    last = p.hp;
    release();
    let near: any = null;
    let d = 1e9;
    for (const e of game.foes) {
      if (e.dead || e.hp <= 0) {
        seen.add(e);
        continue;
      }
      const q = Math.hypot(e.x - p.x, e.y - p.y);
      if (q < d) {
        d = q;
        near = e;
      }
    }
    if (!near || still) return;
    const far = (FAR[w] ?? 24) + near.r;
    const s = d > far ? 1 : d < far * 0.55 ? -1 : 0;
    const dx = s * (near.x - p.x);
    const dy = s * (near.y - p.y);
    if (dx > 5) keys.KeyD = 1;
    if (dx < -5) keys.KeyA = 1;
    if (dy > 5) keys.KeyS = 1;
    if (dy < -5) keys.KeyW = 1;
    if (d < far + 30) {
      keys.KeyJ = 1;
      if (i % 20 == 0)
        for (let j = slots.length - 2; j >= 0; j--) {
          const was = game.casts ?? 0;
          castSlot(j);
          if ((game.casts ?? 0) > was) break;
        }
    }
  });
  release();
  return { kills: (seen.size / sec) * 60, lost: lost / game.p.max / Math.max(1, seen.size), t, total: lost / game.p.max };
}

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
        const r = fight(c.region, c.far.at(-1)!, 2, 3, w, 150, true);
        const s = fight(c.region, c.far.at(-1)!, 2, 3, w, 25, true, true);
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
