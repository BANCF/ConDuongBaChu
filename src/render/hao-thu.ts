// Hào quang lấp lánh (T90, docs/98): quầng sáng ôm đúng hình con thú hay đôi cánh, hai đốm sáng bay vòng quanh kéo vệt, hạt theo kiểu riêng.
// Không giữ gì trong bộ nhớ: vị trí hạt tính từ thời gian, nên rẻ và không tạo rác.
import { reducedMotion } from '../core/env';
import { TAU } from '../core/math';
import { game } from '../core/state';
import type { HaoDef } from '../data/hao-thu';
import type { SpriteOptions } from '../types';
import { net } from './net';
import { UNIT, drawSprite } from './view';

/** Số giả ngẫu nhiên cố định theo hai số nguyên */
export const boi = (k: number, j: number): number => Math.abs(Math.sin(k * 127.1 + j * 311.7) * 43758.5453) % 1;

const LECH = [
  [-1.2, 0.4, 1],
  [1.2, 0.4, 1],
  [0, 1.4, 1],
  [-2.6, 1.2, 0.4],
  [2.6, 1.2, 0.4],
  [0, 3, 0.4],
] as const;

/** Quầng sáng ôm sát hình: vài bản sao nhuộm màu, xê ra một chút, nằm sau hình gốc */
export function quangOm(f: string, x: number, y: number, o: SpriteOptions, h: HaoDef, a: number, d: number): void {
  const tho = reducedMotion ? 0.8 : 0.72 + 0.28 * Math.sin(game.t * 2.4 + x * 0.01);
  for (const [dx, dz, k] of LECH) {
    drawSprite(f, x + dx / UNIT, y, {
      ...o,
      z: (o.z ?? 0) + dz,
      lit: 0,
      bong: 0,
      t: undefined,
      fill: h.c,
      add: 1,
      a: a * 0.3 * k * h.m * tho,
      d,
    });
  }
}

export interface KhungHao {
  /** tâm: x của cảnh, y chân, cao hơn chân bấy nhiêu điểm ảnh */
  x: number;
  y: number;
  z: number;
  /** nửa rộng, nửa cao vùng có hạt (điểm ảnh) */
  rx: number;
  rz: number;
  /** thứ tự vẽ của thân: hạt phía xa nằm dưới, hạt phía gần nằm trên */
  d: number;
  /** số hạt */
  n: number;
  /** hạt lệch nhịp giữa các vật */
  hat: number;
}

/** Sao bốn cánh: hai vệt sáng thuôn bắt chéo, lõi trắng nhỏ ở giữa */
function sao(x: number, y: number, z: number, s: number, c: string, a: number, d: number, r = 0): void {
  drawSprite('glow', x, y, { z, s: 0.055 * s, t: c, add: 1, a: 0.45 * a, d });
  for (const [g, k] of [
    [r, 1],
    [r + Math.PI / 2, 0.72],
  ]) {
    drawSprite('glow', x, y, { z, sx: 0.17 * s * k, sy: 0.014, r: g, t: c, add: 1, a, d: d + 0.01 });
    drawSprite('glow', x, y, { z, sx: 0.09 * s * k, sy: 0.009, r: g, t: '#ffffff', add: 1, a, d: d + 0.02 });
  }
}

/** Hạt và đốm sáng quanh một vùng */
export function lapLanh(k: KhungHao, h: HaoDef, a: number): void {
  if (a < 0.4) {
    return;
  }
  const T = game.t;
  drawSprite('glow', k.x, k.y, {
    z: k.z,
    sx: (k.rx * UNIT) / 46,
    sy: (k.rz * UNIT) / 46,
    t: h.c,
    add: 1,
    a: 0.11 * h.m * a * (reducedMotion ? 1 : 0.8 + 0.2 * Math.sin(T * 1.9 + k.hat)),
    d: k.d - 3,
  });
  if (reducedMotion) {
    return;
  }
  // hai đốm sáng bay vòng, quỹ đạo nghiêng ngược chiều nhau
  for (let j = 0; j < 2; j++) {
    const cd = j ? -1 : 1;
    let px = 0;
    let py = 0;
    for (let q = 0; q < 7; q++) {
      const g = cd * (T * 1.9 - q * 0.13) + j * 2.4 + k.hat;
      const gan = Math.sin(g);
      const x = k.x + (Math.cos(g) * k.rx * 1.06) / UNIT;
      const z = k.z + (Math.cos(g) * 0.5 * cd - gan * 0.32) * k.rz;
      const y = k.y - z / UNIT;
      const mo = (1 - q / 7) ** 1.4 * h.m * a;
      const d = k.d + (gan > 0 ? 2.4 : -2.8);
      if (!q) {
        drawSprite('glow', x, k.y, { z, s: 0.1, t: h.c, add: 1, a: 0.6 * mo, d });
        drawSprite('glow', x, k.y, { z, s: 0.032, t: h.h, add: 1, a: 0.85 * mo, d: d + 0.01 });
      } else {
        drawSprite('glow', x, k.y, { z, s: 0.06 * (1 - q / 9), t: h.c, add: 1, a: 0.5 * mo, d });
        if (gan > 0 && net.bat()) {
          net.doanTia(px, py, x, y, 1.6 * (1 - q / 8), { el: h.h, alpha: 0.5 * mo, age: 0.28 });
        }
      }
      px = x;
      py = y;
    }
  }
  for (let j = 0; j < k.n; j++) {
    const tt = T * (h.k === 'lua' ? 0.95 : h.k === 'set' ? 1.5 : 0.62) + j * 0.618 + k.hat;
    const v = Math.floor(tt);
    const u = tt - v;
    const r1 = boi(v, j + 1);
    const r2 = boi(v + 7, j + 3);
    const sang = Math.sin(u * Math.PI);
    const mo = sang * h.m * a;
    const x0 = (r1 * 2 - 1) * k.rx;
    const z0 = (r2 * 2 - 1) * k.rz;
    const d = k.d + (j % 3 ? 2.5 : -2.7);
    switch (h.k) {
      case 'lua': {
        // tàn lửa bốc lên, lắc lư, co dần
        const x = k.x + (x0 * 0.9 + Math.sin(u * 7 + j) * 3) / UNIT;
        const z = k.z + z0 * 0.6 + u * u * 26;
        drawSprite('glow', x, k.y, { z, s: 0.1 * (1.1 - u), t: h.c, add: 1, a: 0.9 * mo, d });
        drawSprite('px', x, k.y, {
          z,
          sx: 0.34,
          sy: 1.1 * (1.1 - u),
          r: 0.3 * Math.sin(u * 7 + j),
          t: h.h,
          add: 1,
          a: mo,
          d: d + 0.01,
        });
        break;
      }
      case 'tuyet': {
        const x = k.x + (x0 + Math.sin(u * 4 + j) * 5) / UNIT;
        const z = k.z + z0 + 8 - u * 18;
        for (let q = 0; q < 3; q++) {
          drawSprite('glow', x, k.y, {
            z,
            sx: 0.1 * sang,
            sy: 0.011,
            r: (q * TAU) / 6 + u * 1.6,
            t: q ? h.h : '#ffffff',
            add: 1,
            a: mo,
            d,
          });
        }
        drawSprite('glow', x, k.y, { z, s: 0.07, t: h.c, add: 1, a: 0.7 * mo, d: d - 0.01 });
        break;
      }
      case 'may': {
        // khói sẫm màu cuộn dưới chân, chen vài đốm sao
        if (j % 2) {
          const x = k.x + (x0 * 1.1 - 6 * u) / UNIT;
          drawSprite('glow', x, k.y, { z: k.z - k.rz * 0.7 + u * 10, sx: 0.4, sy: 0.18, t: h.c, a: 0.34 * mo, d });
        } else {
          sao(k.x + x0 / UNIT, k.y, k.z + z0, sang, h.h, mo, d);
        }
        break;
      }
      case 'la': {
        const x = k.x + (x0 + Math.cos(u * 6 + j) * 6) / UNIT;
        const z = k.z + z0 + 10 - u * 20;
        drawSprite('px', x, k.y, {
          z,
          sx: 1.25 * sang,
          sy: 0.5 * Math.abs(Math.cos(u * 9 + j)) + 0.12,
          r: u * 5 + j,
          t: h.h,
          a: mo,
          d,
        });
        drawSprite('glow', x, k.y, { z, s: 0.07, t: h.c, add: 1, a: 0.8 * mo, d: d - 0.01 });
        break;
      }
      case 'set': {
        // tia chớp ngắn gãy hai khúc, lóe rồi tắt; xen sao
        if (j % 2 && u < 0.32 && net.bat()) {
          const X = k.x + x0 / UNIT;
          const Y = k.y - (k.z + z0) / UNIT;
          const gx = (boi(v, j + 9) - 0.5) * 16;
          const gy = (boi(v, j + 11) - 0.5) * 12;
          net.doanTia(X, Y, X + gx, Y + gy, 1.7, { el: h.c, alpha: 0.9 * h.m * a, age: 0.28 });
          net.doanTia(X + gx, Y + gy, X + gx * 0.4 + gy, Y + gy * 2.1, 1.1, { el: '#ffffff', alpha: 0.9 * h.m * a, age: 0.28 });
        } else if (!(j % 2)) {
          sao(k.x + x0 / UNIT, k.y, k.z + z0, sang, h.h, mo, d);
        }
        break;
      }
      default:
        sao(k.x + x0 / UNIT, k.y, k.z + z0 + u * 5, sang * (0.7 + 0.6 * r1), h.h, mo, d, j * 0.4);
    }
  }
}
