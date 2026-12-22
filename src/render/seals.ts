// Vẽ khí ấn trên sân.
import { sealsOf, swordAt } from '../combat/seals';
import { BODY_Y } from '../core/constants';
import { addSparks } from '../core/effects';
import { TAU, rand } from '../core/math';
import { rootAt } from '../core/rules';
import { build, game, running } from '../core/state';
import { ELEMENTS } from '../data/elements';
import { DEPTH_TOP, drawSprite, gfx, toPxY } from './view';

export function drawSeals() {
  const p = game.p;
  const T = game.t;
  const el = rootAt(0);
  const c = ELEMENTS[el].c;
  const nodes = sealsOf('truong');
  for (let i = 0; i < nodes.length; i++) {
    const a = nodes[i];
    const b = nodes[(i + 1) % nodes.length];
    if (nodes.length > 1 && (i < nodes.length - 1 || nodes.length > 2)) {
      gfx.line(0, c, a.x, a.y, b.x, b.y, 3, 0.28);
      gfx.line(0, '#ffffff', a.x, a.y, b.x, b.y, 1, 0.3 + 0.15 * Math.sin(T * 5 + i));
    }
  }
  for (const o of game.seals) {
    const k = Math.min(1, o.t * 1.5) * Math.min(1, o.b * 6);
    const x = o.x;
    const y = o.y;
    if (o.w == 'kiem') {
      if (o.off > T || build.wp[p.weaponIdx] != 'kiem') {
        continue;
      }
      const q = swordAt(o);
      gfx.glow(q.x, q.y, 10, c, 0.4 * k);
      drawSprite('fly', q.x, q.y, {
        r: Math.PI / 2 + Math.cos(q.z) * 0.25,
        s: 0.9,
        a: k,
        d: 100 + toPxY(p.y) + (q.f ? 2 : -2),
      });
      drawSprite('px', q.x - Math.sin(-q.z) * -5, q.y + 9, {
        s: 0.5,
        t: c,
        a: 0.6 * k,
        d: DEPTH_TOP + 9,
      });
    } else if (o.w == 'dao') {
      const L = 17;
      const A = o.a || 0;
      let X = x - Math.cos(A) * L;
      let Y = y - Math.sin(A) * L * 0.8;
      for (let i = 1; i <= 6; i++) {
        const u = -L + (L * 2 * i) / 6;
        const w = (i % 2 ? 1 : -1) * (i < 6 ? 3.2 : 0);
        const nx = x + Math.cos(A) * u - Math.sin(A) * w;
        const ny = y + Math.sin(A) * u * 0.8 + Math.cos(A) * w * 0.8;
        const m = 1 - (Math.abs(u) / L) * 0.6;
        gfx.line(0, '#140f1e', X, Y, nx, ny, 7 * m, 0.85 * k);
        gfx.line(0, c, X, Y, nx, ny, 3.4 * m, (0.65 + 0.3 * Math.sin(T * 4 + o.id)) * k);
        gfx.line(0, '#ffffff', X, Y, nx, ny, 1.2 * m, 0.7 * k);
        X = nx;
        Y = ny;
      }
      gfx.light(x, y, 40, c, 0.8 * k);
      if (running && rand() < 0.05) {
        addSparks(x + rand(-12, 12), y, c, 1, 8, {
          up: 40,
          l: 1.6,
        });
      }
    } else if (o.w == 'thuong') {
      const f = Math.max(0, 1 - o.b * 7) * 70;
      drawSprite('sh', x, y, {
        d: 20,
        a: 0.35 * k,
        s: 0.45,
      });
      drawSprite('spr', x, y, {
        r: Math.PI / 2 + 0.1 * (o.id % 2 ? 1 : -1),
        a: k,
        z: 19 + f,
        lit: 1,
      });
      gfx.ring(0, c, x, y, 8 + Math.sin(T * 4 + o.id) * 1.2, 5.5, 1.2, 0.8 * k);
      gfx.glow(x, y - 10, 14, c, 0.35 * k);
      gfx.light(x, y - 6, 36, c, 0.6 * k);
    } else if (o.w == 'truong') {
      gfx.glow(x, y, 20, c, 0.35 * k);
      drawSprite('ci/1', x, y, {
        s: 0.5,
        a: 0.95 * k,
        d: 13,
      });
      drawSprite('i/pearl', x, y, {
        s: 0.6,
        a: k,
        z: 13 + Math.sin(T * 3 + o.id) * 2.5,
        d: 100 + toPxY(y),
      });
      gfx.light(x, y - 8, 44, c, 0.8 * k);
    } else if (o.w == 'cung') {
      const e = o.e;
      if (!e) {
        continue;
      }
      const l = game.seals.filter((q) => q.e === e);
      const i = l.indexOf(o);
      const z = T * 1.8 + (i * TAU) / l.length;
      const R = e.r + 8;
      const X = e.x + Math.cos(z) * R;
      const Y = e.y - BODY_Y + Math.sin(z) * R * 0.45;
      const d = 100 + toPxY(e.y) + (Math.sin(z) > 0 ? 3 : -3);
      gfx.glow(X, Y, 9, c, 0.55 * k);
      const s = 1 + 0.25 * Math.sin(T * 8 + o.id);
      drawSprite('px', X, Y, {
        sx: 2.4 * s,
        sy: 0.6,
        t: '#ffffff',
        a: k,
        d,
      });
      drawSprite('px', X, Y, {
        sx: 0.6,
        sy: 2.4 * s,
        t: '#ffffff',
        a: k,
        d,
      });
      drawSprite('px', X, Y, {
        s: 1,
        r: 0.785,
        t: c,
        a: k,
        d: d + 0.1,
      });
      if (!i) {
        gfx.ring(0, c, e.x, e.y, R + 2, (R + 2) * 0.6, 1.2, 0.7 * k);
      }
    } else if (o.w == 'quyen' && build.wp[p.weaponIdx] == 'quyen') {
      const l = sealsOf('quyen');
      const i = l.indexOf(o);
      const z = -T * 3 + (i * TAU) / l.length;
      const X = p.x + Math.cos(z) * 17;
      const Y = p.y - 9 + Math.sin(z) * 7;
      gfx.glow(X, Y, 9, c, 0.6 * k);
      drawSprite('bu/' + el + '/0', X, Y, {
        r: z - 1.57,
        s: 0.6,
        a: k,
        d: 100 + toPxY(p.y) + (Math.sin(z) > 0 ? 2 : -2),
      });
      if (!i) {
        gfx.ring(0, c, p.x, p.y, 16 + l.length, (16 + l.length) * 0.62, 1 + l.length * 0.3, 0.55 * k);
      }
    }
  }
}
