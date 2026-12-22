// Vẽ đạn.
import type { Shot } from '../types';
import { addSparks } from '../core/effects';
import { clamp, rand } from '../core/math';
import { currentRegion } from '../core/world';
import { ELEMENTS } from '../data/elements';
import { REGIONS } from '../data/regions';
import { DEPTH_TOP, drawSprite, gfx } from './view';

export function drawShot(o: Shot) {
  const x = o.x;
  const y = o.y;
  const d = DEPTH_TOP + 5;
  const f = Math.floor(o.t * 14) % 2;
  if (o.foe) {
    const reg = currentRegion();
    const el = o.k == 'fire' ? (reg == 'tuyet' ? 'bang' : reg == 'dao' ? 'loi' : 'hoa') : REGIONS[reg].el;
    const c = ELEMENTS[el].c;
    gfx.light(x, y, 30, c, 0.8);
    gfx.glow(x, y, o.k == 'fire' ? 9 : 12, c, 0.5);
    drawSprite('bu/' + el + '/' + f, x, y, {
      r: Math.atan2(o.vy, o.vx),
      s: o.k == 'fire' ? 0.62 : 0.85,
      d,
    });
    return;
  }
  gfx.light(x, y, o.k == 'orb' ? 44 : 26, o.c, 0.9);
  const e = o.el;
  if (o.k == 'orb') {
    gfx.glow(x, y, 15, o.c, 0.6);
    drawSprite('bu/' + e + '/1', x, y, {
      r: o.a,
      s: 0.78 + f * 0.08,
      d,
    });
  } else if (o.k == 'soul') {
    const w = Math.sin(o.t * 12) * 2;
    gfx.glow(x, y + w, 11, o.c, 0.55);
    drawSprite('bu/' + e + '/' + (f ? 1 : 0), x, y + w, {
      r: o.a,
      s: 0.7,
      d,
      a: 0.95,
    });
    drawSprite('i/trophies10', x + Math.cos(o.a) * 3, y + w + 2, {
      s: 0.5,
      d: d + 1,
    });
  } else if (o.k == 'wave') {
    const b = o.big || 1;
    gfx.glow(x, y, 20 * b, o.c, 0.35);
    drawSprite('sl/' + e + '/' + (o.t < o.l * 0.75 ? 2 : 3), x - Math.cos(o.a) * 8, y - Math.sin(o.a) * 8, {
      r: o.a,
      s: 0.8 * b,
      d,
    });
    if (b > 1.2) {
      drawSprite('sl/' + e + '/2', x - Math.cos(o.a) * 18, y - Math.sin(o.a) * 18, {
        r: o.a,
        s: 0.62 * b,
        a: 0.45,
        d: d - 1,
      });
    }
  } else if (o.k == 'fist') {
    const b = o.big;
    gfx.glow(x, y, 30 * b, o.c, 0.5);
    gfx.light(x, y, 70 * b, o.c, 1.3);
    drawSprite('bu/' + e + '/1', x - Math.cos(o.a) * 8, y - Math.sin(o.a) * 8, {
      r: o.a,
      s: 1.35 * b,
      d,
    });
    drawSprite('bu/' + e + '/2', x + Math.cos(o.a) * 6 * b, y + Math.sin(o.a) * 6 * b, {
      r: o.t * 9,
      s: 0.62 * b,
      a: 0.9,
      d: d + 1,
    });
    gfx.ring(1, '#ffffff', x, y, 13 * b, 13 * b, 1.5, 0.6);
  } else if (o.k == 'tide') {
    const b = o.big;
    const k = clamp((o.l - o.t) * 6, 0, 1);
    for (let i = 2; i >= 0; i--) {
      drawSprite('sl/thuy/' + (i ? 3 : 2), x - Math.cos(o.a) * (8 + i * 9), y + 4 - Math.sin(o.a) * (8 + i * 9), {
        r: o.a,
        s: b * (1 - i * 0.1),
        sy: b * (1.15 - i * 0.1),
        a: k * (1 - i * 0.28),
        d: d - i,
      });
    }
    gfx.light(x, y, 46 * b, o.c, 0.9 * k);
    if (rand() < 0.7) {
      addSparks(x - Math.sin(o.a) * rand(-22, 22) * b, y + 8 + Math.cos(o.a) * rand(-22, 22) * b, '#dff3ff', 1, 30, {
        up: 36,
        g: 200,
      });
    }
  } else if (o.k == 'spr') {
    gfx.glow(x, y, 24, o.c, 0.55);
    gfx.light(x, y, 70, o.c, 1.2);
    const r = o.ret ? o.t * 22 : o.a;
    drawSprite('th/' + e, x - Math.cos(o.a) * 44, y - Math.sin(o.a) * 44, {
      r: o.a,
      sx: 0.8,
      sy: 0.9,
      a: o.ret ? 0.35 : 0.8,
      d: d - 1,
    });
    drawSprite('spr', x, y, {
      r,
      d,
    });
  } else if (o.k == 'arrow') {
    const b = o.big || 1;
    gfx.glow(x, y, 9 * b, o.c, 0.4);
    if (b > 1) {
      drawSprite('th/' + e, x - Math.cos(o.a) * 50, y - Math.sin(o.a) * 50, {
        r: o.a,
        sx: 0.95,
        sy: 1,
        a: 0.85,
        d: d - 1,
      });
      gfx.light(x, y, 80, o.c, 1.3);
    }
    drawSprite('ar/' + e, x, y, {
      r: o.a,
      s: b,
      d,
    });
  } else {
    gfx.glow(x, y, 13, o.c, 0.6);
    drawSprite('fly', x, y, {
      r: o.a,
      d,
    });
    drawSprite('fly', x - Math.cos(o.a) * 6, y - Math.sin(o.a) * 6, {
      r: o.a,
      d: d - 1,
      a: 0.35,
      fill: o.c,
      add: 1,
    });
  }
}
