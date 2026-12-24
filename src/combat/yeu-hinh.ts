// Đòn thường khi ở yêu hình (T19): linh hồ cào nhanh, hổ nhân vồ chậm mà nặng, xà nhân quật đuôi gieo độc.
import type { ElementId } from '../types';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { addFx, shakeScreen } from '../core/effects';
import { TAU, angleDiff, angleTo, dist } from '../core/math';
import { game } from '../core/state';
import { addPoison, beastKit } from '../core/yeu-than';
import { ELEMENTS } from '../data/elements';
import { DEPTH_TOP, UNIT, drawSprite, gfx } from '../render/view';
import { elementVerb } from './element-verbs';
import { clawFx, slashFx } from './fx';
import { foxStrike, lunge } from './hits';
import { toneOf } from './vfx';

/** Vệt vuốt lớn (hình y/vuot) quét ngang trước mặt, f = 1 xuôi, -1 ngược */
export function clawSweep(a: number, f: number, el: ElementId, s: number, o = 26, l = 0.26) {
  const p = game.p;
  const c = ELEMENTS[el].c;
  addFx({
    l,
    draw() {
      const k = this.t / l;
      const w = a + f * (k - 0.5) * 1.1;
      const x = p.x + Math.cos(w) * o;
      const y = p.y - BODY_Y + Math.sin(w) * o;
      const S = { r: a + 0.35 * f, fy: f < 0, s: s * (0.8 + 0.35 * k) };
      drawSprite('y/vuot', x, y, { ...S, t: toneOf(el), ov: 1, a: 1 - k * k, d: DEPTH_TOP + 8 });
      drawSprite('y/vuot', x, y, { ...S, t: c, a: 0.5 * (1 - k), add: 1, d: DEPTH_TOP + 9 });
      gfx.light(x, y, 60 * s, c, 0.8 * (1 - k));
    },
  });
}

/** Một con rắn linh khí phóng tới (dx, dy) rồi rút về */
function venomDart(a: number, rg: number, el: ElementId) {
  const p = game.p;
  addFx({
    l: 0.24,
    draw() {
      const u = Math.sin((this.t / 0.24) * Math.PI);
      const x = p.x + Math.cos(a) * (8 + rg * 0.62 * u);
      const y = p.y - BODY_Y + Math.sin(a) * (8 + rg * 0.62 * u);
      drawSprite('y/ran/' + (Math.floor(this.t * 24) % 3), x, y, {
        r: a,
        fy: Math.cos(a) < 0,
        sx: 0.55 + 0.4 * u,
        sy: 0.8,
        t: toneOf(el),
        ov: 1,
        d: DEPTH_TOP + 7,
        a: 0.95,
      });
      gfx.glow(x, y, 16, ELEMENTS[el].c, 0.3 * u);
    },
  });
}

/** Quái đang đứng trong cung đánh */
const inArc = (a: number, rg: number, arc: number) =>
  game.foes.filter(
    (e) =>
      !e.dead &&
      !(e.born > 0) &&
      dist(game.p, e) - e.r < rg &&
      angleDiff(angleTo(game.p, e), a) < arc / 2 + Math.atan2(e.r, Math.max(8, dist(game.p, e))),
  );

export function beastAttack(a: number, el: ElementId) {
  const p = game.p;
  const K = beastKit();
  const h = K.hit;
  p.attackT = h.t;
  p.combo++;
  const f = p.combo % 2 ? 1 : -1;
  p.swing = { t: 0, d: h.t * 0.66, a };
  const heavy = h.t > 0.4;
  lunge(a, heavy ? 150 : 120);
  const near = K.doc ? inArc(a, h.rg, h.arc) : [];
  const n = foxStrike(a, h.rg, h.arc, h.co, el, { knockback: h.day, st: 1 });
  if (K.doc) {
    near.forEach((e) => addPoison(e, K.doc!, el));
    slashFx(a, h.rg * 0.86, f, el, 1.1);
    venomDart(a + f * 0.12, h.rg, el);
    playSound('swing', 1.5, 0.4);
  } else if (heavy) {
    clawSweep(a, f, el, 0.62);
    playSound('slash', 0.8, 0.45);
    if (n) {
      shakeScreen(3);
    }
  } else {
    clawFx(a, f, ELEMENTS[el].c);
    playSound('slash', 1.4, 0.35);
  }
  if (p.combo % (heavy ? 3 : 4) == 0) {
    elementVerb(
      el,
      { t: 'arc', x: p.x, y: p.y, a, r: 30, arc: 1.8, w: 'kiem', sm: 1 },
      game.foes.filter((e) => !e.dead && dist(p, e) < 40 + e.r),
    );
  }
}

/** Bóng yêu thân dựng lên rồi tan khi vừa hóa hình */
export function beastRise(f: string, el: ElementId) {
  const p = game.p;
  const c = ELEMENTS[el].c;
  addFx({
    l: 0.75,
    draw() {
      const k = this.t / 0.75;
      const s = 1.15 + 1.15 * (1 - (1 - k) ** 3);
      drawSprite(f, p.x, p.y + (4 * s) / UNIT, { s, t: toneOf(el), ov: 1, a: 0.7 * (1 - k), d: DEPTH_TOP + 5 });
      drawSprite(f, p.x, p.y + (4 * s) / UNIT, { s, fill: c, a: 0.25 * (1 - k), add: 1, d: DEPTH_TOP + 6 });
      for (let i = 0; i < 12; i++) {
        const q = (i * TAU) / 12 + k * 2;
        const r = 14 + k * 44;
        gfx.line(
          1,
          c,
          p.x + Math.cos(q) * r,
          p.y - 8 + Math.sin(q) * r * 0.7,
          p.x + Math.cos(q) * r * 1.3,
          p.y - 8 + Math.sin(q) * r * 0.9,
          2,
          0.8 * (1 - k),
        );
      }
      gfx.light(p.x, p.y - 12, 130, c, 1.3 * (1 - k));
    },
  });
}
