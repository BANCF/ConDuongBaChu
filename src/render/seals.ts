// Vẽ khí ấn trên sân.
import { VE_AN_BO, anThuong } from './an-bo';
import { anKieu, boCam } from '../core/bo-binh';
import { BO_PRE } from '../data/bo-binh';
import type { BoId, DangId } from '../types';
import { sealsOf, swordAt } from '../combat/seals';
import { BODY_Y } from '../core/constants';
import { addSparks } from '../core/effects';
import { TAU, rand } from '../core/math';
import { heldWeapon, rootAt } from '../core/rules';
import { game, running } from '../core/state';
import { ELEMENTS } from '../data/elements';
import { DEPTH_TOP, drawSprite, gfx, net, toPxY } from './view';
import type { ElementId, Seal } from '../types';

/** Khí ấn bằng lớp nét cao (T56 đợt 2): đao ngân khắc xuống đất, trận châu, tinh ấn quanh quái, quyền kình. Trả về false thì vẽ kiểu cũ */
function anNet(o: Seal, el: ElementId, k: number): boolean {
  if (!net.bat()) {
    return false;
  }
  const T = game.t;
  const p = game.p;
  const { x, y } = o;
  if (o.w == 'dao') {
    // một nhát đao khắc xuống đất: rãnh tối thon hai đầu, lửa hệ cháy trong lòng rãnh
    const A = o.a || 0;
    const cx = Math.cos(A);
    const sy = Math.sin(A) * 0.8;
    const L = 18 * Math.min(1, o.b * 5);
    for (let i = 0; i < 6; i++) {
      const u = i / 6;
      const v = (i + 1) / 6;
      const day = (8 * (1 - u) + 0.6) * k;
      gfx.line(0, '#120c18', x + cx * L * u, y + sy * L * u, x + cx * L * v, y + sy * L * v, day, 0.72 * k);
      gfx.line(0, '#120c18', x - cx * L * u, y - sy * L * u, x - cx * L * v, y - sy * L * v, day, 0.72 * k);
    }
    const tho = 0.78 + 0.22 * Math.sin(T * 4 + o.id);
    net.doanTia(x - cx * L, y - sy * L, x + cx * L, y + sy * L, 7, { el, alpha: k * tho });
    net.doanTia(x - cx * L * 0.7, y - sy * L * 0.7, x + cx * L * 0.7, y + sy * L * 0.7, 3.4, {
      el: 'trang',
      alpha: 0.85 * k * tho,
    });
    if (o.b < 0.3) {
      net.no(x, y, 20, o.b / 0.3, { el, alpha: 0.8 });
    }
    return true;
  }
  if (o.w == 'truong') {
    const len = Math.sin(T * 3 + o.id) * 2;
    net.tran(x, y, 17 * Math.min(1, o.b * 4), 0.3, { el, alpha: 0.8 * k, kieu: 1, rot: T * 0.8 + o.id });
    net.cau(x, y - 15 + len, 5.4, -Math.PI / 2, { el, alpha: k, duoi: 1.5 });
    return true;
  }
  if (o.w == 'cung' && o.e) {
    const e = o.e;
    const l = game.seals.filter((q) => q.e === e);
    const i = l.indexOf(o);
    const z = T * 1.8 + (i * TAU) / l.length;
    const R = e.r + 9;
    const X = e.x + Math.cos(z) * R;
    const Y = e.y - BODY_Y + Math.sin(z) * R * 0.45;
    const truoc = Math.sin(z) > 0 ? 1 : 0.55;
    // mỗi tinh ấn là một ngôi sao có đuôi chạy theo quỹ đạo
    net.cau(X, Y, 3.6, Math.atan2(Math.cos(z) * 0.45, -Math.sin(z)), { el, alpha: k * truoc, duoi: 3.2 });
    if (!i) {
      net.song(e.x, e.y, R + 3, 0.4, { el, alpha: 0.5 * k, manh: 0.7 });
    }
    return true;
  }
  if (o.w == 'quyen') {
    const l = sealsOf('quyen');
    const i = l.indexOf(o);
    const z = -T * 3 + (i * TAU) / l.length;
    const X = p.x + Math.cos(z) * 19;
    const Y = p.y - 9 + Math.sin(z) * 8;
    net.cau(X, Y, 4.6, Math.atan2(-Math.cos(z) * 0.42, Math.sin(z)), { el, alpha: k * (Math.sin(z) > 0 ? 1 : 0.6), duoi: 2.8 });
    if (!i) {
      net.song(p.x, p.y, 17 + l.length * 1.5, 0.42, { el, alpha: 0.4 * k, manh: 0.6 + l.length * 0.12 });
    }
    return true;
  }
  return false;
}

const laDang = (w: BoId): w is DangId => Object.hasOwn(BO_PRE, w);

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
      if (net.bat()) {
        net.doanTia(a.x, a.y, b.x, b.y, 2.4, { el, alpha: 0.5 + 0.2 * Math.sin(T * 5 + i) });
        continue;
      }
      gfx.line(0, c, a.x, a.y, b.x, b.y, 3, 0.28);
      gfx.line(0, '#ffffff', a.x, a.y, b.x, b.y, 1, 0.3 + 0.15 * Math.sin(T * 5 + i));
    }
  }
  for (const o of game.seals) {
    const k = Math.min(1, o.t * 1.5) * Math.min(1, o.b * 6);
    const x = o.x;
    const y = o.y;
    if (laDang(o.w)) {
      if (anKieu(o.w) == 'than' && boCam() != o.w) {
        continue;
      }
      const l = sealsOf(o.w);
      (VE_AN_BO[o.w] ?? anThuong)(o, k, el, l.indexOf(o), l.length);
      const g = anKieu(o.w) == 'than' ? p : (o.e ?? o);
      gfx.light(g.x, g.y, 40, c, 0.7 * k);
      continue;
    }
    if (o.w == 'quyen' && heldWeapon() != 'quyen') {
      continue;
    }
    if (anNet(o, el, k)) {
      gfx.light(
        o.w == 'cung' && o.e ? o.e.x : o.w == 'quyen' ? p.x : x,
        o.w == 'cung' && o.e ? o.e.y : o.w == 'quyen' ? p.y : y,
        40,
        c,
        0.7 * k,
      );
      continue;
    }
    if (o.w == 'kiem') {
      if (o.off > T || heldWeapon() != 'kiem') {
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
    } else if (o.w == 'quyen') {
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
