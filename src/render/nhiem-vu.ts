// Vẽ đồ nhiệm vụ trên mặt đất (T08): món phải nhặt, vòng sáng ở chỗ phải tới, đèn đã thắp.
import { shownPickups } from '../core/chi-duong';
import { reducedMotion } from '../core/env';
import { goalCount, goalsOf, isDone, questOf } from '../core/nhiem-vu';
import { prog } from '../core/progress';
import { game } from '../core/state';
import { world } from '../core/world';
import { QUEST_ITEMS } from '../data/nhiem-vu';
import type { Point } from '../types';
import { drawSprite, gfx } from './view';

type See = (o: Point, m?: number) => boolean;

/** Chỗ phải tới của các việc đang làm: đã tới chưa */
function spotStates(): Map<string, boolean> {
  const out = new Map<string, boolean>();
  for (const id of Object.keys(prog.nv.active)) {
    const q = questOf(id);
    if (q) {
      goalsOf(q).forEach((g, i) => {
        if (g.t == 'reach') {
          out.set(g.spot, goalCount(id, i) > 0);
        }
      });
    }
  }
  return out;
}

export function drawQuestGround(see: See, rt: number) {
  const z = world.zone;
  if (!z || game.mode != 'world') {
    return;
  }
  const spots = z.spots.length ? spotStates() : null;
  for (const s of z.spots) {
    if (!see(s, 90)) {
      continue;
    }
    // ngọn đèn đã thắp thì cháy mãi, kể cả khi việc đã xong
    if (s.lua && (spots!.get(s.id) || isDone(s.lua))) {
      const k = reducedMotion ? 1 : 1 + Math.sin(rt * 9 + s.x) * 0.08;
      gfx.glow(s.x, s.y, 17 * k, 0xffa040, 0.5, s.cao ?? 30);
      gfx.glow(s.x, s.y, 7 * k, 0xfff0b0, 0.8, s.cao ?? 30);
      gfx.light(s.x, s.y - 6, 70 * k, 0xffb060, 0.9);
    } else if (spots!.get(s.id) === false) {
      const k = reducedMotion ? 0.8 : 0.7 + 0.3 * Math.sin(rt * 3);
      gfx.ell(0, '#7dff8a', s.x, s.y, s.r * 0.8, s.r * 0.54, 0.1 * k);
      gfx.ring(0, '#7dff8a', s.x, s.y, s.r * 0.8, s.r * 0.54, 2, 0.75 * k);
    }
  }
  for (const k of shownPickups()) {
    if (!see(k)) {
      continue;
    }
    const d = QUEST_ITEMS[k.item];
    const t = reducedMotion ? 0 : rt;
    const col = parseInt(d.c.slice(1), 16);
    if (!d.ic) {
      // đom đóm: ba đốm sáng bay lẩn quẩn
      for (let i = 0; i < 3; i++) {
        const a = t * (0.9 + i * 0.3) + i * 2.1 + k.x;
        gfx.glow(k.x + Math.cos(a) * 13, k.y + Math.sin(a * 1.3) * 6, 5, col, 0.55 + 0.35 * Math.sin(t * 4 + i * 2), 14 + Math.sin(a * 1.7) * 6);
      }
      continue;
    }
    const lift = 2 + Math.sin(t * 2.6 + k.x) * 2;
    gfx.ring(0, d.c, k.x, k.y, 13, 8, 1.5, 0.5);
    gfx.glow(k.x, k.y, 15, col, 0.2 + 0.08 * Math.sin(t * 3 + k.y), 8);
    drawSprite('sh', k.x, k.y, { sx: 0.45, sy: 0.5 });
    drawSprite(d.ic, k.x, k.y, { s: d.s, z: lift });
  }
}
