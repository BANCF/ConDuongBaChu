// Mẫu hiệu ứng dùng lại: vệt chém, nổ, gai, cột sét, vòng.
import type { ElementId, Point } from '../types';
import { heroBodyY } from './hits';
import { BODY_Y } from '../core/constants';
import { addFx, addSparks } from '../core/effects';
import { TAU, rand } from '../core/math';
import { game } from '../core/state';
import { ELEMENTS } from '../data/elements';
import { DEPTH_TOP, UNIT, drawSprite, gfx, stripAt, toPxY } from '../render/view';

export const ringFx = (x: number, y: number, r: number, c: string, l = 0.35, lay = 1) =>
  addFx({
    l,
    lay,
    draw() {
      const k = this.t / l;
      const q = r * (1 - (1 - k) ** 3);
      gfx.ring(lay, c, x, y, q, q * 0.7, 3 * (1 - k) + 1, 1 - k);
      if (k < 0.6) {
        gfx.ring(lay, '#ffffff', x, y, q * 0.93, q * 0.65, 1, 0.7 * (1 - k));
      }
    },
  });

export const burstFx = (x: number, y: number, r: number, el: ElementId, sc = 1) => {
  const c = ELEMENTS[el].c;
  addFx({
    l: 0.36,
    draw() {
      const k = this.t / 0.36;
      stripAt('bu', el, x, y, this.t + 2.02 / 14, 11, {
        s: Math.max(0.5, r / 27) * sc,
        r: x * 0.7,
        d: DEPTH_TOP + 40,
      });
      gfx.glow(x, y, r * 1.4 * (1 - k * 0.6), c, 0.36 * (1 - k));
      gfx.light(x, y, r * 2.6, c, 0.95 * (1 - k));
    },
  });
};

export const boomFx = (x: number, y: number, r: number, el: ElementId) => {
  burstFx(x, y - 6, r, el);
  ringFx(x, y, r * 1.2, ELEMENTS[el].c, 0.35, 0);
};

export const spikeFx = (x: number, y: number, el: ElementId, s = 1, hold = 0.25) => {
  const fx = rand() < 0.5;
  const l = 0.45 + hold;
  addFx({
    l,
    lay: 1,
    draw() {
      const t = this.t;
      const i = t < 0.05 ? 0 : t < 0.1 ? 1 : t < l - 0.2 ? 2 : t < l - 0.1 ? 3 : 4;
      drawSprite(`sp/${el}/${i}`, x, y, {
        s,
        fx,
      });
      if (i < 4) {
        gfx.light(x, y - 8, 34 * s, ELEMENTS[el].c, 0.7);
      }
    },
  });
};

export const pillarFx = (x: number, y: number, el: ElementId, s = 1) =>
  addFx({
    l: 0.36,
    draw() {
      const k = this.t / 0.36;
      stripAt('bo', el, x, y + 3, this.t, 14, {
        s: 1.25 * s,
        d: 100 + toPxY(y) + 1,
      });
      drawSprite('bo/' + el + '/2', x, y - 34 * s, {
        s: 1.25 * s,
        sx: 0.9 * s,
        a: k < 0.45 ? 0.9 : 0,
        d: 100 + toPxY(y),
      });
      gfx.glow(x, y - 14, 30 * s, ELEMENTS[el].c, 0.35 * (1 - k));
      gfx.light(x, y, 90 * s, ELEMENTS[el].c, 1.3 * (1 - k));
    },
  });

export const boltFx = (a: Point, b: Point, c: string, z = BODY_Y) => {
  const n = 8;
  const q: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    q.push([
      a.x + ((b.x - a.x) * i) / n + (i % n ? rand(-7, 7) : 0),
      a.y - z + ((b.y - a.y) * i) / n + (i % n ? rand(-7, 7) : 0),
    ]);
  }
  addFx({
    l: 0.24,
    draw() {
      const k = 1 - this.t / 0.24;
      for (let i = 0; i < n; i++) {
        gfx.line(1, c, ...q[i], ...q[i + 1], 4, k * 0.8);
      }
      for (let i = 0; i < n; i++) {
        gfx.line(1, '#ffffff', ...q[i], ...q[i + 1], 1.5, k);
      }
      gfx.light((a.x + b.x) / 2, (a.y + b.y) / 2, 70, c, 1.4 * k);
    },
  });
};

/** f = 1 chém xuôi, -1 chém ngược */
export const slashFx = (a: number, rg: number, f: number, el: ElementId, s = 1) => {
  const p = game.p;
  const c = ELEMENTS[el].c;
  addFx({
    l: 0.24,
    draw() {
      const k = this.t / 0.24;
      const x = p.x + Math.cos(a) * rg * 0.48;
      const y = p.y - BODY_Y + Math.sin(a) * rg * 0.48;
      stripAt('sl', el, x, y, this.t + 0.02, 20, {
        r: a + f * (k - 0.5) * 0.5,
        fy: f < 0,
        s,
        d: DEPTH_TOP + 6,
        a: 0.95,
      });
      gfx.light(x, y, rg * 1.6, c, 1.1 * (1 - k));
    },
  });
};

export const clawFx = (a: number, f: number, c: string, p: Point = game.p, o = 20) => {
  addFx({
    l: 0.2,
    draw() {
      const k = this.t / 0.2;
      const x = p.x + Math.cos(a) * o;
      const y = p.y - BODY_Y + Math.sin(a) * o;
      const q = a + (Math.PI / 2) * f;
      for (let i = -1; i < 2; i++) {
        const X = x + Math.cos(a) * i * 6;
        const Y = y + Math.sin(a) * i * 6;
        const u = Math.min(1, k * 2.2);
        const cx = (q0) => Math.cos(a) * (5 - (q0 * q0) / 26);
        const n = 7;
        for (let j = 0; j < n; j++) {
          const w0 = -12 + (24 * u * j) / n;
          const w1 = -12 + (24 * u * (j + 1)) / n;
          gfx.line(
            1,
            j > n / 2 ? '#ffffff' : c,
            X + Math.cos(q) * w0 + cx(w0),
            Y + Math.sin(q) * w0 + Math.sin(a) * (5 - (w0 * w0) / 26),
            X + Math.cos(q) * w1 + cx(w1),
            Y + Math.sin(q) * w1 + Math.sin(a) * (5 - (w1 * w1) / 26),
            1 + 3 * Math.sin(((j + 1) / n) * Math.PI),
            1 - k * k,
          );
        }
      }
      gfx.light(x, y, 40, c, 0.9 * (1 - k));
    },
  });
};

// hình đòn
export const spinFX = (rg: number, el: ElementId, l = 0.34, s = 1) => {
  const p = game.p;
  const c = ELEMENTS[el].c;
  addFx({
    l,
    draw() {
      const k = this.t / l;
      const a0 = (this.t / l) * TAU * 1.15;
      for (let i = 0; i < 4; i++) {
        const a = a0 - i * 0.62;
        drawSprite(`sl/${el}/${i ? 3 : 2}`, p.x + Math.cos(a) * rg * 0.55, p.y - BODY_Y + Math.sin(a) * rg * 0.42, {
          r: a + 0.9,
          s: s * (1 - i * 0.08),
          a: (1 - i * 0.22) * (1 - k * k),
          d: DEPTH_TOP + 6,
        });
      }
      gfx.ring(1, c, p.x, p.y - 6, rg, rg * 0.7, 3 * (1 - k) + 1, 0.7 * (1 - k));
      gfx.light(p.x, p.y - 8, rg * 2, c, 1.2 * (1 - k));
    },
  });
};

export const thrustFX = (a: number, rg: number, el: ElementId, o: any = {}) => {
  const p = game.p;
  const c = ELEMENTS[el].c;
  const side = o.side || 0;
  const l = o.l || 0.2;
  const x0 = p.x - Math.sin(a) * side;
  const y0 = heroBodyY() + Math.cos(a) * side;
  addFx({
    l,
    draw() {
      const k = this.t / l;
      const f = 8 + k * 14;
      drawSprite('th/' + el, x0 + Math.cos(a) * f, y0 + Math.sin(a) * f, {
        r: a,
        sx: ((rg * UNIT) / 96) * (0.8 + 0.3 * k),
        sy: (o.w || 1) * (1 - k * 0.8),
        a: 1 - k * k,
        d: DEPTH_TOP + 6,
      });
      gfx.light(x0 + Math.cos(a) * rg * 0.6, y0 + Math.sin(a) * rg * 0.6, rg, c, 1 - k);
    },
  });
};

export const fistFX = (a: number, el: ElementId, r = 20, s = 0.55, side = 0) => {
  const p = game.p;
  const c = ELEMENTS[el].c;
  addFx({
    l: 0.18,
    draw() {
      const k = this.t / 0.18;
      const x = p.x + Math.cos(a) * (r + k * 8) - Math.sin(a) * side;
      const y = heroBodyY() + Math.sin(a) * (r + k * 8) + Math.cos(a) * side;
      stripAt('bu', el, x, y, this.t + 0.07, 18, {
        r: a,
        s,
        d: DEPTH_TOP + 6,
      });
      gfx.glow(x, y, r * 0.8, c, 0.6 * (1 - k));
      gfx.light(x, y, 40, c, 1 - k);
    },
  });
};

export const dustFx = (x: number, y: number, n = 8) =>
  addSparks(x, y, '#b8a284', n, 120, {
    up: 50,
    g: 260,
    b: 1,
  });
