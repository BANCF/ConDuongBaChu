// Vẽ quái, boss và dấu trạng thái trên đầu.
import type { Foe, SpriteOptions } from '../types';
import { game } from '../core/state';
import { currentRegion } from '../core/world';
import { ELEMENTS } from '../data/elements';
import { REGIONS } from '../data/regions';
import { DEPTH_TOP, UNIT, drawSprite, gTop, gfx, hexToInt, toPxX, toPxY } from './view';

export function drawFoe(e: Foe) {
  const T = game.t;
  const st = e.stun > 0 || e.frozen > 0;
  const L = game.p.x < e.x;
  if (e.k == 'coc') {
    drawSprite('sh', e.x, e.y, {
      d: 20,
      a: 0.4,
      s: 0.6,
    });
    const w = e.flash > 0 ? Math.sin(T * 70) * 1 : 0;
    drawSprite('p/vdummy', e.x + w, e.y, {
      lit: 1,
      fill: e.flash > 0.05 ? '#ffffff' : undefined,
    });
    drawFoeMarks(e, 46);
    return;
  }
  const B0 = e.k == 'boss';
  const R = REGIONS[currentRegion()];
  const f = B0 ? R.boss[0] : R.foe[e.k][0];
  const born = e.born > 0 ? 1 - e.born / 0.6 : 1;
  let i;
  let z = 0;
  if (B0) {
    i = e.stun > 0 ? 3 : e.st == 'win' || e.st == 'aim' ? 1 : e.st == 'run' || e.strikeT > 0 ? 2 : 0;
  } else {
    i = st ? 4 : e.st == 'win' ? 2 : e.st == 'run' || e.strikeT > 0 ? 3 : Math.floor(e.ph * 6) % 2;
  }
  if (!st && !B0 && e.k == 'den') {
    z = 8 + Math.sin(e.ph * 3) * 3;
  }
  if (B0 && i == 0) {
    z = Math.abs(Math.sin(e.ph * 4)) * 3;
  }
  if (f == 'jiangshi' && i == 1) {
    z = 5;
  }
  drawSprite('sh', e.x, e.y, {
    d: 20,
    a: 0.42 * born,
    s: B0 ? 1.75 : 0.8,
    sy: B0 ? 1.5 : 0.8,
  });
  const o: SpriteOptions = {
    fx: L,
    a: born,
    z,
    lit: 1,
    s: 1,
  };
  if (e.flash > 0.03) {
    o.fill = '#ffffff';
  } else if ((e.st == 'win' || e.st == 'aim') && Math.floor(e.t * 13) % 2) {
    o.t = '#ff7a5c';
  } else if (e.frozen > 0) {
    o.t = '#8fd8ff';
  } else if (e.slow > 0) {
    o.t = '#b8dcff';
  } else if (e.rg) {
    o.t = '#ffb8a0';
  }
  drawSprite((B0 ? 'b/' : 'm/') + f + '/' + i, e.x, e.y + (B0 ? 6 : 2), o);
  if (B0) {
    gfx.light(e.x, e.y - 20, 86, ELEMENTS[R.el].c, e.rg ? 1.1 : 0.6);
  }
  if (e.k == 'den') {
    if (game.mode === 'world') {
      gfx.glow(e.x, e.y - 14, 14, '#ff9a4e', 0.24);
    } else {
      gfx.light(e.x, e.y - 14, 34, '#ff9a4e', 0.7);
    }
  }
  if (e.frozen > 0) {
    drawSprite('sp/bang/2', e.x, e.y + 2, {
      s: 0.62,
      a: 0.75,
    });
  }
  const H = B0 ? 64 : f == 'jiangshi' || f == 'demon' ? 30 : 33;
  if (e.stun > 0 && !(e.frozen > 0)) {
    for (let j = 0; j < 3; j++) {
      const q = T * 6 + j * 2.1;
      drawSprite('px', e.x + Math.cos(q) * 9, e.y - H + Math.sin(q) * 3, {
        s: 0.5,
        t: '#ffe07a',
        d: DEPTH_TOP + 30,
      });
    }
  }
  if (e.burn > 0 && Math.floor(T * 12 + e.ph) % 2) {
    gfx.glow(e.x, e.y, 12, '#ff7a2c', 0.35, 12);
  }
  drawFoeMarks(e, H + z / UNIT);
  if (!B0 && e.hp < e.max) {
    gTop.fillStyle(0x140f1e, 0.9);
    const a = Math.round(toPxX(e.x)) - 13;
    const b = Math.round(toPxY(e.y)) + 6;
    gTop.fillRect(a, b, 26, 4);
    gTop.fillStyle(0xe0452e, 1);
    gTop.fillRect(a + 1, b + 1, Math.max(0, Math.round((24 * e.hp) / e.max)), 2);
  }
}

export function drawFoeMarks(e: Foe, h: number) {
  if (e.sk) {
    const c = ELEMENTS[e.sk.el].c;
    const n = e.sk.n;
    const X = Math.round(toPxX(e.x)) - n * 2.5;
    const Y = Math.round(toPxY(e.y - h)) + 1;
    for (let i = 0; i < n; i++) {
      gTop.fillStyle(0x140f1e, 1);
      gTop.fillRect(X + i * 5 - 1, Y - 1, 5, 5);
      gTop.fillStyle(hexToInt(c), 1);
      gTop.fillRect(X + i * 5, Y, 3, 3);
    }
  }
  if (!e.mark) {
    return;
  }
  const c = ELEMENTS[e.mark.el];
  const y = e.y - h - 4 + Math.sin(game.t * 4) * 1;
  gfx.glow(e.x, y, 8, c.c, 0.5);
  drawSprite('px', e.x, y, {
    s: 1.75,
    r: 0.785,
    t: '#140f1e',
    d: DEPTH_TOP + 31,
  });
  drawSprite('px', e.x, y, {
    s: 1.25,
    r: 0.785,
    t: c.c,
    d: DEPTH_TOP + 32,
  });
  drawSprite('px', e.x - 0.6, y - 0.8, {
    s: 0.5,
    t: '#ffffff',
    d: DEPTH_TOP + 33,
  });
}
