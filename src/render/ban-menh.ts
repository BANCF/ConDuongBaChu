// Khí linh của vũ khí bản mệnh (T10, docs/43): lơ lửng sau vai chủ từ Tam trọng, lao ra đánh rồi bay về.
import { BM, KHI_LINH } from '../data/ban-menh';
import { ELEMENTS } from '../data/elements';
import { bmHeld, spiritAway, spiritEl } from '../core/ban-menh';
import { reducedMotion } from '../core/env';
import { clamp } from '../core/math';
import { game } from '../core/state';
import { bmLevel, gearDef } from '../core/trang-bi';
import { opts } from '../core/tuy-chon';
import type { Point } from '../types';
import { DEPTH_TOP, drawSprite, gfx, toPxY } from './view';

/** Hình khí linh nhỏ hơn món thật, trong suốt, ánh màu hệ của nó */
function ghost(ic: string, c: string, x: number, y: number, r: number, s: number, a: number, d?: number) {
  drawSprite(ic, x, y, { s: s * 1.12, r, t: c, a: a * 0.55, add: 1, d });
  drawSprite(ic, x, y, { s, r, t: '#ffffff', a: a * 0.85, d });
}

/** Sau vai chủ, nhấp nhô chậm */
export function drawSpirit(): void {
  const i = bmHeld();
  if (!i || game.mode != 'world' || opts.khi == 'tat' || spiritAway() || game.p.dead) {
    return;
  }
  const lv = bmLevel(i);
  if (lv < KHI_LINH.trong) {
    return;
  }
  const p = game.p;
  const c = ELEMENTS[spiritEl(i)].c;
  const side = Math.cos(p.aim) < 0 ? 1 : -1;
  const bob = reducedMotion ? 0 : Math.sin(game.t * 2.1) * 2.2;
  const x = p.x + side * 15;
  const y = p.y - 25 + bob;
  const s = 0.48 + 0.02 * Math.min(lv, BM.need.length);
  gfx.glow(x, y, 11 + lv * 0.5, c, 0.26);
  ghost(gearDef(i).ic, c, x, y, side * 0.18, s, 0.8, 100 + toPxY(p.y) - 1);
}

/** Đường bay: u từ 0 tới 1 là lao tới quái, hơn 1 là lượn về */
export function drawSpiritFlight(ic: string, c: string, from: Point, e: Point, u: number, k: number): void {
  const go = clamp(u, 0, 1);
  const back = clamp((u - 1) / 0.8, 0, 1);
  const p = game.p;
  const home = { x: p.x - Math.cos(p.aim) * 14, y: p.y - 22 };
  const at = (g: number, b: number): Point => {
    const t = g * g;
    const bend = Math.sin(g * Math.PI) * (k % 2 ? -26 : 26);
    const x = from.x + (e.x - from.x) * t;
    const y = from.y + (e.y - 12 - from.y) * t - bend;
    return { x: x + (home.x - x) * b, y: y + (home.y - y) * b };
  };
  const spin = Math.atan2(e.y - from.y, e.x - from.x);
  // vệt mờ kéo theo
  for (let n = 4; n >= 0; n--) {
    const q = at(clamp(go - n * 0.07, 0, 1), clamp(back - n * 0.07, 0, 1));
    const a = (n ? 0.32 - n * 0.06 : 1) * (1 - back * 0.7);
    if (n) {
      drawSprite(ic, q.x, q.y, { s: 0.62, r: spin + go * 5, t: c, a, add: 1, d: DEPTH_TOP + 30 });
    } else {
      gfx.glow(q.x, q.y, 18, c, 0.5 * a);
      ghost(ic, c, q.x, q.y, spin + go * 5, 0.68, a, DEPTH_TOP + 31);
    }
  }
}
