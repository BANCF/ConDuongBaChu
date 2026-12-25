// Đồ dùng chung của 22 vũ kỹ trấn phái (T47, docs/52): đòn theo dải thẳng, bóng binh khí lớn, đường cong, vệt dày mỏng.
import type { ElementId, Foe, HitOptions } from '../types';
import { hitFoe } from '../core/damage';
import { clamp } from '../core/math';
import { game } from '../core/state';
import { DEPTH_TOP, drawSprite, gfx, net as lop } from '../render/view';

export type XY = readonly [number, number];

/** Mờ vào rồi mờ ra trong l giây */
export const env = (t: number, l: number, up = 6, down = 4) => Math.min(1, t * up) * clamp((l - t) * down, 0, 1);

/** Quái còn sống trong dải thẳng: từ (x0, y0) theo hướng a, dài tới len, nửa rộng half */
export const trongDai = (x0: number, y0: number, a: number, len: number, half: number, tu = -10): Foe[] =>
  game.foes.filter((e) => {
    if (e.dead || e.born > 0) {
      return false;
    }
    const k = (e.x - x0) * Math.cos(a) + (e.y - y0) * Math.sin(a);
    const v = Math.abs(-(e.x - x0) * Math.sin(a) + (e.y - y0) * Math.cos(a));
    return k > tu && k < len + e.r && v < half + e.r;
  });

/** Đánh mỗi con một lần cho mỗi sổ `da` */
export const danhMoi = (list: Foe[], da: Set<Foe>, co: number, el: ElementId, o: HitOptions = {}): number => {
  let n = 0;
  for (const e of list) {
    if (!da.has(e)) {
      da.add(e);
      hitFoe(e, co, el, { sk: 1, ...o });
      n++;
    }
  }
  return n;
};

/** Bóng binh khí: hình trong ô đồ có mũi chỉ lên góc phải trên, nên xoay thêm 45 độ để mũi chỉ về hướng r */
export const bongBinh = (
  f: string,
  x: number,
  y: number,
  r: number,
  s: number,
  a = 1,
  o: { t?: string; d?: number; z?: number; add?: 1 } = {},
) => drawSprite('i/' + f, x, y, { r: r + Math.PI / 4, s, a, d: DEPTH_TOP + 9, ...o });

/** Nét cong dày ở giữa, nhọn hai đầu, đi qua các điểm */
export const net = (lay: number, c: string, P: XY[], w: number, a = 1) => {
  for (let i = 1; i < P.length; i++) {
    const u = (i - 0.5) / (P.length - 1);
    gfx.line(lay, c, P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], Math.max(0.8, w * Math.sin(u * Math.PI)), a);
  }
};

/** Cung tròn dẹt từ góc z0 tới z1 */
export const cung = (x: number, y: number, r: number, z0: number, z1: number, n = 12, det = 0.68): XY[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const z = z0 + ((z1 - z0) * i) / n;
    return [x + Math.cos(z) * r, y + Math.sin(z) * r * det] as const;
  });

/** Cụm mây hay khói: vài hình bầu dục chồng nhau, k là độ đậm */
export const may = (lay: number, c: string, x: number, y: number, r: number, t: number, a: number) => {
  if (lop.bat()) {
    lop.khoi(x, y, r * 1.5, 0.34, {
      el: 'trang',
      alpha: a * 0.42,
      rot: t * 0.3,
      seed: (Math.abs(x * 0.013 + y * 0.007) + 0.1) % 1,
    });
    lop.no(x, y, r * 1.15, 0.3, { el: c, alpha: a * 0.34, manh: 0.7 });
    return;
  }
  for (let i = 0; i < 5; i++) {
    const z = i * 1.26 + t * 0.6;
    gfx.ell(
      lay,
      i % 2 ? '#ffffff' : c,
      x + Math.cos(z) * r * 0.55,
      y + Math.sin(z) * r * 0.2,
      r * (0.55 + 0.1 * (i % 3)),
      r * 0.32,
      a * (i % 2 ? 0.4 : 0.55),
    );
  }
};
