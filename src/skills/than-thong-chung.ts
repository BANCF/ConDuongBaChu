// Phần chung của các thần thông: chuyện vừa xảy ra, đòn và đạn không để lại ấn.
import type { ElementId, Foe, HitOptions, Point, Shot } from '../types';
import { hitArea, hitFoe } from '../core/damage';
import { addShot } from '../core/effects';
import { nearestFoe } from '../core/foes';
import { clamp, dist } from '../core/math';
import { game } from '../core/state';
import { ELEMENTS } from '../data/elements';
import { gfx } from '../render/view';
import { foesIn } from './shared';

/** Chuyện vừa xảy ra: quái liên quan, chỗ và góc */
export interface PowerCtx {
  e?: Foe;
  x: number;
  y: number;
  a: number;
  /** đã chạy mấy lần trong ván */
  n: number;
}

export const color = (el: ElementId) => ELEMENTS[el].c;

/** Đòn của thần thông: có hệ để cộng sát thương hệ, không để lại ấn, không kích phản ứng */
export const hurt = (e: Foe, v: number, el: ElementId | null, o: HitOptions = {}) => hitFoe(e, v, el, { noReact: 1, ...o });
export const area = (x: number, y: number, r: number, v: number, el: ElementId | null, o: HitOptions = {}) =>
  hitArea(x, y, r, v, el, { noReact: 1, ...o });

/** Đạn của thần thông, cũng không để lại ấn */
export const shot = (o: Partial<Shot>) => addShot({ noReact: 1, ...o });

/** Hiện dần, đứng một lúc rồi tan */
export const env = (t: number, l: number, up = 6, down = 4) => Math.min(1, t * up) * clamp((l - t) * down, 0, 1);

/** Quái gần nhất trước mặt, không có thì một chỗ phía trước để vẫn thấy hình */
export function aim(a: number, r = 80, far = 180): Point {
  const p = game.p;
  const e = nearestFoe({ x: p.x + Math.cos(a) * r * 0.6, y: p.y + Math.sin(a) * r * 0.6 }, 100) ?? nearestFoe(p, far);
  return e ? { x: e.x, y: e.y } : { x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r };
}

export const near = (q: Point, r: number, n: number) =>
  foesIn(q.x, q.y, r)
    .sort((a, b) => dist(a, q) - dist(b, q))
    .slice(0, n);

/** Vầng trăng khuyết: cung ngoài dày ở giữa, thon hai đầu. a là hướng lưng trăng. */
export function crescent(x: number, y: number, r: number, a: number, c: string, rim: string, k: number, dep = 1) {
  let px = 0;
  let py = 0;
  for (let i = -9; i <= 9; i++) {
    const u = i / 9;
    const z = a + u * 1.75;
    const w = Math.cos(u * 1.5);
    const X = x + Math.cos(z) * (r - w * r * 0.16);
    const Y = y + Math.sin(z) * (r - w * r * 0.16) * dep;
    if (i > -9) {
      gfx.line(1, rim, px, py, X, Y, r * 0.62 * w + 1.5, 0.55 * k);
      gfx.line(1, c, px, py, X, Y, r * 0.42 * w + 0.6, 0.95 * k);
    }
    px = X;
    py = Y;
  }
}
