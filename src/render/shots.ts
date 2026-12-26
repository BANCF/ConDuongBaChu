// Vẽ đạn.
import type { Shot } from '../types';
import { addSparks } from '../core/effects';
import { clamp, rand } from '../core/math';
import { prog } from '../core/progress';
import { game } from '../core/state';
import { currentRegion } from '../core/world';
import { ELEMENTS } from '../data/elements';
import { REGIONS } from '../data/regions';
import { khungBay } from './nguoi-net';
import { DEPTH_TOP, LoaiHat, OAnh, drawSprite, gfx, net } from './view';

const KHAC_HE_VE: Record<string, string> = {
  kim: 'hoa',
  moc: 'bang',
  thuy: 'loi',
  hoa: 'kim',
  tho: 'phong',
  bang: 'loi',
  phong: 'kim',
  loi: 'bang',
};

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
    if (net.bat()) {
      const ang = Math.atan2(o.vy, o.vx);
      net.cau(x, y, o.k == 'fire' ? 11 : 14, ang, { el, duoi: 2.2 });
      return;
    }
    gfx.glow(x, y, o.k == 'fire' ? 9 : 12, c, 0.5);
    drawSprite('bu/' + el + '/' + f, x, y, {
      r: Math.atan2(o.vy, o.vx),
      s: o.k == 'fire' ? 0.62 : 0.85,
      d,
    });
    return;
  }
  gfx.light(x, y, o.k == 'orb' ? 44 : 26, o.c, 0.9);
  const e = o.ve || o.el;
  if (net.bat()) {
    const age = clamp(o.t / Math.max(0.1, o.l), 0, 1);
    if (o.k == 'orb') {
      net.cau(x, y, 13, o.a, { el: e, duoi: 2.5, age });
      return;
    }
    if (o.k == 'soul') {
      const w = Math.sin(o.t * 12) * 2.5;
      net.cau(x, y + w, 12, o.a, { el: o.c || e, duoi: 2.7, age });
      return;
    }
    if (o.k == 'wave') {
      const b = o.big || 1;
      net.chem(x - Math.cos(o.a) * 6, y - Math.sin(o.a) * 6, 22 * b, o.a, 0.34, { el: e, cung: 2.2, day: 1.05 });
      if (b > 1.2) {
        net.chem(x - Math.cos(o.a) * 16, y - Math.sin(o.a) * 16, 17 * b, o.a, 0.52, {
          el: e,
          cung: 2.0,
          alpha: 0.65,
        });
      }
      return;
    }
    if (o.k == 'fist') {
      const b = o.big || 1;
      gfx.light(x, y, 70 * b, o.c, 1.3);
      net.cau(x, y, 19 * b, o.a, { el: e, duoi: 2.6, age });
      net.song(x + Math.cos(o.a) * 8 * b, y + Math.sin(o.a) * 8 * b, 18 * b, (o.t * 4) % 1, {
        el: e,
        rot: o.a,
        det: 0.55,
      });
      if (b > 1.15) {
        net.anh(OAnh.CHUONG_VANG, x, y, 22 * b, 0.35, { el: e, rot: o.a + Math.PI / 2, alpha: 0.7, nhuom: 0.45 });
      }
      return;
    }
    if (o.k == 'tide') {
      const b = o.big || 1;
      const k = clamp((o.l - o.t) * 6, 0, 1);
      net.chem(x - Math.cos(o.a) * 6, y + 4 - Math.sin(o.a) * 6, 28 * b, o.a, 0.32, {
        el: 'thuy',
        cung: 2.4,
        day: 1.25,
        alpha: k,
      });
      net.chem(x - Math.cos(o.a) * 18, y + 4 - Math.sin(o.a) * 18, 24 * b, o.a, 0.55, {
        el: 'thuy',
        cung: 2.2,
        day: 0.95,
        alpha: k * 0.65,
      });
      gfx.light(x, y, 46 * b, o.c, 0.9 * k);
      if (rand() < 0.7) {
        addSparks(x - Math.sin(o.a) * rand(-22, 22) * b, y + 8 + Math.cos(o.a) * rand(-22, 22) * b, '#dff3ff', 1, 30, {
          up: 36,
          g: 200,
        });
        net.hat({ x, y: y + 4, el: 'thuy', loai: LoaiHat.GIOT_NUOC, soLuong: 2, tocDo: 55, co: 3, doi: 0.3 });
      }
      return;
    }
    if (o.k == 'axe') {
      const b = o.big || 1;
      const rot = o.t * 24;
      const mon = prog.gear.eq[game.p.weaponIdx ? 'wp2' : 'wp']?.b;
      const hd = mon ? khungBay(mon) : null;
      const e2 = KHAC_HE_VE[e] ?? 'kim';
      gfx.light(x, y, 66 * b, o.c, 1.15);
      net.chem(x, y, 25 * b, rot, 0.26, { el: e, el2: e2, cung: 4.6, day: 1.25 });
      net.chem(x, y, 22 * b, rot + 0.15, 0.22, { el: '#ffffff', cung: 3.6, day: 0.36, alpha: 0.9 });
      net.song(x, y, 20 * b, (o.t * 4) % 1, { el: e2, alpha: 0.65 });
      if (hd) {
        drawSprite(hd, x, y, { r: rot, s: 1.12 * b, lit: 1, d });
      } else {
        drawSprite(mon ? 'i/' + mon : 'daoh', x, y, { r: rot, s: (mon ? 1.12 : 1) * b, d });
      }
      return;
    }
    if (o.k == 'ring') {
      const b = o.big || 1;
      const rot = o.t * 28;
      const mon = prog.gear.eq[game.p.weaponIdx ? 'wp2' : 'wp']?.b;
      const hd = mon ? khungBay(mon) : null;
      const e2 = KHAC_HE_VE[e] ?? 'kim';
      gfx.light(x, y, 52 * b, o.c, 1.05);
      net.chem(x, y, 20 * b, rot, 0.25, { el: e, el2: e2, cung: 4.8, day: 1.1 });
      net.chem(x, y, 17 * b, rot + 0.2, 0.22, { el: '#ffffff', cung: 3.8, day: 0.34, alpha: 0.92 });
      if (hd) {
        drawSprite(hd, x, y, { r: rot, s: 0.88 * b, lit: 1, d });
      } else {
        drawSprite(mon ? 'i/' + mon : 'daoh', x, y, { r: rot, s: 0.88 * b, d });
      }
      return;
    }
    if (o.k == 'knf') {
      const b = o.big || 1;
      const e2 = KHAC_HE_VE[e] ?? 'kim';
      const len = 46 * b;
      net.tia(x - Math.cos(o.a) * len * 0.88, y - Math.sin(o.a) * len * 0.88, len, 11 * b, o.a, 0.22, {
        el: e,
        el2: e2,
        day: 1.15,
      });
      net.tia(x - Math.cos(o.a) * len * 0.65, y - Math.sin(o.a) * len * 0.65, len * 0.7, 4.2 * b, o.a, 0.18, {
        el: '#ffffff',
        day: 0.78,
        alpha: 0.98,
      });
      return;
    }
    if (o.k == 'note') {
      const b = o.big || 1;
      const e2 = KHAC_HE_VE[e] ?? 'kim';
      net.chem(x - Math.cos(o.a) * 4, y - Math.sin(o.a) * 4, 28 * b, o.a, 0.26, {
        el: e,
        el2: e2,
        cung: 2.5,
        day: 1.15,
      });
      net.chem(x - Math.cos(o.a) * 4, y - Math.sin(o.a) * 4, 24 * b, o.a, 0.22, {
        el: '#ffffff',
        cung: 2.1,
        day: 0.35,
        alpha: 0.95,
      });
      net.chem(x - Math.cos(o.a) * 14, y - Math.sin(o.a) * 14, 22 * b, o.a, 0.44, {
        el: e2,
        cung: 2.1,
        day: 0.65,
        alpha: 0.75,
      });
      return;
    }
    if (o.k == 'trident') {
      const b = o.big || 1;
      const e2 = KHAC_HE_VE[e] ?? 'kim';
      const len = 62 * b;
      net.tia(x - Math.cos(o.a) * len * 0.85, y - Math.sin(o.a) * len * 0.85, len, 14 * b, o.a, 0.24, {
        el: e,
        el2: e2,
        day: 1.2,
      });
      net.tia(x - Math.cos(o.a) * len * 0.68, y - Math.sin(o.a) * len * 0.68, len * 0.72, 5 * b, o.a, 0.2, {
        el: '#ffffff',
        day: 0.75,
        alpha: 0.95,
      });
      return;
    }
    if (o.k == 'fan') {
      const b = o.big || 1;
      const lat = o.fanDir || 1;
      net.chem(x - Math.cos(o.a) * 5, y - Math.sin(o.a) * 5, 28 * b, o.a, 0.3, {
        el: e,
        cung: 2.6,
        lat,
        day: 1.12,
      });
      net.chem(x - Math.cos(o.a) * 14, y - Math.sin(o.a) * 14, 22 * b, o.a, 0.5, {
        el: e,
        cung: 2.2,
        lat: -lat,
        alpha: 0.65,
      });
      return;
    }
    if (o.k == 'spr') {
      gfx.light(x, y, 70, o.c, 1.2);
      const r = o.ret ? o.t * 22 : o.a;
      net.tia(x - Math.cos(o.a) * 58, y - Math.sin(o.a) * 58, 72, 16, o.a, 0.26, {
        el: e,
        alpha: o.ret ? 0.5 : 0.95,
      });
      drawSprite('spr', x, y, { r, d });
      return;
    }
    if (o.k == 'arrow') {
      const b = o.big || 1;
      const len = b > 1 ? 68 * b : 34;
      net.tia(x - Math.cos(o.a) * len * 0.85, y - Math.sin(o.a) * len * 0.85, len, b > 1 ? 15 * b : 8, o.a, 0.25, {
        el: e,
        day: b > 1 ? 1.15 : 0.85,
      });
      if (b > 1) {
        gfx.light(x, y, 80, o.c, 1.3);
      }
      return;
    }
    // Phi kiếm và dao bay
    net.tia(x - Math.cos(o.a) * 28, y - Math.sin(o.a) * 28, 36, 10, o.a, 0.26, { el: o.c || e, alpha: 0.9 });
    drawSprite('fly', x, y, { r: o.a, d });
    return;
  }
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
  } else if (o.k == 'axe' || o.k == 'ring') {
    const b = o.big || 1;
    const mon = prog.gear.eq[game.p.weaponIdx ? 'wp2' : 'wp']?.b;
    const hd = mon ? khungBay(mon) : null;
    gfx.glow(x, y, 22 * b, o.c, 0.55);
    gfx.ring(1, o.c, x, y, 18 * b, 18 * b, 2.2, 0.75);
    drawSprite(hd ?? (mon ? 'i/' + mon : 'daoh'), x, y, { r: o.t * 24, s: (o.k == 'ring' ? 0.88 : 1.12) * b, d });
  } else if (o.k == 'knf' || o.k == 'trident') {
    const b = o.big || 1;
    gfx.line(1, o.c, x - Math.cos(o.a) * 26 * b, y - Math.sin(o.a) * 26 * b, x, y, o.k == 'trident' ? 5 : 3, 0.95);
    gfx.line(1, '#ffffff', x - Math.cos(o.a) * 18 * b, y - Math.sin(o.a) * 18 * b, x, y, 1.6, 0.95);
  } else if (o.k == 'note') {
    const b = o.big || 1;
    gfx.ring(1, o.c, x, y, 18 * b, 14 * b, 2.4, 0.85);
    gfx.ring(1, '#ffffff', x, y, 14 * b, 10 * b, 1.2, 0.9);
  } else if (o.k == 'fan') {
    const b = o.big || 1;
    gfx.glow(x, y, 22 * b, o.c, 0.4);
    drawSprite('sl/' + e + '/2', x - Math.cos(o.a) * 6, y - Math.sin(o.a) * 6, {
      r: o.a,
      fy: (o.fanDir || 1) < 0,
      s: 0.9 * b,
      d,
    });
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
