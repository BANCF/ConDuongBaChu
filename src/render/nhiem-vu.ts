// Vẽ đồ nhiệm vụ trên mặt đất (T08): món phải nhặt, vòng sáng ở chỗ phải tới, đèn đã thắp.
import { shownPickups } from '../core/chi-duong';
import { reducedMotion } from '../core/env';
import { goalCount, goalsOf, isDone, questOf } from '../core/nhiem-vu';
import { prog } from '../core/progress';
import { game } from '../core/state';
import { world } from '../core/world';
import { QUEST_ITEMS } from '../data/nhiem-vu';
import type { Point } from '../types';
import { KieuDenLua, net } from './net';
import { DEPTH_TOP, drawSprite, gfx } from './view';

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
      if (net.bat()) {
        net.denLua(KieuDenLua.DEN, s.x, s.y, s.cao ?? 30, 24 * k, 24 * k, s.x * 0.05, 1.05, 0.75, 0xffa040, 0.8);
      } else {
        gfx.glow(s.x, s.y, 17 * k, 0xffa040, 0.5, s.cao ?? 30);
        gfx.glow(s.x, s.y, 7 * k, 0xfff0b0, 0.8, s.cao ?? 30);
      }
      gfx.light(s.x, s.y - 6, 70 * k, 0xffb060, 0.9);
    } else if (spots!.get(s.id) === false) {
      const k = reducedMotion ? 0.8 : 0.7 + 0.3 * Math.sin(rt * 3);
      if (net.bat()) {
        net.tran(s.x, s.y, s.r * 0.84, 0.42, { el: '#7dff8a', alpha: 0.76 * k, kieu: 0.68, det: 0.68 });
        net.denLua(KieuDenLua.MAN_CONG, s.x, s.y - 18, 0, s.r * 0.72, 22, s.x * 0.04, 0.72 * k, 0.5, '#7dff8a', 0.55);
      } else {
        gfx.ell(0, '#7dff8a', s.x, s.y, s.r * 0.8, s.r * 0.54, 0.1 * k);
        gfx.ring(0, '#7dff8a', s.x, s.y, s.r * 0.8, s.r * 0.54, 2, 0.75 * k);
      }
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
        const x = k.x + Math.cos(a) * 15;
        const y = k.y + Math.sin(a * 1.3) * 7;
        const z = 16 + Math.sin(a * 1.7) * 7;
        const on = 0.6 + 0.4 * Math.sin(t * 4 + i * 2);
        gfx.glow(x, y, 9, col, on, z);
        drawSprite('cham', x, y, { s: 0.6, z, t: '#fbffd8', a: on, d: DEPTH_TOP + 190 });
      }
      continue;
    }
    const beat = 0.5 + 0.5 * Math.sin(t * 3 + k.x);
    drawSprite('sh', k.x, k.y, { sx: 0.5, sy: 0.55, a: 0.45 });
    if (net.bat()) {
      net.denLua(KieuDenLua.COT_DO, k.x, k.y - 18, 0, 14, 24, k.x * 0.05, 0.78 + 0.2 * beat, 0, d.c, 0.78);
      net.tran(k.x, k.y, 16, 0.4, { el: d.c, alpha: 0.65 + 0.25 * beat, kieu: 0.85, det: 0.65 });
    } else {
      gfx.ring(0, d.c, k.x, k.y, 15, 9, 2, 0.6 + 0.3 * beat);
      gfx.glow(k.x, k.y, 20, col, 0.28 + 0.16 * beat, 8);
      // một hạt sáng bay lên cho dễ thấy từ xa
      const up = (t * 0.7 + k.x * 0.13) % 1;
      drawSprite('cham', k.x + Math.sin(up * 6 + k.y) * 5, k.y, {
        s: 0.5,
        z: 12 + up * 22,
        t: d.c,
        a: (1 - up) * 0.9,
        add: 1,
        d: DEPTH_TOP + 190,
      });
    }
    drawSprite(d.ic, k.x, k.y, { s: d.s, z: 2 + beat * 3 });
  }
}
